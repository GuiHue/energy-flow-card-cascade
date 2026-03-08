---
gsd_state_version: 1.0
milestone: v1.0
milestone_name: milestone
status: verifying
stopped_at: Completed 04-02-PLAN.md
last_updated: "2026-03-08T09:31:39.296Z"
last_activity: 2026-03-08 — Completed plan 04-02 MK8 editor schema and toggle wiring
progress:
  total_phases: 4
  completed_phases: 4
  total_plans: 12
  completed_plans: 12
  percent: 100
---

# Project State

## Project Reference

See: .planning/PROJECT.md (updated 2026-03-05)

**Core value:** Users with MK8 metering setups can visualize their energy flows accurately, with intermediate consumers shown between the two grid meters and proper flow lines connecting all nodes.
**Current focus:** Phase 2 complete. Ready for Phase 3: MK8 entity support

## Current Position

Phase: 4 of 4 (Visual Editor and Localization)
Plan: 2 of 2 in current phase (MK8 editor schema complete)
Status: Phase 04 complete (all 2 plans done), ready for final verification
Last activity: 2026-03-08 — Completed plan 04-02 MK8 editor schema and toggle wiring

Progress: [██████████] 100%

## Performance Metrics

**Velocity:**
- Total plans completed: 5
- Average duration: 3.2 min
- Total execution time: 0.27 hours

**By Phase:**

| Phase | Plans | Total | Avg/Plan |
|-------|-------|-------|----------|
| 01-prep-and-type-cleanup | 2/2 | 4 min | 2 min |
| 02-inline-svg-migration | 3/3 | 10 min | 3.3 min |

**Recent Trend:**
- Last 5 plans: -
- Trend: -

*Updated after each plan completion*
| Phase 03-mk8-entity-rendering P03 | 9 | 3 tasks | 1 files |
| Phase 03-mk8-entity-rendering P02 | 2 | 2 tasks | 4 files |
| Phase 03-mk8-entity-rendering P01 | 3 | 2 tasks | 5 files |
| Phase 03-mk8-entity-rendering P04 | 1 | 2 tasks | 1 files |
| Phase 04 P01 | 2 | 2 tasks | 20 files |
| Phase 04 P02 | 5 | 2 tasks | 5 files |

## Accumulated Context

### Decisions

Decisions are logged in PROJECT.md Key Decisions table.
Recent decisions affecting current work:

- [Roadmap]: SVG migration must complete and be verified against existing configs before any MK8 entity work begins
- [Roadmap]: Editor and localization combined into one phase since L10N keys are for editor pages
- [01-01]: Removed LovelaceCardConfig import from types.ts since only the duplicate interface used it
- [01-01]: Config migration mutates incoming config in-place before validation, matching existing setConfig pattern
- [01-02]: Used Math.random UID for SVG ID scoping -- lightweight, no crypto dependency needed
- [01-02]: Only scoped 9 SVG path IDs referenced by mpath xlink:href; other IDs rely on Shadow DOM
- [02-01]: Corrected plan's example arithmetic: 3-col gap is 60px not 30px per the authoritative formula
- [02-01]: Did not add to barrel export (src/utils/index.ts) per plan instruction -- direct imports preferred
- [02-02]: Task 2 was verification-only with no code changes needed -- Task 1 handled all cleanup correctly
- [02-03]: Split spacer SVG into separate per-flow-line SVG elements -- Lit svg`` fragments inside shared html`` SVG caused mpath href ID resolution failure
- [02-03]: Path elements must be in html`` context, animated circles in svg`` context for mpath href to work
- [Phase 03-02]: flowFromGridHouse/flowFromGridMain use camelCase (locked per CONTEXT.md); gridMain CSS properties are separate from existing grid CSS to prevent collision; editor schema for grid_main/intermediates deferred to Phase 4
- [Phase 03-mk8-entity-rendering]: computeFlowGeometry signature changed to (hasGridMain, hasIndividuals); call site bridges with false until Plan 03
- [Phase 03-mk8-entity-rendering]: MK8 intermediate default calculation assigns gridMain-gridHouse delta to flowFromGridMain, 0 to flowFromGridHouse
- [Phase 03-mk8-entity-rendering]: EnergyOutputs uses null (not 0) for entity-not-configured signals, matching existing card state pattern
- [Phase 03-03]: batteryToGrid/batteryToHome use ?? 0 coalescing when applied to battery.state (typed as number not number|null)
- [Phase 03-03]: newDur typed as Record<string,number> to allow dynamic MK8 intermediate animation duration entries
- [Phase 03-03]: intermediate secondary object includes displayZero/decimals/displayZeroTolerance for Individual type cast compatibility in individualSecondarySpan
- [Phase 03-03]: Grid icon updated in two places -- initial construction guard AND post-power-outage check -- both pass gridMain.has to computeFieldIcon default arg
- [Phase 03-mk8-entity-rendering]: Intermediate curves use keyPoints=1;0 to reverse dot direction -- paths drawn from intermediate outward, so reversal makes dot flow from grid toward intermediate
- [Phase 03-mk8-entity-rendering]: Arc geometry A40,40 0 0,0/1 and coordinate values reused exactly from solar/battery curves -- intermediate slots at same row positions relative to Col2 spacer
- [Phase 04-02]: flow_overrides sub-object in IntermediateDeviceType enables ha-form expandable nesting
- [Phase 04-02]: memoize-one accepts boolean primitive (hasMk8) for correct cache invalidation
- [Phase 04-02]: tap_action excluded from intermediate schema matching individual pattern (YAML-only)
- [Phase 04-02]: _enable_grid_main uses underscore-prefix convention for UI-only fields deleted before persistence
- [Phase 04]: Config migration mutates incoming config in-place before validation, matching existing setConfig pattern
- [Phase 04]: intermediates[] deprecated field kept in EntitiesConfig and schema for backward compat
- [Phase 04]: flow_overrides sub-object in IntermediateDeviceType enables ha-form expandable nesting

### Pending Todos

None yet.

### Blockers/Concerns

- Energy calculation chain (lines 610-798 in main file) has no unit tests -- riskiest area for backward compat regressions in Phase 3
- Main card file is ~1810 lines after flow line cleanup (was 1926); component extraction deferred to v2

## Session Continuity

Last session: 2026-03-08T09:31:31.535Z
Stopped at: Completed 04-02-PLAN.md
Resume file: None
