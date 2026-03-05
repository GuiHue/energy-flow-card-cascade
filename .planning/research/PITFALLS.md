# Pitfalls Research

**Domain:** Porting SVG overlay flow system to inline SVGs and adding MK8 dual-meter/intermediate device support to a Home Assistant energy flow card
**Researched:** 2026-03-05
**Confidence:** HIGH (based on direct codebase analysis, MIGRATION.md blueprint, and CONCERNS.md audit)

## Critical Pitfalls

### Pitfall 1: SVG Coordinate System Mismatch During Overlay-to-Inline Migration

**What goes wrong:**
The current overlay system uses `viewBox="0 0 100 100"` with `preserveAspectRatio="xMidYMid slice"`, meaning all path coordinates are in a normalized 0-100 space that auto-scales. The inline SVG system uses pixel-based coordinates computed from `leftReach`, `rightReach`, and `straightLineLength`. Porting the existing path `d` attributes (e.g., `M55,0 v15 c0,30 10,30 30,30 h25`) directly into the inline system produces paths that are either microscopic (100px paths in an 80px SVG) or wildly misaligned because the coordinate systems are fundamentally different.

**Why it happens:**
The path data looks "similar enough" between the two systems -- both are SVG `d` attributes with M, v, c, h commands. Developers copy paths and adjust a few numbers rather than re-deriving them from the new coordinate system. The overlay system's magic numbers (55, 45, 30, 25, etc.) encode ratios of the 100-unit viewBox, not pixel positions relative to spacer divs.

**How to avoid:**
Do NOT port individual path `d` values. Instead, follow the MIGRATION.md blueprint paths exactly (e.g., solar-to-home: `M45 -80 V-5 A40,40 0 0,0 85 35 H${rightReach}`). These are pixel-coordinate paths designed for the spacer-div-anchored inline SVG pattern. Build all paths from the `computeFlowGeometry()` output, not from the old overlay path data.

**Warning signs:**
- Flow lines appear but don't connect to circles (off by large amounts)
- Lines render but are clipped at the SVG boundary (forgot `overflow:visible`)
- Animated dots travel along invisible paths or stop at wrong positions
- Lines that worked at one card width break at another

**Phase to address:**
Phase 1 (Inline SVG Migration) -- this is the foundational change. Every subsequent feature depends on correct inline SVG paths.

---

### Pitfall 2: Breaking Backward Compatibility for Single-Grid Configs

**What goes wrong:**
Adding `gridMain`/`gridHouse` entities changes the grid data flow computation chain (lines 610-798 in the main component). The existing chain computes `grid.state.fromGrid`, `grid.state.toGrid`, then derives `solar.state.toHome`, `grid.state.toBattery`, `battery.state.toGrid`, `solar.state.toBattery`, and `battery.state.toHome` in strict sequence. Inserting gridMain/gridHouse into this chain without maintaining the existing single-grid codepath causes all existing user configs to show incorrect energy balances.

**Why it happens:**
The calculation chain has implicit dependencies (each value depends on previously computed values) and no unit tests. Developers add gridMain handling inside the existing chain, inadvertently altering the execution path for configs where `gridMain` is not set. The `display_zero_tolerance` bug (already inverted for grid entities, CONCERNS.md) shows how fragile this chain is.

**How to avoid:**
1. Keep the existing single-grid calculation chain **completely untouched** as the default path.
2. Branch at the top: `if (config.entities.grid_main) { /* MK8 path */ } else { /* existing path, verbatim */ }`.
3. The MK8 path should be a new, separate function that computes gridMain, gridHouse, intermediate flows, then feeds results into the home/battery balance in its own way.
4. Test both paths against known energy scenarios before merging.

**Warning signs:**
- Users with existing single-grid configs report changed values after update
- Energy balance doesn't sum to zero (home consumption != sum of all sources)
- `solar.state.toHome` goes negative in configurations where it previously didn't
- The inverted `display_zero_tolerance` bug (already present) masks real issues during testing

**Phase to address:**
Phase 2 (Grid Split / MK8 Entity Support) -- the phase that introduces gridMain/gridHouse must enforce backward compatibility as a hard gate.

---

### Pitfall 3: Inlining All SVGs Into the Already-1926-Line God File

**What goes wrong:**
The MIGRATION.md blueprint moved all flow SVGs inline into `power-flow-card-plus.ts`. Applying the same pattern to `energy-flow-card-plus.ts` (already 1926 lines with a 750-line `render()` method) pushes it past 2500+ lines. The current overlay SVG section is approximately 230 lines (lines 1684-1912). The inline replacement adds more code per flow line (spacer divs, positioned SVGs, dynamic coordinate computation, intermediate flows) while also adding the gridMain column, intermediate column, and their flow lines. The file becomes unmanageable.

**Why it happens:**
The migration blueprint says "move it inline" -- and the simplest port is to follow that pattern literally. The sister project (power-flow-card-plus) also has a monolithic main file, so the blueprint normalizes this anti-pattern. The desire to "just port what worked" overrides the need to decompose.

**How to avoid:**
Extract components BEFORE porting the inline SVGs. Minimum extraction:
1. `src/components/flow-lines.ts` -- a LitElement that renders all flow SVGs given geometry and state, keeping the main file from growing.
2. `src/components/solar-circle.ts`, `battery-circle.ts`, `grid-circle.ts`, `home-circle.ts` -- extract the circle rendering blocks.
3. `src/utils/flowGeometry.ts` -- the geometry computation (copy from blueprint).
4. `src/utils/energy-calculations.ts` -- extract the 190-line calculation chain.

This way, the inline SVG port adds code to small, focused files instead of the god file.

**Warning signs:**
- `render()` method exceeds 1000 lines
- Main file exceeds 2500 lines
- SVG path coordinates appear in 3+ places in the same file
- PRs become unreviewable (300+ line diffs in a single file)

**Phase to address:**
Phase 0/Prep (Component Extraction) -- must happen before the SVG migration, or at minimum during it. The CONCERNS.md already flags this as the top tech debt item.

---

### Pitfall 4: CSS Variable Naming Collision Between grid and gridMain/gridHouse

**What goes wrong:**
The existing card uses CSS variables like `--circle-grid-color`, `--energy-grid-consumption-color`, `--energy-grid-return-color`, `--icon-grid-color` (note: `--cirlce-grid-color` typo in style.ts line 25 vs `--circle-grid-color` used in render). Adding gridMain and gridHouse requires separate color variables for each meter, but the existing grid variables are deeply embedded in 30+ `style.setProperty()` calls and the CSS rules. Reusing the existing `--*-grid-*` variables for gridHouse while adding `--*-grid-main-*` variables causes the grid entity's colors to leak into gridHouse or vice versa.

**Why it happens:**
The current color system was designed for a single grid entity. It sets CSS variables imperatively from the render method (lines 602-690) using a complex system of `icon_type`, `circle_type`, and `color_value` conditions. There's no namespace separation between components -- everything shares the global `:host` scope.

**How to avoid:**
1. Define a clear naming convention upfront: `--energy-grid-house-*` for the house meter, `--energy-grid-main-*` for the utility meter.
2. Fix the existing `--cirlce-grid-color` typo (style.ts line 25) before adding new variables -- this may already be silently broken.
3. When gridMain is not configured (single-grid mode), the existing `--*-grid-*` variables should apply to the single grid entity unchanged.
4. Extract all `style.setProperty()` calls into a single `updateCSSVariables()` method that handles both single-grid and dual-grid modes.

**Warning signs:**
- gridMain and gridHouse circles show the same color when they should differ
- Changing one grid entity's color affects the other
- Colors flash/change during re-renders (competing `style.setProperty()` calls)
- The existing `--cirlce-grid-color` typo causes a subtle bug that's hard to trace

**Phase to address:**
Phase 1 (Inline SVG Migration) for the CSS cleanup and typo fix; Phase 2 (Grid Split) for the new variable namespace.

---

### Pitfall 5: Intermediate Energy Balance Doesn't Add Up

**What goes wrong:**
Intermediate consumers sit between gridMain and gridHouse. Their consumption must satisfy: `gridMain_consumption = gridHouse_consumption + intermediate_total`. If the intermediate entity values don't perfectly balance with the two meters, the card shows impossible energy flows (more energy consumed than supplied, or negative flows). Users configure entity IDs for gridMain, gridHouse, and intermediates from different HA integrations that may report at different intervals, leading to transient imbalances.

**Why it happens:**
Home Assistant energy entities are updated asynchronously. GridMain might report 5000 Wh for a period while gridHouse reports 4200 Wh and the intermediate reports 700 Wh, leaving a 100 Wh gap. The card either shows a discrepancy, shows negative flow, or silently drops the difference. The MK8 metering topology assumes these values balance, but real-world sensor data has timing jitter.

**How to avoid:**
1. Treat one value as derived: `intermediate_total = gridMain - gridHouse` (or vice versa), and only use explicitly configured intermediate entity values for the per-device breakdown. This matches how the existing card derives `solar.state.toHome` rather than requiring a separate entity.
2. Clamp negative intermediate flows to zero with a tolerance margin.
3. Document in the editor that intermediate values are derived unless explicitly overridden with `flowFromGridMain` / `flowFromGridHouse` entities.
4. Display a subtle warning (not an error) when the balance is off by more than a configurable threshold.

**Warning signs:**
- Negative values appear in intermediate flow lines
- Total intermediate consumption exceeds gridMain consumption
- Values fluctuate wildly between render cycles
- Users report "ghost flows" on intermediate lines when devices are off

**Phase to address:**
Phase 2 (Grid Split / MK8 Entity Support) -- the energy balance logic for intermediates must be designed alongside the entity model.

---

### Pitfall 6: Dynamic Column Layout Breaks at Narrow Card Widths

**What goes wrong:**
The MK8 layout adds 2-3 columns (gridMain, intermediate, gridHouse) to the existing layout (solar/battery column, grid, home, individuals). With all entities configured, `computeFlowGeometry()` can request 6-7 columns at 140px each = 920px. Cards in HA dashboards are often 300-450px wide. The flex layout either overflows, crushes circles to illegibility, or collapses spacer divs so SVG flow lines overlap circles.

**Why it happens:**
The blueprint's `computeFlowGeometry()` calculates `rowMaxWidth = numCols * 140 - 60`, which assumes the card has enough room. The existing card already has issues: `--lines-svg-flat-width: calc(100% - 160px)` and a hardcoded `max-width: 470px` on `.row` suggest the current layout was never designed for widths beyond 500px or below 300px. Adding columns without responsive breakpoints creates a layout that works in the developer's wide test panel but breaks on real dashboards.

**How to avoid:**
1. Test at 300px, 400px, 500px, and 700px card widths during development.
2. Set a minimum circle size (60px) and reduce spacer width before reducing circle size.
3. Use `ResizeObserver` (already suggested in CONCERNS.md) instead of `getComputedStyle()` in `updated()`.
4. Consider hiding the intermediate column labels at narrow widths, or stacking intermediate devices vertically instead of horizontally.
5. Use the existing `_width` state property to gate MK8 layout: below 400px, consider a simplified single-column MK8 view.

**Warning signs:**
- Circles overlap or are clipped at card edges
- Flow lines extend outside the card boundary
- Text labels wrap to multiple lines inside circles
- Layout looks perfect in the browser dev panel but breaks in actual HA dashboard panels

**Phase to address:**
Phase 1 (Inline SVG Migration) for the responsive foundation; Phase 3 (Layout/Polish) for MK8-specific responsive behavior.

---

### Pitfall 7: SVG `id` Attribute Collisions When Multiple Cards Are on One Dashboard

**What goes wrong:**
The current card uses hardcoded SVG element IDs: `#solar`, `#return`, `#battery-solar`, `#grid`, `#battery-home`, `#battery-grid`, `#low-carbon`, `#individual2`. The `<animateMotion>` elements reference these via `<mpath xlink:href="#solar" />`. When two energy-flow-card-plus instances exist on the same HA dashboard, both emit the same IDs into the page's DOM. The second card's animated dots follow the first card's paths, creating visual glitches (dots animate along wrong paths, or paths appear in the wrong card).

**Why it happens:**
SVG `id` attributes in the Shadow DOM should be scoped, but `<mpath xlink:href>` resolution crosses shadow boundaries in some browsers. LitElement's shadow DOM provides encapsulation for CSS but SVG ID references (especially xlink:href) are resolved against the document, not the shadow root. This is a known cross-browser issue with SVG `<use>` and `<mpath>` in shadow DOM.

**How to avoid:**
1. Generate unique IDs per card instance: `id="solar-${this._instanceId}"` where `_instanceId` is a random or sequential identifier set in the constructor.
2. Update all `<mpath xlink:href>` references to match.
3. The blueprint's inline SVG system (MIGRATION.md) also uses hardcoded IDs like `id="grid-to-home"` -- apply the same uniqueness fix when porting.
4. Test with 2+ cards on the same dashboard page.

**Warning signs:**
- Animated dots appear to travel along the wrong flow line
- Dots animate correctly with one card but break when a second card is added
- Flow animations work in isolation but glitch in multi-card dashboards

**Phase to address:**
Phase 1 (Inline SVG Migration) -- fix this during the SVG rewrite rather than inheriting the bug from the existing system.

---

### Pitfall 8: Editor Schema Divergence Between Power-Flow and Energy-Flow Cards

**What goes wrong:**
The MIGRATION.md editor section assumes patterns from `power-flow-card-cascade`'s editor (sortable drag-and-drop, `ha-form` with schema objects, `ha-entity-picker`). The energy card's editor (`src/ui-editor/ui-editor.ts`) uses the same patterns BUT has its own entity config shape (`EntitiesConfig` in `energy-flow-card-plus-config.ts` with duplicate type issues noted in CONCERNS.md). Copying the intermediate editor components verbatim causes type mismatches because `IntermediateConfig` from the power card references `flowFromGridHouse` and `flowFromGridMain` fields that must be re-defined in the energy card's type system, and the energy card has the `seconday_info` typo that conflicts with the intermediate schema's `secondary_info`.

**Why it happens:**
The two card codebases diverged. They share conceptual patterns but have different type hierarchies. The `EnergyFlowCardPlusConfig` exists in two places (CONCERNS.md) with different properties. Adding intermediate types without resolving the existing type confusion compounds the problem.

**How to avoid:**
1. Resolve the duplicate `EnergyFlowCardPlusConfig` type definitions BEFORE adding intermediate types.
2. Fix the `seconday_info` typo BEFORE adding the intermediate schema (which uses `secondary_info` correctly).
3. Define `IntermediateEntityConfig` as a new interface in the energy card's type system, not copied from the power card.
4. Add runtime config migration for the typo fix so existing saved configs don't break.

**Warning signs:**
- TypeScript compiles but the editor doesn't save intermediate configs correctly
- `secondary_info` fields work for intermediates but not for fossil fuel percentage (or vice versa)
- Config saved via editor doesn't match what the renderer reads
- Type errors suppressed by the file-level `@typescript-eslint/no-explicit-any` disable

**Phase to address:**
Phase 0/Prep (Type System Cleanup) -- before adding any new entity types. Phase 4 (Editor) for the intermediate editor itself.

---

## Technical Debt Patterns

Shortcuts that seem reasonable but create long-term problems.

| Shortcut | Immediate Benefit | Long-term Cost | When Acceptable |
|----------|-------------------|----------------|-----------------|
| Copying SVG path coordinates from power-flow-card without deriving them | Faster initial port | Paths break at different card widths; hard to debug because the "why" behind each number is lost | Never -- always derive from geometry |
| Adding MK8 logic inline in the existing `render()` method | No refactoring needed | God file grows to 2500+ lines; every change risks regressions in unrelated features | Never -- extract first |
| Using `any` types for intermediate entity config | Avoids resolving the duplicate type issue | Runtime bugs from wrong property shapes; editor/renderer mismatches invisible to compiler | Never -- fix types first |
| Skipping unit tests for the energy calculation chain | Ship faster | The existing inverted tolerance bug proves this chain silently breaks; MK8 adds more calculation branches | Never -- this is the core value of the card |
| Hardcoding intermediate device count to exactly 2 | Matches MK8 spec | MK9 or other metering concepts may need 3+; the existing individual device system (hardcoded `individual1`/`individual2`) already shows this scaling limit | Acceptable for MVP, but use an array internally |

## Integration Gotchas

Common mistakes when connecting to Home Assistant APIs and the energy data system.

| Integration | Common Mistake | Correct Approach |
|-------------|----------------|------------------|
| HA Energy Data Collection | Assuming gridMain/gridHouse entities are in the energy collection by default | Users must add entities to their HA energy dashboard config first, or use `energy_date_selection: false` to bypass the collection and read entities directly |
| HA Entity State | Reading `hass.states[entityId].state` for energy values instead of using the statistical data from the energy collection | Use `getStatistics()` (already in the codebase) for energy entities; direct state reads give instantaneous power, not accumulated energy |
| `custom-card-helpers` | Using its action handling APIs that are already deprecated (CONCERNS.md notes `@ts-ignore` in handle-actions.ts) | For new tap_action on intermediate devices, use HA's native `fireEvent` or the card's own `openDetails()` pattern instead of routing through `custom-card-helpers` |
| SortableJS in editor | Importing the full SortableJS library for the intermediate drag-and-drop editor | Use dynamic import (`import('sortablejs')`) to keep it out of the main card bundle since the editor is lazy-loaded |

## Performance Traps

Patterns that work at small scale but degrade user experience.

| Trap | Symptoms | Prevention | When It Breaks |
|------|----------|------------|----------------|
| Adding more `style.setProperty()` calls for gridMain/gridHouse/intermediate colors | Card re-render takes visibly longer; layout thrashing visible as flicker | Batch all CSS variable updates in a single `willUpdate()` or use a CSS variable map object applied once | Already problematic with 30+ calls; MK8 adds 10-15 more |
| Computing `leftReach`/`rightReach`/`straightLineLength` in `render()` | Geometry recalculated every render even when card width hasn't changed | Compute in `willUpdate()` only when `_width` changes; memoize with `memoize-one` (already a dependency) | Noticeable with 7-column MK8 layout where geometry computation is more complex |
| Multiple `getComputedStyle()` calls for width measurement | Forces layout reflow on every property update, blocks rendering pipeline | Switch to `ResizeObserver` (one-time setup, callback only fires on actual resize) | Already happening every update cycle; MK8 adds more elements that trigger updates |
| Per-flow-line conditional rendering with `showLine()` checks | Many small template branches cause Lit to diff more DOM nodes | Group flow lines into a single template function that returns all lines at once; Lit can diff one block more efficiently than 8+ conditional blocks | Visible at 10+ flow lines (MK8 can have 12+: 6 existing + gridMain-to-grid + 4 intermediate flows + individual flows) |

## UX Pitfalls

Common user experience mistakes in energy flow card extensions.

| Pitfall | User Impact | Better Approach |
|---------|-------------|-----------------|
| Requiring users to configure both gridMain AND gridHouse entities before anything renders | Users see a blank card or error while still setting up, creating a "broken" first impression | Show the single-grid layout immediately; progressively reveal MK8 layout as entities are added |
| Making intermediate devices mandatory when gridMain is configured | Users with gridMain but no intermediate devices (just split metering) can't use the feature | Intermediate devices should be fully optional; gridMain + gridHouse should work without any intermediates |
| Showing "0 kWh" on intermediate devices when they're off | Clutters the visualization with meaningless zeros | Respect `display_zero_state` config (already exists for other entities); default to hiding zero-state intermediates |
| Placing the intermediate editor deep in the config hierarchy | Users can't find where to add intermediate devices | Add "Intermediate" as a top-level sidebar item in the editor, same level as Grid/Solar/Battery/Home |
| Flow line animations running at inconsistent speeds between old and new paths | Visually jarring -- some dots race while others crawl | Use the same `computeIndividualFlowRate()` logic for intermediate flow dots; keep `r="1.75"` dot size consistent across all flows |

## "Looks Done But Isn't" Checklist

Things that appear complete but are missing critical pieces.

- [ ] **Inline SVG migration:** Flow lines render correctly -- but do animated dots still follow `<mpath>` references? Test that `<animateMotion>` dots actually move along the new paths, not just that paths are visible.
- [ ] **Backward compatibility:** Existing configs load without errors -- but do the calculated energy values (solar-to-home, battery-to-grid, etc.) match the pre-migration values exactly? Compare side-by-side with the same energy data.
- [ ] **Responsive layout:** Card renders at 400px width -- but test at 300px (mobile), 500px (default panel), 700px (wide panel), and 1000px (full-width panel). The `--row-max-width` CSS variable must cap correctly.
- [ ] **Editor saves config:** Intermediate devices can be added in the editor -- but does reloading the page restore them? Check that `config.entities.intermediate` persists through HA's config storage round-trip (YAML and UI editor).
- [ ] **RTL layout:** Flow lines work left-to-right -- but the existing CSS has `:dir(rtl)` rules for the overlay system. The inline SVG system needs equivalent RTL handling (mirror `leftReach`/`rightReach`).
- [ ] **Localization:** New editor keys added to English -- but all 17 language files need the same keys (the existing i18n test suite will catch missing keys, but translations need actual human review).
- [ ] **Dark/light theme:** CSS variables resolve correctly in light theme -- but test with HA dark theme, where `--card-background-color` differs and circle borders may become invisible.
- [ ] **Multiple card instances:** Card works in isolation -- but test with 2+ cards on the same dashboard to catch SVG ID collision issues (Pitfall 7).

## Recovery Strategies

When pitfalls occur despite prevention, how to recover.

| Pitfall | Recovery Cost | Recovery Steps |
|---------|---------------|----------------|
| SVG coordinate mismatch | MEDIUM | Revert to overlay system temporarily while re-deriving inline paths from geometry; use the blueprint's exact path values as reference |
| Backward compat broken | HIGH | Must revert the calculation chain change entirely; cannot ship partial fix because energy balance errors compound. Keep the old chain in git history for clean revert |
| God file bloat | HIGH | Extracting components after-the-fact requires moving state, event handlers, and CSS in lockstep. Much harder than extracting before adding new code |
| CSS variable collision | LOW | Namespace new variables; search-and-replace is mechanical. Fix the `--cirlce-grid-color` typo at the same time |
| Energy balance mismatch | MEDIUM | Add clamping and derived-value fallbacks; show a "values may not balance" tooltip rather than hiding the issue |
| Narrow width layout break | MEDIUM | Add CSS `min-width` on circles and `flex-wrap` as emergency fallback; proper fix requires responsive breakpoints |
| SVG ID collision | LOW | Add instance ID prefix to all SVG IDs; mechanical find-and-replace across all `id=` and `xlink:href=` attributes |
| Type system confusion | MEDIUM | Consolidate types first, then fix all import references. The duplicate type issue (CONCERNS.md) must be resolved before any new type work |

## Pitfall-to-Phase Mapping

How roadmap phases should address these pitfalls.

| Pitfall | Prevention Phase | Verification |
|---------|------------------|--------------|
| SVG coordinate mismatch | Phase 1 (Inline SVG) | All 6 flow lines render and animate correctly at 400px card width |
| Backward compat broken | Phase 2 (Grid Split) | Side-by-side comparison of energy values with identical config before/after |
| God file bloat | Phase 0 (Prep/Extract) | Main file stays under 1500 lines after all phases complete |
| CSS variable collision | Phase 1 (Inline SVG) | gridMain and gridHouse show independently configurable colors |
| Energy balance mismatch | Phase 2 (Grid Split) | `gridMain = gridHouse + intermediates` holds within 1% tolerance in test scenarios |
| Narrow width layout | Phase 3 (Layout/Polish) | Card renders correctly at 300px, 500px, and 700px widths |
| SVG ID collision | Phase 1 (Inline SVG) | Two card instances on one dashboard animate independently |
| Editor type divergence | Phase 0 (Prep/Extract) | Single `EnergyFlowCardPlusConfig` type definition; `secondary_info` spelled correctly |

## Sources

- Direct codebase analysis: `src/energy-flow-card-plus.ts` (1926 lines, overlay SVG system lines 1684-1912)
- `.planning/codebase/CONCERNS.md` (tech debt audit, 2026-03-05)
- `MIGRATION.md` (blueprint from power-flow-card-cascade inline SVG port)
- `src/style.ts` (CSS overlay system, CSS variable definitions including `--cirlce-grid-color` typo)
- Known SVG-in-Shadow-DOM issues with `xlink:href` ID resolution (widely documented in Lit/web component community)

---
*Pitfalls research for: energy-flow-card-cascade MK8 extension*
*Researched: 2026-03-05*
