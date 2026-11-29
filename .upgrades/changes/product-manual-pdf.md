---
type: minor
areas:
  - products
---

## Intent

Allow catalog editors to upload PDFs for product manuals directly in the Dashboard.

## Invariants

- Existing HTTPS manual links and other resource types still work.
- Accept PDF uploads only from catalog editors with access to the product's channel.
- Store uploaded manuals using persistent Vendure assets and link them when product content is saved.

## Integration guidance

Preserve the manual upload and resource asset checks when updating the Dashboard. No database migration is needed.

## Verification

Upload and save a PDF in Catalog tools, then open it from Product help. Check that existing URL manuals still open.
