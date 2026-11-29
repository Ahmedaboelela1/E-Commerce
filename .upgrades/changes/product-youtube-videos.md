---
type: minor
areas:
  - commerce
  - products
---

## Intent

Add YouTube video links to the product editor and display the players below the description and details on the product page.

## Invariants

Only validated YouTube video IDs are stored. The editor uses the existing catalog permissions and product version check. The same videos appear in both storefront languages.

## Integration guidance

Redeploy the Vendure backend and Dashboard, then the storefront. Vendure applies an additive migration for the nullable video list at startup. The existing product-content response carries the list.

## Verification

In Products, edit a product and enter two YouTube links on separate lines. Save, reopen the editor, and check the players and watch links in both storefront languages. Clear the field and verify that the section disappears.
