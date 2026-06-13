create table if not exists public.custom_subscription_services (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  normalized_name text not null,
  category text,
  frequency text,
  amount numeric,
  cancellation_url text,
  website text,
  icon text,
  aliases text[] not null default '{}',
  usage_count integer not null default 1,
  is_user_created boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint custom_subscription_services_user_normalized_unique unique (user_id, normalized_name)
);

alter table public.custom_subscription_services enable row level security;

create policy if not exists "custom services select own"
on public.custom_subscription_services
for select
using (auth.uid() = user_id);

create policy if not exists "custom services insert own"
on public.custom_subscription_services
for insert
with check (auth.uid() = user_id);

create policy if not exists "custom services update own"
on public.custom_subscription_services
for update
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

create policy if not exists "custom services delete own"
on public.custom_subscription_services
for delete
using (auth.uid() = user_id);

create table if not exists public.service_suggestions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete set null,
  name text not null,
  normalized_name text not null,
  category text,
  cancellation_url text,
  website text,
  source text not null default 'user_submission',
  status text not null default 'pending',
  created_at timestamptz not null default now()
);

alter table public.service_suggestions enable row level security;

create policy if not exists "service suggestions select own"
on public.service_suggestions
for select
using (auth.uid() = user_id or user_id is null);

create policy if not exists "service suggestions insert own"
on public.service_suggestions
for insert
with check (auth.uid() = user_id or user_id is null);
