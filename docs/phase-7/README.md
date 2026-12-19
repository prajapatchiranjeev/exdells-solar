# EXDELLS Solar · Phase 7 release decision

**NO-GO · 16 December 2026 · Local candidate only**

[Preview](http://127.0.0.1:34310/) · [87 captures](../../outputs/phase7/index.html) · [Silent walkthrough](../../outputs/phase7/interaction.mp4) · [Changed files](changes.json) · [Test ledger](../../outputs/phase7/verification.json)

The local candidate was built from the preserved working tree plus the changes in the manifest. No remote stage was confirmed. No live data, account, DNS, deployment, messaging, analytics or indexing change was made. Keep all six approvals independent. Record the owner, candidate hash, target, scope, time and rollback authority for each approval.

## Gate decisions and consolidated blocker register

| Gate | Decision | Classification | Required action in order |
|---|---|---|---|
| A Website | NO-GO | BLOCKED | Hosting owner must verify the actual Vercel project, production revision, protected preview and rollback permissions. Provision synthetic staging and prove lead retention, access controls and pending enquiry coverage. Close content, accessibility and performance items below. Obtain website-only approval. |
| B Production migrations | NO-GO | BLOCKED | DBA must verify both schemas, backups and recovery, resolve duplicates and overly broad grants, review ownership and lease policies, then execute and validate only on isolated staging. Submit reviewed scripts and evidence separately. |
| C CRM automation | NO-GO | FAIL | Receiver duplicate receipts lack proof of the stored external ID. Fix and retest matching, conflicts, consent, retry exhaustion, manual recovery, staff authorisation, assignment and follow-up on separate stores. Obtain separate approval before enabling any delivery or assignment switch. |
| D WhatsApp | NO-GO | BLOCKED | Business owner must verify both numbers, coexistence, templates, opt-ins including staff where relevant, opt-out, callback validation, audited human approval and emergency stop. No sender activation. |
| E Analytics | NO-GO | APPROVAL REQUIRED | Tracking plan prepared. Obtain independent consent and privacy review and authorisation, then validate an isolated property with synthetic events and no personal data before any live transmission. |
| F Search Console and indexing | NO-GO | APPROVAL REQUIRED | Owner must confirm property rights and authorise verification and submission separately. Wait for A and confirm live canonical, robots, sitemap, redirects and rendered structured data before submission. |

**Operational change for A.** A receiver URL and token alone no longer turn on inline CRM delivery. EXDELLS_INLINE_DELIVERY defaults off. Keep outbox and worker disabled too. Require a named operator, review interval, reconciliation log and verified consent recovery for pending leads before accepting traffic. A never grants C. Do not deploy if this would leave an unattended backlog.

### Outstanding work from previous phases

| Priority | Scope | Status and clearance |
|---|---|---|
| P0 | 1–2, foundation and content | BLOCKED on deployment provenance, authenticated backups, legal/privacy and business copy approval, addresses, dated prices, coverage and rights for installation images 1–5 and inherited photography. Record permission or replace before A. |
| P0 | 4, engineering | APPROVAL REQUIRED for tariff, yield, area, spacing, module, seasonal, carbon, savings and cap assumptions. Obtain engineer and business review of the report, current subsidy text and all estimates. Keep illustrative labels. |
| P0 | 5, data and staff | BLOCKED on actual database permissions, private receiver hosting, recoverability, shared abuse controls, staff status, real ownership audit and staging workflow. Verify all five named staff in the authorised system. Verify Priyal’s personal contact and consent independently. Also resolve C above. |
| P1 | 3, 6.5 and 6.6, interaction | FAIL against the 200 ms lab target under load. Capture cold-start traces on physical devices, resolve contention and repeat. Check hardware rendering, fallback, legibility and playback. |
| P1 | 2–6.6, inclusive access | BLOCKED on Firefox and Edge launch. NOT TESTED on actual Safari, phones and assistive technology. Execute the manual matrix and resolve human-review items before A. |
| P1 | 6, discovery | NOT TESTED for production CMS rows, external validators, account ownership, field metrics and the protected remote stage. Validate real published content without copying private data. Keep listings unchanged. |

## Local verification

PASS means verified within the specified scope. FAIL means a measured defect or missed target. BLOCKED indicates unavailable access or infrastructure. NOT TESTED means no verification. APPROVAL REQUIRED reserves a decision for the accountable owner.

- **PASS** Clean install from the updated lock, Next production build, TypeScript, independent ESLint and 15 Node tests with zero failures or skips. Root installed dependencies were left alone. Use npm ci in a fresh checkout. Nested lockfiles caused workspace-root warnings in the isolated copy. ESLint emitted an end-of-support warning. An early build under node_modules failed loader resolution and was rebuilt outside it.
- **PASS** All 15 final regression commands exited successfully. The concurrent timing failure is assessed separately. Chrome and WebKit smoke at three widths each, 99 Chrome layout cases, calculator through PDF extraction, planner, advisor, viewer controls, keyboard, gallery, consent, synthetic intake and mock staff workflows. An initial journey teardown failed and a clean rerun passed. WebKit passed after dependency setup.
- **PASS** Local npm run seo:audit -- --port 34310 covered 25 routes, zero errors or warnings. [Route inspection](../../outputs/phase7/inspection.json) found no missing alt attributes or skipped heading levels. [Private build rehearsal](../../outputs/phase7/private.json) checked noindex settings before final UI fixes. Repeat on the real stage.
- **PASS** [Automated accessibility](../../outputs/phase7/axe22.json) across 25 routes after fixes. No automated violations remain in the tested states. Human review remains open. Zero credential indicators across 45 client scripts in the credential-free build. npm audit returned zero known findings after the lockfile fix.
- **PASS** Local file restore and hash checks. The archives preserve the dirty tree and the two reviewed CRM modules plus dashboard insertion, excluding live configuration, private CRM data and caches. No hosted application or database restore was performed.

## Evidence and operating instructions

1. [Infrastructure, staging, deployment and rollback](deployment.md) · [Environment template](environment.example)
2. [Security, CRM, roster and WhatsApp](security-crm.md) · [Database review](database.md) · [Read-only SQL](preflight.sql)
3. [Performance](performance.md) · [Accessibility, browsers and physical-device checklist](accessibility-devices.md)
4. [Engineering, content permissions, SEO and Google setup](engineering-content-seo.md)
5. [Pre-release restore receipt](../../outputs/phase7/baseline-restore.json). Keep work/phase7/baseline.zip and candidate.zip with their matching .sha256 files outside any hosting upload. Verify the outer hash first, then extract into an empty folder and compare each entry against SHA256.json. The candidate restore receipt is issued separately under outputs/phase7 after packaging. Only website source belongs in a website build. Keep evidence, local QA scripts and CRM files private.
