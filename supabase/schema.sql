-- Istiqamah Supabase Schema with Row Level Security (RLS)
-- Run this in your Supabase SQL Editor when enabling cloud sync.

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text,
  city text default 'London',
  country text default 'United Kingdom',
  latitude double precision default 51.5074,
  longitude double precision default -0.1278,
  calculation_method text default 'MuslimWorldLeague',
  madhab text default 'Shafi',
  show_hijri boolean default true,
  theme text default 'light',
  updated_at timestamptz default now()
);

create table if not exists public.prayer_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  log_date date not null,
  fajr boolean default false,
  dhuhr boolean default false,
  asr boolean default false,
  maghrib boolean default false,
  isha boolean default false,
  updated_at timestamptz default now(),
  unique (user_id, log_date)
);

create table if not exists public.quran_progress (
  user_id uuid primary key references auth.users(id) on delete cascade,
  last_surah integer default 1,
  last_ayah integer default 1,
  daily_goal_ayahs integer default 20,
  today_read_ayahs integer default 0,
  last_read_date date default current_date,
  history jsonb default '[]'::jsonb,
  updated_at timestamptz default now()
);

create table if not exists public.dhikr_sessions (
  user_id uuid primary key references auth.users(id) on delete cascade,
  selected_dhikr_id text default 'subhanallah',
  current_count integer default 0,
  target integer default 33,
  today_total integer default 0,
  last_date date default current_date,
  history jsonb default '[]'::jsonb,
  updated_at timestamptz default now()
);

create table if not exists public.adhkar_progress (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  log_date date not null,
  morning jsonb default '{}'::jsonb,
  evening jsonb default '{}'::jsonb,
  updated_at timestamptz default now(),
  unique (user_id, log_date)
);

create table if not exists public.daily_goals (
  user_id uuid primary key references auth.users(id) on delete cascade,
  daily_quran_goal integer default 20,
  daily_dhikr_goal integer default 100,
  friday_kahf_done boolean default false,
  updated_at timestamptz default now()
);

create table if not exists public.reminder_settings (
  user_id uuid primary key references auth.users(id) on delete cascade,
  reminders jsonb default '[]'::jsonb,
  push_subscription jsonb,
  updated_at timestamptz default now()
);

-- Enable Row Level Security on all tables
alter table public.profiles enable row level security;
alter table public.prayer_logs enable row level security;
alter table public.quran_progress enable row level security;
alter table public.dhikr_sessions enable row level security;
alter table public.adhkar_progress enable row level security;
alter table public.daily_goals enable row level security;
alter table public.reminder_settings enable row level security;

-- Ownership Policies
create policy "Users manage own profile" on public.profiles
  for all using (auth.uid() = id) with check (auth.uid() = id);

create policy "Users manage own prayer logs" on public.prayer_logs
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "Users manage own quran progress" on public.quran_progress
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "Users manage own dhikr sessions" on public.dhikr_sessions
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "Users manage own adhkar progress" on public.adhkar_progress
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "Users manage own daily goals" on public.daily_goals
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "Users manage own reminder settings" on public.reminder_settings
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- Grant schema and table privileges to authenticated and service_role
grant usage on schema public to anon, authenticated, service_role;
grant all on all tables in schema public to authenticated, service_role;
