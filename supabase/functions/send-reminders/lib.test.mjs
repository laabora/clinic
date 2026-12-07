/* =========================================================
   اختبارات محلية لمنطق التذكير التلقائي — من غير أي إرسال حقيقي
   التشغيل:  node --experimental-strip-types supabase/functions/send-reminders/lib.test.mjs
   ========================================================= */

import assert from "node:assert/strict";
import {
  normalizePhone,
  zonedTimeToUtc,
  tzOffsetMs,
  formatAppt,
  todayInTz,
  addDays,
  dueReminders,
  buildTemplatePayload,
  handleReminders,
  MAX_ATTEMPTS
} from "./lib.ts";

let passed = 0;
function test(name, fn) {
  try {
    const r = fn();
    if (r && typeof r.then === "function") {
      return r.then(
        () => {
          passed++;
          console.log("✓ " + name);
        },
        (e) => {
          console.error("✗ " + name + "\n  " + (e && e.message ? e.message : e));
          process.exitCode = 1;
        }
      );
    }
    passed++;
    console.log("✓ " + name);
  } catch (e) {
    console.error("✗ " + name + "\n  " + (e && e.message ? e.message : e));
    process.exitCode = 1;
  }
}

/* ---------------- أرقام التليفون ---------------- */
test("رقم محلي مصري", () => {
  assert.equal(normalizePhone("01012345678"), "201012345678");
});
test("رقم دولي بـ + ومسافات وشرطات", () => {
  assert.equal(normalizePhone("+20 100 123 4567"), "201001234567");
});
test("رقم بـ 00 في الأول", () => {
  assert.equal(normalizePhone("00201001234567"), "201001234567");
});
test("رقم دولة تانية (السعودية)", () => {
  assert.equal(normalizePhone("0501234567", "966"), "966501234567");
});
test("أرقام مش صالحة", () => {
  assert.equal(normalizePhone("12345"), null);
  assert.equal(normalizePhone(""), null);
  assert.equal(normalizePhone(null), null);
});

/* ---------------- المنطقة الزمنية ---------------- */
test("القاهرة شتاء = UTC+2", () => {
  const at = zonedTimeToUtc("2026-01-15", "10:00", "Africa/Cairo");
  assert.equal(new Date(at).toISOString(), "2026-01-15T08:00:00.000Z");
});
test("القاهرة صيف (توقيت صيفي) = UTC+3", () => {
  const at = zonedTimeToUtc("2026-07-15", "10:00", "Africa/Cairo");
  assert.equal(new Date(at).toISOString(), "2026-07-15T07:00:00.000Z");
});
test("وقت الحائط بيرجع زي ما هو لما نعيد تنسيقه", () => {
  const at = zonedTimeToUtc("2026-07-15", "10:30", "Africa/Cairo");
  assert.deepEqual(formatAppt(at, "Africa/Cairo"), { date: "15/07/2026", time: "10:30" });
});
test("وقت غير صالح", () => {
  assert.equal(zonedTimeToUtc("2026-13-01", "10:00", "Africa/Cairo"), null);
  assert.equal(zonedTimeToUtc("2026-01-01", "25:00", "Africa/Cairo"), null);
  assert.equal(zonedTimeToUtc("مش تاريخ", "10:00", "Africa/Cairo"), null);
});
test("تاريخ اليوم ومنطقة التوقيت", () => {
  const at = Date.parse("2026-12-07T22:30:00Z"); // 8 ديسمبر 00:30 في القاهرة
  assert.equal(todayInTz("Africa/Cairo", at), "2026-12-08");
  assert.equal(todayInTz("UTC", at), "2026-12-07");
  assert.equal(addDays("2026-12-31", 2), "2027-01-02");
});

/* ---------------- اختيار المستحق ---------------- */
const cfg = {
  enabled: true,
  hours_before: 24,
  wa_phone_number_id: "123456",
  wa_token: "TOKEN",
  template_name: "appointment_reminder",
  template_lang: "ar",
  country_code: "20",
  clinic_tz: "Africa/Cairo",
  clinic_name: "عيادة سما"
};

test("النافذة: اللي جوه ٢٤ ساعة بس، ولسه مجاش", () => {
  const now = Date.parse("2026-12-08T06:00:00Z"); // 8 ديسمبر 08:00 القاهرة
  const bookings = [
    { id: "due", name: "أ", phone: "01012345678", appt_date: "2026-12-09", appt_time: "07:00", status: "new" }, // بعد 23 ساعة
    { id: "far", name: "ب", phone: "01012345678", appt_date: "2026-12-09", appt_time: "09:00", status: "new" }, // بعد 25 ساعة
    { id: "past", name: "ج", phone: "01012345678", appt_date: "2026-12-08", appt_time: "07:00", status: "new" }, // فات
    { id: "cancel", name: "د", phone: "01012345678", appt_date: "2026-12-08", appt_time: "12:00", status: "cancelled" },
    { id: "badphone", name: "ه", phone: "123", appt_date: "2026-12-08", appt_time: "12:00", status: "new" }
  ];
  const due = dueReminders(bookings, cfg, now).map((d) => d.booking.id);
  assert.deepEqual(due, ["due"]);
});
test("حد النافذة نفسه محسوب (٢٤ ساعة بالظبط)", () => {
  const now = Date.parse("2026-12-08T06:00:00Z");
  const b = [{ id: "edge", name: "أ", phone: "01012345678", appt_date: "2026-12-09", appt_time: "08:00", status: "new" }];
  assert.deepEqual(dueReminders(b, cfg, now).map((d) => d.booking.id), ["edge"]);
});
test("hours_before قابلة للتعديل", () => {
  const now = Date.parse("2026-12-08T06:00:00Z");
  const b = [{ id: "x", name: "أ", phone: "01012345678", appt_date: "2026-12-09", appt_time: "08:00", status: "new" }];
  assert.deepEqual(dueReminders(b, { ...cfg, hours_before: 12 }, now).map((d) => d.booking.id), []);
});

/* ---------------- شكل الرسالة ---------------- */
test("التيمبليت: ٤ باراميترز بالترتيب الصح", () => {
  const at = zonedTimeToUtc("2026-12-09", "10:30", "Africa/Cairo");
  const p = buildTemplatePayload(cfg, { id: "b1", name: "منى", phone: "01012345678", appt_date: "2026-12-09", appt_time: "10:30", status: "new" }, at);
  assert.equal(p.messaging_product, "whatsapp");
  assert.equal(p.to, "201012345678");
  assert.equal(p.type, "template");
  assert.equal(p.template.name, "appointment_reminder");
  assert.equal(p.template.language.code, "ar");
  const params = p.template.components[0].parameters.map((x) => x.text);
  assert.deepEqual(params, ["منى", "09/12/2026", "10:30", "عيادة سما"]);
});

/* ---------------- دالة التشغيل بـ fetch مزيّف ---------------- */
function makeFakeWorld(opts) {
  const db = {
    config: opts.config,
    bookings: opts.bookings || [],
    log: new Map(opts.log || []),
    graphCalls: [],
    sbCalls: []
  };
  const graphQueue = (opts.graphResponses || []).slice();

  function json(body, status = 200) {
    return new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });
  }

  const fetchImpl = async (url, init = {}) => {
    const u = new URL(url);
    if (u.hostname === "graph.facebook.com") {
      const payload = JSON.parse(init.body);
      db.graphCalls.push(payload);
      const next = graphQueue.shift() || { status: 200, body: { messages: [{ id: "wamid.TEST" }] } };
      return json(next.body, next.status);
    }
    db.sbCalls.push(u.pathname + u.search);
    if (u.pathname === "/rest/v1/reminder_config") return json(db.config ? [db.config] : []);
    if (u.pathname === "/rest/v1/bookings") {
      const from = u.searchParams.get("appt_date").replace("gte.", "");
      const to = [...u.searchParams.entries()].find(([k]) => k === "appt_date")?.[1] || "";
      return json(db.bookings.filter((b) => b.status === "new" && b.appt_date >= from));
    }
    if (u.pathname === "/rest/v1/reminder_log") {
      const method = (init.method || "GET").toUpperCase();
      const idFilter = u.searchParams.get("booking_id") || "";
      if (method === "GET") {
        const m = /in\.\((.*)\)/.exec(idFilter);
        const ids = m ? m[1].split(",") : [];
        return json([...db.log.values()].filter((r) => ids.includes(r.booking_id)));
      }
      if (method === "POST") {
        const row = JSON.parse(init.body);
        if (db.log.has(row.booking_id)) return json([]);
        const stored = { ...row, attempts: 1, updated_at: new Date().toISOString() };
        db.log.set(row.booking_id, stored);
        return json([stored]);
      }
      if (method === "PATCH") {
        const m = /eq\.([^&]+)/.exec(idFilter);
        const id = m ? m[1] : "";
        const cur = db.log.get(id);
        if (!cur) return json([]);
        for (const [k, v] of u.searchParams.entries()) {
          if (k === "booking_id" || k === "select") continue;
          if (v.startsWith("eq.") && String(cur[k]) !== v.slice(3)) return json([]);
          if (v.startsWith("lt.") && !(String(cur[k]) < v.slice(3))) return json([]);
        }
        const patch = JSON.parse(init.body);
        Object.assign(cur, patch);
        return json((init.headers || {}).Prefer && String(init.headers.Prefer).includes("representation") ? [cur] : []);
      }
    }
    return json({ message: "not found" }, 404);
  };

  return { db, fetchImpl, graphQueue };
}

const env = {
  SUPABASE_URL: "https://proj.supabase.co",
  SUPABASE_SERVICE_ROLE_KEY: "service-key",
  WA_API_VERSION: "v21.0"
};
const nowMs = Date.parse("2026-12-08T06:00:00Z"); // 8 ديسمبر 08:00 القاهرة

test("إعداد مقفول: مفيش أي إرسال", async () => {
  const w = makeFakeWorld({ config: { ...cfg, enabled: false } });
  const r = await handleReminders({ env, now: nowMs, fetchImpl: w.fetchImpl });
  assert.equal(r.configured, false);
  assert.equal(r.reason, "disabled");
  assert.equal(w.db.graphCalls.length, 0);
});
test("رقم أو توكن ناقص: بيتعامل كإنه مش متوصل", async () => {
  const w = makeFakeWorld({ config: { ...cfg, wa_token: "" } });
  const r = await handleReminders({ env, now: nowMs, fetchImpl: w.fetchImpl });
  assert.equal(r.configured, false);
  assert.equal(r.reason, "missing_credentials");
  assert.equal(w.db.graphCalls.length, 0);
});
test("بيعت التذكير مرة واحدة ويسجله sent", async () => {
  const w = makeFakeWorld({
    config: cfg,
    bookings: [
      { id: "b1", name: "منى", phone: "01012345678", appt_date: "2026-12-09", appt_time: "07:00", status: "new" },
      { id: "b2", name: "سامي", phone: "01111111111", appt_date: "2026-12-09", appt_time: "09:00", status: "new" }
    ]
  });
  const r = await handleReminders({ env, now: nowMs, fetchImpl: w.fetchImpl });
  assert.equal(r.ok, true);
  assert.equal(r.sent, 1);
  assert.equal(r.failed, 0);
  assert.equal(w.db.graphCalls.length, 1);
  assert.equal(w.db.graphCalls[0].to, "201012345678");
  assert.equal(w.db.log.get("b1").status, "sent");
  assert.equal(w.db.log.get("b1").provider_message_id, "wamid.TEST");
  assert.equal(w.db.log.has("b2"), false);
});
test("تشغيل تاني: مفيش رسالة مكررة", async () => {
  const w = makeFakeWorld({
    config: cfg,
    bookings: [{ id: "b1", name: "منى", phone: "01012345678", appt_date: "2026-12-09", appt_time: "07:00", status: "new" }],
    log: [["b1", { booking_id: "b1", status: "sent", attempts: 1 }]]
  });
  const r = await handleReminders({ env, now: nowMs, fetchImpl: w.fetchImpl });
  assert.equal(r.sent, 0);
  assert.equal(r.skipped, 1);
  assert.equal(w.db.graphCalls.length, 0);
});
test("فشل من Meta: بيتسجل failed", async () => {
  const w = makeFakeWorld({
    config: cfg,
    bookings: [{ id: "b1", name: "منى", phone: "01012345678", appt_date: "2026-12-09", appt_time: "07:00", status: "new" }],
    graphResponses: [{ status: 400, body: { error: { message: "Template not approved" } } }]
  });
  const r = await handleReminders({ env, now: nowMs, fetchImpl: w.fetchImpl });
  assert.equal(r.failed, 1);
  assert.equal(w.db.log.get("b1").status, "failed");
  assert.match(w.db.log.get("b1").error, /Template not approved/);
});
test("بعد ٣ محاولات فاشلة بيبطّل", async () => {
  const w = makeFakeWorld({
    config: cfg,
    bookings: [{ id: "b1", name: "منى", phone: "01012345678", appt_date: "2026-12-09", appt_time: "07:00", status: "new" }],
    log: [["b1", { booking_id: "b1", status: "failed", attempts: MAX_ATTEMPTS }]]
  });
  const r = await handleReminders({ env, now: nowMs, fetchImpl: w.fetchImpl });
  assert.equal(r.skipped, 1);
  assert.equal(w.db.graphCalls.length, 0);
});
test("تشغيل وقع وهو بيسجل sending: بيحاول تاني بعد ٣٠ دقيقة", async () => {
  const stale = new Date(nowMs - 45 * 60 * 1000).toISOString();
  const w = makeFakeWorld({
    config: cfg,
    bookings: [{ id: "b1", name: "منى", phone: "01012345678", appt_date: "2026-12-09", appt_time: "07:00", status: "new" }],
    log: [["b1", { booking_id: "b1", status: "sending", attempts: 1, updated_at: stale }]]
  });
  const r = await handleReminders({ env, now: nowMs, fetchImpl: w.fetchImpl });
  assert.equal(r.sent, 1);
  assert.equal(w.db.log.get("b1").status, "sent");
});
test("سطر لسه بيتعمل عليه sending دلوقتي: مفيش إرسال مكرر", async () => {
  const fresh = new Date(nowMs - 2 * 60 * 1000).toISOString();
  const w = makeFakeWorld({
    config: cfg,
    bookings: [{ id: "b1", name: "منى", phone: "01012345678", appt_date: "2026-12-09", appt_time: "07:00", status: "new" }],
    log: [["b1", { booking_id: "b1", status: "sending", attempts: 1, updated_at: fresh }]]
  });
  const r = await handleReminders({ env, now: nowMs, fetchImpl: w.fetchImpl });
  assert.equal(r.skipped, 1);
  assert.equal(w.db.graphCalls.length, 0);
});
test("رسالة تجربة: بتبعت لوحدها من غير ما تلمس الحجوزات", async () => {
  const w = makeFakeWorld({ config: cfg });
  const r = await handleReminders({ env, now: nowMs, fetchImpl: w.fetchImpl, testPhone: "+201000000000" });
  assert.equal(r.ok, true);
  assert.equal(w.db.graphCalls.length, 1);
  assert.equal(w.db.graphCalls[0].to, "201000000000");
  assert.equal(w.db.log.size, 0);
  assert.ok(r.test.message_id);
});
test("dry_run: بيقول مين مستحق من غير إرسال", async () => {
  const w = makeFakeWorld({
    config: cfg,
    bookings: [{ id: "b1", name: "منى", phone: "01012345678", appt_date: "2026-12-09", appt_time: "07:00", status: "new" }]
  });
  const r = await handleReminders({ env, now: nowMs, fetchImpl: w.fetchImpl, dryRun: true });
  assert.equal(r.due, 1);
  assert.equal(r.sent, 0);
  assert.equal(w.db.graphCalls.length, 0);
});
test("مفاتيح Supabase ناقصة: بيقول كده صريح", async () => {
  const w = makeFakeWorld({ config: cfg });
  const r = await handleReminders({ env: {}, now: nowMs, fetchImpl: w.fetchImpl });
  assert.equal(r.ok, false);
  assert.equal(r.reason, "missing_supabase_env");
});

setTimeout(() => {
  if (process.exitCode) console.error("\nفيه اختبارات فشلت.");
  else console.log("\nكل الاختبارات نجحت (" + passed + ").");
}, 300);
