-- Catalogue at scale: let Postgres filter, search, sort and page the catalogue
-- instead of the site loading every piece and doing it in memory.
--
--   products.list_price     the price a piece's card shows, kept by triggers
--   products.search_vector  words a search looks through, kept by triggers
--   catalogue_facets()      the filter choices of a collection, with counts
--   indexes                 one per listing order, published pieces only
--
-- `list_price` is for ORDERING AND FILTERING only. What a customer is quoted
-- still comes from src/lib/pricing.ts and the live rate card; the integration
-- tests check that the two agree for every combination.
--
-- Safe to re-run. The site works before this is applied (it falls back to a
-- bounded in-memory listing). Rollback: supabase/rollbacks/20261230090000_catalogue_scale.sql

begin;

-- 1. The displayed price ------------------------------------------------------
-- Mirrors resolveProductPricing() + displayPrice() in src/lib.

create or replace function public.product_list_price(
  p_garments text[], p_tiers text[], p_custom integer, p_price integer
) returns integer
language plpgsql stable
set search_path = ''
as $$
declare
  n integer := coalesce(cardinality(p_garments), 0);
  found_rows integer;
  full_rate integer[];    -- bronze, silver, gold; null = not offered
  sewing_rate integer[];
  tier integer;
  next_rate integer;
begin
  if n = 0 then return nullif(p_price, 0); end if;

  -- A tier is offered only when every garment has a rate in it.
  select count(*),
    array[
      case when count(r.full_bronze) = n then sum(r.full_bronze) end,
      case when count(r.full_silver) = n then sum(r.full_silver) end,
      case when count(r.full_gold) = n then sum(r.full_gold) end
    ]::integer[],
    array[
      case when count(r.sewing_bronze) = n then sum(r.sewing_bronze) end,
      case when count(r.sewing_silver) = n then sum(r.sewing_silver) end,
      case when count(r.sewing_gold) = n then sum(r.sewing_gold) end
    ]::integer[]
  into found_rows, full_rate, sewing_rate
  from unnest(p_garments) as g(slug)
  join public.rate_card r on r.slug = g.slug;

  if found_rows <> n then return nullif(p_price, 0); end if;

  select x.i into tier
  from public.price_tiers t
  cross join lateral (select array_position(array['bronze', 'silver', 'gold'], t.id) as i) x
  where t.id = any (p_tiers) and coalesce(full_rate[x.i], sewing_rate[x.i]) is not null
  order by t.featured desc, t.sort_order, x.i
  limit 1;

  if tier is null then return nullif(p_price, 0); end if;

  -- A custom price counts only inside its tier's range (up to the next tier's rate).
  if full_rate[tier] is not null and p_custom >= full_rate[tier] then
    select full_rate[i] into next_rate
    from generate_series(tier + 1, 3) as i
    where full_rate[i] is not null
    order by i limit 1;
    if next_rate is null or next_rate <= full_rate[tier] or p_custom < next_rate then
      return nullif(p_custom, 0);
    end if;
  end if;

  return nullif(coalesce(full_rate[tier], sewing_rate[tier]), 0);
end;
$$;

-- 2. Search words -------------------------------------------------------------
-- 'simple': no stemming or stop words, which are wrong for names like "Aso-oke".

create or replace function public.product_search_vector(
  p_name text, p_description text, p_fabrics text[], p_colours text[], p_collection uuid
) returns tsvector
language sql stable
set search_path = ''
as $$
  select to_tsvector('pg_catalog.simple', regexp_replace(
    concat_ws(' ', p_name, p_description, c.name,
      array_to_string(p_fabrics, ' '), array_to_string(p_colours, ' ')),
    '[^[:alnum:]]+', ' ', 'g'))
  from (select (select name from public.collections where id = p_collection) as name) c;
$$;

alter table public.products
  add column if not exists list_price integer,
  add column if not exists search_vector tsvector;

-- 3. Keep both up to date -----------------------------------------------------

create or replace function public.products_derive()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.list_price := public.product_list_price(new.garments, new.tiers, new.custom_price, new.price);
  new.search_vector := public.product_search_vector(
    new.name, new.description, new.fabrics, new.colours, new.collection_id);
  return new;
end;
$$;

drop trigger if exists products_derive on public.products;
create trigger products_derive
  before insert or update of name, description, fabrics, colours, collection_id,
    garments, tiers, custom_price, price
  on public.products
  for each row execute function public.products_derive();

-- A rate-card change reprices only the pieces made of the garments that changed.
-- (updated_at moves with it: the price on those pages really did change.)
create or replace function public.rate_card_reprice()
returns trigger
language plpgsql
set search_path = ''
as $$
declare
  changed text[];
begin
  if tg_op = 'INSERT' then
    select array_agg(slug) into changed from new_rows;
  elsif tg_op = 'DELETE' then
    select array_agg(slug) into changed from old_rows;
  else
    select array_agg(distinct s.slug) into changed
    from old_rows o
    full join new_rows n on n.slug = o.slug
    cross join lateral (values (o.slug), (n.slug)) as s(slug)
    where s.slug is not null
      and (o.full_bronze, o.full_silver, o.full_gold, o.sewing_bronze, o.sewing_silver, o.sewing_gold)
        is distinct from
          (n.full_bronze, n.full_silver, n.full_gold, n.sewing_bronze, n.sewing_silver, n.sewing_gold);
  end if;
  if changed is null then return null; end if;

  update public.products p set list_price = c.price
  from (
    select id, public.product_list_price(garments, tiers, custom_price, products.price) as price
    from public.products where garments && changed
  ) c
  where p.id = c.id and p.list_price is distinct from c.price;
  return null;
end;
$$;

drop trigger if exists rate_card_reprice_insert on public.rate_card;
drop trigger if exists rate_card_reprice_update on public.rate_card;
drop trigger if exists rate_card_reprice_delete on public.rate_card;
create trigger rate_card_reprice_insert after insert on public.rate_card
  referencing new table as new_rows
  for each statement execute function public.rate_card_reprice();
create trigger rate_card_reprice_update after update on public.rate_card
  referencing old table as old_rows new table as new_rows
  for each statement execute function public.rate_card_reprice();
create trigger rate_card_reprice_delete after delete on public.rate_card
  referencing old table as old_rows
  for each statement execute function public.rate_card_reprice();

-- The recommended tier decides the price of older pieces that still list several.
create or replace function public.price_tiers_reprice()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  update public.products p set list_price = c.price
  from (
    select id, public.product_list_price(garments, tiers, custom_price, products.price) as price
    from public.products where cardinality(garments) > 0 and cardinality(tiers) > 1
  ) c
  where p.id = c.id and p.list_price is distinct from c.price;
  return null;
end;
$$;

drop trigger if exists price_tiers_reprice on public.price_tiers;
create trigger price_tiers_reprice after insert or delete or update of featured, sort_order
  on public.price_tiers
  for each statement execute function public.price_tiers_reprice();

create or replace function public.collections_reindex()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  update public.products set search_vector = public.product_search_vector(
    name, description, fabrics, colours, collection_id)
  where collection_id = new.id;
  return null;
end;
$$;

drop trigger if exists collections_reindex on public.collections;
create trigger collections_reindex after update of name on public.collections
  for each row when (old.name is distinct from new.name)
  execute function public.collections_reindex();

-- Fill in existing rows without touching updated_at: nothing visible changed,
-- so the sitemap's lastmod must not move.
alter table public.products disable trigger products_touch;
update public.products set
  list_price = public.product_list_price(garments, tiers, custom_price, price),
  search_vector = public.product_search_vector(name, description, fabrics, colours, collection_id);
alter table public.products enable trigger products_touch;

-- 4. Filter choices -----------------------------------------------------------

create or replace function public.catalogue_facets(p_collection uuid default null)
returns jsonb
language sql stable
set search_path = ''
as $$
  -- Pieces with the same choices are counted together first: a large catalogue
  -- repeats a few hundred combinations, and unnesting is the expensive part.
  with sets as materialized (
    select fabrics, colours, sizes, count(*) as n, min(list_price) as low, max(list_price) as high
    from public.products
    where available and (p_collection is null or collection_id = p_collection)
    group by fabrics, colours, sizes
  ), tally as (
    select key, value, sum(n) as n
    from sets
    cross join lateral (
      select distinct 'fabric' as key, unnest(fabrics) as value
      union all select distinct 'colour', unnest(colours)
      union all select distinct 'size', unnest(sizes)
    ) v
    group by key, value
  )
  select jsonb_build_object(
    'total', (select coalesce(sum(n), 0) from sets),
    'min', (select min(low) from sets),
    'max', (select max(high) from sets),
    'fabric', coalesce((select jsonb_agg(jsonb_build_object('value', value, 'count', n)) from tally where key = 'fabric'), '[]'),
    'colour', coalesce((select jsonb_agg(jsonb_build_object('value', value, 'count', n)) from tally where key = 'colour'), '[]'),
    'size', coalesce((select jsonb_agg(jsonb_build_object('value', value, 'count', n)) from tally where key = 'size'), '[]')
  );
$$;

-- 5. Indexes ------------------------------------------------------------------
-- One per order a listing can be read in, covering published pieces only. `id`
-- last makes every order total, so paging never repeats or skips a piece.

create index if not exists products_listing_idx on public.products
  (collection_id, featured desc, sort_order, created_at desc, id) where available;
create index if not exists products_newest_idx on public.products
  (collection_id, created_at desc, id) where available;
create index if not exists products_price_idx on public.products
  (collection_id, list_price, id) where available;
create index if not exists products_price_desc_idx on public.products
  (collection_id, list_price desc nulls last, id) where available;
-- The same, across every collection (search, homepage, sitemap batches).
create index if not exists products_all_listing_idx on public.products
  (featured desc, sort_order, created_at desc, id) where available;
create index if not exists products_all_newest_idx on public.products
  (created_at desc, id) where available;
create index if not exists products_all_price_idx on public.products
  (list_price, id) where available;
create index if not exists products_all_price_desc_idx on public.products
  (list_price desc nulls last, id) where available;
create index if not exists products_sitemap_idx on public.products
  (created_at, id) where available;
create index if not exists products_search_idx on public.products using gin (search_vector);
create index if not exists products_garments_idx on public.products using gin (garments);

-- 6. Access: the server only, like the tables themselves ----------------------

revoke execute on function
  public.product_list_price(text[], text[], integer, integer),
  public.product_search_vector(text, text, text[], text[], uuid),
  public.catalogue_facets(uuid)
from public, anon;
grant execute on function
  public.product_list_price(text[], text[], integer, integer),
  public.product_search_vector(text, text, text[], text[], uuid)
to service_role, authenticated;
grant execute on function public.catalogue_facets(uuid) to service_role;

commit;

-- PostgREST learns about the new columns and function.
notify pgrst, 'reload schema';
