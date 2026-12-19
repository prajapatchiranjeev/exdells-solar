# EXDELLS Solar · Phase 1 audit

## Working tree and recovery

Verified working directory: `C:\Users\admin\Documents\Codex\2026-10-31\exdells-solar`. Branch `main`, HEAD `d25a8728230a229189139a54a90a0aadfe3009e9`, tracking origin/main. Pre-existing modifications were next-env.d.ts, globals.css, the leads API route and the lead form. The historical backup directory and CRM tracking migration were untracked.

[Source checkpoint](../../work/phase1-1211/source.zip) contains all 68 tracked and nonignored untracked files from before Phase 1. SHA-256: `142ebb740a1d113d894f96cf616b4183a0644e9a791d9d20f364fbfe4a0b0331`. Verified every entry against the repository after the baseline. For recovery extract into a new empty folder, compare files and restore only the intended paths. The archive excludes private environment files, build caches, dependencies and customer databases. Keep it local. The [inventory](inventory.md) records source, migrations, assets, configuration and dependency versions.

## Application and integration contracts

| Area | Existing behavior to preserve |
|---|---|
| Public routes | Home, about, careers, contact, FAQs, pricing, comparison, calculator, privacy and terms. Jaipur and Alwar location routes, service detail, projects and project detail, blog and article detail, and the custom 404. |
| Shared UI | Desktop and mobile navigation, breadcrumbs, footer, floating contact action, hero carousel with manual pause, keyboard focus pause, reduced-motion handling and swipe. |
| Planning | Bill divided by tariff estimates consumption. Capacity is limited by usable roof at 100 sq ft/kW, consumption at 120 units/kW/month, and a 20 kW cap. Savings are capped at the bill. Preserve editable inputs, estimate caveats, dated 2025 pricing and system comparison. |
| Content | Server components read published Supabase rows and use local content where provided. The project gallery has an explicit empty state. Keep filtering, slugs, canonical URLs and paths to consultation. |
| Metadata | Layout metadata, social preview, structured data, breadcrumbs, sitemap with dynamic published slugs and robots excluding admin. Sitemap revalidates hourly, selected content pages every five minutes. |
| Lead capture | POST /api/leads validates the Indian mobile number, category and consent with Zod. Honeypot exits early. Preserve source, UTM, state and interested capacity, pending/success/error feedback and duplicate-click protection. |
| Storage and CRM | Server-only service-role client inserts into leads with external ID and pending status. Optional authenticated CRM POST uses the same ID and an eight-second timeout. Success records synced time. Failure retains the lead and pending status. The source identifies an external SQLite CRM. Its receiver and operational retry service are outside this repository. |
| Staff | Supabase Auth signs in staff, RLS protects lead access, the panel can load records and export CSV. SQL defines roles, profiles, content, leads, activities, settings, media and storage policies. Four migrations cover initial schema, Rajasthan content, housing societies and CRM tracking. Migration files establish intended schema only. |

The application uses Next.js **16.4.6**, React and React DOM **19.3.1**, TypeScript **5.9.3** and Tailwind CSS **3.4.19**. Node **24.11.1** ran the baseline. The asset set includes six PNG/WebP pairs and five installation JPEGs. Asset names alone do not establish client permission or project provenance.

## Baseline results

Used a copy of the checkpoint under ignored work/ with the existing dependency installation, private environment excluded and inherited integration variables cleared. Next's multiple-lockfile warning arose from nesting the isolated copy inside the repository. The original generated files were preserved.

| Check | Result |
|---|---|
| TypeScript | tsc --noEmit --incremental false passed. |
| Lint | npm run lint passed. It runs tsc --noEmit. The repository has no independent lint or automated test script. |
| Production build | npm run build passed using webpack, with 19/19 static generation steps completed. |
| Local server | next start on 127.0.0.1:34171 served the credential-free build. |
| Screenshots | [Desktop 1440 × 900](../../outputs/phase1-1211/desktop.png) and [mobile 390 × 844](../../outputs/phase1-1211/mobile.png). Each homepage matched viewport width and had zero completed images with missing intrinsic width. |
| Mobile navigation targets | Calculator, contact, pricing, compare-systems, projects, blog, about, FAQs, careers, Jaipur, privacy and terms returned 200. Each had one h1, a matching production canonical and 390px document width. |
| Lead endpoint | Empty payload returned 400. Valid honeypot payload returned 200. Valid synthetic request with storage disabled returned 503. No live write or CRM call took place. |
| Resource baseline | Homepage resource transfer summed to 1,839,726 bytes on desktop and 1,378,024 on mobile for this local run. Content heights were 11,220px and 16,436px respectively. These figures include browser-requested resources, can vary with prefetch, and are not field Core Web Vitals. |

Live database state, authenticated access, successful CRM delivery, retries, real-device GPU behavior and field performance remain unverified. Production was viewed only as a public design reference.

## Findings and implementation order

1. **Protect admin aggregates and confirm CRM recovery.** The admin server route requests service-role counts before sign-in and passes them to the initial view when configured. Authorize before querying. CRM status updates ignore the returned Supabase error object. A remote success followed by a failed tracking write can leave a pending record. Verify receiver deduplication by external ID, retry ownership and consent evidence in staging. Gate release on anonymous, staff, timeout and duplicate-delivery fixtures.
2. **Make the estimate and contact handoff explicit.** The calculator applies the same assumptions across property and location selections, including a silent 20 kW ceiling. Home emits the query value home while the form maps residential and currently relies on its default. State the ceiling and assumptions beside results, normalize category mapping and test all three property types. Preserve attribution across the journey.
3. **Simplify the first screen and navigation.** The screenshots show a legible serif headline and distinct consultation CTA. Desktop repeats the approach action inside a second overlaid panel. Mobile compresses the category strip and carousel controls beneath two actions. The Escape handler targets the desktop solutions summary regardless of opener. Give the hero one main decision and return focus to the actual trigger. Prototype mobile first.
4. **Establish a maintainable performance baseline.** The 85,551-byte global stylesheet has 80 gradient declarations and 32 important overrides. Multiple absolute-positioned hero images share the first viewport. Profile actual image fetches before changing priority. Consolidate tokens incrementally. Measure cold-cache mobile LCP, CLS and interaction latency before introducing WebGL. Sitemap entries currently receive the generation time as lastModified. Use meaningful content timestamps where available.
5. **Prototype one complete energy story.** Build the static poster and accessible labels, then optional building controls, directional energy flow and reduced-motion path. Compare interaction cost with the baseline. Expand only after the phone layout and calculator handoff pass.
6. **Publish verified project proof and qualify a release.** Use approved media, quote provenance and actual engineering decisions. Complete staging integration checks, independent linting, accessibility tests, route and metadata regression checks and rollback rehearsal before a separately authorized release.

## Skills and discovery

Codex CLI 0.170.0 lists four built-in system skills in the supplied catalog: imagegen, openai-docs, skill-creator and skill-installer. The installer supports curated or named GitHub skills. Repository-owned skills here use .agents/skills/<name>/SKILL.md with a name and task-specific description. See [Codex skill documentation](https://developers.openai.com/codex/skills/).

Reviewed Anthropic’s [frontend design skill](https://github.com/anthropics/skills/tree/main/skills/frontend-design) and its [Apache 2.0 license](https://github.com/anthropics/skills/blob/main/skills/frontend-design/LICENSE.txt), and OpenAI’s [Playwright skill](https://github.com/openai/skills/tree/main/skills/.curated/playwright) and its [Apache 2.0 license](https://github.com/openai/skills/blob/main/skills/.curated/playwright/LICENSE.txt). The former covers visual direction and the latter browser workflows. The nine local skills were authored for EXDELLS. Neither upstream code nor helper scripts were installed.

All nine passed the bundled skill validator. A fresh local Codex app-server skills/list call with this working directory and forceReload returned all nine with scope repo and enabled true. Root [AGENTS.md](../../AGENTS.md) links each skill. To use one in Desktop, open a new chat in the existing EXDELLS project and type $exdells- to select it. For CLI, launch codex from the project root and invoke the skill by its full $name. The discovery check succeeded without restarting other Codex processes.

See [the design system and reference decisions](design.md) for the proposed visual direction. Phase 1 adds instructions and evidence only.

