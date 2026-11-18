-- Custom complete-outfit price per piece, inside its tier's range.
-- See docs/superpowers/specs/2026-11-17-custom-product-price-design.md.
--
-- Null = the piece uses its rate-card price. The range (tier rate up to just
-- under the next tier's) depends on the rate card, so it is checked when the
-- piece is saved and again whenever a price is shown — a stored value that has
-- fallen out of range is ignored, never clamped.
--
-- Safe to re-run. The site works before this is applied.

alter table public.products
  add column if not exists custom_price integer check (custom_price >= 0);
