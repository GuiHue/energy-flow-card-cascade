# Feature Research

**Domain:** MK8 dual-meter energy flow visualization for Home Assistant
**Researched:** 2026-03-05
**Confidence:** HIGH (blueprint exists from sister project; MK8 topology well-documented)

## Feature Landscape

### Table Stakes (Users Expect These)

Features MK8 users assume exist. Missing these = card is unusable for dual-meter setups.

| Feature | Why Expected | Complexity | Notes |
|---------|--------------|------------|-------|
| Grid split into gridMain + gridHouse | MK8 physically has two meters -- utility (Z1) and house (Z2). Without both, the topology cannot be represented. | HIGH | Requires new config fields (`entities.grid_main`, `entities.grid_house`), entity subscription for both meters, and consumption/production state handling for each. The existing single `entities.grid` must continue working for non-MK8 users. |
| Up to 2 intermediate consumers | MK8 defines 1-2 interruptible loads (heat pump, wallbox) between the meters. This is the core MK8 value proposition. | HIGH | New `entities.intermediate` array (max 2 items). Each needs entity, name, icon, color, secondary_info. Positioned between gridMain and gridHouse in the middle row. |
| Flow lines between gridMain/gridHouse and intermediates | Users need to see power flowing from both meters through the intermediate devices. Without visible flows, the card is just showing disconnected circles. | HIGH | 4 new curved SVG paths: gridHouse-to-intermediate[0], gridHouse-to-intermediate[1], gridMain-to-intermediate[0], gridMain-to-intermediate[1]. Animated dots for each. |
| Horizontal flow line gridMain-to-gridHouse | The two meters are connected in series -- this line shows power passing through the intermediate zone. | MEDIUM | Single horizontal SVG path in the spacer between gridMain and gridHouse columns. |
| Backward compatibility | Existing single-grid configs must render identically. MK8 is opt-in via new config fields. Breaking changes = users leave. | MEDIUM | When `grid_main` is absent, fall back to existing single-grid layout. `computeFlowGeometry()` handles both modes. No migration needed for existing configs. |
| Adaptive column layout | The card must grow from 3-4 columns (non-MK8) to 6-7 columns (MK8) without breaking. Columns must size correctly at different card widths. | HIGH | `computeFlowGeometry()` calculates column count, `--row-max-width` CSS variable, and dynamic SVG coordinates (`leftReach`, `rightReach`, `straightLineLength`). |
| Visual editor for intermediate devices | Users configure cards through the HA UI editor, not YAML. No editor = most users cannot configure MK8. | HIGH | New editor pages: `grid_house`, `grid_main`, `intermediate`. Intermediate page needs sortable drag-and-drop rows with per-device form (entity picker, name, icon, color, secondary info, flow entity overrides). Pattern exists in individual device editor. |
| Localization for new editor fields | Card supports 15+ languages. New editor pages without translations = broken UI for non-English users. | LOW | 5 new keys per language file: `grid_house`, `grid_main`, `intermediate`, `flowFromGridHouse`, `flowFromGridMain`. Mechanical work. |

### Differentiators (Competitive Advantage)

Features that make this the best MK8 visualization, not just a working one.

| Feature | Value Proposition | Complexity | Notes |
|---------|-------------------|------------|-------|
| Per-flow entity overrides (`flowFromGridHouse`, `flowFromGridMain`) | Some users have separate sensors for the flow from each meter to the intermediate device. Allowing per-flow entity config gives accurate readings instead of calculated estimates. | LOW | Schema already defined in the blueprint. Just entity picker fields in the intermediate device config. Falls back to calculated values when not specified. |
| Secondary info on intermediates | Heat pumps have COP, wallboxes have charge %, temperatures. Showing a secondary value under the main power reading provides context without needing separate cards. | LOW | Reuses existing `SecondaryInfoType` pattern from individual devices. Entity picker + unit + decimals. |
| Inline SVG system (replacing overlay) | The overlay SVG system is fragile at different card widths and breaks with MK8 column counts. Inline SVGs are responsive and maintainable. This is a prerequisite that also improves non-MK8 rendering. | HIGH | Full SVG architecture replacement. Vertical lines inside solar/battery components, horizontal lines in spacer divs, curved lines with `overflow:visible`. Removes ~8 flow component files + ~30 CSS rules. Already proven in sister project. |
| Intermediate slot ordering (top/bottom) | MK8 has 2 slots: top (index 1, typically heat pump) and bottom (index 0, typically wallbox). Correct visual placement matches the physical meter cabinet layout, aiding mental mapping. | LOW | `intermediate.ts` component renders label/circle in different order based on slot index. Drag-and-drop editor for reordering. |
| Animated flow dots on intermediate paths | Animated dots show power direction and relative magnitude on the intermediate flow lines, matching the existing visual language of the card. | LOW | Reuses `checkShouldShowDots`, `computeIndividualFlowRate`, `animateMotion` patterns. 4 additional dot animations on intermediate paths. |
| Tap action on intermediates | Tapping an intermediate circle opens more-info or navigates -- consistent with how grid/solar/battery/individual circles work. | LOW | Reuses existing `tap_action` schema and `handleAction` pattern. |

### Anti-Features (Commonly Requested, Often Problematic)

Features to explicitly NOT build for the MK8 milestone.

| Feature | Why Requested | Why Problematic | Alternative |
|---------|---------------|-----------------|-------------|
| More than 2 intermediate consumers | Some users have 3+ interruptible loads (heat pump + wallbox + AC + battery charger). | MK8 standard defines max 2. Layout cannot accommodate 3+ without becoming illegible at typical card widths. The column count would exceed available space. | Use individual devices (right column) for additional loads beyond the 2 intermediates. Individual devices are unlimited. |
| Merging intermediates with individual devices | "Why have two systems? Just let individual devices be placed between meters." | Intermediates and individuals are conceptually different. Intermediates sit between physical meters; individuals are home-supplied. Merging conflates metering topology with device monitoring. | Keep separate. Intermediates between gridMain/gridHouse. Individuals on the right side. Clear mental model. |
| Auto-detection of MK8 topology | "Just detect that I have two grid meters and figure it out." | HA has no standardized way to identify MK8 setups. Meter entity naming varies by integration (Shelly, SMA, Fronius, etc.). Auto-detection would be unreliable and confusing when wrong. | Explicit opt-in via `entities.grid_main` config field. Clear, predictable, debuggable. |
| Cascade/Sankey rendering for MK8 | "Show MK8 flows as a Sankey diagram." | Out of scope per PROJECT.md. The energy-flow-card uses circle-based flow view. Sankey is a different rendering paradigm with different layout algorithms. | Focus on circle-based view. Sankey support is a separate project concern. |
| Breaking config format changes | "Rename `grid` to `grid_house` for consistency." | Thousands of existing configs depend on `entities.grid`. Renaming breaks every installation. | Keep `entities.grid` as-is (it becomes gridHouse semantically when gridMain is present). Add `entities.grid_main` as the new opt-in field. |
| Dynamic intermediate count beyond UI limit | Allowing unlimited intermediates via YAML even if editor caps at 2. | Creates untested layout states. If the editor caps at 2, the renderer should too. Divergence between editor and renderer capabilities causes support burden. | Hard cap at 2 in both config validation and rendering. |

## Feature Dependencies

```
Inline SVG System (architecture)
    |
    +--requires--> computeFlowGeometry() (adaptive layout)
    |                  |
    |                  +--enables--> Grid split (gridMain + gridHouse columns)
    |                  |                 |
    |                  |                 +--enables--> Intermediate consumers (positioned between meters)
    |                  |                 |                 |
    |                  |                 |                 +--enhances--> Per-flow entity overrides
    |                  |                 |                 +--enhances--> Secondary info on intermediates
    |                  |                 |                 +--enhances--> Tap action on intermediates
    |                  |                 |
    |                  |                 +--enables--> Intermediate flow lines (gridMain/gridHouse to intermediates)
    |                  |                                   |
    |                  |                                   +--enhances--> Animated flow dots on intermediate paths
    |                  |
    |                  +--enables--> Dynamic SVG coordinates (leftReach/rightReach)
    |
    +--enables--> Horizontal gridMain-to-gridHouse line
    +--enables--> Vertical solar/battery inline lines (replaces overlay)

Visual Editor (intermediate page)
    +--requires--> Intermediate config schema
    +--requires--> Localization keys
    +--independent-of--> Rendering (can be built in parallel after schema is defined)

Backward Compatibility
    +--constraint-on--> All features (must be verified at every step)
```

### Dependency Notes

- **Inline SVG system requires computeFlowGeometry:** The dynamic SVG coordinate system (`leftReach`, `rightReach`, `straightLineLength`) depends on knowing how many columns exist, which `computeFlowGeometry()` provides.
- **Grid split requires inline SVG system:** The overlay SVG approach cannot handle the 6-7 column layout that MK8 needs. The inline system must land first.
- **Intermediate consumers require grid split:** Intermediates are visually and logically positioned between gridMain and gridHouse. Without both grid entities, intermediates have nowhere to connect.
- **Editor is independent of rendering:** Once the config schema is defined, editor and rendering work can proceed in parallel. However, both must agree on the schema.
- **Backward compatibility is a cross-cutting constraint:** Every feature must be tested with both MK8 and non-MK8 configs to ensure no regression.

## MVP Definition

### Launch With (v1)

Minimum viable MK8 support -- what's needed for users to visualize their dual-meter setup.

- [ ] Inline SVG system replacing overlay -- architectural prerequisite
- [ ] `computeFlowGeometry()` with adaptive column layout
- [ ] Grid split: `entities.grid_main` config field, gridMain circle rendering
- [ ] Intermediate consumer rendering (1-2 devices) with entity, name, icon, color
- [ ] All flow lines: gridMain-to-gridHouse, gridMain-to-intermediates, gridHouse-to-intermediates
- [ ] Animated flow dots on all new paths
- [ ] Visual editor: grid_main page, grid_house page, intermediate page with CRUD
- [ ] Localization: all 15+ language files updated
- [ ] Backward compatibility: existing configs render identically

### Add After Validation (v1.x)

Features to add once core MK8 rendering is confirmed working.

- [ ] Per-flow entity overrides (`flowFromGridHouse`, `flowFromGridMain`) -- when users report inaccurate calculated flows
- [ ] Secondary info on intermediates -- when users want COP/temperature/charge % displayed
- [ ] Tap action on intermediates -- when users want click-through to more-info dialogs
- [ ] Color customization on intermediate flow lines -- when users want visual distinction between heat pump and wallbox flows

### Future Consideration (v2+)

Features to defer until MK8 adoption is validated.

- [ ] Intermediate device templates (pre-configured heat pump / wallbox presets) -- reduces config friction but requires understanding common entity patterns per integration
- [ ] RTL (right-to-left) layout support for MK8 columns -- needed for Hebrew/Arabic users but low demand initially
- [ ] Energy date selection integration for intermediates -- showing historical intermediate energy data via HA energy collection

## Feature Prioritization Matrix

| Feature | User Value | Implementation Cost | Priority |
|---------|------------|---------------------|----------|
| Inline SVG system | HIGH (enables all MK8 features; also fixes existing layout bugs) | HIGH (architecture rewrite) | P1 |
| computeFlowGeometry | HIGH (layout foundation) | MEDIUM (new utility, well-defined) | P1 |
| Grid split (gridMain + gridHouse) | HIGH (core MK8 requirement) | MEDIUM (new config, entity handling, circle rendering) | P1 |
| Intermediate consumers | HIGH (core MK8 value prop) | HIGH (new component, config, rendering, editor) | P1 |
| All intermediate flow lines | HIGH (without flows, topology is unclear) | MEDIUM (4 curved SVG paths, proven pattern) | P1 |
| GridMain-to-gridHouse horizontal line | HIGH (connects the two meters visually) | LOW (single horizontal path) | P1 |
| Visual editor for intermediates | HIGH (most users configure via UI) | MEDIUM (pattern exists from individual device editor) | P1 |
| Localization | MEDIUM (needed for non-English users) | LOW (mechanical key addition) | P1 |
| Backward compatibility verification | HIGH (regression = users leave) | LOW (testing, not implementation) | P1 |
| Animated flow dots | MEDIUM (visual polish, matches existing card language) | LOW (reuse existing pattern) | P1 |
| Per-flow entity overrides | MEDIUM (accuracy for advanced users) | LOW (entity picker fields) | P2 |
| Secondary info on intermediates | MEDIUM (contextual data) | LOW (reuse SecondaryInfoType) | P2 |
| Tap action on intermediates | LOW (convenience) | LOW (reuse tap_action pattern) | P2 |
| Color customization for intermediate flows | LOW (aesthetics) | LOW (CSS variable per flow) | P3 |

**Priority key:**
- P1: Must have for launch -- MK8 is non-functional without these
- P2: Should have, add when possible -- improves MK8 experience
- P3: Nice to have, future consideration

## Competitor Feature Analysis

| Feature | HA Official Energy Card | Sunsynk Power Flow Card | power-flow-card-plus (sister project) | Our Approach |
|---------|------------------------|------------------------|---------------------------------------|--------------|
| Dual meter support | No -- single grid entity only | No -- designed for Sunsynk inverters | YES -- gridMain + gridHouse implemented on `feature/inline-curved-flows` | Port proven pattern from sister project |
| Intermediate consumers | No | No | YES -- up to 2 between meters | Port; same max 2 cap |
| Individual devices | No | Limited (aux load) | YES -- unlimited on right side | Already implemented, keep separate from intermediates |
| Inline SVG flows | No (uses HA's built-in rendering) | Custom SVG | YES -- inline with dynamic coordinates | Port the inline SVG architecture |
| Visual editor | Basic | Custom | YES -- full CRUD with drag-and-drop | Port intermediate editor components |
| Energy data integration | Native (it IS the HA energy card) | Power only (no energy accumulation) | Power only | Energy card variant -- uses HA energy data subscription for accumulated Wh/kWh values |
| Heat pump COP display | No | No | Via secondary_info | Support via secondary_info on intermediates |
| Wallbox charge state | No | No | Via secondary_info | Support via secondary_info on intermediates |

## Sources

- [Feature request: Support for devices positioned between Grid and Home (intermediate metering points)](https://github.com/flixlix/power-flow-card-plus/issues/861) -- original user request describing MK8 topology need
- [Messkonzept MK8 - acteno energy GmbH](https://messkonzepte.de/messkonzept-mk8-erzeugungsanlage-mit-haushalt-und-unterbrechbarer-verbrauchseinrichtung/) -- MK8 topology definition (SSL expired at research time)
- [Westnetz MK8 documentation](https://www.westnetz.de/content/dam/revu-global/westnetz/documents/onlineportale/aktuelles/erlaeuterungen-zummk8_2023-02-01.pdf) -- utility operator MK8 specification
- [Support Heat Pumps in Energy Dashboard](https://community.home-assistant.io/t/support-heat-pumps-in-energy-dashboard/650033) -- HA community discussion on heat pump visualization gaps
- [power-flow-card-plus GitHub](https://github.com/flixlix/power-flow-card-plus) -- sister project with MK8 implementation
- [energy-flow-card-plus GitHub](https://github.com/flixlix/energy-flow-card-plus) -- this project
- `MIGRATION.md` in this repository -- detailed blueprint of all changes from sister project

---
*Feature research for: MK8 dual-meter energy flow visualization*
*Researched: 2026-03-05*
