---
type: patch
areas:
  - site
  - platform.vendure
---

## Intent

Expose public storefront metadata, a catalog sitemap, content signals and localized Markdown discovery resources.

## Invariants

The public Shop API determines which catalog pages appear in the sitemap. Account, checkout and dashboard URLs stay out of the sitemap. The storefront proxy preserves locale redirects and returns Markdown only for explicit requests to storefront homepages.

## Integration guidance

Keep the catalog sitemap on the public Shop API and respect the storefront locale in canonical URLs.

## Verification

Verify sitemap entries, negotiated Markdown, alternate links and canonical URLs in both storefront languages, plus HTTP 404 for unknown pages.
