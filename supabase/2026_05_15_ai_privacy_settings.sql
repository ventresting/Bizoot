alter table public.user_settings
  add column if not exists ai_insights_enabled boolean not null default true,
  add column if not exists ai_local_only_enabled boolean not null default true,
  add column if not exists ai_cloud_processing_enabled boolean not null default false;
