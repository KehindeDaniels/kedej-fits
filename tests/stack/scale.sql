-- :pieces invented pieces (with photos) on top of the fixtures, for measuring.
begin;
insert into public.products (id, collection_id, slug, name, description, featured, available, sort_order, created_at,
  fabrics, colours, sizes, garments, tiers, add_ons, custom_price)
select
  gen_random_uuid(),
  ('c0000000-0000-4000-8000-00000000000' || (case when i % 10 < 6 then 1 when i % 10 < 9 then 2 else 3 end))::uuid,
  'scale-' || i,
  (array['Midnight', 'Ivory', 'Emerald', 'Burgundy', 'Charcoal', 'Royal', 'Sand', 'Copper'])[1 + i % 8] || ' '
    || (array['Heritage', 'Signature', 'Atelier', 'Regent', 'Lagos'])[1 + (i / 8) % 5] || ' ' || i,
  'An invented piece used to measure the catalogue at scale.',
  i % 500 = 0, i % 25 <> 0, i % 1000, timestamptz '2025-01-01' + make_interval(mins => i * 7),
  array[(array['Italian wool', 'Linen', 'Cashmere blend', 'Aso-oke', 'Brocade', 'Velvet'])[1 + i % 6]],
  array[(array['Navy', 'Black', 'Charcoal', 'Ivory', 'Emerald', 'Burgundy', 'Gold'])[1 + i % 7]],
  array[(array['S', 'M', 'L', 'XL', 'XXL'])[1 + i % 5]],
  array[(array['suit', 'kaftan-three-piece', 'kaftan-two-piece'])[1 + i % 3]],
  array[(array['bronze', 'silver', 'gold'])[1 + (i / 3) % 3]], array['shirt'],
  null
from generate_series(1, :pieces) i;
insert into public.product_media (product_id, path, alt, type, sort_order)
select p.id, 'products/' || p.slug || '-' || n || '.webp', p.name, case n when 0 then 'hero' else 'gallery' end, n
from public.products p cross join generate_series(0, 1) n where p.slug like 'scale-%';
commit;
vacuum analyze;
