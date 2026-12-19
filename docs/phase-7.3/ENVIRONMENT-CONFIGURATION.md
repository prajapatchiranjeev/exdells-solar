# Configuration by process

[Blank inventory](staging.env.example) · Split by process. Never import the whole file. Use separate secret stores for local, staging and production. For eligible Vercel hosting use Project → Settings → Environment Variables → choose just Production or a restricted Preview branch, mark secrets Sensitive. No inherited production secrets. Rebuild only after release approval. On other hosts map the same names to isolated build/runtime environments.

| Website variable | Scope and purpose |
|---|---|
| NEXT_PUBLIC_SITE_URL | Public build origin. Protected staging origin in QA, https://www.exdells.com for approved production |
| NEXT_PUBLIC_SUPABASE_URL | Public build and server. Website project only. Verify project reference before pairing keys |
| NEXT_PUBLIC_SUPABASE_ANON_KEY | Public build. Corresponding browser key for staff authentication with RLS |
| SUPABASE_SERVICE_ROLE_KEY | Private server runtime for storage. Bypasses RLS. Never expose to client builds, logs or staff |
| EXDELLS_NOINDEX | Server/build set to 1 on stage. Omit on public host after SEO review. Leave VERCEL_ENV provider-managed |
| GOOGLE_SITE_VERIFICATION | Omit until indexing approval |
| EXDELLS_OUTBOX | Server disabled. Only enabled selects queue mode after schema approval. Takes precedence over inline |
| EXDELLS_INLINE_DELIVERY | Server disabled. Only approved enables direct delivery when queue mode is off |
| CRM_SYNC_URL and CRM_SYNC_TOKEN | Omit on website unless inline authorised. Private HTTPS receiver origin plus /api/integrations/website-leads and matching bearer token |

**Worker only.** Supply the website URL variable NEXT_PUBLIC_SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY and CRM_SYNC_URL / CRM_SYNC_TOKEN separately. Leave EXDELLS_WORKER disabled. scripts/website-delivery.mjs requires approved plus EXDELLS_OUTBOX enabled. Review additionally requires EXDELLS_REVIEWER_UUID and EXDELLS_REVIEW_EVIDENCE set to checked after independent evidence and authenticated administrator identity. Never accept flags from browsers.

**Receiver only.** DATABASE_URL for an isolated CRM store, EXDELLS_CRM_API_TOKEN matching the sending process. Optional separate staff app uses private EXDELLS_AUTH_SECRET and EXDELLS_SOLAR_SANDBOX=0. No messaging variables or analytics tokens. Disable workers before changing modes. Verify persisted pending rows and reconcile before resuming. No configuration was applied.
