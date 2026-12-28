---
type: patch
areas:
  - site
  - checkout
---

## Intent

Expose bilingual store policies before an order is placed.

## Invariants

- Keep registration numbers inside the terms page.
- Preserve checkout state when reviewing policies.

## Integration guidance

Keep the locale routes, sitemap, footer and order review links together.

## Verification

- Check both locales and open each review link in a separate tab.
