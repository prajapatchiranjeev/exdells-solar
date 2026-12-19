# Database changes · local candidates only

The [17 December catalogue](../phase-7.2/DATABASE-AUDIT.md) shows 19 public tables with RLS, 129 base fields plus four tracking columns and a valid partial unique index on non-null external_id. No ledger does not imply a blank schema. Do not replay earlier migrations. No hosted SQL ran in Phase 7.3.

## Proposed order

1. Verify the isolated target, encrypted backup, restore test and schema diff. Confirm UUID lead and profile keys, auth.uid(), is_staff(), sales_rep, existing staff policies, status checks and leads_external_id_uidx. Inspect inherited and column grants and remove drift from the proposal before applying it. No existing outbox or identical policy names are expected.
2. [01-queue-access.sql](01-queue-access.sql) is the combined replacement for the two unexecuted Phase 5 proposals. Review as one transaction. It adds the consent/profile fields, due index, unique active lease, audit history, claim, finish and administrator review routines. No historic row is scheduled for dispatch. Leases last two minutes. Late or reused tickets fail. Eligible transient failures wait 1, 2, 4 and 8 minutes. Attempt five fails closed. Requeue requires consent and no scheduled attempt. Matching needs independent stored-ID proof. The reviewer must map to an administrator. The privileged caller still has to authenticate that actor securely.
3. [02-service.sql](02-service.sql) inserts the approved concept copy only when the slug is absent. It aborts unless all three featured services are published, then unpublishes Industrial while preserving its row. Existing housing copy is never overwritten. Verify images, service routes, redirect and sitemap. The fixture applied this delta twice with three published services.
4. Refresh the staging API schema cache and check the restricted queue via real synthetic accounts. Stop on any drift. [fixture.sql](fixture.sql) belongs exclusively to the disposable test harness and is never part of the migration set.

## Access model

| Principal | Tested behaviour |
|---|---|
| Anonymous | Lead reads and is_staff execution denied |
| Authenticated with no profile, or editor | No lead rows, no updates |
| Sales | Only own rows, cannot change ownership, roles, receipt status or read private profile JSON |
| Admin | All leads including unassigned and delivery events. Same column restrictions as sales. No direct assignment or role changes |
| Service/worker | Claim, completion and verified review via private RPCs. Never expose a privileged token to staff browsers |

The UI lists up to 100 rows per page, oldest unresolved first. It includes pending, failed and not_configured. Only visible rows are exported. Exports contain contact details and must stay on authorised devices. Run a fresh review after each queue change because offset pagination is not an audit ledger. No automatic assignment, notification or retry scheduler. The admin role is required for unassigned visibility. Provisioning, revocation, handover and approval evidence still need a trusted operational owner.

The delta restricts four sensitive tables and the new event table. Other catalogue privileges, public-schema definer search paths, unrelated CMS grants and staff activity write paths still require separate review. Project and blog grants are limited to the fields needed for counts. Existing RLS further restricts these counts. No broad service-role CMS grants were added.

[Local test](../../tests/phase73-recovery.py) used synthetic PostgreSQL tables and emulated Auth claims. It also ran the isolated FastAPI app against the test store, verifying three authenticated categories, denied tokens and stored-ID duplicate receipts. These checks do not establish hosted PostgREST behaviour or a real Supabase session. No application rollback should remove queued rows. Stop workers, preserve evidence, restore the previous app, and review any database change independently.
