# Architecture Patterns

**Domain:** MK8 energy flow visualization extension for Lit 2 Lovelace card
**Researched:** 2026-03-05

## Recommended Architecture

The MK8 extension requires three architectural changes applied to the existing monolithic card:

1. **Replace the overlay SVG flow system with inline SVGs** -- the current `.lines` overlay divs cannot accommodate variable column counts
2. **Introduce adaptive column layout** via `computeFlowGeometry()` -- column count varies depending on whether gridMain/intermediates/individuals are present
3. **Add intermediate device rendering and editor** -- new entity type with its own config, schema, editor component, and rendering slots

These changes are not speculative -- they are a proven pattern already implemented in the sister project `power-flow-card-cascade` and documented in `MIGRATION.md`.

### Component Map (After MK8 Integration)

```
+--------------------------------------------------+
|  EnergyFlowCardPlus (energy-flow-card-plus.ts)    |
|  ~900 lines -> ~1200 lines                        |
|                                                   |
|  Responsibilities:                                |
|  - Config parsing (grid, gridMain, gridHouse,     |
|    solar, battery, home, intermediates,            |
|    individuals, nonFossil)                         |
|  - Energy calculations & derived state            |
|  - Layout orchestration (3-row grid)              |
|  - Inline SVG flow line rendering                 |
|  - Dynamic geometry (leftReach/rightReach)        |
|                                                   |
|  Calls:                                           |
|  - computeFlowGeometry() for column layout        |
|  - Inline SVG paths in spacer divs                |
|  - Circle rendering (inline, not extracted)        |
+--------------------------------------------------+
         |                    |
         v                    v
+------------------+  +-------------------+
| flowGeometry.ts  |  | style.ts          |
| (NEW)            |  | (MODIFIED)        |
|                  |  |                   |
| FlowGeometry     |  | Remove .lines     |
| interface +      |  | overlay CSS       |
| computeFlow      |  | Add flex-shrink,  |
| Geometry()       |  | --row-max-width   |
+------------------+  +-------------------+

+--------------------------------------------------+
|  Editor (ui-editor.ts)                            |
|  (MODIFIED)                                       |
|                                                   |
|  New pages: grid_house, grid_main, intermediate   |
|  Routes to:                                       |
|  - Existing grid schema (for gridHouse)           |
|  - New grid_main schema                           |
|  - New intermediate-devices-editor component      |
+--------------------------------------------------+
         |
         v
+-----------------------------------+  +---------------------------+
| intermediate-devices-editor.ts    |  | intermediate-row-editor.ts|
| (NEW)                             |  | (NEW)                     |
|                                   |  |                           |
| Wrapper: fires config-changed     |  | CRUD list with            |
| for entities.intermediate array   |  | drag-and-drop (sortablejs)|
+-----------------------------------+  | ha-form per device        |
                                       +---------------------------+
```

### Component Boundaries

| Component | Responsibility | Communicates With |
|-----------|---------------|-------------------|
| `energy-flow-card-plus.ts` | All rendering, state management, energy calcs, inline SVG flow lines | `flowGeometry.ts`, `style.ts`, `energy/`, `utils/`, `localize/` |
| `src/utils/flowGeometry.ts` (NEW) | Compute column count, max-width, column index assignments based on hasGridMain and hasRightSection | Called by main card in `render()` |
| `src/style.ts` (MODIFIED) | CSS for card -- remove `.lines` overlay rules, add `flex-shrink: 0`, `--row-max-width` variable | Used by main card |
| `src/types.ts` (MODIFIED) | Add `IntermediateDeviceType`, extend `EntityType` union | Used by all components |
| `src/energy-flow-card-plus-config.ts` (MODIFIED) | Add `grid_main`, `grid_house`, `intermediate[]` to `EntitiesConfig` | Used by all components |
| `src/ui-editor/ui-editor.ts` (MODIFIED) | Add page routing for grid_house, grid_main, intermediate | Renders `intermediate-devices-editor` |
| `src/ui-editor/components/intermediate-devices-editor.ts` (NEW) | Wrapper for intermediate array config | Fires `config-changed` events |
| `src/ui-editor/components/intermediate-row-editor.ts` (NEW) | Sortable CRUD list for intermediate devices | Uses `sortablejs`, `ha-form` |
| `src/ui-editor/schema/intermediate.ts` (NEW) | Form schema for individual intermediate device | Used by `intermediate-row-editor` |
| `src/ui-editor/schema/grid_main.ts` (NEW) | Form schema for gridMain entity | Used by editor |
| `src/localize/languages/*.json` (MODIFIED, all 15) | 5 new editor keys | Used by editor, schema |

## Data Flow

### Current Data Flow (No Changes Needed)

```
HA WebSocket -> SubscribeMixin -> getStatistics() -> this.states
                                                        |
this.hass (injected by HA) ------+                      |
                                 |                      |
this._config (from setConfig) ---+---> render() --------+
                                 |
                                 v
                     Entity state objects (grid, solar, battery, home,
                     individual1, individual2) built in render()
                                 |
                                 v
                     Energy calculations (toHome, toGrid, toBattery, etc.)
                                 |
                                 v
                     SVG flow line rendering + circle rendering
```

### MK8 Data Flow Extensions

The render method gains new entity state objects:

```
this._config.entities.grid      -> gridHouse object  (renamed from grid)
this._config.entities.grid_main -> gridMain object   (new)
this._config.entities.intermediate[0..1] -> intermediateObjs[0..1] (new)
```

**Key calculation additions:**
1. `gridMain.state` = raw utility meter reading (consumption/production)
2. `gridHouse.state` = house meter reading (consumption/production)
3. `intermediate[n].state` = device energy from entity
4. `intermediate[n].flowFromGridHouse` = flow from gridHouse to intermediate (optional explicit entity, otherwise calculated)
5. `intermediate[n].flowFromGridMain` = flow from gridMain to intermediate (optional explicit entity, otherwise calculated)

**Backward compatibility:** When `grid_main` is not configured, the existing `grid` entity works exactly as before. `gridHouse` is an alias for the existing `grid` concept. No migration of existing configs is needed.

### Flow Geometry Data Flow

```
render() start
    |
    v
hasGridMain = !!entities.grid_main
hasRightSection = individual2.has || individual1.has (right-side individuals)
    |
    v
computeFlowGeometry(hasGridMain, hasRightSection)
    |
    v
FlowGeometry {
  numCols: 3-6 (adaptive)
  rowMaxWidth: numCols * 140 - 60
  cols: { nonFossil, gridMain, intermediate, gridHouse, solar, home, rightIndiv }
  hasGridMain: boolean
}
    |
    v
CSS: --row-max-width set on host element
    |
    v
actualRowWidth = Math.min(this._width, geo.rowMaxWidth)
gapBetweenCircles = (actualRowWidth - numCols * 80) / (numCols - 1)
leftReach = -(gapBetweenCircles + 40)
rightReach = 80 + gapBetweenCircles + 40
straightLineLength = rightReach - leftReach
    |
    v
These 3 values used in ALL SVG path `d` attributes
```

### Layout Grid (MK8 Mode Active)

```
Top Row:    [nonFossil]  [intermediate-top]  [spacer]  [solar]     [indiv-right-top]
Middle Row: [gridMain]   [spacer+SVGs]       [grid]    [spacer+SVGs] [home]  [indiv-spacer+SVGs]
Bottom Row: [spacer]     [intermediate-bot]  [spacer]  [battery]   [indiv-right-bot]
```

When gridMain is NOT configured (backward compat):

```
Top Row:    [nonFossil]  [solar]     [individual2 OR individual1]
Middle Row: [grid]       [home]
Bottom Row: [spacer]     [battery]   [individual1 (when both)]
```

### Inline SVG Placement Map

| SVG Location | Contains | Trigger |
|-------------|----------|---------|
| Spacer between gridMain and gridHouse (Col B) | gridMain-to-grid horizontal, gridHouse-to-intermediate curved, gridMain-to-intermediate curved | `gridMain.has` |
| Spacer between grid/solar column and home (Col D) | grid-to-home horizontal, solar-to-home curved, solar-to-grid curved, battery-to-home curved, battery-to-grid curved | Always (when entities exist) |
| Inside solar circle-container (below circle) | solar-to-battery vertical line (bottom half) | `solar.has && battery.has` |
| Inside battery circle-container (above circle) | battery-from-solar vertical line (top half) | `battery.has && solar.has` |
| Spacer for right-individual column (Col F) | individual-to-home curved lines | `hasRightSection` |

### SVG Coordinate System Change

**Before (overlay system):**
- `viewBox="0 0 100 100"` with `preserveAspectRatio="xMidYMid slice"`
- Coordinates in 0-100 unitless space
- `r="1"` for animated dots
- Positioned via CSS absolute positioning with magic-number variables

**After (inline system):**
- `width="80" height="80"` pixel-based SVGs
- `overflow:visible` allows paths to reach beyond SVG boundary
- Coordinates in pixels, dynamically computed from `leftReach`/`rightReach`/`straightLineLength`
- `r="1.75"` for animated dots
- `vector-effect="non-scaling-stroke"` on all paths and circles
- `pointer-events:none` to avoid blocking clicks
- `position:absolute;top:0;left:0` within a `position:relative` spacer div

### Curved Path Formulas (From MIGRATION.md)

```
Solar -> Home:    M45 -80 V-5 A40,40 0 0,0 85 35 H${rightReach}
Solar -> Grid:    M35 -80 V-5 A40,40 0 0,1 -5 35 H${leftReach - 20}
Battery -> Home:  M45 160 V85 A40,40 0 0,1 85 45 H${rightReach}
Battery -> Grid:  M35 160 V85 A40,40 0 0,0 -5 45 H${leftReach - 20}
Grid -> Home:     M${leftReach} 40 h${straightLineLength}
Solar -> Battery: M40 -10 v150 (in solar component, below circle)
Battery <- Solar: M40 40 v-150 (in battery component, above circle)
```

## Patterns to Follow

### Pattern 1: Spacer Div with Positioned SVG

**What:** Flow lines rendered as inline SVGs inside spacer divs that sit between circle containers in the flex row.

**When:** All flow lines between nodes.

**Example:**
```typescript
<div class="spacer" style="position:relative">
  ${condition
    ? html`<svg width="80" height="80"
            style="position:absolute;top:0;left:0;overflow:visible;pointer-events:none">
        <path
          d="M${leftReach} 40 h${straightLineLength}"
          id="grid-to-home"
          class="grid"
          vector-effect="non-scaling-stroke"
        />
        ${energy > 0
          ? svg`<circle r="1.75" class="grid" vector-effect="non-scaling-stroke">
              <animateMotion dur="${duration}s"
                repeatCount="indefinite" calcMode="linear">
                <mpath xlink:href="#grid-to-home" />
              </animateMotion>
            </circle>`
          : ""}
      </svg>`
    : ""}
</div>
```

**Why:** Eliminates the fragile absolute-positioned overlay system. SVG coordinates respond to actual layout dimensions because they are computed from measured card width.

### Pattern 2: Backward-Compatible Config Extension

**What:** New config fields (`grid_main`, `intermediate`) are opt-in. The existing `grid` field maps to `gridHouse` when `grid_main` is present, or behaves exactly as before when `grid_main` is absent.

**When:** All config changes.

**Example:**
```typescript
// In setConfig or render:
const hasGridMain = !!entities.grid_main?.entity;
// When hasGridMain is false, grid works exactly as before
// When hasGridMain is true, grid becomes gridHouse
```

### Pattern 3: Column Index Computation

**What:** `computeFlowGeometry()` returns column indices for each node type, with `-1` for absent columns. This drives both CSS layout and SVG coordinate math.

**When:** Every render cycle (cheap computation, no need to memoize).

### Pattern 4: svg Tagged Template for Animated Dots

**What:** Use `svg` (not `html`) tagged template literal for SVG child elements like `<circle>` inside `<svg>`.

**When:** Any animated dot rendering.

**Example:**
```typescript
import { html, svg } from "lit";
// html`<svg>...</svg>` for the container
// svg`<circle>...</circle>` for children inside SVG
```

## Anti-Patterns to Avoid

### Anti-Pattern 1: Overlay SVG Flow Lines

**What:** Absolutely-positioned `.lines` divs with `viewBox="0 0 100 100"` SVGs floating over the card content.

**Why bad:** Cannot accommodate variable column counts. Requires fragile magic-number CSS variables (`--lines-svg-not-flat-line-height`, etc.) that break at different card widths. Requires `isCardWideEnough` branching. The entire `classMap` system for `high`, `flat-line`, `multi-individual` becomes unmanageable with MK8 columns.

**Instead:** Inline SVGs in spacer divs with pixel coordinates computed from `computeFlowGeometry()`.

### Anti-Pattern 2: Extracting Circle Rendering to Separate Components

**What:** Moving circle containers to separate `.ts` component files.

**Why bad:** The sister project `power-flow-card-cascade` has component files (`solar.ts`, `battery.ts`, etc.) because it already had that structure before MK8. This project does NOT have that structure -- all rendering is inline in the main card. Extracting components now would be a separate refactor unrelated to MK8 and would increase the scope dramatically.

**Instead:** Keep circle rendering inline in the main card's `render()` method. The MK8 changes are about layout restructuring and SVG replacement, not component extraction.

### Anti-Pattern 3: Lazy-Loading MK8 Code

**What:** Dynamic imports or code splitting for MK8-specific rendering.

**Why bad:** The card outputs a single JS file (Rollup, no code splitting). The MK8 code is ~200 lines of additional template + `flowGeometry.ts`. Not worth the complexity.

**Instead:** Ship everything in the single bundle. The size increase is minimal.

## Suggested Build Order

Dependencies flow in this order -- each layer depends on the one above it:

### Layer 1: Foundation (No Rendering Changes)

**Files:** `src/types.ts`, `src/energy-flow-card-plus-config.ts`, `src/utils/flowGeometry.ts`

1. Add `IntermediateDeviceType` to `src/types.ts`
2. Extend `EntityType` union with intermediate types
3. Add `grid_main?`, `intermediate?` to `EntitiesConfig` in config file
4. Create `src/utils/flowGeometry.ts` with `FlowGeometry` interface and `computeFlowGeometry()` function

**Rationale:** Pure type/utility work with no visual impact. Can be tested in isolation.

### Layer 2: SVG System Replacement

**Files:** `src/energy-flow-card-plus.ts` (render method), `src/style.ts`

1. Remove the overlay `.lines` divs and all their SVG content from the end of the render template
2. Remove all `.lines` CSS rules from `src/style.ts`
3. Remove `isCardWideEnough` variable and related CSS property setting
4. Restructure the middle row to include spacer divs with inline SVGs
5. Add inline vertical SVGs for solar-battery connection (inside the existing solar and battery circle containers)
6. Add `flex-shrink: 0` to `.circle-container` and `.spacer`
7. Set `--row-max-width` CSS variable from `computeFlowGeometry()`
8. Compute `leftReach`, `rightReach`, `straightLineLength` from actual card width

**Rationale:** This is the hardest and riskiest change. Do it BEFORE adding MK8 entities so you can verify the existing layout still works correctly with the new SVG system. The MIGRATION.md provides exact path coordinates.

**Testing gate:** Existing single-grid configs must render identically after this change.

### Layer 3: MK8 Entity Rendering

**Files:** `src/energy-flow-card-plus.ts` (render method)

1. Add `gridMain` entity state object construction (similar to existing `grid`)
2. Add `intermediateObjs` array construction (similar to `getIndividualObject`)
3. Add energy calculations for gridMain-to-gridHouse, gridMain-to-intermediate, gridHouse-to-intermediate
4. Extend `computeFlowGeometry()` call with actual `hasGridMain`
5. Add column slots in the three-row layout for gridMain, intermediate-top, intermediate-bottom
6. Add intermediate circle rendering
7. Add SVG flow lines in the gridMain-gridHouse spacer div
8. Add `newDur` entries for intermediate flows

**Rationale:** Building on the inline SVG foundation from Layer 2, now add the new entities.

### Layer 4: Editor

**Files:** `src/ui-editor/`, `src/localize/languages/*.json`

1. Create `src/ui-editor/schema/intermediate.ts`
2. Create `src/ui-editor/schema/grid_main.ts` (or reuse grid schema pattern)
3. Register schemas in `_schema-all.ts`
4. Create `src/ui-editor/components/intermediate-devices-editor.ts`
5. Create `src/ui-editor/components/intermediate-row-editor.ts`
6. Add `grid_house`, `grid_main`, `intermediate` page types to editor config page union
7. Add page routing in `ui-editor.ts`
8. Add 5 localization keys to all 15 language files

**Rationale:** Editor is independent of rendering. Can be built in parallel with Layer 3, or after it. Users can also configure via YAML without the editor.

### Dependency Graph

```
Layer 1 (Types + Geometry)
    |
    v
Layer 2 (SVG Replacement)  <-- Riskiest. Test thoroughly before proceeding.
    |
    v
Layer 3 (MK8 Entities)     <-- Depends on Layer 2's inline SVG infrastructure
    |
Layer 4 (Editor)            <-- Can start after Layer 1, parallel with Layer 2/3
```

## Scalability Considerations

| Concern | Current (2 individuals) | After MK8 (2 individuals + 2 intermediates) | Future |
|---------|-------------------------|---------------------------------------------|--------|
| Column count | 3-4 | 3-6 | Fixed at max 6 by `computeFlowGeometry()` |
| SVG paths | 6 overlay SVGs | ~12 inline SVGs | Each new connection type adds 1 SVG path |
| Render complexity | ~300 lines of template | ~500 lines of template | Consider component extraction if it grows past 600 |
| Config validation | `superstruct` | `superstruct` with intermediate array | No change needed |
| Bundle size | ~50KB gzipped | ~55KB gzipped (estimate) | Single file, no splitting available |

## Key Risks

1. **SVG coordinate accuracy**: The path formulas from MIGRATION.md are for `power-flow-card-cascade` which uses 80px circles. This project also uses 80px circles (`width: 80px; height: 80px` in `.circle`), so coordinates should transfer directly. Verify with visual testing.

2. **Card width measurement**: The existing `this._width` (from `get-element-width.ts`) is used for responsive behavior. The new geometry system depends on this being accurate. The existing `ResizeObserver` pattern should work.

3. **Energy calculation correctness for MK8**: The intermediate energy flow calculations (how much comes from gridMain vs gridHouse) need careful implementation. The sister project has working calculations to reference.

## Sources

- `MIGRATION.md` in project root -- PRIMARY source, documents exact changes from sister project (HIGH confidence)
- `src/energy-flow-card-plus.ts` -- current main card implementation (HIGH confidence, direct code reading)
- `src/style.ts` -- current CSS showing overlay `.lines` system (HIGH confidence, direct code reading)
- `.planning/codebase/ARCHITECTURE.md` -- current architecture analysis (HIGH confidence)
- `.planning/PROJECT.md` -- project requirements and constraints (HIGH confidence)

---

*Architecture analysis: 2026-03-05*
