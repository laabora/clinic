/* =========================================================
   منطق التذكير التلقائي للمواعيد (WhatsApp Cloud API)
   ---------------------------------------------------------
   الملف ده فيه كل الحساب والمنطق، ومفيش فيه أي اتصال مباشر
   بالشبكة غير اللي بيتبعت من خلال fetchImpl، عشان يبقى قابل
   للاختبار محليًا من غير ما نبعت رسالة حقيقية.
   index.ts بيلفّه ويشغّله جوه Supabase Edge Function.
   ========================================================= */

export type ReminderConfig = {
  enabled: boolean;
  hours_before: number;
  wa_phone_number_id: string | null;
  wa_token: string | null;
  template_name: string;
  template_lang: string;
  country_code: string;
  clinic_tz: string;
  clinic_name: string;
};

export type Booking = {
  id: string;
  name: string;
  phone: string;
  appt_date: string; // YYYY-MM-DD
  appt_time: string; // HH:MM
  status?: string | null;
};

export type ReminderLogRow = {
  booking_id: string;
  status: "sending" | "sent" | "failed" | "skipped";
  attempts: number;
  updated_at?: string;
};

export type Detail = {
  booking_id: string;
  name?: string;
  appt?: string;
  result: "sent" | "failed" | "skipped";
  reason?: string;
  message_id?: string;
};

export type RunResult = {
  ok: boolean;
  configured: boolean;
  reason?: string;
  now: string;
  checked: number;
  due: number;
  sent: number;
  failed: number;
  skipped: number;
  details: Detail[];
  test?: unknown;
};

export type Deps = {
  env: Record<string, string | undefined>;
  now: number;
  fetchImpl: typeof fetch;
  /** لو اتبعت رقم هنا، بيتبعت له رسالة تجربة واحدة وبس، من غير ما يلمس الحجوزات */
  testPhone?: string;
  /** تشغيل بدون إرسال فعلي — بيقول مين المفروض يتبعت له */
  dryRun?: boolean;
};

export const MAX_ATTEMPTS = 3;
/** لو التشغيل وقع في نص الإرسال، بنعتبر الحجز ده مشغول لحد المدة دي وبعدها بنحاول تاني */
export const STALE_CLAIM_MS = 30 * 60 * 1000;
export const DEFAULT_WA_API_VERSION = "v21.0";
export const DEFAULT_TEMPLATE_LANG = "ar";

/* ---------------- أرقام التليفون ---------------- */

/**
 * بيحوّل رقم المريض لصيغة دولية أرقام بس (مثال: 01012345678 → 201012345678).
 * بيرجع null لو الرقم مش صالح للإرسال.
 */
export function normalizePhone(raw: string | null | undefined, countryCode = "20"): string | null {
  let d = String(raw == null ? "" : raw).replace(/[^\d+]/g, "");
  d = d.replace(/\+/g, "");
  if (d.startsWith("00")) d = d.slice(2);
  if (!d) return null;
  if (d.startsWith("0")) {
    const cc = String(countryCode || "").replace(/[^\d]/g, "") || "20";
    d = cc + d.replace(/^0+/, "");
  }
  if (d.length < 10 || d.length > 15) return null;
  if (d.startsWith("0")) return null;
  return d;
}

/* ---------------- الوقت والمنطقة الزمنية ---------------- */

type TzParts = { year: number; month: number; day: number; hour: number; minute: number; second: number };

function partsInTz(tz: string, atMs: number): TzParts {
  const dtf = new Intl.DateTimeFormat("en-GB", {
    timeZone: tz,
    hourCycle: "h23",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit"
  });
  const out: TzParts = { year: 0, month: 0, day: 0, hour: 0, minute: 0, second: 0 };
  for (const part of dtf.formatToParts(new Date(atMs))) {
    if (part.type === "literal") continue;
    const v = Number(part.value);
    if (part.type === "year") out.year = v;
    else if (part.type === "month") out.month = v;
    else if (part.type === "day") out.day = v;
    else if (part.type === "hour") out.hour = v === 24 ? 0 : v;
    else if (part.type === "minute") out.minute = v;
    else if (part.type === "second") out.second = v;
  }
  return out;
}

/** فرق المنطقة الزمنية عن UTC بالملي ثانية (شرق = موجب) في اللحظة دي */
export function tzOffsetMs(tz: string, atMs: number): number {
  const ms = Math.floor(atMs / 1000) * 1000;
  const p = partsInTz(tz, ms);
  return Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute, p.second) - ms;
}

/** وقت حائط محلي (تاريخ + ساعة) في منطقة زمنية معيّنة → لحظة UTC بالملي ثانية */
export function zonedTimeToUtc(dateStr: string, timeStr: string, tz: string): number | null {
  const dm = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(dateStr || "").trim());
  const tm = /^(\d{1,2}):(\d{2})/.exec(String(timeStr || "").trim());
  if (!dm || !tm) return null;
  const y = Number(dm[1]);
  const mo = Number(dm[2]);
  const d = Number(dm[3]);
  const hh = Number(tm[1]);
  const mi = Number(tm[2]);
  if (mo < 1 || mo > 12 || d < 1 || d > 31 || hh > 23 || mi > 59) return null;
  const guess = Date.UTC(y, mo - 1, d, hh, mi);
  let t = guess - tzOffsetMs(tz, guess);
  t = guess - tzOffsetMs(tz, t);
  return t;
}

function pad2(n: number): string {
  return (n < 10 ? "0" : "") + n;
}

/** تاريخ اليوم في منطقة العيادة بصيغة YYYY-MM-DD */
export function todayInTz(tz: string, atMs: number): string {
  const p = partsInTz(tz, atMs);
  return p.year + "-" + pad2(p.month) + "-" + pad2(p.day);
}

export function addDays(dateStr: string, days: number): string {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateStr);
  if (!m) return dateStr;
  const d = new Date(Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3]) + days));
  return d.getUTCFullYear() + "-" + pad2(d.getUTCMonth() + 1) + "-" + pad2(d.getUTCDate());
}

/** شكل التاريخ والساعة اللي بيتحطوا في الرسالة */
export function formatAppt(atMs: number, tz: string): { date: string; time: string } {
  const p = partsInTz(tz, atMs);
  return { date: pad2(p.day) + "/" + pad2(p.month) + "/" + p.year, time: pad2(p.hour) + ":" + pad2(p.minute) };
}

/* ---------------- اختيار الحجوزات المستحقة ---------------- */

export type Due = { booking: Booking; atMs: number };

/**
 * الحجوزات اللي ميعادها جوه النافذة الجاية (hours_before ساعة من دلوقتي)
 * ولسه مجتش. الحجوزات اللي ميعادها فات أو ملغية مش بتتحسب.
 */
export function dueReminders(bookings: Booking[], cfg: ReminderConfig, nowMs: number): Due[] {
  const windowMs = Math.max(1, Number(cfg.hours_before) || 24) * 3600 * 1000;
  const tz = cfg.clinic_tz || "Africa/Cairo";
  const out: Due[] = [];
  for (const b of bookings) {
    if (b.status && b.status !== "new") continue;
    if (!normalizePhone(b.phone, cfg.country_code)) continue;
    const atMs = zonedTimeToUtc(b.appt_date, b.appt_time, tz);
    if (atMs === null) continue;
    const diff = atMs - nowMs;
    if (diff <= 0 || diff > windowMs) continue;
    out.push({ booking: b, atMs });
  }
  return out.sort((a, b) => a.atMs - b.atMs);
}

/* ---------------- رسالة الواتساب ---------------- */

export function buildTemplatePayload(cfg: ReminderConfig, booking: Booking, atMs: number) {
  const when = formatAppt(atMs, cfg.clinic_tz || "Africa/Cairo");
  return {
    messaging_product: "whatsapp",
    to: normalizePhone(booking.phone, cfg.country_code),
    type: "template",
    template: {
      name: cfg.template_name,
      language: { code: cfg.template_lang || DEFAULT_TEMPLATE_LANG },
      components: [
        {
          type: "body",
          parameters: [
            { type: "text", text: String(booking.name || "").slice(0, 60) },
            { type: "text", text: when.date },
            { type: "text", text: when.time },
            { type: "text", text: String(cfg.clinic_name || "العيادة").slice(0, 60) }
          ]
        }
      ]
    }
  };
}

/* ---------------- التنفيذ ---------------- */

function jsonHeaders(key: string, extra?: Record<string, string>): Record<string, string> {
  const h: Record<string, string> = {
    "Content-Type": "application/json",
    apikey: key,
    Authorization: "Bearer " + key
  };
  if (extra) for (const k of Object.keys(extra)) h[k] = extra[k];
  return h;
}

async function readJson(res: Response): Promise<unknown> {
  const text = await res.text();
  if (!text) return null;
  try {
    return JSON.parse(text);
  } catch {
    return text;
  }
}

/**
 * بيشتغل مرة واحدة: بيقرأ الإعداد، بيجيب الحجوزات المستحقة، بيبعت
 * الرسائل، وبيسجل النتيجة. بيرجع تقرير باللي حصل بالظبط.
 */
export async function handleReminders(deps: Deps): Promise<RunResult> {
  const { env, now, fetchImpl } = deps;
  const sbUrl = (env.SUPABASE_URL || "").replace(/\/+$/, "");
  const sbKey = env.SUPABASE_SERVICE_ROLE_KEY || "";
  const base: RunResult = {
    ok: true,
    configured: false,
    now: new Date(now).toISOString(),
    checked: 0,
    due: 0,
    sent: 0,
    failed: 0,
    skipped: 0,
    details: []
  };

  if (!sbUrl || !sbKey) {
    return { ...base, ok: false, reason: "missing_supabase_env" };
  }

  /* 1) الإعداد — المكان الوحيد لرقم العيادة والتوكن */
  const cfgRes = await fetchImpl(sbUrl + "/rest/v1/reminder_config?id=eq.1&select=*", {
    headers: jsonHeaders(sbKey)
  });
  if (!cfgRes.ok) {
    return { ...base, ok: false, reason: "config_read_failed:" + cfgRes.status };
  }
  const cfgRows = (await readJson(cfgRes)) as ReminderConfig[] | null;
  const cfg = cfgRows && cfgRows[0] ? cfgRows[0] : null;
  if (!cfg) {
    return { ...base, ok: false, reason: "config_missing" };
  }
  const hasCreds = !!(cfg.wa_phone_number_id && cfg.wa_token);
  if (!cfg.enabled || !hasCreds) {
    return { ...base, configured: false, reason: !cfg.enabled ? "disabled" : "missing_credentials" };
  }
  base.configured = true;
  cfg.country_code = cfg.country_code || "20";
  cfg.clinic_tz = cfg.clinic_tz || "Africa/Cairo";
  cfg.hours_before = Number(cfg.hours_before) || 24;

  const waVersion = env.WA_API_VERSION || DEFAULT_WA_API_VERSION;
  const graphUrl = "https://graph.facebook.com/" + waVersion + "/" + cfg.wa_phone_number_id + "/messages";

  async function send(payload: unknown) {
    const res = await fetchImpl(graphUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: "Bearer " + cfg!.wa_token },
      body: JSON.stringify(payload)
    });
    const body = await readJson(res);
    const messageId =
      body && typeof body === "object" && Array.isArray((body as any).messages) && (body as any).messages[0]
        ? String((body as any).messages[0].id || "")
        : "";
    return { ok: res.ok, status: res.status, body, messageId };
  }

  /* 2) رسالة تجربة (اختياري) — للتأكد إن الرقم والتوكن والتيمبليت شغالين */
  if (deps.testPhone) {
    const phone = normalizePhone(deps.testPhone, cfg.country_code);
    if (!phone) return { ...base, ok: false, reason: "bad_test_phone" };
    if (deps.dryRun) {
      return { ...base, test: { to: phone, dry_run: true } };
    }
    const atMs = now + cfg.hours_before * 3600 * 1000;
    const r = await send(buildTemplatePayload(cfg, { id: "test", name: "تجربة", phone, appt_date: "", appt_time: "", status: "new" }, atMs));
    return {
      ...base,
      ok: r.ok,
      reason: r.ok ? undefined : "test_send_failed",
      test: { to: phone, status: r.status, message_id: r.messageId, response: r.body }
    };
  }

  /* 3) الحجوزات المرشحة (يومين قبل ويومين بعد) */
  const from = addDays(todayInTz(cfg.clinic_tz, now), -1);
  const to = addDays(todayInTz(cfg.clinic_tz, now), 2);
  const q =
    "/rest/v1/bookings?select=id,name,phone,appt_date,appt_time,status&status=eq.new" +
    "&appt_date=gte." + from + "&appt_date=lte." + to;
  const bRes = await fetchImpl(sbUrl + q, { headers: jsonHeaders(sbKey) });
  if (!bRes.ok) {
    return { ...base, ok: false, reason: "bookings_read_failed:" + bRes.status };
  }
  const bookings = ((await readJson(bRes)) as Booking[] | null) || [];
  base.checked = bookings.length;

  const due = dueReminders(bookings, cfg, now);
  base.due = due.length;
  if (!due.length) return base;

  /* 4) اللي اتبعتله قبل كده */
  const ids = due.map((d) => d.booking.id);
  const logRes = await fetchImpl(
    sbUrl + "/rest/v1/reminder_log?select=booking_id,status,attempts,updated_at&booking_id=in.(" + ids.join(",") + ")",
    { headers: jsonHeaders(sbKey) }
  );
  const existing: Record<string, ReminderLogRow> = {};
  if (logRes.ok) {
    const logRows = ((await readJson(logRes)) as ReminderLogRow[] | null) || [];
    for (const r of logRows) existing[r.booking_id] = r;
  }

  const staleCutoffIso = new Date(now - STALE_CLAIM_MS).toISOString();

  for (const item of due) {
    const b = item.booking;
    const prev = existing[b.id];
    const prevAt = prev && prev.updated_at ? Date.parse(prev.updated_at) : NaN;
    const prevAge = Number.isFinite(prevAt) ? now - prevAt : Infinity;
    const retryFailed = !!prev && prev.status === "failed" && prev.attempts < MAX_ATTEMPTS;
    const retryStale = !!prev && prev.status === "sending" && prevAge > STALE_CLAIM_MS;

    if (prev && !retryFailed && !retryStale) {
      base.skipped++;
      base.details.push({ booking_id: b.id, name: b.name, appt: b.appt_date + " " + b.appt_time, result: "skipped", reason: prev.status });
      continue;
    }

    if (deps.dryRun) {
      base.skipped++;
      base.details.push({ booking_id: b.id, name: b.name, appt: b.appt_date + " " + b.appt_time, result: "skipped", reason: "dry_run" });
      continue;
    }

    /* قفل السطر: عشان لو الدالة اشتغلت مرتين في نفس اللحظة مفيش رسالة مكررة */
    let claimed = false;
    if (!prev) {
      const claimRes = await fetchImpl(sbUrl + "/rest/v1/reminder_log?on_conflict=booking_id", {
        method: "POST",
        headers: jsonHeaders(sbKey, { Prefer: "resolution=ignore-duplicates,return=representation" }),
        body: JSON.stringify({ booking_id: b.id, status: "sending", attempts: 1 })
      });
      const claimedRows = claimRes.ok ? ((await readJson(claimRes)) as unknown[] | null) : null;
      claimed = !!(claimedRows && claimedRows.length);
    } else {
      // إعادة محاولة: إما فشل قبل كده، أو تشغيل سابق وقع وهو بيسجل "sending"
      const cond = retryFailed
        ? "status=eq.failed&attempts=lt." + MAX_ATTEMPTS
        : "status=eq.sending&updated_at=lt." + encodeURIComponent(staleCutoffIso);
      const patchRes = await fetchImpl(sbUrl + "/rest/v1/reminder_log?booking_id=eq." + encodeURIComponent(b.id) + "&" + cond, {
        method: "PATCH",
        headers: jsonHeaders(sbKey, { Prefer: "return=representation" }),
        body: JSON.stringify({ status: "sending", attempts: (prev.attempts || 1) + 1, updated_at: new Date(now).toISOString() })
      });
      const patched = patchRes.ok ? ((await readJson(patchRes)) as unknown[] | null) : null;
      claimed = !!(patched && patched.length);
    }
    if (!claimed) {
      base.skipped++;
      base.details.push({ booking_id: b.id, name: b.name, appt: b.appt_date + " " + b.appt_time, result: "skipped", reason: "already_claimed" });
      continue;
    }

    const r = await send(buildTemplatePayload(cfg, b, item.atMs));
    if (r.ok) {
      base.sent++;
      base.details.push({ booking_id: b.id, name: b.name, appt: b.appt_date + " " + b.appt_time, result: "sent", message_id: r.messageId });
      await fetchImpl(sbUrl + "/rest/v1/reminder_log?booking_id=eq." + encodeURIComponent(b.id), {
        method: "PATCH",
        headers: jsonHeaders(sbKey, { Prefer: "return=minimal" }),
        body: JSON.stringify({
          status: "sent",
          provider_message_id: r.messageId || null,
          error: null,
          updated_at: new Date(now).toISOString()
        })
      });
    } else {
      base.failed++;
      const errText = typeof r.body === "string" ? r.body : JSON.stringify(r.body || {});
      base.details.push({
        booking_id: b.id,
        name: b.name,
        appt: b.appt_date + " " + b.appt_time,
        result: "failed",
        reason: "http_" + r.status + ":" + String(errText).slice(0, 200)
      });
      await fetchImpl(sbUrl + "/rest/v1/reminder_log?booking_id=eq." + encodeURIComponent(b.id), {
        method: "PATCH",
        headers: jsonHeaders(sbKey, { Prefer: "return=minimal" }),
        body: JSON.stringify({
          status: "failed",
          error: String(errText).slice(0, 500),
          updated_at: new Date(now).toISOString()
        })
      });
    }
  }

  return base;
}
