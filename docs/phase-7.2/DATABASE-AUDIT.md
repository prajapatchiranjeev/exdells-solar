# Website database and production intake · 17 December 2026

**NO-GO.** Supabase is healthy again. A missing production connection is the leading explanation for failed online intake. Whether any customers attempted to submit remains unknown. [First owner action](OWNER-ACTIONS.md) · [Sanitised catalogue and aggregates](../../outputs/phase72/owner-audit.json)

## Scope and findings

The authorised connector reported exdells-solar ACTIVE_HEALTHY in ap-northeast-1 on PostgreSQL 17.12.0.002. Its reference exactly matches the owner-supplied reference and the hostname parsed from the local website configuration. No credential values were compared. The owner confirms Exdells India Free, no visible backups, Vercel Hobby, main, www.exdells.com, automatic domain assignment on, only NEXT_PUBLIC_SITE_URL visible in Production and no linked shared variables.

Read-only catalogue queries, aggregate counts and grouped log classifications were restricted to the website project. No customer records, raw logs, message bodies or credentials were retrieved for this report. No CRM database queries, test writes, role impersonation, migrations, backups or settings changes. Independent queries between 10:11 and 10:17 UTC are observations, not a transactional snapshot. The CRM comparison uses local code and previous deployment metadata.

| Aggregate | Observed |
|---|---|
| Public tables | 19, all RLS enabled, none forced |
| Public schema | 133 columns, 47 validated constraints, 35 valid and ready indexes, 34 policies |
| Accounts and enquiries | 0 Auth users, 0 profiles, 3 expected roles, 0 leads, 0 lead activities |
| Published content | 7 services, 8 FAQs, 3 blogs. Three blog categories. No projects or images in project tables |
| Other public tables | Zero rows in pages, page sections, blog tags, blog-post tags, navigation, media library, SEO metadata, testimonials and website settings |
| Storage | Five buckets, all public, zero object metadata rows. Four object policies. No private lead files should be placed in these buckets |
| History | Connector returned an empty migration list. The standard migration ledger relation is absent. The actual schema is populated |

### Migration compatibility

- **Initial schema** — All 129 base table/column names in [initial SQL](../../supabase/migrations/202610310001_initial.sql) exist. This does not establish matching historical grants, every default or application order. All four additional names are tracking fields. Do not infer a blank database from the migration UI or replay initial SQL. Establish a reviewed schema baseline and reconcile history separately.
- **Content mismatch** — [Rajasthan seed](../../supabase/migrations/202610310002_rajasthan_content.sql) includes pages but there are zero. Six of seven intended service slugs are published. Industrial is still published and housing-society-solar has no row. The [housing migration](../../supabase/migrations/202610310003_housing_society_solar.sql) outcome is missing. The candidate homepage replaces fallback services with a successful database response, then selects three featured slugs. It would show only residential and commercial with this dataset. The detail route has a separate fallback. Reconcile content on a synthetic stage before connection. Never blindly re-seed.
- **Tracking present** — [Tracking SQL](../../supabase/migrations/202611280001_crm_sync_tracking.sql) fields external_id, crm_sync_status, crm_synced_at and crm_sync_error exist. The unique B-tree leads_external_id_uidx is valid, ready and limited to non-null IDs. Existing status and sync checks allow New and pending. UUID, timestamp and status defaults exist. No user-defined lead trigger was found. The legacy insert can omit the ID and defaults to not_configured, bypassing request deduplication. The local candidate supplies the ID. No new tracking migration is indicated by this catalogue.
- **Enhanced mode absent** — Missing website_profile, contact_consent, consent_at, website_score, delivery_attempts, next_delivery_at, delivery_lease and website_updated_at on leads. No website_due, website_delivery_events, claim_website_delivery, finish_website_delivery or review_website_delivery. Missing website_lead_access and the restrictive website_lead_owner and website_activity_owner policies. Keep worker, outbox and inline delivery off. The [outbox](../phase-5/outbox.sql) and [ownership](../phase-5/ownership.sql) proposals require a new grant review before use. In particular, they do not supply every missing staff SELECT privilege or remove every broad maintenance privilege.
- **CRM boundary** — Website leads.id and profiles.id are UUIDs. sales_rep references profiles, activity lead_id references leads and actor references profiles. No evidence of a full immutable assignment history in this website schema. The CRM's residential_leads and commercial leads are separate integer-ID targets. Do not create those tables in this website DB. Verify both remote CRM unique indexes, conflict handling, consent and ownership independently. Require the actual stored external ID, correct table, positive integer ID, true ok and boolean duplicate. Ambiguous matches including 409 require human review. Retries after outages must preserve the same ID. Never infer historical consent from notes. [Local tests and receipt contract](../phase-5/reconciliation.md) do not prove a hosted receiver.

### Grants and RLS

The inventory records effective table, column and schema usage privileges for anon, authenticated and service_role. Policy expressions only apply when the underlying grant permits the operation.

| Role | Effective access and consequence |
|---|---|
| anon and authenticated | No public-table SELECT, INSERT, UPDATE or DELETE, including column-level access. Staff login alone cannot read the lead queue, counts or CSV. No user/profile pair currently exists. |
| service_role | Bypasses RLS. Lead SELECT, INSERT and UPDATE and service SELECT exist. No corresponding public-table reads for blogs, projects, project_images, profiles or roles. Expect permission failures or fallback content in affected paths. No active key or successful production write was tested. |
| All three | MAINTAIN, REFERENCES, TRIGGER and TRUNCATE on the public tables were reported. Excessive for browser roles. [PostgreSQL](https://www.postgresql.org/docs/17/ddl-rowsecurity.html) excludes whole-table truncation from RLS. This does not demonstrate a remotely callable truncate endpoint. Review and reduce privileges under separate approval. |

is_staff is SECURITY DEFINER, uses search_path=public, is callable by anon and authenticated and treats admin, editor and sales alike. Policies permit staff-wide lead SELECT and UPDATE, activity and profile ALL, own-profile reads and staff role reads. Granting blanket CRUD would expose cross-owner access and profile role changes. Before provisioning, design least-privilege reads, authorised unassigned review, immutable roles/ownership and audited reassignment. Verify inactive users, editor denial, cross-owner isolation and authorised exports on staging. Do not give staff a service key.

Supabase advisories included two definer-execution warnings, one RLS init-plan finding, 70 permissive-policy findings, nine unindexed foreign-key findings and four unused indexes. These are findings, not confirmed exploits or 70 distinct policies. No automatic fixes. Zero traffic is not a reason to drop a uniqueness index.

## Error investigation

Default preceding 24-hour log window, grouped server-side. Times below are UTC on 17 December. No SQL text, hostnames, IPs or object paths are included.

| Observation | Interpretation |
|---|---|
| Two 42P01 events for realtime.subscription at 10:06–10:07 | Relation existed at 10:15 recheck. Consistent with transient startup ordering. No application schema change indicated. |
| Five 57P01 at 10:08:05–21 and two 08006 at 10:08:35–36 | Administrative shutdown and connection failures clustered around recovery. The latter were LOG entries. |
| Five Storage UnknownError events with timeout classification and internal status 0 from 10:06:51–10:09:08 | Consistent with interrupted availability. Three HTTP 200 entries were also present. No evidence here of bucket corruption. File upload and download remain untested. |
| One 42P01 for the migration ledger at 10:10:33 | The relation is genuinely absent. A history lookup could explain this error. Do not create it manually based on the log. |

No PostgreSQL ERROR/FATAL/PANIC or Storage error appeared in a second aggregate from 10:11 through approximately 10:17. This is a short recovery window. Recheck if new errors appear. Six visible edge requests included zero /rest/v1/leads requests. This cannot measure form attempts rejected upstream. See [PostgreSQL error codes](https://www.postgresql.org/docs/17/errcodes-appendix.html).

## Production evidence and intake decision

The GitHub main blobs for [lead handler](https://github.com/prajapatchiranjeev/exdells-solar/blob/d25a8728230a229189139a54a90a0aadfe3009e9/src/app/api/leads/route.ts), [server client](https://github.com/prajapatchiranjeev/exdells-solar/blob/d25a8728230a229189139a54a90a0aadfe3009e9/src/lib/supabase.ts), form, next.config.ts and package.json match local committed d25a872. A normal GET of the [live contact page](https://www.exdells.com/contact) returned Vercel 200 HIT. Public JavaScript matches the older POST path and confirmation copy, including campaign handling, without the candidate request ID or explicit consent fields. A cached page cannot verify server code, deployed environment snapshot or a successful insert.

**Expected failure if the reported Production settings apply to the active deployment.** The older handler validates the request, drops honeypot submissions with a generic success, then requires NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY. Missing either gives 503 before storage. Insert errors give 500. A valid stored enquiry produces website success. There is no CRM dispatch, email fallback, durable retry or dedicated consent enforcement in that route. Telephone and customer-initiated WhatsApp links are separate. Do not claim zero attempted enquiries or reconstruct missing data from logs. Check existing Vercel POST status totals urgently. No live POST was sent.

Do not simply add a service key to the old build. Its admin route calculates privileged counts before staff authorisation, the service set differs, and the current staff read path is unavailable. Active deployment SHA and environment snapshot still require account verification. [Hosting and exact variable scopes](CONFIGURATION.md).
