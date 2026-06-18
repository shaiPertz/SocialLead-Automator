-- Per-user DAILY usage counter for the AI Magic Polish feature. The Edge
-- Function (supabase/functions/ai-polish) enforces the daily limit and writes
-- here with the service role (bypassing RLS), counting only successful
-- rewrites. The client only ever reads its own rows. One row per user/day.
--
-- Run via the Supabase SQL editor, or: supabase db push

create table public.ai_polish_usage (
  user_id    uuid not null default auth.uid() references auth.users(id) on delete cascade,
  usage_date date not null default (now() at time zone 'utc')::date,
  count      int  not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (user_id, usage_date)
);

alter table public.ai_polish_usage enable row level security;

-- Read-own only. Inserts/updates are performed by the Edge Function using the
-- service role key, so no insert/update policy is granted to end users.
create policy "ai_polish_usage_select_own" on public.ai_polish_usage
  for select using (auth.uid() = user_id);
