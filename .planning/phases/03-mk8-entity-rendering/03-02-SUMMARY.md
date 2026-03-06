---
phase: 03-mk8-entity-rendering
plan: 02
subsystem: ui
tags: [typescript, css, superstruct, home-assistant, energy-flow]

# Dependency graph
requires:
  - phase: 03-mk8-entity-rendering
    provides: computeFlowGeometry updated for MK8 hasGridMain parameter (Plan 03-01)
provides:
  - IntermediateDeviceType with flowFromGridHouse/flowFromGridMain override fields
  - EntitiesConfig.grid_main with full parity to existing grid field
  - EntitiesConfig.intermediates typed as IntermediateDeviceType[]
  - EntityType union expanded with gridMain, gridMainSecondary, intermediate0/1 variants
  - cardConfigStruct validating grid_main and intermediates without errors
  - CSS custom properties for gridMain and intermediate-0/1 color slots
  - CSS rules for .grid-main and .intermediate-0/.intermediate-1 circles and icons
affects: [03-03, 03-04]

# Tech tracking
tech-stack:
  added: []
  patterns:
    - IntermediateDeviceType extends IndividualDeviceType (intersection type)
    - gridMain CSS properties are fully separate from existing grid properties (collision prevention)
    - optional(any()) in superstruct for new entity fields (editor schema deferred to Phase 4)

key-files:
  created: []
  modified:
    - src/types.ts
    - src/energy-flow-card-plus-config.ts
    - src/ui-editor/schema/_schema-all.ts
    - src/style.ts

key-decisions:
  - "flowFromGridHouse and flowFromGridMain use camelCase per CONTEXT.md locked decision; other IntermediateDeviceType fields inherit snake_case from IndividualDeviceType"
  - "gridMain CSS custom properties (--circle-grid-main-color etc) are completely separate from existing grid properties (--circle-grid-color) to prevent collision"
  - "No editor schema entries added for grid_main or intermediates -- that is Phase 4 editor work"

patterns-established:
  - "New entity CSS: separate custom properties in :host, then entity-class rules below main content styles"
  - "Schema: optional(any()) for new entities pending full editor schema in Phase 4"

requirements-completed: [MK8-01, MK8-02, MK8-03]

# Metrics
duration: 2min
completed: 2026-03-06
---

# Phase 3 Plan 02: MK8 Type Contracts and CSS Foundation Summary

**IntermediateDeviceType, grid_main config, EntityType expansion, superstruct validation, and separate CSS custom properties for MK8 gridMain and intermediate entity slots**

## Performance

- **Duration:** 2 min
- **Started:** 2026-03-06T21:20:51Z
- **Completed:** 2026-03-06T21:22:58Z
- **Tasks:** 2
- **Files modified:** 4

## Accomplishments
- Defined IntermediateDeviceType as IndividualDeviceType intersection with camelCase flow override fields (flowFromGridHouse, flowFromGridMain)
- Added grid_main to EntitiesConfig with full parity to existing grid field (consumption/production entity, power_outage, secondary_info, color_circle, color)
- Added intermediates array (IntermediateDeviceType[]) to EntitiesConfig
- Expanded EntityType union with gridMain, gridMainSecondary, intermediate0, intermediate0Secondary, intermediate1, intermediate1Secondary
- Added grid_main and intermediates to cardConfigStruct superstruct validation
- Added CSS custom properties for gridMain and intermediate-0/1 color slots with separate namespace (no grid property collision)
- Added CSS rules for .grid-main and .intermediate-0/.intermediate-1 circles, icons, paths, and secondary-info

## Task Commits

Each task was committed atomically:

1. **Task 1: Add IntermediateDeviceType, gridMain config types, and EntityType expansion** - `c882649` (feat)
2. **Task 2: Add schema validation and CSS custom properties for MK8 entities** - `608af60` (feat)

**Plan metadata:** (docs commit follows)

## Files Created/Modified
- `src/types.ts` - Added IntermediateDeviceType type and expanded EntityType union
- `src/energy-flow-card-plus-config.ts` - Added grid_main and intermediates fields to EntitiesConfig, imported IntermediateDeviceType
- `src/ui-editor/schema/_schema-all.ts` - Added grid_main and intermediates to cardConfigStruct entities object
- `src/style.ts` - Added CSS custom properties and rules for gridMain and intermediate-0/1 entities

## Decisions Made
- flowFromGridHouse and flowFromGridMain use camelCase (locked decision from CONTEXT.md); all other fields inherit snake_case from IndividualDeviceType
- gridMain CSS custom properties (--circle-grid-main-color, --icon-grid-main-color, --secondary-text-grid-main-color) are completely separate from existing grid CSS properties to prevent override collisions identified in RESEARCH.md
- Editor schema entries (entitiesSchema) for grid_main/intermediates deferred to Phase 4 -- only cardConfigStruct validation added here

## Deviations from Plan

None - plan executed exactly as written.

## Issues Encountered
- During stash verification, observed that computeFlowGeometry.ts already had 2-arg signature from Plan 03-01. The call site in energy-flow-card-plus.ts was also already updated. Both were pre-existing changes, not introduced by this plan.

## User Setup Required
None - no external service configuration required.

## Next Phase Readiness
- Type contracts fully established -- Plan 03-03 can implement rendering logic against these interfaces
- cardConfigStruct accepts grid_main and intermediates -- configs with MK8 entities will validate correctly
- CSS foundation ready for Plan 03-03 to wire up entity rendering

---
*Phase: 03-mk8-entity-rendering*
*Completed: 2026-03-06*
