-- Pricing explorer (/pricing): category → garment type → service → tier →
-- matching catalogue pieces. See
-- Kaydej_Fits_Interactive_Pricing_Technical_Requirements.md.
--
-- Safe to re-run. The site works before this is applied (sewing-only copy is
-- simply empty, and the tabs follow the existing sections).

-- 1. Sewing-only tier copy ----------------------------------------------------
-- Separate from the complete-outfit copy: the customer brings the fabric, so a
-- complete-outfit inclusion like "premium fabric" must never appear here.
-- Empty until the owner writes (approves) it; empty copy is never shown.

alter table public.price_tiers
  add column if not exists sewing_description text not null default ''
    check (char_length(sewing_description) <= 400),
  add column if not exists sewing_inclusions text[] not null default '{}'
    check (cardinality(sewing_inclusions) <= 10);

-- 2. Category tabs --------------------------------------------------------------
-- Each rate-card section is a tab on the pricing page. Group by garment family
-- (only rows still on the original sections are touched — owner edits win).

update public.rate_card set section = 'Kaftans'
  where slug in ('kaftan-two-piece', 'kaftan-three-piece') and section = 'Native';
update public.rate_card set section = 'Pants' where slug = 'pants' and section = 'Separates';
update public.rate_card set section = 'Waistcoats' where slug = 'waistcoat' and section = 'Separates';

-- 3. Shirt names as printed on the owner's rate card ---------------------------

update public.rate_card set silver_label = 'China New', gold_label = 'Turkey'
  where slug = 'shirt' and silver_label = 'Classic' and gold_label = 'Turkish';
