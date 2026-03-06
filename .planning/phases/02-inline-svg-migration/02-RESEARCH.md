# Phase 2: Inline SVG Migration - Research

**Researched:** 2026-03-06
**Domain:** SVG flow line rendering, CSS layout, LitElement web components
**Confidence:** HIGH

## Summary

This phase replaces the current overlay-based SVG flow line system with inline SVGs using pixel coordinates placed within spacer divs. The proven migration pattern is documented in `MIGRATION.md` from the sister project `power-flow-card-cascade`, which has already shipped this exact change. The energy card has a simpler architecture (monolithic single file, no separate component files for flows), which makes the migration more straightforward but requires all changes to land in `energy-flow-card-plus.ts` and `style.ts`.

The current system uses absolutely-positioned `.lines` divs with `viewBox="0 0 100 100"` and `preserveAspectRatio="xMidYMid slice"`, with fragile CSS variable calculations that adjust based on `isCardWideEnough` (width > 420px). The new system uses inline SVGs with `overflow:visible` placed in spacer divs, with pixel coordinates computed dynamically from `leftReach`, `rightReach`, and `straightLineLength` values derived from actual card width and column count.

**Primary recommendation:** Follow the MIGRATION.md blueprint exactly, adapting for the energy card's monolithic file structure. Create `computeFlowGeometry()` utility first, then replace flow SVGs in-place within the main render method, and finally clean up all `.lines` CSS.

<phase_requirements>
## Phase Requirements

| ID | Description | Research Support |
|----|-------------|-----------------|
| SVG-01 | Replace overlay SVG flow lines with inline SVGs in spacer divs using pixel coordinates | MIGRATION.md Section 1 documents exact pattern: `<svg style="position:absolute;top:0;left:0;overflow:visible;pointer-events:none">` inside spacer divs |
| SVG-02 | Create `computeFlowGeometry()` utility for column count, max-width, column indices | MIGRATION.md Section 2 provides the `FlowGeometry` interface and function signature |
| SVG-03 | Compute dynamic SVG coordinates (leftReach, rightReach, straightLineLength) from card width | MIGRATION.md Section 2 provides exact formulas: `leftReach = -(gapBetweenCircles + 40)`, etc. |
| SVG-04 | Render curved SVG paths for diagonal flows using arc commands | MIGRATION.md Section 1 provides exact path data: `M45 -80 V-5 A40,40 0 0,0 85 35 H${rightReach}` etc. |
| SVG-05 | Render straight horizontal SVG paths for direct flows | MIGRATION.md Section 1 provides pattern: `M${leftReach} 40 h${straightLineLength}` |
| SVG-06 | Render vertical SVG flow lines inline in solar/battery areas | MIGRATION.md Section 3: solar vertical `M40 -10 v150`, battery vertical `M40 40 v-150` |
| SVG-07 | Animated dots using animateMotion with mpath | Existing pattern preserved; dot radius changes from `r="1"` to `r="1.75"` |
| SVG-08 | Remove all .lines overlay CSS rules and related CSS variables | MIGRATION.md Section 4 lists every CSS rule and variable to remove |
| SVG-09 | Add flex-shrink: 0 to circle-containers and spacers, dynamic --row-max-width | MIGRATION.md Section 4: `.circle-container { flex-shrink: 0 }`, `.spacer { flex-shrink: 0 }` |
| SVG-10 | Existing single-grid configs render identically (backward compatibility gate) | Visual comparison test: build, load in HA dashboard, verify all flow paths match pre-migration |
</phase_requirements>

## Standard Stack

### Core
| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| lit | ^2.2.2 | Web component framework | Already in use; `html`, `svg` tagged templates for rendering |
| typescript | ^4.9.5 | Type safety | Already in use; interfaces for FlowGeometry |

### Supporting
| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| lit/directives/class-map.js | (bundled with lit) | Conditional CSS classes | Already used for `.lines` classes; will still be used for path styling |

### No New Dependencies
This phase requires zero new npm packages. All work uses existing Lit 2 primitives (`html`, `svg`, `css`) and native SVG.

## Architecture Patterns

### Current Layout Structure (Before)
```
.card-content (position: relative)
  .row (top: nonFossil | solar | individual2 | individual1)
  .row (middle: grid | spacer | home)
  .row (bottom: spacer | battery | individual1-bottom)
  .lines (position: absolute; bottom: 0) -- OVERLAY
    svg (viewBox="0 0 100 100") -- solar-home curved
    svg (viewBox="0 0 100 100") -- solar-grid curved
    svg (viewBox="0 0 100 100") -- solar-battery vertical
    svg (viewBox="0 0 100 100") -- grid-home horizontal
    svg (viewBox="0 0 100 100") -- battery-home curved
    svg (viewBox="0 0 100 100") -- battery-grid curved
```

### Target Layout Structure (After)
```
.card-content
  .row (top)
    .circle-container.low-carbon
      inline svg (low-carbon vertical line, below circle)
    .circle-container.solar
      inline svg (solar-to-battery vertical line, below circle)
    .circle-container.individual2
      inline svg (individual2 vertical line, below circle)
    .circle-container.individual1 (or spacer)
      inline svg (individual1 vertical line, below circle)
  .row (middle)
    .circle-container.grid
    .spacer (position: relative)
      svg (position: absolute; overflow: visible) -- ALL curved + horizontal lines:
        path: grid-to-home (horizontal)
        path: solar-to-home (curved)
        path: solar-to-grid (curved)
        path: battery-to-home (curved)
        path: battery-to-grid (curved)
        animated dots for each
    .circle-container.home
  .row (bottom)
    spacer
    .circle-container.battery
      inline svg (battery-from-solar vertical line, above circle)
    .circle-container.individual1.bottom (when both individuals exist)
      inline svg (individual1 vertical line, above circle)
```

### Pattern 1: Spacer Div with Positioned SVG
**What:** All curved and horizontal flow lines go in a single SVG inside the spacer div between grid and home circles.
**When to use:** For all flow lines that connect circles across the middle row.
**Example:**
```typescript
// Source: MIGRATION.md Section 1
<div class="spacer" style="position:relative">
  <svg width="80" height="80"
       style="position:absolute;top:0;left:0;overflow:visible;pointer-events:none">
    <!-- grid-to-home horizontal line -->
    <path d="M${leftReach} 40 h${straightLineLength}"
          id="${this._svgId('grid')}"
          class="grid"
          vector-effect="non-scaling-stroke" />
    <!-- solar-to-home curved line -->
    <path d="M45 -80 V-5 A40,40 0 0,0 85 35 H${rightReach}"
          id="${this._svgId('solar')}"
          class="solar"
          vector-effect="non-scaling-stroke" />
    <!-- animated dots -->
    ${grid.state.fromGrid
      ? svg`<circle r="1.75" class="grid" vector-effect="non-scaling-stroke">
          <animateMotion dur="${newDur.gridToHome}s"
            repeatCount="indefinite" calcMode="linear">
            <mpath xlink:href="#${this._svgId('grid')}" />
          </animateMotion>
        </circle>`
      : ''}
  </svg>
</div>
```

### Pattern 2: Inline Vertical SVG in Circle Container
**What:** Vertical flow lines rendered directly inside the circle-container div, positioned above or below the circle.
**When to use:** Solar-to-battery vertical line, individual vertical lines.
**Example:**
```typescript
// Source: MIGRATION.md Section 3
// Solar: vertical line BELOW the circle
<div class="circle-container solar">
  <span class="label">${solarName}</span>
  <div class="circle">...</div>
  ${this.showLine(solar.state.toBattery || 0)
    ? html`<svg width="80" height="30">
        <path d="M40 -10 v150"
              id="${this._svgId('battery-solar')}"
              class="battery-solar"
              vector-effect="non-scaling-stroke" />
        ${solar.state.toBattery
          ? svg`<circle r="2.4" class="battery-solar" vector-effect="non-scaling-stroke">
              <animateMotion dur="${newDur.solarToBattery}s"
                repeatCount="indefinite" calcMode="linear">
                <mpath xlink:href="#${this._svgId('battery-solar')}" />
              </animateMotion>
            </circle>`
          : ''}
      </svg>`
    : ''}
</div>
```

### Pattern 3: Dynamic Coordinate Computation
**What:** Calculate pixel-based SVG coordinates from actual card width and column count.
**When to use:** In the render method, before constructing SVG paths.
**Example:**
```typescript
// Source: MIGRATION.md Section 2
const geo = computeFlowGeometry(false, hasRightSection);
this.style.setProperty('--row-max-width', `${geo.rowMaxWidth}px`);

const actualRowWidth = Math.min(this._width || geo.rowMaxWidth, geo.rowMaxWidth);
const gapBetweenCircles = geo.numCols > 1
  ? (actualRowWidth - geo.numCols * 80) / (geo.numCols - 1) : 0;
const leftReach = -(gapBetweenCircles + 40);
const rightReach = 80 + gapBetweenCircles + 40;
const straightLineLength = rightReach - leftReach;
```

### Anti-Patterns to Avoid
- **Separate SVG per flow line in overlay divs:** This is the current approach and the exact thing being replaced. Do NOT create individual `.lines` divs per flow.
- **Using viewBox="0 0 100 100" with preserveAspectRatio:** This causes scaling issues at different card widths. Use pixel coordinates instead.
- **Setting line dimensions via CSS variables:** The `--lines-svg-not-flat-line-height`, `--lines-svg-flat-width` etc. system is being removed entirely. Do NOT add new CSS variables for line sizing.
- **Hardcoding max-width:** Use `var(--row-max-width)` CSS custom property set dynamically.

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| Flow geometry calculation | Inline math in render | `computeFlowGeometry()` utility function | Reused in Phase 3 for MK8 columns; single source of truth |
| SVG path commands | Trial-and-error coordinates | Proven path data from MIGRATION.md | Arc commands (`A40,40 0 0,0`) are tricky; the sister project has already validated these |
| Width measurement | Custom ResizeObserver | Existing `updated()` lifecycle + `getComputedStyle` | Already works; `_width` state triggers re-render |

**Key insight:** The MIGRATION.md provides exact, proven SVG path data for all flow types. These path commands have been visually validated in the sister project. Copying them exactly avoids the tedious trial-and-error of getting arc sweep flags and control points right.

## Common Pitfalls

### Pitfall 1: SVG overflow clipping
**What goes wrong:** Paths that extend beyond the SVG element's bounds get clipped.
**Why it happens:** SVG elements clip content by default. Flow paths extend from the spacer to reach adjacent circles.
**How to avoid:** Always set `overflow:visible` on the SVG element.
**Warning signs:** Flow lines appear cut off at the spacer boundary.

### Pitfall 2: Stale _width on first render
**What goes wrong:** `leftReach`/`rightReach` calculations produce wrong values on initial load.
**Why it happens:** `_width` is 0 on first render because `updated()` reads computed style after DOM paint.
**How to avoid:** Use fallback: `const actualRowWidth = Math.min(this._width || geo.rowMaxWidth, geo.rowMaxWidth)`. The `|| geo.rowMaxWidth` handles the zero case.
**Warning signs:** Flow lines jump/shift on the first data update after page load.

### Pitfall 3: Forgetting svg`` tagged template for circle elements
**What goes wrong:** Animated dot circles don't render or throw errors.
**Why it happens:** SVG child elements (`<circle>`, `<animateMotion>`) must use `svg` tagged template, not `html`. The `html` tag creates HTML namespace elements, not SVG namespace.
**How to avoid:** Always wrap SVG child elements in `` svg`...` ``, which is already imported from `lit`.
**Warning signs:** Circles render as unknown HTML elements or don't animate.

### Pitfall 4: SVG ID collisions between cards
**What goes wrong:** `<mpath xlink:href="#id">` references the wrong path on a different card instance.
**Why it happens:** SVG IDs are document-global. Multiple cards would share IDs.
**How to avoid:** Already solved in Phase 1 -- `this._svgId('name')` generates instance-scoped IDs. Continue using this pattern for all new path IDs.
**Warning signs:** Dots animate along the wrong path when multiple cards are present.

### Pitfall 5: pointer-events blocking circle clicks
**What goes wrong:** Clicking on circles does nothing because the SVG overlay intercepts clicks.
**Why it happens:** The absolutely-positioned SVG in the spacer can cover adjacent circle elements.
**How to avoid:** Set `pointer-events:none` on all flow SVGs. The circles already have `z-index: 2` from the existing `.circle-container` styles.
**Warning signs:** Circle tap/click handlers stop working after migration.

### Pitfall 6: Missing flow lines for specific entity combinations
**What goes wrong:** Some flow lines don't appear when certain entities are configured/unconfigured.
**Why it happens:** The current code has conditional rendering based on `battery.has`, `solar.has`, `grid.has` combinations. The path `d` attributes change based on these conditions (e.g., different Y-offsets when battery is present).
**How to avoid:** Carefully preserve all the conditional logic from the current implementation. The curved path commands in MIGRATION.md assume all entities are present; adapt Y-offsets for the energy card's actual conditionals.
**Warning signs:** Flow lines missing in configs without battery, or without solar.

### Pitfall 7: Arc sweep direction wrong
**What goes wrong:** Curved paths curve in the wrong direction (concave vs convex).
**Why it happens:** SVG arc commands have two flags (large-arc-flag and sweep-flag) that determine curve direction. Getting them wrong inverts the curve.
**How to avoid:** Use the exact arc commands from MIGRATION.md: `A40,40 0 0,0` for rightward turns (solar-home, battery-grid) and `A40,40 0 0,1` for leftward turns (solar-grid, battery-home).
**Warning signs:** Paths curve away from the target circle instead of toward it.

## Code Examples

### computeFlowGeometry() - Simplified for Phase 2
```typescript
// Source: MIGRATION.md Section 2, adapted for energy card (no gridMain yet)
export interface FlowGeometry {
  numCols: number;
  rowMaxWidth: number;
  cols: {
    nonFossil: number;
    solar: number;
    grid: number;
    home: number;
    individual: number; // -1 if no individuals
  };
}

export function computeFlowGeometry(hasIndividuals: boolean): FlowGeometry {
  // Phase 2: single grid only (gridMain support added in Phase 3)
  // Columns: nonFossil/individual2 | solar | grid | home | individual (optional)
  const numCols = hasIndividuals ? 4 : 3; // grid + solar + home + optional individual
  const rowMaxWidth = numCols * 140 - 60;
  return {
    numCols,
    rowMaxWidth,
    cols: {
      nonFossil: 0,
      solar: 1,
      grid: hasIndividuals ? 1 : 0,
      home: hasIndividuals ? 2 : 1,
      individual: hasIndividuals ? 3 : -1,
    },
  };
}
```

**Important note:** The column math above is illustrative. The existing layout has the following middle-row structure: `grid | spacer | home`. The spacer is where all curved + horizontal flow lines go. The `numCols` count drives `rowMaxWidth` and `gapBetweenCircles` calculations. For Phase 2 (no gridMain), the standard single-grid layout has effectively 2 columns in the middle row (grid + home), with solar above and battery below. Adapt the column count to match what actually drives gap width.

### Curved Path Data (All Flow Types)
```typescript
// Source: MIGRATION.md Section 1
// Solar -> Home (down from top, curve right)
`M45 -80 V-5 A40,40 0 0,0 85 35 H${rightReach}`

// Solar -> Grid (down from top, curve left)
`M35 -80 V-5 A40,40 0 0,1 -5 35 H${leftReach - 20}`

// Battery -> Home (up from bottom, curve right)
`M45 160 V85 A40,40 0 0,1 85 45 H${rightReach}`

// Battery -> Grid (up from bottom, curve left)
`M35 160 V85 A40,40 0 0,0 -5 45 H${leftReach - 20}`

// Grid -> Home (horizontal straight)
`M${leftReach} 40 h${straightLineLength}`
```

### CSS Changes Summary
```css
/* REMOVE these CSS variables from :host */
--lines-svg-not-flat-line-height
--lines-svg-not-flat-line-top
--lines-svg-flat-width
--lines-svg-not-flat-width

/* REMOVE these rule blocks */
.lines { ... }
.lines.individual1-individual2 { ... }
.lines.high { ... }
.lines svg { ... }
.lines svg:not(.flat-line) { ... }

/* MODIFY */
.card-content, .row {
  max-width: var(--row-max-width, 470px); /* was hardcoded 470px */
}

/* ADD */
.circle-container {
  flex-shrink: 0; /* prevent circles from shrinking */
}
.spacer {
  flex-shrink: 0; /* prevent spacers from shrinking */
}
```

### JS Code to Remove
```typescript
// REMOVE from render method (lines ~1108-1123):
const isCardWideEnough = this._width > 420;
if (solar.has) {
  if (battery.has) {
    this.style.setProperty('--lines-svg-not-flat-line-height', ...);
    // ... all dynamic line CSS variable calculations
  }
}

// REMOVE from render method (lines ~1702-1914):
// All .lines div wrappers around flow SVGs
// Replace with inline SVGs in spacer divs
```

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| Overlay SVGs with viewBox 0-100 | Inline SVGs with pixel coordinates | power-flow-card-cascade feature branch | Responsive, no CSS hacks, supports variable column counts |
| `preserveAspectRatio="xMidYMid slice"` | `overflow:visible` on positioned SVG | Same migration | Paths can extend to reach adjacent circles naturally |
| CSS variable-based line sizing | Dynamic `leftReach`/`rightReach` from JS | Same migration | Single computation drives all paths |
| `r="1"` for animated dots | `r="1.75"` for animated dots | Same migration | Slightly more visible dots |
| Hardcoded max-width 470px | Dynamic `--row-max-width` CSS variable | Same migration | Supports MK8 6-column layout in Phase 3 |

## Adaptation Notes: Energy Card vs Power Card

The energy card differs from the power card in ways that affect migration:

| Aspect | Power Card | Energy Card | Impact |
|--------|-----------|-------------|--------|
| File structure | Separate component files (solar.ts, battery.ts, flows/) | Monolithic 1944-line single file | All changes in one file; no component imports to update |
| Flow components | `src/components/flows/` directory (8 files) | Inline in render method (lines 1702-1914) | No files to delete; just replace inline code |
| Individual entities | Right-side column with separate components | Inline with vertical SVGs already in circle-containers | Individual SVGs already partially inline; less work |
| Style file | `src/style.ts` + `src/style/all.ts` | Single `src/style.ts` | One style file to modify |
| Width handling | `allDynamicStyles()` function | Inline in `updated()` lifecycle | Remove inline code, not a separate function |
| `classMap` for lines | Used for flow components | Used for `.lines` divs (line 1704) | Remove classMap usage from flow lines |

## Open Questions

1. **Individual entity flow lines in Phase 2 scope?**
   - What we know: The existing individual entity vertical flow lines (individual1, individual2, low-carbon) are ALREADY inline SVGs (lines 1233, 1314, 1367, 1651) -- they use `<svg width="80" height="30">` with pixel paths like `M40 -10 v40`. They are NOT part of the `.lines` overlay system.
   - What's unclear: Should these be touched at all in Phase 2, or left as-is?
   - Recommendation: Leave individual vertical SVGs as-is. They already use the target pattern (inline SVGs with pixel coordinates). Only migrate the `.lines` overlay flows (solar-home, solar-grid, grid-home, battery-home, battery-grid, solar-battery).

2. **Row max-width value for Phase 2**
   - What we know: Current is 470px (hardcoded). MIGRATION.md formula: `numCols * 140 - 60`.
   - For Phase 2 single-grid layout: existing entities are nonFossil|solar|individual2|individual1 (top row), grid|home (middle row), battery|individual1-bottom (bottom row). The widest row determines max-width.
   - Recommendation: Keep 470px as fallback default in CSS; set `--row-max-width` dynamically only to ensure no visual regression for Phase 2. The real benefit of dynamic max-width comes in Phase 3 with the 6-column MK8 layout.

## Validation Architecture

### Test Framework
| Property | Value |
|----------|-------|
| Framework | Jest 29 |
| Config file | `jest.config.ts` |
| Quick run command | `pnpm test` |
| Full suite command | `pnpm test` |

### Phase Requirements -> Test Map
| Req ID | Behavior | Test Type | Automated Command | File Exists? |
|--------|----------|-----------|-------------------|-------------|
| SVG-02 | computeFlowGeometry returns correct column count and max-width | unit | `pnpm test -- --testPathPattern=flowGeometry` | No -- Wave 0 |
| SVG-03 | leftReach/rightReach/straightLineLength computed correctly from width | unit | `pnpm test -- --testPathPattern=flowGeometry` | No -- Wave 0 |
| SVG-08 | No .lines CSS rules in style.ts | unit | `pnpm test -- --testPathPattern=style-cleanup` | No -- Wave 0 |
| SVG-01 | Flow lines render inline in spacer divs | manual-only | Visual inspection in HA dashboard | N/A |
| SVG-04 | Curved SVG paths render correctly | manual-only | Visual inspection in HA dashboard | N/A |
| SVG-05 | Straight horizontal paths render correctly | manual-only | Visual inspection in HA dashboard | N/A |
| SVG-06 | Vertical flow lines render inline | manual-only | Visual inspection (already inline) | N/A |
| SVG-07 | Animated dots on all flow lines | manual-only | Visual inspection in HA dashboard | N/A |
| SVG-09 | flex-shrink: 0 on containers; dynamic --row-max-width | manual-only | Visual inspection on resize | N/A |
| SVG-10 | Backward compatibility gate | manual-only | Side-by-side visual comparison | N/A |

### Sampling Rate
- **Per task commit:** `pnpm test`
- **Per wave merge:** `pnpm test && pnpm typecheck && pnpm build`
- **Phase gate:** Full suite green + visual inspection before `/gsd:verify-work`

### Wave 0 Gaps
- [ ] `__tests__/flowGeometry.test.ts` -- covers SVG-02, SVG-03 (computeFlowGeometry + coordinate math)
- [ ] `__tests__/style-cleanup.test.ts` -- covers SVG-08 (verify no .lines CSS rules in output)

## Sources

### Primary (HIGH confidence)
- `MIGRATION.md` in project root -- complete migration blueprint from sister project, all SVG paths, CSS changes, and architecture documented
- `src/energy-flow-card-plus.ts` lines 1700-1914 -- current overlay flow line implementation
- `src/style.ts` lines 47-76 -- current `.lines` CSS rules to remove

### Secondary (MEDIUM confidence)
- SVG specification for arc commands -- `A rx,ry x-axis-rotation large-arc-flag,sweep-flag x,y`
- Lit 2 docs -- `svg` tagged template literal for SVG namespace elements

### Tertiary (LOW confidence)
- None -- all critical findings verified from project source code

## Metadata

**Confidence breakdown:**
- Standard stack: HIGH -- no new dependencies; uses existing Lit 2 + TypeScript
- Architecture: HIGH -- proven pattern from sister project documented in MIGRATION.md
- Pitfalls: HIGH -- based on actual code analysis and known SVG rendering behaviors
- Path coordinates: MEDIUM -- MIGRATION.md paths are from power-flow-card which may have slightly different layout dimensions; the energy card's circle/spacer sizing (80px circles, 84px spacers) may require minor Y-offset adjustments

**Research date:** 2026-03-06
**Valid until:** 2026-04-06 (stable domain; SVG spec and Lit 2 are not changing)
