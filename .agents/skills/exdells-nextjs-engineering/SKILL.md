---
name: exdells-nextjs-engineering
description: Change EXDELLS App Router routes, content loading and server integrations safely.
---

# nextjs engineering

## Workflow

1. Trace imports from the route to src/lib/content.ts or src/lib/supabase.ts.
2. Preserve published filters, metadata, revalidation and fallback behavior.
3. Keep the service-role client server-only.
4. Introduce client boundaries around interactive controls only.
5. Trace every field from the lead form through Zod, Supabase and CRM before changing its shape.

## Acceptance

Run strict TypeScript and the webpack production build. Check the route with missing configuration and mocked success and failure responses. Client bundles and logs contain no private values.

