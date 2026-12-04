---
type: patch
areas:
  - platform.vendure
  - tooling
---

## Intent

Return HTTP 404 when a public product or collection slug or a dashboard route does not exist.

## Invariants

The Shop API is the source of truth for catalog visibility. Existing product and collection pages retain streaming and locale routing. An upstream failure leaves the route's existing error handling in control.

## Integration guidance

Keep the existence checks in the request proxy so the status can be set before a page starts streaming.

The dashboard build writes a route manifest next to the compiled UI. When registering a new dashboard extension, add its entry to the manifest generator.

## Verification

Verify GET and HEAD status codes for existing and missing product and collection slugs in both languages.
Verify that dashboard login, order details, shop operations and built assets still load, and that unmatched dashboard paths return 404.
