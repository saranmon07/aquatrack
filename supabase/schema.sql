-- AquaTrack Stage 2 Database Schema for Supabase (PostgreSQL)
-- Run this script in Supabase Dashboard -> SQL Editor

-- Enable UUID generation if not already enabled
create extension if not exists "pgcrypto";

-- 1. User profiles & hydration preferences (linked 1:1 with auth.users)
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text not null default 'AquaTrack User',
  email text not null default '',
  daily_goal_ml integer not null default 2500 check (daily_goal_ml between 500 and 8000),
  glass_size_ml integer not null default 250 check (glass_size_ml between 50 and 1000),
  theme text not null default 'light' check (theme in ('light', 'dark')),
  updated_at timestamptz not null default now()
);

-- 2. Individual water intake logs
create table if not exists public.water_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  amount_ml integer not null check (amount_ml > 0 and amount_ml <= 5000),
  logged_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);

create index if not exists water_logs_user_logged_at_idx
  on public.water_logs (user_id, logged_at desc);

-- 3. Reminder settings (1 row per user)
create table if not exists public.reminder_settings (
  user_id uuid primary key references auth.users (id) on delete cascade,
  enabled boolean not null default true,
  start_time text not null default '08:00',
  end_time text not null default '21:00',
  interval_minutes integer not null default 60 check (interval_minutes between 15 and 360),
  updated_at timestamptz not null default now()
);

-- Enable Row Level Security (RLS) so users can ONLY access their own data
alter table public.profiles enable row level security;
alter table public.water_logs enable row level security;
alter table public.reminder_settings enable row level security;

-- Profiles RLS policies
drop policy if exists "Users can view own profile" on public.profiles;
create policy "Users can view own profile"
  on public.profiles for select
  using (auth.uid() = id);

drop policy if exists "Users can insert own profile" on public.profiles;
create policy "Users can insert own profile"
  on public.profiles for insert
  with check (auth.uid() = id);

drop policy if exists "Users can update own profile" on public.profiles;
create policy "Users can update own profile"
  on public.profiles for update
  using (auth.uid() = id)
  with check (auth.uid() = id);

-- Water logs RLS policies
drop policy if exists "Users can view own water logs" on public.water_logs;
create policy "Users can view own water logs"
  on public.water_logs for select
  using (auth.uid() = user_id);

drop policy if exists "Users can insert own water logs" on public.water_logs;
create policy "Users can insert own water logs"
  on public.water_logs for insert
  with check (auth.uid() = user_id);

drop policy if exists "Users can delete own water logs" on public.water_logs;
create policy "Users can delete own water logs"
  on public.water_logs for delete
  using (auth.uid() = user_id);

-- Reminder settings RLS policies
drop policy if exists "Users can view own reminder settings" on public.reminder_settings;
create policy "Users can view own reminder settings"
  on public.reminder_settings for select
  using (auth.uid() = user_id);

drop policy if exists "Users can insert own reminder settings" on public.reminder_settings;
create policy "Users can insert own reminder settings"
  on public.reminder_settings for insert
  with check (auth.uid() = user_id);

drop policy if exists "Users can update own reminder settings" on public.reminder_settings;
create policy "Users can update own reminder settings"
  on public.reminder_settings for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- Auto-create profile & default reminders whenever a new user signs up
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, full_name, email)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'full_name', split_part(new.email, '@', 1)),
    coalesce(new.email, '')
  )
  on conflict (id) do nothing;

  insert into public.reminder_settings (user_id)
  values (new.id)
  on conflict (user_id) do nothing;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Ensure signed-in users have table-level privileges (still strictly scoped by RLS above)
grant usage on schema public to authenticated;
grant select, insert, update on public.profiles to authenticated;
grant select, insert, delete on public.water_logs to authenticated;
grant select, insert, update on public.reminder_settings to authenticated;
