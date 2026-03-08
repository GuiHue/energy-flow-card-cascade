# Phase 4: Visual Editor and Localization - Context

**Gathered:** 2026-03-08
**Status:** Ready for planning

<domain>
## Phase Boundary

Build editor sub-pages for grid_main, grid_house, and intermediates using ha-form expandable schemas, plus localization keys for all 15 language files. Users can configure all MK8 entities through the visual editor without writing YAML, with all labels localized.

Requirements: EDIT-01, EDIT-02, EDIT-03, EDIT-04, EDIT-05, EDIT-06, L10N-01

</domain>

<decisions>
## Implementation Decisions

### Editor structure for grid_main / grid_house
- Auto-detect MK8 mode from config: if `entities.grid_main` exists, show split "Grid House" + "Grid Main" expandable entries; otherwise show single "Grid" entry (existing behavior)
- grid_main gets full grid schema parity: combined/separated entity selection, invert_state, use_metadata, custom colors, secondary_info, power_outage
- "Enable Grid Main" button inside the existing Grid expandable section allows non-MK8 users to activate MK8 mode from the editor (creates the grid_main config entry and splits the view)
- Grid House and Grid Main appear at the top of the entity list, replacing the single Grid entry

### Intermediate device editor UX
- Intermediate 1 and Intermediate 2 appear as expandable sections in the main entity list, matching the Individual 1/2 pattern
- Intermediate entries only visible when MK8 mode is active (grid_main exists in config)
- No drag-and-drop — with max 2 fixed slots, users can swap entity values directly
- **Config shape change:** Refactor Phase 3's `entities.intermediates` array to flat `entities.intermediate1` / `entities.intermediate2` fields, matching the individual1/individual2 pattern. This is required for ha-form expandable schema compatibility.

### Intermediate form fields
- Full parity with individual device form: entity, name, icon, color, color_icon, color_value, display_zero, display_zero_tolerance, unit_of_measurement, decimals, calculate_flow_rate, inverted_animation, use_metadata, secondary_info
- Flow override fields in a nested "Flow Overrides" expandable section inside each intermediate form, containing flowFromGridHouse and flowFromGridMain entity pickers
- tap_action configurable in the form (tap, hold, double-tap) matching individual device pattern

### Localization
- New keys added to all 15 language files using English text values — community can submit translations via PRs later
- Localization key names use snake_case: `editor.grid_house`, `editor.grid_main`, `editor.intermediate`, `editor.flow_from_grid_house`, `editor.flow_from_grid_main`, `editor.flow_overrides`
- Update existing i18n test (`__tests__/i18n.test.ts`) to verify new keys exist in all 15 language files

### Claude's Discretion
- Exact "Enable Grid Main" button styling and placement within the Grid expandable
- How to handle config migration from `entities.intermediates` array to `entities.intermediate1`/`entities.intermediate2` flat fields (backward compat in setConfig)
- Intermediate schema file structure (new file vs extending individual schema)
- Exact list of new localization keys beyond the core ones discussed

</decisions>

<code_context>
## Existing Code Insights

### Reusable Assets
- `gridSchema` in `src/ui-editor/schema/grid.ts` — reuse directly for grid_main (full parity decided)
- `individualSchema` in `src/ui-editor/schema/individual.ts` — template for intermediate schema (full parity decided)
- `getBaseMainConfigSchema()` in `src/ui-editor/schema/_schema-base.ts` — accepts field name, already has `battery`/`grid` branch for extra fields
- `secondaryInfoSchema` in `src/ui-editor/schema/_schema-base.ts` — reuse for intermediate secondary_info
- `customColorsSchema` in `src/ui-editor/schema/_schema-base.ts` — reuse for grid_main colors
- `entitiesSchema` in `src/ui-editor/schema/_schema-all.ts` — memoized function that builds the entity list; needs conditional logic for MK8 entries
- `localize()` in `src/localize/localize.ts` — existing translation resolver, add new keys to language JSON files
- Existing i18n test in `__tests__/i18n.test.ts` — extend to cover new keys

### Established Patterns
- Editor uses `ha-form` with declarative schema arrays — no custom Lit rendering for form fields
- Entity sections use `type: 'expandable'` with `name` matching config field path under `entities`
- `entitiesSchema` is a memoized function receiving `localize` — titles use `localize('editor.{key}')`
- Individual devices use flat config fields (`individual1`, `individual2`) not arrays
- `cardConfigStruct` in `_schema-all.ts` uses superstruct for validation — needs `intermediate1`/`intermediate2` added (already has `grid_main` and `intermediates`)
- `_computeLabelCallback` resolves labels via HA localize first, falls back to card's `localize('editor.{name}')`

### Integration Points
- `entitiesSchema()` in `_schema-all.ts` — add conditional Grid House/Grid Main entries and Intermediate 1/2 entries
- `cardConfigStruct` in `_schema-all.ts` — add `intermediate1`, `intermediate2` to entities object; remove `intermediates` array
- `EntitiesConfig` in `src/energy-flow-card-plus-config.ts` — add `intermediate1`/`intermediate2` fields, deprecate `intermediates` array
- `setConfig()` in main card — add migration from `intermediates` array to flat fields
- All 15 JSON files in `src/localize/languages/` — add new editor keys
- `__tests__/i18n.test.ts` — extend test assertions for new keys

</code_context>

<specifics>
## Specific Ideas

- The "Enable Grid Main" button is a progressive disclosure pattern — keeps the editor clean for non-MK8 users while making MK8 discoverable without YAML
- Intermediate entries should appear after Individual 2 in the entity list (bottom of the list since they're MK8-specific)
- Config migration from `intermediates[]` array to `intermediate1`/`intermediate2` flat fields should be automatic in `setConfig()` with a console.warn, matching the Phase 1 `seconday_info` migration pattern

</specifics>

<deferred>
## Deferred Ideas

None — discussion stayed within phase scope

</deferred>

---

*Phase: 04-visual-editor-and-localization*
*Context gathered: 2026-03-08*
