create extension if not exists pgcrypto;

create table if not exists public.user_documents (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  linked_item_id text null,
  linked_item_type text null,
  title text not null,
  original_file_name text not null,
  file_path text not null,
  mime_type text not null,
  file_extension text not null,
  file_size bigint not null,
  document_category text not null,
  notes text null,
  uploaded_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.user_documents enable row level security;

drop policy if exists "Users can view own documents" on public.user_documents;
create policy "Users can view own documents"
on public.user_documents
for select
using (auth.uid() = user_id);

drop policy if exists "Users can insert own documents" on public.user_documents;
create policy "Users can insert own documents"
on public.user_documents
for insert
with check (auth.uid() = user_id);

drop policy if exists "Users can update own documents" on public.user_documents;
create policy "Users can update own documents"
on public.user_documents
for update
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

drop policy if exists "Users can delete own documents" on public.user_documents;
create policy "Users can delete own documents"
on public.user_documents
for delete
using (auth.uid() = user_id);

insert into storage.buckets (id, name, public)
select 'bizoot-documents', 'bizoot-documents', false
where not exists (
  select 1 from storage.buckets where id = 'bizoot-documents'
);

drop policy if exists "Users can read own bizoot documents" on storage.objects;
create policy "Users can read own bizoot documents"
on storage.objects
for select
using (
  bucket_id = 'bizoot-documents'
  and auth.uid()::text = split_part(name, '/', 1)
);

drop policy if exists "Users can upload own bizoot documents" on storage.objects;
create policy "Users can upload own bizoot documents"
on storage.objects
for insert
with check (
  bucket_id = 'bizoot-documents'
  and auth.uid()::text = split_part(name, '/', 1)
);

drop policy if exists "Users can update own bizoot documents" on storage.objects;
create policy "Users can update own bizoot documents"
on storage.objects
for update
using (
  bucket_id = 'bizoot-documents'
  and auth.uid()::text = split_part(name, '/', 1)
)
with check (
  bucket_id = 'bizoot-documents'
  and auth.uid()::text = split_part(name, '/', 1)
);

drop policy if exists "Users can delete own bizoot documents" on storage.objects;
create policy "Users can delete own bizoot documents"
on storage.objects
for delete
using (
  bucket_id = 'bizoot-documents'
  and auth.uid()::text = split_part(name, '/', 1)
);
