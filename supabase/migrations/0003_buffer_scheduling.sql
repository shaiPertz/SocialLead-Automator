-- Pivot to Buffer publishing + server-managed scheduling + notifications.
--   * posts.status gains 'sent' / 'sending' / 'error' (replaces 'published').
--   * notifications table feeds the in-app bell (esp. for scheduled posts that
--     fire while the user is offline).
--   * pg_cron + pg_net power the scheduler (the cron job itself is created
--     out-of-band so the shared secret never lands in version control).
--   * the old per-user OAuth machinery (social_connections + Vault wrappers) is
--     dropped — publishing now goes through Make -> Buffer.

-- 1. posts.status: published -> sent, plus scheduling lifecycle states.
-- Drop the old constraint BEFORE migrating values (the old check forbids 'sent').
alter table public.posts drop constraint if exists posts_status_check;
update public.posts set status = 'sent' where status = 'published';
alter table public.posts
  add constraint posts_status_check check (status in ('scheduled','sending','sent','error'));
alter table public.posts alter column status set default 'sent';

-- 2. In-app notifications.
create table public.notifications (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null default auth.uid() references auth.users(id) on delete cascade,
  post_id    uuid references public.posts(id) on delete set null,
  type       text not null default 'post_sent',
  message    text not null,
  read       boolean not null default false,
  created_at timestamptz not null default now()
);

alter table public.notifications enable row level security;

-- Owner can read/insert/mark-read their own. The scheduler (service role) bypasses RLS.
create policy "notif_select_own" on public.notifications
  for select using (auth.uid() = user_id);
create policy "notif_insert_own" on public.notifications
  for insert with check (auth.uid() = user_id);
create policy "notif_update_own" on public.notifications
  for update using (auth.uid() = user_id) with check (auth.uid() = user_id);

create index notifications_user_idx on public.notifications (user_id, created_at desc);

-- 3. Scheduler extensions (the cron job is scheduled separately, see deploy notes).
create extension if not exists pg_cron;
create extension if not exists pg_net;

-- 4. Drop the obsolete per-user OAuth machinery.
drop table if exists public.social_connections cascade;
drop function if exists public.store_secret(text, text);
drop function if exists public.read_secret(uuid);
drop function if exists public.delete_secret(uuid);
