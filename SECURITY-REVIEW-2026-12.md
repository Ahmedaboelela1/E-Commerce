# SkillVerse dependency review • 29 December 2026

Base: d81008f1a71ebe3b3a29cd693d5c22fcc3431829, main. No production access or deployment. Scopes are independent. Hostinger's supplied Dec 28 totals were 29 (11 high) for shop and 165 (58 high) for API. No itemized scan provided. Do not subtract npm totals from Hostinger totals. npm aggregates vulnerable packages, including dependents, and its feed omitted some vendor-published issues. Request fresh Hostinger scans against both candidate locks in staging.

| npm audit (high / moderate) | Before | After |
| --- | --- | --- |
| Shop all | 5 (4 / 1) | 3 (3 / 0) |
| Shop omit dev | 5 (4 / 1) | 3 (3 / 0) |
| API all | 69 (51 / 18) | 67 (49 / 18) |
| API omit dev | 68 (51 / 17) | 66 (49 / 17) |

No critical or low entries in these npm snapshots. Reproduce in each directory with npm 11.16.0: npm ci, npm audit --json, npm audit --omit=dev --json. Compare with the same commands on the base. A nonzero audit exit is expected. The dependency chains below give one representative path per vulnerable installation. Production tree means present without dev dependencies, which includes some build tooling. No live exposure is inferred from installation alone.

## Storefront

- Direct runtime [Next](https://registry.npmjs.org/next/16.5.3) 16.4.6 → 16.5.3. [Image optimizer DoS](https://github.com/vercel/next.js/security/advisories/GHSA-7v27-pfr2-q832) fixed in 16.5.2. Remote images are allowed from API and demo origins. Content control on a permitted origin matters.
- Direct runtime [next-intl](https://github.com/amannn/next-intl/releases) 4.13.4 → 4.17.4. **Outstanding** [path checks](https://github.com/amannn/next-intl/security/advisories/GHSA-j99w-3q5v-q2cw), [redirect](https://github.com/amannn/next-intl/security/advisories/GHSA-j58q-rphr-6j2w) and [localized parameters](https://github.com/amannn/next-intl/security/advisories/GHSA-c642-j4jg-pf7h) fixed in [4.17.5](https://registry.npmjs.org/next-intl/4.17.5). Routing defines locales without a localized path map. Verify redirects anyway. Refresh to at least 4.17.5 before promotion after Dec 30 09:52 UTC under the seven-day npm policy.
- Direct dev [tar](https://github.com/isaacs/node-tar/security/advisories) 8.1.2 → 8.1.12. Recheck the later 8.2 series when eligible, especially if extracting untrusted archives. Transitive semver 6/7 → 6.3.2/7.8.6 and es-toolkit → 1.54.0. No downgrade to html-to-text 2.

## Backend

- [Vendure 3.8.3](https://github.com/vendurehq/vendure/releases/tag/v3.8.3) fixes owning entity exposure through customFields and password-change session invalidation. Core, asset server, dashboard and email plugin (direct), common (transitive), CLI (dev) aligned from 3.8.0. Confirm session invalidation on staging. Retain the 3.8 branch for compatibility. Vite uses a local PostCSS configuration to isolate it from the parent Next build. The email test injector provides Vendure's default money strategy to its updated template renderer.
- Direct runtime [mysql2](https://github.com/sidorares/node-mysql2/blob/master/Changelog.md) 3.26.1 → 3.27.0 includes December authentication and packet-size fixes. Verify connection with production-equivalent authentication and TLS on staging. A cold caching_sha2_password connection without TLS or a trusted server key refused public-key retrieval locally. Use verified TLS or a trusted pinned key. Do not relax key retrieval protections.
- Direct runtime [sanitize-html](https://github.com/apostrophecms/apostrophe/blob/main/packages/sanitize-html/CHANGELOG.md) 2.18.2 → 2.19.0 addresses URL processing complexity in launder. Both its parser and dev types now resolve domutils 4.1.2.
- Transitive [ws](https://github.com/websockets/ws/releases) 8.23.0 → 8.23.4 updates the existing override for compressed-message handling. Scoped es-toolkit 1.54.0 replaces Nest GraphQL's pinned 1.52.0. Vendure requires Nest GraphQL ~14.0.0. Revisit the override with the next compatible Nest upgrade.
- No SMTP, checkout, payment, schema, migration, deploy or environment files changed. Do not promote until remaining risk and test failures are reviewed.

## shop remaining npm results

### domutils (high)

Very deep or wide markup may exhaust resources. Storefront checkout converts HTML, backend email tooling parses templates. Bound and review markup. Upgrade parser parents for 4.1+ support. The newer sanitize-html path already uses 4.1.2. Avoid forcing an ESM major into older CommonJS parsers.

- Production tree: html-to-text@9.0.5 → htmlparser2@8.0.2 → domutils@3.2.2

Advisories: [GHSA-42h4-gpjh-8xhf](https://github.com/advisories/GHSA-42h4-gpjh-8xhf), [GHSA-qx47-vpjg-465w](https://github.com/advisories/GHSA-qx47-vpjg-465w), [GHSA-f3vc-4w2g-4762](https://github.com/advisories/GHSA-f3vc-4w2g-4762), [GHSA-5pwf-qwq7-cwxj](https://github.com/advisories/GHSA-5pwf-qwq7-cwxj), [GHSA-pvqx-4ghw-x6gp](https://github.com/advisories/GHSA-pvqx-4ghw-x6gp), [GHSA-67qx-9g9r-35qr](https://github.com/advisories/GHSA-67qx-9g9r-35qr)

Including propagated findings, npm also flags these dependent packages: html-to-text, htmlparser2.

## api remaining npm results

### @graphql-tools/utils (high)

Untrusted object keys entering GraphQL utility merges can change object prototypes. Track Vendure adoption of utils 12.1+ and retest schema and authorization. Nest’s existing override does not cover core.

- Production tree: @vendure/core@3.8.3 → @graphql-tools/utils@10.11.0

Advisories: [GHSA-7mx3-vvmw-hjmv](https://github.com/advisories/GHSA-7mx3-vvmw-hjmv), [GHSA-c4qx-w738-7hr3](https://github.com/advisories/GHSA-c4qx-w738-7hr3)

### css-what (moderate)

Untrusted selectors consumed by CSS/SVG or email tooling. Restrict inputs to reviewed templates/assets until parents support 8.1+.

- Production tree: @vendure/email-plugin@3.8.3 → mjml@5.4.1 → mjml-core@5.4.1 → cheerio@1.2.0 → cheerio-select@2.1.0 → css-what@6.2.2
- Production tree: @vendure/email-plugin@3.8.3 → mjml@5.4.1 → mjml-core@5.4.1 → cssnano@7.1.9 → cssnano-preset-default@7.0.17 → postcss-svgo@7.1.3 → svgo@4.1.0 → css-what@7.0.0

Advisories: [GHSA-4x64-245j-54h4](https://github.com/advisories/GHSA-4x64-245j-54h4), [GHSA-2xp8-p559-r942](https://github.com/advisories/GHSA-2xp8-p559-r942), [GHSA-9j36-46c5-8qff](https://github.com/advisories/GHSA-9j36-46c5-8qff)

### csv-parse (moderate)

Imports with user-controlled column names and columns mode. Limit imports to trusted administrators and review Vendure support for 7.0.2+.

- Production tree: @vendure/core@3.8.3 → csv-parse@6.2.1

Advisories: [GHSA-8cw4-87c7-c6xx](https://github.com/advisories/GHSA-8cw4-87c7-c6xx)

### domutils (high)

Very deep or wide markup may exhaust resources. Storefront checkout converts HTML, backend email tooling parses templates. Bound and review markup. Upgrade parser parents for 4.1+ support. The newer sanitize-html path already uses 4.1.2. Avoid forcing an ESM major into older CommonJS parsers.

- Production tree: @vendure/email-plugin@3.8.3 → mjml@5.4.1 → mjml-core@5.4.1 → cheerio@1.2.0 → domutils@3.2.2
- Production tree: @vendure/email-plugin@3.8.3 → mjml@5.4.1 → mjml-core@5.4.1 → htmlnano@3.3.1 → posthtml@0.16.7 → posthtml-parser@0.11.0 → htmlparser2@7.2.0 → domutils@2.8.0

Advisories: [GHSA-42h4-gpjh-8xhf](https://github.com/advisories/GHSA-42h4-gpjh-8xhf), [GHSA-qx47-vpjg-465w](https://github.com/advisories/GHSA-qx47-vpjg-465w), [GHSA-f3vc-4w2g-4762](https://github.com/advisories/GHSA-f3vc-4w2g-4762), [GHSA-5pwf-qwq7-cwxj](https://github.com/advisories/GHSA-5pwf-qwq7-cwxj), [GHSA-pvqx-4ghw-x6gp](https://github.com/advisories/GHSA-pvqx-4ghw-x6gp), [GHSA-67qx-9g9r-35qr](https://github.com/advisories/GHSA-67qx-9g9r-35qr)

### glob (moderate)

Untrusted patterns or large filesystem walks may outlive cancellation. Restrict patterns to repository-owned inputs. Await parents supporting 14.0.6+.

- Production tree: @vendure/dashboard@3.8.3 → @lingui/cli@5.9.5 → glob@11.1.0
- Production tree: @vendure/email-plugin@3.8.3 → mjml@5.4.1 → mjml-core@5.4.1 → js-beautify@2.0.3 → glob@13.0.7
- Production tree: @vendure/email-plugin@3.8.3 → mjml@5.4.1 → mjml-cli@5.4.1 → glob@13.0.7
- Production tree: typeorm@0.3.31 → glob@10.5.0

Advisories: [GHSA-3g3m-2fjr-6pw4](https://github.com/advisories/GHSA-3g3m-2fjr-6pw4), [GHSA-qxr8-q827-836c](https://github.com/advisories/GHSA-qxr8-q827-836c)

### graphql-scalars (high)

Long untrusted phone strings matter if PhoneNumber scalar is enabled. Bound input and check schema before a tested 2.0.1+ transition.

- Production tree: @vendure/core@3.8.3 → graphql-scalars@1.26.0

Advisories: [GHSA-x8rm-f576-gq67](https://github.com/advisories/GHSA-x8rm-f576-gq67)

### minimatch (moderate)

Untrusted patterns can consume excessive CPU or memory. Review build inputs and await parent support for 11.0.8+.

- Dev entry (shared tree): @vendure/cli@3.8.3 → ts-morph@21.0.1 → @ts-morph/common@0.22.0 → minimatch@9.0.9
- Production tree: @vendure/dashboard@3.8.3 → @lingui/cli@5.9.5 → glob@11.1.0 → minimatch@10.2.6
- Production tree: typeorm@0.3.31 → glob@10.5.0 → minimatch@9.0.9

Advisories: [GHSA-g3hv-75wg-m249](https://github.com/advisories/GHSA-g3hv-75wg-m249), [GHSA-c859-jr93-m5j4](https://github.com/advisories/GHSA-c859-jr93-m5j4)

### nodemailer (high)

Address parsing, transport caching and message construction depend on sender and recipient inputs. Review user-controlled recipients and transports, run isolated SMTP tests on a Vendure-supported release with 10.1.4+ fixes. Plugin currently requires 9.x.

- Production tree: @vendure/email-plugin@3.8.3 → nodemailer@9.1.1

Advisories: [GHSA-6vj9-mwq6-2f5v](https://github.com/advisories/GHSA-6vj9-mwq6-2f5v), [GHSA-8vvx-rff5-p5rq](https://github.com/advisories/GHSA-8vvx-rff5-p5rq), [GHSA-g57g-f23g-4646](https://github.com/advisories/GHSA-g57g-f23g-4646), [GHSA-v53p-9fqp-m79j](https://github.com/advisories/GHSA-v53p-9fqp-m79j), [GHSA-prgh-xp8r-p3m5](https://github.com/advisories/GHSA-prgh-xp8r-p3m5), [GHSA-39m8-27wv-hr27](https://github.com/advisories/GHSA-39m8-27wv-hr27), [GHSA-8c8m-p3m8-cjg8](https://github.com/advisories/GHSA-8c8m-p3m8-cjg8), [GHSA-m943-m63m-w62w](https://github.com/advisories/GHSA-m943-m63m-w62w), [GHSA-85x2-q946-cp5h](https://github.com/advisories/GHSA-85x2-q946-cp5h), [GHSA-4ffr-jq9g-5ffx](https://github.com/advisories/GHSA-4ffr-jq9g-5ffx), [GHSA-g73g-hqqh-jr95](https://github.com/advisories/GHSA-g73g-hqqh-jr95), [GHSA-4g23-2xm8-66gc](https://github.com/advisories/GHSA-4g23-2xm8-66gc)

### parse5 (high)

Malformed HTML may cause excessive parsing work. Keep templates controlled. Await Cheerio and adapter support for 8.1.1+.

- Production tree: @vendure/email-plugin@3.8.3 → mjml@5.4.1 → mjml-core@5.4.1 → cheerio@1.2.0 → parse5@7.3.0

Advisories: [GHSA-wp8c-jm64-5g84](https://github.com/advisories/GHSA-wp8c-jm64-5g84)

### re2 (moderate)

Specific untrusted regex inputs or offsets can trigger native memory errors if this optional module loads. Vendure caps it below 1.24. Request supported 1.26.1+ and test native builds.

- Production tree: @vendure/core@3.8.3 → re2@1.23.3

Advisories: [GHSA-ff84-5f28-78qj](https://github.com/advisories/GHSA-ff84-5f28-78qj), [GHSA-6hxr-mr5r-9836](https://github.com/advisories/GHSA-6hxr-mr5r-9836), [GHSA-j4r3-hg7j-8chg](https://github.com/advisories/GHSA-j4r3-hg7j-8chg), [GHSA-8hcv-x26h-mcgp](https://github.com/advisories/GHSA-8hcv-x26h-mcgp)

### tar (high)

Archive extraction of untrusted artifacts in node-gyp install paths. Use trusted build inputs. Update node-gyp through its parent when it supports a patched 8.x release. Do not force an incompatible API.

- Production tree: @vendure/core@3.8.3 → re2@1.23.3 → node-gyp@12.4.0 → tar@7.5.24

Advisories: [GHSA-25mm-r35j-6hgm](https://github.com/advisories/GHSA-25mm-r35j-6hgm), [GHSA-mhqm-9wj8-w7r4](https://github.com/advisories/GHSA-mhqm-9wj8-w7r4), [GHSA-jmj2-9c5q-vw73](https://github.com/advisories/GHSA-jmj2-9c5q-vw73), [GHSA-hqgx-p3r3-2cfg](https://github.com/advisories/GHSA-hqgx-p3r3-2cfg), [GHSA-gvrf-jx37-rjv5](https://github.com/advisories/GHSA-gvrf-jx37-rjv5), [GHSA-6wwr-g865-f46r](https://github.com/advisories/GHSA-6wwr-g865-f46r), [GHSA-4pf9-5fpx-xmr6](https://github.com/advisories/GHSA-4pf9-5fpx-xmr6), [GHSA-3wwj-8j6r-q339](https://github.com/advisories/GHSA-3wwj-8j6r-q339), [GHSA-98v3-7xjr-fg83](https://github.com/advisories/GHSA-98v3-7xjr-fg83), [GHSA-wpwg-r92p-fjjh](https://github.com/advisories/GHSA-wpwg-r92p-fjjh), [GHSA-rgjp-p5j7-w36x](https://github.com/advisories/GHSA-rgjp-p5j7-w36x), [GHSA-qv2w-fc3h-pm27](https://github.com/advisories/GHSA-qv2w-fc3h-pm27), [GHSA-p96f-8xj2-g85p](https://github.com/advisories/GHSA-p96f-8xj2-g85p), [GHSA-mpg7-vg3p-wc3m](https://github.com/advisories/GHSA-mpg7-vg3p-wc3m), [GHSA-ffhw-4r4q-5cwv](https://github.com/advisories/GHSA-ffhw-4r4q-5cwv), [GHSA-7c32-79xj-j3jp](https://github.com/advisories/GHSA-7c32-79xj-j3jp), [GHSA-72fp-85cc-g945](https://github.com/advisories/GHSA-72fp-85cc-g945), [GHSA-xm6h-2993-3ch9](https://github.com/advisories/GHSA-xm6h-2993-3ch9), [GHSA-9hmx-4f52-v64x](https://github.com/advisories/GHSA-9hmx-4f52-v64x), [GHSA-5qxq-cgm8-6j7r](https://github.com/advisories/GHSA-5qxq-cgm8-6j7r), [GHSA-343g-5v7x-x325](https://github.com/advisories/GHSA-343g-5v7x-x325), [GHSA-9239-v992-p74f](https://github.com/advisories/GHSA-9239-v992-p74f)

Including propagated findings, npm also flags these dependent packages: @lingui/cli, @lingui/vite-plugin, @ts-morph/common, @vendure/cli (dev only), @vendure/core, @vendure/dashboard, @vendure/email-plugin, cheerio, cheerio-select, css-select, cssnano, cssnano-preset-default, editorconfig, htmlnano, htmlparser2, js-beautify, juice, mjml, mjml-accordion, mjml-body, mjml-button, mjml-carousel, mjml-cli, mjml-column, mjml-core, mjml-divider, mjml-group, mjml-head, mjml-head-attributes, mjml-head-breakpoint, mjml-head-font, mjml-head-html-attributes, mjml-head-preview, mjml-head-style, mjml-head-title, mjml-hero, mjml-image, mjml-navbar, mjml-parser-xml, mjml-preset-core, mjml-raw, mjml-section, mjml-social, mjml-spacer, mjml-table, mjml-text, mjml-wrapper, parse5-htmlparser2-tree-adapter, parse5-parser-stream, postcss-svgo, posthtml, posthtml-parser, svgo, ts-morph, typeorm, web-resource-inliner.
