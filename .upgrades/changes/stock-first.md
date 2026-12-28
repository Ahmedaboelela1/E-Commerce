---
type: patch
areas:
  - search
  - products
---

## Intent

Display available items first across the catalog, featured and related products.

## Invariants

- Keep filters, totals and sort order within each group.

## Integration guidance

Use grouped Vendure stock filters before pagination.

## Verification

- Run the browsing tests and verify the live catalog in both locales.
