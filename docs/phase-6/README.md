# EXDELLS · Phase 6 handover

16 December 2026 · Local release only · [Research and 20 briefs](research.md) · [Google services and conversion events](growth.md) · [Manifest](changes.json)

## Audit results

A credential-free production build runs at [localhost](http://127.0.0.1:34266). Its site identity and canonical URLs use https://www.exdells.com. No database, CRM, tracking provider or Google account was connected. This is an isolated loopback simulation of the public render. Keep the server bound to loopback.

| Check | Public website | Phase 5 local | Phase 6 local |
| --- | ---: | ---: | ---: |
| Sitemap pages checked | 25 | 25 | 25 |
| Mismatched or incomplete social metadata sets | 25 | 25 | 0 |
| Missing complete site/page graph under our rules | 25 | 25 | 0 |
| Missing service / article entities | 7 / 4 | 7 / 4 | 0 / 0 |
| Internal destinations outside the sitemap | 2 | 0 | 0 |
| Skipped heading checks | 2 | 1 | 0 |
| Article date review flags | 4 | 4 | 0 |

These are project-specific checks. They do not measure penalties or search visibility. Public /services and /locations both returned 404 during direct GET checks. The local build redirects them to /#solutions and /#service-areas. The existing industrial alias still permanently redirects to the society page. Confirm the two new fragment redirects with the deployment host. Existing public detail slugs remain unchanged. All 25 local routes returned 200 with unique titles and descriptions, one main H1, a self-canonical without query parameters, social titles and images, and server-rendered content. The sitemap filters published slugs, omits redirects and does not generate false last-modified dates. The existing hourly sitemap and five-minute content refresh policies remain. The public audit checks HTML and internal paths. It does not validate every external or social-media destination.

[Public scan](../../outputs/phase6/production.json) · [Phase 5 scan](../../outputs/phase6/before.json) · [Final scan](../../outputs/phase6/local.json)

## Structured data and content

Organization, WebSite and WebPage use stable linked identifiers. Interior pages add BreadcrumbList, services add Service and editorial articles add BlogPosting. The graph uses the registered Jaipur identity, actual service or article title and existing available dates. No second branch, unverifiable personal author, technical reviewer, ratings or offers were added. LocalBusiness remains deferred pending confirmation of a public customer-facing location. FAQ content is accessible in HTML. No FAQ rich-result feature is assumed. The existing published CMS and fallback routes remain in place. Dynamic project and CMS variations still need a staging data check.

The local command parses JSON-LD and checks expected types, matching service names and article headlines, breadcrumb positions and final item URL. A separate test covers script escaping. No content was submitted to third-party validation services. These are structural checks, not complete vocabulary or rich-result validation. Before release use approved public-safe examples in [Schema Markup Validator](https://validator.schema.org/) and [Rich Results Test](https://search.google.com/test/rich-results) against [article](https://developers.google.com/search/docs/appearance/structured-data/article) and [breadcrumb](https://developers.google.com/search/docs/appearance/structured-data/breadcrumb) guidance.

The journal links its four existing fallback guides with a revised reading sequence and property-specific paths. The FAQ page adds twelve short explanations including worked sizing, module count, area and savings examples. Jaipur and Alwar use different site preparation scenarios. All other editorial proposals remain outside public routes.

## Performance and QA

Three measured runs per build after warm-up, alternating fresh local Chrome contexts, 390 × 844 CSS pixels, DPR 1, external requests blocked and no network throttling. Resource Timing totals exclude the document, consistent with Phase 5.

| Median | Phase 5 rerun | Phase 6 |
| --- | ---: | ---: |
| Initial resources | 335,239 bytes | 338,695 bytes |
| LCP | 252 ms | 280 ms |
| CLS | 0.000341 | 0.000341 |
| Document height | 6,181 px | 6,181 px |

Resource transfer increased 1.03% in the paired run and about 0.86% against the earlier 335.8 KB reference. The original Phase 5 LCP was 272 ms. A separate first mobile visit measured 1,044 ms. The interaction test identified the cover photo as LCP and measured a maximum observed event duration of 104 ms for menu, service and energy controls. These are lab observations. Real-user INP and 75th percentile field Web Vitals remain unknown. No Lighthouse score is claimed. See [Web Vitals](https://web.dev/articles/vitals).

The cover is prioritised. The lightbox uses responsive Next images with source dimensions. The hub uses existing fonts and an archive photo. Nonessential links avoid speculative article loading. PDF generation, the 3D iframe and advisor remain deferred. No analytics vendor script loads. Keep the existing image optimiser and content revalidation. Do not cache lead responses or authenticated pages at an edge cache.

- Independent ESLint and TypeScript passed. npm run lint runs eslint src and npm run typecheck runs tsc --noEmit. Two documented hook exceptions preserve the initial browser-only assessment and contact prefill. ESLint 9.39.5 is deprecated upstream, selected because the installed React and JSX accessibility plugins declare support through major 9. Review their compatibility before moving to 10. The pinned Next lint configuration matches 16.4.6. axe-core is development-only. No pre-existing locked dependency version changed. The isolated build warned about the copied package lock and inferred the workspace root. The build passed.
- All 13 Node tests passed, including 10 previous tests and three new preview, graph and sitemap checks. Mock tests cover staff counts, contact validation, concurrency, delivery receipts, timeout and retry exhaustion. A local invalid-request test verified 415, 413 including streaming input, 400 and 429. The lead API, CRM code, RLS and database files were unchanged.
- Browser checks covered menu focus, keyboard, lightbox, reduced motion, calculator bounds, site planning, all three advisor languages, 3D controls, PDF text and references, consent and intercepted enquiry retries. The six requested widths passed. Additional 320 px layouts passed. Across 77 page/width cases no viewport overflow, broken loaded images, unrequested local events or H1 failures were observed. Fourteen axe WCAG A/AA scans across representative layouts returned zero violations after fixing calculator breadcrumbs and related service links. Automated checks cannot establish full accessibility compliance. Review with keyboard zoom, assistive technology and real devices before production.
- [Mobile comparison](../../outputs/phase6/mobile-repeats.json) · [Six widths](../../outputs/phase6/after.json) · [Interaction sample](../../outputs/phase6/interaction.json) · [Accessibility](../../outputs/phase6/visual.json) · [Desktop](../../outputs/phase6/overview-1440.jpg) · [Mobile](../../outputs/phase6/overview-390.jpg)

## Running local checks

Use Node 24, the locked npm dependencies and Python with requests, beautifulsoup4, playwright, installed Chrome and pypdf. The current preview was built from source, public assets and build configuration only. No .env files were copied. If restarting, run Next start in work/phase6/node_modules/release with the root Next binary, bind 127.0.0.1:34266 and clear any inherited integration credentials in that process first. Rebuild in a new credential-free directory when source changes.

```text
npm run typecheck
npm run lint
node --test tests/phase2.cjs tests/assessment.cjs tests/phase5.cjs tests/phase6.cjs
npm run seo:audit
python tests/phase6-browser.py
python tests/phase6-security.py
```

The audit runs locally by default. Pass --port and --label after npm's argument separator for another isolated build. The optional --production-read-only switch reads the public sitemap and clean public paths using GET. The command exits nonzero on errors. Review warnings, title ownership, URL changes, image sizing and undated or older articles manually. The [schedule proposal](monitoring.json) is inert. Import only reviewed aggregate findings into Local Growth AI. There is no scheduler, webhook or automatic publishing.

## Release and rollback

1. The starting branch was main at d25a8728230a229189139a54a90a0aadfe3009e9 with pre-existing edits. The verified 132-file checkpoint is work/phase6/baseline.zip, SHA-256 b56768537c017b0bb72e32d814823b31362b3a815692b7e67643aeca1dab5be4. Credentials, ignored dependencies and customer records are outside it. No separate CRM edits were made.
2. Keep non-production hosts behind access controls. Set EXDELLS_NOINDEX=1 at build and runtime on staging. Vercel preview and development or an explicitly noncanonical NEXT_PUBLIC_SITE_URL also trigger exclusion. Verify noindex headers, blocked crawler rules and empty sitemap before external exposure. Robots rules alone are not access control. Local checks also verified admin, API and 3D noindex headers.
3. Verify CMS published, draft, empty and failure paths, the public origin, host redirects, status codes and the official electricity references. Check the previous [staging gates](../phase-5/staging.md), analytics consent and listing ownership separately. Keep all production automation disabled. No indexing, publication or deployment was authorised.
4. To revert, stop only the Phase 6 preview. Compare the manifest hashes, extract the checkpoint into a separate review folder and restore only listed changed paths that still match the after hash. Preserve subsequent edits through a manual merge. Move newly added Phase 6 files aside only after review. Restore package.json and lockfile together. Use a fresh isolated dependency directory and retest the Phase 5 routes. Do not reset unrelated changes. No database or provider rollback is needed.
