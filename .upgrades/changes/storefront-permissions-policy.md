---
type: patch
areas:
  - tooling
---

## Intent

Restrict browser permissions that the storefront does not use.

## Invariants

The storefront denies browser access to the camera, microphone, and geolocation. The policy applies to both storefront locales.

## Integration guidance

Rebuild the customer storefront from the current Git revision. Next.js compiles the response headers into the production build.

## Verification

Check `Permissions-Policy` and the existing security headers on successful responses from `/en` and `/ar` after deployment.
