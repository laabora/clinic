-- ============================================================
--  جدولة التذكير التلقائي جوه Supabase (Cron + pg_net)
--  بيتشغّل مرة واحدة بعد نشر الدالة send-reminders.
--  بيرن على الدالة كل ١٠ دقايق، والدالة نفسها بتقرر مين مستحق.
--
--  قبل ما تشغّله:
--   ١. فعّل الإضافتين من Dashboard → Database → Extensions:
--      pg_cron  و  pg_net
--   ٢. انشر الدالة:  supabase functions deploy send-reminders --no-verify-jwt
--   ٣. ظبّط السر:    supabase secrets set CRON_SECRET=<سر طويل عشوائي>
--   ٤. بدّل <PROJECT-REF> و<CRON_SECRET> تحت بنفس القيم
-- ============================================================

create extension if not exists pg_cron;
create extension if not exists pg_net;

-- الرابط والسر بيتخزّنوا في Vault، مش في نص واضح جوه الجدولة
do $$
begin
  if not exists (select 1 from vault.secrets where name = 'reminder_function_url') then
    perform vault.create_secret(
      'https://<PROJECT-REF>.supabase.co/functions/v1/send-reminders',
      'reminder_function_url',
      'رابط دالة التذكير'
    );
  end if;

  if not exists (select 1 from vault.secrets where name = 'reminder_cron_secret') then
    perform vault.create_secret('<CRON_SECRET>', 'reminder_cron_secret', 'سر نداء دالة التذكير');
  end if;
end $$;

-- شيل أي جدولة قديمة بنفس الاسم قبل ما نضيف
select cron.unschedule('appointment-reminders')
where exists (select 1 from cron.job where jobname = 'appointment-reminders');

select cron.schedule(
  'appointment-reminders',
  '*/10 * * * *',
  $$
  select net.http_post(
    url := (select decrypted_secret from vault.decrypted_secrets where name = 'reminder_function_url'),
    headers := jsonb_build_object(
      'Content-Type', 'application/json',
      'x-cron-secret', (select decrypted_secret from vault.decrypted_secrets where name = 'reminder_cron_secret')
    ),
    body := '{}'::jsonb,
    timeout_milliseconds := 20000
  );
  $$
);

-- للمتابعة:
--   select jobid, jobname, schedule, active from cron.job;
--   select status, return_message, start_time from cron.job_run_details order by start_time desc limit 10;
--   select status_code, content from net._http_response order by created desc limit 10;
-- للإيقاف المؤقت:
--   select cron.unschedule('appointment-reminders');
