---
phase: 02-inline-svg-migration
plan: 01
subsystem: ui
tags: [svg, geometry, layout, typescript, tdd]

# Dependency graph
requires:
  - phase: 01-prep-and-type-cleanup
    provides: Clean types and scoped SVG IDs
provides:
  - FlowGeometry interface for column layout computation
  - computeFlowGeometry function (hasIndividuals -> numCols, rowMaxWidth)
  - computeFlowCoords function (actualRowWidth, numCols -> pixel coordinates)
affects: [02-02-inline-svg-paths, 02-03-style-cleanup]

# Tech tracking
tech-stack:
  added: []
  patterns: [pure-function-geometry, tdd-red-green]

key-files:
  created:
    - src/utils/computeFlowGeometry.ts
    - __tests__/computeFlowGeometry.test.ts
  modified: []

key-decisions:
  - "Corrected plan's example arithmetic: 3-col gap is 60px not 30px per the authoritative formula"
  - "Did not add to barrel export (src/utils/index.ts) per plan instruction -- direct imports preferred"

patterns-established:
  - "Pure geometry functions: stateless, no DOM dependency, easily testable"
  - "TDD for utility functions: test file mirrors source path under __tests__/"

requirements-completed: [SVG-02, SVG-03]

# Metrics
duration: 2min
completed: 2026-03-06
---

# Phase 2 Plan 01: computeFlowGeometry Summary

**Pure geometry utility with TDD computing column layout and dynamic SVG coordinates for inline flow lines**

## Performance

- **Duration:** 2 min
- **Started:** 2026-03-06T10:06:18Z
- **Completed:** 2026-03-06T10:08:15Z
- **Tasks:** 2 (RED + GREEN; no REFACTOR needed)
- **Files modified:** 2

## Accomplishments
- FlowGeometry interface and computeFlowGeometry function for 3-col (no individuals) and 4-col (with individuals) layouts
- computeFlowCoords function computing gapBetweenCircles, leftReach, rightReach, straightLineLength from row width and column count
- 7 unit tests covering both functions including edge cases (width=0, single column)
- All 20 project tests pass, TypeScript compiles cleanly

## Task Commits

Each task was committed atomically:

1. **RED: Failing tests** - `fcf5963` (test)
2. **GREEN: Implementation** - `8f04cb4` (feat)

_TDD plan: RED and GREEN phases committed separately. No REFACTOR needed -- implementation was clean._

## Files Created/Modified
- `src/utils/computeFlowGeometry.ts` - FlowGeometry interface, computeFlowGeometry, computeFlowCoords exports
- `__tests__/computeFlowGeometry.test.ts` - 7 unit tests for geometry computation

## Decisions Made
- Corrected the plan's example arithmetic for 3-column layout: gap is 60px (not 30px as stated in behavior section). The implementation formula `(actualRowWidth - numCols * 80) / (numCols - 1)` is authoritative and matches the plan's implementation section.
- Did not add exports to `src/utils/index.ts` barrel per plan instruction -- main card will import directly from the new file.

## Deviations from Plan

None - plan executed exactly as written (arithmetic typo in behavior section was cosmetic; implementation formula was followed).

## Issues Encountered
- `pnpm test` with `--testPathPattern` initially failed to find the new test file, but `npx jest` worked. Used `npx jest` directly for test runs.

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness
- computeFlowGeometry and computeFlowCoords are ready for use in Plan 02 (inline SVG path migration)
- The geometry values (leftReach, rightReach, straightLineLength) will be consumed by SVG path `d` attributes in the main card template

---
*Phase: 02-inline-svg-migration*
*Completed: 2026-03-06*
