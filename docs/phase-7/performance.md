# Interaction and loading investigation

**FAIL** under concurrent work. **NOT TESTED** for field INP, physical GPUs and remote hosting. Treat the timings as diagnostic, including the small differences in either direction.

## Matched measurements

[Raw runs](../../outputs/phase7/performance.json) from work/phase7/perf.py. Alternating Chrome contexts at 390 × 844 on loopback, 34286 then 34310. Slow requests used DevTools 4× CPU slowdown, 100 ms latency, 500 kB/s down and 125 kB/s up. Request interception and local caching make this an approximation. Resource Timing transfer size excludes the navigation document, sampled 600 ms after network idle. Decimal kB. LCP and CLS are load snapshots. Each cell reads Phase 6.6 → candidate. Timings in ms.

| DPR and runs per version | Median kB | Median LCP | Median CLS | Rapid peak | Paced peak | Bill slider peak | Longest task |
|---|---|---|---|---|---|---|---|
| 1 × 4 | 352.76 → 353.12 | 314 → 278 | .000749 → .000749 | 288 → 40 | 32 → 48 | 40 → 40 | 208 → 58 |
| 2 × 2 | 452.91 → 453.26 | 332 → 300 | .000749 → .000749 | 32 → 32 | 24 → 24 | 32 → 32 | 55 → 55 |
| 3 × 2 | 452.91 → 453.26 | 228 → 270 | .000749 → .000749 | 24 → 48 | 24 → 48 | 32 → 40 | 55 → 58 |
| 3 slow × 3 | 452.91 → 453.26 | 884 → 896 | .000749 → .001552 | 88 → 96 | 48 → 56 | 40 → 56 | 726 → 619 |

The original report had 288 ms median LCP, .00075 CLS and 272/536/72 ms rapid, concurrent and paced peaks. The matched runs above reproduce a rapid outlier. The separate [concurrent test](../../outputs/phase7/interaction.json) recorded 208 ms on the final run and [304 ms](../../outputs/phase7/initial-interaction.json) during earlier QA. The historical 536 ms outlier did not recur in that form. These single peaks cannot establish a sustained improvement. Earlier runs also fetched the cutaway early, reaching about 410/510 kB on both editions. Browser prefetch distance changes transfer totals.

## Findings and changes

- In the baseline Night click, 5 ms elapsed before processing and 1 ms inside processing out of 288 ms. Most delay occurred before the next presentation. This points to scheduling and rendering pressure. Long-task entries alone cannot assign causality to any decoder, chunk or GPU operation.
- Coalesce scroll work using animation frames, limit layout scope and prepare the cutaway near visibility. Retain deferred viewers, original artwork, reduced motion and pause controls. Avoid remounting calculator values on each update. Rapid Commercial, Night and Inverter selection, then controls spaced 500 ms apart and four slider keyboard steps exercise separate paths. Event Timing threshold 16 ms means faster events can be absent. Repeated rows can describe the same user interaction.
- [Renderer sample](../../outputs/phase7/render.json) includes React commit and drawing observations. Two open/close cycles returned to one iframe. Collected heap rose from about 3.36 to 5.32 MB. Maximum sampled candidate page heap in the matched runs was 8.05 MB. Neither measurement establishes a leak or a memory ceiling. Active house rendering issued 522 calls in 700 ms on the software path. Paused or idle samples had zero draws. Software desktop rendering around 25 fps needs hardware verification.
- The slow candidate still produced a 619 ms long task. Test cold viewer imports, first texture upload, image decode, React commit and frame presentation with a device trace under concurrent load. Repeat with a warm cache and compare at least 20 sequences per device. Retain scene fidelity unless a measured bottleneck warrants a change. Require repeatable interactions within 200 ms before clearance. After separate measurement approval, evaluate mobile and desktop 75th percentile LCP ≤2.5 s, CLS ≤0.1 and INP ≤200 ms with sufficient field data.
