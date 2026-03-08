# Requirements: Energy Flow Card Cascade — MK8 Support

**Defined:** 2026-03-05
**Core Value:** Users with MK8 metering setups can visualize energy flows with intermediate consumers between dual grid meters

## v1 Requirements

### Prep

- [x] **PREP-01**: Fix duplicate type definitions (EntityType union in types.ts vs config types)
- [x] **PREP-02**: Fix CSS variable typo `--cirlce-grid-color` → `--circle-grid-color`
- [x] **PREP-03**: Fix `seconday_info` typo in type definitions
- [x] **PREP-04**: Scope SVG element IDs per card instance to prevent collisions when multiple cards are on one dashboard

### SVG Flow System

- [x] **SVG-01**: Replace overlay SVG flow lines (.lines divs with viewBox 0 0 100 100) with inline SVGs in spacer divs using pixel coordinates
- [x] **SVG-02**: Create `computeFlowGeometry()` utility that calculates column count, max-width, and column indices based on configured entities
- [x] **SVG-03**: Compute dynamic SVG coordinates (leftReach, rightReach, straightLineLength) from measured card width and column count
- [x] **SVG-04**: Render curved SVG paths for diagonal flows (solar->home, solar->grid, battery->home, battery->grid) using arc commands
- [x] **SVG-05**: Render straight horizontal SVG paths for direct flows (grid->home, gridMain->gridHouse)
- [x] **SVG-06**: Render vertical SVG flow lines inline in solar component (below circle) and battery component (above circle)
- [x] **SVG-07**: Animated dots on all flow lines using animateMotion with mpath
- [x] **SVG-08**: Remove all .lines overlay CSS rules and related CSS variables
- [x] **SVG-09**: Add flex-shrink: 0 to circle-containers and spacers, dynamic --row-max-width CSS property
- [x] **SVG-10**: Existing single-grid configs render identically after SVG migration (backward compatibility gate)

### MK8 Entities

- [x] **MK8-01**: Add gridMain entity type representing the utility meter (Z1) with circle, icon, state display
- [x] **MK8-02**: Add gridHouse entity type representing the house meter (Z2) — repurpose existing grid entity
- [x] **MK8-03**: Add intermediate entity array (max 2) in config with entity, name, icon, color options
- [ ] **MK8-04**: Render intermediate consumer circles in top slot (index 1) and bottom slot (index 0) between grid meters
- [x] **MK8-05**: Render flow lines from gridHouse to each intermediate consumer (curved paths)
- [x] **MK8-06**: Render flow lines from gridMain to each intermediate consumer (curved paths)
- [x] **MK8-07**: Render horizontal flow line from gridMain to gridHouse
- [ ] **MK8-08**: Add energy calculation logic for intermediate consumer flows
- [ ] **MK8-09**: Support secondary info display on intermediate circles (entity, unit, decimals)
- [ ] **MK8-10**: Support per-flow entity overrides for intermediate flow lines (flowFromGridHouse, flowFromGridMain)
- [ ] **MK8-11**: Support tap actions (tap, hold, double-tap) on intermediate entities
- [ ] **MK8-12**: When gridMain is not configured, card renders with single grid (backward compat)

### Editor

- [x] **EDIT-01**: Add grid_house editor sub-page reusing existing grid schema
- [x] **EDIT-02**: Add grid_main editor sub-page reusing existing grid schema
- [x] **EDIT-03**: Add intermediate editor page with drag-and-drop sortable device list
- [x] **EDIT-04**: Intermediate row editor with entity picker, edit/delete per device, ha-form with intermediate schema
- [x] **EDIT-05**: Add intermediate schema (entity, name, icon, colors, secondary_info, flowFromGridHouse, flowFromGridMain, tap_action)
- [x] **EDIT-06**: Add sidebar navigation items for grid_house, grid_main, intermediate pages

### Localization

- [x] **L10N-01**: Add editor keys (grid_house, grid_main, intermediate, flowFromGridHouse, flowFromGridMain) to all 15 language files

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
| PREP-01 | Phase 1 | Complete |
| PREP-02 | Phase 1 | Complete |
| PREP-03 | Phase 1 | Complete |
| PREP-04 | Phase 1 | Complete |
| SVG-01 | Phase 2 | Complete |
| SVG-02 | Phase 2 | Complete |
| SVG-03 | Phase 2 | Complete |
| SVG-04 | Phase 2 | Complete |
| SVG-05 | Phase 2 | Complete |
| SVG-06 | Phase 2 | Complete |
| SVG-07 | Phase 2 | Complete |
| SVG-08 | Phase 2 | Complete |
| SVG-09 | Phase 2 | Complete |
| SVG-10 | Phase 2 | Complete |
| MK8-01 | Phase 3 | Complete |
| MK8-02 | Phase 3 | Complete |
| MK8-03 | Phase 3 | Complete |
| MK8-04 | Phase 5 | Pending |
| MK8-05 | Phase 3 | Complete |
| MK8-06 | Phase 3 | Complete |
| MK8-07 | Phase 3 | Complete |
| MK8-08 | Phase 5 | Pending |
| MK8-09 | Phase 5 | Pending |
| MK8-10 | Phase 5 | Pending |
| MK8-11 | Phase 5 | Pending |
| MK8-12 | Phase 5 | Pending |
| EDIT-01 | Phase 4 | Complete |
| EDIT-02 | Phase 4 | Complete |
| EDIT-03 | Phase 4 | Complete |
| EDIT-04 | Phase 4 | Complete |
| EDIT-05 | Phase 4 | Complete |
| EDIT-06 | Phase 4 | Complete |
| L10N-01 | Phase 4 | Complete |

**Coverage:**
- v1 requirements: 33 total
- Mapped to phases: 33
- Unmapped: 0
- Pending re-verification (Phase 5): 6

---
*Requirements defined: 2026-03-05*
*Last updated: 2026-03-08 after gap closure planning*
