---
type: patch
areas:
  - site
  - platform.vendure
---

## Intent

Resolve the Undici advisories fixed in 7.30.4 by pinning the storefront and Vendure dependency trees to 7.30.5. Use 6.29.2 for Vendure dependencies that still require Undici 6 and need the security fixes for that major.

## Invariants

Keep each transitive Undici dependency on the major version its parent package supports.

## Integration guidance

Keep the major-scoped overrides and both lockfiles in sync when updating the client or its parent packages.

## Verification

Use `npm ls undici --all` after clean installs in the repository root and `commerce-backend`. Verify storefront tests, types, lint and production build, and compile the Vendure server.
