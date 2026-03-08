---
phase: 02-inline-svg-migration
plan: 03
subsystem: ui
tags: [css, style-cleanup, flex-shrink, svg-animation, lit-html]

# Dependency graph
requires:
  - phase: 02-inline-svg-migration
    plan: 02
    provides: Inline SVG flow lines in spacer div replacing overlay .lines system
provides:
  - Clean CSS without overlay system remnants
  - flex-shrink: 0 on circle-container and spacer elements
  - Dynamic --row-max-width CSS variable
  - Working animated dots on all flow lines
affects: [03-mk8-entities]

# Tech tracking
tech-stack:
  added: []
  patterns: [separate-svg-per-flow-line, html-path-svg-circle-pattern]

key-files:
  created:
    - __tests__/style-cleanup.test.ts
  modified:
    - src/style.ts
    - src/energy-flow-card-plus.ts
    - src/energy/subscribe-mixin.ts

key-decisions:
  - "Split spacer SVG into separate <svg> elements per flow line to fix mpath href ID resolution in Lit templates"
  - "Path elements must be in html`` context (not svg``) when inside html`` <svg> for mpath href to resolve correctly"

patterns-established:
  - "Each flow line gets its own html`<svg>` wrapper with <path> in HTML context and animated <circle> in svg`` context"
  - "flex-shrink: 0 on circle-container and spacer prevents layout compression"

requirements-completed: [SVG-08, SVG-09, SVG-10]

# Metrics
duration: 5min
completed: 2026-03-06
---

# Phase 2 Plan 03: Style Cleanup and Visual Verification Summary

**Removed all .lines overlay CSS, added flex-shrink and dynamic max-width, fixed animated dot rendering by splitting into per-flow-line SVG elements**

## Performance

- **Duration:** 5 min
- **Started:** 2026-03-06T10:13:27Z
- **Completed:** 2026-03-06T10:26:03Z
- **Tasks:** 2 (1 TDD implementation + 1 visual verification)
- **Files modified:** 4

## Accomplishments
- Removed all .lines CSS selectors and --lines-svg CSS variables from style.ts
- Added flex-shrink: 0 to .circle-container and .spacer to prevent layout compression
- Changed .card-content and .row to use var(--row-max-width, 470px) for dynamic sizing
- Fixed animated dots not rendering on 5 of 6 flow lines by splitting shared SVG into separate elements
- Fixed MWh threshold calculation (division not multiplication) and centered SVG curve coordinates
- Visual backward compatibility confirmed by user across all flow line types

## Task Commits

Each task was committed atomically:

1. **Task 1: Remove .lines CSS and add inline SVG layout styles** (TDD)
   - `f475759` (test: RED - add failing tests for .lines CSS cleanup)
   - `23e6c71` (feat: GREEN - remove .lines CSS and add inline SVG layout styles)
   - `358d6a6` (fix: enable circle background-color, overflow:visible, modern href on mpath)
   - `9cf0b06` (fix: MWh threshold calc, center SVG curve coordinates, lit/decorators.js import)
   - `88d1498` (fix: split shared SVG into separate per-flow-line SVGs for dot animation)
2. **Task 2: Visual backward compatibility verification** - human-approved, no code commit

## Files Created/Modified
- `__tests__/style-cleanup.test.ts` - Tests verifying no .lines CSS remains, flex-shrink and --row-max-width present
- `src/style.ts` - Removed .lines overlay CSS rules and --lines-svg variables; added flex-shrink: 0; dynamic --row-max-width
- `src/energy-flow-card-plus.ts` - Split single spacer SVG into separate SVG elements per flow line; fixed MWh threshold; centered curve coordinates
- `src/energy/subscribe-mixin.ts` - Fixed lit/decorators import to use .js extension

## Decisions Made
- Split spacer SVG into separate `<svg>` elements per flow line -- Lit's `svg` template fragments inside a shared `<svg>` in `html` context caused mpath href ID resolution to fail
- Path elements use HTML context (directly in `html` template), animated circles use `svg` template -- matches working pattern from solar-to-battery line

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 1 - Bug] Animated dots not rendering on spacer flow lines**
- **Found during:** Task 2 (visual verification)
- **Issue:** Only solar-to-battery dot animated; all 5 spacer flow lines had static dots
- **Fix:** Split single shared `<svg>` into separate per-flow-line `<svg>` elements, each with path in html`` and circle in svg`` context
- **Files modified:** src/energy-flow-card-plus.ts
- **Verification:** User confirmed all 6 flow lines animate correctly
- **Committed in:** `88d1498`

**2. [Rule 1 - Bug] MWh threshold calculation incorrect**
- **Found during:** Task 1 (code review during style cleanup)
- **Issue:** Used multiplication (* 1000) instead of division (/ 1000) for MWh threshold check
- **Fix:** Changed `valueInNumber * 1000` to `valueInNumber / 1000`
- **Files modified:** src/energy-flow-card-plus.ts
- **Committed in:** `9cf0b06`

**3. [Rule 3 - Blocking] lit/decorators import missing .js extension**
- **Found during:** Task 1
- **Issue:** Import `lit/decorators` missing .js extension needed for ESM resolution
- **Fix:** Changed to `lit/decorators.js`
- **Files modified:** src/energy/subscribe-mixin.ts
- **Committed in:** `9cf0b06`

---

**Total deviations:** 3 auto-fixed (2 bugs, 1 blocking)
**Impact on plan:** All fixes necessary for correctness. The animated dot fix was the most significant -- discovered during visual verification gate.

## Issues Encountered
None beyond the deviations documented above.

## User Setup Required
None - no external service configuration required.

## Next Phase Readiness
- Phase 02 (Inline SVG Migration) is fully complete
- All flow lines render inline with pixel coordinates and working animated dots
- CSS is clean with no overlay system remnants
- Ready for Phase 03 (MK8 entity support)

---
*Phase: 02-inline-svg-migration*
*Completed: 2026-03-06*
