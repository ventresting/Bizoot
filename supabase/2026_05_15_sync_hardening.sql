create extension if not exists pgcrypto;

create table if not exists public.user_profiles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references auth.users(id) on delete cascade,
  full_name text not null default '',
  phone text not null default '',
  avatar_url text,
  country text not null default 'United States',
  preferred_language text not null default 'English',
  preferred_currency text not null default 'USD',
  monthly_income numeric(12, 2) not null default 0,
  financial_goal text not null default 'Save money',
  estimated_subscriptions integer not null default 5,
  trial_started_at timestamptz,
  trial_ends_at timestamptz,
  is_premium_override boolean not null default false,
  subscription_limit integer not null default 5,
  onboarding_completed boolean not null default false,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

alter table public.user_settings
  add column if not exists default_reminder_timing text not null default 'oneDayBefore',
  add column if not exists push_reminders_enabled boolean not null default true,
  add column if not exists weekly_summary_enabled boolean not null default true,
  add column if not exists still_using_alerts_enabled boolean not null default true,
  add column if not exists smart_savings_alerts_enabled boolean not null default true,
  add column if not exists ai_insights_enabled boolean not null default true,
  add column if not exists ai_local_only_enabled boolean not null default true,
  add column if not exists ai_cloud_processing_enabled boolean not null default false,
  add column if not exists dark_mode boolean not null default false;

alter table public.notification_preferences
  add column if not exists trial_alerts_enabled boolean not null default true,
  add column if not exists savings_insights_enabled boolean not null default true,
  add column if not exists cancellation_nudges_enabled boolean not null default true,
  add column if not exists premium_access boolean not null default false;

create table if not exists public.insight_history (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  category text not null default 'general',
  body text not null,
  impact_label text,
  severity text not null default 'info',
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create or replace function public.set_sync_tables_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = timezone('utc', now());
  return new;
end;
$$;

drop trigger if exists user_profiles_set_updated_at on public.user_profiles;
create trigger user_profiles_set_updated_at
before update on public.user_profiles
for each row
execute function public.set_sync_tables_updated_at();

drop trigger if exists insight_history_set_updated_at on public.insight_history;
create trigger insight_history_set_updated_at
before update on public.insight_history
for each row
execute function public.set_sync_tables_updated_at();

alter table public.user_profiles enable row level security;
alter table public.recurring_payments enable row level security;
alter table public.custom_subscription_services enable row level security;
alter table public.notification_preferences enable row level security;
alter table public.user_settings enable row level security;
alter table public.insight_history enable row level security;

drop policy if exists "Users manage their own user profiles" on public.user_profiles;
create policy "Users manage their own user profiles"
on public.user_profiles
for all
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

drop policy if exists "Users manage their own recurring payments" on public.recurring_payments;
create policy "Users manage their own recurring payments"
on public.recurring_payments
for all
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

drop policy if exists "Users manage their own custom subscription services" on public.custom_subscription_services;
create policy "Users manage their own custom subscription services"
on public.custom_subscription_services
for all
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

drop policy if exists "Users manage their own notification preferences" on public.notification_preferences;
create policy "Users manage their own notification preferences"
on public.notification_preferences
for all
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

drop policy if exists "Users manage their own user settings" on public.user_settings;
create policy "Users manage their own user settings"
on public.user_settings
for all
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

drop policy if exists "Users manage their own insight history" on public.insight_history;
create policy "Users manage their own insight history"
on public.insight_history
for all
using (auth.uid() = user_id)
with check (auth.uid() = user_id);
