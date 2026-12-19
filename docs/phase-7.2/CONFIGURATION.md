# Configuration and recovery decisions · Do not apply yet

## Vercel settings for a separately approved, eligible host

Owner verified main, www.exdells.com, Hobby and automatic production assignment. Only NEXT_PUBLIC_SITE_URL was visible in Production. No shared variables were linked. Values were not inspected. An existing deployment can have a different snapshot. [Vercel variables](https://vercel.com/docs/environment-variables) apply to new deployments. Saving a setting does not repair an existing build.

For review only, open [project settings](https://vercel.com/chiranjeev-prajapats-projects-ab2f32da/exdells-solar/settings/environment-variables) → Environment Variables. After hosting, staging, security and release approval, use Add Environment Variable, enter the exact key, select one environment and protect private values as Sensitive. Do not choose All Environments. Do not save or redeploy during this audit. Do not copy the production file into Preview or Development.

| Variable | Production target after approval | Isolated Preview / Development |
|---|---|---|
| NEXT_PUBLIC_SITE_URL | https://www.exdells.com | Exact protected preview origin or local origin |
| NEXT_PUBLIC_SUPABASE_URL | Verified website project URL from Supabase → Connect. Required for storage. | Dedicated test project URL or local stack only |
| SUPABASE_SERVICE_ROLE_KEY | Server-only website backend key from Project Settings → API Keys, never public. Required by db(). | Distinct staging server key or omit for no-storage preview |
| NEXT_PUBLIC_SUPABASE_ANON_KEY | Browser-safe website key for the staff sign-in path. Not required for the public POST itself. | Matching synthetic project browser key only |
| EXDELLS_NOINDEX | Unset after public SEO review | 1 for candidate. Require authentication independently |
| EXDELLS_INLINE_DELIVERY, EXDELLS_OUTBOX | Omit or set both to disabled | disabled by default. Synthetic test only after isolation |
| CRM_SYNC_URL, CRM_SYNC_TOKEN | Omit while delivery is off | Omit unless a private synthetic receiver is separately authorised |
| GOOGLE_SITE_VERIFICATION | Omit until gate F | Omit |

Separate worker only — EXDELLS_WORKER, EXDELLS_REVIEWER_UUID and EXDELLS_REVIEW_EVIDENCE are not website variables. Keep them absent from the host. CRM DATABASE_URL, EXDELLS_CRM_API_TOKEN and EXDELLS_AUTH_SECRET belong only in their own processes. No Google, AI or SMS credentials in a stage. The older main handler does not implement the candidate delivery switches. No public variable may contain a backend key.

Variable names reflect the source. Prefer current compatible publishable and secret keys, tested with the exact SDK in isolation. Do not create or rotate legacy keys for this audit. A [server secret](https://supabase.com/docs/guides/api/api-keys) bypasses RLS. Check project identity, effective grants, secrets scanning and disabled inherited integrations before a protected build. Confirm deployment protection and domain assignment before any deployment. A successful check on main is insufficient.

## Recovery prerequisite

The owner sees no backup. No restorable managed snapshot or PITR was verified. The local website archives contain code and assets only. [Supabase backup guidance](https://supabase.com/docs/guides/platform/backups) recommends off-site exports on Free. The [CLI backup guide](https://supabase.com/docs/guides/platform/migrating-within-supabase/backup-restore) covers separate role, schema and data dumps.

1. Obtain explicit backup authority and an encrypted restricted destination outside Git, public hosting and QA. Record database version, approved source, maintenance window, recovery owner, acceptable data loss and recovery time. Never put connection strings in chat, evidence or shell history.
2. An authorised DBA should use the supported CLI and secure connection method to export roles, schema and data separately. Include grants, functions, policies, triggers, indexes, constraints and sequence state. Verify managed-schema exclusions, role passwords, Auth configuration, storage policies and bucket settings independently. Database backups do not preserve actual Storage files. Object count is currently zero. Recheck at backup time.
3. Record checksums, timestamp and retention. Restore to an isolated recovery system matching the PostgreSQL major and Supabase dependencies. Check schema, aggregate counts, foreign keys, RLS, privileges and indexes. Measure restore time. Never reuse a recovery copy containing customer data for staging. Preserve new writes during any eventual recovery. No destructive reversal or production restore without separate approval.

## Can existing resources provide staging?

**No verified isolated remote stage exists.** The two resumed/active project slots are committed to operations. [Supabase Free](https://supabase.com/docs/guides/platform/billing-faq) normally allows two active projects across qualifying organisations. Neither project has a confirmed staging branch. [Branch compute](https://supabase.com/docs/guides/platform/manage-your-usage/branching) is not presumed free. Do not pause either database, use another schema in production, or point the Render test service at either database.

- **No additional spend** — [Supabase local development](https://supabase.com/docs/guides/local-development) plus an independent PostgreSQL CRM cluster, private FastAPI receiver and isolated Next build on an existing company-controlled machine. For remote QA require an existing private host, VPN or SSH, external access controls, synthetic identities, unique credentials, outbound allowlisting and no public endpoints. Verify available capacity, operating rights and ownership. Local tests alone cannot validate the hosted configuration.
- **Vercel** — [Fair Use](https://vercel.com/docs/limits/fair-use-guidelines) limits Hobby to personal non-commercial usage. Business lead generation is commercial. The current site has a plan issue even without another deployment. An eligible Pro or Enterprise plan requires separate owner and spending approval. No plan changes made.
- **Alternatives** — An existing managed company server can [self-host Next.js](https://nextjs.org/docs/app/guides/self-hosting) with Node, reverse proxy, TLS, monitoring, backups and rollback. A commercial [Render Node web service](https://render.com/docs/deploy-nextjs-app) can run npm ci and npm run build, then npm start with the platform port. Keep it separate from both Streamlit apps. [Free Render](https://render.com/docs/free) is unsuitable for dependable production intake due to idle spin-down and shared workspace capacity. Static export alone cannot run the POST route. No purchase, migration or DNS change is authorised.

For future staging acceptance require authenticated access, noindex and empty sitemap, distinct project and database identities, no production route or credential reachability, published content parity, synthetic form success and failure, one request per UUID, owner-restricted queue visibility and verified manual recovery. [Detailed procedure](infrastructure.md) and [separate approvals](approvals.md).
