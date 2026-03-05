# Energy Flow Card Cascade — MK8 Support

## What This Is

An extension of the energy-flow-card-plus Home Assistant custom card to support Messkonzept 8 (MK8) metering setups. MK8 uses two meters — a utility meter (gridMain) and a house meter (gridHouse) — with up to 2 intermediate consumers (typically heat pumps or wallboxes) connected between them. This requires a new adaptive column layout with inline SVG flow lines replacing the current overlay SVG system.

## Core Value

Users with MK8 metering setups can visualize their energy flows accurately, with intermediate consumers shown between the two grid meters and proper flow lines connecting all nodes.

## Requirements

### Validated

- Existing single-grid energy flow visualization — existing
- Solar, battery, home entity support — existing
- Individual device support (right-side column) — existing
- Visual editor with per-entity configuration — existing
- Localization (15 languages) — existing
- Energy data subscription via HA WebSocket — existing

### Active

- [ ] Grid split into gridMain (utility meter) and gridHouse (house meter)
- [ ] Up to 2 intermediate consumers between gridMain and gridHouse
- [ ] Inline SVG flow lines replacing overlay SVG system
- [ ] Adaptive column layout via `computeFlowGeometry()`
- [ ] Dynamic SVG coordinates (leftReach/rightReach/straightLineLength)
- [ ] Curved flow paths for diagonal connections (solar-home, solar-grid, battery-home, battery-grid)
- [ ] Intermediate flow lines (gridHouse-to-intermediate, gridMain-to-intermediate)
- [ ] Vertical flow lines inline in solar/battery components
- [ ] Full visual editor for intermediate devices (drag-and-drop sortable, per-device form)
- [ ] Grid sub-pages in editor (grid_house, grid_main)
- [ ] Intermediate editor page with entity picker and CRUD
- [ ] Localization keys for new editor pages (all 15 languages)
- [ ] Backward compatibility — existing single-grid configs work unchanged

### Out of Scope

- More than 2 intermediate consumers — MK8 standard covers 1-2 devices
- Replacing the individual device system — individuals stay on the right side, intermediates are separate
- Breaking changes to existing config format — MK8 is opt-in via new config fields
- Cascade/Sankey rendering mode changes — focus is on the circle-based flow view

## Context

- **Source blueprint**: `MIGRATION.md` documents identical changes made on the sister project `power-flow-card-plus` (renamed `power-flow-card-cascade`). This is a proven pattern to port.
- **Current SVG system**: Uses absolutely-positioned `.lines` divs with `viewBox="0 0 100 100"` and `preserveAspectRatio` — same "before" state described in the migration doc.
- **Current layout**: Single grid entity, individual devices supported on right side, no gridMain/gridHouse split.
- **Architecture**: Monolithic LitElement web component (~900 lines in `src/energy-flow-card-plus.ts`), companion editor component, energy data via WebSocket subscription.
- **Tech stack**: TypeScript, Lit 2, Rollup, pnpm, Jest.

## Constraints

- **Tech stack**: Must stay within Lit 2, TypeScript, existing build toolchain (Rollup)
- **Backward compat**: Existing configs without gridMain/intermediates must render identically
- **HA integration**: Must work within Home Assistant Lovelace card framework, HACS-installable
- **Bundle size**: Single JS file output — no lazy-loading of new features

## Key Decisions

| Decision | Rationale | Outcome |
|----------|-----------|---------|
| Port inline SVG system from power-flow-card-cascade | Required for adaptive column layout that accommodates gridMain/gridHouse/intermediates | -- Pending |
| Intermediates placed between gridMain and gridHouse | Matches MK8 metering topology | -- Pending |
| Keep individual devices separate from intermediates | Different concepts — individuals are on the right, intermediates between meters | -- Pending |
| Full drag-and-drop editor for intermediates | Consistent UX with existing individual device editor | -- Pending |
| Max 2 intermediate consumers | Matches MK8 standard (top slot + bottom slot) | -- Pending |

---
*Last updated: 2026-03-05 after initialization*
