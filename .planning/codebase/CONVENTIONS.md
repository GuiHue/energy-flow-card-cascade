# Coding Conventions

**Analysis Date:** 2026-03-05

## Naming Patterns

**Files:**
- Use kebab-case for all TypeScript files: `energy-flow-card-plus.ts`, `get-default-config.ts`, `subscribe-mixin.ts`
- Use kebab-case for JSON language files: `pt-BR.json`, `pt-PT.json`
- Use underscore prefix for "internal" schema aggregation files: `_schema-all.ts`, `_schema-base.ts`

**Functions:**
- Use camelCase for all functions and methods: `formatState()`, `coerceNumber()`, `getEntityState()`
- Use camelCase for exported functions: `setupCustomlocalize()`, `registerCustomCard()`, `getStatistics()`
- Private class methods use camelCase with no prefix: `private circleRate()`, `private openDetails()`
- Arrow function class members for methods that reference `this`: `private entityAvailable = (entityId: string): boolean =>`

**Variables:**
- Use camelCase for variables and properties: `energyDataTimeout`, `circleCircumference`, `defaultValues`
- Use UPPER_SNAKE_CASE for module-level constants: `UNIT_PREFIXES`, `MIN_LABEL_HEIGHT`, `DEFAULT_ENTITY_CONF`
- Use snake_case for config property names (matching Home Assistant YAML convention): `entity_id`, `unit_of_measurement`, `color_icon`, `energy_date_selection`

**Types:**
- Use PascalCase for interfaces and types: `EntityConfig`, `EnergyFlowCardPlusConfig`, `ConnectionState`
- Use PascalCase for classes: `EnergyFlowCardPlus`, `EnergyFlowCardPlusEditor`
- Suffix config types with `Config`: `Config`, `SectionConfig`, `EntitiesConfig`
- Suffix internal types with `Internal`: `EntityConfigInternal`
- Use `Type` suffix for union/utility types: `BoxType`, `EntityType`, `IndividualDeviceType`

## Code Style

**Formatting:**
- Prettier 2.8.8
- Config: `.prettierrc`
- Semicolons: always
- Trailing commas: `es5`
- Single quotes: `false` (double quotes)
- Print width: 150 characters
- Tab width: 2 spaces
- Arrow parens: always
- Line endings: LF (via `.editorconfig`)

**Linting:**
- ESLint 8 with `@typescript-eslint/parser`
- Config: `.eslintrc.ts`
- Extends: `@open-wc` and `prettier`
- Key rules:
  - `no-unused-vars`: off (replaced by `@typescript-eslint/no-unused-vars: warn`)
  - `class-methods-use-this`: off
  - `import/no-unresolved`: off
  - `no-use-before-define`: error (except functions)
  - `lines-between-class-members`: off
- Frequent use of inline `eslint-disable` comments for `@typescript-eslint/no-explicit-any`

**TypeScript:**
- Config: `tsconfig.json`
- Target: ES2017
- Module: ESNext with Node resolution
- Strict mode enabled, but `noImplicitAny: false`
- `noImplicitReturns: true`
- Experimental decorators enabled (for Lit)
- `skipLibCheck: true`
- JSON module resolution enabled

## Import Organization

**Order:**
1. ESLint disable comments (if needed)
2. Framework imports (`lit`, `lit/decorators`, `lit/directives/*`)
3. Third-party imports (`custom-card-helpers`, `home-assistant-js-websocket`, `superstruct`, `date-fns`)
4. Local imports (relative paths: `./types`, `../const`, `./utils`)

**Path Aliases:**
- No path aliases configured. All imports use relative paths.
- Use `./` for same-directory imports, `../` for parent directory

**Barrel Files:**
- `src/utils/index.ts` re-exports utility functions
- Individual utility files also exist at `src/utils/get-default-config.ts`, `src/utils/get-element-width.ts`
- Mix of barrel and direct imports throughout codebase

## Error Handling

**Patterns:**
- Throw `Error` objects with localized messages for config validation: `throw new Error(localize('common.invalid_configuration'))`
- Use `logError()` (debounced console.log) for non-fatal runtime errors like unavailable entities
- Render error cards via `renderError()` which creates an HA error card element
- Catch promises with `.catch(err => { this.error = err })` and store in component state
- Guard clauses returning `0`, `undefined`, or empty strings for missing entities rather than throwing
- Polling with timeout pattern: retry with `setTimeout` and reject after `energyDataTimeout` (10s)

## Logging

**Framework:** Console with styled output (no logging library)

**Patterns:**
- Version announcement on load via `console.groupCollapsed` with styled text in `src/logging.ts`
- Error logging via `logError()` - debounced (60s) `console.log` with color-coded prefix
- Debug logging via `console.debug` for energy data collection issues
- All logging uses the `%c` CSS styling pattern with brand color `#488fc2`

## Comments

**When to Comment:**
- JSDoc-style comments for complex utility methods with `@param` and `@returns` tags
- Inline comments for non-obvious logic (e.g., `/* show pointer if clickable entities is enabled */`)
- `@deprecated` tags in type definitions for removed/renamed properties
- License headers for borrowed code (e.g., Angular's `isNumberValue` function)
- `@NOTE` prefix for important implementation details

**JSDoc/TSDoc:**
- Used selectively on complex methods in the main component: `displayValue()`, `showLine()`, `computeFieldIcon()`, `computeFieldName()`, `convertColorListToHex()`
- Not used on simple utility functions or type definitions
- Include `@example` blocks for non-obvious transformations

## Function Design

**Size:** The main component file `src/energy-flow-card-plus.ts` is 1926 lines - a monolithic render method. Most utility functions are concise (5-30 lines).

**Parameters:**
- Use optional parameters with `?` suffix rather than overloads (except `coerceNumber` which uses overloads)
- Config objects preferred for complex parameter sets (e.g., `RegisterCardParams`)
- Use `any` type liberally in the main component (eslint-disabled at file level)

**Return Values:**
- Return `null` or `0` for missing/invalid data rather than throwing
- Return union types like `string | number | null` for flexible display values
- Use early returns for guard clauses

## Module Design

**Exports:**
- Main component: single `default` export of the class
- Utilities: named exports (`export function`)
- Types: named exports (`export interface`, `export type`)
- Constants: named `export const`
- Localization: default export of the `setupCustomlocalize` function

**Barrel Files:**
- `src/utils/index.ts` aggregates and re-exports utility functions
- `src/energy/index.ts` contains core energy data logic (not a pure barrel)
- No top-level barrel file for the entire `src/` directory

## Lit/Web Component Patterns

**Decorators:**
- `@customElement('tag-name')` for component registration
- `@property({ attribute: false })` for external properties (hass)
- `@state()` for internal reactive state
- `@query()` available but not heavily used

**Mixins:**
- `SubscribeMixin` pattern from Home Assistant frontend for data subscriptions
- Applied via `extends SubscribeMixin(LitElement)`

**Templates:**
- Use `html` tagged template literals from Lit
- Use `svg` tagged template literals for SVG content
- Use `css` tagged template for styles (in `src/style.ts`)
- Use `classMap` directive for conditional CSS classes
- Use `nothing` from Lit for conditional non-rendering

**Custom Card Registration:**
- Register via `registerCustomCard()` at module top level in `src/energy-flow-card-plus.ts`
- Implement `static getConfigElement()` for editor
- Implement `static getStubConfig()` for default config
- Implement `setConfig()` for config validation and normalization

## Config Validation

**Schema Validation:**
- Use `superstruct` library for config validation in the editor (`assert(config, cardConfigStruct)`)
- Schema definitions in `src/ui-editor/schema/` directory
- Use `memoize-one` for schema factory functions that depend on localization

---

*Convention analysis: 2026-03-05*
