---
type: patch
areas:
  - commerce
  - products
  - platform.vendure
  - tooling
---

## Intent

Harden storefront and dashboard responses, session cookies, and production image fetching. Update compatible dependencies with published fixes.

## Invariants

The storefront uses HTTPS session cookies in production. Local Vendure images are available in development. The dashboard allows same-origin frames for its own content.

## Integration guidance

Deploy the storefront and Vendure backend on their HTTPS URLs. Retain the existing proxy and CORS settings.

## Verification

Check storefront and dashboard response headers, customer sign-in, cart changes, image loading, and order receipt preview.
