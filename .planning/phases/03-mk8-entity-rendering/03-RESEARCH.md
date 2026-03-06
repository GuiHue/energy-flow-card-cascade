# Phase 3: MK8 Entity Rendering - Research

**Researched:** 2026-03-06
**Domain:** LitElement custom card -- MK8 metering layout, energy calculations, inline SVG flow lines
**Confidence:** HIGH

## Summary

Phase 3 adds the MK8 metering topology to the energy flow card: a dual-grid setup with gridMain (utility meter Z1) and gridHouse (house meter Z2), plus up to 2 intermediate consumers (e.g., heat pump, wallbox) positioned between the two grid meters. The existing codebase from Phases 1-2 provides all foundational patterns: inline SVG flow lines in spacer divs, `computeFlowGeometry()` designed for expansion, entity state object construction, and `handleAction()` for tap interactions.

The primary technical challenge is expanding the 3-4 column layout to a 5-6 column layout while maintaining backward compatibility when `grid_main` is not configured. The energy calculation chain (lines 600-810) is the riskiest area -- it has zero unit tests today and must be extended for intermediate flow calculations. The CONTEXT.md decision to extract energy calculations into testable pure functions directly addresses this risk.

**Primary recommendation:** Structure implementation as: (1) config types + schema validation, (2) `computeFlowGeometry` expansion + energy calculation extraction with unit tests, (3) gridMain/gridHouse entity state objects + rendering, (4) intermediate entity state objects + circle rendering + flow lines, (5) backward compatibility verification.

<user_constraints>
## User Constraints (from CONTEXT.md)

### Locked Decisions
- Existing `entities.grid` is repurposed as gridHouse internally. When `entities.grid_main` is configured, grid acts as the house meter
- `entities.grid_main` is a new config field added alongside existing `grid`
- No config migration needed -- existing configs work unchanged since they already define `grid`
- gridMain gets full parity with grid config options (consumption/production entities, power_outage, secondary_info, color_circle, colors)
- gridHouse retains production (return-to-grid) support even when gridMain is present
- Default icons differ: gridHouse = `mdi:home-lightning-bolt`, gridMain = `mdi:transmission-tower` (both user-overridable)
- Default names: localized "Grid" (gridHouse) and "Grid Main" (gridMain)
- Array field `entities.intermediates` with max 2 items
- Each intermediate supports full parity with `IndividualDeviceType`
- Per-flow entity overrides: `flowFromGridHouse` and `flowFromGridMain` (camelCase)
- Other intermediate fields follow existing snake_case convention
- Default calculation: total intermediate consumption = gridMain - gridHouse
- When flow overrides provided, use those sensor values instead
- Measurement drift: display each intermediate's entity value as-is, don't force-balance
- Intermediates can receive energy from any source, not restricted to grid-only topology
- Extract energy calculation logic into testable pure function(s) with comprehensive unit tests
- Full MK8 layout is 6 columns, 3 rows (see CONTEXT.md for exact grid)
- nonFossil sits above gridMain in Col1
- gridHouse gets its own column (Col3), separate from solar/battery (Col4)
- Non-MK8 layout stays unchanged
- Col2 spacer hosts gridMain->gridHouse horizontal + intermediate curved lines
- Curved path geometry reuses same SVG arc pattern (A40,40 0 0,0/1) as existing
- Intermediate slots: index 1 = top slot, index 0 = bottom slot

### Claude's Discretion
- Exact SVG path `d` attribute values for intermediate curves
- How to structure the extracted energy calculation pure functions
- CSS custom property naming for intermediate and gridMain colors
- How `computeFlowGeometry` returns column indices for the expanded layout
- Circle rendering component structure (inline in main render vs extracted helper)

### Deferred Ideas (OUT OF SCOPE)
None -- discussion stayed within phase scope
</user_constraints>

<phase_requirements>
## Phase Requirements

| ID | Description | Research Support |
|----|-------------|-----------------|
| MK8-01 | Add gridMain entity type (Z1) with circle, icon, state display | Grid state object pattern (line 417), grid circle rendering (line 1402), grid schema for config parity |
| MK8-02 | Add gridHouse entity type (Z2) -- repurpose existing grid entity | Existing `grid` object is the template; default icon changes to `mdi:home-lightning-bolt` when gridMain present |
| MK8-03 | Add intermediate entity array (max 2) in config | `IndividualDeviceType` in types.ts (line 185) is the base type; `EntitiesConfig` gets `intermediates` array field |
| MK8-04 | Render intermediate circles in top/bottom slots between grid meters | `getIndividualObject` pattern (line 545) for state objects; MIGRATION.md intermediate.ts component pattern |
| MK8-05 | Render flow lines from gridHouse to each intermediate (curved) | Existing curved SVG pattern (solar->home at line 1484); arc command `A40,40 0 0,0/1`; spacer div pattern |
| MK8-06 | Render flow lines from gridMain to each intermediate (curved) | Same SVG arc pattern; Col2 spacer hosts these; mirror of gridHouse curves |
| MK8-07 | Render horizontal flow line gridMain to gridHouse | Existing grid->home horizontal pattern (line 1467): `M${leftReach} 40 h${straightLineLength}` |
| MK8-08 | Energy calculation logic for intermediate flows | Extract lines 600-810 to pure function; extend with gridMain-gridHouse delta for intermediate totals |
| MK8-09 | Secondary info display on intermediate circles | `generalSecondarySpan` / `individualSecondarySpan` pattern (line 1148); `SecondaryInfoType` in types.ts |
| MK8-10 | Per-flow entity overrides (flowFromGridHouse, flowFromGridMain) | Override calculation: when provided, read sensor value instead of derived value |
| MK8-11 | Tap actions on intermediate entities | `handleAction()` in handle-actions.ts; existing click/keyDown handlers on circle divs |
| MK8-12 | No gridMain = single grid backward compat | `computeFlowGeometry` returns 3-4 cols when `!hasGridMain`; all MK8 rendering gated on `gridMain.has` |
</phase_requirements>

## Standard Stack

### Core
| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| lit | ^2.2.2 | Web component framework | Already in use; `html`, `svg` tagged templates, `@customElement` |
| superstruct | ^1.0.3 | Config validation | Already in use for schema validation in `_schema-all.ts` |
| custom-card-helpers | ^1.9.0 | HA integration | Already in use; `HomeAssistant`, `fireEvent`, action handling |

### Supporting
| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| jest | ^29.7 | Unit testing | Energy calculation tests, computeFlowGeometry tests |
| @jest/globals | ^29.7.0 | Test framework types | Already installed as devDependency |

### Alternatives Considered
None -- all libraries already in the project. No new dependencies needed.

## Architecture Patterns

### Recommended Implementation Structure

```
src/
  types.ts                          # Add IntermediateType, extend EntityType union
  energy-flow-card-plus-config.ts   # Add grid_main, intermediates to EntitiesConfig
  utils/
    computeFlowGeometry.ts          # Expand for hasGridMain + intermediateCount
    computeEnergyFlows.ts           # NEW: extracted pure energy calculation functions
  energy-flow-card-plus.ts          # gridMain/gridHouse state objects, intermediate rendering, flow lines
  style.ts                          # gridMain + intermediate CSS custom properties
  ui-editor/schema/
    _schema-all.ts                  # Add grid_main to cardConfigStruct entities
__tests__/
  computeFlowGeometry.test.ts       # Expand for new signatures
  computeEnergyFlows.test.ts        # NEW: comprehensive energy calculation tests
```

### Pattern 1: Entity State Object Construction

**What:** Each entity (grid, solar, battery, home, individuals) is built as a local object in render() with standardized fields: `has`, `state`, `icon`, `name`, `color`, `secondary`, `mainEntity`.
**When to use:** gridMain and intermediate entities follow this exact pattern.
**Example:**

```typescript
// Source: existing grid object pattern at line 417 of energy-flow-card-plus.ts
const gridMain = {
  entity: entities.grid_main?.entity,
  has: entities?.grid_main?.entity !== undefined,
  hasReturnToGrid: !!entities.grid_main?.entity?.production,
  state: {
    fromGrid: 0,
    toGrid: initialNumericState,
  },
  // ... power_outage, icon, name, color, secondary fields
  // Same structure as existing grid object but with gridMain-specific defaults
  icon: this.computeFieldIcon(entities.grid_main, 'mdi:transmission-tower'),
  name: this.computeFieldName(entities.grid_main, 'Grid Main'),
};
```

### Pattern 2: Inline SVG Flow Lines in Spacer Divs

**What:** Flow lines are `<svg>` elements inside spacer divs with `position:relative`. SVGs use `position:absolute;overflow:visible` to reach adjacent circles.
**When to use:** All MK8 flow lines (gridMain->gridHouse horizontal, intermediate curves).
**Example:**

```typescript
// Source: existing grid->home horizontal pattern at line 1463
<div class="spacer" style="position:relative">
  ${gridMain.has && this.showLine(gridMain.state.fromGrid)
    ? html`<svg width="80" height="80"
        style="position:absolute;top:0;left:0;overflow:visible;pointer-events:none">
        <path d="M${leftReach} 40 h${straightLineLength}"
          id="${this._svgId('grid-main-to-house')}"
          class="grid"
          vector-effect="non-scaling-stroke" />
        ${gridMain.state.fromGrid
          ? svg`<circle r="1.75" class="grid" vector-effect="non-scaling-stroke">
              <animateMotion dur="${newDur.gridMainToHouse}s"
                repeatCount="indefinite" calcMode="linear">
                <mpath href="#${this._svgId('grid-main-to-house')}" />
              </animateMotion>
            </circle>`
          : ''}
      </svg>`
    : ''}
</div>
```

### Pattern 3: Curved SVG Paths for Diagonal Flows

**What:** SVG arc commands create 90-degree curves between circles in different rows/columns.
**When to use:** Intermediate-to-gridMain and intermediate-to-gridHouse flow lines.
**Example:**

```typescript
// Source: existing solar->home curve at line 1484
// Down from top, curve right: M47 -80 V-5 A40,40 0 0,0 87 35 H${rightReach}
// Down from top, curve left:  M37 -80 V-5 A40,40 0 0,1 -3 35 H${leftReach - 20}
// Up from bottom, curve right: M47 160 V85 A40,40 0 0,1 87 45 H${rightReach}
// Up from bottom, curve left:  M37 160 V85 A40,40 0 0,0 -3 45 H${leftReach - 20}

// For intermediates in Col2 spacer:
// Top slot (index 1) to gridHouse (right): curve from top-right down to middle-right
// Top slot (index 1) to gridMain (left): curve from top-left down to middle-left
// Bottom slot (index 0) to gridHouse (right): curve from bottom-right up to middle-right
// Bottom slot (index 0) to gridMain (left): curve from bottom-left up to middle-left
```

### Pattern 4: `computeFlowGeometry` Expansion

**What:** Expand to accept `hasGridMain` and intermediate count, returning column indices.
**When to use:** Determines layout width and column assignments.
**Example:**

```typescript
// Expanded signature per MIGRATION.md and CONTEXT.md
export interface FlowGeometry {
  numCols: number;
  rowMaxWidth: number;
  // Column indices could be returned or computed inline
}

export function computeFlowGeometry(
  hasGridMain: boolean,
  hasIndividuals: boolean,
): FlowGeometry {
  // Non-MK8: 3 cols (no indiv) or 4 cols (with indiv)
  // MK8:     5 cols (no indiv) or 6 cols (with indiv)
  // Col layout when MK8:
  //   Col1: gridMain/nonFossil
  //   Col2: spacer (intermediate flow lines)
  //   Col3: gridHouse
  //   Col4: spacer + solar/battery (existing)
  //   Col5: home + individuals
  //   Col6: more individuals (if 4)
  const baseCols = hasGridMain ? 5 : 3;
  const numCols = baseCols + (hasIndividuals ? 1 : 0);
  const rowMaxWidth = numCols * 140 - 60;
  return { numCols, rowMaxWidth };
}
```

### Pattern 5: Energy Calculation Extraction

**What:** Extract the energy flow calculation chain from render() into pure functions.
**When to use:** All energy balance calculations between entities.
**Example:**

```typescript
// NEW: src/utils/computeEnergyFlows.ts
export interface EnergyInputs {
  gridConsumption: number;       // grid.state.fromGrid
  gridProduction: number | null; // grid.state.toGrid
  solarTotal: number | null;
  batteryIn: number;             // toBattery
  batteryOut: number;            // fromBattery
  individual1: number;
  individual2: number;
  // MK8 additions:
  gridMainConsumption?: number;  // gridMain.state.fromGrid (when MK8)
  gridMainProduction?: number | null;
  intermediates?: Array<{
    entityValue: number;
    flowFromGridHouse?: number;   // override sensor value
    flowFromGridMain?: number;    // override sensor value
  }>;
}

export interface EnergyOutputs {
  solar: { toHome: number; toGrid: number; toBattery: number };
  battery: { toHome: number; toGrid: number; toGridFromGrid: number };
  grid: { toBattery: number; toHome: number };
  home: { total: number };
  // MK8 additions:
  intermediates?: Array<{
    flowFromGridHouse: number;
    flowFromGridMain: number;
    total: number;
  }>;
}

export function computeEnergyFlows(inputs: EnergyInputs): EnergyOutputs {
  // Pure function, no side effects, fully testable
  // Port logic from lines 600-810 of main card
}
```

### Anti-Patterns to Avoid
- **Modifying existing grid object shape when gridMain absent:** The existing `grid` object must remain identical in structure and behavior when `grid_main` is not configured. Gate all MK8 logic on `gridMain.has`.
- **Inline energy calculations in render():** Extract to pure functions. The existing 200-line calculation chain is already fragile; extending it inline increases risk.
- **Using `html` for SVG child elements:** Animated `<circle>` elements with `<animateMotion>` must use `svg` tagged template. Path elements in spacer SVGs use `html` context. This was a Phase 2 lesson (02-03 decision).
- **Hardcoded column widths:** Use `computeFlowGeometry` and CSS `--row-max-width` variable. Never hardcode pixel values for layout widths.

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| Config validation | Custom validation | superstruct `optional(any())` in `cardConfigStruct` | Existing pattern; add `grid_main` and `intermediates` entries |
| Tap action dispatch | Custom event handling | `handleAction()` from `handle-actions.ts` | Already handles tap/hold/double-tap with confirmation, navigation, service calls |
| Entity state reading | Direct `hass.states` access | `this.getEntityStateWatthours()`, `this.getEntityState()` | Existing methods handle unit conversion, array entities, error states |
| Secondary info display | Custom secondary spans | `generalSecondarySpan()` / `individualSecondarySpan()` patterns | Already handle template rendering, display_zero, color_value |
| Icon/name resolution | Custom field resolution | `this.computeFieldIcon()`, `this.computeFieldName()` | Handle use_metadata, fallback defaults, localization |
| SVG ID scoping | Inline IDs | `this._svgId('name')` | Prevents ID collisions when multiple cards on same dashboard |
| Flow rate animation | Custom duration calc | `this.circleRate()`, `this.additionalCircleRate()` | Existing methods compute dot animation speed from power values |

**Key insight:** Nearly all rendering infrastructure exists. The work is wiring new entity types into existing patterns, not inventing new patterns.

## Common Pitfalls

### Pitfall 1: mpath href ID Resolution Failure
**What goes wrong:** Animated dots don't move along paths. SVG `<animateMotion>` with `<mpath href>` fails silently.
**Why it happens:** Path elements rendered in `svg` context or circle elements rendered in `html` context. The `href` attribute can't resolve IDs across template literal boundaries.
**How to avoid:** Path elements in `html` tagged template, animated circles in `svg` tagged template. Each flow line gets its own `<svg>` element (not shared). This was the key lesson from Phase 2 plan 02-03.
**Warning signs:** Dots appear but stay stationary; no console errors.

### Pitfall 2: Backward Compatibility Regression in Energy Calculations
**What goes wrong:** Existing single-grid configs show wrong values after MK8 code is added.
**Why it happens:** Energy calculation chain has interdependencies (solar.state.toHome depends on grid.state.toGrid which depends on battery state). Adding gridMain branches without proper gating corrupts the existing calculation flow.
**How to avoid:** Extract existing calculations first, write tests that capture current behavior exactly, then extend. All MK8 calculation branches gated on `gridMain.has`.
**Warning signs:** Non-MK8 configs showing different values than before Phase 3.

### Pitfall 3: Layout Collapse at Narrow Widths
**What goes wrong:** 6-column MK8 layout overflows or circles overlap on narrow cards.
**Why it happens:** Each circle is 80px + gap. 6 columns at 80px + gaps = 620px minimum before `flex-shrink:0` prevents shrinking.
**How to avoid:** `computeFlowGeometry` correctly computes `rowMaxWidth` (6*140-60 = 780px). The card already handles this via `max-width` CSS. Test at various card widths.
**Warning signs:** Circles overlapping, spacer divs collapsing to 0 width.

### Pitfall 4: CSS Custom Property Naming Collisions
**What goes wrong:** gridMain colors affect existing grid circle colors or vice versa.
**Why it happens:** Existing grid uses `--circle-grid-color`, `--icon-grid-color`, `--energy-grid-consumption-color`. If gridMain reuses these names, both circles change together.
**How to avoid:** Use distinct CSS custom property names for gridMain: `--circle-grid-main-color`, `--icon-grid-main-color`, `--energy-grid-main-consumption-color`. When gridMain is present, gridHouse keeps existing grid property names.
**Warning signs:** Both grid circles showing the same color when they should differ.

### Pitfall 5: Intermediate Array Index Confusion
**What goes wrong:** Top and bottom intermediate slots are swapped.
**Why it happens:** CONTEXT.md specifies index 1 = top slot, index 0 = bottom slot, which is counterintuitive.
**How to avoid:** Follow MIGRATION.md convention exactly. Top row renders `intermediates[1]`, bottom row renders `intermediates[0]`.
**Warning signs:** Config with single intermediate appears in wrong position.

### Pitfall 6: Forgetting to Update cardConfigStruct
**What goes wrong:** Config with `grid_main` or `intermediates` fails superstruct validation in setConfig.
**Why it happens:** `_schema-all.ts` `cardConfigStruct` has explicit entity field list. New fields must be added.
**How to avoid:** Add `grid_main: optional(any())` and `intermediates: optional(any())` to the `entities` object in `cardConfigStruct`.
**Warning signs:** Card shows error immediately when config includes new fields.

## Code Examples

### Entity State Object for gridMain (follows grid pattern)

```typescript
// Source: grid object at line 417 of energy-flow-card-plus.ts
// gridMain follows identical structure
const gridMain = {
  entity: entities.grid_main?.entity,
  has: entities?.grid_main?.entity !== undefined,
  hasReturnToGrid: !!entities.grid_main?.entity?.production,
  state: {
    fromGrid: 0,
    toGrid: initialNumericState,
  },
  powerOutage: {
    has: this.hasField(entities.grid_main?.power_outage, true),
    isOutage: /* same pattern as grid */,
    icon: entities.grid_main?.power_outage?.icon_alert || 'mdi:transmission-tower-off',
    name: entities.grid_main?.power_outage?.label_alert ?? html`Power<br />Outage`,
  },
  icon: this.computeFieldIcon(entities.grid_main, 'mdi:transmission-tower'),
  name: this.computeFieldName(entities.grid_main, 'Grid Main'),
  mainEntity: /* same resolution pattern as grid */,
  color: { /* same structure as grid.color */ },
  secondary: { /* same structure as grid.secondary */ },
};
```

### Intermediate Entity State Object (follows individual pattern)

```typescript
// Source: getIndividualObject at line 545 of energy-flow-card-plus.ts
const getIntermediateObject = (config: IntermediateConfigType, index: number) => ({
  entity: config?.entity,
  mainEntity: Array.isArray(config?.entity) ? config?.entity[0] : (config?.entity as string | undefined),
  has: config?.entity !== undefined,
  displayZero: config?.display_zero,
  displayZeroTolerance: config?.display_zero_tolerance,
  state: initialNumericState,
  icon: this.computeFieldIcon(config, index === 0 ? 'mdi:heat-pump' : 'mdi:ev-station'),
  name: this.computeFieldName(config, `Intermediate ${index + 1}`),
  color: config?.color,
  unit: config?.unit_of_measurement,
  unit_white_space: config?.unit_white_space,
  decimals: config?.decimals,
  invertAnimation: config?.inverted_animation || false,
  showDirection: config?.show_direction || false,
  flowFromGridHouse: config?.flowFromGridHouse,
  flowFromGridMain: config?.flowFromGridMain,
  secondary: { /* same pattern as individual secondary */ },
});
```

### Config Type Extension

```typescript
// Source: EntitiesConfig in energy-flow-card-plus-config.ts
export interface EntitiesConfig {
  // ... existing fields ...
  grid_main?: baseConfigEntity & {
    entity?: {
      consumption?: baseEntity;
      production?: baseEntity;
    };
    power_outage?: gridPowerOutage;
    secondary_info?: SecondaryInfoType;
    color_circle?: boolean | 'production' | 'consumption';
    color?: ComboEntity;
  };
  intermediates?: IntermediateDeviceType[];
}

// New type based on IndividualDeviceType with flow overrides
export type IntermediateDeviceType = IndividualDeviceType & {
  flowFromGridHouse?: string;  // entity ID for override sensor
  flowFromGridMain?: string;   // entity ID for override sensor
};
```

### Intermediate Energy Calculation

```typescript
// Default: derive from gridMain - gridHouse
if (gridMain.has && intermediateObjs.some(i => i.has)) {
  const totalIntermediateFromDefault = gridMain.state.fromGrid - grid.state.fromGrid;

  for (const intermediate of intermediateObjs) {
    if (!intermediate.has) continue;

    // Use override sensors if provided, otherwise use entity value as-is
    if (intermediate.flowFromGridHouse) {
      intermediate.flowFromGridHouseValue = this.getEntityStateWatthours(intermediate.flowFromGridHouse);
    }
    if (intermediate.flowFromGridMain) {
      intermediate.flowFromGridMainValue = this.getEntityStateWatthours(intermediate.flowFromGridMain);
    }

    // Display raw entity value (don't force-balance per CONTEXT.md decision)
    intermediate.state = this.getEntityStateWatthours(intermediate.entity);
  }
}
```

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| Overlay SVG flow lines | Inline SVG in spacer divs | Phase 2 (completed) | All new flow lines use inline pattern |
| 3-4 column fixed layout | Dynamic column count via computeFlowGeometry | Phase 2 (completed) | MK8 extends to 5-6 columns |
| Energy calcs inline in render | Extracted pure functions with tests | Phase 3 (this phase) | Enables safe extension and regression testing |

**Current state of codebase:**
- Phase 1 complete: type cleanup, SVG ID scoping, CSS typo fixes
- Phase 2 complete: inline SVG migration, computeFlowGeometry, flow coordinate computation
- Main card file: ~1837 lines (will grow ~200-400 lines for MK8)
- Test files: 3 existing (`computeFlowGeometry.test.ts`, `i18n.test.ts`, `style-cleanup.test.ts`)
- Test framework: Jest 29 with `@jest/globals`, ts-jest implicit via babel preset

## Open Questions

1. **gridHouse icon behavior when gridMain is absent**
   - What we know: When gridMain is NOT configured, existing grid behavior is unchanged (icon = `mdi:transmission-tower`)
   - What's unclear: Does the icon for `entities.grid` change to `mdi:home-lightning-bolt` only when `grid_main` IS configured? CONTEXT.md says default icons differ but doesn't explicitly state the conditional logic
   - Recommendation: Change grid default icon to `mdi:home-lightning-bolt` ONLY when `gridMain.has` is true. When `gridMain.has` is false, grid keeps `mdi:transmission-tower`. This preserves backward compat

2. **nonFossil column placement in MK8**
   - What we know: nonFossil sits above gridMain in Col1 per CONTEXT.md
   - What's unclear: nonFossil's vertical flow line currently connects down to grid in the same column. In MK8 layout, it should connect to gridMain (Col1), not gridHouse (Col3)
   - Recommendation: When `gridMain.has`, the nonFossil vertical line connects to gridMain circle below it (same column). The nonFossil percentage may need recalculation based on gridMain values instead of gridHouse

3. **`computeFlowCoords` for Col2 spacer**
   - What we know: `leftReach` and `rightReach` are computed for one spacer between adjacent circles
   - What's unclear: Col2 spacer (between gridMain and gridHouse) has 2 columns of gap (gridMain-spacer-gridHouse). Do we need separate reach values for this wider spacer?
   - Recommendation: For the Col2 spacer, intermediate curves need to reach one column width to the left (gridMain) and one to the right (gridHouse). The existing `computeFlowCoords` may need a variant or the intermediate SVG paths can compute coordinates based on column width directly

## Validation Architecture

### Test Framework
| Property | Value |
|----------|-------|
| Framework | Jest 29.7 |
| Config file | `jest.config.ts` |
| Quick run command | `pnpm test` |
| Full suite command | `pnpm test` |

### Phase Requirements -> Test Map
| Req ID | Behavior | Test Type | Automated Command | File Exists? |
|--------|----------|-----------|-------------------|-------------|
| MK8-01 | gridMain entity type with circle/icon/state | manual | Visual verification in HA dashboard | N/A |
| MK8-02 | gridHouse repurpose of existing grid | manual | Visual verification -- existing configs unchanged | N/A |
| MK8-03 | Intermediate entity array config | unit | `pnpm test -- --testPathPattern computeFlowGeometry` | Partial (geometry only) |
| MK8-04 | Intermediate circle rendering | manual | Visual verification in HA dashboard | N/A |
| MK8-05 | Flow lines gridHouse to intermediate | manual | Visual verification | N/A |
| MK8-06 | Flow lines gridMain to intermediate | manual | Visual verification | N/A |
| MK8-07 | Horizontal flow gridMain to gridHouse | manual | Visual verification | N/A |
| MK8-08 | Energy calculation logic | unit | `pnpm test -- --testPathPattern computeEnergyFlows` | No -- Wave 0 |
| MK8-09 | Secondary info on intermediates | manual | Visual verification | N/A |
| MK8-10 | Per-flow entity overrides | unit | `pnpm test -- --testPathPattern computeEnergyFlows` | No -- Wave 0 |
| MK8-11 | Tap actions on intermediates | manual | Visual verification / interaction test | N/A |
| MK8-12 | Backward compat without gridMain | unit + manual | `pnpm test` + visual verification | Partial -- Wave 0 |

### Sampling Rate
- **Per task commit:** `pnpm test`
- **Per wave merge:** `pnpm test && pnpm typecheck`
- **Phase gate:** Full suite green + visual verification of MK8 and non-MK8 configs

### Wave 0 Gaps
- [ ] `__tests__/computeEnergyFlows.test.ts` -- covers MK8-08, MK8-10, MK8-12 (energy calculations)
- [ ] Update `__tests__/computeFlowGeometry.test.ts` -- covers MK8-03 column expansion (add hasGridMain parameter tests)
- [ ] `__tests__/energyCalcBackwardCompat.test.ts` -- snapshot of existing energy calculation behavior before MK8 changes (covers MK8-12)

## Sources

### Primary (HIGH confidence)
- Source code analysis of `src/energy-flow-card-plus.ts` (1837 lines) -- entity state construction, energy calculations, rendering patterns
- Source code analysis of `src/types.ts` -- `IndividualDeviceType`, `EntityType`, `baseConfigEntity`
- Source code analysis of `src/energy-flow-card-plus-config.ts` -- `EntitiesConfig` interface
- Source code analysis of `src/utils/computeFlowGeometry.ts` -- current geometry API
- Source code analysis of `src/handle-actions.ts` -- action dispatch pattern
- Source code analysis of `src/style.ts` -- CSS custom properties
- Source code analysis of `src/ui-editor/schema/_schema-all.ts` -- superstruct validation
- `MIGRATION.md` in project root -- sister project blueprint for all MK8 patterns
- `03-CONTEXT.md` -- locked implementation decisions from discussion phase

### Secondary (MEDIUM confidence)
- MIGRATION.md SVG path coordinates (from sister project `power-flow-card-cascade`) -- path `d` values may need adjustment for this card's exact circle sizes and spacing

### Tertiary (LOW confidence)
- None

## Metadata

**Confidence breakdown:**
- Standard stack: HIGH -- all libraries already in project, no new dependencies
- Architecture: HIGH -- patterns directly derived from existing codebase and MIGRATION.md blueprint
- Pitfalls: HIGH -- Phase 2 lessons documented in STATE.md, energy calculation risks identified in STATE.md blockers
- Energy calculations: MEDIUM -- extraction strategy is sound but exact intermediate flow math needs validation during implementation

**Research date:** 2026-03-06
**Valid until:** 2026-04-06 (stable -- no external dependency changes expected)
