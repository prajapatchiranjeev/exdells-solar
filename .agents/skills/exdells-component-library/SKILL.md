---
name: exdells-component-library
description: Create EXDELLS UI primitives and consolidate repeated site components.
---

# component library

## Workflow

1. Inspect src/components and the matching selectors in globals.css.
2. Define semantic tokens for surfaces, text, borders and focus.
3. Start with the existing navigation, CTA, field and estimate metric.
4. Use links for navigation and buttons for actions.
5. Document default, focus, pending, error and disabled states where applicable.
6. Keep page composition outside primitives.

## Acceptance

Existing callers retain their link destinations, form names and keyboard behavior. Confirm each changed primitive on light imagery, graphite, and narrow screens without global style regressions.

