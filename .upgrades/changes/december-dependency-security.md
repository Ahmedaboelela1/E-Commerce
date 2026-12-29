---
type: patch
areas:
  - tooling
  - platform.next
  - platform.i18n
  - platform.vendure
---

## Intent

Apply December security fixes to both dependency trees while retaining the Vendure 3.8 and Next 16 lines.

## Invariants

- Keep all Vendure packages on the same patch. Preserve the existing configuration for payments, SMTP, image origins and database migrations.
- Preserve storefront package age and install script restrictions.

## Integration guidance

Install from both lockfiles with npm ci. Review the remaining advisory paths in SECURITY-REVIEW-2026-12.md before promoting the branch. Apply next-intl 4.17.5 or newer as soon as the seven-day window permits.

## Verification

- Run upgrade validation, both builds, type checks, storefront lint and tests, and the backend scripts against disposable MySQL.
- Verify localized catalogue, product images, search, stock and account login on staging.
