-- ============================================================
--  التذكير التلقائي للمواعيد — جداول وإعدادات
--  شغّل الملف ده مرة واحدة في Supabase → SQL Editor
--  بعد supabase/schema.sql
-- ============================================================

-- ١) إعداد التذكير: المكان الوحيد لرقم العيادة والتوكن.
--    الجدول ده مقفول على المتصفح تمامًا؛ الـ Edge Function بس
--    (بمفتاح الخدمة) اللي بتقراه، عشان التوكن ميتسربش للزوار.
create table if not exists public.reminder_config (
  id int primary key default 1 check (id = 1),
  enabled boolean not null default false,
  hours_before int not null default 24 check (hours_before between 1 and 168),
  wa_phone_number_id text,
  wa_token text,
  template_name text not null default 'appointment_reminder',
  template_lang text not null default 'ar',
  country_code text not null default '20',
  clinic_tz text not null default 'Africa/Cairo',
  clinic_name text not null default 'العيادة',
  updated_at timestamptz not null default now()
);

insert into public.reminder_config (id) values (1)
on conflict (id) do nothing;

alter table public.reminder_config enable row level security;
revoke all on public.reminder_config from anon, authenticated;

-- ٢) سجل التذكيرات: بيمنع تكرار الرسالة لنفس الحجز، وبيسجل النتيجة
create table if not exists public.reminder_log (
  booking_id uuid primary key references public.bookings(id) on delete cascade,
  status text not null default 'sending' check (status in ('sending', 'sent', 'failed', 'skipped')),
  attempts int not null default 1,
  provider_message_id text,
  error text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.reminder_log enable row level security;
revoke all on public.reminder_log from anon, authenticated;
grant select on public.reminder_log to authenticated;

drop policy if exists "staff reads reminders" on public.reminder_log;
create policy "staff reads reminders" on public.reminder_log
  for select to authenticated using (true);

-- ٣) حالة عامة للموقع واللوحة: متوصل ولا لأ، وقبل الميعاد بكام ساعة.
--    بترجع كده بس — مفيش أي أسرار.
create or replace function public.reminder_status()
returns jsonb
language sql
security definer
set search_path = public
stable
as $$
  select coalesce(
    (
      select jsonb_build_object(
        'enabled', (
          c.enabled
          and coalesce(c.wa_phone_number_id, '') <> ''
          and coalesce(c.wa_token, '') <> ''
        ),
        'hours_before', c.hours_before
      )
      from public.reminder_config c
      where c.id = 1
    ),
    jsonb_build_object('enabled', false, 'hours_before', 24)
  );
$$;

revoke all on function public.reminder_status() from public;
grant execute on function public.reminder_status() to anon, authenticated;

-- ٤) فهرس صغير بيساعد قراءة الحجوزات الجاية
create index if not exists bookings_upcoming_idx on public.bookings (appt_date) where status = 'new';

-- ============================================================
-- ٥) بعد كده، حط بياناتك (من غير ما تكتبها في أي ملف في الموقع):
--
--   update public.reminder_config set
--     enabled             = true,
--     hours_before        = 24,
--     wa_phone_number_id  = '<Phone number ID من Meta>',
--     wa_token            = '<Access token دائم>',
--     template_name       = 'appointment_reminder',
--     template_lang       = 'ar',
--     clinic_name         = 'عيادة سما',
--     clinic_tz           = 'Africa/Cairo',
--     country_code        = '20',
--     updated_at          = now()
--   where id = 1;
--
--  ولو عايز تقفله في أي وقت:  update public.reminder_config set enabled = false where id = 1;
-- ============================================================
