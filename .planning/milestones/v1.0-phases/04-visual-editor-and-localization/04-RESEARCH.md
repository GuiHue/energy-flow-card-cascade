# Phase 4: Visual Editor and Localization - Research

**Researched:** 2026-03-08
**Domain:** ha-form declarative schema editor, i18n localization, config migration
**Confidence:** HIGH

## Summary

Phase 4 adds editor sub-pages for grid_house, grid_main, and intermediate devices to the existing ha-form-based visual editor, plus localization keys across all 15 language files. The existing codebase already has a well-established pattern: each entity type has an expandable section in `entitiesSchema()` driven by a declarative schema array. The work involves (1) conditionally inserting grid_house/grid_main expandable sections when MK8 mode is detected, (2) creating an intermediate schema mirroring the individual schema with flow override fields, (3) migrating the config shape from `entities.intermediates[]` array to `entities.intermediate1`/`entities.intermediate2` flat fields, and (4) adding localization keys to all 15 JSON files.

The architecture is straightforward because all building blocks exist. The grid schema can be reused directly for grid_main. The individual schema serves as a template for the intermediate schema. The `entitiesSchema()` memoized function is the single integration point for adding new entity sections. The config migration follows the established `seconday_info` migration pattern in `setConfig()`.

**Primary recommendation:** Build intermediate schema as a new file extending individual schema with flow override fields; modify `entitiesSchema()` to accept config data so it can conditionally show MK8 entries; migrate config shape in `setConfig()` with console.warn.

<user_constraints>
## User Constraints (from CONTEXT.md)

### Locked Decisions
- Auto-detect MK8 mode from config: if `entities.grid_main` exists, show split "Grid House" + "Grid Main" expandable entries; otherwise show single "Grid" entry (existing behavior)
- grid_main gets full grid schema parity: combined/separated entity selection, invert_state, use_metadata, custom colors, secondary_info, power_outage
- "Enable Grid Main" button inside the existing Grid expandable section allows non-MK8 users to activate MK8 mode from the editor
- Grid House and Grid Main appear at the top of the entity list, replacing the single Grid entry
- Intermediate 1 and Intermediate 2 appear as expandable sections in the main entity list, matching the Individual 1/2 pattern
- Intermediate entries only visible when MK8 mode is active (grid_main exists in config)
- No drag-and-drop -- with max 2 fixed slots, users can swap entity values directly
- Config shape change: Refactor Phase 3's `entities.intermediates` array to flat `entities.intermediate1` / `entities.intermediate2` fields
- Full parity with individual device form for intermediate fields
- Flow override fields in a nested "Flow Overrides" expandable section inside each intermediate form
- tap_action configurable in the form matching individual device pattern
- New keys added to all 15 language files using English text values
- Localization key names: `editor.grid_house`, `editor.grid_main`, `editor.intermediate`, `editor.flow_from_grid_house`, `editor.flow_from_grid_main`, `editor.flow_overrides`
- Update existing i18n test to verify new keys exist in all 15 language files

### Claude's Discretion
- Exact "Enable Grid Main" button styling and placement within the Grid expandable
- How to handle config migration from `entities.intermediates` array to `entities.intermediate1`/`entities.intermediate2` flat fields (backward compat in setConfig)
- Intermediate schema file structure (new file vs extending individual schema)
- Exact list of new localization keys beyond the core ones discussed

### Deferred Ideas (OUT OF SCOPE)
None -- discussion stayed within phase scope
</user_constraints>

<phase_requirements>
## Phase Requirements

| ID | Description | Research Support |
|----|-------------|-----------------|
| EDIT-01 | Add grid_house editor sub-page reusing existing grid schema | `gridSchema` from `grid.ts` reused directly; `entitiesSchema()` modified to conditionally show "Grid House" expandable when `grid_main` exists in config |
| EDIT-02 | Add grid_main editor sub-page reusing existing grid schema | Same `gridSchema` reused for grid_main; new expandable entry in `entitiesSchema()` |
| EDIT-03 | Add intermediate editor page with drag-and-drop sortable device list | Decision overrides: no drag-and-drop. Two fixed expandable slots (Intermediate 1, Intermediate 2) in entity list |
| EDIT-04 | Intermediate row editor with entity picker, edit/delete per device | Intermediate expandable sections with ha-form fields matching individual pattern |
| EDIT-05 | Add intermediate schema (entity, name, icon, colors, secondary_info, flow overrides, tap_action) | New `intermediate.ts` schema file extending individual schema with nested "Flow Overrides" expandable |
| EDIT-06 | Add sidebar navigation items for grid_house, grid_main, intermediate pages | Decision overrides: these are expandable sections in the entity list, not sidebar navigation. Conditional visibility based on `grid_main` config presence |
| L10N-01 | Add editor keys to all 15 language files | Add keys to all 15 JSON files in `src/localize/languages/`; extend i18n test; also add sv.json test (currently missing) |
</phase_requirements>

## Standard Stack

### Core
| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| ha-form | HA built-in | Declarative form rendering | Already used by all editor sections; no alternatives |
| superstruct | existing | Config validation struct | Already used for `cardConfigStruct` |
| memoize-one | existing | Schema memoization | Already used for `entitiesSchema()` |
| lit | existing | Editor component | Already used for `ui-editor.ts` |

### Supporting
No additional libraries needed. All required functionality is available from the existing stack.

## Architecture Patterns

### Existing Project Structure (editor-relevant)
```
src/
  ui-editor/
    ui-editor.ts              # Main editor LitElement component
    schema/
      _schema-all.ts          # entitiesSchema(), cardConfigStruct, advancedOptionsSchema
      _schema-base.ts         # Shared schema helpers (getBaseMainConfigSchema, secondaryInfoSchema, etc.)
      grid.ts                 # gridSchema - reuse for grid_house AND grid_main
      individual.ts           # individualSchema - template for intermediate
      battery.ts              # batterySchema
      solar.ts                # solarSchema
      home.ts                 # homeSchema
      fossil_fuel_percentage.ts
  localize/
    localize.ts               # setupCustomlocalize() translation resolver
    languages/
      en.json, de.json, ... (15 files)
  energy-flow-card-plus-config.ts  # EntitiesConfig interface
  types.ts                         # IntermediateDeviceType, IndividualDeviceType
```

### Pattern 1: Entity Expandable Section
**What:** Each entity type gets an expandable section in the entities grid schema.
**When to use:** For every new entity type added to the editor.
**Example:**
```typescript
// Source: src/ui-editor/schema/_schema-all.ts (existing pattern)
{
  title: `${localize('editor.individual')} 1`,
  name: 'individual1',
  type: 'expandable',
  schema: individualSchema,
},
```

### Pattern 2: Config Migration in setConfig
**What:** In-place mutation of config before validation, with console.warn for deprecated fields.
**When to use:** When config shape changes (intermediates[] -> intermediate1/intermediate2).
**Example:**
```typescript
// Source: src/energy-flow-card-plus.ts lines 110-120 (existing migration)
const fossilConfig = config.entities?.fossil_fuel_percentage as any;
if (fossilConfig?.seconday_info !== undefined) {
  if (fossilConfig.secondary_info === undefined) {
    fossilConfig.secondary_info = fossilConfig.seconday_info;
  }
  console.warn(
    '[energy-flow-card-plus] "seconday_info" is deprecated...',
  );
}
```

### Pattern 3: Conditional Schema Entries
**What:** `entitiesSchema()` currently receives only `localize`. To show/hide MK8 entries based on config, it must also receive config data (or a boolean flag like `hasMk8`).
**When to use:** When editor sections should appear/disappear based on config state.
**Recommendation:**
```typescript
// Change signature from entitiesSchema(localize) to entitiesSchema(localize, config)
export const entitiesSchema = memoizeOne((localize, config) => {
  const hasMk8 = !!config?.entities?.grid_main;
  const schema = [];

  if (hasMk8) {
    schema.push(
      { title: localize('editor.grid_house'), name: 'grid', type: 'expandable', schema: gridSchema },
      { title: localize('editor.grid_main'), name: 'grid_main', type: 'expandable', schema: gridSchema },
    );
  } else {
    schema.push(
      { title: localize('editor.grid'), name: 'grid', type: 'expandable', schema: gridSchema },
    );
  }
  // ... rest of entities ...
  if (hasMk8) {
    schema.push(
      { title: `${localize('editor.intermediate')} 1`, name: 'intermediate1', type: 'expandable', schema: intermediateSchema },
      { title: `${localize('editor.intermediate')} 2`, name: 'intermediate2', type: 'expandable', schema: intermediateSchema },
    );
  }
  return [{ name: 'entities', type: 'grid', column_min_width: '400px', schema }];
});
```

### Pattern 4: "Enable Grid Main" Button
**What:** A mechanism within the Grid expandable section to create `grid_main` config and switch to MK8 mode.
**Recommendation:** This cannot be a pure ha-form schema element (ha-form doesn't support action buttons). Options:
1. **Boolean toggle approach:** Add a `_enable_grid_main` boolean field in the grid schema. When toggled on, the `_valueChanged` handler in `ui-editor.ts` intercepts it, creates `grid_main` config entry, and the conditional schema switches to MK8 view. This is the simplest approach within ha-form constraints.
2. **Custom element approach:** Render a separate button outside ha-form. More complex, requires custom Lit rendering.

**Recommendation:** Option 1 (boolean toggle) is cleanest. Use a selector like `{ boolean: {} }` with label "Enable MK8 / Grid Main". The `_valueChanged` handler detects when this field changes and creates/removes the `grid_main` entity in config accordingly. The field is a UI-only trigger, not persisted in config.

### Anti-Patterns to Avoid
- **Do not create sub-pages or router navigation:** The existing editor is a flat list of expandable sections. Adding sub-pages would break the established pattern and require significant refactoring of `ui-editor.ts`.
- **Do not use arrays for intermediate config:** The ha-form expandable pattern requires flat named fields (like `individual1`, `individual2`), not array indices.
- **Do not duplicate localize imports in schema files:** Use the `localize` parameter passed through `entitiesSchema()` for titles; direct imports in schema files (like `grid.ts`, `individual.ts`) are only for inline labels.

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| Form rendering | Custom Lit form elements | ha-form with declarative schemas | HA standard, automatic entity pickers, selectors |
| Config validation | Manual type checking | superstruct `cardConfigStruct` | Already used, consistent validation |
| Translation resolution | Custom key lookup | `localize()` function + JSON files | Already implemented with fallback chain |
| Schema memoization | Manual caching | memoize-one | Already used for `entitiesSchema()` |

## Common Pitfalls

### Pitfall 1: Memoization Stale Cache with Config-Dependent Schema
**What goes wrong:** `entitiesSchema` is memoized with `memoize-one`. If the signature changes to include config data, the memoization must work correctly -- memoize-one compares arguments by reference. Passing a new config object each render will bust the cache every time.
**Why it happens:** `memoize-one` uses `===` comparison on arguments.
**How to avoid:** Pass a primitive (boolean `hasMk8`) instead of the full config object. This ensures memoization works correctly since `true === true`.
```typescript
export const entitiesSchema = memoizeOne((localize, hasMk8: boolean) => { ... });
// In ui-editor.ts render:
entitiesSchema(localize, !!this._config?.entities?.grid_main)
```

### Pitfall 2: Config Migration Must Run in Both Card and Editor setConfig
**What goes wrong:** Migration runs in the card's `setConfig()` but the editor has its own `setConfig()`. If the editor doesn't also migrate, old configs with `intermediates[]` will fail superstruct validation.
**How to avoid:** Add migration logic in the editor's `setConfig()` before the `assert(config, cardConfigStruct)` call, or create a shared migration utility.

### Pitfall 3: ha-form Name Path for Nested Entities
**What goes wrong:** The `name` field in expandable schemas maps to the config path under `entities`. For example, `name: 'grid'` maps to `config.entities.grid`. The intermediate flow overrides are nested inside each intermediate, so the "Flow Overrides" expandable within intermediate1 schema needs its fields to map correctly.
**How to avoid:** Since `flowFromGridHouse` and `flowFromGridMain` are top-level fields on `IntermediateDeviceType` (not nested), they just need to be regular schema fields inside the intermediate expandable. The "Flow Overrides" expandable section groups them visually but they map to `config.entities.intermediate1.flowFromGridHouse` automatically.

### Pitfall 4: entitiesSchema Iteration in setConfig Entity Collection
**What goes wrong:** The card's `setConfig()` iterates `Object.keys(this._config.entities)` to collect entity IDs for state subscriptions (lines 147-172). The intermediate flat fields (`intermediate1`, `intermediate2`) need to be handled like `individual1`/`individual2` -- they have a simple `entity` field that is a string or string[].
**How to avoid:** No special handling needed because the existing iteration already handles `entity` as string or array generically for any entity key.

### Pitfall 5: sv.json Missing from i18n Test
**What goes wrong:** The i18n test in `__tests__/i18n.test.ts` tests 13 of 15 language files. `sv.json` (Swedish) is not tested.
**How to avoid:** Add sv.json to the test when extending it for new keys.

### Pitfall 6: Grid Schema Used at Module Level
**What goes wrong:** `gridSchema` calls `localize()` at module load time (e.g., `localize('editor.secondary_info')` in `_schema-base.ts`). This is fine for the current usage but means the schema is always evaluated with the language set at import time.
**How to avoid:** This is an existing pattern issue, not something to fix in Phase 4. Just be aware that intermediate schema should follow the same pattern for consistency.

## Code Examples

### Intermediate Schema (new file)
```typescript
// Source: modeled after src/ui-editor/schema/individual.ts
import { getBaseMainConfigSchema, secondaryInfoSchema } from './_schema-base';
import localize from '../../localize/localize';

const mainSchema = {
  ...getBaseMainConfigSchema(),
  schema: [
    ...getBaseMainConfigSchema().schema,
    {
      name: 'color_value',
      label: 'Color Value',
      selector: { boolean: {} },
    },
    {
      name: 'color_icon',
      label: 'Color Icon',
      selector: { boolean: {} },
    },
    {
      name: 'display_zero',
      label: 'Display Zero',
      selector: { boolean: {} },
    },
    {
      name: 'display_zero_tolerance',
      label: 'Display Zero Tolerance',
      selector: { number: { mode: 'box', min: 0, max: 1000000, step: 0.1 } },
    },
    {
      name: 'unit_of_measurement',
      label: 'Unit of Measurement',
      selector: { text: {} },
    },
    {
      name: 'calculate_flow_rate',
      label: 'Calculate Flow Rate',
      selector: { boolean: {} },
    },
    {
      name: 'decimals',
      label: 'Decimals',
      selector: { number: { mode: 'box', min: 0, max: 4, step: 1 } },
    },
    {
      name: 'inverted_animation',
      label: 'Invert Animation',
      selector: { boolean: {} },
    },
    {
      name: 'use_metadata',
      label: 'Use Metadata',
      selector: { boolean: {} },
    },
  ],
};

export const intermediateSchema = [
  {
    name: 'entity',
    selector: { entity: {} },
  },
  mainSchema,
  {
    name: 'color',
    label: 'Color',
    selector: { color_rgb: {} },
  },
  {
    title: localize('editor.secondary_info'),
    name: 'secondary_info',
    type: 'expandable',
    schema: secondaryInfoSchema,
  },
  {
    title: localize('editor.flow_overrides'),
    name: '',  // no name prefix needed -- fields are top-level on intermediate config
    type: 'expandable',
    schema: [
      {
        name: 'flowFromGridHouse',
        label: localize('editor.flow_from_grid_house'),
        selector: { entity: {} },
      },
      {
        name: 'flowFromGridMain',
        label: localize('editor.flow_from_grid_main'),
        selector: { entity: {} },
      },
    ],
  },
] as const;
```

**Note on Flow Overrides expandable:** The `name: ''` for the expandable wrapper needs verification. If ha-form requires a name for expandable type, the flow override fields may need to be placed directly in the schema without an expandable wrapper, or the expandable name must map to a config sub-object. Since `flowFromGridHouse` and `flowFromGridMain` are top-level on `IntermediateDeviceType`, a "nested expandable with empty name" approach may not work. Alternative: put flow override fields directly at the end of the main schema (flat, no expandable wrapper) or create a `flow_overrides` sub-object in the type definition.

**Recommended approach:** Create a `flow_overrides` sub-object on the config type:
```typescript
// In types.ts
export type IntermediateDeviceType = IndividualDeviceType & {
  flow_overrides?: {
    flowFromGridHouse?: string;
    flowFromGridMain?: string;
  };
};
```
This lets the expandable section use `name: 'flow_overrides'` and ha-form will nest correctly. The card rendering code needs to access `config.flow_overrides?.flowFromGridHouse` instead of `config.flowFromGridHouse`. This is a small refactor of Phase 3 code that should be part of the config migration.

**Alternative:** Keep fields flat (no sub-object), skip the expandable wrapper, and just list the flow fields at the bottom of the intermediate schema with visual separation via labels. This avoids any type refactoring but loses the expandable grouping.

### Config Migration Pattern
```typescript
// In both card and editor setConfig():
const entities = config.entities as any;
if (entities?.intermediates && Array.isArray(entities.intermediates)) {
  if (!entities.intermediate1 && entities.intermediates[0]) {
    entities.intermediate1 = entities.intermediates[0];
  }
  if (!entities.intermediate2 && entities.intermediates[1]) {
    entities.intermediate2 = entities.intermediates[1];
  }
  delete entities.intermediates;
  console.warn(
    '[energy-flow-card-plus] "entities.intermediates" array is deprecated. ' +
    'Config has been migrated to "entities.intermediate1" / "entities.intermediate2". ' +
    'Please update your YAML.',
  );
}
```

### New Localization Keys (en.json additions)
```json
{
  "editor": {
    "grid_house": "Grid House",
    "grid_main": "Grid Main",
    "intermediate": "Intermediate",
    "flow_overrides": "Flow Overrides",
    "flow_from_grid_house": "Flow from Grid House",
    "flow_from_grid_main": "Flow from Grid Main",
    "enable_grid_main": "Enable Grid Main (MK8)"
  }
}
```

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| `entities.intermediates[]` array | `entities.intermediate1`/`intermediate2` flat fields | Phase 4 (this phase) | ha-form expandable compatibility |
| Single "Grid" expandable | Conditional Grid House + Grid Main | Phase 4 (this phase) | MK8 editor support |

## Open Questions

1. **Flow Overrides expandable nesting**
   - What we know: ha-form expandable sections use `name` to map to config sub-paths. `flowFromGridHouse`/`flowFromGridMain` are currently top-level on `IntermediateDeviceType`.
   - What's unclear: Whether ha-form supports an expandable with empty `name` that doesn't create nesting, or if we need a `flow_overrides` sub-object.
   - Recommendation: Create `flow_overrides` sub-object in the type for clean ha-form mapping. Migrate Phase 3 code to use the nested path. This is the safest approach.

2. **"Enable Grid Main" button implementation**
   - What we know: ha-form doesn't have native "action button" schema type. Boolean toggle is the simplest approach.
   - What's unclear: Whether the toggle state should be derived from config (if `grid_main` exists, toggle is "on") or stored separately.
   - Recommendation: Derive from config. In `_valueChanged`, intercept the toggle: if turned on, create empty `grid_main: {}` in config; if turned off, remove `grid_main`, `intermediate1`, `intermediate2` from config.

3. **Card render code access to intermediates after migration**
   - What we know: Card currently accesses `entities.intermediates[0]` and `entities.intermediates[1]` in render method.
   - What's unclear: Whether to update all render code to use `intermediate1`/`intermediate2` or keep the migration transparent.
   - Recommendation: Update render code to use `intermediate1`/`intermediate2` and remove array access. The migration in `setConfig` ensures old configs work. Keep migration code for backward compat but the card internally uses the new field names.

## Validation Architecture

### Test Framework
| Property | Value |
|----------|-------|
| Framework | Jest (via ts-jest) |
| Config file | `jest.config.js` (implied by `__tests__/` directory) |
| Quick run command | `npx jest __tests__/i18n.test.ts` |
| Full suite command | `npx jest` |

### Phase Requirements -> Test Map
| Req ID | Behavior | Test Type | Automated Command | File Exists? |
|--------|----------|-----------|-------------------|-------------|
| EDIT-01 | grid_house editor section appears | manual-only | N/A - requires HA runtime | N/A |
| EDIT-02 | grid_main editor section appears | manual-only | N/A - requires HA runtime | N/A |
| EDIT-03 | intermediate expandable sections (no drag-drop) | manual-only | N/A - requires HA runtime | N/A |
| EDIT-04 | intermediate form fields work | manual-only | N/A - requires HA runtime | N/A |
| EDIT-05 | intermediate schema has correct fields | unit | `npx jest __tests__/i18n.test.ts -x` | Partial (i18n only) |
| EDIT-06 | MK8 entries visible when grid_main configured | manual-only | N/A - requires HA runtime | N/A |
| L10N-01 | All 15 language files have new keys | unit | `npx jest __tests__/i18n.test.ts -x` | Yes |

### Sampling Rate
- **Per task commit:** `npx jest __tests__/i18n.test.ts -x`
- **Per wave merge:** `npx jest`
- **Phase gate:** Full suite green before `/gsd:verify-work`

### Wave 0 Gaps
- [ ] Add `sv.json` (Swedish) to `__tests__/i18n.test.ts` -- currently untested
- [ ] No schema unit tests exist -- editor schemas are only tested via manual HA interaction (acceptable for ha-form declarative schemas)

## Sources

### Primary (HIGH confidence)
- Direct code analysis of `src/ui-editor/schema/_schema-all.ts` -- entity expandable pattern
- Direct code analysis of `src/ui-editor/schema/individual.ts` -- individual schema template
- Direct code analysis of `src/ui-editor/schema/grid.ts` -- grid schema for reuse
- Direct code analysis of `src/ui-editor/ui-editor.ts` -- editor component structure
- Direct code analysis of `src/energy-flow-card-plus-config.ts` -- EntitiesConfig interface
- Direct code analysis of `src/types.ts` -- IntermediateDeviceType definition
- Direct code analysis of `src/energy-flow-card-plus.ts` -- setConfig migration pattern, intermediate array access
- Direct code analysis of `__tests__/i18n.test.ts` -- existing i18n test structure
- Direct code analysis of `src/localize/languages/en.json` -- existing key structure

## Metadata

**Confidence breakdown:**
- Standard stack: HIGH -- no new libraries needed, all patterns established in codebase
- Architecture: HIGH -- follows existing expandable schema pattern exactly
- Pitfalls: HIGH -- identified from direct code analysis of existing patterns and integration points

**Research date:** 2026-03-08
**Valid until:** 2026-04-08 (stable codebase, no external dependency changes expected)
