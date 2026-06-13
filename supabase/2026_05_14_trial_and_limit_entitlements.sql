alter table public.user_profiles
  add column if not exists trial_started_at timestamptz,
  add column if not exists trial_ends_at timestamptz,
  add column if not exists is_premium_override boolean not null default false,
  add column if not exists subscription_limit integer not null default 5;

update public.user_profiles
set subscription_limit = 5
where subscription_limit is null or subscription_limit <= 0;
