alter table public.notification_preferences
  add column if not exists trial_alerts_enabled boolean not null default true,
  add column if not exists savings_insights_enabled boolean not null default true,
  add column if not exists cancellation_nudges_enabled boolean not null default true,
  add column if not exists premium_access boolean not null default false;

alter table public.notification_preferences
  alter column default_reminder_timing set default 'oneDayBefore';

create table if not exists public.user_devices (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  fcm_token text not null,
  platform text not null,
  device_name text,
  app_version text,
  notifications_enabled boolean not null default true,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create unique index if not exists user_devices_user_token_idx
  on public.user_devices (user_id, fcm_token);

create index if not exists user_devices_user_enabled_idx
  on public.user_devices (user_id, notifications_enabled);

create table if not exists public.notification_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  device_id uuid references public.user_devices(id) on delete set null,
  notification_type text not null,
  title text not null,
  body text not null,
  data jsonb not null default '{}'::jsonb,
  sent_at timestamptz not null default timezone('utc', now()),
  delivery_status text not null default 'sent',
  error_message text
);

create index if not exists notification_logs_user_type_sent_idx
  on public.notification_logs (user_id, notification_type, sent_at desc);

create index if not exists notification_logs_device_sent_idx
  on public.notification_logs (device_id, sent_at desc);

create or replace function public.set_push_notifications_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = timezone('utc', now());
  return new;
end;
$$;

drop trigger if exists user_devices_set_updated_at on public.user_devices;
create trigger user_devices_set_updated_at
before update on public.user_devices
for each row
execute function public.set_push_notifications_updated_at();

alter table public.user_devices enable row level security;
alter table public.notification_logs enable row level security;

drop policy if exists "Users can view their own devices" on public.user_devices;
create policy "Users can view their own devices"
on public.user_devices
for select
using (auth.uid() = user_id);

drop policy if exists "Users can insert their own devices" on public.user_devices;
create policy "Users can insert their own devices"
on public.user_devices
for insert
with check (auth.uid() = user_id);

drop policy if exists "Users can update their own devices" on public.user_devices;
create policy "Users can update their own devices"
on public.user_devices
for update
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

drop policy if exists "Users can delete their own devices" on public.user_devices;
create policy "Users can delete their own devices"
on public.user_devices
for delete
using (auth.uid() = user_id);

drop policy if exists "Users can view their own notification logs" on public.notification_logs;
create policy "Users can view their own notification logs"
on public.notification_logs
for select
using (auth.uid() = user_id);
