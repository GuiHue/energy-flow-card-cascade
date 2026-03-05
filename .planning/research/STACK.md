# Technology Stack

**Project:** Energy Flow Card Cascade -- MK8 Extension
**Researched:** 2026-03-05

## Executive Decision: Stay on Lit 2

Home Assistant frontend itself has moved to Lit 3.3.2, and Lit 3 is backward-compatible with Lit 2 (templates, base classes, and directives interoperate across versions). However, upgrading to Lit 3 is **out of scope** for the MK8 milestone. The project constraint is explicit: "Must stay within Lit 2, TypeScript, existing build toolchain (Rollup)." A Lit 3 upgrade is a separate initiative that should happen independently of feature work.

**Confidence:** HIGH -- verified against HA frontend package.json and Lit upgrade guide.

---

## Recommended Stack (No Changes to Core)

The MK8 extension does not require any new runtime dependencies. Every capability needed is already available in the existing stack. This section documents what existing dependencies serve which MK8 needs, and where the gaps are filled by plain TypeScript/SVG.

### Core Framework -- Keep As-Is

| Technology | Current Version | MK8 Role | Confidence |
|------------|----------------|----------|------------|
| `lit` | ^2.2.2 | LitElement base class, `html` and `svg` tagged templates for inline SVG flow lines | HIGH |
| `lit-element` | ^2.4.0 | LitElement re-export (used by existing components) | HIGH |
| `lit-html` | ^2.7.0 | Template rendering, directives (`classMap`, `styleMap`) | HIGH |

**Key capability for MK8:** The `svg` tagged template literal from `lit` is the mechanism for rendering inline SVG flow lines. It creates SVG-namespace elements inside `<svg>` containers. This is already used by the sister project and is well-documented in Lit's official SVG templates tutorial. No additional SVG library is needed.

### Home Assistant Integration -- Keep As-Is

| Technology | Current Version | MK8 Role | Confidence |
|------------|----------------|----------|------------|
| `custom-card-helpers` | ^1.9.0 | `fireEvent` for config changes, `HomeAssistant` type, `formatNumber` | HIGH |
| `home-assistant-js-websocket` | ^8.0.1 | Entity state access for gridMain/gridHouse entities | HIGH |

### Drag-and-Drop Editor -- Keep As-Is

| Technology | Current Version | MK8 Role | Confidence |
|------------|----------------|----------|------------|
| `sortablejs` | ^1.15.0 | Drag-and-drop reordering in intermediate device editor | HIGH |

**Current latest:** 1.15.7 (published February 2026). The `^1.15.0` range will resolve to the latest 1.15.x automatically. No version bump needed in package.json.

The sister project (`power-flow-card-cascade`) already uses SortableJS for identical intermediate editor CRUD with drag-and-drop rows. The pattern is proven: create a `Sortable` instance on the list container, handle `onEnd` to reorder the config array, fire `config-changed`. No wrapper library needed -- raw SortableJS works well with LitElement lifecycle.

**Do NOT use:** `@shopify/draggable`, `dnd-kit`, or any React-centric DnD library. SortableJS is framework-agnostic, already in the bundle, and matches the existing individual-devices-editor pattern.

### Data Validation -- Keep As-Is

| Technology | Current Version | MK8 Role | Confidence |
|------------|----------------|----------|------------|
| `superstruct` | ^1.0.3 | Config schema validation for new gridMain/gridHouse/intermediate fields | HIGH |

**Current latest:** 2.0.2. The ^1.0.3 range will NOT pick up 2.x. Upgrading to superstruct 2 is out of scope for MK8 -- it has breaking API changes and the existing schemas all use 1.x patterns. Stay on 1.x.

### Supporting Libraries -- Keep As-Is

| Technology | Current Version | MK8 Role | Confidence |
|------------|----------------|----------|------------|
| `@mdi/js` | ^7.2.96 | SVG icon paths for intermediate device icons | HIGH |
| `memoize-one` | ^6.0.0 | Memoize `computeFlowGeometry()` results (recompute only when inputs change) | HIGH |
| `date-fns` | ^3.6.0 | Energy statistics period calculation (unchanged) | HIGH |
| `tslib` | ^2.4.0 | TypeScript runtime helpers (unchanged) | HIGH |

---

## New Code, No New Dependencies

### Inline SVG Flow Lines

**What:** Replace the absolutely-positioned SVG overlay system with inline SVGs in spacer divs.

**Stack needed:** `svg` tagged template from `lit` (already available), native SVG `<path>`, `<circle>`, `<animateMotion>`, `<mpath>` elements.

**No SVG library needed.** The flow lines are simple geometric paths:
- Straight horizontal lines: `M${leftReach} 40 h${straightLineLength}`
- Straight vertical lines: `M40 -10 v150`
- 90-degree curved arcs: `A40,40 0 0,0 85 35`
- Animated dots: `<animateMotion>` with `<mpath>` references

These are basic SVG primitives. Libraries like D3, Snap.svg, or SVG.js would add bundle bloat for zero benefit.

### Adaptive Column Layout (`computeFlowGeometry()`)

**What:** Pure TypeScript function that computes column count, max-width, and column indices based on whether gridMain and right-section are present.

**Stack needed:** Plain TypeScript. No CSS framework, no grid library. The layout uses CSS flexbox with `flex-shrink: 0` on circles/spacers and a CSS custom property (`--row-max-width`) set from JavaScript.

**Do NOT use:** CSS Grid for the main flow layout. The existing card uses flexbox rows, and the sister project's proven pattern uses flexbox with spacer divs. Switching to CSS Grid would require rewriting all existing layout code.

### Dynamic SVG Coordinates

**What:** `leftReach`, `rightReach`, `straightLineLength` computed from actual card width and column count.

**Stack needed:** `ResizeObserver` (already used via `get-element-width.ts` utility) to track card width, plain arithmetic to compute pixel coordinates.

### Editor Components

**What:** Two new LitElement components (`intermediate-devices-editor.ts`, `intermediate-row-editor.ts`) plus schema definition and page routing.

**Stack needed:**
- `LitElement` for component base class
- `SortableJS` for drag-and-drop in row editor
- `ha-form`, `ha-entity-picker` from HA frontend (accessed as custom elements, no import needed -- they're globally registered by HA)
- `superstruct` for new intermediate config schema validation
- `fireEvent` from `custom-card-helpers` for config change propagation

---

## Build Toolchain -- Keep As-Is

| Tool | Current Version | Notes |
|------|----------------|-------|
| Rollup | ^2.70.2 | Single-file bundle output. Works. Do not upgrade to Rollup 4 during MK8. |
| TypeScript | ^4.9.5 | Sufficient for all MK8 patterns. Do not upgrade to TS 5 during MK8. |
| ESLint | ^8.14.0 | Works with existing config. |
| Prettier | 2.8.8 | Pinned version, do not change. |
| Jest | ^29.7.0 | Unit tests for `computeFlowGeometry()` and config migration. |
| pnpm | (system) | Package manager. No change. |

**Rationale for freezing toolchain:** The MK8 milestone is a feature addition with a proven blueprint (MIGRATION.md). Upgrading build tools simultaneously with feature work creates compound risk. Toolchain upgrades should be a separate milestone.

---

## Alternatives Considered

| Category | Recommended | Alternative | Why Not |
|----------|-------------|-------------|---------|
| SVG rendering | Lit `svg` tag + native SVG | D3.js | Massive overkill for static paths with animated dots. Adds ~250KB to bundle. |
| SVG rendering | Lit `svg` tag + native SVG | Snap.svg / SVG.js | Unnecessary abstraction layer. Our paths are computed, not manipulated. |
| Drag-and-drop | SortableJS (existing) | @dnd-kit | React-only. Not compatible with Lit. |
| Drag-and-drop | SortableJS (existing) | HTML5 native DnD | Poor mobile/touch support. SortableJS handles touch devices. |
| Layout | Flexbox + CSS custom properties | CSS Grid | Would require rewriting existing layout. Flexbox with spacers is the proven pattern from sister project. |
| Web components | Lit 2 (existing) | Lit 3 | Backward compatible but out of scope. Upgrade separately. |
| Config validation | superstruct 1.x (existing) | Zod | Would require rewriting all existing schemas. superstruct is HA ecosystem standard. |
| Config validation | superstruct 1.x (existing) | superstruct 2.x | Breaking API changes. Not worth the risk during feature work. |

---

## Installation

No new packages to install. The existing `pnpm install` provides everything needed for MK8.

```bash
# Verify existing setup
pnpm install
pnpm build
pnpm test
```

If `@types/sortablejs` is not already installed (check devDependencies), add it for TypeScript support in the new editor components:

```bash
pnpm add -D @types/sortablejs
```

---

## Version Compatibility Matrix

| Dependency | This Project | HA Frontend | Compatible? |
|-----------|-------------|-------------|-------------|
| Lit | ^2.2.2 | 3.3.2 | YES -- Lit 2 and 3 interoperate at runtime |
| custom-card-helpers | ^1.9.0 | (uses internally) | YES |
| SortableJS | ^1.15.0 | (not used directly) | N/A |
| superstruct | ^1.0.3 | (not used directly) | N/A |

**Important:** Lit 2 components work inside an HA frontend running Lit 3. The Lit team explicitly designed cross-version interoperability. There is no urgency to upgrade.

---

## What NOT to Add

| Library | Why People Suggest It | Why It's Wrong Here |
|---------|----------------------|---------------------|
| D3.js | "You're doing SVG" | We're drawing static paths with coordinates, not data visualization. |
| GSAP | "You need animation" | SVG `<animateMotion>` handles the dot animation natively. |
| Stencil | "Better web components" | We're already on Lit. Switching frameworks mid-project is insane. |
| CSS-in-JS (styled-components, emotion) | "Better styling" | Lit has built-in `css` tagged template. Already used. |
| State management (Redux, MobX) | "Complex state" | LitElement reactive properties + memoize-one handle this card's state adequately. |
| Any charting library | "Energy visualization" | This is a flow diagram with circles and lines, not charts. |

---

## Sources

- [Lit SVG Templates Tutorial](https://lit.dev/tutorials/content/svg-templates/01/)
- [Lit Templates API -- svg tag](https://lit.dev/docs/api/templates/)
- [Lit 3 Upgrade Guide -- interoperability](https://lit.dev/docs/releases/upgrade/)
- [SortableJS npm](https://www.npmjs.com/package/sortablejs) -- v1.15.7 latest
- [SortableJS GitHub](https://github.com/SortableJS/Sortable)
- [superstruct npm](https://www.npmjs.com/package/superstruct) -- v2.0.2 latest (staying on 1.x)
- [Home Assistant Custom Card Docs](https://developers.home-assistant.io/docs/frontend/custom-ui/custom-card/)
- [Home Assistant Frontend package.json](https://github.com/home-assistant/frontend/blob/dev/package.json) -- confirms Lit 3.3.2 in HA

---

*Stack analysis: 2026-03-05*
