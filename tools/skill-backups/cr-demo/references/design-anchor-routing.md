# Design Anchor Routing

Use this process when the customer has no brand guide, reference site, or explicit visual direction.

## Source Library

Prefer the current workspace's versioned `docs/reuse/vendor/awesome-design-md` when present. The matcher searches upward from the current working directory. Set `CR_DESIGN_LIBRARY` to the directory containing brand subdirectories (`.../awesome-design-md/design-md`) to select another copy; otherwise it falls back to the catalog path.

The customer-projects repository includes the full 54-reference library, LICENSE, portable skill snapshots, and recovery instructions in `docs/reuse/backup-and-restore.md`. Do not require the original user's Documents path on another computer. Previews are third-party reconstructions, not official screenshots. Keep the included LICENSE.

## Matching Process

1. Collect industry, audience, scenario, device, core content, desired personality, and information density.
2. Run `scripts/match-design-anchor.js` with a JSON file or JSON string.
3. Select one primary archetype and at most two supporting archetypes.
4. Read only the returned source `DESIGN.md` files. Do not load the entire library.
5. Synthesize a project-specific `DESIGN.md`; do not copy a single brand wholesale.
6. Replace proprietary fonts, logos, signature colors, and recognizable brand devices with project-appropriate choices.
7. Apply device and domain constraints from the archetype even when a source website violates them.

## Required Output

Record:

- Primary archetype and why it fits
- Supporting archetype(s) and their limited role
- Typography, color, layout, imagery, density, controls, and motion rules
- Explicit anti-patterns
- Source DESIGN.md files consulted
- Adjustments made for the target device and domain

## Guardrails

- Use sources as design evidence, not as templates to clone.
- Prefer principles that appear across multiple sources.
- Never reproduce logos, proprietary imagery, or distinctive branded compositions.
- Avoid choosing an anchor only because its brand is well known.
- Reject dark developer-tool aesthetics for product inspection, retail, medical, or public-service tasks unless the use case specifically calls for them.
