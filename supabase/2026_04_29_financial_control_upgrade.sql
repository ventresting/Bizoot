alter table public.recurring_payments
  add column if not exists previous_amount numeric(12, 2),
  add column if not exists previous_amount_changed_at timestamptz,
  add column if not exists is_trial boolean not null default false,
  add column if not exists trial_end_date date,
  add column if not exists trial_reminder_enabled boolean not null default true,
  add column if not exists cancellation_url text,
  add column if not exists cancellation_notes text,
  add column if not exists cancelled_at timestamptz;

alter table public.recurring_payments
  drop constraint if exists recurring_payments_status_check;

alter table public.recurring_payments
  add constraint recurring_payments_status_check
  check (status in ('active', 'paused', 'cancelled', 'completed'));

create index if not exists recurring_payments_user_status_idx
  on public.recurring_payments (user_id, status);

create index if not exists recurring_payments_user_trial_end_idx
  on public.recurring_payments (user_id, trial_end_date);
