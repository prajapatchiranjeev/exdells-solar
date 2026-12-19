# EXDELLS Solar · Phase 6.5

[Preview](http://127.0.0.1:34275/) · [Phase 6](http://127.0.0.1:34266/) · [Recording](../../outputs/phase65/interaction.mp4) · [Assets and rights](assets.md) · [Changed files](changes.json)

## Engineering the future of energy

The opening uses a single Indian villa at sunset. The roofline leads from the headline towards the array. An independently generated portrait leaves room above the array for the two actions. The serif phrase and warm sunlight carry the gold through the page, with stronger gold reserved for controls. Text is live HTML. Native scrolling and keyboard navigation remain available.

### Concept review

These are creative judgements. Conversion has not been tested with customers. Sizes are approximate full-width WebP weights.

| Criterion | [A · Residence](../../outputs/phase65/concept-A.jpg) | [B · Cell](../../outputs/phase65/concept-B.jpg) | [C · Cutaway](../../outputs/phase65/concept-C.jpg) |
|---|---|---|---|
| Impact | Strong horizon and warm interior | Striking detail | Immediate curiosity |
| Brand | Locally relevant architecture and gold | Technical precision, less regional identity | Engineering education |
| Realism | Plausible lived-in setting | Convincing material study | Deliberately illustrative |
| Type | Quiet left edge with shading | Best contrast | Competes with small details |
| Conversion hypothesis | Easiest connection to a bill and a roof | May suggest equipment sales | Helps explain a system after introduction |
| Mobile | Dedicated portrait | Tight crops lose panel context | Needs space for labels |
| Desktop image | 180 KB | 127 KB | 217 KB |

A opens the story. B invites inspection of a generic panel with rotatable layers and hotspots. C explains the inverter, loads and power paths alongside the existing house. The three service views share an editorial spread. The bill control and chart use the existing estimator. Only the original attributed installation archive appears in the gallery. The closing landscape frames the consultation and both business numbers.

[Apple](https://www.apple.com/) and [Tesla](https://www.tesla.com/solarroof) informed the product hierarchy and roof context. Tesla redirected to solar panels. [Porsche](https://www.porsche.com/) and [Lamborghini](https://www.lamborghini.com/) informed the wide framing. [Lusion](https://lusion.co/), [React Bits](https://reactbits.dev/) and [Aceternity](https://ui.aceternity.com/) informed the restrained depth and reveals. Awwwards, Godly and Land-book were inaccessible during review. No reference assets or packages were imported.

### Visual review

Three browser passes refined the sun position, text contrast, smallest navigation layout, product layers and slider. The composition keeps the roof visible on phones. Generated architecture and the simplified module remain concepts. Fine cell lines and mounting details are unsuitable for technical verification. Source sizes are documented in the asset register. No artificial enlargement was used to reach suggested dimensions.

[1920](../../outputs/phase65/final-hero-1920.jpg) · [1440](../../outputs/phase65/final-hero-1440.jpg) · [390](../../outputs/phase65/final-hero-390.jpg) · [Full desktop](../../outputs/phase65/final-full-1440.jpg) · [Full mobile](../../outputs/phase65/final-full-390.jpg) · [Desktop comparison](../../outputs/phase65/comparison-1440.jpg) · [Mobile comparison](../../outputs/phase65/comparison-390.jpg)

Section captures are in outputs/phase65 under final-*. The 1440 × 900 recording runs for 25.76 seconds. All 644 frames decoded.

## Verification

| 390 × 844 | Approved Phase 6 | Phase 6 rerun | Phase 6.5 |
|---|---:|---:|---:|
| Initial resources | 338.7 KB | 338.1 KB | 392.7 KB |
| Median LCP | 280 ms | 252 ms | 284 ms |
| CLS | 0.00034 | 0.00034 | 0.00072 |
| Height | 6,181 px | 6,181 px | 7,321 px |

[Paired runs](../../outputs/phase65/mobile-repeats.json) used three fresh Chrome contexts per version after warm-up, alternating on unthrottled loopback at DPR 1. Resource Timing excludes the main document. The separate mobile artwork and added storytelling fit the approximate 500 KB target in this setup. The showcase and closing contribute to 1,140 extra CSS pixels. Desktop at 1440 transferred 693.7 KB. A separate first mobile run measured 732 ms LCP. High-density displays can request larger sources. These are lab measurements only.

Mobile Event Timing peaked at 264 ms with concurrent checks and 272 ms in isolation across menu, service and energy controls. These samples cannot establish field INP. Profile repaint and image decoding on a physical mid-range phone before release. Check high-DPR transfer, touch response and GPU behaviour on real devices.

- npm run typecheck, independent npm run lint, webpack production build and 13 of 13 Node tests passed. The isolated build reported a workspace root inference warning from copied lockfiles.
- [Local audit](../../outputs/phase65/local.json) covered 25 pages with zero reported errors or warnings. Private routes, metadata leakage checks, redirects, malformed lead rejection, request limits and deferred loading passed.
- [Automated accessibility](../../outputs/phase65/final-access.json) reported zero axe violations in the tested homepage and product states at 390 and 1440. Browser checks covered keyboard controls, reduced motion, WebGL fallback and no horizontal overflow across 320, 360, 390, 768, 1024, 1440 and 1920 px. Manual screen reader testing remains outstanding.
- House and product interactions passed with software WebGL. The house stopped idle animation with reduced motion. Planner, calculator, cap, multilingual advisor, assessment PDF, consent and intercepted enquiry journeys passed. No live CRM delivery, production database changes or deployment. Existing service, admin, API, migration and SEO files are unchanged.

## Checkpoint and rollback

The pre-change archive work/phase65/baseline.zip contains 146 tracked and unignored files including earlier local changes on main at d25a8728230a229189139a54a90a0aadfe3009e9. SHA-256 is cfe81cb751a5df22761d54ad8e9dee7768b5670ef77c9e79fdeda0253f124247. Ignored credentials and build directories are excluded. The verified delivery.zip in the same directory contains the delta, manifest and evidence. Keep both archives together. Check delivery.sha256 with Get-FileHash before restoring.

1. Stop only the Phase 6.5 preview if needed. Preserve later edits separately. Expand baseline.zip into a new empty directory and verify the hash of each affected original against the before field in changes.json.
2. For an in-place rollback, compare each current file to its after hash first. Merge any later changes manually. Restore changed originals from the extracted copy. Move newly added files with null before hashes and the Phase 6.5 manifest into a separate archive. Leave unrelated edits and ignored environment files untouched.
3. For a Phase 6.5 reconstruction, overlay the delivery source files on the clean extracted baseline and verify the after hashes. Use the locked dependencies, repeat typecheck, lint, tests and build with local fixtures and start on an unused loopback port. Verify navigation, gallery, calculator, fallback and intercepted enquiry before any release decision. No database rollback is required.

