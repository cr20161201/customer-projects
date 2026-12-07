# Quality Gates

## Functional

- Every home entry reaches a complete end state.
- Back, home, reset, repeated actions, and cross-flow returns behave correctly.
- Required selections gate confirmation.
- Previously generated combinations are reused.
- Empty and missing-mapping states do not crash rendering.

## Data And Assets

- Every configured local asset exists with exact case-sensitive spelling.
- No product record depends on a file that was arbitrarily assigned.
- IDs are unique and references resolve.
- Combination matrices are complete only where completeness is an explicit product promise.
- QR and scan mappings resolve to known records.

## Visual

- Target viewport has no overlap, clipping, blank media, or inaccessible actions.
- Fixed media containers remain stable when content changes.
- Product inspection images favor complete visibility; immersive backgrounds may use cover cropping.
- Text fits controls and cards without viewport-scaled typography.
- Demo labels remain visible but secondary.
- New or substantially redesigned demos have an approved visual direction and project `DESIGN.md`.
- Every primary-flow screen has a target-viewport screenshot; narrow changes have before/after evidence.
- No high-impact visual finding remains open at handoff.
- Visual review covers first impression, hierarchy, typography, color, spacing, interaction states, responsiveness, content, motion, and AI-slop patterns.
- A visual direction is never considered approved solely because the agent selected it without user feedback.

## Delivery

- The documented launch method works on the delivery machine.
- Static cache versions reflect changed resources.
- Relevant tests and reference validation pass for material changes. A low-risk change may omit tests when no applicable check would add useful confidence; record that decision in the handoff.
- The handoff states simulated behavior and remaining external dependencies.
- Commit, push, PR, deployment, packaging, and external notification remain manual controls and run only when explicitly requested.
