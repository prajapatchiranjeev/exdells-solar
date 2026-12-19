# EXDELLS · Phase 3 handover

[Local homepage](http://127.0.0.1:34232/) · [Energy section](http://127.0.0.1:34232/#energy) · [Recorded browser interaction](../../outputs/phase3/solar-demo.gif)

Use **Explore solar in 3D**. Drag horizontally to orbit, vertically to change elevation, or use the camera buttons. Keyboard users can focus the canvas and use left/right arrows, +, − and Home. Select an equipment marker or its matching button, vary daylight, compare night supply and expand the module construction drawing. Close returns to the diagram. The example depicts a fictional Jaipur residence for education. At 85% sunlight the simplified 5 kW example shows 4.25 kW. The existing monthly assumption gives 600 units for 5 kW. The slider is illustrative and cannot predict site yield.

## Screenshots

| View | Desktop | Mobile |
|---|---|---|
| Phase 2 | [1440](../../outputs/phase3/before-1440.png) | [390](../../outputs/phase3/before-390.png) |
| Phase 3 | [1440](../../outputs/phase3/after-1440.png) | [390](../../outputs/phase3/after-390.png) |
| Hero | [1440](../../outputs/phase3/hero-1440.png) | [390](../../outputs/phase3/hero-390.png) |
| Energy story | [1440](../../outputs/phase3/technology-1440.png) | [390](../../outputs/phase3/technology-390.png) |
| Day | [1440](../../outputs/phase3/day-1440.png) | [390](../../outputs/phase3/day-390.png) |
| Night | [1440](../../outputs/phase3/night-1440.png) | [390](../../outputs/phase3/night-390.png) |
| Module explorer | [1440](../../outputs/phase3/module-1440.png) | [390](../../outputs/phase3/module-390.png) |
| Gallery | [1440](../../outputs/phase3/gallery-1440.png) | [390](../../outputs/phase3/gallery-390.png) |
| Calculator | [1440](../../outputs/phase3/calculator-1440.png) | [390](../../outputs/phase3/calculator-390.png) |
| Enquiry | [1440](../../outputs/phase3/enquiry-1440.png) | [390](../../outputs/phase3/enquiry-390.png) |

The GIF samples 51 browser frames. Playback timing is illustrative. Final refinements include resetting the night slider to zero and adding the module cutaway.

## Performance and QA

Fresh Chrome contexts at 390 × 844, DPR 1, unthrottled loopback, external browser requests blocked. Resource Timing transfer totals exclude the main HTML. Initial transfer rose from 333,243 to 334,383 bytes (+0.34%). Mobile height rose from 6,082 to 6,144 CSS pixels. First-run LCP changed from 1,140 to 972 ms. Three repeated fresh contexts per build after server warm-up showed median LCP of 300 and 292 ms, and median CLS of 0.00034 for both. These are local measurements with ordinary run-to-run variation. Field Core Web Vitals remain unknown.

[Before](../../outputs/phase3/before.json) · [After](../../outputs/phase3/after.json) · [Repeated visits](../../outputs/phase3/mobile-repeats.json) · [Viewer telemetry](../../outputs/phase3/studio.json) · [Route and journey evidence](../../outputs/phase3/journeys.json)

The viewer's iframe, code and scene load only on explicit launch. Its separate local transfer was about 212 KB compressed including the frame document. Camera controls invalidate the frame on demand. Flow animation is capped near 30 fps, pauses out of view and defaults to paused under reduced motion. Instanced geometry, shared meshes, a cached shadow map, resolution limits and a slow-frame resolution reduction bound the workload. Close removes the browsing context. WebGL 2 failure returns users to the accessible diagram via Close.

Browser coverage uses Chrome software WebGL in a local test process. The viewer report records click-to-first-frame observation, frame samples after settling, transfer and approximate JS heap in bytes. Heap samples exclude GPU memory. Emulated touch and desktop rendering need follow-up on real phones, especially Safari. Mobile reduced-motion samples should show zero idle frames. Browser tests cover 360, 390, 768, 1024, 1440 and 1920 CSS pixels, touch orbit, hotspots, keyboard, zoom, reset, day/night, illustration, fallback and enquiry prefill. The original regression suite covers keyboard menus, attribution, duplicate retries, consent and CRM failure using fixtures. All 25 checked internal routes returned 200. TypeScript and the production webpack build passed with 19 static generation steps. The lint script duplicates TypeScript. The nested local copy emits a multiple-lockfile warning.

## Dependencies and asset rights

- Three.js 0.180.0, MIT, two unmodified minified browser modules under public/solar-studio/vendor. [Bundled licence](../../public/solar-studio/vendor/LICENSE) · [Upstream release](https://github.com/mrdoob/three.js/tree/r180). The registry tarball matched its SHA-512 integrity value. No installer scripts or new npm packages ran.
- Original procedural Three.js architecture, panel cells, canopy rails, glazing, screens, paving, utility equipment, foliage, lighting and cable flow. The compact scene needs no external GLB model, texture loader or texture atlas. GLB with KTX2 would make sense for a later licensed detailed model. React Three Fiber v9 fits React 19 and Drei supplies camera helpers. Direct modules keep viewer lifetime isolated from the main React bundle. [Fiber compatibility](https://r3f.docs.pmnd.rs/getting-started/installation) · [Drei](https://github.com/pmndrs/drei)
- Reviewed motion and interaction references for masked type, image transitions, restrained lighting and technical storytelling. The implementation uses native CSS and existing React state. No third-party component source was incorporated. [React Bits](https://reactbits.dev/) · [Aceternity](https://ui.aceternity.com/) · [Magic UI](https://magicui.design/) · [Motion](https://motion.dev/) · [GSAP](https://gsap.com/) · [Lusion](https://lusion.co/) · [Three.js](https://threejs.org/)
- Existing Space Grotesk, Instrument Serif and Manrope retain their bundled OFL notices. Existing installation photographs and original social links remain attributed. Independent photo and likeness releases still require confirmation before publication. [Phase 2 inventory and staging requirements](../phase-2/delivery.md)

## Verification and recovery

The credential-free preview uses fallback content. Continue staging checks for staff roles and RLS, external ID uniqueness, CRM receiver deduplication, pending delivery reconciliation and approved project records. No production deployment or database operation is part of this delivery.

Run `node --test tests/phase2.cjs` and `python tests/phase3-browser.py` against the isolated preview. Use the Phase 2 browser suite with EXDELLS_LOCAL_PREVIEW pointing to the preview for regression coverage. Its submission handler intercepts the synthetic form.

The [pre-change checkpoint](../../work/phase3/baseline.zip) contains 99 source and instruction files including uncommitted integration work. SHA-256: 3e45c9a96fb20239648bdfb142081a5970c60695468067a4a6dc2a65560dfaa8. [Change manifest](changes.json) · [Delivered files](../../work/phase3/delivery.zip)

Extract the baseline into a separate empty folder. For each manifest entry compare the current file hash with the delivered hash. Restore only matching modified paths from the baseline and move matching newly added paths to a holding folder. Merge intervening changes manually. Preserve the existing working tree, environment and CRM migrations. Re-run type checks and a credential-free build. No data rollback is required.
