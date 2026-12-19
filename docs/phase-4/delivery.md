# Phase 4 · Solar assessment tools

[Local calculator](http://127.0.0.1:34243/calculator) · [Planner](http://127.0.0.1:34243/calculator#roof) · [Advisor](http://127.0.0.1:34243/calculator#advisor) · [Example report](../../outputs/phase4/assessment.pdf) · [Recorded walkthrough](../../outputs/phase4/journey.gif)

The calculator route houses the three tools. The homepage keeps its compact calculator, with a link carrying the current inputs to the assessment desk. The interactive viewer and report library load on explicit request. The advisor loads on selection and runs locally. The WhatsApp links open a customer-reviewed draft addressed to one of the two published support numbers. The customer chooses whether to send it.

## How the estimate works

- Monthly use is the entered kWh or the bill divided by the tariff. In consumption mode the equivalent bill is use multiplied by the tariff. The tariff range is ₹1–100 per kWh. The estimate excludes tariff slabs, fixed charges and future price changes.
- Usable square feet are bounded by both the reported clear area and the rectangle after subtracting twice the edge spacing from each dimension. In Savings, increasing the area beyond the initial rectangle expands the assumed width. Confirm actual dimensions in the planner. Shade is recorded for engineering review without assigning an invented loss factor.
- The existing estimator takes the minimum of consumption ÷ 120, usable area ÷ 100 and 20 kW. Above 2,400 kWh/month it offers an engineering review. Monthly output is 120 kWh per kW. Savings are limited to the smaller of the bill and output at the selected tariff. Annual estimates multiply by 12.
- The chart uses illustrative Jan–Dec weights of 0.86, 0.92, 1.10, 1.18, 1.20, 1.08, 0.83, 0.84, 0.97, 1.10, 1.00 and 0.92. They total 12 and preserve annual production. They are a demonstration of seasonal variation. Environmental impact is expressed as potential grid kWh displaced assuming full self-consumption. No carbon conversion factor was assumed.
- [Existing 2025 reference](../../src/app/pricing/page.tsx) lists nine modules at 5 kW and six at 3 kW. These are configurable planning ratios. The target count rounds up. The illustrative count is restricted to whole modules within the area allowance and cap. Coverage is installed-equivalent kW × 100 divided by usable square feet, expressed as a percentage. This describes allocated space. Actual module dimensions, wind loads, setbacks, structural suitability, shading and cable routing require a survey.
- The optional 3D view scales the schematic array to that whole-panel count. Sunlight varies illustrative instantaneous power linearly. The monthly label uses the planning assumption. Architecture remains the example residence for all property types. The accessible diagram remains available on the homepage.
- The advisor maps questions to seven topics in English, Hindi and Hinglish. It uses current inputs for numbers and refers unmatched questions to an engineer. It has no generative provider. The report runs locally using the [MIT-licensed pdf-lib 1.17.1](../../public/assessment/LICENSE.md) browser build from the integrity-checked npm archive. Its page is rasterised to preserve local-script labels. It lacks selectable body text and tagged PDF accessibility. The HTML dashboard exposes the figures separately.

## Data handling and staging

The existing lead table supports customer category, city, state, monthly bill, interested capacity, source, campaign, message and the Phase 1 tracking fields. The form includes the selected tool source, editable bill and size, consumption, usable area and preferences. Tool context and consent acknowledgement use the existing message field. The server continues to validate explicit consent and forward it to the CRM. Marketing attribution, request IDs, duplicate handling, the server-side service role boundary and staff checks are preserved. No new schema or credential is required. Assessment values are customer-provided. Contact URLs can contain city and planning details. The WhatsApp draft leaves the site only when its link is followed.

Before production, verify RLS roles, unique external IDs, the CRM receiver's retry behaviour and reconciliation of pending leads in staging. Check field lengths, reporting needs and consent retention with the business. Confirm physical device performance, language review, photography releases, current scheme rules and equipment assumptions before publication. Live integration delivery is outside these local tests.

## Desktop and phone evidence

| View | Desktop | Phone |
|---|---|---|
| before | [1440](../../outputs/phase4/before-1440.png) | [390](../../outputs/phase4/before-390.png) |
| after | [1440](../../outputs/phase4/after-1440.png) | [390](../../outputs/phase4/after-390.png) |
| savings | [1440](../../outputs/phase4/savings-1440.png) | [390](../../outputs/phase4/savings-390.png) |
| planner | [1440](../../outputs/phase4/planner-1440.png) | [390](../../outputs/phase4/planner-390.png) |
| studio | [1440](../../outputs/phase4/studio-1440.png) | [390](../../outputs/phase4/studio-390.png) |
| advisor | [1440](../../outputs/phase4/advisor-1440.png) | [390](../../outputs/phase4/advisor-390.png) |
| lead | [1440](../../outputs/phase4/lead-1440.png) | [390](../../outputs/phase4/lead-390.png) |
| consent | [1440](../../outputs/phase4/consent-1440.png) | [390](../../outputs/phase4/consent-390.png) |

Fresh Chrome contexts at 390 × 844, DPR 1, local production builds and no network or CPU throttling. The initial Resource Timing sum excludes the main document. Phase 3 transferred 333,833 bytes and Phase 4 transferred 335,485 bytes (+0.49%). Page height increased from 6,144 to 6,181 CSS pixels. First comparison LCP was 924 versus 1,020 ms. Three repeated visits after server warm-up had median LCP of 176 versus 148 ms and unchanged median CLS of 0.00034. These local samples cannot establish a field speed change.

[Baseline](../../outputs/phase4/before.json) · [Six widths](../../outputs/phase4/after.json) · [Repeated visits](../../outputs/phase4/mobile-repeats.json) · [Tools](../../outputs/phase4/tools.json) · [Journey tests](../../outputs/phase4/journeys.json)

The isolated webpack build generated 19/19 static entries. The project lint script runs TypeScript. The duplicate-lockfile warning comes from the isolated preview directory. Run `node --test tests/assessment.cjs tests/phase2.cjs` for the seven synthetic test groups. Use `python tests/phase4-browser.py` with the isolated preview for browser coverage.

## Recovery

[Baseline ZIP](../../work/phase4/baseline.zip) contains 107 pre-change files, including the uncommitted CRM work. SHA-256: 7c253518bad6a0cc5fa9a83ffdbcbc9f93a162e229230c3673c23075b3326aad. [Change manifest](changes.json) · [Delivery ZIP](../../work/phase4/delivery.zip)

Extract the checkpoint into a separate empty folder. Compare each manifest entry with its delivered hash. Restore only matching modified paths from the extracted baseline. Move newly added matching files to a holding folder. Merge any intervening edits manually. Re-run the isolated build and synthetic tests. No database rollback is needed.

## Final verification

All seven Node test groups and the six-width browser checks passed. All 25 internal paths checked by the regression suite returned HTTP 200. The desktop and mobile checks exercised consumption mode, the engineering path, bilingual and Hinglish topic responses, planner changes, report download, 3D transfer and enquiry navigation. The existing mocked form retry used one ID across two attempts. The viewer passed the fallback and interaction suite at all six widths and transferred 211,846 bytes on demand. [Viewer results](../../outputs/phase4/viewer/studio.json)

To restart the isolated snapshot from the repository root in a fresh PowerShell terminal, use the following commands.

```powershell
Set-Location work/phase4/node_modules/verified
Get-ChildItem Env: | Where-Object Name -Match 'SUPABASE|CRM_|NEXT_PUBLIC_' | ForEach-Object { Remove-Item -LiteralPath "Env:$($_.Name)" }
node ../../../../node_modules/next/dist/bin/next start -H 127.0.0.1 -p 34243
```
