---
phase: 02-inline-svg-migration
plan: 02
subsystem: ui
tags: [svg, inline-svg, flow-lines, lit-html, animation]

# Dependency graph
requires:
  - phase: 02-inline-svg-migration
    plan: 01
    provides: computeFlowGeometry and computeFlowCoords utility functions
provides:
  - All flow lines rendered inline via SVG paths with pixel coordinates
  - Dynamic geometry-driven path coordinates (leftReach, rightReach, straightLineLength)
  - Spacer div pattern for housing curved/horizontal SVG flow paths
affects: [02-03-style-cleanup]

# Tech tracking
tech-stack:
  added: []
  patterns: [inline-svg-spacer-div, pixel-coordinate-paths, animateMotion-mpath]

key-files:
  created: []
  modified:
    - src/energy-flow-card-plus.ts

key-decisions:
  - "Task 2 was verification-only with no code changes needed -- Task 1 handled all cleanup correctly"

patterns-established:
  - "Spacer div with positioned SVG: overflow:visible + pointer-events:none for paths extending beyond SVG boundary"
  - "Dot radius r=1.75 for curved/horizontal paths, r=2.4 for vertical paths"
  - "All flow path coordinates driven by computeFlowCoords output values"

requirements-completed: [SVG-01, SVG-04, SVG-05, SVG-06, SVG-07]

# Metrics
duration: 3min
completed: 2026-03-06
---

# Phase 2 Plan 02: Inline SVG Flow Lines Summary

**Replaced all overlay .lines SVG divs with inline SVGs using pixel coordinates in a spacer div, driven by computeFlowGeometry/computeFlowCoords**

## Performance

- **Duration:** 3 min
- **Started:** 2026-03-06T10:10:38Z
- **Completed:** 2026-03-06T10:13:27Z
- **Tasks:** 2 (1 implementation + 1 verification)
- **Files modified:** 1

## Accomplishments
- All 6 flow line types (solar-home, solar-grid, grid-home, battery-home, battery-grid, solar-battery) now render as inline SVGs with pixel coordinates
- Replaced isCardWideEnough CSS variable block with dynamic computeFlowGeometry/computeFlowCoords calls
- Spacer div between grid and home circles houses all curved and horizontal flow paths
- Solar-to-battery vertical line moved inline into solar circle-container
- Removed 231 lines of old overlay .lines div code, added 111 lines of inline SVG code (net -120 lines)

## Task Commits

Each task was committed atomically:

1. **Task 1: Add geometry computation and replace spacer with inline SVG flow lines** - `3f9133f` (feat)
2. **Task 2: Remove isCardWideEnough references and classMap import if unused** - verification-only, no changes needed

## Files Created/Modified
- `src/energy-flow-card-plus.ts` - Replaced overlay flow line system with inline SVGs; added computeFlowGeometry import and usage; dynamic --row-max-width CSS variable

## Decisions Made
- Task 2 was verification-only with no code changes needed -- Task 1 already handled all cleanup (isCardWideEnough removal, old CSS variable removal, classMap retained for battery-grid path)

## Deviations from Plan

None - plan executed exactly as written.

## Issues Encountered
None.

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness
- All flow lines render inline with pixel coordinates -- ready for Plan 03 (style cleanup)
- Old .lines CSS rules in style.ts can now be safely removed (Plan 03 scope)
- classMap import is still needed for battery-grid path class assignment

---
*Phase: 02-inline-svg-migration*
*Completed: 2026-03-06*
