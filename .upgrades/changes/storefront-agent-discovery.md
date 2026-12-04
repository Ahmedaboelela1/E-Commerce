---
type: patch
areas:
  - site
  - platform.vendure
---

## Intent

Expose public storefront metadata, a catalog sitemap, content signals, localized Markdown, a public price list rendered without JavaScript, and an MCP server card for the shared SkillVerse read-only resource service.

## Invariants

The public Shop API determines which catalog pages appear in the sitemap and supplies the current currency and prices shown on the localized price pages. Account, checkout and dashboard URLs stay out of the sitemap. The storefront proxy preserves locale redirects and returns Markdown only for explicit requests to storefront homepages.

## Integration guidance

Keep the catalog sitemap on the public Shop API and respect the storefront locale in canonical URLs.

## Verification

Verify sitemap entries, negotiated Markdown, alternate links and canonical URLs in both storefront languages, plus HTTP 404 for unknown pages. Verify that the price pages expose HTML prices and Offer or AggregateOffer markup, and that the card points to the SkillVerse storefront MCP endpoint.
