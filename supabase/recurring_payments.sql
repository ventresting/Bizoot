create extension if not exists pgcrypto;

create table if not exists public.recurring_payments (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  amount numeric(12, 2) not null check (amount > 0),
  previous_amount numeric(12, 2),
  previous_amount_changed_at timestamptz,
  currency text not null default 'USD',
  category text not null check (
    category in ('Subscription', 'Rent', 'Utility', 'Bill', 'Insurance', 'Membership', 'Other')
  ),
  frequency text not null check (
    frequency in ('Weekly', 'Monthly', 'Quarterly', 'Yearly')
  ),
  icon_key text,
  next_due_date date not null,
  reminder_enabled boolean not null default true,
  reminder_timing text not null default '1 day before' check (
    reminder_timing in ('Same day', '1 day before', '3 days before', '7 days before')
  ),
  is_trial boolean not null default false,
  trial_end_date date,
  trial_reminder_enabled boolean not null default true,
  converts_to_paid_amount numeric(12, 2),
  trial_notes text,
  cancellation_url text,
  cancellation_notes text,
  cancellation_difficulty text check (
    cancellation_difficulty is null or cancellation_difficulty in ('easy', 'moderate', 'hard')
  ),
  cancellation_status text not null default 'active' check (
    cancellation_status in ('active', 'considering', 'cancelled')
  ),
  status text not null default 'active' check (status in ('active', 'paused', 'cancelled', 'completed')),
  cancelled_at timestamptz,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create index if not exists recurring_payments_user_id_idx
  on public.recurring_payments (user_id);

create index if not exists recurring_payments_user_due_idx
  on public.recurring_payments (user_id, next_due_date);

create index if not exists recurring_payments_user_status_idx
  on public.recurring_payments (user_id, status);

create index if not exists recurring_payments_user_trial_end_idx
  on public.recurring_payments (user_id, trial_end_date);

create table if not exists public.user_settings (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references auth.users(id) on delete cascade,
  monthly_income numeric(12, 2),
  country text not null default 'United States',
  currency text not null default 'USD',
  estimated_subscriptions integer,
  estimated_monthly_spend numeric(12, 2),
  financial_goal text,
  onboarding_completed boolean not null default false,
  theme_preference text not null default 'system',
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create table if not exists public.notification_preferences (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references auth.users(id) on delete cascade,
  push_reminders_enabled boolean not null default true,
  email_reminders_enabled boolean not null default false,
  weekly_summary_enabled boolean not null default true,
  still_using_alerts_enabled boolean not null default true,
  default_reminder_timing text not null default '1 day before',
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create table if not exists public.price_history (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  recurring_payment_id uuid not null references public.recurring_payments(id) on delete cascade,
  previous_amount numeric(12, 2) not null,
  new_amount numeric(12, 2) not null,
  changed_at timestamptz not null default timezone('utc', now()),
  created_at timestamptz not null default timezone('utc', now())
);

create table if not exists public.weekly_reports (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  week_start timestamptz not null,
  due_this_week numeric(12, 2) not null default 0,
  upcoming_next_week numeric(12, 2) not null default 0,
  potential_savings_yearly numeric(12, 2) not null default 0,
  new_subscriptions_added integer not null default 0,
  cancelled_subscriptions integer not null default 0,
  health_score integer not null default 0,
  health_score_change integer not null default 0,
  biggest_upcoming_payment_name text,
  biggest_upcoming_payment_amount numeric(12, 2),
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  unique (user_id, week_start)
);

create table if not exists public.insight_events (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  event_key text not null,
  title text not null,
  description text not null,
  created_at timestamptz not null default timezone('utc', now())
);

create or replace function public.set_recurring_payments_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = timezone('utc', now());
  return new;
end;
$$;

drop trigger if exists recurring_payments_set_updated_at on public.recurring_payments;

create trigger recurring_payments_set_updated_at
before update on public.recurring_payments
for each row
execute function public.set_recurring_payments_updated_at();

create or replace function public.set_premium_tables_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = timezone('utc', now());
  return new;
end;
$$;

drop trigger if exists user_settings_set_updated_at on public.user_settings;
create trigger user_settings_set_updated_at
before update on public.user_settings
for each row
execute function public.set_premium_tables_updated_at();

drop trigger if exists notification_preferences_set_updated_at on public.notification_preferences;
create trigger notification_preferences_set_updated_at
before update on public.notification_preferences
for each row
execute function public.set_premium_tables_updated_at();

drop trigger if exists weekly_reports_set_updated_at on public.weekly_reports;
create trigger weekly_reports_set_updated_at
before update on public.weekly_reports
for each row
execute function public.set_premium_tables_updated_at();

alter table public.recurring_payments enable row level security;
alter table public.user_settings enable row level security;
alter table public.notification_preferences enable row level security;
alter table public.price_history enable row level security;
alter table public.weekly_reports enable row level security;
alter table public.insight_events enable row level security;

drop policy if exists "Users can view their own recurring payments" on public.recurring_payments;
create policy "Users can view their own recurring payments"
on public.recurring_payments
for select
using (auth.uid() = user_id);

drop policy if exists "Users can insert their own recurring payments" on public.recurring_payments;
create policy "Users can insert their own recurring payments"
on public.recurring_payments
for insert
with check (auth.uid() = user_id);

drop policy if exists "Users can update their own recurring payments" on public.recurring_payments;
create policy "Users can update their own recurring payments"
on public.recurring_payments
for update
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

drop policy if exists "Users can delete their own recurring payments" on public.recurring_payments;
create policy "Users can delete their own recurring payments"
on public.recurring_payments
for delete
using (auth.uid() = user_id);

drop policy if exists "Users manage their own user settings" on public.user_settings;
create policy "Users manage their own user settings"
on public.user_settings
for all
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

drop policy if exists "Users manage their own notification preferences" on public.notification_preferences;
create policy "Users manage their own notification preferences"
on public.notification_preferences
for all
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

drop policy if exists "Users manage their own price history" on public.price_history;
create policy "Users manage their own price history"
on public.price_history
for all
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

drop policy if exists "Users manage their own weekly reports" on public.weekly_reports;
create policy "Users manage their own weekly reports"
on public.weekly_reports
for all
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

drop policy if exists "Users manage their own insight events" on public.insight_events;
create policy "Users manage their own insight events"
on public.insight_events
for all
using (auth.uid() = user_id)
with check (auth.uid() = user_id);
