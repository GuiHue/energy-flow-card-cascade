# Architecture

**Analysis Date:** 2026-03-05

## Pattern Overview

**Overall:** Monolithic Web Component (Home Assistant Lovelace Custom Card)

**Key Characteristics:**
- Single LitElement-based web component registered as `energy-flow-card-plus`
- Renders an SVG-based energy flow visualization within an `<ha-card>` element
- Subscribes to Home Assistant energy data via WebSocket connection
- Companion editor component (`energy-flow-card-plus-editor`) for visual configuration
- All rendering logic lives in one large class (~900 lines) in `src/energy-flow-card-plus.ts`

## Layers

**Custom Element (Card):**
- Purpose: Main visualization component that renders the energy flow diagram
- Location: `src/energy-flow-card-plus.ts`
- Contains: Config parsing, entity state retrieval, energy calculations, SVG rendering
- Depends on: `src/energy/`, `src/utils/`, `src/localize/`, `src/style.ts`, `src/hass.ts`
- Used by: Home Assistant Lovelace dashboard

**Custom Element (Editor):**
- Purpose: Visual configuration editor for the card
- Location: `src/ui-editor/ui-editor.ts`
- Contains: HA form-based config UI, schema validation via `superstruct`
- Depends on: `src/ui-editor/schema/`, `src/localize/`, `src/energy-flow-card-plus-config.ts`
- Used by: Home Assistant card editor panel

**Energy Data Layer:**
- Purpose: Subscribe to and process Home Assistant energy statistics
- Location: `src/energy/index.ts`, `src/energy/subscribe-mixin.ts`
- Contains: WebSocket calls for statistics, energy collection subscription, sum growth calculations
- Depends on: `home-assistant-js-websocket`, `custom-card-helpers`, `date-fns`
- Used by: Main card component

**Configuration Types:**
- Purpose: TypeScript interfaces defining card configuration shape
- Location: `src/types.ts`, `src/energy-flow-card-plus-config.ts`
- Contains: Entity config, section config, box/connection types, action configs
- Depends on: `custom-card-helpers`, `home-assistant-js-websocket`
- Used by: All components

**Schema Layer:**
- Purpose: Define form schemas for the visual editor and validation structs
- Location: `src/ui-editor/schema/`
- Contains: Per-entity-type schemas (grid, solar, battery, home, individual, fossil_fuel_percentage)
- Depends on: `superstruct`, `memoize-one`, `src/localize/`
- Used by: Editor component

**Utilities:**
- Purpose: Shared helper functions
- Location: `src/utils/index.ts`, `src/utils/get-default-config.ts`, `src/utils/get-element-width.ts`, `src/utils/register-custom-card.ts`
- Contains: Number coercion, state formatting, unit normalization, connection calculations, error rendering
- Depends on: `custom-card-helpers`, `src/const.ts`
- Used by: Main card component

**Localization:**
- Purpose: i18n support for UI labels
- Location: `src/localize/localize.ts`, `src/localize/languages/*.json`
- Contains: 15 language files, locale resolution from `localStorage`
- Depends on: Nothing external
- Used by: Card component, editor component, schema definitions

**Styling:**
- Purpose: CSS-in-JS styles for the card
- Location: `src/style.ts`
- Contains: CSS custom properties for theming, layout for circles/lines/rows, animations
- Depends on: `lit`
- Used by: Main card component

## Data Flow

**Energy Data Subscription:**

1. Card connects to DOM, `SubscribeMixin` triggers `hassSubscribe()`
2. `getEnergyDataCollection()` polls for HA energy collection on `hass.connection` (with 10s timeout)
3. On successful collection, subscribes to energy data updates
4. Each update calls `getStatistics()` which fetches `recorder/statistics_during_period` via WebSocket
5. Statistics are reduced to per-entity sum growth values and stored in `this.states`
6. LitElement reactivity triggers re-render

**Render Cycle:**

1. `render()` reads `this._config.entities` to determine which energy sections exist (grid, solar, battery, home, individual1, individual2, fossil_fuel_percentage)
2. For each section, constructs a local state object (e.g., `grid`, `solar`, `battery`, `home`) with entity states, colors, icons, names, secondary info
3. Calculates derived values: grid-to-battery flow, solar-to-grid flow, home consumption, etc.
4. Renders an SVG diagram with animated flow lines and circular indicators
5. Each circle shows entity state value, icon, and optional secondary info

**Configuration Flow:**

1. User opens card editor -> `getConfigElement()` lazy-imports `src/ui-editor/ui-editor.ts`
2. Editor validates config with `superstruct` struct (`cardConfigStruct`)
3. Config changes fire `config-changed` events back to HA
4. `setConfig()` on main card applies defaults via `coerceNumber()` and populates `entitiesArr`
5. Entity array change triggers subscription reset

**State Management:**
- `this._config` (EnergyFlowCardPlusConfig): User configuration, set via `setConfig()`
- `this.states` (HassEntities): Energy statistics states (from WebSocket subscription)
- `this.hass` (HomeAssistantReal): Live HA state object (injected by HA framework)
- `this._data` (EnergyData): Raw energy data from HA collection subscription
- `this._width` (number): Element width for responsive layout
- All state is managed via Lit `@state()` and `@property()` decorators for reactive rendering

## Key Abstractions

**Entity Types:**
- Purpose: Represent the fixed energy flow nodes (solar, grid, battery, home, individual1, individual2)
- Examples: `src/types.ts` (`EntityType` union type)
- Pattern: Each entity type has a corresponding config interface in `src/energy-flow-card-plus-config.ts` and schema in `src/ui-editor/schema/`

**SubscribeMixin:**
- Purpose: Mixin pattern for managing WebSocket subscriptions with lifecycle
- Examples: `src/energy/subscribe-mixin.ts`
- Pattern: Copied from HA frontend, wraps `connectedCallback`/`disconnectedCallback` to auto-subscribe/unsubscribe

**Box/Connection/Section (Cascade types):**
- Purpose: Types for the cascade/Sankey-style flow visualization
- Examples: `src/types.ts` (`Box`, `Connection`, `SectionState`, `ConnectionState`)
- Pattern: Used for the newer cascade rendering mode with parent-child entity relationships

**Action Handling:**
- Purpose: Handle tap/hold/double-tap actions on entities
- Examples: `src/handle-actions.ts`
- Pattern: Dispatches HA events (more-info, navigate, call-service, toggle, fire-dom-event)

## Entry Points

**Main Card:**
- Location: `src/energy-flow-card-plus.ts`
- Triggers: Registered as custom element `energy-flow-card-plus` via `@customElement` decorator and `registerCustomCard()`
- Responsibilities: Full card lifecycle - config validation, energy data subscription, SVG rendering

**Build Entry:**
- Location: Rollup config `rollup.config.js` uses `src/energy-flow-card-plus.ts` as input
- Triggers: `pnpm build` or `pnpm start`
- Responsibilities: Produces single bundled ES module at `dist/energy-flow-card-plus.js`

**Editor (Lazy-loaded):**
- Location: `src/ui-editor/ui-editor.ts`
- Triggers: Dynamic import when user opens card config editor (`getConfigElement()`)
- Responsibilities: Renders HA form-based configuration UI

## Error Handling

**Strategy:** Defensive with user-facing error cards and console logging

**Patterns:**
- Config validation throws errors with localized messages in `setConfig()` (`src/energy-flow-card-plus.ts` line 101-106)
- Unavailable entities logged via debounced `logError()` (`src/logging.ts`) and return 0/undefined
- Energy data timeout (10s) sets `this.error` which renders an error card
- `renderError()` utility creates HA error card elements (`src/utils/index.ts`)
- Editor validates config shape using `superstruct` `assert()` (`src/ui-editor/ui-editor.ts` line 28)

## Cross-Cutting Concerns

**Logging:** Console-based via `src/logging.ts`. Version logged on load. Errors debounced at 60s intervals.
**Validation:** `superstruct` for editor config validation. Manual checks in `setConfig()` for required entities.
**Authentication:** Not applicable - runs within authenticated HA frontend context.
**Localization:** Custom i18n system in `src/localize/localize.ts` reading from `localStorage.selectedLanguage`.
**Theming:** Extensive CSS custom properties in `src/style.ts` mapping to HA theme variables (`--energy-solar-color`, `--energy-grid-consumption-color`, etc.).

---

*Architecture analysis: 2026-03-05*
