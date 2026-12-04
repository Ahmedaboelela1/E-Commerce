---
type: patch
areas:
  - tooling
  - platform.vendure
---

## Intent

Use tar 8.1.2 for the storefront release tool, flatted 3.6.1 in both npm trees, and mysql2 3.26.1 in Vendure.

## Invariants

The upgrade prepares a release from a Git archive and extracts that archive into its designated verification directory.

## Integration guidance

Run the release tooling on Node.js 22 or later. Use the promise-based `extract` API when unpacking release archives.

## Verification

Verify the installed dependency versions, run the storefront upgrade tests and production build, and compile the Vendure server.
