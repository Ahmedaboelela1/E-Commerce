---
type: patch
areas:
  - platform.next
  - platform.vendure
  - site
---

## Intent

Allow the Next.js production build to finish even when the Vendure Shop API is unavailable.

## Invariants

Shop API data is fetched when a request reaches the storefront. The existing query caching, channel selection and authentication rules still apply.

## Integration guidance

Keep the Shop API navigation, the home page's recently viewed section and the not-found page's collection suggestions behind request-time Suspense boundaries. The page shells can still be prerendered.

## Verification

Build the storefront against a Shop API fixture returning HTTP 503 and confirm the build issues zero Shop API requests. Start the build with a healthy fixture and confirm navigation and cart data load on request.
