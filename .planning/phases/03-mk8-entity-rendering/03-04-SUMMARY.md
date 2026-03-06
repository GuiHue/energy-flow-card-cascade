---
phase: 03-mk8-entity-rendering
plan: 04
subsystem: ui
tags: [mk8, svg, flow-lines, lit-html, animated-dots, typescript]

requires:
  - phase: 03-03
    provides: Col2 spacer placeholder div, gridMain.has flag, intermediateObjs array, newDur MK8 entries
provides:
  - "gridMain-to-gridHouse horizontal flow line with animated dot in Col2 spacer"
  - "gridHouse-to-intermediate[1] curved flow line (top slot, curves right)"
  - "gridMain-to-intermediate[1] curved flow line (top slot, curves left)"
  - "gridHouse-to-intermediate[0] curved flow line (bottom slot, curves right)"
  - "gridMain-to-intermediate[0] curved flow line (bottom slot, curves left)"
  - "All 5 flow line SVGs gated on gridMain.has with showLine checks and animated dots"
affects:
  - Phase 04 visual verification

tech-stack:
  added: []
  patterns:
    - "Each flow line gets its own <svg> element in the Col2 spacer div (same pattern as Col4 spacer)"
    - "Path elements in html`` context, animated circle elements in svg`` context (Phase 2 critical lesson)"
    - "Reversed dot direction via keyPoints=1;0 keyTimes=0;1 for curves drawn from intermediate outward"
    - "Arc geometry A40,40 0 0,0/1 reused exactly from solar/battery curves for intermediate curves"

key-files:
  created: []
  modified:
    - src/energy-flow-card-plus.ts

key-decisions:
  - "Reused exact arc path coordinates from existing solar/battery curves -- intermediate slots sit at same row positions relative to Col2 spacer as solar/battery relative to Col4 spacer"
  - "keyPoints=1;0 reversal for curves: path drawn from intermediate toward grid circles, so reversing dot direction makes it flow away from grid toward intermediate"
  - "Both intermediate curves (house-side and main-side) share same showLine condition -- if intermediate has power, both flow paths are shown"

patterns-established:
  - "Col2 spacer SVG pattern: identical structure to Col4 spacer, just different path geometries and class names"

requirements-completed: [MK8-05, MK8-06, MK8-07]

duration: 5min
completed: "2026-03-06"
---

# Phase 3 Plan 04: MK8 Flow Lines (Col2 Spacer) Summary

**5 inline SVG flow lines added to Col2 spacer: horizontal gridMain-to-gridHouse line plus 4 intermediate curves (2 slots x 2 sides) with animated dots using reversed-direction mpath animation**

## Performance

- **Duration:** 5 min
- **Started:** 2026-03-06T21:38:03Z
- **Completed:** 2026-03-06T21:43:00Z
- **Tasks:** 2
- **Files modified:** 1

## Accomplishments
- Horizontal gridMain-to-gridHouse flow line with animated dot in Col2 spacer (class `grid-main`)
- Four curved intermediate flow lines: top-right (house-to-intermediate1), top-left (main-to-intermediate1), bottom-right (house-to-intermediate0), bottom-left (main-to-intermediate0)
- All flow lines gated on `gridMain.has` with `showLine()` guards, ensuring no rendering in non-MK8 layouts
- Animated dots traverse correct paths using `mpath href` -- `keyPoints="1;0"` reverses dot direction on curves so flow visually travels away from grid meters toward intermediates

## Task Commits

Each task was committed atomically:

1. **Task 1: Add gridMain-to-gridHouse horizontal flow line** - `eaedf40` (feat)
2. **Task 2: Add intermediate curved flow lines** - `e4cff02` (feat)

## Files Created/Modified
- `src/energy-flow-card-plus.ts` - Replaced Plan 04 placeholder comment in Col2 spacer with 5 SVG flow line elements

## Decisions Made
- Reused exact arc path coordinates from existing solar/battery curves -- same A40,40 arc geometry and same coordinate values work because intermediate circles occupy the same top/bottom row positions relative to Col2 spacer as solar/battery relative to Col4 spacer
- Applied `keyPoints="1;0" keyTimes="0;1"` to reverse dot direction on all 4 curved lines since paths are drawn outward from intermediate toward grid, but flow direction is from grid toward intermediate

## Deviations from Plan

None - plan executed exactly as written.

## Issues Encountered
None.

## User Setup Required
None - no external service configuration required.

## Next Phase Readiness
- All MK8 flow lines complete. Visual rendering of gridMain, gridHouse, intermediate circles, and all connecting flow lines is fully implemented
- Phase 4 (editor and localization) can now proceed -- all renderable entities are in place
- Pre-existing blocker: energy calculation chain still has no unit tests for backward compat regressions (already tracked in STATE.md)

## Self-Check: PASSED

```
src/energy-flow-card-plus.ts: FOUND
eaedf40: feat(03-04): add gridMain-to-gridHouse horizontal flow line in Col2 spacer - FOUND
e4cff02: feat(03-04): add intermediate curved flow lines in Col2 spacer - FOUND
```

---
*Phase: 03-mk8-entity-rendering*
*Completed: 2026-03-06*
