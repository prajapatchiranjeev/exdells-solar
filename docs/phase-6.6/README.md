# EXDELLS · Phase 6.6

[Working preview](http://127.0.0.1:34286/) · [Approved Phase 6.5](http://127.0.0.1:34275/) · [Visual review](../../outputs/phase66/index.html) · [Recording](../../outputs/phase66/interaction.mp4) · [Assets](assets.md) · [File hashes](changes.json)

## Creative decisions

The opening keeps the villa and portrait composition. A larger wordmark, brighter action, restrained camera movement and clearer hierarchy give it more presence. The active section is marked as the visitor scrolls. Keyboard users can open and dismiss menus with focus restored. The header compacts on desktop. The app layout mounts no additional floating call button. The Next.js badge seen in the first two development passes is absent from the production build.

A new sandstone terrace with a jaali facade separates the residential service from the sunset villa. Commercial and society selectors retain the existing aerial and apartment artwork, with separate framing on phones. All three use the original service data and links. Only the five attributed installation photographs appear in the archive. The gallery adds previous and next controls, aligned exposures and descriptive fullscreen captions.

The module explorer uses procedural studio reflections, a metal frame, fine cell conductors, a changing viewing angle during separation and numbered controls. Rotation is scheduled once per display frame. The house has a closer view, revised stone and metal finishes, softer directional lighting, revised night exposure and clearer energy paths. It retains touch orbit, keyboard access, reduced motion and the labelled cutaway. Both models remain explanatory illustrations.

Generation and use now sit together above the capacity and annual saving. The bill slider and result hierarchy use the existing estimate and validation rules. The four illustrated steps separate installation from commissioning and handover. Verified contact details remain centralised in the existing business record. Browser checks compared both support links in the closing and footer to +91 9216028263 and +91 9216045021. The existing Jaipur office landline, address, email and Instagram link remain distinct.

## Visual review

1. Composition. Reviewed first-* desktop and mobile captures. Identified competing legacy gallery rules, a low-contrast service caption and uneven slider spacing.
2. Typography and interaction. Inspected second-* captures, including assembled, separated, day and night scenes. Adjusted phone framing, touch clearance, the gallery crop and energy readout. The first two passes used the development server.
3. Production verification. Inspected final-* captures, compared the hero against Phase 6.5 and checked 320, 360, 390, 430, 768, 1024, 1440 and 1920 px. The 29.2 second silent Chrome recording decoded all 730 frames. Each thumbnail in the visual review opens a full-size capture.

## Local checks

- Independent npm run lint, npm run typecheck, npm run build with webpack and 13 Node tests passed. Next inferred the repository root because the isolated copy has a second lockfile. Build generated 19 static pages. No dependency or configuration changes.
- The [SEO report](../../outputs/phase66/local.json) covers 25 local pages. No reported errors or warnings. Private route headers, canonical metadata, redirects, body limits, invalid enquiry handling and rate limits were checked against a credential-free build.
- [Interaction checks](../../outputs/phase66/controls.json) include keyboard menu focus, CTA visibility, support numbers, gallery paging, service images and overflow. The [axe report](../../outputs/phase66/final-access.json) covers home and panel at 390 and 1440 px. Software WebGL tests cover rotation, hotspots, night, fallback and reduced motion. Real GPUs, physical phones and manual screen reader testing remain release checks.
- The calculator cap, planner, advisor, searchable assessment, intercepted enquiry, retries, consent, staff restrictions, campaign capture and local analytics were exercised with local fixtures. No production credentials were loaded. No outbound customer delivery, migration or deployment took place.
- Test server port 34285 and standalone preview port 34286 use the identical isolated production directory. Independent HTTP requests returned 200 on 34286. The in-app tab could not attach during preview verification. Chrome was used for the browser evidence.
- To restart the local preview with the prepared build, run node ../../../../node_modules/next/dist/bin/next start -H 127.0.0.1 -p 34286 from work/phase66/node_modules/edition with CRM, Supabase and public environment variables unset. Use a free port if needed. The local browser tests in the delivery include the port used for QA.

## Rollback and recovery

The verified archive work/phase66/baseline.zip holds all 176 pre-phase tracked and unignored files, including approved local edits. Its SHA-256 is 4aae7487a48c364d1eafd93e025651a6328e1a3d34e75a13b60befb3f12eb0f6. Keep it with work/phase66/delivery.zip and delivery.sha256. The delivery includes changed files and evidence. Ignored secrets, installed modules and build caches are excluded.

1. Verify both archives with Get-FileHash. Extract the baseline into an empty directory and preserve newer edits separately. The baseline alone restores Phase 6.5.
2. To restore Phase 6.6, overlay delivery source files in the extracted directory. Compare SHA-256 values against the after hashes in changes.json. For in-place rollback, only replace files whose hashes still match the Phase 6.6 version. Restore the matching originals from baseline.zip. Archive files that have no before hash, plus this phase’s manifest, outside the checkout. Manually merge subsequent edits.
3. Use the locked dependencies and an isolated environment to repeat type, lint, tests, build and local browser checks. The rollback has no database step. Leave Phase 7 and production activation for separate approval.


[Performance and interaction investigation](performance.md) · [Before and after by section](../../outputs/phase66/comparison-sections.jpg)
