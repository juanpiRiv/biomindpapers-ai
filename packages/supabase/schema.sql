-- ============================================================
-- BioMind Papers AI — Supabase Schema
-- ============================================================

-- Enable required extensions
create extension if not exists "uuid-ossp";

-- -----------------------------------------------------------
-- 1. Documents
-- -----------------------------------------------------------
create table if not exists documents (
  id          uuid primary key default uuid_generate_v4(),
  user_id     uuid not null references auth.users(id) on delete cascade,
  name        text not null,
  file_type   text not null,
  storage_path text not null,
  created_at  timestamptz not null default now()
);

alter table documents enable row level security;

-- Permissive policies (hackathon speed)
create policy "Users can view their own documents"
  on documents for select
  using (auth.uid() = user_id);

create policy "Users can insert their own documents"
  on documents for insert
  with check (auth.uid() = user_id);

create policy "Users can update their own documents"
  on documents for update
  using (auth.uid() = user_id);

create policy "Users can delete their own documents"
  on documents for delete
  using (auth.uid() = user_id);

-- -----------------------------------------------------------
-- 2. Analyses
-- -----------------------------------------------------------
create table if not exists analyses (
  id              uuid primary key default uuid_generate_v4(),
  document_id     uuid not null references documents(id) on delete cascade,
  summary         text not null default '',
  insights        jsonb not null default '[]'::jsonb,
  structured_data jsonb,
  created_at      timestamptz not null default now()
);

alter table analyses enable row level security;

create policy "Users can view analyses for their documents"
  on analyses for select
  using (
    exists (
      select 1 from documents
      where documents.id = analyses.document_id
        and documents.user_id = auth.uid()
    )
  );

create policy "Users can insert analyses for their documents"
  on analyses for insert
  with check (
    exists (
      select 1 from documents
      where documents.id = analyses.document_id
        and documents.user_id = auth.uid()
    )
  );

create policy "Users can update analyses for their documents"
  on analyses for update
  using (
    exists (
      select 1 from documents
      where documents.id = analyses.document_id
        and documents.user_id = auth.uid()
    )
  );

create policy "Users can delete analyses for their documents"
  on analyses for delete
  using (
    exists (
      select 1 from documents
      where documents.id = analyses.document_id
        and documents.user_id = auth.uid()
    )
  );

-- -----------------------------------------------------------
-- 3. Messages
-- -----------------------------------------------------------
create table if not exists messages (
  id          uuid primary key default uuid_generate_v4(),
  document_id uuid not null references documents(id) on delete cascade,
  role        text not null check (role in ('user', 'assistant', 'system')),
  content     text not null,
  created_at  timestamptz not null default now()
);

alter table messages enable row level security;

create policy "Users can view messages for their documents"
  on messages for select
  using (
    exists (
      select 1 from documents
      where documents.id = messages.document_id
        and documents.user_id = auth.uid()
    )
  );

create policy "Users can insert messages for their documents"
  on messages for insert
  with check (
    exists (
      select 1 from documents
      where documents.id = messages.document_id
        and documents.user_id = auth.uid()
    )
  );

create policy "Users can delete messages for their documents"
  on messages for delete
  using (
    exists (
      select 1 from documents
      where documents.id = messages.document_id
        and documents.user_id = auth.uid()
    )
  );

-- -----------------------------------------------------------
-- 4. Storage bucket for uploaded papers
-- -----------------------------------------------------------
insert into storage.buckets (id, name, public)
values ('papers', 'papers', false)
on conflict (id) do nothing;

-- Allow authenticated users to upload to their own folder
create policy "Users can upload papers"
  on storage.objects for insert
  with check (
    bucket_id = 'papers'
    and auth.role() = 'authenticated'
  );

-- Allow users to read their own uploads
create policy "Users can read their own papers"
  on storage.objects for select
  using (
    bucket_id = 'papers'
    and auth.role() = 'authenticated'
  );

-- Allow users to delete their own uploads
create policy "Users can delete their own papers"
  on storage.objects for delete
  using (
    bucket_id = 'papers'
    and auth.role() = 'authenticated'
  );
