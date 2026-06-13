alter table if exists public.recurring_payments
  add column if not exists price_history jsonb not null default '[]'::jsonb,
  add column if not exists last_amount_change_date timestamptz,
  add column if not exists percentage_change numeric not null default 0,
  add column if not exists change_reason text;

create index if not exists recurring_payments_last_amount_change_idx
  on public.recurring_payments (last_amount_change_date);
