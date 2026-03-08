---
phase: 04-visual-editor-and-localization
plan: 02
subsystem: ui
tags: [ha-form, editor, schema, memoize-one, expandable, mk8]

# Dependency graph
requires:
  - phase: 03-mk8-entity-rendering
    provides: MK8 entity types and grid_main/intermediate config shape
  - phase: 04-visual-editor-and-localization plan 01
    provides: Config migration from intermediates[] to flat fields, localization keys
provides:
  - Intermediate editor schema with full individual parity plus Flow Overrides expandable
  - Conditional MK8 entity sections in editor (Grid House/Main, Intermediate 1/2)
  - Enable Grid Main toggle for progressive disclosure
  - IntermediateDeviceType refactored with flow_overrides sub-object
affects: [04-visual-editor-and-localization]

# Tech tracking
tech-stack:
  added: []
  patterns: [conditional memoized schema with boolean primitive, ha-form expandable nesting for sub-objects, UI-only toggle field pattern with delete-before-persist]

key-files:
  created:
    - src/ui-editor/schema/intermediate.ts
  modified:
    - src/types.ts
    - src/energy-flow-card-plus.ts
    - src/ui-editor/schema/_schema-all.ts
    - src/ui-editor/ui-editor.ts

key-decisions:
  - "flow_overrides sub-object in IntermediateDeviceType enables ha-form expandable nesting for Flow Overrides section"
  - "memoize-one accepts boolean primitive (hasMk8) for correct cache invalidation per RESEARCH.md Pitfall 1"
  - "tap_action excluded from intermediate schema matching individual pattern (YAML-only)"
  - "_enable_grid_main uses underscore-prefix convention for UI-only fields deleted before config persistence"

patterns-established:
  - "Conditional schema pattern: memoizeOne((localize, flag) => { ... }) for feature-gated editor sections"
  - "UI-only toggle pattern: field with _ prefix, intercepted in _valueChanged, deleted before fireEvent"

requirements-completed: [EDIT-01, EDIT-02, EDIT-03, EDIT-04, EDIT-06]

# Metrics
duration: 5min
completed: 2026-03-08
---

# Phase 4 Plan 2: MK8 Editor Schema Summary

**Conditional MK8 editor sections with intermediate schema, flow_overrides expandable nesting, and Enable Grid Main toggle**

## Performance

- **Duration:** 5 min
- **Started:** 2026-03-08T09:24:57Z
- **Completed:** 2026-03-08T09:29:48Z
- **Tasks:** 2
- **Files modified:** 5 (4 modified, 1 created)

## Accomplishments
- IntermediateDeviceType refactored with flow_overrides sub-object for ha-form expandable compatibility
- Created intermediate.ts schema with full individual parity plus nested "Flow Overrides" expandable section
- entitiesSchema conditionally renders MK8 sections (Grid House/Main, Intermediate 1/2) based on grid_main presence
- Enable Grid Main toggle provides progressive disclosure -- creates/removes grid_main config entry

## Task Commits

Each task was committed atomically:

1. **Task 1: Refactor IntermediateDeviceType, create intermediate schema, and update entitiesSchema** - `15a33b2` (feat)
2. **Task 2: Wire editor component to pass hasMk8 and handle Enable Grid Main toggle** - `fa2e953` (feat)

## Files Created/Modified
- `src/types.ts` - IntermediateDeviceType now uses flow_overrides sub-object instead of flat fields
- `src/energy-flow-card-plus.ts` - Updated nested access paths, added flat-to-nested migration
- `src/ui-editor/schema/intermediate.ts` - New intermediate editor schema with Flow Overrides expandable
- `src/ui-editor/schema/_schema-all.ts` - Conditional MK8 entity sections with hasMk8 boolean parameter
- `src/ui-editor/ui-editor.ts` - hasMk8 detection and Enable Grid Main toggle handler

## Decisions Made
- Used flow_overrides sub-object (not flat fields) to enable ha-form expandable nesting per CONTEXT.md locked decision
- memoize-one receives boolean primitive for hasMk8 to ensure correct cache invalidation
- tap_action excluded from intermediate schema matching individual pattern (YAML-only configuration)
- UI-only _enable_grid_main toggle field uses underscore prefix, deleted from config before persistence
- Grid House reuses `name: 'grid'` (same config path as existing grid) -- just relabeled in MK8 mode

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 3 - Blocking] Added missing localization keys from unexecuted Plan 04-01**
- **Found during:** Task 1 (schema creation requires localization keys)
- **Issue:** Plan 04-01 (dependency) had not been executed, so localization keys for editor.grid_house, editor.grid_main, editor.intermediate, editor.flow_overrides, editor.flow_from_grid_house, editor.flow_from_grid_main, editor.enable_grid_main were missing
- **Fix:** Verified keys were already present in all 15 language files (added by prior partial execution)
- **Files modified:** None (keys already existed)
- **Verification:** i18n test passes with all 15 files

---

**Total deviations:** 1 investigated (0 actual changes needed -- prerequisite work already applied)
**Impact on plan:** No scope creep. Localization keys were already in place from prior work.

## Issues Encountered
None

## User Setup Required
None - no external service configuration required.

## Next Phase Readiness
- Editor now supports full MK8 configuration through UI
- Ready for Plan 03 (tap_action documentation or remaining editor polish)
- All build and tests pass cleanly

---
*Phase: 04-visual-editor-and-localization*
*Completed: 2026-03-08*
