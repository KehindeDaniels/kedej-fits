-- Catalogue: collections, products and product photos (brief §7, §18–19).
--
-- Same access model as client stories: the public API key can read and write
-- nothing; the Next.js server reads with the service key and admins edit
-- through server actions that verify the admin session. Photos live in the
-- public `catalogue` bucket.

create table public.collections (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  name text not null check (char_length(name) between 1 and 60),
  tagline text not null default '' check (char_length(tagline) <= 120),
  headline text check (char_length(headline) <= 120),
  singular text check (char_length(singular) <= 40),
  description text not null default '' check (char_length(description) <= 600),
  hero_image_path text,
  hero_image_alt text not null default '',
  hero_image_cutout boolean not null default false,
  hero_image_position text,
  backdrop_path text,
  featured boolean not null default false,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.products (
  id uuid primary key default gen_random_uuid(),
  collection_id uuid not null references public.collections (id) on delete restrict,
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  name text not null check (char_length(name) between 1 and 80),
  description text not null default '' check (char_length(description) <= 2000),
  -- Null means "price on request".
  price integer check (price >= 0),
  currency text not null default 'NGN',
  featured boolean not null default false,
  available boolean not null default true,
  whatsapp_enabled boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index products_collection_idx on public.products (collection_id, sort_order);

create table public.product_media (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products (id) on delete cascade,
  path text not null unique,
  alt text not null default '',
  type text not null default 'gallery'
    check (type in ('hero', 'gallery', 'detail', 'fabric', 'model')),
  -- Transparent cut-out (garment on a form) — shown on the studio plate.
  cutout boolean not null default false,
  position text,
  width integer check (width > 0),
  height integer check (height > 0),
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

create index product_media_product_idx on public.product_media (product_id, sort_order);

create or replace function public.touch_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger collections_touch before update on public.collections
  for each row execute function public.touch_updated_at();
create trigger products_touch before update on public.products
  for each row execute function public.touch_updated_at();

revoke all on public.collections, public.products, public.product_media from anon;
grant select, insert, update, delete on public.collections, public.products, public.product_media to service_role;
grant select, insert, update, delete on public.collections, public.products, public.product_media to authenticated;

alter table public.collections enable row level security;
alter table public.products enable row level security;
alter table public.product_media enable row level security;

create policy "Admins manage collections" on public.collections
  for all to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

create policy "Admins manage products" on public.products
  for all to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

create policy "Admins manage product media" on public.product_media
  for all to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'catalogue', 'catalogue', true, 15728640,
  array['image/webp', 'image/jpeg', 'image/png']
)
on conflict (id) do nothing;
