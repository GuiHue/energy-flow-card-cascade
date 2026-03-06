# Phase 3: MK8 Entity Rendering - Context

**Gathered:** 2026-03-06
**Status:** Ready for planning

<domain>
## Phase Boundary

Add gridMain/gridHouse split, intermediate consumers (max 2), all MK8 flow lines and energy calculations. Users with MK8 metering setups can configure gridMain + gridHouse + up to 2 intermediate consumers and see all energy flows visualized with correct values. Editor and localization are Phase 4.

Requirements: MK8-01, MK8-02, MK8-03, MK8-04, MK8-05, MK8-06, MK8-07, MK8-08, MK8-09, MK8-10, MK8-11, MK8-12

</domain>

<decisions>
## Implementation Decisions

### Grid split identity
- Existing `entities.grid` is repurposed as gridHouse internally. When `entities.grid_main` is configured, grid acts as the house meter
- `entities.grid_main` is a new config field added alongside existing `grid`
- No config migration needed — existing configs work unchanged since they already define `grid`
- gridMain gets full parity with grid config options (consumption/production entities, power_outage, secondary_info, color_circle, colors)
- gridHouse retains production (return-to-grid) support even when gridMain is present
- Default icons differ: gridHouse = `mdi:home-lightning-bolt`, gridMain = `mdi:transmission-tower` (both user-overridable)
- Default names: localized "Grid" (gridHouse) and "Grid Main" (gridMain)

### Intermediate config shape
- Array field `entities.intermediates` with max 2 items
- Each item supports full parity with `IndividualDeviceType`: entity, name, icon, color, color_icon, secondary_info, tap_action, display_zero, display_zero_tolerance, unit_of_measurement, decimals, unit_white_space, inverted_animation, show_direction, calculate_flow_rate
- Per-flow entity overrides: `flowFromGridHouse` and `flowFromGridMain` (camelCase, matching sister project migration doc)
- Config field names use camelCase for flow overrides to match the migration doc convention (flowFromGridHouse, flowFromGridMain)
- Other intermediate fields follow existing snake_case convention (secondary_info, tap_action, color_icon, etc.)

### Energy calculation logic
- Default calculation: total intermediate consumption derived from gridMain - gridHouse
- When flow overrides (flowFromGridHouse, flowFromGridMain) are provided, use those sensor values instead of calculated values
- Measurement drift: display each intermediate's entity value as-is, don't force-balance the equation (real meters have drift)
- Intermediates can receive energy from any source (solar, battery via gridHouse), not restricted to grid-only topology
- Extract energy calculation logic into testable pure function(s) and write comprehensive unit tests for both existing and new calculations (closes the "no unit tests" risk from STATE.md)

### Column layout (MK8)
- Full MK8 layout is 6 columns, 3 rows:

```
       Col1         Col2        Col3        Col4       Col5       Col6
Top: [nonFossil] [interm 1]   [space]    [solar]    [indiv1]   [indiv3]
Mid: [gridMain]  [spacer]   [gridHouse]  [spacer]   [home]     [indiv spacer]
Bot:    ---      [interm 0]   [space]    [battery]  [indiv2]   [indiv4]
```

- nonFossil sits above gridMain in the same column (Col1)
- gridHouse gets its own column (Col3), separate from solar/battery (Col4)
- With only 2 individuals: Col6 drops, indiv1/indiv2 sit above/below home in Col5 (5-column layout)
- Non-MK8 layout stays unchanged: `[grid] [spacer] [solar/home/battery] [indiv?]`
- `computeFlowGeometry` expands to handle variable column counts based on gridMain and individual count

### Flow line rendering
- Col2 spacer hosts: gridMain->gridHouse horizontal, gridHouse->interm curved (both slots), gridMain->interm curved (both slots)
- Col4 spacer hosts: gridHouse->home horizontal, solar->home/grid curved, battery->home/grid curved
- Col6 spacer (when 4 indivs): indiv3/4->home curved lines
- Curved path geometry reuses the same SVG arc pattern (A40,40 0 0,0/1) as existing solar/battery curves
- Intermediate curves reach left to gridMain and right to gridHouse from Col2 spacer

### Claude's Discretion
- Exact SVG path `d` attribute values for intermediate curves (derived from arc pattern + dynamic coordinates)
- How to structure the extracted energy calculation pure functions (single function vs multiple)
- CSS custom property naming for intermediate and gridMain colors
- How `computeFlowGeometry` returns column indices for the expanded layout
- Circle rendering component structure (inline in main render vs extracted helper)

</decisions>

<specifics>
## Specific Ideas

- Migration doc (MIGRATION.md) is the blueprint — port the same inline SVG patterns from power-flow-card-cascade
- Intermediate slots: index 1 = top slot, index 0 = bottom slot (matching migration doc convention)
- gridMain circle renders in the same position as existing grid but in Col1 when MK8 is active
- Tap/hold/double-tap actions on intermediate circles should use existing `handleAction` pattern from `src/handle-actions.ts`

</specifics>

<code_context>
## Existing Code Insights

### Reusable Assets
- `computeFlowGeometry()` in `src/utils/computeFlowGeometry.ts` — designed to expand for gridMain (Phase 2 comment confirms this)
- `computeFlowCoords()` — computes leftReach/rightReach/straightLineLength from row width and column count
- `handleAction()` in `src/handle-actions.ts` — dispatches tap/hold/double-tap actions, reusable for intermediates
- `getIndividualObject()` pattern in main card (line 545) — template for building intermediate state objects
- Grid state object pattern (line 417) — template for gridMain state object
- `IndividualDeviceType` in `src/types.ts` — base for intermediate config type (full parity decided)

### Established Patterns
- Entity state objects built inline in render() with `has`, `state`, `icon`, `name`, `color`, `secondary` fields
- Inline SVG flow lines in spacer divs with `position:relative` + `overflow:visible`
- `html` tagged templates for SVG containers, `svg` tagged templates for animated dot circles
- `mpath xlink:href` for animateMotion — requires `svg``` context, path elements in `html``` context
- SVG IDs scoped per card instance via `this._svgId()` helper (Phase 1)
- CSS custom properties for entity colors set dynamically in render()

### Integration Points
- `EntitiesConfig` in `src/energy-flow-card-plus-config.ts` — add `grid_main` and `intermediates` fields
- `EntityType` union in `src/types.ts` — add gridMain, gridMainSecondary, intermediate types
- `_schema-all.ts` — add gridMain schema and superstruct validation
- `computeFlowGeometry()` — expand signature to accept hasGridMain, intermediate count
- Energy calculation chain (lines 610-810 in main card) — extract to testable function, extend for MK8
- `src/style.ts` — add intermediate and gridMain circle/color CSS rules

</code_context>

<deferred>
## Deferred Ideas

None — discussion stayed within phase scope

</deferred>

---

*Phase: 03-mk8-entity-rendering*
*Context gathered: 2026-03-06*
