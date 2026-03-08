---
phase: 04-visual-editor-and-localization
plan: 01
subsystem: config, i18n
tags: [config-migration, localization, superstruct, i18n]

# Dependency graph
requires:
  - phase: 03-mk8-entity-rendering
    provides: intermediates array config and MK8 intermediate rendering
provides:
  - intermediate1/intermediate2 flat config fields with migration from intermediates[]
  - 7 new editor localization keys in all 15 language files
  - Full 15-language i18n test coverage including sv.json
affects: [04-02-PLAN, editor-schema, ui-editor]

# Tech tracking
tech-stack:
  added: []
  patterns: [config-migration-in-setConfig, flat-field-entities]

key-files:
  created: []
  modified:
    - src/energy-flow-card-plus-config.ts
    - src/energy-flow-card-plus.ts
    - src/ui-editor/schema/_schema-all.ts
    - src/ui-editor/ui-editor.ts
    - src/localize/languages/*.json (all 15)
    - __tests__/i18n.test.ts

key-decisions:
  - "Config migration mutates incoming config in-place before validation, matching existing setConfig pattern"
  - "intermediates[] deprecated field kept in EntitiesConfig and schema for backward compat"

patterns-established:
  - "Flat entity fields pattern: intermediate1/intermediate2 matching individual1/individual2"
  - "Migration in both card and editor setConfig ensures old configs work everywhere"

requirements-completed: [L10N-01, EDIT-05]

# Metrics
duration: 2min
completed: 2026-03-08
---

# Phase 4 Plan 1: Config Migration and Localization Summary

**Migrated intermediates[] array to flat intermediate1/intermediate2 fields with dual setConfig migration, added 7 editor keys to all 15 language files**

## Performance

- **Duration:** 2 min
- **Started:** 2026-03-08T09:24:46Z
- **Completed:** 2026-03-08T09:27:17Z
- **Tasks:** 2
- **Files modified:** 20

## Accomplishments
- Config type updated with intermediate1/intermediate2 flat fields matching individual1/individual2 pattern
- Migration logic in both card and editor setConfig converts old intermediates[] array to flat fields
- Card render code updated to read from flat fields instead of intermediates array
- 7 new editor localization keys added to all 15 language files
- i18n test expanded to cover all 15 languages including sv.json

## Task Commits

Each task was committed atomically:

1. **Task 1: Config migration from intermediates array to flat fields** - `e419be2` (feat)
2. **Task 2: Add localization keys to all 15 language files and fix i18n test** - `4305174` (feat)

## Files Created/Modified
- `src/energy-flow-card-plus-config.ts` - Added intermediate1/intermediate2 fields to EntitiesConfig
- `src/energy-flow-card-plus.ts` - Migration logic in setConfig, updated intermediateObjs and animation duration code
- `src/ui-editor/schema/_schema-all.ts` - Added intermediate1/intermediate2 to cardConfigStruct
- `src/ui-editor/ui-editor.ts` - Migration logic in editor setConfig
- `src/localize/languages/*.json` (all 15) - Added 7 new editor keys
- `__tests__/i18n.test.ts` - Added sv.json import and test case

## Decisions Made
- Config migration mutates incoming config in-place before validation, matching existing setConfig pattern
- intermediates[] deprecated field kept in EntitiesConfig and schema for backward compat

## Deviations from Plan

None - plan executed exactly as written.

## Issues Encountered
None

## User Setup Required
None - no external service configuration required.

## Next Phase Readiness
- Flat intermediate1/intermediate2 fields ready for editor schema/UX in Plan 02
- All localization keys in place for editor section titles
- Build passes cleanly, all i18n tests pass

## Self-Check: PASSED

All files exist, all commits verified, all key content present.

---
*Phase: 04-visual-editor-and-localization*
*Completed: 2026-03-08*
