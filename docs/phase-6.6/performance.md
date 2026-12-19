# Local mobile performance · Phase 6.6

Chrome at 390 × 844 CSS pixels. Three fresh contexts per version and density after one warm-up. Baseline and final builds alternate on unthrottled loopback. Medians use decimal KB. Resource Timing transfer totals exclude the HTML navigation and exclude later scrolling. [Raw measurements](../../outputs/phase66/mobile-repeats.json).

| Density | Phase 6.5 rerun | Phase 6.6 | LCP rerun → final | CLS rerun → final |
|---|---:|---:|---:|---:|
| DPR 1 | 392.1 KB | 352.8 KB | 264 → 288 ms | 0.00072 → 0.00075 |
| DPR 2 | 492.2 KB | 452.9 KB | 284 → 300 ms | 0.00072 → 0.00075 |
| DPR 3 | 492.2 KB | 452.9 KB | 284 → 268 ms | 0.00072 → 0.00075 |

The approved DPR 1 reference was 392.7 KB, 284 ms, 0.00072 and 7,321 px. The new page is 7,799 px, an increase of 478 px including larger dashboard controls, gallery navigation, the fourth step and the footer wordmark. The independent screenshot run transferred 353.3 KB on mobile and 603.8 KB at 1440. A separate initial interaction run saw 732 ms LCP. DPR 2 and 3 can both select the largest portrait asset. Density emulation does not emulate mobile processors, memory, GPUs or network conditions.

## What changed

The initial candidate transferred 480.6 KB at 1× and 580.8 KB at 2× and 3×. Native lazy loading still fetched the terrace before scrolling. The final page requests it within 520 px of the service spread, or on focus or selection. A noscript alternative keeps the initial illustration. A browser assertion verified that the terrace was absent on the initial measured loads. The file still downloads during exploration. The hero is prioritised. The 3D viewers load on demand.

## Interaction timing

| Script | Largest observed event |
|---|---:|
| Phase 6.5 historical sample | 272 ms |
| Phase 6.5 rapid retest | 160 ms |
| Earlier 6.6 rapid test | 328 ms |
| Final rapid tests | 256 and 272 ms |
| Final security and interaction check with concurrent work | 536 ms |
| Phase 6.5 and 6.6 paced tests | 72 ms each |

The rapid script opens and closes the menu, jumps to Commercial, Night and Inverter without reading time. In the 272 ms Night sample, approximately 2 ms elapsed before processing and 1 ms in processing. Most time elapsed before the next presentation. The paced script scrolls the energy section into view, waits for image decoding and 850 ms of settling, then leaves 600 ms between energy controls. Final Night and Inverter clicks measured 32 ms each there. These sparse observations suggest presentation pressure around automatic scrolling and newly visible images. They do not isolate a single cause.

The update removes the large animated path shadow, uses a dimming overlay instead of filtering the whole cutaway, preserves the path across step changes, narrows hero pointer updates to its image, and coalesces module drag renders. The rapid input peak is unresolved. Profile representative low-end Android hardware under realistic network and scroll conditions before release. These measurements do not establish field INP or other field Core Web Vitals.
