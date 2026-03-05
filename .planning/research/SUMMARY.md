# Project Research Summary

**Project:** Energy Flow Card Cascade -- MK8 Extension
**Domain:** Home Assistant Lovelace custom card (Lit 2 web component, SVG energy flow visualization)
**Researched:** 2026-03-05
**Confidence:** HIGH

## Executive Summary

The MK8 extension adds dual-meter (gridMain + gridHouse) and intermediate consumer (heat pump, wallbox) support to an existing Home Assistant energy flow card. This is not a greenfield project -- a proven implementation already exists in the sister project `power-flow-card-cascade`, documented in `MIGRATION.md`. The recommended approach is a direct port of that pattern, adapted to the energy card's codebase structure, with zero new runtime dependencies.

The core technical challenge is replacing the existing overlay SVG flow line system with an inline SVG system before any MK8 features can land. The overlay system uses a normalized 0-100 coordinate space with absolute positioning that cannot accommodate the variable column counts (3-6) required by MK8. The inline system uses pixel-based coordinates computed from card width, anchored in spacer divs between flex-laid-out circle containers. This SVG migration is the riskiest change and must be completed and verified against existing configs before MK8 entity rendering begins.

The primary risks are: (1) breaking backward compatibility for the thousands of existing single-grid installations during the energy calculation chain changes, (2) the main card file growing from 1926 lines to 2500+ lines without component extraction, and (3) SVG coordinate mismatches causing misaligned flow lines. All three risks have clear mitigation strategies documented in the research, and the sister project provides a working reference for every pattern needed.

## Key Findings

### Recommended Stack

No new runtime dependencies are needed. The existing stack (Lit 2, SortableJS, superstruct 1.x, custom-card-helpers, mdi/js, memoize-one) covers every MK8 requirement. Inline SVG rendering uses the `svg` tagged template from Lit, which is already available. The build toolchain (Rollup 2, TypeScript 4.9, pnpm) should be frozen during MK8 work to avoid compound risk.

**Core technologies (all existing):**
- **Lit 2 (`svg` tagged template):** Renders inline SVG flow lines with dynamic pixel coordinates -- no SVG library needed
- **SortableJS:** Drag-and-drop reordering in the intermediate device editor -- already used for individual devices
- **superstruct 1.x:** Config schema validation for new `grid_main` and `intermediate[]` fields
- **ResizeObserver:** Tracks card width for dynamic SVG coordinate computation (`leftReach`, `rightReach`)

**Do not add:** D3.js, GSAP, any CSS-in-JS library, any charting library, any state management library. See STACK.md "What NOT to Add" for rationale.

### Expected Features

**Must have (table stakes -- MK8 is non-functional without these):**
- Grid split into gridMain + gridHouse entities with separate config
- Up to 2 intermediate consumers (heat pump, wallbox) between meters
- All flow lines: gridMain-to-gridHouse, gridMain-to-intermediates, gridHouse-to-intermediates
- Inline SVG system replacing the overlay (architectural prerequisite)
- Adaptive column layout via `computeFlowGeometry()`
- Visual editor for grid_main, grid_house, and intermediate pages
- Backward compatibility: existing single-grid configs render identically
- Localization for all new editor fields across 15+ languages

**Should have (differentiators, add post-launch):**
- Per-flow entity overrides (`flowFromGridHouse`, `flowFromGridMain`) for accurate per-meter readings
- Secondary info on intermediates (COP, charge %, temperature)
- Tap action on intermediate circles
- Animated flow dots on intermediate paths (low effort, include in MVP)

**Defer (v2+):**
- Device templates/presets for common heat pump/wallbox integrations
- RTL layout support for MK8 columns
- Energy date selection integration for intermediate historical data

**Anti-features (do NOT build):**
- More than 2 intermediate consumers (MK8 spec caps at 2; layout breaks beyond that)
- Auto-detection of MK8 topology (unreliable across integrations)
- Merging intermediates with individual devices (different concepts)
- Breaking config format changes (keep `entities.grid` as-is)

### Architecture Approach

The architecture requires three layered changes: (1) replace the overlay SVG system with inline SVGs in spacer divs, (2) introduce `computeFlowGeometry()` for adaptive column layout, and (3) add intermediate device rendering and editor components. The main card file remains the rendering hub (no component extraction for circles, matching the existing structure), with new code extracted to `flowGeometry.ts` (utility), `intermediate-devices-editor.ts` and `intermediate-row-editor.ts` (editor components), and new schema files.

**Major components:**
1. **`energy-flow-card-plus.ts` (modified)** -- All rendering, state, energy calculations, inline SVG flow lines, geometry-driven layout
2. **`src/utils/flowGeometry.ts` (new)** -- `computeFlowGeometry()` returns column count, max-width, column indices based on hasGridMain/hasRightSection
3. **`src/ui-editor/components/intermediate-devices-editor.ts` + `intermediate-row-editor.ts` (new)** -- CRUD editor with SortableJS drag-and-drop for intermediate device array
4. **`src/style.ts` (modified)** -- Remove overlay `.lines` CSS, add `flex-shrink: 0`, `--row-max-width` variable
5. **`src/types.ts` (modified)** -- New `IntermediateDeviceType`, extended `EntityType` union

### Critical Pitfalls

1. **SVG coordinate system mismatch** -- The overlay uses normalized 0-100 coordinates; inline uses pixel coordinates. Do NOT port path `d` values. Use MIGRATION.md blueprint paths exactly, computed from `leftReach`/`rightReach`/`straightLineLength`.

2. **Breaking backward compatibility** -- The energy calculation chain (lines 610-798) has implicit dependencies and no unit tests. Branch at the top: `if (grid_main) { MK8 path } else { existing path verbatim }`. Never modify the existing single-grid codepath.

3. **God file bloat** -- The main file is already 1926 lines. Blindly inlining all SVGs pushes it past 2500. The architecture research recommends keeping circles inline (matching existing structure) but extracting `flowGeometry.ts` and potentially `flow-lines.ts` to contain growth.

4. **SVG ID collisions on multi-card dashboards** -- `<mpath xlink:href>` resolves across shadow DOM boundaries. Generate unique IDs per card instance (`id="solar-${instanceId}"`). Fix during SVG rewrite.

5. **Intermediate energy balance drift** -- Async sensor updates cause `gridMain != gridHouse + intermediates`. Treat one value as derived, clamp negatives, add tolerance margin.

## Implications for Roadmap

Based on research, suggested phase structure:

### Phase 0: Prep / Type System Cleanup
**Rationale:** The codebase has known tech debt (duplicate `EnergyFlowCardPlusConfig` types, `seconday_info` typo, no unit tests for energy calculations) that will compound during MK8 work. Fixing these first prevents type confusion when adding intermediate schemas.
**Delivers:** Clean type system, fixed typos with config migration, unit test foundation for energy calculation chain
**Addresses:** Backward compatibility verification baseline, editor schema correctness
**Avoids:** Pitfall 8 (editor schema divergence), Pitfall 3 (god file -- begin extraction here)

### Phase 1: Inline SVG Migration
**Rationale:** This is the architectural prerequisite for everything else. The overlay system cannot handle MK8 column counts. Must land and be verified against existing configs before any MK8 features.
**Delivers:** All existing flow lines rendered via inline SVGs in spacer divs; overlay system fully removed; dynamic coordinate computation via `computeFlowGeometry()`; unique SVG IDs per card instance
**Addresses:** Inline SVG system (P1 feature), adaptive column layout foundation
**Avoids:** Pitfall 1 (coordinate mismatch), Pitfall 4 (CSS variable cleanup), Pitfall 7 (SVG ID collisions)

### Phase 2: MK8 Entity Rendering (Grid Split + Intermediates)
**Rationale:** With the inline SVG foundation in place, add the MK8-specific entities. Grid split and intermediates are tightly coupled (intermediates connect between gridMain and gridHouse) and should land together.
**Delivers:** gridMain/gridHouse dual meter rendering, intermediate consumer circles (1-2), all new flow lines with animated dots, energy calculations for MK8 topology
**Addresses:** Grid split (P1), intermediate consumers (P1), all intermediate flow lines (P1), animated dots (P1)
**Avoids:** Pitfall 2 (backward compat -- branch at top of calculation chain), Pitfall 5 (energy balance -- derive intermediate totals)

### Phase 3: Visual Editor + Localization
**Rationale:** Once rendering works, users need UI-based configuration. Editor is independent of rendering and follows established patterns from the individual device editor.
**Delivers:** grid_main editor page, grid_house editor page, intermediate devices editor with drag-and-drop CRUD, all 15+ language files updated
**Addresses:** Visual editor (P1), localization (P1)
**Avoids:** Pitfall 8 (type divergence -- resolved in Phase 0)

### Phase 4: Polish + Responsive + Differentiators
**Rationale:** After core MK8 functionality works and is configurable, polish the experience. Add responsive breakpoints for narrow cards, secondary info, per-flow overrides, tap actions.
**Delivers:** Responsive layout at 300-700px widths, per-flow entity overrides, secondary info on intermediates, tap actions, display_zero_state support for intermediates
**Addresses:** P2 differentiator features, responsive layout gaps
**Avoids:** Pitfall 6 (narrow width layout breaks)

### Phase Ordering Rationale

- **Phase 0 before Phase 1:** Type cleanup prevents compounding tech debt during the riskiest phase (SVG migration). Unit tests for the energy chain provide a regression safety net.
- **Phase 1 before Phase 2:** Every MK8 rendering feature depends on the inline SVG coordinate system. The overlay system physically cannot support 6-column layouts.
- **Phase 2 before Phase 3:** The editor needs the config schema and type definitions that Phase 2 finalizes. Building the editor against a schema that is still changing wastes effort.
- **Phase 4 last:** Polish and differentiators are only valuable once the core MK8 flow works end-to-end.

### Research Flags

Phases likely needing deeper research during planning:
- **Phase 1 (Inline SVG Migration):** Most complex change. The MIGRATION.md blueprint provides exact paths, but integration with the energy card's specific render structure needs careful mapping. Research the exact SVG path coordinates against measured card widths.
- **Phase 2 (MK8 Entity Rendering):** The energy calculation chain for MK8 topology needs careful design. Reference the sister project's implementation but do not copy blindly -- the energy card uses statistical data (Wh/kWh) while the power card uses instantaneous power (W).

Phases with standard patterns (skip research-phase):
- **Phase 0 (Prep):** Mechanical cleanup -- fix typos, consolidate types, add tests. Well-understood work.
- **Phase 3 (Editor):** Follows established patterns from the existing individual device editor. SortableJS integration is proven. Schema definition is straightforward.
- **Phase 4 (Polish):** Standard responsive CSS work and feature additions using existing patterns (SecondaryInfoType, tap_action).

## Confidence Assessment

| Area | Confidence | Notes |
|------|------------|-------|
| Stack | HIGH | No new dependencies needed. All technologies already in use and verified against HA frontend compatibility. |
| Features | HIGH | Blueprint exists in sister project. MK8 spec is well-defined. Feature boundaries are clear (max 2 intermediates, explicit opt-in). |
| Architecture | HIGH | MIGRATION.md provides exact file changes, path coordinates, and component structure. Sister project is a working reference. |
| Pitfalls | HIGH | Based on direct codebase analysis (1926-line main file, overlay SVG system, CSS variable naming) and documented tech debt (CONCERNS.md). |

**Overall confidence:** HIGH

### Gaps to Address

- **Energy calculation correctness for MK8:** The sister project uses instantaneous power (W); this card uses accumulated energy (Wh/kWh) from HA statistics. The calculation chain adaptation needs validation with real MK8 sensor data during Phase 2.
- **Responsive breakpoints for 6-column layout:** No research was done on specific breakpoint values. Phase 4 needs empirical testing at real HA dashboard widths (300-700px).
- **RTL layout for inline SVGs:** The existing overlay system has `:dir(rtl)` CSS rules. The inline system needs equivalent handling, but this was not researched in detail. Defer to Phase 4 or v2.
- **`display_zero_tolerance` bug:** CONCERNS.md documents an inverted tolerance check for grid entities. This existing bug should be fixed in Phase 0 but needs careful analysis to avoid changing behavior users have adapted to.

## Sources

### Primary (HIGH confidence)
- `MIGRATION.md` -- Exact blueprint of all changes from sister project, including SVG path coordinates, component structure, and editor patterns
- Direct codebase analysis -- `src/energy-flow-card-plus.ts` (1926 lines), `src/style.ts`, `src/types.ts`, `src/ui-editor/`
- `.planning/codebase/CONCERNS.md` -- Tech debt audit identifying duplicate types, typos, god file, missing tests
- `.planning/PROJECT.md` -- Project requirements and constraints (Lit 2, Rollup, no new dependencies)

### Secondary (MEDIUM confidence)
- [Lit SVG Templates Tutorial](https://lit.dev/tutorials/content/svg-templates/01/) -- `svg` tagged template usage
- [Lit 3 Upgrade Guide](https://lit.dev/docs/releases/upgrade/) -- Lit 2/3 interoperability confirmation
- [SortableJS documentation](https://github.com/SortableJS/Sortable) -- Drag-and-drop patterns for Lit integration
- [HA Custom Card Docs](https://developers.home-assistant.io/docs/frontend/custom-ui/custom-card/) -- Card lifecycle and config patterns

### Tertiary (LOW confidence)
- [Messkonzept MK8 specification](https://messkonzepte.de/messkonzept-mk8-erzeugungsanlage-mit-haushalt-und-unterbrechbarer-verbrauchseinrichtung/) -- MK8 topology definition (SSL expired at research time)
- SVG-in-Shadow-DOM `xlink:href` ID resolution behavior -- community-documented issue, browser-dependent

---
*Research completed: 2026-03-05*
*Ready for roadmap: yes*
