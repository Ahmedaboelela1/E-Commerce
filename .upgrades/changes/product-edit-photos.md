---
type: minor
areas:
  - products
---

## Intent

Open product editing in the Dashboard dialog and support images in product descriptions.

## Invariants

- Description and details images use the store's validated image uploader. Uploading inside a text editor leaves the gallery and the featured image intact.
- Preserve existing descriptions and rich details. Sanitize description images on save.

## Integration guidance

Preserve the Dashboard image upload controls and the product description's responsive image styling during upgrades.

## Verification

- Check a saved description image in the Dashboard and storefront. Verify the product gallery has the same assets.
- Check that scripts and unsafe image URLs are removed.
