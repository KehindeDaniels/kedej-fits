-- SEO: optional editorial overrides + redirects for renamed addresses.
--
-- Everything else search engines need (descriptions, share images, structured
-- data, sitemap entries) is generated from data that already exists, so only
-- the two fields an editor genuinely writes by hand are added. Left empty,
-- the site writes sensible copy itself.

alter table public.collections
  add column seo_title text check (char_length(seo_title) <= 120),
  add column seo_description text check (char_length(seo_description) <= 300);

alter table public.products
  add column seo_title text check (char_length(seo_title) <= 120),
  add column seo_description text check (char_length(seo_description) <= 300);

-- When a slug changes, the old address is kept here so existing links and
-- indexed URLs 301 to the new one instead of breaking. `target_id` is the
-- product/collection id (no foreign key: a deleted target simply stops
-- redirecting and the old address becomes a 404).
create table public.slug_redirects (
  kind text not null check (kind in ('product', 'collection')),
  old_slug text not null,
  target_id uuid not null,
  created_at timestamptz not null default now(),
  primary key (kind, old_slug)
);

revoke all on public.slug_redirects from anon, authenticated;
grant select, insert, update, delete on public.slug_redirects to service_role;
alter table public.slug_redirects enable row level security;
