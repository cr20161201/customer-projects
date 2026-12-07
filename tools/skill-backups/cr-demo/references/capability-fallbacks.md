# Capability Preflight And Fallbacks

Use this reference before relying on named skills or runtimes. Keep the user-facing preflight concise.

## Execution Modes

- **Full**: preferred enhanced capability is available.
- **Substitute**: a local equivalent covers the same outcome with minor workflow differences.
- **Fallback**: built-in instructions cover the outcome with reduced automation or evidence.
- **Blocked**: an essential capability has no viable replacement. Optional visual enhancements never block core demo work.

Report only relevant capabilities:

```text
Capability preflight
✓ Asset inventory: Node script available
✗ design-shotgun: gstack skill not installed
✓ Substitute: design-consultation + three HTML/CSS directions
△ Browser screenshots unavailable; DOM and image checks will run
Execution mode: substitute
```

## Dependency Matrix

| Capability | Provider | Requirement | Local substitutes | Built-in fallback |
|---|---|---|---|---|
| `design-shotgun` | gstack | Optional enhancement | `design-consultation`, image generation, browser comparison | Create three distinct HTML/CSS directions and ask the user to choose |
| `design-review` | gstack | Optional enhancement | `web-design-guidelines`, browser screenshots, accessibility inspection | Apply `quality-gates.md` manually and record findings |
| Browser automation | Host, browser plugin, gstack, Playwright | Optional but preferred | Any available browser controller | Validate DOM, asset loads, CSS constraints, image dimensions, and state tests; disclose missing screenshots |
| Image generation | Host image tool | Optional | Supplied assets, local raster editor, existing project media | Use placeholders only when explicitly acceptable; otherwise report missing visual source |
| Node.js | Node.js project | Optional automation runtime | Bun or another compatible JS runtime when verified; shell tools | Use `find`/`rg`/`file`/`sips`/`test -f` and inspect JSON directly |
| Project test command | Project toolchain | Required when present | Equivalent configured test runner | Run focused static and state checks; disclose unexecuted tests |

Do not call `design-shotgun` or `design-review` Codex-native. They are external gstack skills when discovered from a gstack installation.

## Node-Free Equivalents

Node.js runs the bundled `.js` automation scripts. It is not required for the core method.

### Inventory assets

Prefer structured project tools. Without Node.js, combine available commands:

```bash
find <asset-dir> -type f
file <asset-file>
sips -g pixelWidth -g pixelHeight <image>  # macOS only
```

### Validate local references

Extract references with `rg`, resolve them relative to the demo root, and check each path with `test -f`. Use a structured parser when one is available; do not rely on regex when configuration syntax is too dynamic.

### Match a design anchor

Read `design-anchor-routing.md` and `design-anchor-catalog.json`, then apply the same scoring rules directly. Record that automated matching was unavailable.

### Validate visual evidence

Inspect the evidence JSON with any available JSON parser and verify every screenshot path exists. If no parser is available, perform a careful direct inspection and disclose the limitation.

## Installation Guidance

When an enhanced dependency is missing:

1. Name the missing capability, provider, purpose, and whether it is optional.
2. Show the available local substitute and built-in fallback.
3. Offer installation only when it materially improves the requested outcome.
4. Read local package setup documentation or the provider's official documentation before presenting a command.
5. Ask for approval before installing or changing global configuration.

Use this form:

```text
Missing: design-review
Provider: gstack
Purpose: rendered visual consistency and screenshot-based QA
Required: no
Local substitute: web-design-guidelines + available browser controller
Fallback: manual quality-gate checklist
Installation: available on request after verifying the provider setup instructions
```

Never invent a generic install command for a skill whose distribution method is unknown.
