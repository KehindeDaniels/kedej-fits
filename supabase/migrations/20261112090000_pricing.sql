-- Pricing: the owner's Bronze / Silver / Gold rate card becomes the single
-- source of every price on the site.
--
--   price = rate-card garments for the chosen tier (+ chosen add-ons)
--
-- A product lists the rate-card garments it is made of (a three-piece suit is
-- `suit` + `waistcoat`), the tiers it can be made in, and optional add-ons
-- ("complete the look"). Its own `price` column is kept only for one-off
-- pieces that are not built from the rate card.

-- 1. Tiers -----------------------------------------------------------------

create table public.price_tiers (
  id text primary key check (id in ('bronze', 'silver', 'gold')),
  name text not null check (char_length(name) between 1 and 30),
  tagline text not null default '' check (char_length(tagline) <= 60),
  -- What this tier is, in a sentence or two. Shown only when filled in.
  description text not null default '' check (char_length(description) <= 400),
  -- Concrete inclusions (fabric grade, fittings, finishing…). Shown only when filled in.
  inclusions text[] not null default '{}' check (cardinality(inclusions) <= 10),
  -- The tier the site recommends (pre-selected, framed). One at most.
  featured boolean not null default false,
  sort_order integer not null default 0,
  updated_at timestamptz not null default now()
);

create unique index price_tiers_one_featured on public.price_tiers (featured) where featured;

insert into public.price_tiers (id, name, tagline, featured, sort_order) values
  ('bronze', 'Bronze', 'The Essential', false, 1),
  ('silver', 'Silver', 'The Considered', true, 2),
  ('gold', 'Gold', 'The Signature', false, 3)
on conflict (id) do nothing;

-- 2. Rate card ---------------------------------------------------------------

create table public.rate_card (
  slug text primary key check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  name text not null check (char_length(name) between 1 and 60),
  -- Group heading on the pricing page, e.g. "Suits", "Native".
  section text not null default '' check (char_length(section) <= 40),
  description text not null default '' check (char_length(description) <= 200),
  -- Complete outfit (fabric + tailoring). Null = not offered in that tier.
  full_bronze integer check (full_bronze >= 0),
  full_silver integer check (full_silver >= 0),
  full_gold integer check (full_gold >= 0),
  -- Sewing only (client brings fabric). Null = not offered.
  sewing_bronze integer check (sewing_bronze >= 0),
  sewing_silver integer check (sewing_silver >= 0),
  sewing_gold integer check (sewing_gold >= 0),
  -- Optional per-tier name, for items that differ by tier (the shirts).
  bronze_label text check (char_length(bronze_label) <= 40),
  silver_label text check (char_length(silver_label) <= 40),
  gold_label text check (char_length(gold_label) <= 40),
  sort_order integer not null default 0,
  updated_at timestamptz not null default now()
);

-- The owner's rate card, November 2026.
insert into public.rate_card
  (slug, name, section, description, full_bronze, full_silver, full_gold, sewing_bronze, sewing_silver, sewing_gold, bronze_label, silver_label, gold_label, sort_order)
values
  ('suit', 'Custom-made suit', 'Suits', 'Jacket and trousers, cut to your measure.', 120000, 180000, 210000, null, null, null, null, null, null, 1),
  ('kaftan-two-piece', 'Two-piece kaftan', 'Native', 'Top and trousers — Senator and kaftan styles.', 60000, 90000, 125000, 30000, 45000, 55000, null, null, null, 2),
  ('kaftan-three-piece', 'Three-piece kaftan', 'Native', 'Top, trousers and outer robe — Agbada styles.', 110000, 195000, 300000, 55000, 115000, 175000, null, null, null, 3),
  ('pants', 'Trousers', 'Separates', 'A tailored pair on its own.', 30000, 45000, 50000, null, null, null, null, null, null, 4),
  ('waistcoat', 'Waistcoat', 'Separates', 'Worn with a suit or over native wear.', 25000, 40000, 45000, null, null, null, null, null, null, 5),
  ('shirt', 'Shirt', 'Shirts', 'A different shirt fabric at each tier.', 13000, 15000, 35000, null, null, null, 'Akube', 'Classic', 'Turkish', 6)
on conflict (slug) do nothing;

-- 3. Products link to the rate card ------------------------------------------

alter table public.products
  add column garments text[] not null default '{}',
  add column tiers text[] not null default array['bronze', 'silver', 'gold'],
  add column add_ons text[] not null default '{}';

alter table public.products
  add constraint products_pricing_size check (
    cardinality(garments) <= 6 and cardinality(add_ons) <= 6
    and tiers <@ array['bronze', 'silver', 'gold']
  );

-- The starter catalogue, mapped onto the rate card. Their old placeholder
-- prices are cleared: the rate card now prices them.
update public.products set garments = array['kaftan-three-piece'], add_ons = '{}', price = null
  where slug = 'brocade-agbada';
update public.products set garments = array['suit', 'waistcoat'], add_ons = array['shirt'], price = null
  where slug = 'charcoal-three-piece';
update public.products set garments = array['suit'], add_ons = array['waistcoat', 'shirt', 'pants'], price = null
  where slug = 'midnight-two-piece';
update public.products set garments = array['kaftan-two-piece'], add_ons = array['pants'], price = null
  where slug in ('classic-senator', 'linen-senator', 'ivory-kaftan');

-- 4. Access ------------------------------------------------------------------

create trigger price_tiers_touch before update on public.price_tiers
  for each row execute function public.touch_updated_at();
create trigger rate_card_touch before update on public.rate_card
  for each row execute function public.touch_updated_at();

revoke all on public.price_tiers, public.rate_card from anon;
grant select, insert, update, delete on public.price_tiers, public.rate_card to service_role;
grant select, insert, update, delete on public.price_tiers, public.rate_card to authenticated;

alter table public.price_tiers enable row level security;
alter table public.rate_card enable row level security;

create policy "Admins manage price tiers" on public.price_tiers
  for all to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

create policy "Admins manage the rate card" on public.rate_card
  for all to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));
