---
name: exdells-release-qa
description: Verify EXDELLS releases, protect local edits and prepare rollback evidence.
---

# release qa

## Workflow

1. Record branch, HEAD and dirty paths.
2. Checkpoint existing edits before generated files can change.
3. Use a credential-free copy or isolated staging fixtures.
4. Run TypeScript, the configured lint and production build, and distinguish overlapping checks.
5. Exercise navigation, calculator, contact, dynamic content, admin access rules and reduced motion.
6. Record screenshots, failures and untested paths.

## Acceptance

Identify exact artifacts and rollback revision. A production release needs explicit authorization, staging integration evidence, and a reviewed migration plan for schema changes. Keep secrets and lead details out of reports.

