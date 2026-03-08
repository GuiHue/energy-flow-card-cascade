# Roadmap: Energy Flow Card Cascade — MK8 Support

## Overview

This roadmap delivers MK8 dual-meter support through four phases: cleaning up tech debt that would compound during the migration, replacing the overlay SVG system with inline SVGs (the architectural prerequisite for variable column counts), adding the MK8 entity rendering with grid split and intermediate consumers, and finally building the visual editor with localization. Each phase delivers a verifiable capability and unblocks the next.

## Phases

**Phase Numbering:**
- Integer phases (1, 2, 3): Planned milestone work
- Decimal phases (2.1, 2.2): Urgent insertions (marked with INSERTED)

Decimal phases appear between their surrounding integers in numeric order.

- [x] **Phase 1: Prep and Type Cleanup** - Fix tech debt (duplicate types, typos, SVG ID collisions) before the risky SVG migration (completed 2026-03-06)
- [x] **Phase 2: Inline SVG Migration** - Replace overlay SVG flow lines with inline pixel-coordinate SVGs and adaptive column layout (completed 2026-03-06)
- [x] **Phase 3: MK8 Entity Rendering** - Add gridMain/gridHouse split, intermediate consumers, all MK8 flow lines and energy calculations (completed 2026-03-07)
- [x] **Phase 4: Visual Editor and Localization** - Build editor pages for grid_main, grid_house, intermediates with drag-and-drop, plus all 15 language files (completed 2026-03-08)
- [ ] **Phase 5: Verification Gaps and Cleanup** - Close audit gaps: Phase 3 verification, debug CSS removal, ROADMAP/SUMMARY fixes

## Phase Details

### Phase 1: Prep and Type Cleanup
**Goal**: Codebase is clean enough that the SVG migration and MK8 work land on a stable foundation without type confusion or naming collisions
**Depends on**: Nothing (first phase)
**Requirements**: PREP-01, PREP-02, PREP-03, PREP-04
**Success Criteria** (what must be TRUE):
  1. Only one canonical `EnergyFlowCardPlusConfig` type exists and all imports reference it
  2. CSS variable `--circle-grid-color` is spelled correctly throughout all style definitions
  3. `secondary_info` is spelled correctly in all type definitions and config references
  4. Multiple energy-flow-card-plus cards on one dashboard render SVG flow dots independently without visual glitches
**Plans**: 2 plans

Plans:
- [x] 01-01-PLAN.md — Consolidate duplicate types, fix CSS variable typo, fix config field typo with migration
- [x] 01-02-PLAN.md — Scope SVG element IDs per card instance to prevent multi-card animation collisions

### Phase 2: Inline SVG Migration
**Goal**: All existing flow lines render via inline SVGs with pixel coordinates in spacer divs, the overlay system is fully removed, and existing single-grid configs look identical
**Depends on**: Phase 1
**Requirements**: SVG-01, SVG-02, SVG-03, SVG-04, SVG-05, SVG-06, SVG-07, SVG-08, SVG-09, SVG-10
**Success Criteria** (what must be TRUE):
  1. A dashboard with an existing single-grid config (solar + battery + grid + home) renders all flow lines with animated dots identically to the pre-migration version
  2. Flow lines dynamically resize when the card width changes (browser resize, panel mode toggle) without requiring a page reload
  3. No `.lines` overlay divs or related CSS rules remain in the codebase
  4. Multiple cards on one dashboard each display their own independent flow animations without cross-card interference
  5. Curved paths (solar-to-home, solar-to-grid, battery-to-home, battery-to-grid) and straight paths (grid-to-home) all render correctly
**Plans**: 3 plans

Plans:
- [x] 02-01-PLAN.md — TDD: computeFlowGeometry utility for column count, max-width, and dynamic SVG coordinates
- [x] 02-02-PLAN.md — Replace overlay .lines SVG divs with inline SVGs in spacer div using pixel coordinates
- [x] 02-03-PLAN.md — Remove .lines CSS, add flex-shrink/dynamic max-width, visual backward compat verification

### Phase 3: MK8 Entity Rendering
**Goal**: Users with MK8 metering setups can configure gridMain + gridHouse + up to 2 intermediate consumers and see all energy flows visualized with correct values
**Depends on**: Phase 2
**Requirements**: MK8-01, MK8-02, MK8-03, MK8-04, MK8-05, MK8-06, MK8-07, MK8-08, MK8-09, MK8-10, MK8-11, MK8-12
**Success Criteria** (what must be TRUE):
  1. User configures gridMain and gridHouse entities in YAML and sees two distinct grid circles with correct power values and icons
  2. User adds 1-2 intermediate consumers (e.g., heat pump, wallbox) and sees them rendered as circles between the two grid meters with flow lines connecting to both gridMain and gridHouse
  3. Energy values for intermediate consumers are calculated correctly (gridMain = gridHouse + intermediates) and displayed with proper units
  4. User can tap/hold/double-tap intermediate circles to trigger configured actions (e.g., navigate to device page)
  5. A config without gridMain renders the card identically to the existing single-grid layout (no regressions)
**Plans**: 5 plans

Plans:
- [x] 03-01-PLAN.md — TDD: Extract energy calculations into pure function + expand computeFlowGeometry for MK8 columns
- [x] 03-02-PLAN.md — Define MK8 types (IntermediateDeviceType, gridMain config), schema validation, CSS custom properties
- [x] 03-03-PLAN.md — Wire gridMain/gridHouse state objects, intermediate rendering, energy calc integration, MK8 column layout
- [x] 03-04-PLAN.md — Add MK8 flow line SVGs (gridMain-to-gridHouse horizontal, intermediate curved lines)
- [x] 03-05-PLAN.md — Full test suite, build verification, and visual backward compat checkpoint

### Phase 4: Visual Editor and Localization
**Goal**: Users can configure all MK8 entities through the visual editor without writing YAML, with all labels localized
**Depends on**: Phase 3
**Requirements**: EDIT-01, EDIT-02, EDIT-03, EDIT-04, EDIT-05, EDIT-06, L10N-01
**Success Criteria** (what must be TRUE):
  1. User can navigate to grid_house and grid_main sub-pages from the editor sidebar and configure each grid entity using the familiar grid form
  2. User can add, edit, reorder (drag-and-drop), and delete intermediate devices through a dedicated editor page
  3. Intermediate device form includes entity picker, name, icon, colors, secondary info, per-flow overrides, and tap action fields
  4. All new editor labels (grid_house, grid_main, intermediate, flowFromGridHouse, flowFromGridMain) display in the user's language across all 15 supported languages
**Plans**: 2 plans

Plans:
- [x] 04-01-PLAN.md — Config migration (intermediates array to flat fields), localization keys for all 15 language files, i18n test fix
- [x] 04-02-PLAN.md — Intermediate editor schema, conditional MK8 entity sections, Enable Grid Main toggle wiring

### Phase 5: Verification Gaps and Cleanup
**Goal**: Close all audit gaps — run Phase 3 verification, remove debug CSS, fix ROADMAP/SUMMARY tracking artifacts
**Depends on**: Phase 4
**Requirements**: MK8-01 through MK8-12 (re-verify), EDIT-01 through EDIT-06 + L10N-01 (SUMMARY fix)
**Gap Closure:** Closes gaps from v1.0 milestone audit
**Success Criteria** (what must be TRUE):
  1. Phase 3 has a VERIFICATION.md with all 12 MK8 requirements verified
  2. Phase 4 SUMMARY files list their requirements in `requirements_completed` frontmatter
  3. Debug CSS `.entities-section * { background-color: #f00; }` is removed from ui-editor.ts
  4. Re-audit passes with 33/33 requirements satisfied
**Plans**: 1 plan

Plans:
- [ ] 05-01-PLAN.md — Create Phase 3 VERIFICATION.md, remove debug CSS, fix SUMMARY frontmatter and REQUIREMENTS.md traceability

## Progress

**Execution Order:**
Phases execute in numeric order: 1 -> 2 -> 3 -> 4 -> 5

| Phase | Plans Complete | Status | Completed |
|-------|----------------|--------|-----------|
| 1. Prep and Type Cleanup | 2/2 | Complete   | 2026-03-06 |
| 2. Inline SVG Migration | 3/3 | Complete   | 2026-03-06 |
| 3. MK8 Entity Rendering | 5/5 | Complete   | 2026-03-07 |
| 4. Visual Editor and Localization | 2/2 | Complete   | 2026-03-08 |
| 5. Verification Gaps and Cleanup | 0/1 | Pending    |  |

---
*Roadmap created: 2026-03-05*
*Last updated: 2026-03-08*
