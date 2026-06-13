alter table public.recurring_payments
  add column if not exists provider_name text,
  add column if not exists renewal_date timestamptz,
  add column if not exists contract_end_date timestamptz,
  add column if not exists management_url text,
  add column if not exists policy_number text,
  add column if not exists document_label text,
  add column if not exists is_essential boolean not null default false,
  add column if not exists is_cancellable boolean not null default true;

alter table public.recurring_payments
  drop constraint if exists recurring_payments_category_check;

alter table public.recurring_payments
  add constraint recurring_payments_category_check
  check (
    category in (
      'subscription',
      'rent',
      'utilities',
      'insurance',
      'internet',
      'phone',
      'gym',
      'loan',
      'membership',
      'contract',
      'other'
    )
  );

update public.recurring_payments
set
  category = case lower(category)
    when 'utility' then 'utilities'
    when 'bill' then 'phone'
    when 'subscription' then 'subscription'
    when 'rent' then 'rent'
    when 'insurance' then 'insurance'
    when 'membership' then 'membership'
    when 'other' then 'other'
    else lower(category)
  end,
  provider_name = coalesce(nullif(provider_name, ''), name),
  management_url = coalesce(nullif(management_url, ''), cancellation_url),
  is_essential = case
    when lower(category) = 'subscription' then false
    else true
  end;

create index if not exists recurring_payments_user_category_idx
  on public.recurring_payments (user_id, category);

create index if not exists recurring_payments_user_renewal_idx
  on public.recurring_payments (user_id, renewal_date);

create index if not exists recurring_payments_user_contract_end_idx
  on public.recurring_payments (user_id, contract_end_date);
