# EXDELLS Solar

EXDELLS delivers solar EPC for Rajasthan homes, businesses and housing societies. Write in Indian English with explicit units, Indian currency grouping and dated pricing. Distinguish verified project facts from planning estimates.

## Design and interaction

Use ENERGY REIMAGINED as the creative direction. Use Obsidian Black #080808 for foundations, Graphite #161616 for surfaces, Metallic Gold #D4AF37 for actions, Champagne Gold #F5D78E for emphasis and Ivory White #F5F5F0 for reading. Compose around site photography, editorial typography and technical diagrams. Avoid repetitive card grids, decorative gradients and glass panels. Follow [the design system](docs/phase-1/design.md).

Give motion an explanatory purpose. Preserve native scroll, pause controls, keyboard access and reduced-motion views. Provide interactive buildings with a still image, equivalent text and accessible controls. Defer the renderer until needed. Check mobile composition, zoom, touch, focus visibility, text contrast, form labels and announced errors.

## Engineering and customer data

Use the existing Next.js App Router, strict TypeScript and Tailwind v3. Default to server components. Isolate browser state and WebGL in small client components. Preserve published filters, fallbacks, route slugs, metadata, sitemap and robots behavior. Size images responsively and measure new client code.

Trace form fields, consent, spam checks, source and campaign attribution through to storage. Supabase stores the lead before the server attempts CRM delivery with the same external ID. Preserve pending leads during outages. Keep the service role and CRM credentials server-side. Respect staff authorization and RLS. Use local fixtures and synthetic contacts for QA. Keep customer records and credentials out of artifacts.

## Testing and deployment

Check Git status first. Preserve existing edits and historical migrations. Run available type, lint and production-build checks, recording overlaps. Check mobile, keyboard, metadata and relevant integration failure paths. Use isolated local or staging fixtures. Production deployment requires explicit authorization. Review migration compatibility, staging evidence and rollback before release.

## Skill routing

Use the relevant project skill for the requested work.

- [exdells-creative-design](.agents/skills/exdells-creative-design/SKILL.md) — Art-direct EXDELLS landing pages, service stories and original solar imagery.
- [exdells-cinematic-motion](.agents/skills/exdells-cinematic-motion/SKILL.md) — Choreograph EXDELLS scroll sequences, transitions and energy-flow motion.
- [exdells-solar-3d](.agents/skills/exdells-solar-3d/SKILL.md) — Build progressively enhanced interactive solar buildings and energy diagrams.
- [exdells-component-library](.agents/skills/exdells-component-library/SKILL.md) — Create EXDELLS UI primitives and consolidate repeated site components.
- [exdells-responsive-ux](.agents/skills/exdells-responsive-ux/SKILL.md) — Review and implement EXDELLS mobile navigation, responsive layouts and accessible interactions.
- [exdells-nextjs-engineering](.agents/skills/exdells-nextjs-engineering/SKILL.md) — Change EXDELLS App Router routes, content loading and server integrations safely.
- [exdells-solar-conversion](.agents/skills/exdells-solar-conversion/SKILL.md) — Improve the EXDELLS calculator, assessment journey, lead forms and conversion copy.
- [exdells-seo-performance](.agents/skills/exdells-seo-performance/SKILL.md) — Audit EXDELLS indexing, structured data, loading and interaction performance.
- [exdells-release-qa](.agents/skills/exdells-release-qa/SKILL.md) — Verify EXDELLS releases, protect local edits and prepare rollback evidence.

