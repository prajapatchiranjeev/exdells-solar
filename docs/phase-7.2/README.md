# EXDELLS Solar · Phase 7.2 release decision

**17 December 2026 · NO-GO for website-only and full release**

[Owner actions in Hinglish](OWNER-ACTIONS.md) · [Hosting inventory, staging and recovery](infrastructure.md) · [Approval sheets](approvals.md) · [Lab and browser evidence](verification.md) · [Test ledger](../../outputs/phase72/verification.json) · [Changes](changes.json)

## Owner verification update · 17 December

[Read-only audit](DATABASE-AUDIT.md) · [Vercel settings, recovery and host options](CONFIGURATION.md) · [Aggregate evidence](../../outputs/phase72/owner-audit.json)

**First action** — Check [Vercel production logs](https://vercel.com/chiranjeev-prajapats-projects-ab2f32da/exdells-solar/logs) for POST /api/leads now. Preserve the last hour’s status counts and check the Current deployment SHA. Do not send a test lead. The older public client and main handler align. The reported variable list predicts a 503 for valid submissions if it matches the current deployment. No live server response was tested.

**Closed** — Owner verified main, www domain, automatic assignment and Hobby plan. Site database resumed and healthy. Local reference matches. Base columns, tracking fields and the partial unique ID index are present. Empty migration history does not mean an empty database. The earlier inactive status is historical.

## Consolidated blocker register

| Priority and gate | Status | Evidence needed for clearance |
|---|---|---|
| P0 · A intake | BLOCKED | Only NEXT_PUBLIC_SITE_URL visible and no linked shared settings. Confirm deployment SHA and aggregate POST outcomes. No successful storage proven. No Auth users, profiles or leads. |
| P0 · A hosting | FAIL | Commercial lead generation is incompatible with Hobby. Select compliant hosting and validate private staging, current deployment and rollback authority. Automatic production aliasing is enabled. |
| P0 · A staff and content | FAIL | No staff lead-read privilege, no operational pending queue, broad maintenance privileges and unsafe role policies if opened indiscriminately. Resolve missing Housing Society and published Industrial content before enabling database reads. |
| P0 · B database | BLOCKED | No verified recovery copy. Do not replay migrations. Establish grant and schema baseline, isolated restore and second database evidence. Outbox and ownership objects absent. |
| P0 · C CRM | BLOCKED | Both Render apps track the same branch. Test includes messaging settings. No independent hosted API or verified isolated pair. The stored-ID defect is fixed locally. Verify actual receiver, concurrent matching, staff permissions, audit, retry and follow-up before activation. |
| P0 · A rights and engineering | APPROVAL REQUIRED | A1–A4 in the approval sheet. Include legal terms, imagery permissions, illustrative labels, technical assumptions and dated claims. |
| P1 · A performance | FAIL | Cold interaction p95 272 ms and peak 296 ms. Reproduce on hardware and resolve or review measured residual risk. |
| P1 · A accessibility | BLOCKED / NOT TESTED | Edge and Firefox failed launch. Physical Android and iPhone, TalkBack, VoiceOver, spoken Narrator and manual WCAG review remain outstanding. |
| Optional D WhatsApp | BLOCKED | Existing customer-initiated links work. No platform, opt-out, template or provider approval. |
| Optional E analytics and F indexing | APPROVAL REQUIRED | Separate decisions after consent, privacy and production URL checks. No account or listing changes. |

All gates A–F remain NO-GO. Optional C–F do not by themselves prevent an independent A. B is conditional on verified schema needs. No deployment, migration on hosted systems, messaging, DNS, live accounts, production settings, plan or purchase changes were made.

## Website-only assessment

- **PASS locally** — Navigation, click-to-chat editing and both business links, input validation, consent, website-first storage and duplicate controls. Missing storage produced 503. A simulated storage failure returned 500. Four concurrent synthetic posts produced one additional receiver receipt. A receiver outage left one pending row. [Journey](../../outputs/phase72/journey.json) · [API and route checks](../../outputs/phase72/inspection.json).
- **PASS locally** — Inline delivery requires explicit approval. Outbox and worker can stay disabled. The server still inserts external_id and crm_sync_status. Legacy operation therefore requires the existing tracking columns and valid uniqueness. It does not supply the outbox's structured consent and attempt fields. Do not bulk-retry old pending records from free-text notes.
- **FAIL for independent unattended operation** — The admin panel counts leads and exports basic fields. The export omits crm_sync_status and external_id. The service worker summary requires enabled outbox and approved worker flags. It is not a default staff queue. The review RPC requires the extra schema and a trusted operator. Do not turn on delivery just to obtain visibility.
- **BLOCKED** — The website service role has lead INSERT, SELECT and UPDATE. The baseline schema fits the basic submission fields. The active host configuration, actual write, consent retention and authorised recovery remain unverified. The older main route lacks the candidate consent and retry protections. Before A require restricted queue access, a primary and backup operator, escalation, a synthetic manual recovery drill and content parity. No blanket grant or migration-free launch recommendation.

## Local candidate

[Preview](http://127.0.0.1:34322/) · Build cDfmw0uGn9n0OqNKy6AcN · credential-free production bundle. [Predecessor](http://127.0.0.1:34318/). The header's expanded menu is the sole runtime code change relative to the verified baseline. No CRM changes. Installed Phase 7 packages were copied into the isolated build after matching the lockfile. Next reported a nested workspace lockfile warning. No remote staging URL is verified.

- **PASS** webpack build, independent ESLint, TypeScript, 16/16 Node tests, zero skipped, 25 SEO routes without errors or warnings, 45 client JS files without flagged credential indicators, 25 axe scans without automated violations. Browser coverage and limits are reported separately.
- **PASS locally** two disposable PostgreSQL 18 databases on loopback with minimal schemas. Three groups of eight simultaneous receiver deliveries, two conflict races, claim restrictions, stale lease refusal, retry exhaustion and manual requeue passed. The browser journey used synthetic PostgREST and reviewed receiver functions with SQLite. Those integration tests used no hosted database. The subsequent website audit was read-only. Preserve [receipt requirements](../phase-5/reconciliation.md).
- Four prior archives passed SHA-256 and CRC verification. All 205 baseline source and CRM integration entries matched the previous after manifest. The new baseline and release use work/phase72/before.zip and after.zip with adjacent .sha256 files. The after archive includes evidence and local harnesses. Keep it private. The manifest covers source and documentation changes, excluding itself and generated evidence. The release archive is a review bundle, not a host upload. See [rollback](infrastructure.md#rollback).

The existing release archive and [manifest](changes.json) predate the dashboard update. [Audit supplement manifest](owner-review-changes.json) covers this documentation and evidence separately. No application or CRM source changes.
