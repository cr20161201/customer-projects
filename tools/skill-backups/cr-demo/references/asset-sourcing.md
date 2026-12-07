# Asset Sourcing And Localization

Use this when supplied assets do not fully support the approved journey.

## Source Order

1. Current customer-supplied assets.
2. Existing assets in the current demo.
3. Generic internal historical asset library.
4. Reusable assets copied from historical demos.
5. Licensed or openly usable web images.
6. AI-generated assets.
7. Neutral placeholders only when explicitly acceptable.

## Reuse Safety

- Reuse generic backgrounds, spaces, textures, UI assets, and internally generated neutral media when provenance permits it.
- Do not reuse another customer's logo, product, model, campaign, confidential material, or distinctive brand visual without explicit authorization.
- Treat watermarks and unknown provenance as blockers for customer delivery.
- Never bind an asset to a product, fabric, result, or person based on visual similarity alone.

## Localize Every Delivered Asset

- Copy selected historical or web assets into the target demo under stable descriptive names.
- Reference only paths inside the target project. Do not use `../other-demo/...` or remote URLs in delivery configuration.
- Keep source downloads or original packs separate from delivery assets when useful.
- Validate exact case-sensitive paths and offline loading.

Recommended target structure:

```text
assets/
  supplied/
  imported/backgrounds/
  imported/references/
  generated/
  icons/
```

For L3 or provenance-sensitive work, maintain a compact asset manifest containing stable ID, local path, source type, original source, usage, license/provenance, customer-specific flag, and simulated-result flag.

## Web Images

- Detect available web/image search tools during capability preflight. If unavailable, provide targeted search terms or use another approved source.
- Prefer official customer sources for that customer's brand; use Unsplash/Pexels for generic scenes and Openverse/Wikimedia Commons for open-license material when appropriate.
- Check resolution, target aspect ratio, clean subject placement, lighting, text, watermark, brand contamination, and license before selection.
- Download and localize the chosen file; never hotlink it.

## Icons

Use the project's existing icon system first, then Lucide, Tabler Icons, or Phosphor Icons. Prefer Lucide for neutral operational demos. For offline static demos, vendor only used SVGs or use the installed package build; do not depend on a CDN. Preserve applicable license information. Do not redraw a standard icon that already exists.

## Missing Relationships

Report the gap and options explicitly. More images do not justify false relationships. Prefer a smaller truthful collection, a labeled pending state, or a neutral generated asset over an unrelated result.
