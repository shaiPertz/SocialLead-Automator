-- Carousel media: a post can now hold multiple ordered media items (images +
-- videos) instead of a single image. We add a jsonb array of { url, type } and
-- backfill it from the legacy single media_url. The media_url column is kept
-- (populated with the first item's url) for back-compat with the Make scenario.
--
-- Run via the Supabase SQL editor, or: supabase db push

alter table public.posts
  add column if not exists media_items jsonb not null default '[]'::jsonb;

-- Backfill existing rows: wrap the old single image as one carousel item.
update public.posts
set media_items = jsonb_build_array(jsonb_build_object('url', media_url, 'type', 'image'))
where media_url is not null
  and media_items = '[]'::jsonb;
