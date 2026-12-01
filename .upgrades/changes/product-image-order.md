---
type: minor
areas:
  - commerce
  - products
---

## Intent

Let store admins and sellers arrange product images and choose the main storefront photo in the product editor.

## Invariants

The first image is the featured asset. Saving preserves the order of the gallery through Vendure asset positions. Opening an existing product puts its current featured image first.

## Integration guidance

Build and deploy the Vendure backend and its dashboard together. Image order and the featured image use the existing catalog fields.

## Verification

Open a product with at least three images. Move an image with the arrows and choose another with **Set as main**. Save, reopen the product, and verify the gallery order and storefront cover.
