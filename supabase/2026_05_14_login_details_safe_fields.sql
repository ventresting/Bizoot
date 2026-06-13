alter table public.recurring_payments
  add column if not exists login_email text,
  add column if not exists username text,
  add column if not exists sign_in_method text not null default 'email',
  add column if not exists password_hint text,
  add column if not exists recovery_email text,
  add column if not exists account_notes text;

alter table public.recurring_payments
  drop constraint if exists recurring_payments_sign_in_method_check;

alter table public.recurring_payments
  add constraint recurring_payments_sign_in_method_check
  check (sign_in_method in ('email', 'google', 'apple', 'facebook', 'phone', 'other'));
