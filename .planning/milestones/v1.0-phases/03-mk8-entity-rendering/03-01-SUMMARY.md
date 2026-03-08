---
phase: 03-mk8-entity-rendering
plan: 01
subsystem: energy-calculations
tags: [tdd, pure-functions, energy-flows, mk8, geometry]
dependency_graph:
  requires: []
  provides:
    - computeEnergyFlows (src/utils/computeEnergyFlows.ts)
    - expanded computeFlowGeometry with hasGridMain (src/utils/computeFlowGeometry.ts)
  affects:
    - src/energy-flow-card-plus.ts (call site updated for new signature)
tech_stack:
  added: []
  patterns:
    - Pure function extraction for testability
    - TDD red-green cycle per task
key_files:
  created:
    - src/utils/computeEnergyFlows.ts
    - __tests__/computeEnergyFlows.test.ts
  modified:
    - src/utils/computeFlowGeometry.ts
    - __tests__/computeFlowGeometry.test.ts
    - src/energy-flow-card-plus.ts
decisions:
  - "computeFlowGeometry signature changed from (hasIndividuals) to (hasGridMain, hasIndividuals); call site updated to (false, hasIndividuals) as backward compat bridge"
  - "intermediateOutput default calculation assigns all of the gridMain-gridHouse delta to flowFromGridMain with flowFromGridHouse=0; this matches the topology where energy flows in from the main meter side"
  - "EnergyOutputs uses null (not 0) to signal entity-not-configured, matching the existing card state pattern"
metrics:
  duration: 3 min
  completed_date: "2026-03-06"
  tasks_completed: 2
  tasks_total: 2
  files_created: 2
  files_modified: 3
---

# Phase 3 Plan 01: Utility Foundation for MK8 (computeFlowGeometry + computeEnergyFlows) Summary

Pure function extraction for the energy calculation chain and MK8 geometry expansion: `computeEnergyFlows` (16 tests) + expanded `computeFlowGeometry` (11 tests), giving Phase 3 a tested foundation before any rendering changes.

## Tasks Completed

| Task | Name | Commit | Files |
|------|------|--------|-------|
| 1 | TDD computeFlowGeometry expansion for hasGridMain | dfab460 | src/utils/computeFlowGeometry.ts, __tests__/computeFlowGeometry.test.ts, src/energy-flow-card-plus.ts |
| 2 | TDD extract energy calculation chain into computeEnergyFlows | a5bcd80 | src/utils/computeEnergyFlows.ts, __tests__/computeEnergyFlows.test.ts |

## What Was Built

### computeFlowGeometry expansion (Task 1)

Updated `computeFlowGeometry(hasGridMain: boolean, hasIndividuals: boolean)`:

- `(false, false)` → 3 cols, 360px — standard, no individuals
- `(false, true)` → 4 cols, 500px — standard with individuals
- `(true, false)` → 5 cols, 640px — MK8 without individuals
- `(true, true)` → 6 cols, 780px — full MK8

Formula unchanged: `numCols * 140 - 60`. Call site in `energy-flow-card-plus.ts` updated to `computeFlowGeometry(false, hasIndividuals)` as backward-compat bridge; `false` will be replaced with actual `hasGridMain` detection in Plan 03.

### computeEnergyFlows (Task 2)

New `src/utils/computeEnergyFlows.ts` exports:
- `EnergyInputs` — raw sensor values (gridConsumption, gridProduction, solarTotal, batteryIn/Out, individual1/2, optional MK8 fields)
- `IntermediateInput` — per-intermediate config with optional flow override sensors
- `EnergyOutputs` — computed flows (solarToHome/Grid/Battery, gridToBattery, batteryToGrid/ToHome, totalHomeConsumption, individual pass-through, optional intermediates array)
- `IntermediateOutput` — per-intermediate flowFromGridMain/flowFromGridHouse
- `computeEnergyFlows(inputs)` — pure function porting exact logic from lines 770-818

MK8 intermediate logic:
- When `flowFromGridHouse`/`flowFromGridMain` overrides are defined: use those sensor values directly
- When undefined: assign full `gridMain - gridHouse` delta to `flowFromGridMain`, `flowFromGridHouse = 0`

The function is NOT yet wired into `energy-flow-card-plus.ts` — that integration is Plan 03.

## Verification

```
Test Suites: 4 passed, 4 total
Tests:       44 passed, 44 total
```

All 44 tests across all suites pass. No regressions in existing tests.

## Deviations from Plan

None — plan executed exactly as written. TDD red-green cycle followed for both tasks.

## Self-Check: PASSED

All created files found on disk. Both task commits verified in git log.
