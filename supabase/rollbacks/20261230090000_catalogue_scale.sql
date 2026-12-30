-- Undoes supabase/migrations/20261230090000_catalogue_scale.sql. No customer or
-- editorial data is lost: everything it added is derived. The site falls back
-- to its bounded in-memory listing.
begin;
drop trigger if exists collections_reindex on public.collections;
drop trigger if exists price_tiers_reprice on public.price_tiers;
drop trigger if exists rate_card_reprice_insert on public.rate_card;
drop trigger if exists rate_card_reprice_update on public.rate_card;
drop trigger if exists rate_card_reprice_delete on public.rate_card;
drop trigger if exists products_derive on public.products;
drop index if exists public.products_listing_idx, public.products_newest_idx, public.products_price_idx,
  public.products_price_desc_idx, public.products_all_price_desc_idx,
  public.products_all_listing_idx, public.products_all_newest_idx, public.products_all_price_idx,
  public.products_sitemap_idx, public.products_search_idx, public.products_garments_idx;
drop function if exists public.catalogue_facets(uuid);
drop function if exists public.collections_reindex();
drop function if exists public.price_tiers_reprice();
drop function if exists public.rate_card_reprice();
drop function if exists public.products_derive();
alter table public.products drop column if exists search_vector, drop column if exists list_price;
drop function if exists public.product_search_vector(text, text, text[], text[], uuid);
drop function if exists public.product_list_price(text[], text[], integer, integer);
commit;
notify pgrst, 'reload schema';
