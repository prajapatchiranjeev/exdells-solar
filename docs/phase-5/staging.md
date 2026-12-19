# Staging verification and recovery

**Unverified as of 16 December 2026.** No authorised non-production pair of databases, CRM receiver or staff directory was established. Only isolated tests ran. Neither SQL candidate has been executed. No worker was enabled. No messages, live leads, production changes or staff changes were made.

## Provision an isolated test environment

1. Record owner approval, environment IDs, region, expected receiver hostname and rollback owner. Use a blank staging Supabase project and a separate blank CRM PostgreSQL instance. Use synthetic examples exclusively. Take schema, grants, policy and function snapshots. Block access to production networks and all outbound customer channels, including SMS and webhook delivery.
2. Apply the four website migrations in supabase/migrations in filename order to the empty website instance. Verify public.leads.id is UUID and inspect pg_indexes for leads_external_id_uidx, unique on non-null external_id. Attempt two simultaneous inserts for one synthetic UUID. Expect one success and one 23505. Check that no other constraint can explain the conflict.
3. Review docs/phase-5/outbox.sql and ownership.sql with both application owners. In staging apply them once, in that order, as migration owner. Refresh the PostgREST schema cache. Confirm the new columns, due index, event RLS, grants, fixed search paths and service-only RPC execution. The ownership candidate limits sales to their sales_rep and admins to all leads, removes editor access, freezes direct role changes and restricts assignment to a trusted service. Check existing CSV export and provisioning dependencies. A service key bypasses RLS and must never reach browser code.
4. Create synthetic website identities for nonstaff, editor, two sales users and admin via trusted provisioning. Test anonymous and nonstaff denial, editor denial, sales access and export only for the owned case, cross-owner denial including activities, forged actor denial and administrator reads. Verify direct profile escalation, sales_rep changes, sync-field edits and public RPC calls fail. Test session expiry, logout and revoked users. Check column grants independently of table grants.
5. Provision the existing CRM using its normal PostgreSQL migrations with an isolated DATABASE_URL. Disable assignment side effects at the network boundary. Run the existing crm_api:app behind private TLS. Confirm /health, reject missing/wrong bearer and invalid consent. Issue a fresh staging-only EXDELLS_CRM_API_TOKEN. Match it to server-side CRM_SYNC_TOKEN and set CRM_SYNC_URL to the full staging /api/integrations/website-leads URL. Use the staging NEXT_PUBLIC_SUPABASE_URL and anon key plus a server-only SUPABASE_SERVICE_ROLE_KEY. Never copy production env files.
6. Confirm both CRM tables enforce uniqueness for the website reference even under concurrent receiver calls. Send synthetic Residential, Commercial and Housing Society examples. Check table, campaign, notes, existing stage, explicit consent, same-ID retry and different-ID same-phone/locality duplicate. Require manual review for ambiguous receipts. If uniqueness fails, stop release until the CRM owner adds a transactional constraint and handles conflicts. Require a matching external ID echo for both first delivery and duplicate recovery.
7. On the isolated website set EXDELLS_OUTBOX=enabled. On the separate private Node 24 worker set the same flag and EXDELLS_WORKER=approved with the server settings from step 5. The script never loads dotenv. Keep the worker and service key outside the public app bundle. Run one invocation at a time, then two concurrent invocations against one due row. Expect only one claim. No scheduler is installed.

```text
node scripts/website-delivery.mjs --summary
node scripts/website-delivery.mjs --once
```

8. Submit ten concurrent copies of one consented fixture to the isolated site. Expect one row and a generic website receipt. A changed payload with the same UUID must conflict. Check missing WhatsApp permission, missing preferred email, no consent, honeypot, payload limit and rate limits. Verify no public CRM ID or leaked response detail.
9. Use a test proxy to inject 503, 429, timeout beyond eight seconds, lost acknowledgement after commit, 401 and a malformed 200. Assert exact delivery statuses and event history. Retry on due times at 1, 2, 4, 8 minutes. Confirm a fifth transient failure stops. Kill only a test worker after claim, wait two minutes, reclaim and reject the old token. Verify the CRM row count after every replay. Check redaction in app, gateway, database and worker logs.
10. Test existing CRM auth with active, inactive, unassigned and wrong-role staging accounts. Use EXDELLS_SOLAR_SANDBOX=1 for rehearsal only. Verify each roster entry against authorised team_members and user_accounts by stable ID, role, availability, workload and verified contact. Do not create duplicates or send alerts. Rehearse rotation, manual owner change, stage mapping, override, weekends, callback, overdue, inactive and reconciliation queues. Check that all seven template families require a human and that a withdrawal or opt-out blocks the mock. Keep all live actions disabled.
11. Before promotion, obtain sign-off on authentication, retention, customer preferences, cloud monitoring and recovery. The live CRM assignment helper can send SMS. Separate the transactional assignment from notification delivery under independent approval, implement persistent ownership and task deduplication, link the real staff identities and verify granular commercial access. The rehearsal data must never be promoted. No production go-ahead follows from these tests.

## Restricted reconciliation

Use only a privileged operator on a trusted host. Keep identifiers out of shared logs and shell history. Inspect the following metadata in the private website SQL console. Do not paste results into tickets.

```sql
select id,external_id,crm_sync_status,delivery_attempts,next_delivery_at,
       contact_consent,website_updated_at
from public.leads
where crm_sync_status in ('pending','failed')
order by created_at;
```

Compare external_id with the receiver's exact stored website reference in the correct table. A phone or locality match is insufficient. Preserve uncertain items for human review. Do not backfill historical consent from notes. When externally confirmed, use matched. When no receipt exists, the cause has been corrected and explicit valid consent remains, use requeue for an unscheduled row. An active lease, stale attempt count or missing consent for requeue blocks the action. Older unscheduled leads without structured consent require independent verification and an approved record repair before retry. No bulk replay.

Bind EXDELLS_REVIEWER_UUID to the authenticated operator via a trusted runner and set EXDELLS_REVIEW_EVIDENCE=checked only for the reviewed operation. These fields record an attestation. They do not authenticate an operator. Restrict access to the service credential and audit the runner separately.

```text
node scripts/website-delivery.mjs --review matched <website-row-uuid> <external-id> <attempt-count>
node scripts/website-delivery.mjs --review requeue <website-row-uuid> <external-id> <attempt-count>
```

Recheck the event, status and due time after each decision. Alert on aged pending rows, failed rows, expired leases and worker failures. Requeue starts a new bounded cycle.

## Rollback

1. Disable any future scheduler and worker, cut off receiver egress, wait for active leases and preserve all leads and delivery events. Unset EXDELLS_SOLAR_SANDBOX and restart only the affected staging process. Disable EXDELLS_INLINE_DELIVERY as well. Inline delivery requires explicit approval and credentials. For the 17 December changes follow [the new rollback instructions](reconciliation.md) instead of steps 2 and 3.
2. Verify work/phase5/baseline.zip against SHA-256 a07ddc1c04d461c93d6384521aec028e727e2cb867909b4cbbcd0d03e4627307. Extract to a separate review directory. Use changes.json to restore only modified files whose current hashes still match. Move only new Phase 5 files aside after review. Merge any later changes manually. Avoid repository-wide reset.
3. For the CRM compare pages/1_CRM_Dashboard.py to the manifest and restore work/phase5/crm/dashboard.before.py only if unchanged since installation. Otherwise remove only the exact dashboard.insert.txt block. Retire the two new modules after checking for later edits. No accounts or CRM schema need rollback.
4. No database rollback is required locally. For a future staging rollback keep additive columns and audit rows, revoke worker RPC access, review policy/grant differences against the captured snapshot and restore only reviewed compatible permissions. Never reopen broad profile writes without a security review. Rerun the access matrix, verify stored lead counts and reconcile outstanding receipts before enabling any delivery.
