---
phase: 04-visual-editor-and-localization
verified: 2026-03-08T11:00:00Z
status: human_needed
score: 4/4
re_verification: false
human_verification:
  - test: "Open editor for card WITHOUT grid_main config, verify single Grid expandable with Enable Grid Main toggle at bottom"
    expected: "Grid section shows all grid fields plus an 'Enable Grid Main (MK8)' boolean toggle at the end"
    why_human: "Requires HA runtime with ha-form rendering to verify expandable sections render correctly"
  - test: "Toggle Enable Grid Main on, verify editor switches to MK8 view"
    expected: "Grid House and Grid Main appear as separate expandable sections; Intermediate 1 and Intermediate 2 appear after Individual 2"
    why_human: "Requires HA runtime to verify toggle creates grid_main config and triggers re-render with conditional schema"
  - test: "Expand Intermediate 1 section and verify all form fields"
    expected: "Entity picker, name, icon, color fields, display_zero, secondary_info expandable, and Flow Overrides expandable with flowFromGridHouse and flowFromGridMain entity pickers"
    why_human: "Requires HA runtime with ha-form to verify expandable nesting and field rendering"
  - test: "Toggle Enable Grid Main off, verify MK8 sections disappear"
    expected: "Grid House, Grid Main, Intermediate 1, Intermediate 2 sections removed; single Grid section restored with toggle"
    why_human: "Requires HA runtime to verify config cleanup (grid_main, intermediate1, intermediate2 removed)"
  - test: "Verify debug CSS '.entities-section * { background-color: #f00; }' does not cause visual issues"
    expected: "This pre-existing CSS rule paints all entities-section children red -- likely a debug artifact that should be removed"
    why_human: "Visual check needed to determine if this causes visible issues in the editor UI"
---

# Phase 4: Visual Editor and Localization Verification Report

**Phase Goal:** Users can configure all MK8 entities through the visual editor without writing YAML, with all labels localized
**Verified:** 2026-03-08T11:00:00Z
**Status:** human_needed
**Re-verification:** No -- initial verification

## Goal Achievement

### Observable Truths

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| 1 | User can navigate to grid_house and grid_main sub-pages from the editor sidebar and configure each grid entity using the familiar grid form | VERIFIED | `_schema-all.ts:64-70` conditionally renders Grid House (`name: 'grid'`) and Grid Main (`name: 'grid_main'`) expandable sections using `gridSchema` when `hasMk8=true`; `ui-editor.ts:53` computes `hasMk8 = !!this._config?.entities?.grid_main` and passes to `entitiesSchema(localize, hasMk8)` at line 72. Design override: expandable sections instead of sidebar navigation (documented in RESEARCH.md EDIT-06). |
| 2 | User can add, edit, reorder (drag-and-drop), and delete intermediate devices through a dedicated editor page | VERIFIED | `_schema-all.ts:92-97` shows Intermediate 1 and Intermediate 2 expandable sections when `hasMk8=true`. Design override: fixed 2 slots instead of drag-and-drop (documented in RESEARCH.md EDIT-03, rationale: max 2 intermediates per MK8 standard). Add/delete handled via Enable Grid Main toggle. |
| 3 | Intermediate device form includes entity picker, name, icon, colors, secondary info, per-flow overrides, and tap action fields | VERIFIED | `intermediate.ts:61-95` exports `intermediateSchema` with entity picker, mainSchema (name, icon, color_value, color_icon, display_zero, etc.), color picker, secondary_info expandable, and Flow Overrides expandable with flowFromGridHouse/flowFromGridMain entity pickers. tap_action intentionally excluded (matches individual pattern -- YAML-only, documented in plan). |
| 4 | All new editor labels display in user's language across all 15 supported languages | VERIFIED | All 15 language files contain 7 new keys: `grid_house`, `grid_main`, `intermediate`, `flow_overrides`, `flow_from_grid_house`, `flow_from_grid_main`, `enable_grid_main`. i18n test passes with 14 non-en language file checks. `sv.json` included (was previously missing). |

**Score:** 4/4 truths verified

### Required Artifacts

| Artifact | Expected | Status | Details |
|----------|----------|--------|---------|
| `src/ui-editor/schema/intermediate.ts` | Intermediate device editor schema with nested Flow Overrides expandable | VERIFIED | 95 lines. Exports `intermediateSchema` with entity picker, mainSchema grid, color, secondary_info expandable, flow_overrides expandable (flowFromGridHouse, flowFromGridMain). |
| `src/ui-editor/schema/_schema-all.ts` | Conditional MK8 entity sections | VERIFIED | `entitiesSchema` accepts `(localize, hasMk8: boolean)`. Conditionally renders Grid House/Main when MK8, single Grid with Enable toggle otherwise. Intermediate 1/2 only when MK8. |
| `src/ui-editor/ui-editor.ts` | Editor wiring with MK8 toggle handling | VERIFIED | `hasMk8` computed at line 53, passed to `entitiesSchema` at line 72. `_valueChanged` intercepts `_enable_grid_main` toggle (lines 95-108), creates/removes `grid_main` and cleans up `intermediate1`/`intermediate2`. |
| `src/types.ts` | IntermediateDeviceType with flow_overrides sub-object | VERIFIED | Lines 206-211: `flow_overrides?: { flowFromGridHouse?: string; flowFromGridMain?: string; }` |
| `src/energy-flow-card-plus-config.ts` | EntitiesConfig with intermediate1/intermediate2 fields | VERIFIED | Lines 90-92: `intermediate1?: IntermediateDeviceType`, `intermediate2?: IntermediateDeviceType`, `intermediates?: IntermediateDeviceType[]` (deprecated). |
| `src/localize/languages/en.json` | New localization keys | VERIFIED | 7 new editor keys present (lines 21-27). |
| `__tests__/i18n.test.ts` | Full 15-language coverage | VERIFIED | Imports all 15 languages including `sv.json` (line 18). 14 test cases all pass. |

### Key Link Verification

| From | To | Via | Status | Details |
|------|----|-----|--------|---------|
| `_schema-all.ts` | `intermediate.ts` | `import intermediateSchema` | WIRED | Line 6: `import { intermediateSchema } from './intermediate'`; used at lines 94-95 in schema push. |
| `ui-editor.ts` | `_schema-all.ts` | `entitiesSchema(localize, hasMk8)` | WIRED | Line 9: imports `entitiesSchema`; line 72: calls `entitiesSchema(localize, hasMk8)`. |
| `ui-editor.ts` | `config.entities.grid_main` | `_valueChanged handler intercepting enable_grid_main` | WIRED | Lines 95-108: detects `_enable_grid_main`, creates/removes `grid_main`, cleans up intermediates. |
| `energy-flow-card-plus.ts` | `types.ts` | `intermediate flow_overrides access path` | WIRED | Lines 688-689: `config?.flow_overrides?.flowFromGridHouse` and `config?.flow_overrides?.flowFromGridMain`. |
| `energy-flow-card-plus.ts` | `entities.intermediate1` | `config migration in setConfig` | WIRED | Lines 122-136: migration from `intermediates[]` to `intermediate1`/`intermediate2`. Line 672: builds intermediateObjs from `[entities.intermediate1, entities.intermediate2]`. |
| `ui-editor.ts` | `entities.intermediate1` | `editor setConfig migration` | WIRED | Lines 29-38: same migration logic in editor setConfig before `assert(config, cardConfigStruct)`. |

### Requirements Coverage

| Requirement | Source Plan | Description | Status | Evidence |
|-------------|------------|-------------|--------|----------|
| EDIT-01 | 04-02 | Add grid_house editor sub-page reusing existing grid schema | SATISFIED | `_schema-all.ts:67`: Grid House expandable uses `gridSchema`, `name: 'grid'` |
| EDIT-02 | 04-02 | Add grid_main editor sub-page reusing existing grid schema | SATISFIED | `_schema-all.ts:68`: Grid Main expandable uses `gridSchema`, `name: 'grid_main'` |
| EDIT-03 | 04-02 | Add intermediate editor page with drag-and-drop sortable device list | SATISFIED (design override) | Two fixed expandable slots instead of drag-and-drop. Documented in RESEARCH.md: "Decision overrides: no drag-and-drop. Two fixed expandable slots." Max 2 per MK8 standard. |
| EDIT-04 | 04-02 | Intermediate row editor with entity picker, edit/delete per device | SATISFIED | `intermediate.ts` schema includes entity picker, all individual-parity fields, secondary_info, flow_overrides. Edit via expandable section. |
| EDIT-05 | 04-01 | Add intermediate schema (entity, name, icon, colors, secondary_info, flow overrides, tap_action) | SATISFIED | `intermediate.ts` exports full schema. tap_action excluded matching individual pattern (YAML-only, documented). |
| EDIT-06 | 04-02 | Add sidebar navigation items for grid_house, grid_main, intermediate pages | SATISFIED (design override) | Conditional expandable sections instead of sidebar. Documented in RESEARCH.md: "these are expandable sections in the entity list, not sidebar navigation." |
| L10N-01 | 04-01 | Add editor keys to all 15 language files | SATISFIED | All 15 files have 7 new keys. i18n test passes with all 14 non-en comparisons. |

### Anti-Patterns Found

| File | Line | Pattern | Severity | Impact |
|------|------|---------|----------|--------|
| `src/ui-editor/ui-editor.ts` | 127 | `.entities-section * { background-color: #f00; }` debug CSS | Warning | Pre-existing (before phase 4), but now the `entities-section` class is applied to the entities ha-form (line 75). This will paint all child elements red. Likely needs removal. |

### Human Verification Required

### 1. Editor Standard Mode (No MK8)

**Test:** Open editor for a card WITHOUT `grid_main` in config.
**Expected:** Single "Grid" expandable section with all grid fields plus "Enable Grid Main (MK8)" boolean toggle at the bottom.
**Why human:** Requires HA runtime with ha-form rendering.

### 2. Enable Grid Main Toggle

**Test:** Toggle "Enable Grid Main" on.
**Expected:** Editor re-renders showing "Grid House" and "Grid Main" as separate expandable sections at the top, plus "Intermediate 1" and "Intermediate 2" sections after Individual 2.
**Why human:** Requires HA runtime to verify toggle creates `grid_main: {}` in config and triggers conditional schema switch.

### 3. Intermediate Form Fields

**Test:** In MK8 mode, expand "Intermediate 1" section.
**Expected:** Entity picker, name, icon, color value/icon booleans, display_zero, tolerance, unit, calculate flow rate, decimals, invert animation, use metadata, color picker, "Secondary Info" expandable, and "Flow Overrides" expandable containing flowFromGridHouse and flowFromGridMain entity pickers.
**Why human:** Requires HA runtime with ha-form to verify expandable nesting renders correctly.

### 4. Disable MK8 Mode

**Test:** Toggle "Enable Grid Main" off (or remove `grid_main` from YAML).
**Expected:** Grid House, Grid Main, Intermediate 1, Intermediate 2 sections disappear. Single "Grid" section restored with Enable toggle.
**Why human:** Requires HA runtime to verify config cleanup removes `grid_main`, `intermediate1`, `intermediate2`.

### 5. Debug CSS Check

**Test:** Open the editor and visually inspect the entities section.
**Expected:** Verify `.entities-section * { background-color: #f00; }` (line 127 of ui-editor.ts) does not cause visible red backgrounds on all form elements.
**Why human:** Visual rendering check. This CSS rule is pre-existing but now the `entities-section` class is actively used (line 75).

### Gaps Summary

No blocking gaps found. All artifacts exist, are substantive (not stubs), and are properly wired. All 7 requirement IDs (EDIT-01 through EDIT-06, L10N-01) are accounted for with implementation evidence. Two requirements (EDIT-03, EDIT-06) had documented design overrides during research -- drag-and-drop replaced with fixed slots, sidebar navigation replaced with conditional expandable sections.

One warning: the pre-existing debug CSS `.entities-section * { background-color: #f00; }` now has a class target applied to the entities form and may cause visual issues. This is not a phase 4 regression (the CSS existed before) but the `entities-section` class was added to the ha-form in phase 4.

Build passes cleanly. All 14 i18n tests pass. All code paths verified through grep analysis.

---

_Verified: 2026-03-08T11:00:00Z_
_Verifier: Claude (gsd-verifier)_
