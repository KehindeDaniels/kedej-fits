# Custom product price within its tier — design

**Date:** 2026-11-17 · **Size:** small change

## Why

Not every agbada (or suit, or kaftan) is the same. A tier is really a range
that starts at the rate-card price, so the owner needs to price a heavier or
more detailed piece higher — without breaking the promise that every price
comes from the rate card.

## What

- A product priced from the rate card gets an optional **custom price** for
  the **complete outfit** only.
- Empty → the product uses the rate-card price, exactly as today.
- The allowed range is **from the product's tier price up to just under the
  next tier's price** for the same garments, e.g. Silver three-piece kaftan
  ₦195,000 → ₦299,999 (Gold starts at ₦300,000).
- **Gold** has no tier above it: minimum is the Gold price, no maximum.
- Pieces made of several garments (suit + waistcoat) use the summed prices.
- **Sewing only** is unchanged: always the rate-card price.
- Add-ons are unchanged and still add on top.

## Non-goals / anti-goals

- No change to existing site wording (the owner asked for this). The only
  new text is the admin field's label and its range hint.
- No custom sewing-only price.
- Never let a stored custom price show a number outside its tier's range.

## Approaches considered

- **A. New `custom_price` column on products (chosen).** Clear meaning,
  nothing live changes by accident.
- B. Reuse the existing `price` ("Fixed price") column. Rejected: it already
  means "not on the rate card at all", and stale values could silently change
  live prices.
- (Range source) Owner-typed "up to" price per tier was offered; owner chose
  "up to the next tier's start" instead.

## How

- Migration: `products.custom_price integer null check (custom_price >= 0)`.
- `resolveProductPricing` carries the custom price on `ProductPricing`; one
  helper gives a piece's price for (tier, service) — custom for complete
  outfit, rate card otherwise — and every place that prices a *product*
  (product page, configurator/quote, WhatsApp message, pricing explorer
  offerings, cards, admin list, SEO JSON-LD) uses it. Rate-card *tier*
  rates on the pricing page stay the plain rate card.
- Admin product form (and Quick add): optional "Custom price (complete
  outfit)" field showing the allowed range for the chosen garments + tier.
- Server-side validation on save: reject a price outside the range, with the
  range in the error message.

## Builder's calls (flagged for the owner)

- **Rate card changes later** and a saved custom price falls outside the new
  range: the site ignores it and shows the rate-card price (never invents or
  silently clamps); the admin products list marks the piece so it can be
  fixed.
- Changing a product's tier or garments re-validates the custom price on save.
- Folder import doesn't set custom prices (can be added later).
