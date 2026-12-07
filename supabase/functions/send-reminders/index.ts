/* =========================================================
   send-reminders — Supabase Edge Function
   ---------------------------------------------------------
   بتتنادى كل شوية (كل ١٠–١٥ دقيقة) من مجدول، وبتبعت تذكير واتساب
   للمرضى اللي ميعادهم قرب، من رقم العيادة، من غير تدخل الدكتور.

   الحماية: لازم هيدر x-cron-secret يطابق السر CRON_SECRET.

   أمثلة:
     # التشغيل العادي
     curl -X POST "$SUPABASE_URL/functions/v1/send-reminders" \
          -H "x-cron-secret: $CRON_SECRET"

     # تشغيل تجريبي من غير إرسال
     curl -X POST ".../send-reminders" -H "x-cron-secret: $CRON_SECRET" \
          -H "content-type: application/json" -d '{"dry_run": true}'

     # إرسال رسالة تجربة واحدة لرقم معيّن (للتأكد إن الإعداد شغال)
     curl -X POST ".../send-reminders" -H "x-cron-secret: $CRON_SECRET" \
          -H "content-type: application/json" -d '{"test_phone": "+201000000000"}'
   ========================================================= */

import { handleReminders } from "./lib.ts";

function sameSecret(a: string, b: string): boolean {
  const x = String(a || "");
  const y = String(b || "");
  if (!x || !y || x.length !== y.length) return false;
  let diff = 0;
  for (let i = 0; i < x.length; i++) diff |= x.charCodeAt(i) ^ y.charCodeAt(i);
  return diff === 0;
}

function json(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body, null, 2), {
    status,
    headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" }
  });
}

Deno.serve(async (req: Request) => {
  const secret = Deno.env.get("CRON_SECRET") || "";
  if (!secret) {
    return json({ ok: false, reason: "CRON_SECRET_MISSING" }, 500);
  }
  const given = req.headers.get("x-cron-secret") || "";
  if (!sameSecret(given, secret)) {
    return json({ ok: false, reason: "unauthorized" }, 401);
  }
  if (req.method !== "POST" && req.method !== "GET") {
    return json({ ok: false, reason: "method_not_allowed" }, 405);
  }

  let body: Record<string, unknown> = {};
  if (req.method === "POST") {
    try {
      body = (await req.json()) as Record<string, unknown>;
    } catch {
      body = {};
    }
  }
  const url = new URL(req.url);
  const testPhone =
    (typeof body.test_phone === "string" && body.test_phone) || url.searchParams.get("test_phone") || undefined;
  const dryRun =
    body.dry_run === true || url.searchParams.get("dry_run") === "1" || url.searchParams.get("dry_run") === "true";

  try {
    const result = await handleReminders({
      env: Deno.env.toObject(),
      now: Date.now(),
      fetchImpl: fetch,
      testPhone,
      dryRun
    });
    const status = result.ok ? 200 : 500;
    return json(result, status);
  } catch (err) {
    return json({ ok: false, reason: "exception", error: String(err && (err as Error).message ? (err as Error).message : err) }, 500);
  }
});
