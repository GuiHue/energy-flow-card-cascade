# Migration Guide: Inline SVG Flow Lines & Editor Enhancements

This documents all changes made on `feature/inline-curved-flows` vs `main` in `power-flow-card-plus` (renamed `power-flow-card-cascade`). Use this as a blueprint for applying the same patterns to `energy-flow-card`.

---

## Table of Contents

1. [Architecture Change: Inline SVG Flow Lines](#1-architecture-change-inline-svg-flow-lines)
2. [Adaptive Column Layout & Dynamic Geometry](#2-adaptive-column-layout--dynamic-geometry)
3. [Component Changes](#3-component-changes)
4. [Style Changes](#4-style-changes)
5. [Visual Editor: Grid Sub-Pages & Intermediate Editor](#5-visual-editor-grid-sub-pages--intermediate-editor)
6. [Localization](#6-localization)
7. [Dead Code Removal](#7-dead-code-removal)
8. [File-by-File Change Summary](#8-file-by-file-change-summary)

---

## 1. Architecture Change: Inline SVG Flow Lines

### Problem (Before)
Flow lines between nodes (solar→home, battery→grid, etc.) were drawn as **absolutely-positioned SVG overlays** inside `.lines` divs that floated over the card. These used `viewBox="0 0 100 100"` with `preserveAspectRatio="xMidYMid slice"` and relied on fragile CSS positioning (`position: absolute; bottom: 0; left: var(--size-circle-entity)`) with many magic-number CSS variables for different layout states.

This approach broke at different card widths, required separate width calculations in `src/style/all.ts`, and needed `classMap` logic for `high`, `multi-individual`, `flat-line`, etc.

### Solution (After)
Flow lines are now **inline SVGs** placed directly within the flex layout:

- **Straight vertical lines** (solar↔battery): Inline `<svg>` elements inside `solar.ts` (below circle) and `battery.ts` (above circle)
- **Straight horizontal lines** (gridMain→grid, grid→home): Inline `<svg>` elements inside **spacer divs** between circles in the middle row of `power-flow-card-plus.ts`
- **Curved lines** (solar→home, solar→grid, battery→home, battery→grid, intermediate flows): Inline `<svg>` elements inside the **spacer div** between the grid/solar column and the home column

### Key Pattern: Spacer Div with Positioned SVG

```typescript
// In the middle row, between grid circle and home circle:
<div class="spacer" style="position:relative">
  ${condition
    ? html`<svg width="80" height="80"
            style="position:absolute;top:0;left:0;overflow:visible;pointer-events:none">
        <path
          d="M${leftReach} 40 h${straightLineLength}"
          id="grid-to-home"
          class="grid ${styleLine(grid.state.toHome || 0, config)}"
          vector-effect="non-scaling-stroke"
        />
        ${checkShouldShowDots(config) && grid.state.toHome
          ? svg`<circle r="1.75" class="grid" vector-effect="non-scaling-stroke">
              <animateMotion dur="${newDur.gridToHome}s"
                repeatCount="indefinite" calcMode="linear">
                <mpath xlink:href="#grid-to-home" />
              </animateMotion>
            </circle>`
          : ""}
      </svg>`
    : ""}
</div>
```

### SVG Pattern Details

1. **Container**: `<svg width="80" height="80" style="position:absolute;top:0;left:0;overflow:visible;pointer-events:none">`
   - Anchored to spacer div's top-left
   - `overflow:visible` allows paths to extend beyond the SVG boundary to reach adjacent circles
   - `pointer-events:none` prevents blocking clicks

2. **Path coordinates** use pixel values (not 0-100 viewBox), computed dynamically from `leftReach`, `rightReach`, `straightLineLength`

3. **Animated dots** use `r="1.75"` (was `r="1"` in old system) and `<animateMotion>` with `<mpath>`

4. **Curved paths** use SVG arc commands (`A40,40 0 0,0 ...`) for 90-degree turns:
   - Solar→Home: `M45 -80 V-5 A40,40 0 0,0 85 35 H${rightReach}` (down, turn right)
   - Solar→Grid: `M35 -80 V-5 A40,40 0 0,1 -5 35 H${leftReach - 20}` (down, turn left)
   - Battery→Home: `M45 160 V85 A40,40 0 0,1 85 45 H${rightReach}` (up, turn right)
   - Battery→Grid: `M35 160 V85 A40,40 0 0,0 -5 45 H${leftReach - 20}` (up, turn left)

5. **Vertical lines** (solar→battery) in `solar.ts`: `M40 -10 v150` and in `battery.ts`: `M40 40 v-150`

### Import Change

```typescript
// Before:
import { html, LitElement, PropertyValues, TemplateResult } from "lit";

// After (add `svg` for animated dot circles):
import { html, svg, LitElement, PropertyValues, TemplateResult } from "lit";
```

The `svg` tagged template literal is required for SVG child elements like `<circle>` inside `<svg>` — `html` won't work for those.

---

## 2. Adaptive Column Layout & Dynamic Geometry

### New File: `src/utils/flowGeometry.ts`

```typescript
export interface FlowGeometry {
  numCols: number;
  rowMaxWidth: number;
  cols: {
    nonFossil: number;
    gridMain: number;    // -1 if no gridMain
    intermediate: number; // -1 if no gridMain
    gridHouse: number;
    solar: number;
    home: number;
    rightIndiv: number;  // -1 if no right section
  };
  hasGridMain: boolean;
}

export function computeFlowGeometry(hasGridMain: boolean, hasRightSection: boolean): FlowGeometry {
  const numCols = (hasGridMain ? 3 : 1) + 2 + (hasRightSection ? 1 : 0);
  const rowMaxWidth = numCols * 140 - 60;
  // ... column index assignments based on hasGridMain
}
```

### Dynamic SVG Coordinates (in render method)

```typescript
const geo = computeFlowGeometry(gridMain.has, hasRightSection);
this.style.setProperty("--row-max-width", `${geo.rowMaxWidth}px`);

const actualRowWidth = Math.min(this._width || geo.rowMaxWidth, geo.rowMaxWidth);
const gapBetweenCircles = geo.numCols > 1
  ? (actualRowWidth - geo.numCols * 80) / (geo.numCols - 1) : 0;
const leftReach = -(gapBetweenCircles + 40);
const rightReach = 80 + gapBetweenCircles + 40;
const straightLineLength = rightReach - leftReach;
```

These three values (`leftReach`, `rightReach`, `straightLineLength`) are used in all SVG path `d` attributes to make lines responsive.

### Row Width CSS

```css
/* Before: hardcoded */
.card-content, .row { max-width: 640px; }

/* After: dynamic via CSS custom property */
.card-content, .row { max-width: var(--row-max-width, 640px); }
```

---

## 3. Component Changes

### `src/components/solar.ts`
- **Added imports**: `svg`, `NewDur`, `showLine`, `styleLine`, `checkShouldShowDots`
- **Added params**: `battery`, `newDur` to the function signature
- **Added**: Solar→battery vertical line SVG **after** the circle div (bottom half of the line)
- Path: `M40 -10 v150` (starts above, goes down)

### `src/components/battery.ts`
- Same added imports as solar
- **Added params**: `solar`, `newDur`
- **Added**: Battery←solar vertical line SVG **before** the circle div (top half of the line, receives from solar)
- Path: `M40 40 v-150` (starts below, goes up)
- Dot animation uses `keyPoints="1;0" keyTimes="0;1"` for reverse direction

### `src/components/intermediate.ts`
- **Restructured**: Circle content extracted to `circleContent` variable
- **Conditional ordering**: index 1 (top slot) renders label-then-circle; index 0 (bottom slot) renders circle-then-label
- **Comment fix**: index 0 = bottom slot, index 1 = top slot

### `src/components/individualRightTopElement.ts` & `individualRightBottomElement.ts`
- **Removed**: All SVG flow line rendering (moved to spacer div in main card)
- **Removed imports**: `svg`, `computeIndividualFlowRate`, `showLine`, `styleLine`, `checkHasBottomIndividual`, `checkShouldShowDots`
- **Simplified params**: `newDur`, `battery`, `individualObjs` prefixed with `_` (unused but kept for interface compatibility)

### `src/components/gridMain.ts`
- Formatting-only changes (line wrapping of long conditionals)

### `src/power-flow-card-plus.ts` (Main Card)
This is the largest change. Key modifications:

1. **Removed**: `import { flowElement } from "./components/flows"`
2. **Added imports**: `svg`, `computeFlowGeometry`, `showLine`, `styleLine`, `checkShouldShowDots`, `computeIndividualFlowRate`
3. **Removed**: `checkHasBottomIndividual` import (no longer needed)
4. **Removed**: `isCardWideEnough` variable and its usage in `allDynamicStyles`
5. **Added**: `computeFlowGeometry` call + dynamic SVG coordinate calculation
6. **Restructured row rendering**:
   - Top row: always renders all column slots (nonFossil, intermediate[1], spacer, solar, ind[0], ind[2])
   - Middle row: gridMain OR grid in Col A, spacer with horizontal SVGs in Col B, grid in Col C (if gridMain), spacer with ALL curved SVGs in Col D, home in Col E, right-individual spacer with SVGs in Col F
   - Bottom row: spacer, intermediate[0], spacer, battery, ind[1], ind[3]
7. **Removed**: The entire `${flowElement(...)}` call at the end of the template
8. **Updated**: `batteryElement` call passes `solar` and `newDur`; `solarElement` call passes `battery` and `newDur`
9. **Row visibility condition changes**:
   - Top row: `solar.has || nonFossil.hasPercentage || intermediateObjs[0]?.has || !!individualFieldLeftTop || !!individualFieldRightTop`
   - Bottom row: `battery.has || intermediateObjs[1]?.has || !!individualFieldLeftBottom || !!individualFieldRightBottom`

### Middle Row Spacer (Col B) — All Inline SVGs

The spacer div between gridMain and grid (Col B, only when `gridMain.has`) contains:
- **gridMain→grid** horizontal line
- **gridHouse→intermediate[1]** curved line (up-left to top slot)
- **gridHouse→intermediate[0]** curved line (down-left to bottom slot)
- **gridMain→intermediate[1]** curved line (up-right from gridMain to top slot)
- **gridMain→intermediate[0]** curved line (down-right from gridMain to bottom slot)

The spacer div between solar/battery column and home (Col D) contains:
- **grid→home** horizontal line
- **solar→home** curved line
- **solar→grid** curved line
- **battery→home** curved line
- **battery→grid** curved line

The spacer for right-individual column (Col F, only when `hasRightSection`) contains:
- **ind[2]→home** curved line (top-right individual)
- **ind[3]→home** curved line (bottom-right individual)

---

## 4. Style Changes

### `src/style.ts`

**Removed** (the entire old overlay system):
```css
/* All of these CSS variables removed: */
--lines-svg-not-flat-line-height
--lines-svg-not-flat-line-top
--lines-svg-flat-width
--lines-svg-not-flat-width
--lines-svg-not-flat-multi-indiv-*
--lines-svg-flat-multi-indiv-width
--lines-svg-flat-left
--lines-svg-not-flat-left

/* All of these rule blocks removed: */
.lines { ... }           /* absolute positioned container */
:dir(rtl) .lines { ... }
.lines:not(.multi-individual) svg.flat-line { ... }
.lines:not(.multi-individual) svg:not(.flat-line) { ... }
.lines:has(svg:not(.flat-line)) { ... }
.lines.individual-bottom-individual-top { ... }
.lines.high { ... }
.lines svg { ... }
.lines svg:not(.flat-line) { ... }
.multi-individual { ... }
.multi-individual svg { ... }
.multi-individual svg:not(.flat-line) { ... }
```

**Added**:
```css
ha-card {
  background-color: var(--card-background-color); /* was commented out */
}

.card-content, .row {
  max-width: var(--row-max-width, 640px); /* was hardcoded 640px */
}

.circle-container {
  position: relative;
  z-index: 1;
  flex-shrink: 0; /* prevent circles from shrinking */
}

.spacer {
  flex-shrink: 0; /* prevent spacers from shrinking */
}

.circle-container.intermediate-top {
  /* Removed: justify-content: flex-end; */
}
```

### `src/style/all.ts`

**Removed**: The entire `if (solar.has)` block that dynamically set line CSS variables based on `isCardWideEnough`:
```typescript
// DELETED: ~22 lines of dynamic line-height/width/left CSS variable calculations
if (solar.has) {
  if (battery.has) {
    main.style.setProperty("--lines-svg-not-flat-line-height", "106%");
    // ... etc
  } else {
    // ... etc
  }
}
```

**Removed from function signature**: `solar` and `isCardWideEnough` parameters from `AllDynamicStyles` interface.

---

## 5. Visual Editor: Grid Sub-Pages & Intermediate Editor

### New Editor Pages

**`src/ui-editor/types/config-page.ts`**:
```typescript
// Added to ConfigPage union type:
| "grid_house"
| "grid_main"
| "intermediate"
```

### `src/ui-editor/ui-editor.ts`
- Added `grid_house`, `grid_main`, `intermediate` to the page routing switch
- Grid House page: reuses existing grid schema
- Grid Main page: reuses existing grid_main schema
- Intermediate page: renders `<intermediate-devices-editor>` component
- Added import for `./components/intermediate-devices-editor`
- Added sidebar navigation items for these new pages

### New Editor Components

**`src/ui-editor/components/intermediate-devices-editor.ts`**:
- Wrapper component that renders `<intermediate-row-editor>`
- Handles `entities-changed` event → updates `config.entities.intermediate`
- Fires `config-changed` event upward

**`src/ui-editor/components/intermediate-row-editor.ts`**:
- Full CRUD editor for intermediate device array
- Sortable drag-and-drop rows (uses `sortablejs`)
- Edit mode: shows `<ha-form>` with intermediate schema per device
- List mode: shows entity pickers with drag/edit/delete
- Add entity via `<ha-entity-picker>`
- Patterns copied from existing individual-devices-editor

### New Schema

**`src/ui-editor/schema/intermediate.ts`**:
```typescript
export const intermediateSchema = [
  { name: "entity", selector: { entity: {} } },
  { name: "name", selector: { text: {} } },
  { name: "icon", selector: { icon: {} } },
  { name: "color", type: "grid", schema: [
    { name: "icon_color", selector: { color_rgb: {} } },
    { name: "circle_color", selector: { color_rgb: {} } },
  ]},
  { name: "secondary_info", type: "expandable", schema: [
    { name: "entity", selector: { entity: {} } },
    { name: "unit_of_measurement", selector: { text: {} } },
    { name: "decimals", selector: { number: { min: 0, max: 4, mode: "box" } } },
  ]},
  { name: "flowFromGridHouse", type: "expandable", schema: [
    { name: "entity", selector: { entity: {} } },
  ]},
  { name: "flowFromGridMain", type: "expandable", schema: [
    { name: "entity", selector: { entity: {} } },
  ]},
  { name: "tap_action", type: "expandable", schema: [
    { name: "action", selector: { select: { options: [...] } } },
    { name: "navigation_path", selector: { text: {} } },
  ]},
];
```

### Schema Registry Update

**`src/ui-editor/schema/_schema-all.ts`**:
- Added import for `intermediateSchema`
- Registered in the schema map

---

## 6. Localization

All 17 language files (`src/localize/languages/*.json`) received 5 new keys in the `editor` section:

```json
{
  "editor": {
    "grid_house": "Grid House",
    "grid_main": "Grid Main",
    "intermediate": "Intermediate",
    "flowFromGridHouse": "Flow from Grid House",
    "flowFromGridMain": "Flow from Grid Main"
  }
}
```

These are used by the visual editor for navigation labels and form field labels.

---

## 7. Dead Code Removal

### Deleted Files (entire `src/components/flows/` directory)

| File | What it contained |
|------|------------------|
| `flows/index.ts` | `flowElement()` orchestrator, `Flows` interface |
| `flows/solarToHome.ts` | Solar→Home overlay SVG |
| `flows/solarToGrid.ts` | Solar→Grid overlay SVG |
| `flows/solarToBattery.ts` | Solar→Battery overlay SVG |
| `flows/gridToHome.ts` | Grid→Home overlay SVG |
| `flows/batteryToHome.ts` | Battery→Home overlay SVG |
| `flows/batteryGrid.ts` | Battery↔Grid overlay SVG |
| `flows/gridMainToGridHouse.ts` | GridMain→Grid overlay SVG |
| `flows/gridHouseToIntermediate.ts` | Grid→Intermediate overlay SVG |

All flow rendering logic moved inline to `power-flow-card-plus.ts` and component files.

### Removed CSS Classes

No longer used: `.lines`, `.lines.high`, `.lines.individual-bottom-individual-top`, `.multi-individual`, `.flat-line`, `.right-individual-flow-container`, `.right-individual-flow`

### Removed Imports/Variables

- `flowElement` import removed from main card
- `checkHasBottomIndividual` import removed from main card
- `classMap` from `lit/directives/class-map.js` no longer needed by flow components
- `isCardWideEnough` variable removed from render method
- `solar` and `isCardWideEnough` removed from `allDynamicStyles` params

---

## 8. File-by-File Change Summary

| File | Change Type | Description |
|------|------------|-------------|
| `src/power-flow-card-plus.ts` | **Major rewrite** | All flow SVGs moved inline; adaptive geometry; column restructuring |
| `src/utils/flowGeometry.ts` | **New file** | `FlowGeometry` interface + `computeFlowGeometry()` |
| `src/components/solar.ts` | **Modified** | Added solar→battery vertical SVG line below circle |
| `src/components/battery.ts` | **Modified** | Added battery←solar vertical SVG line above circle |
| `src/components/intermediate.ts` | **Modified** | Restructured label/circle ordering by slot position |
| `src/components/individualRightTopElement.ts` | **Simplified** | Removed inline SVG flow (moved to main card spacer) |
| `src/components/individualRightBottomElement.ts` | **Simplified** | Removed inline SVG flow (moved to main card spacer) |
| `src/components/gridMain.ts` | **Formatting** | Line wrapping only |
| `src/style.ts` | **Major cleanup** | Removed all `.lines` overlay CSS; added flex-shrink, z-index, dynamic max-width |
| `src/style/all.ts` | **Simplified** | Removed dynamic line CSS variable calculations |
| `src/components/flows/*.ts` (8 files) | **Deleted** | Entire overlay flow system removed |
| `src/components/flows/index.ts` | **Deleted** | Flow orchestrator removed |
| `src/ui-editor/ui-editor.ts` | **Modified** | Added grid_house, grid_main, intermediate page routing |
| `src/ui-editor/types/config-page.ts` | **Modified** | Added 3 new page types |
| `src/ui-editor/schema/_schema-all.ts` | **Modified** | Registered intermediate schema |
| `src/ui-editor/schema/intermediate.ts` | **New file** | Intermediate device ha-form schema |
| `src/ui-editor/components/intermediate-devices-editor.ts` | **New file** | Intermediate array editor wrapper |
| `src/ui-editor/components/intermediate-row-editor.ts` | **New file** | Sortable intermediate row CRUD editor |
| `src/localize/languages/*.json` (17 files) | **Modified** | 5 new editor keys each |
| `src/logging.ts` | **Formatting** | Line wrapping only |
| `__tests__/migrate-config.test.ts` | **Formatting** | Minor whitespace |

---

## Applying to energy-flow-card

### Step-by-step approach:

1. **Create `flowGeometry.ts`** — copy directly, adjust column names if the energy card has different node types
2. **Identify the flow overlay system** — find the equivalent of `src/components/flows/` directory and the `.lines` CSS
3. **Replace overlay SVGs with inline SVGs** in spacer divs, following the pattern:
   - Vertical lines → inside the circle-container components (above/below the circle)
   - Horizontal lines → inside spacer divs between circles in the middle row
   - Curved lines → inside the spacer div using `position:relative` + absolutely-positioned SVG with `overflow:visible`
4. **Add `svg` import** from `lit` wherever animated dots are rendered
5. **Compute dynamic coordinates** using `leftReach`/`rightReach`/`straightLineLength` from actual card width
6. **Set `--row-max-width`** CSS variable based on column count
7. **Clean up CSS** — remove all `.lines` related rules, add `flex-shrink: 0` to circle-containers and spacers
8. **Remove `allDynamicStyles` line-sizing logic** if present
9. **Editor changes** — adapt the intermediate editor components and schema if the energy card has similar configurable intermediate devices
10. **Localization** — add equivalent keys to all language files
