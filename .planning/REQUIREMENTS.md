# Requirements: Energy Flow Card Cascade — MK8 Support

**Defined:** 2026-03-05
**Core Value:** Users with MK8 metering setups can visualize energy flows with intermediate consumers between dual grid meters

## v1 Requirements

### Prep

- [ ] **PREP-01**: Fix duplicate type definitions (EntityType union in types.ts vs config types)
- [ ] **PREP-02**: Fix CSS variable typo `--cirlce-grid-color` → `--circle-grid-color`
- [ ] **PREP-03**: Fix `seconday_info` typo in type definitions
- [ ] **PREP-04**: Scope SVG element IDs per card instance to prevent collisions when multiple cards are on one dashboard

### SVG Flow System

- [ ] **SVG-01**: Replace overlay SVG flow lines (.lines divs with viewBox 0 0 100 100) with inline SVGs in spacer divs using pixel coordinates
- [ ] **SVG-02**: Create `computeFlowGeometry()` utility that calculates column count, max-width, and column indices based on configured entities
- [ ] **SVG-03**: Compute dynamic SVG coordinates (leftReach, rightReach, straightLineLength) from measured card width and column count
- [ ] **SVG-04**: Render curved SVG paths for diagonal flows (solar→home, solar→grid, battery→home, battery→grid) using arc commands
- [ ] **SVG-05**: Render straight horizontal SVG paths for direct flows (grid→home, gridMain→gridHouse)
- [ ] **SVG-06**: Render vertical SVG flow lines inline in solar component (below circle) and battery component (above circle)
- [ ] **SVG-07**: Animated dots on all flow lines using animateMotion with mpath
- [ ] **SVG-08**: Remove all .lines overlay CSS rules and related CSS variables
- [ ] **SVG-09**: Add flex-shrink: 0 to circle-containers and spacers, dynamic --row-max-width CSS property
- [ ] **SVG-10**: Existing single-grid configs render identically after SVG migration (backward compatibility gate)

### MK8 Entities

- [ ] **MK8-01**: Add gridMain entity type representing the utility meter (Z1) with circle, icon, state display
- [ ] **MK8-02**: Add gridHouse entity type representing the house meter (Z2) — repurpose existing grid entity
- [ ] **MK8-03**: Add intermediate entity array (max 2) in config with entity, name, icon, color options
- [ ] **MK8-04**: Render intermediate consumer circles in top slot (index 1) and bottom slot (index 0) between grid meters
- [ ] **MK8-05**: Render flow lines from gridHouse to each intermediate consumer (curved paths)
- [ ] **MK8-06**: Render flow lines from gridMain to each intermediate consumer (curved paths)
- [ ] **MK8-07**: Render horizontal flow line from gridMain to gridHouse
- [ ] **MK8-08**: Add energy calculation logic for intermediate consumer flows
- [ ] **MK8-09**: Support secondary info display on intermediate circles (entity, unit, decimals)
- [ ] **MK8-10**: Support per-flow entity overrides for intermediate flow lines (flowFromGridHouse, flowFromGridMain)
- [ ] **MK8-11**: Support tap actions (tap, hold, double-tap) on intermediate entities
- [ ] **MK8-12**: When gridMain is not configured, card renders with single grid (backward compat)

### Editor

- [ ] **EDIT-01**: Add grid_house editor sub-page reusing existing grid schema
- [ ] **EDIT-02**: Add grid_main editor sub-page reusing existing grid schema
- [ ] **EDIT-03**: Add intermediate editor page with drag-and-drop sortable device list
- [ ] **EDIT-04**: Intermediate row editor with entity picker, edit/delete per device, ha-form with intermediate schema
- [ ] **EDIT-05**: Add intermediate schema (entity, name, icon, colors, secondary_info, flowFromGridHouse, flowFromGridMain, tap_action)
- [ ] **EDIT-06**: Add sidebar navigation items for grid_house, grid_main, intermediate pages

### Localization

- [ ] **L10N-01**: Add editor keys (grid_house, grid_main, intermediate, flowFromGridHouse, flowFromGridMain) to all 15 language files

## v2 Requirements

### Component Extraction

- **COMP-01**: Extract flow line rendering into dedicated component files
- **COMP-02**: Break up main card render method into smaller composable functions

### Responsive

- **RESP-01**: Responsive breakpoints for 6-column MK8 layout on narrow cards
- **RESP-02**: RTL support for inline SVG flow direction

## Out of Scope

| Feature | Reason |
|---------|--------|
| More than 2 intermediate consumers | MK8 standard limits to 2; layout becomes illegible beyond that |
| Replacing individual device system | Different concept — individuals on right side, intermediates between meters |
| Breaking config changes | MK8 is opt-in via new fields; existing configs must work |
| Lit 3 upgrade | Separate milestone; compound upgrades with feature work creates risk |
| Cascade/Sankey mode changes | Focus is on circle-based flow view |
| God file decomposition | Valuable but separate cleanup milestone (v2) |

## Traceability

| Requirement | Phase | Status |
|-------------|-------|--------|
| PREP-01 | Phase TBD | Pending |
| PREP-02 | Phase TBD | Pending |
| PREP-03 | Phase TBD | Pending |
| PREP-04 | Phase TBD | Pending |
| SVG-01 | Phase TBD | Pending |
| SVG-02 | Phase TBD | Pending |
| SVG-03 | Phase TBD | Pending |
| SVG-04 | Phase TBD | Pending |
| SVG-05 | Phase TBD | Pending |
| SVG-06 | Phase TBD | Pending |
| SVG-07 | Phase TBD | Pending |
| SVG-08 | Phase TBD | Pending |
| SVG-09 | Phase TBD | Pending |
| SVG-10 | Phase TBD | Pending |
| MK8-01 | Phase TBD | Pending |
| MK8-02 | Phase TBD | Pending |
| MK8-03 | Phase TBD | Pending |
| MK8-04 | Phase TBD | Pending |
| MK8-05 | Phase TBD | Pending |
| MK8-06 | Phase TBD | Pending |
| MK8-07 | Phase TBD | Pending |
| MK8-08 | Phase TBD | Pending |
| MK8-09 | Phase TBD | Pending |
| MK8-10 | Phase TBD | Pending |
| MK8-11 | Phase TBD | Pending |
| MK8-12 | Phase TBD | Pending |
| EDIT-01 | Phase TBD | Pending |
| EDIT-02 | Phase TBD | Pending |
| EDIT-03 | Phase TBD | Pending |
| EDIT-04 | Phase TBD | Pending |
| EDIT-05 | Phase TBD | Pending |
| EDIT-06 | Phase TBD | Pending |
| L10N-01 | Phase TBD | Pending |

**Coverage:**
- v1 requirements: 33 total
- Mapped to phases: 0
- Unmapped: 33

---
*Requirements defined: 2026-03-05*
*Last updated: 2026-03-05 after initial definition*
