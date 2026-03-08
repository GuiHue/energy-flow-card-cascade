# Phase 1: Prep and Type Cleanup - Research

**Researched:** 2026-03-05
**Domain:** TypeScript type cleanup, CSS fixes, SVG ID scoping in LitElement/Shadow DOM
**Confidence:** HIGH

## Summary

Phase 1 addresses four concrete tech debt items in a LitElement-based Home Assistant custom card: duplicate type definitions, a CSS variable typo, a config field typo, and SVG element ID collisions when multiple card instances appear on one dashboard.

All four issues are well-understood from source code analysis. The type consolidation involves removing a duplicate `EnergyFlowCardPlusConfig` from `types.ts` and updating one import in `utils/index.ts`. The CSS typo is a single character fix on one line. The config field typo is simpler than initially expected -- the misspelled field can simply be removed because the correct field is already inherited from `baseConfigEntity`. SVG ID scoping requires adding a per-instance UID and prefixing approximately 15 ID/href pairs in the render method.

**Primary recommendation:** Execute these as two small plans -- one for the three simple fixes (types, CSS, config typo) and one for SVG ID scoping which requires more careful implementation and testing.

<user_constraints>
## User Constraints (from CONTEXT.md)

### Locked Decisions
- `energy-flow-card-plus-config.ts` is the canonical source for `EnergyFlowCardPlusConfig`
- Remove the duplicate `EnergyFlowCardPlusConfig` interface from `types.ts`
- Update `Config` in `types.ts` to extend the canonical version from `energy-flow-card-plus-config.ts`
- Update `utils/index.ts` import to point at `energy-flow-card-plus-config.ts` instead of `types.ts`
- Leave `EntityType` union in `types.ts` as-is -- it will be extended in Phase 3 for MK8 entities
- Generate a short random instance ID per card: `Math.random().toString(36).slice(2, 8)`
- Create a private helper method `this._svgId('solar')` that returns `'{uid}-solar'`
- Prefix all SVG path IDs and their corresponding `mpath xlink:href` references
- Use the helper for both `id=` attributes and `#href` references -- single source of truth
- Fix `--cirlce-grid-color` to `--circle-grid-color` in `style.ts:25` (definition only)
- Rename `seconday_info` to `secondary_info` in the `fossil_fuel_percentage` type definition (`energy-flow-card-plus-config.ts:77`)
- Add config migration in `setConfig()`: if `entities.fossil_fuel_percentage.seconday_info` exists, copy it to `secondary_info`
- Log `console.warn` once when migration triggers, telling users to update their YAML

### Claude's Discretion
- Which non-SVG element IDs (e.g., `id="home-circle"`, `id="solar-icon"`) also need scoping -- determine based on actual collision risk
- Exact wording of the console.warn deprecation message

### Deferred Ideas (OUT OF SCOPE)
None -- discussion stayed within phase scope
</user_constraints>

<phase_requirements>
## Phase Requirements

| ID | Description | Research Support |
|----|-------------|-----------------|
| PREP-01 | Fix duplicate type definitions (EntityType union in types.ts vs config types) | Type consolidation plan: remove duplicate interface from types.ts, update Config to import from canonical source, update utils/index.ts import |
| PREP-02 | Fix CSS variable typo `--cirlce-grid-color` to `--circle-grid-color` | Single line fix in style.ts:25; consumers already use correct spelling |
| PREP-03 | Fix `seconday_info` typo in type definitions | Remove typo field from fossil_fuel_percentage intersection type (line 77); base class already provides correct field. Add config migration in setConfig() |
| PREP-04 | Scope SVG element IDs per card instance to prevent collisions | Generate per-instance UID, create _svgId() helper, prefix ~15 SVG path ID/href pairs |
</phase_requirements>

## Standard Stack

### Core
| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| lit | ^2.2.2 | Web component framework (LitElement) | Already in use; provides Shadow DOM encapsulation |
| TypeScript | (project configured) | Type system | Already in use; `tsc --noEmit` is the primary verification gate |

### Supporting
| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| custom-card-helpers | ^1.9.0 | HA card utilities, LovelaceCardConfig type | Already imported; provides base config types |
| jest | (devDep) | Test runner | Existing test infrastructure; `pnpm test` |

### Alternatives Considered
None -- this phase uses only existing dependencies.

**Installation:**
No new packages needed.

## Architecture Patterns

### Existing Project Structure
```
src/
  energy-flow-card-plus.ts      # Main LitElement component (1926 lines)
  energy-flow-card-plus-config.ts # Canonical config types (84 lines)
  types.ts                       # Sankey/utility types + DUPLICATE config (241 lines)
  style.ts                       # CSS custom properties and styles
  utils/index.ts                 # Utility functions (imports from types.ts - needs fix)
  ui-editor/                     # Visual config editor
  localize/                      # i18n
```

### Pattern 1: Type Inheritance Chain
**What:** The config type system uses intersection types with a base interface.
**When to use:** Understanding this is critical for PREP-01 and PREP-03.

The type chain is:
```typescript
// types.ts - base types used across config entities
export interface baseConfigEntity {
  entity: string | ComboEntity;
  secondary_info?: SecondaryInfoType;  // <-- correct field name
  // ... other shared fields
}

// energy-flow-card-plus-config.ts - canonical card config
export interface EntitiesConfig {
  fossil_fuel_percentage?: baseConfigEntity & {
    seconday_info: SecondaryInfoType;  // <-- TYPO, shadows base field
    // ... other fields
  };
}
export interface EnergyFlowCardPlusConfig extends LovelaceCardConfig, mainConfigOptions {
  entities: EntitiesConfig;
}

// types.ts - DUPLICATE (to be removed)
export interface EnergyFlowCardPlusConfig extends LovelaceCardConfig { ... }
export interface Config extends EnergyFlowCardPlusConfig { ... }
```

**Key insight for PREP-03:** Because `fossil_fuel_percentage` extends `baseConfigEntity` via intersection (`&`), it already inherits `secondary_info` from the base. The typo field `seconday_info` on line 77 is an *additional* field that is never read by runtime code (all runtime code accesses `secondary_info`). The fix is to simply **remove line 77** rather than rename it. However, the config migration is still needed for users who may have `seconday_info` in their YAML (since the type accepted it).

### Pattern 2: SVG Animation with mpath References
**What:** SVG flow dots use `<animateMotion>` with `<mpath xlink:href="#id">` to follow named paths.
**When to use:** Understanding this is critical for PREP-04.

```typescript
// Current pattern (IDs will collide across card instances):
<path id="solar" d="M0,0 C20,..." />
<circle>
  <animateMotion>
    <mpath xlink:href="#solar" />
  </animateMotion>
</circle>

// Fixed pattern:
<path id="${this._svgId('solar')}" d="M0,0 C20,..." />
<circle>
  <animateMotion>
    <mpath xlink:href="#${this._svgId('solar')}" />
  </animateMotion>
</circle>
```

### Pattern 3: Shadow DOM and ID Scoping
**What:** LitElement uses Shadow DOM, which provides CSS isolation but does NOT scope SVG IDs.
**Critical detail:** `<mpath xlink:href="#id">` resolves against the **document-level** ID namespace, not the shadow root. This means SVG path IDs from multiple card instances on the same dashboard WILL collide, causing all cards to animate along the same paths.

Non-SVG element IDs (like `id="home-circle"`, `id="solar-icon"`) are safe because:
1. They are only referenced via `this.shadowRoot.querySelector()` which is shadow-scoped
2. CSS selectors in Shadow DOM are already scoped
3. No cross-component `document.getElementById()` calls reference them

**Recommendation for Claude's Discretion item:** Non-SVG element IDs do NOT need scoping. Only SVG `<path>` IDs referenced by `<mpath xlink:href>` need the UID prefix because xlink:href resolves document-globally.

### Anti-Patterns to Avoid
- **Renaming the Config type in types.ts:** Don't rename `Config` -- just change what it extends. `Config` is the internal "fully resolved" config with required fields; it should extend the canonical `EnergyFlowCardPlusConfig` from `energy-flow-card-plus-config.ts`.
- **Using crypto.randomUUID() for SVG IDs:** Overkill and potentially unavailable in all HA WebView contexts. `Math.random().toString(36).slice(2, 8)` is sufficient for visual disambiguation.
- **Scoping non-SVG IDs:** Unnecessary work that touches many lines for no benefit (Shadow DOM already scopes them).

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| Unique ID generation | UUID library or complex hashing | `Math.random().toString(36).slice(2, 8)` | Only needs to be unique per page load; collision probability negligible for <100 cards |
| Config migration framework | Generic migration system | Simple `if` check in `setConfig()` | Only one field to migrate; YAGNI |

## Common Pitfalls

### Pitfall 1: Forgetting an mpath xlink:href Reference
**What goes wrong:** One SVG path ID gets prefixed but its corresponding `<mpath xlink:href="#id">` does not, breaking the animation silently (dot disappears).
**Why it happens:** There are ~15 ID/href pairs spread across 200+ lines of render template.
**How to avoid:** Use `_svgId()` helper for BOTH `id=` and `href=` references. After changes, grep for any remaining bare `id="` attributes on `<path>` elements and bare `xlink:href="#` without the helper.
**Warning signs:** Dots stop animating on any flow line.

### Pitfall 2: Import Cycle When Consolidating Types
**What goes wrong:** Moving the import of `EnergyFlowCardPlusConfig` in `types.ts` to come from `energy-flow-card-plus-config.ts` could create a circular import if `energy-flow-card-plus-config.ts` also imports from `types.ts`.
**Why it happens:** `energy-flow-card-plus-config.ts` already imports `ComboEntity`, `IndividualDeviceType`, `SecondaryInfoType`, `baseConfigEntity`, `baseEntity`, and `gridPowerOutage` from `types.ts`. Adding a reverse import from `types.ts` to `energy-flow-card-plus-config.ts` creates a cycle.
**How to avoid:** This is safe in TypeScript/ES modules because the cycle only involves type-level imports. TypeScript resolves interface inheritance at compile time. However, verify the build succeeds after the change.
**Warning signs:** Build errors about undefined types.

### Pitfall 3: The seconday_info Field is Non-Optional in the Type
**What goes wrong:** Simply removing line 77 changes the type shape -- the misspelled field was declared as required (no `?`), while the inherited `secondary_info` from `baseConfigEntity` is optional.
**Why it happens:** The typo field was declared as `seconday_info: SecondaryInfoType` (required) instead of `seconday_info?: SecondaryInfoType` (optional).
**How to avoid:** Removing the line is still correct because the required field was never actually populated by user configs (it was a type definition bug). No runtime code reads `seconday_info`. The inherited optional `secondary_info?` is the correct shape.

### Pitfall 4: CSS Variable Definition vs Usage Mismatch
**What goes wrong:** After fixing the CSS variable name, you might assume consumers need updating too.
**Why it happens:** Natural instinct to "fix both sides."
**How to avoid:** Consumers already use `--circle-grid-color` (correct spelling). Only the definition on `style.ts:25` has the typo. The fix resolves a latent bug where the variable was defined but never matched by consumers. Verify: `style.ts:297` uses `var(--circle-grid-color)` and `energy-flow-card-plus.ts:680` sets `--circle-grid-color`.

## Code Examples

### Type Consolidation (PREP-01)

**In `types.ts` -- remove the duplicate interface (lines 77-97) and update Config:**
```typescript
// REMOVE this entire interface (lines 77-97):
// export interface EnergyFlowCardPlusConfig extends LovelaceCardConfig { ... }

// ADD import at top of types.ts:
import { EnergyFlowCardPlusConfig } from './energy-flow-card-plus-config';

// KEEP Config but it now extends the imported type:
export interface Config extends EnergyFlowCardPlusConfig {
  unit_prefix: '' | keyof typeof UNIT_PREFIXES;
  round: number;
  height: number;
  min_box_height: number;
  min_box_distance: number;
  min_state: number;
  sections: Section[];
}
```

**In `utils/index.ts` -- update import source:**
```typescript
// BEFORE:
import { EnergyFlowCardPlusConfig } from '../types';

// AFTER:
import { EnergyFlowCardPlusConfig } from '../energy-flow-card-plus-config';
```

### CSS Variable Fix (PREP-02)

```typescript
// style.ts line 25
// BEFORE:
--cirlce-grid-color: var(--energy-grid-consumption-color, #488fc2);
// AFTER:
--circle-grid-color: var(--energy-grid-consumption-color, #488fc2);
```

### Config Field Typo Fix (PREP-03)

**In `energy-flow-card-plus-config.ts` line 77 -- remove the typo field:**
```typescript
// REMOVE this line:
    seconday_info: SecondaryInfoType;
// The correct `secondary_info?: SecondaryInfoType` is already inherited from baseConfigEntity
```

**In `energy-flow-card-plus.ts` setConfig() -- add migration:**
```typescript
public setConfig(config: EnergyFlowCardPlusConfig): void {
  // Migrate deprecated field name
  if ((config.entities?.fossil_fuel_percentage as any)?.seconday_info) {
    if (!(config.entities?.fossil_fuel_percentage as any)?.secondary_info) {
      (config.entities.fossil_fuel_percentage as any).secondary_info =
        (config.entities.fossil_fuel_percentage as any).seconday_info;
    }
    console.warn(
      '[energy-flow-card-plus] "seconday_info" is deprecated in fossil_fuel_percentage. ' +
      'Please update your YAML to use "secondary_info" instead.'
    );
  }

  // ... existing setConfig logic
}
```

### SVG ID Scoping (PREP-04)

**Add UID property and helper to the class:**
```typescript
export default class EnergyFlowCardPlus extends SubscribeMixin(LitElement) {
  private _uid = Math.random().toString(36).slice(2, 8);

  private _svgId(name: string): string {
    return `${this._uid}-${name}`;
  }
  // ...
}
```

**Update all SVG path IDs and mpath references:**
```typescript
// BEFORE:
<path id="solar" d="M0,0 C20,..." />
<mpath xlink:href="#solar" />

// AFTER:
<path id="${this._svgId('solar')}" d="M0,0 C20,..." />
<mpath xlink:href="#${this._svgId('solar')}" />
```

**Complete list of SVG IDs that need prefixing (from source analysis):**

| ID | Line(s) | Referenced by mpath at |
|----|---------|----------------------|
| `low-carbon` | 1216 | 1228 |
| `individual2` | 1297 | 1311 |
| `individual1` | 1350, 1634 | 1365, 1648 |
| `solar` | 1693 | 1709 |
| `return` | 1725 | 1741 |
| `battery-solar` | 1762 | 1774 |
| `grid` | 1795 | 1807 |
| `battery-home` | 1823 | 1839 |
| `battery-grid` | 1855 | 1875, 1890 |

**Total: 9 unique SVG path IDs, ~15 ID/href pairs to update.**

**SVG container IDs that do NOT need scoping** (Shadow DOM handles them):
- `solar-home-flow`, `solar-grid-flow`, `solar-battery-flow`, `grid-home-flow`, `battery-home-flow`, `battery-grid-flow` -- these are on `<svg>` wrapper elements, not referenced by `xlink:href`
- `home-circle`, `solar-icon`, `individual1-icon`, `individual2-icon`, `battery-state-of-charge-text` -- non-SVG-path elements, only accessed via shadow-scoped queries or CSS

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| `xlink:href` | `href` (SVG2) | SVG2 spec, widely supported | `xlink:href` still works and is used by this codebase; no need to change in Phase 1 |
| Lit 2 | Lit 3 | 2023 | Project uses Lit 2; upgrade deferred per project scope |

## Open Questions

1. **Does HA WebView support `Math.random()` reliably?**
   - What we know: `Math.random()` is universally supported in all JavaScript environments
   - What's unclear: Nothing, this is safe
   - Recommendation: Use as planned

2. **Should the UID be regenerated on each render or once per instance?**
   - What we know: It should be generated once per instance (class property initializer) so IDs remain stable across re-renders
   - What's unclear: Nothing
   - Recommendation: Assign as class property: `private _uid = Math.random().toString(36).slice(2, 8);`

## Validation Architecture

### Test Framework
| Property | Value |
|----------|-------|
| Framework | Jest (via pnpm test) |
| Config file | `jest.config.ts` |
| Quick run command | `pnpm test` |
| Full suite command | `pnpm test && pnpm typecheck` |

### Phase Requirements to Test Map
| Req ID | Behavior | Test Type | Automated Command | File Exists? |
|--------|----------|-----------|-------------------|-------------|
| PREP-01 | Only one canonical EnergyFlowCardPlusConfig type, all imports resolve | compile | `pnpm typecheck` (tsc --noEmit) | N/A (compiler check) |
| PREP-02 | CSS variable `--circle-grid-color` spelled correctly | compile + grep | `pnpm typecheck && grep -c 'cirlce' src/style.ts` (should be 0) | N/A (grep check) |
| PREP-03 | `secondary_info` spelled correctly, migration works | compile + manual | `pnpm typecheck` | No dedicated test |
| PREP-04 | Multiple cards render SVG flow dots independently | manual | Visual check: 2+ cards on HA dashboard | N/A (manual-only) |

### Sampling Rate
- **Per task commit:** `pnpm typecheck && pnpm test`
- **Per wave merge:** `pnpm typecheck && pnpm test && pnpm build`
- **Phase gate:** Full build green + manual visual verification of multi-card rendering

### Wave 0 Gaps
- No new test files needed -- Phase 1 verification is primarily compile-time (`tsc --noEmit`) and manual visual checks
- Config migration for PREP-03 could benefit from a unit test, but user explicitly stated "No unit tests needed for Phase 1"

## Sources

### Primary (HIGH confidence)
- Direct source code analysis of all files in `src/` -- types.ts, energy-flow-card-plus-config.ts, energy-flow-card-plus.ts, style.ts, utils/index.ts
- SVG specification: `<mpath xlink:href>` resolves against document-level ID namespace, not Shadow DOM
- LitElement Shadow DOM behavior: CSS and querySelector are scoped, but SVG xlink:href is not

### Secondary (MEDIUM confidence)
- Shadow DOM SVG ID scoping limitation is well-documented in web standards

### Tertiary (LOW confidence)
- None

## Metadata

**Confidence breakdown:**
- Standard stack: HIGH - no new dependencies, all existing code analyzed
- Architecture: HIGH - all four changes are well-scoped with exact line numbers identified
- Pitfalls: HIGH - import cycle, mpath reference completeness, and type shape issues all verified against source

**Research date:** 2026-03-05
**Valid until:** 2026-04-05 (stable codebase, no external dependency changes)
