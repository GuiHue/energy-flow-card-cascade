# Codebase Concerns

**Analysis Date:** 2026-03-05

## Tech Debt

**God File - Main Component (1926 lines):**
- Issue: `src/energy-flow-card-plus.ts` contains all rendering logic, state computation, color management, SVG animation, and event handling in a single 1926-line file. The `render()` method alone spans approximately 750 lines of inline HTML/SVG template literals.
- Files: `src/energy-flow-card-plus.ts`
- Impact: Extremely difficult to modify, test, or extend. Any change risks regressions across unrelated features. New energy sources (e.g., wind, generator) would require modifying this already-oversized file.
- Fix approach: Extract into smaller components: separate LitElement components for each circle (solar, grid, battery, home, individual), a flow-lines component, and a state-computation service. Move color/style logic into a dedicated utility.

**Duplicate Type Definitions for EnergyFlowCardPlusConfig:**
- Issue: `EnergyFlowCardPlusConfig` is defined in both `src/types.ts` (line 77) and `src/energy-flow-card-plus-config.ts` (line 82) with different properties. The `types.ts` version includes `sections`, `height`, `round`, `unit_prefix`, etc. while the config version includes `entities`, `dashboard_link`, flow rate settings, etc. They share only the `energy_date_selection` field.
- Files: `src/types.ts`, `src/energy-flow-card-plus-config.ts`
- Impact: Confusing for developers. The main component imports from `energy-flow-card-plus-config.ts`, while `src/utils/index.ts` imports from `src/types.ts`. These appear to represent two different card architectures coexisting in the same codebase -- a Sankey/cascade style (types.ts) and the energy distribution circle style (energy-flow-card-plus-config.ts).
- Fix approach: Consolidate into a single type definition file. Determine which properties belong to the active card design and remove dead types.

**Typo in Config Interface - `seconday_info`:**
- Issue: The `fossil_fuel_percentage` config interface has a typo: `seconday_info` instead of `secondary_info`.
- Files: `src/energy-flow-card-plus-config.ts` (line 77)
- Impact: The fossil fuel percentage entity's secondary info may not work correctly if users configure it using the correctly-spelled property name. The main component accesses `entities.fossil_fuel_percentage?.secondary_info` (correct spelling) which would never match the misspelled interface property.
- Fix approach: Rename `seconday_info` to `secondary_info` in the `EntitiesConfig` interface.

**Pervasive `any` Type Usage:**
- Issue: Multiple files disable `@typescript-eslint/no-explicit-any` at the file level. The `tsconfig.json` has `noImplicitAny: false`, undermining TypeScript's type safety. Key methods like `hasField`, `computeFieldIcon`, `computeFieldName` all accept `any` parameters.
- Files: `src/energy-flow-card-plus.ts` (line 1), `src/utils/index.ts` (line 1), `src/energy/index.ts` (lines 1-2), `src/ui-editor/ui-editor.ts` (line 1)
- Impact: Runtime errors that TypeScript should catch at compile time. Refactoring is risky because types don't accurately represent runtime shapes.
- Fix approach: Enable `noImplicitAny: true` in `tsconfig.json`. Replace `any` parameters with proper typed interfaces, starting with the most-used methods like `hasField`, `computeFieldIcon`, and `computeFieldName`.

**Deprecated Properties Still in Types:**
- Issue: `substract_entities` (misspelling of `subtract_entities`) and `remaining` are marked `@deprecated` but still present in `EntityConfig`.
- Files: `src/types.ts` (lines 17-18, lines 31-37)
- Impact: New code might accidentally use deprecated fields. No migration path or runtime warning is provided.
- Fix approach: Add runtime deprecation warnings that log when deprecated fields are used, then remove after a major version bump.

**Extensive eslint-disable Comments:**
- Issue: 20+ eslint-disable directives across the codebase suppress important rules including `no-explicit-any`, `no-unused-vars`, `explicit-module-boundary-types`, and `no-redeclare`.
- Files: `src/energy-flow-card-plus.ts`, `src/energy/index.ts`, `src/energy/subscribe-mixin.ts`, `src/utils/index.ts`, `src/ui-editor/ui-editor.ts`
- Impact: Linting rules exist for a reason. Suppressing them masks real issues and makes the linter less useful across the project.
- Fix approach: Address each suppression individually -- fix the underlying code issue rather than suppressing the rule.

## Known Bugs

**Inverted `display_zero_tolerance` Logic for Grid:**
- Symptoms: The `display_zero_tolerance` check for grid consumption and production resets the value to 0 when the tolerance is LESS THAN OR EQUAL TO the state value, which is the opposite of expected behavior. Tolerance should reset when the state is below the tolerance, not above it.
- Files: `src/energy-flow-card-plus.ts` (lines 623-625, 641-643)
- Trigger: Configure `display_zero_tolerance` on a grid entity. Values above the tolerance get zeroed out instead of values below it.
- Workaround: The solar and battery tolerance checks (lines 735-737, 747-750) use the correct logic (`>=` comparing tolerance to state), so this inconsistency only affects grid entities.

**`hasField` Method Has Operator Precedence Bug:**
- Symptoms: The boolean expression in `hasField` mixes `||`, `&&`, and ternary operators without proper grouping, leading to incorrect field visibility determination.
- Files: `src/energy-flow-card-plus.ts` (lines 289-299)
- Trigger: Pass `acceptStringState: true` with certain field configurations. The ternary `? typeof ... : false` binds unexpectedly due to missing parentheses.
- Workaround: None known.

**Missing `break` in Switch Statement (fire-dom-event):**
- Symptoms: The `fire-dom-event` case in `handleAction` falls through silently (no break statement).
- Files: `src/handle-actions.ts` (lines 120-122)
- Trigger: Using `fire-dom-event` action type. Currently benign since it is the last case, but adding new cases below it would cause bugs.
- Workaround: Not currently causing issues since it is the last case.

**Error Logging Debounced to 60 Seconds:**
- Symptoms: Entity errors are debounced with a 60-second window, meaning only the first error per minute is logged. Subsequent different errors within that window are silently dropped.
- Files: `src/logging.ts` (line 16)
- Trigger: Multiple entities become unavailable within a 60-second window; only the first error is shown.
- Workaround: Check browser console for full error output.

## Security Considerations

**XSS via `dashboard_link` Config:**
- Risk: The `dashboard_link` value from user config is injected directly into an `href` attribute without sanitization. A malicious config could inject `javascript:` URIs.
- Files: `src/energy-flow-card-plus.ts` (line 1901)
- Current mitigation: LitElement's `html` tagged template provides some protection, and the config is only settable by dashboard admins. Home Assistant's card config is generally admin-only.
- Recommendations: Validate that `dashboard_link` starts with `/` or `https://` to prevent `javascript:` URIs.

**`window.open` Without `noopener`:**
- Risk: The URL action handler calls `window.open(actionConfig.url_path)` without `noopener` or `noreferrer`, potentially allowing the opened page to access `window.opener`.
- Files: `src/handle-actions.ts` (line 87)
- Current mitigation: Home Assistant typically runs in a trusted local network context.
- Recommendations: Use `window.open(url, '_blank', 'noopener,noreferrer')`.

## Performance Bottlenecks

**All State Computation Happens in `render()`:**
- Problem: Every render cycle recomputes all entity states, colors, circumferences, display values, and SVG animations inline within the `render()` method. This includes dozens of `this.style.setProperty()` calls that trigger style recalculations.
- Files: `src/energy-flow-card-plus.ts` (lines 372-1912, the entire `render()` method)
- Cause: No memoization or reactive property-based computation. State derivation is not separated from rendering.
- Improvement path: Move state computation to `willUpdate()` or use `@state()` properties with getters. Use `memoize-one` (already a dependency but not used in the main component) for expensive calculations. Batch `style.setProperty()` calls.

**Polling Loop for Energy Data Collection:**
- Problem: `hassSubscribe()` uses a recursive `setTimeout` polling loop (100ms interval) that runs for up to 10 seconds waiting for energy data, with an additional 20-second fallback timer.
- Files: `src/energy-flow-card-plus.ts` (lines 57-81)
- Cause: The HA energy data collection may not be immediately available when the card loads.
- Improvement path: Use a MutationObserver or event-based approach instead of polling. At minimum, use exponential backoff instead of fixed 100ms intervals.

**Width Measurement on Every Update:**
- Problem: `updated()` calls `getComputedStyle()` on every property change, which forces a layout reflow.
- Files: `src/energy-flow-card-plus.ts` (lines 1914-1923)
- Cause: Width is needed for responsive layout adjustments.
- Improvement path: Use `ResizeObserver` instead of measuring on every update cycle.

## Fragile Areas

**Energy Flow Calculation Chain:**
- Files: `src/energy-flow-card-plus.ts` (lines 610-798)
- Why fragile: Solar-to-home, battery-to-grid, grid-to-battery, and solar-to-battery calculations form a sequential dependency chain where each value depends on previously computed values. Negative value handling (lines 758-770) mutates state in place. The calculation has multiple branches for different entity configurations (solar only, battery only, both, neither).
- Safe modification: Any change to energy flow math must be validated against all configuration combinations: solar+battery+grid, solar+grid, battery+grid, grid-only. The lack of unit tests for this logic makes changes especially risky.
- Test coverage: Zero test coverage. Only i18n has tests.

**Color/Style Setting Logic:**
- Files: `src/energy-flow-card-plus.ts` (lines 602-962)
- Why fragile: Over 30 individual `this.style.setProperty()` calls are scattered throughout the render method. The color logic uses complex ternary chains comparing string values like `'consumption'`, `'production'`, and boolean `true`, making it easy to miss a case. A typo in `style.ts` (`--cirlce-grid-color` on line 25) differs from usage in the render method (`--circle-grid-color`), suggesting the CSS variable may not actually work.
- Safe modification: Extract all color logic into a single method that returns a color map. Test the color map separately.
- Test coverage: None.

**Individual Device Rendering (Dual Placement):**
- Files: `src/energy-flow-card-plus.ts` (lines 1267-1373 and lines 1629-1681)
- Why fragile: When both individual1 and individual2 are configured, individual1 is rendered in a completely different location (bottom row) with different SVG paths than when only individual1 exists (top row). The same rendering logic is duplicated in two places with subtle differences.
- Safe modification: Extract individual device rendering into a helper method that accepts position context.
- Test coverage: None.

## Scaling Limits

**Hard Limit of 2 Individual Devices:**
- Current capacity: Maximum 2 individual devices (individual1, individual2)
- Limit: Adding a third device requires significant restructuring of the type system, layout, and render logic.
- Scaling path: Refactor to use an array of individual devices (`individual: IndividualDeviceType[]`) instead of numbered properties. This would affect types, config schema, rendering, and the UI editor.

**Fixed Layout Constraints:**
- Current capacity: Fixed 80px circles, 500px max-width, hardcoded SVG path coordinates.
- Limit: Cards narrower than ~300px or wider than ~500px may not render correctly. Mobile-specific layouts are not supported.
- Scaling path: Make circle sizes and SVG paths relative to container width using CSS custom properties or dynamic viewBox calculations.

## Dependencies at Risk

**Outdated Build Toolchain:**
- Risk: Rollup v2 (`^2.70.2`), TypeScript 4.9 (`^4.9.5`), and ESLint v8 (`^8.14.0`) are all significantly outdated. Rollup is now at v4, TypeScript at v5.x, and ESLint at v9.x.
- Impact: Missing performance improvements, security patches, and modern features. Some devDependencies may have known vulnerabilities.
- Migration plan: Update to Rollup v4 (requires config migration), TypeScript 5.x (mostly backwards compatible), and ESLint v9 (requires flat config migration).

**`custom-card-helpers` Dependency:**
- Risk: This package (`^1.9.0`) is a community-maintained library for Home Assistant custom cards. It has not been actively maintained and imports deprecated HA frontend APIs.
- Impact: Future HA frontend updates may break compatibility. The `@ts-ignore` comments in `src/handle-actions.ts` suggest API mismatches already exist.
- Migration plan: Gradually replace with direct HA frontend API imports where possible.

**Duplicate `superstruct` Dependency:**
- Risk: `superstruct` appears in both `dependencies` and `devDependencies` at the same version (`^1.0.3`).
- Impact: Potential bundle size inflation if both are included. Confusing dependency management.
- Migration plan: Remove from `dependencies` if only used in build/dev tooling, or from `devDependencies` if used at runtime.

## Test Coverage Gaps

**Main Component Has Zero Tests:**
- What's not tested: All energy flow calculations, state computation, rendering logic, color determination, animation timing, user interaction handlers, and configuration validation.
- Files: `src/energy-flow-card-plus.ts` (1926 lines, 0% coverage)
- Risk: The energy balance calculations (solar-to-home, battery-to-grid, etc.) are the core value proposition of this card. Any regression in these calculations goes undetected. The inverted `display_zero_tolerance` bug (documented above) is evidence of this gap.
- Priority: High

**Utility Functions Untested:**
- What's not tested: `formatState`, `normalizeStateValue`, `getChildConnections`, `coerceNumber`, `isNumberValue`, `coerceStringArray`, `displayValue`
- Files: `src/utils/index.ts` (173 lines), `src/utils/get-default-config.ts` (64 lines)
- Risk: These are pure functions that would be trivial to test. `normalizeStateValue` handles unit conversion which is critical for correct energy display. The `formatState` function has a `while` loop that could theoretically loop up to 100 times.
- Priority: Medium

**Handle Actions Untested:**
- What's not tested: All action types (more-info, navigate, url, toggle, call-service, fire-dom-event), confirmation dialogs, haptic feedback.
- Files: `src/handle-actions.ts` (130 lines)
- Risk: User interaction regressions would go unnoticed.
- Priority: Low (mostly delegates to HA helpers)

**Only Test File is i18n Key Validation:**
- What's not tested: Everything except language file key consistency.
- Files: `__tests__/i18n.test.ts` (only test file)
- Risk: The test suite provides a false sense of coverage. It only verifies that translation files have matching keys -- it does not test any application logic.
- Priority: High -- establish testing patterns for the core logic.

---

*Concerns audit: 2026-03-05*
