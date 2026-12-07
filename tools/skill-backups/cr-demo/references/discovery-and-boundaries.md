# Discovery And Boundaries

## Minimum Discovery

Establish these facts before implementation:

- Customer and audience
- Sales claim being demonstrated
- Target device, orientation, resolution, and input method
- Offline or hosted delivery
- Available images, videos, logos, QR codes, and documents
- Required primary and secondary flows
- Which actions are real, simulated, or visual-only
- Required languages
- Handoff deadline and operator needs

Ask only for information that cannot be discovered locally and would materially change the result.

## Demo Contract

Write or maintain a short product plan that separates:

- Implemented interaction: real local state and user actions
- Simulated implementation: prebuilt outputs presented through a complete interaction
- Production plan: backend, model, device, account, inventory, or integration work not present
- Out of scope: behavior the demo must not imply

## Truthfulness Rules

- Label prebuilt AI, try-on, rendering, diagnosis, export, and video results.
- Do not invent product metadata to make a catalog look complete.
- Do not bind unrelated media merely to satisfy a missing reference test.
- Neutral labels such as `演示款式 01` are acceptable only when clearly identified as demo data.
- Preserve unknown fields as absent; do not fill them with guesses.
- Keep technical IDs and internal media paths out of product-facing metadata.

## Story Selection

Prioritize one coherent primary path that a presenter can complete without explanation. Add secondary paths only when they support a distinct sales claim. Every visible primary action must either work or clearly communicate its demo boundary.
