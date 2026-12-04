---
type: patch
areas:
  - platform.vendure
---

## Intent

Restore Vendure startup after the NestJS GraphQL dependency update.

## Invariants

Vendure, the Apollo driver and the shop's custom resolvers load the same Vendure-compatible NestJS GraphQL release. Catalog search keeps Vendure's full-text search resolver. Existing response headers and secure cookie settings still apply.

## Integration guidance

Keep the NestJS GraphQL release within the range supported by Vendure. The overrides retain patched WebSocket and GraphQL utility releases for this dependency. Revalidate them when upgrading Vendure or NestJS.

## Verification

Check the installed NestJS GraphQL dependency tree, boot Vendure against a disposable database and verify that the Shop API, catalog search and dashboard respond.
