# Visual Quality Workflow

Use this as a hard gate for new demos and a lighter gate for narrow changes.

## Gate A: Lock A Direction Before Building

Run this gate when the demo is new, the first screen is being redesigned, or the customer says the current visual direction is wrong.

1. Prepare a short brief from the matched anchor, target device, audience, primary screen, content types, and edge cases.
2. Use `design-shotgun` when available to generate three genuinely different directions. Each variant must differ in typography, palette, and composition, not just button color.
3. Open a comparison board and collect explicit user feedback. The board is the chooser; do not silently select a favorite.
4. Save the approved direction and feedback in the design artifact directory, then synthesize the project `DESIGN.md`.
5. If the design binary or browser is unavailable, create three lightweight HTML/CSS sketches and ask for a direction. Record the limitation.

Skip Gate A only when extending an already approved `DESIGN.md` without changing its visual language. Record `visual-direction: preserved` in the handoff.

## Gate B: Review The Rendered Demo

Run after the primary flow exists and again after any substantial visual change.

1. Start the demo using its documented launch method.
2. Capture the first screen, every primary-flow screen, one loading/empty/error state, and the key result screen at the target viewport.
3. Capture a second practical viewport when the demo is expected to run in a browser window smaller than the target device.
4. Use `design-review --quick` for a narrow change and the standard review for a new or substantially redesigned demo. When the tool is unavailable, apply the same checklist from `references/quality-gates.md` manually.
5. Treat screenshots as evidence. Every high or medium finding must name the element, impact, proposed change, and verification screenshot.
6. Fix in impact order, using CSS-first minimal changes. Re-capture before/after evidence after each fix.
7. Do not call the visual gate complete while a high-impact finding remains open, media is blank or cropped incorrectly, or the primary action is ambiguous.

## Evidence Record

The final handoff must include:

- Approved visual direction or `visual-direction: preserved`
- Design source files consulted
- Target viewport and practical viewport
- Screenshot directory
- Design and AI-slop scores or a concise manual assessment
- Findings fixed, deferred, and why
- Any missing font, image, or brand source

Write these fields to a `visual-evidence.json` manifest next to the screenshots and run `scripts/validate-visual-evidence.js <manifest>`. The manifest shape is:

```json
{
  "visualDirection": { "status": "approved", "reference": "approved.json" },
  "targetViewport": { "width": 1215, "height": 2160 },
  "screenshots": [{ "screen": "home", "path": "screenshots/home.png" }],
  "findings": { "highImpactOpen": 0 },
  "assessment": { "design": "B", "aiSlop": "A" }
}
```

GStack design artifacts belong under `~/.gstack/projects/<slug>/designs/`. Do not put generated comparison boards or mockups in `/tmp/` or a customer project directory.
