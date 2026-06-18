-- Posts history: stores every post published through the app so it can be
-- listed, edited, and deleted. RLS scopes each row to its owner, so the
-- client's anon key + Supabase Auth session is sufficient (no service role).
--
-- Run via the Supabase SQL editor, or: supabase db push

create extension if not exists "pgcrypto";

create table public.posts (
  id           uuid primary key default gen_random_uuid(),
  user_id      uuid not null default auth.uid() references auth.users(id) on delete cascade,
  content      text not null,
  media_url    text,
  platforms    jsonb not null default '{}'::jsonb,
  scheduled_at timestamptz,
  status       text not null default 'published' check (status in ('published','scheduled')),
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);

alter table public.posts enable row level security;

create policy "posts_select_own" on public.posts
  for select using (auth.uid() = user_id);
create policy "posts_insert_own" on public.posts
  for insert with check (auth.uid() = user_id);
create policy "posts_update_own" on public.posts
  for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "posts_delete_own" on public.posts
  for delete using (auth.uid() = user_id);

create index posts_user_created_idx on public.posts (user_id, created_at desc);
