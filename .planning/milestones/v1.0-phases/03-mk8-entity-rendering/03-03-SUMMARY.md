---
phase: 03-mk8-entity-rendering
plan: 03
subsystem: ui
tags: [mk8, rendering, energy-flows, state-objects, lit-html, typescript]
dependency_graph:
  requires:
    - "03-01: computeEnergyFlows pure function"
    - "03-02: MK8 type contracts and CSS foundation"
  provides:
    - "gridMain state object constructed and rendered in card middle row col1"
    - "gridHouse (existing grid) identity updated with mdi:home-lightning-bolt default"
    - "intermediateObjs array (0-2) built, rendered in top (index 1) and bottom (index 0) slots"
    - "computeEnergyFlows wired in, replacing inline energy calculation chain"
    - "MK8 column layout active when gridMain.has is true (5-6 cols)"
  affects:
    - "03-04: MK8 flow lines (will use gridMain.has and intermediateObjs states)"
tech_stack:
  added: []
  patterns:
    - "computeEnergyFlows pure function wired into render() replacing inline calculation chain"
    - "intermediateObjs secondary secondary fields include displayZero/decimals/displayZeroTolerance for Individual type compatibility"
    - "Ternary chains for non-MK8/MK8 rendering in top row with gridMain.has guard"
key_files:
  created: []
  modified:
    - src/energy-flow-card-plus.ts
decisions:
  - "Grid icon update happens in two places: initial construction (gridMain.has guard) and post-power-outage check (passes gridMain.has as boolean to computeFieldIcon default)"
  - "intermediateObjs secondary object includes displayZero/decimals/displayZeroTolerance to satisfy Individual type cast used by individualSecondarySpan helper"
  - "batteryToGrid/batteryToHome from energyOutputs use ?? 0 to convert null to number (battery.state.toGrid/toHome typed as number, not number|null)"
  - "newDur typed as Record<string,number> instead of object literal to allow MK8 dynamic intermediate entries"
  - "Intermediate display state uses getEntityStateWatthours(i.entity) directly per measurement drift decision (display as-is, no forced-balancing)"
metrics:
  duration: 9 min
  completed_date: "2026-03-06"
  tasks_completed: 3
  tasks_total: 3
  files_created: 0
  files_modified: 1
---

# Phase 3 Plan 03: MK8 Core Rendering (gridMain, intermediates, energy calc wiring) Summary

Wire gridMain entity, gridHouse icon identity, intermediate state objects, MK8 column layout, computeEnergyFlows integration, and intermediate circle HTML rendering into the main card component -- connecting Plan 01 pure functions and Plan 02 type contracts into visible, interactive MK8 circles.

## Tasks Completed

| Task | Name | Commit | Files |
|------|------|--------|-------|
| 1 | Add gridMain and intermediate state objects, entity reads, and CSS properties | 7401fdc | src/energy-flow-card-plus.ts |
| 2 | Wire computeEnergyFlows to replace inline calculation chain | 4c71536 | src/energy-flow-card-plus.ts |
| 3 | Render gridMain circle, intermediate circles, and MK8 column layout | 0cec2da | src/energy-flow-card-plus.ts |

## What Was Built

### Task 1: State objects, entity reads, CSS properties

Added `computeEnergyFlows` import. Constructed `gridMain` state object following the exact `grid` pattern with all same fields (`entity`, `has`, `hasReturnToGrid`, `state`, `powerOutage`, `icon`, `name`, `mainEntity`, `color`, `secondary`). Key differences:
- Default icon: `mdi:transmission-tower`
- Default name: `'Grid Main'`
- CSS properties: `--circle-grid-main-color`, `--icon-grid-main-color`, `--secondary-text-grid-main-color` (separate namespace per Plan 02 decision)

Grid icon update: When `gridMain.has`, the existing grid acts as gridHouse so its default icon changes to `mdi:home-lightning-bolt` (applied in both initial construction and post-power-outage icon update).

`intermediateObjs` array (0-2 items) built following `getIndividualObject` pattern, with:
- Default icons: `mdi:heat-pump` (index 0), `mdi:ev-station` (index 1)
- `flowFromGridHouse`, `flowFromGridMain` fields for per-flow override sensors
- Secondary object includes `displayZero/decimals/displayZeroTolerance` for type compatibility

Updated `computeFlowGeometry(gridMain.has, hasIndividuals)` replacing the `false` bridge from Plan 01.

All MK8 logic (gridMain state reads, CSS properties, intermediate secondary reads) gated on `gridMain.has`.

### Task 2: computeEnergyFlows wiring

Replaced the inline energy calculation block (solar.toHome, battery.toGrid, etc.) with:
```typescript
const energyOutputs = computeEnergyFlows({ hasSolar, hasBattery, gridConsumption, ... });
```

Applied outputs back to state objects:
- `solar.state.toHome/toGrid/toBattery`
- `grid.state.toBattery` and `grid.state.toHome`
- `battery.state.toGrid` and `battery.state.toHome` (with `?? 0` for null handling)

`totalHomeConsumption` now comes from `energyOutputs.totalHomeConsumption` instead of the inline formula.

Added MK8 `newDur` entries for intermediate and gridMain flow animation durations (used by Plan 04 flow lines). Changed `newDur` type to `Record<string, number>` to support dynamic intermediate entries.

### Task 3: HTML rendering

**Top row:**
- Show condition extended: `|| (gridMain.has && intermediateObjs[1]?.has)`
- When `gridMain.has`: nonFossil renders in col1 (above gridMain), intermediate-1 in col2, spacer in col3
- When `!gridMain.has`: original nonFossil/spacer rendering preserved byte-identical

**Middle row:**
- When `gridMain.has`: gridMain circle (col1) + MK8 spacer (col2) before existing grid circle
- gridMain circle follows exact same template as grid (consumption/production arrows, power_outage label, secondary info)
- MK8 spacer has placeholder comment for Plan 04 flow lines

**Bottom row:**
- Show condition extended: `|| (gridMain.has && intermediateObjs[0]?.has)`
- When `gridMain.has`: intermediate-0 (or spacer) + extra spacer before battery
- When `!gridMain.has`: original spacer remains

## Verification

```
Test Suites: 4 passed, 4 total
Tests:       44 passed, 44 total
TypeScript: 0 errors
```

All 44 tests pass. No regressions. TypeScript compiles with no errors.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 1 - Bug] batteryToGrid/batteryToHome null coalescing**
- **Found during:** Task 2
- **Issue:** `energyOutputs.batteryToGrid` and `batteryToHome` are `number | null` but `battery.state.toGrid/toHome` are typed as `number`
- **Fix:** Added `?? 0` null coalescing
- **Files modified:** src/energy-flow-card-plus.ts
- **Commit:** 4c71536

**2. [Rule 1 - Bug] Missing ternary else branch in top row nonFossil ternary**
- **Found during:** Task 3
- **Issue:** The three-way ternary `!has && cond ? spacer : !has ? nonFossil : ???` was missing the final `: ''` for the gridMain.has=true case
- **Fix:** Added `: ''` as the else branch
- **Files modified:** src/energy-flow-card-plus.ts
- **Commit:** 0cec2da

**3. [Rule 2 - Missing functionality] intermediate secondary missing fields for type cast**
- **Found during:** Task 3
- **Issue:** `intermediateObjs[N] as Individual` cast failed because intermediate secondary object lacked `displayZero`, `decimals`, `displayZeroTolerance` fields that `Individual` type requires
- **Fix:** Added the three missing fields to the secondary object in intermediateObjs map
- **Files modified:** src/energy-flow-card-plus.ts
- **Commit:** 0cec2da

## Self-Check: PASSED

```
src/energy-flow-card-plus.ts: FOUND
```

All task commits verified:
- 7401fdc: feat(03-03): add gridMain and intermediate state objects...
- 4c71536: feat(03-03): wire computeEnergyFlows to replace inline calculation chain...
- 0cec2da: feat(03-03): render gridMain circle, intermediate circles...
