-- clinic template schema
create extension if not exists pgcrypto;

create table if not exists public.bookings (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  name text not null check (char_length(name) between 1 and 80),
  phone text not null check (char_length(phone) between 6 and 25),
  service text,
  appt_date date not null,
  appt_time text not null check (char_length(appt_time) between 4 and 10),
  notes text,
  status text not null default 'new' check (status in ('new','done','cancelled')),
  source text default 'website',
  locale text default 'ar'
);

-- الطبيب اللي اتحجز معاه (اختياري). لو العمود مش موجود الحجز بيتسجل من غيره.
alter table public.bookings add column if not exists doctor text;

create index if not exists bookings_date_idx on public.bookings (appt_date, appt_time);

alter table public.bookings enable row level security;

drop policy if exists "public can book" on public.bookings;
create policy "public can book" on public.bookings
  for insert to anon, authenticated
  with check (status = 'new');

drop policy if exists "staff can read" on public.bookings;
create policy "staff can read" on public.bookings
  for select to authenticated using (true);

drop policy if exists "staff can update" on public.bookings;
create policy "staff can update" on public.bookings
  for update to authenticated using (true) with check (true);

drop policy if exists "staff can delete" on public.bookings;
create policy "staff can delete" on public.bookings
  for delete to authenticated using (true);

create or replace function public.taken_slots(p_from date, p_to date)
returns table (appt_date date, appt_time text)
language sql
security definer
set search_path = public
stable
as $$
  select b.appt_date, b.appt_time
  from public.bookings b
  where b.appt_date between p_from and p_to
    and b.status <> 'cancelled';
$$;

revoke all on function public.taken_slots(date, date) from public;
grant execute on function public.taken_slots(date, date) to anon, authenticated;

create table if not exists public.clinic_settings (
  id int primary key default 1 check (id = 1),
  data jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

alter table public.clinic_settings enable row level security;

drop policy if exists "anyone reads settings" on public.clinic_settings;
create policy "anyone reads settings" on public.clinic_settings
  for select to anon, authenticated using (true);

drop policy if exists "staff writes settings" on public.clinic_settings;
create policy "staff writes settings" on public.clinic_settings
  for all to authenticated using (true) with check (true);

insert into public.clinic_settings (id, data) values (1, '{}'::jsonb)
on conflict (id) do nothing;

-- صلاحيات الجداول (RLS بتحمي الصفوف، والأوامر دي بتسمح للأدوار)
grant insert on public.bookings to anon, authenticated;
grant select, update, delete on public.bookings to authenticated;
grant select on public.clinic_settings to anon, authenticated;
grant insert, update on public.clinic_settings to authenticated;
