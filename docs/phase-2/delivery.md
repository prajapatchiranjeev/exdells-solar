# EXDELLS Solar · Phase 2 delivery

## Preview and evidence

Open the [local production build](http://127.0.0.1:34180/). This preview uses fallback content and has no Supabase or CRM credentials. Its published project archive can therefore demonstrate the empty-record state and existing installation photography.

| Homepage capture | Before | After |
|---|---|---|
| Desktop · 1440 × 900 | [Full page](../../outputs/phase2/before-1440.png) | [Full page](../../outputs/phase2/after-1440.png) |
| Mobile · 390 × 844 | [Full page](../../outputs/phase2/before-390.png) | [Full page](../../outputs/phase2/after-390.png) |

## Implemented experience

- The cover pairs an existing installation photograph with an editorial headline, consultation link, savings link and original EXDELLS post. The fixed header transitions to solid ink, supports native keyboard disclosure and returns focus on Escape.
- Residential, commercial and society solutions share one interactive spread with distinct architectural illustrations, property-specific consultation links and published service links. Industrial configuration and historical migrations remain intact.
- An original axonometric rooftop drawing explains five energy stages through native scrolling, selectable hotspots, day/night controls and a text transcript. Diagram controls work without WebGL. Reduced motion disables scroll-driven state changes and animation. The three-dimensional treatment uses a projected vector drawing. There is no downloadable 3D model, free rotation or GPU renderer.
- The calculator preserves the existing 100 sq ft/kW and 120 units/kW/month assumptions and 20 kW ceiling. It displays the limiting factor, a generation-to-use chart, capacity and savings. Property, state, monthly bill and estimated capacity reach the contact form. First-party session storage carries source and campaign between routes.
- The archive combines the five existing installation photos and their original post links with an accessible modal, arrow-key navigation, Escape and focus restoration. Supabase-backed project records and filters continue on the project page. No new project capacities, client identities, testimonials or financial claims were added.
- The shorter home journey ends with survey, design and handover, a residential scheme guide and the shared footer consultation. Pricing, comparison, regional and educational content retain dedicated routes.

## Art direction, assets and dependency decisions

Space Grotesk provides consistent display and metric shapes, Manrope handles dense form labels, and Instrument Serif italic distinguishes editorial phrases. Sora was considered for the geometric headings. Space Grotesk paired more naturally with the narrow italic in the hero. The original wordmark retains its serif treatment. The three new Latin WOFF2 files are served from public/fonts with individual upstream OFL notices. No font-service requests are needed on page load. [Space Grotesk](https://github.com/google/fonts/tree/main/ofl/spacegrotesk), [Manrope](https://github.com/google/fonts/tree/main/ofl/manrope), [Instrument Serif](https://github.com/google/fonts/tree/main/ofl/instrumentserif), [Sora](https://fonts.google.com/specimen/Sora)

Reviewed all 17 existing images: six PNG/WebP pairs for architecture, rooftops and engineering, and five JPEGs already credited to EXDELLS installation posts. The original installation photographs appear in the hero and archive. Architectural WebPs illustrate property categories. The page does not identify those illustrations as completed jobs. The repository establishes prior use and social attribution. Separate model releases and underlying rights records were unavailable for independent verification.

The measured baseline supported a native SVG and CSS implementation. Three.js and React Three Fiber would add renderer cost to a schematic that needs five states. CSS scroll timelines provide optional parallax and preserve native scrolling. The installed Framer Motion dependency remains available. No GSAP, smooth-scroll library, runtime package, video or paid asset was added.

## Security and CRM

- Admin rendering no longer initializes the service-role client. Sign-in must succeed and the database is_staff function must return true before aggregate queries run. Counts and lead reads use the authenticated, RLS-scoped client. Errors fail closed. The page is marked noindex and staff sessions are memory-only.
- The form assigns a random request ID to each distinct submission payload and reuses it after an uncertain response while that form stays mounted. The API uses the existing unique external_id index. On a matching duplicate it acknowledges the stored lead and avoids a second CRM call. Legacy callers without a request ID keep server-generated IDs. A fresh enquiry or page reload can receive a new ID.
- Supabase remains the first durable write. The CRM receives the same ID, with its existing authentication and timeout. Delivery failure leaves the lead pending. Tracking update errors now produce a generic reconciliation warning. Mock tests exercise simultaneous duplicate requests, a CRM outage, unavailable storage, required consent and the honeypot.
- **Staging gate.** Check that the existing tracking migration and unique index are installed, verify staff roles and RLS with representative accounts, and confirm CRM receiver deduplication by external ID. Exercise a remote acceptance followed by a tracking-write failure. Assign ownership for reconciling pending leads before enabling automated replay. No background replay worker was added and automatic eventual delivery is unverified.

## Measurement and verification

Same-machine Chrome, localhost production webpack builds, viewport 390 × 844, DPR 1, fresh browser context per visit, external browser requests blocked, no device CPU or network throttling. Resource bytes are the sum of Resource Timing transferSize before scrolling and exclude the navigation document. Browser automation then scrolled the entire page to load gallery images for screenshots.

| Mobile metric | Before | After |
|---|---:|---:|
| Page height | 16,436 px | 6,082 px |
| First-screen resource transfer | 1,378,024 B | 333,243 B |
| First comparison LCP | 604 ms | 756 ms |
| Median LCP, three fresh contexts after server warm-up | 152 ms | 156 ms |
| Median CLS, same three visits | 0 | 0.00034 |

A 76% smaller transfer and 63% shorter page are the principal measured gains. The repeated LCP result does not establish a speed improvement. Field LCP, INP, CLS, physical-phone frame rates and production network behavior remain unmeasured. [Initial baseline](../../outputs/phase2/before.json), [final six-width results](../../outputs/phase2/after.json), [repeated mobile results](../../outputs/phase2/mobile-repeats.json)

- TypeScript passed in the actual workspace. The configured lint script also passed and is a TypeScript check. The credential-free production build passed with 19/19 static generation steps. The nested preview copy produced a workspace-root warning.
- Four Node test groups passed with synthetic fixtures. Use Node 24 and run `node --test tests/phase2.cjs`.
- Browser journeys passed with `python tests/phase2-browser.py` using the installed Playwright and Chrome. The test intercepts synthetic form submissions. It checks mobile menu focus, service switching, energy hotspots, reduced motion, keyboard lightbox, calculated cap and handoff, field prefill, attribution, retry identity, metadata, unknown service 404 and anonymous admin. [Journey evidence](../../outputs/phase2/journeys.json)
- All 25 local URLs discovered from the homepage and sitemap returned 200. Homepage captures reported no console errors or uncaught page exceptions at 360, 390, 768, 1024, 1440 and 1920px. The home, calculator, contact and project pages also fit all those widths and 320px without document overflow. External social links were retained and not submitted to an automated crawl.

## Recovery

The [change manifest](changes.json) records the original and delivered SHA-256 for each affected application, asset and test file. The [original checkpoint](../../work/phase1-1211/source.zip) contains the dirty pre-Phase-2 lead form and API route. Its SHA-256 is 142ebb740a1d113d894f96cf616b4183a0644e9a791d9d20f364fbfe4a0b0331.

1. Record current Git status, stop only the Phase 2 preview if needed, and extract the original checkpoint into a **separate empty directory**.
2. For each manifest entry with an original hash, compare the current file against the delivered hash. If it still matches, restore just that file from the extracted checkpoint. If it has changed since delivery, merge the desired rollback by hand.
3. For each manifest entry with a null original hash, move the added file into a separate holding directory after the same hash check. Keep Phase 1 skills, AGENTS.md, audit files, environment files and unrelated edits.
4. Run the type check and a credential-free build. This rollback has no database step. The [Phase 2 application checkpoint](../../work/phase2/delivery.zip) can restore the delivered application changes.

For a new local preview of this exact build, open PowerShell in the repository and use the following commands in a fresh terminal. They target the credential-free copy and bind only to loopback.

```powershell
Set-Location work/phase2/node_modules/release
Get-ChildItem Env: | Where-Object Name -Match 'SUPABASE|CRM_|NEXT_PUBLIC_' | ForEach-Object { Remove-Item -LiteralPath "Env:$($_.Name)" }
node ../../../../node_modules/next/dist/bin/next start -H 127.0.0.1 -p 34180
```
