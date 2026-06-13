alter table if exists public.user_settings
  add column if not exists preferred_language text default 'English',
  add column if not exists date_format text default 'MMM d, yyyy',
  add column if not exists first_day_of_week text default 'Monday',
  add column if not exists compact_mode_enabled boolean default false;
