# Release checklist and blocker register

Resolved means verified within the named local scope. Pending requires more testing or review. Blocked requires access, infrastructure or owner decisions. All release gates remain **NO-GO**.

| Priority and gate | Status | Evidence or exit condition |
|---|---|---|
| A · deployment identification | Resolved | Owner confirmed Ready d25a872 on main. d201e9f failed. No matching lead requests on 19 December. |
| A · local build, routes and synthetic regression | Resolved locally | [Verification](../../outputs/phase73/verification.json) and [journey](../../outputs/phase73/journey.json) |
| P0 A · commercial runtime | Blocked | [Hosting decision](HOSTING-COMPARISON.md). Confirm entitlement and protected rollback capacity. |
| P0 A · intake and staff | Blocked | No proof of live storage or staffed review. Require isolated real Auth, PostgREST and queue UI tests, primary and backup handlers, least privilege and approved configuration. |
| P0 B · recovery | Blocked | Local restore passed. Obtain separate hosted backup authority and [prove recovery](BACKUP-RECOVERY.md) before hosted SQL. |
| P0 B · permissions and services | Resolved locally | [Fixture results](DATABASE-SECURITY.md). Hosted staff access and housing publication remain blocked pending schema diff, staging and separate approval. |
| P0 C · receipt and retries | Resolved locally | Synthetic stored IDs, concurrent conflicts, lease and exhaustion checks passed. |
| P0 C · integration and staff | Blocked | [Isolated staging](STAGING-PLAN.md), roster permissions, ownership audit, manual follow-up and integration recovery still required. No automated assignment. |
| P1 A · accessibility and performance | Pending | Repeat Edge and Firefox in supported environment, manual contrast and ARIA review, Android/iPhone and screen readers, profile inverter interaction to ≤200 ms under agreed lab conditions. |
| A · content and operations | Pending | [Sign-offs](../phase-7.2/approvals.md) including engineering, pricing, photographs, generated imagery, privacy and business details. Check shared rate limiting, headers and dependency advisories on target. |
| D · WhatsApp | Blocked | Consent, opt-out, templates, account eligibility, disable switch and independent approval. Keep manual links only. |
| E · analytics | Blocked | Approve privacy, consent and redacted events before transmission. |
| F · indexing | Blocked | Verify ownership, canonical domain, structured data, robots and sitemap after launch before authorised submission. |

## Release sequence after approvals

- [ ] Freeze approved SHA and lockfile. Preserve current deployment and encrypted configuration. Verify a prior working rollback target and test restore. Confirm protected staging and test credentials.
- [ ] With B authorised independently, verify backup, apply reviewed compatible deltas in order, confirm RLS, grants and service counts. Stop on drift. Keep all workers disabled.
- [ ] With A authorised, build on eligible host with scoped variables. Verify TLS, private routes, staff access, public routes and cache behaviour before switching traffic. Obtain separate authority for DNS if needed. Observe aggregate enquiry outcomes and pending age without logging payloads.
- [ ] On failure stop rollout and delivery, return traffic to verified previous build, invalidate stale caches, retain pending records and reconcile by stored ID. The older handler lacks the queue contract. Keep intake under manual supervision. Database reversal requires a separate recovery decision and preservation of intervening writes.
- [ ] C, D, E and F each need independent evidence and approval. Never infer consent from a website release.
