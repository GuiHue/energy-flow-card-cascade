# Phase 1: Prep and Type Cleanup - Context

**Gathered:** 2026-03-05
**Status:** Ready for planning

<domain>
## Phase Boundary

Fix tech debt (duplicate types, typos, SVG ID collisions) before the risky SVG migration in Phase 2. No new features, no architecture changes — just cleaning up the foundation so downstream work lands on stable ground.

Requirements: PREP-01, PREP-02, PREP-03, PREP-04

</domain>

<decisions>
## Implementation Decisions

### Type consolidation
- `energy-flow-card-plus-config.ts` is the canonical source for `EnergyFlowCardPlusConfig`
- Remove the duplicate `EnergyFlowCardPlusConfig` interface from `types.ts`
- Update `Config` in `types.ts` to extend the canonical version from `energy-flow-card-plus-config.ts`
- Update `utils/index.ts` import to point at `energy-flow-card-plus-config.ts` instead of `types.ts`
- Leave `EntityType` union in `types.ts` as-is — it will be extended in Phase 3 for MK8 entities

### SVG ID scoping
- Generate a short random instance ID per card: `Math.random().toString(36).slice(2, 8)`
- Create a private helper method `this._svgId('solar')` that returns `'{uid}-solar'`
- Prefix all SVG path IDs and their corresponding `mpath xlink:href` references
- Use the helper for both `id=` attributes and `#href` references — single source of truth

### CSS variable typo
- Fix `--cirlce-grid-color` to `--circle-grid-color` in `style.ts:25` (definition only)
- Consumers already use the correct spelling — this fix resolves a latent bug where the variable was defined but never matched

### Config field typo
- Rename `seconday_info` to `secondary_info` in the `fossil_fuel_percentage` type definition (`energy-flow-card-plus-config.ts:77`)
- Add config migration in `setConfig()`: if `entities.fossil_fuel_percentage.seconday_info` exists, copy it to `secondary_info`
- Log `console.warn` once when migration triggers, telling users to update their YAML

### Claude's Discretion
- Which non-SVG element IDs (e.g., `id="home-circle"`, `id="solar-icon"`) also need scoping — determine based on actual collision risk
- Exact wording of the console.warn deprecation message

</decisions>

<code_context>
## Existing Code Insights

### Reusable Assets
- `setConfig()` method in `energy-flow-card-plus.ts:101` — natural place to add config migration logic
- Jest configured with `pnpm test`, one existing test file (`__tests__/i18n.test.ts`)

### Established Patterns
- LitElement component with Shadow DOM (`src/energy-flow-card-plus.ts`)
- SVG flow lines use `animateMotion` with `mpath xlink:href="#id"` pattern — ~15 ID/href pairs to update
- CSS custom properties defined in tagged template literal (`src/style.ts`)
- Config types split across `types.ts` (Sankey/utility types) and `energy-flow-card-plus-config.ts` (card config)

### Integration Points
- `utils/index.ts` imports `EnergyFlowCardPlusConfig` from `types.ts` — needs updating
- `ui-editor/ui-editor.ts` and `utils/get-default-config.ts` already import from correct file
- `energy-flow-card-plus.ts` already imports from correct file

</code_context>

<specifics>
## Specific Ideas

- Testing via `pnpm start` which serves the built JS file — user has a running HA instance to test against
- Manual verification: add 2+ cards to a HA dashboard, verify dot animations are independent per card
- TypeScript compile (`tsc --noEmit`) + full build as primary verification gate
- No unit tests needed for Phase 1 — verification is compile + manual visual check

</specifics>

<deferred>
## Deferred Ideas

None — discussion stayed within phase scope

</deferred>

---

*Phase: 01-prep-and-type-cleanup*
*Context gathered: 2026-03-05*
