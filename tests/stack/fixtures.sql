-- A small, invented catalogue that has one of everything the site must handle.
begin;
truncate public.collections, public.products, public.product_media, public.slug_redirects cascade;

insert into public.collections (id, slug, name, tagline, headline, singular, description, featured, sort_order) values
  ('c0000000-0000-4000-8000-000000000001', 'suits', 'Suits', 'Cut to command.', 'Modern Tailoring', 'Suit', 'Sharp tailoring, cut to your measure.', true, 1),
  ('c0000000-0000-4000-8000-000000000002', 'agbada', 'Agbada', 'Regal by nature.', 'Agbada, Reimagined', 'Agbada', 'Flowing robes for the grandest days.', true, 2),
  ('c0000000-0000-4000-8000-000000000003', 'senator', 'Senator', 'Quiet authority.', null, 'Senator', 'Refined two-piece sets.', true, 3),
  -- No pieces yet: live, but out of the index and the sitemap.
  ('c0000000-0000-4000-8000-000000000004', 'accessories', 'Accessories', 'The last word.', null, null, 'Caps and beads.', false, 4);

-- 60 suits: three listing pages.
insert into public.products (id, collection_id, slug, name, description, price, featured, sort_order, created_at,
  fabrics, colours, sizes, garments, tiers, add_ons, custom_price)
select
  ('a0000000-0000-4000-8000-' || lpad(i::text, 12, '0'))::uuid,
  'c0000000-0000-4000-8000-000000000001',
  'test-suit-' || i, 'Test Suit ' || i,
  case when i % 10 = 0 then 'With a hand-finished peak lapel.' else 'A two-piece suit.' end,
  null, i in (1, 2, 3), i, timestamptz '2026-10-01' + make_interval(hours => i),
  case i % 3 when 0 then array['Italian wool'] when 1 then array['Cashmere blend', 'Italian wool'] else array['Linen'] end,
  case i % 4 when 0 then array['Navy'] when 1 then array['Charcoal'] when 2 then array['Black'] else array['Navy', 'Black'] end,
  array['M', 'L'] || case when i % 5 = 0 then array['XXL'] else '{}'::text[] end,
  array['suit'], array[(array['bronze', 'silver', 'gold'])[1 + i % 3]], array['waistcoat', 'shirt'],
  case when i % 12 = 1 then 190000 end   -- silver's range is 180,000 to 209,999
from generate_series(1, 60) i;

insert into public.products (id, collection_id, slug, name, description, price, featured, available, whatsapp_enabled,
  sort_order, created_at, fabrics, colours, sizes, garments, tiers, add_ons) values
  ('b0000000-0000-4000-8000-000000000001', 'c0000000-0000-4000-8000-000000000002', 'slate-grand-agbada', 'Slate Grand Agbada',
    'A full grand agbada in slate aso-oke.', null, true, true, true, 1, '2026-10-02',
    array['Aso-oke', 'Brocade'], array['Slate', 'Ivory'], array['Made to measure', 'L'], array['kaftan-three-piece'], array['gold'], array['shirt']),
  ('b0000000-0000-4000-8000-000000000002', 'c0000000-0000-4000-8000-000000000002', 'enquiry-agbada', 'Enquiry Agbada',
    'Priced on request.', null, false, true, true, 2, '2026-10-03', array['Brocade'], array['Gold'], array['L'], '{}', array['bronze', 'silver', 'gold'], '{}'),
  ('b0000000-0000-4000-8000-000000000003', 'c0000000-0000-4000-8000-000000000002', 'paused-agbada', 'Paused Agbada',
    'Not taking orders for now.', 250000, false, true, false, 3, '2026-10-04', '{}', '{}', '{}', '{}', array['bronze', 'silver', 'gold'], '{}'),
  ('b0000000-0000-4000-8000-000000000004', 'c0000000-0000-4000-8000-000000000002', 'hidden-agbada', 'Hidden Agbada',
    'Unpublished.', 100000, false, false, true, 4, '2026-10-05', '{}', '{}', '{}', '{}', array['bronze', 'silver', 'gold'], '{}'),
  ('b0000000-0000-4000-8000-000000000005', 'c0000000-0000-4000-8000-000000000003', 'classic-senator', 'Classic Senator',
    'A senator set made in any tier.', null, true, true, true, 1, '2026-10-06',
    array['Cashmere blend'], array['White'], array['M'], array['kaftan-two-piece'], array['bronze', 'silver', 'gold'], array['pants']),
  ('b0000000-0000-4000-8000-000000000006', 'c0000000-0000-4000-8000-000000000003', 'unlinked-senator', 'Unlinked Senator',
    'Linked to a garment that left the rate card.', 80000, false, true, true, 2, '2026-10-07',
    array['Linen'], array['Olive'], array['M'], array['discontinued'], array['bronze'], '{}');

insert into public.product_media (product_id, path, alt, type, sort_order)
select p.id, 'products/' || p.slug || '-' || n || '.webp', p.name, case n when 0 then 'hero' else 'gallery' end, n
from public.products p cross join generate_series(0, 1) n;

-- Addresses that were renamed.
insert into public.slug_redirects (kind, old_slug, target_id) values
  ('product', 'grey-agbada', 'b0000000-0000-4000-8000-000000000001'),
  ('collection', 'formal-suits', 'c0000000-0000-4000-8000-000000000001');

insert into public.site_settings (id, whatsapp_number, email, instagram, location_line)
values (1, '2340000000000', 'studio@example.com', 'kedejfits.test', 'Lagos, Nigeria')
on conflict (id) do update set whatsapp_number = excluded.whatsapp_number, email = excluded.email,
  instagram = excluded.instagram, location_line = excluded.location_line;
commit;
analyze;
