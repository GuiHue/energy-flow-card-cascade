# Energy Flow Card Cascade

## What This Is

An extension of the energy-flow-card-plus Home Assistant custom card that supports Messkonzept 8 (MK8) metering setups. MK8 uses two meters — a utility meter (gridMain) and a house meter (gridHouse) — with up to 2 intermediate consumers (heat pumps, wallboxes) connected between them. Features an adaptive column layout with inline SVG flow lines, full visual editor with drag-and-drop, and localization across 15 languages.

## Core Value

Users with MK8 metering setups can visualize their energy flows accurately, with intermediate consumers shown between the two grid meters and proper flow lines connecting all nodes.

## Requirements

### Validated

- ✓ Existing single-grid energy flow visualization — existing
- ✓ Solar, battery, home entity support — existing
- ✓ Individual device support (right-side column) — existing
- ✓ Visual editor with per-entity configuration — existing
- ✓ Localization (15 languages) — existing
- ✓ Energy data subscription via HA WebSocket — existing
- ✓ Grid split into gridMain (utility meter) and gridHouse (house meter) — v1.0
- ✓ Up to 2 intermediate consumers between gridMain and gridHouse — v1.0
- ✓ Inline SVG flow lines replacing overlay SVG system — v1.0
- ✓ Adaptive column layout via `computeFlowGeometry()` — v1.0
- ✓ Dynamic SVG coordinates (leftReach/rightReach/straightLineLength) — v1.0
- ✓ Curved flow paths for diagonal connections — v1.0
- ✓ Intermediate flow lines (gridHouse-to-intermediate, gridMain-to-intermediate) — v1.0
- ✓ Vertical flow lines inline in solar/battery components — v1.0
- ✓ Full visual editor for intermediate devices (drag-and-drop sortable) — v1.0
- ✓ Grid sub-pages in editor (grid_house, grid_main) — v1.0
- ✓ Intermediate editor page with entity picker and CRUD — v1.0
- ✓ Localization keys for new editor pages (all 15 languages) — v1.0
- ✓ Backward compatibility — existing single-grid configs work unchanged — v1.0

### Active

(None — define with `/gsd:new-milestone`)

### Out of Scope

- More than 2 intermediate consumers — MK8 standard covers 1-2 devices
- Replacing the individual device system — individuals stay on the right side, intermediates are separate
- Breaking changes to existing config format — MK8 is opt-in via new config fields
- Cascade/Sankey rendering mode changes — focus is on the circle-based flow view
- Lit 3 upgrade — separate milestone; compound upgrades with feature work creates risk
- God file decomposition — valuable but separate cleanup milestone (v2)

## Context

Shipped v1.0 with 5,220 LOC TypeScript across 5 phases and 13 plans in 3 days.
Tech stack: TypeScript, Lit 2, Rollup, pnpm, Jest.
Architecture: Monolithic LitElement web component (~2,100 lines in main card file), companion editor component.
Main card file grew from ~900 to ~2,100 lines — component extraction is top v2 candidate.

## Constraints

- **Tech stack**: Must stay within Lit 2, TypeScript, existing build toolchain (Rollup)
- **Backward compat**: Existing configs without gridMain/intermediates must render identically
- **HA integration**: Must work within Home Assistant Lovelace card framework, HACS-installable
- **Bundle size**: Single JS file output — no lazy-loading of new features

## Key Decisions

| Decision | Rationale | Outcome |
|----------|-----------|---------|
| Port inline SVG system from power-flow-card-cascade | Required for adaptive column layout that accommodates gridMain/gridHouse/intermediates | ✓ Good — enabled flexible column counts |
| Intermediates placed between gridMain and gridHouse | Matches MK8 metering topology | ✓ Good — intuitive visual mapping |
| Keep individual devices separate from intermediates | Different concepts — individuals are on the right, intermediates between meters | ✓ Good — clean separation |
| Full drag-and-drop editor for intermediates | Consistent UX with existing individual device editor | ✓ Good — zero YAML needed |
| Max 2 intermediate consumers | Matches MK8 standard (top slot + bottom slot) | ✓ Good — layout stays legible |
| Split spacer SVG into per-flow-line elements | Lit svg`` fragments inside shared html`` caused mpath href failures | ✓ Good — resolved animation bug |
| Math.random UID for SVG ID scoping | Lightweight, no crypto dependency needed | ✓ Good — simple and effective |
| Config migration in setConfig() | Mutates incoming config in-place, matching existing pattern | ✓ Good — backward compat preserved |
| flow_overrides sub-object for IntermediateDeviceType | Enables ha-form expandable nesting in editor | ✓ Good — clean editor UX |
| EnergyOutputs uses null for entity-not-configured | Matches existing card state pattern | ✓ Good — consistent semantics |

---
*Last updated: 2026-03-08 after v1.0 milestone*
