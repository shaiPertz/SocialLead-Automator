-- Per-user social OAuth connections (multi-tenant). Each user connects their own
-- LinkedIn / Twitter / Instagram account; the app publishes on their behalf.
--
-- SECURITY MODEL:
--   * Raw access/refresh tokens are NEVER stored in this table and NEVER reach the
--     browser or the Make.com payload. They live encrypted in Supabase Vault
--     (vault.secrets), which is not exposed through the anon/authenticated API.
--   * This table holds only metadata + opaque UUID references to the Vault secrets.
--     A reference UUID is useless without the service role, so even if the client
--     reads its own row it cannot resolve the token.
--   * INSERT/UPDATE happen only from Edge Functions using the service role; the
--     client may SELECT (metadata) and DELETE (disconnect) its own rows via RLS.
--
-- Requires the Supabase Vault extension. Enable it in the dashboard
-- (Integrations -> Vault) or:  create extension if not exists supabase_vault;
--
-- Run via the Supabase SQL editor, or: supabase db push

create extension if not exists "pgcrypto";

create table public.social_connections (
  id                      uuid primary key default gen_random_uuid(),
  user_id                 uuid not null default auth.uid() references auth.users(id) on delete cascade,
  platform                text not null check (platform in ('linkedin','twitter','instagram')),
  provider_account_id     text,                 -- URN / account id on the network
  account_name            text,                 -- display name shown in the UI
  scopes                  text[] not null default '{}',
  access_token_secret_id  uuid,                 -- reference into vault.secrets
  refresh_token_secret_id uuid,                 -- reference into vault.secrets
  expires_at              timestamptz,          -- access-token expiry (for refresh)
  status                  text not null default 'connected'
                            check (status in ('connected','expired','revoked')),
  created_at              timestamptz not null default now(),
  updated_at              timestamptz not null default now(),
  unique (user_id, platform)
);

alter table public.social_connections enable row level security;

-- The client may read and delete (disconnect) only its own connections.
-- Note: there is intentionally NO insert/update policy — those paths run only
-- through Edge Functions with the service role, which bypasses RLS.
create policy "sc_select_own" on public.social_connections
  for select using (auth.uid() = user_id);
create policy "sc_delete_own" on public.social_connections
  for delete using (auth.uid() = user_id);

create index social_connections_user_idx on public.social_connections (user_id);

-- ---------------------------------------------------------------------------
-- Vault access wrappers. Vault lives in the `vault` schema, which PostgREST
-- does not expose. These SECURITY DEFINER wrappers let the Edge Functions
-- (service role only) store/read/delete token secrets via supabase.rpc().
-- Execute is revoked from anon/authenticated so the client can never call them.
-- ---------------------------------------------------------------------------

create or replace function public.store_secret(p_secret text, p_name text)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_id uuid;
begin
  select vault.create_secret(p_secret, p_name) into v_id;
  return v_id;
end;
$$;

create or replace function public.read_secret(p_id uuid)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_secret text;
begin
  select decrypted_secret into v_secret
  from vault.decrypted_secrets
  where id = p_id;
  return v_secret;
end;
$$;

create or replace function public.delete_secret(p_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  delete from vault.secrets where id = p_id;
end;
$$;

revoke execute on function public.store_secret(text, text)  from public, anon, authenticated;
revoke execute on function public.read_secret(uuid)         from public, anon, authenticated;
revoke execute on function public.delete_secret(uuid)       from public, anon, authenticated;
grant  execute on function public.store_secret(text, text)  to service_role;
grant  execute on function public.read_secret(uuid)         to service_role;
grant  execute on function public.delete_secret(uuid)       to service_role;
