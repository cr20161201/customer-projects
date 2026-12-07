# Interaction Patterns

## Source-Aware Navigation

Store the entry source when multiple paths converge. Result pages should return users to the correct recommendation, library, report, or configurator rather than a globally assumed destination.

## Configuration Flows

- Allow inputs in the natural order unless business rules require sequencing.
- Show current selections and a stable preview.
- Preserve generated designs separately from the currently selected inputs.
- Reuse an existing result for the same combination instead of simulating regeneration.
- Disable confirmation until required selections are complete.

## Recommendation Flows

- Separate full reports from recommendation-only experiences when users can choose either.
- Make recommendation collections data-driven and scrollable or paginated.
- Keep recommendation rationale in a recommendation context, not in immutable product metadata.
- Preserve the chosen experience mode in downstream return actions.

## Simulated Generation

- Use a short deterministic loading state.
- Resolve to explicitly configured media.
- Provide a useful missing-result state when no mapping exists.
- Never silently substitute an unrelated result.

## Try-On And Media Results

- Separate image try-on, generated video, and realtime simulation as distinct result types.
- Keep result history stable across background or style changes.
- Define mappings explicitly: `design + background -> image`, `design -> video`, and `design -> realtime media`.
- Treat mode-selection or pairing steps as state transitions that remember the eventual target.

## Touch Displays

- Use large stable targets and visible selected states.
- Avoid hover-dependent interaction.
- Keep primary actions in predictable bottom or side control regions.
- Prevent dynamic labels, media, and loading states from shifting fixed work areas.
