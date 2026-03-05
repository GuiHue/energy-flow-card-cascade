# Codebase Structure

**Analysis Date:** 2026-03-05

## Directory Layout

```
energy-flow-card-cascade/
├── src/                          # All source code
│   ├── energy-flow-card-plus.ts  # Main card component (~900 lines)
│   ├── energy-flow-card-plus-config.ts  # Config interfaces
│   ├── types.ts                  # Core type definitions
│   ├── const.ts                  # Constants (unit prefixes, defaults)
│   ├── style.ts                  # CSS-in-JS styles (lit css)
│   ├── handle-actions.ts         # Tap/hold action handling
│   ├── hass.ts                   # Extended HA type definitions
│   ├── logging.ts                # Console logging utilities
│   ├── energy/                   # Energy data subscription layer
│   │   ├── index.ts              # Statistics fetching and collection access
│   │   └── subscribe-mixin.ts    # WebSocket subscription mixin
│   ├── localize/                 # Internationalization
│   │   ├── localize.ts           # Locale resolution and translation
│   │   └── languages/            # 15 language JSON files
│   │       ├── en.json
│   │       ├── de.json
│   │       ├── fr.json
│   │       └── ... (cs, dk, es, fi, it, nl, pl, pt-BR, pt-PT, ru, sk, sv)
│   ├── ui-editor/                # Visual config editor
│   │   ├── ui-editor.ts          # Editor LitElement component
│   │   └── schema/               # Form schemas per entity type
│   │       ├── _schema-all.ts    # Combined schemas + superstruct validation
│   │       ├── _schema-base.ts   # Shared schema helpers
│   │       ├── battery.ts        # Battery entity schema
│   │       ├── grid.ts           # Grid entity schema
│   │       ├── solar.ts          # Solar entity schema
│   │       ├── home.ts           # Home entity schema
│   │       ├── individual.ts     # Individual device schema
│   │       └── fossil_fuel_percentage.ts  # Fossil fuel schema
│   └── utils/                    # Shared utilities
│       ├── index.ts              # Core utils (formatting, coercion, connections)
│       ├── get-default-config.ts # Auto-config from HA entities
│       ├── get-element-width.ts  # DOM width measurement
│       └── register-custom-card.ts  # HA custom card registration
├── __tests__/                    # Test files
│   └── i18n.test.ts              # Localization test
├── dist/                         # Build output (gitignored)
├── rollup.config.js              # Rollup bundler configuration
├── tsconfig.json                 # TypeScript configuration
├── jest.config.ts                # Jest test configuration
├── babel.config.js               # Babel configuration
├── .eslintrc.ts                  # ESLint configuration
├── .prettierrc                   # Prettier configuration
├── .releaserc.js                 # Semantic release configuration
├── hacs.json                     # HACS (HA Community Store) metadata
├── package.json                  # Package manifest
├── pnpm-lock.yaml                # pnpm lockfile
└── .github/                      # GitHub templates and workflows
    ├── ISSUE_TEMPLATE/
    └── workflows/
```

## Directory Purposes

**`src/`:**
- Purpose: All application source code
- Contains: TypeScript components, types, utilities, styles, localization
- Key files: `energy-flow-card-plus.ts` (main component, ~900 lines)

**`src/energy/`:**
- Purpose: Home Assistant energy data integration
- Contains: WebSocket subscription mixin, statistics fetching, energy collection access
- Key files: `index.ts` (data fetching), `subscribe-mixin.ts` (lifecycle management)

**`src/localize/`:**
- Purpose: Multi-language support
- Contains: Translation resolver and JSON language files
- Key files: `localize.ts` (resolver), `languages/en.json` (base translations)

**`src/ui-editor/`:**
- Purpose: Visual card configuration editor
- Contains: LitElement editor component and HA form schemas
- Key files: `ui-editor.ts` (editor component), `schema/_schema-all.ts` (combined schemas)

**`src/ui-editor/schema/`:**
- Purpose: Define form field schemas for each entity type
- Contains: One schema file per entity type plus shared base schemas
- Key files: `_schema-all.ts` (aggregates all schemas + exports superstruct validation)

**`src/utils/`:**
- Purpose: Shared utility functions
- Contains: Number formatting, unit conversion, connection calculations, card registration
- Key files: `index.ts` (core utilities used throughout)

**`__tests__/`:**
- Purpose: Test files (Jest)
- Contains: Currently only i18n tests
- Key files: `i18n.test.ts`

## Key File Locations

**Entry Points:**
- `src/energy-flow-card-plus.ts`: Main card component and build entry point
- `src/ui-editor/ui-editor.ts`: Editor component (lazy-loaded)

**Configuration:**
- `rollup.config.js`: Build configuration (input: `src/energy-flow-card-plus.ts`, output: `dist/`)
- `tsconfig.json`: TypeScript compiler options
- `jest.config.ts`: Test runner configuration
- `.eslintrc.ts`: Linting rules
- `.prettierrc`: Code formatting rules
- `hacs.json`: HACS integration metadata

**Core Logic:**
- `src/energy-flow-card-plus.ts`: All rendering, state management, energy calculations
- `src/energy/index.ts`: Energy statistics fetching via `recorder/statistics_during_period` WebSocket
- `src/energy/subscribe-mixin.ts`: Subscription lifecycle management
- `src/utils/index.ts`: State formatting, unit normalization, connection geometry calculations
- `src/handle-actions.ts`: User interaction (tap, hold, double-tap) action dispatch

**Type Definitions:**
- `src/types.ts`: Core domain types (Box, Connection, Section, EntityConfig, Config)
- `src/energy-flow-card-plus-config.ts`: Card configuration interfaces (EntitiesConfig, EnergyFlowCardPlusConfig)
- `src/hass.ts`: Extended Home Assistant type definitions

**Styling:**
- `src/style.ts`: All CSS for the card (CSS custom properties, layout, animations)
- `src/const.ts`: Constants (unit prefixes, default entity config, min label height)

**Testing:**
- `__tests__/i18n.test.ts`: Localization completeness tests

## Naming Conventions

**Files:**
- kebab-case for all TypeScript files: `energy-flow-card-plus.ts`, `get-default-config.ts`
- Underscore prefix for "private/internal" schema files: `_schema-all.ts`, `_schema-base.ts`
- Language codes for translation files: `en.json`, `pt-BR.json`

**Directories:**
- kebab-case: `ui-editor`, no nesting deeper than 3 levels

**Custom Elements:**
- Card: `energy-flow-card-plus` (registered in `src/energy-flow-card-plus.ts`)
- Editor: `energy-flow-card-plus-editor` (registered in `src/ui-editor/ui-editor.ts`)

## Where to Add New Code

**New Energy Entity Type:**
- Config type: Add interface to `src/energy-flow-card-plus-config.ts` under `EntitiesConfig`
- Type definitions: Add to `src/types.ts` (`EntityType` union, related interfaces)
- Schema: Create `src/ui-editor/schema/{entity-name}.ts`, import in `src/ui-editor/schema/_schema-all.ts`
- Rendering: Add section in `render()` method of `src/energy-flow-card-plus.ts`
- Styling: Add CSS rules in `src/style.ts`

**New Utility Function:**
- Shared helpers: `src/utils/index.ts` (exported and used by main component)
- Energy-specific: `src/energy/index.ts`

**New Language:**
- Create `src/localize/languages/{lang-code}.json` (copy `en.json` as template)
- Import and register in `src/localize/localize.ts`

**New Test:**
- Place in `__tests__/` directory
- Name as `{feature}.test.ts`

**New Schema Fields:**
- Entity-specific: `src/ui-editor/schema/{entity}.ts`
- Shared base fields: `src/ui-editor/schema/_schema-base.ts`

## Special Directories

**`dist/`:**
- Purpose: Build output - single bundled ES module
- Generated: Yes (by `pnpm build`)
- Committed: No (gitignored)

**`.github/`:**
- Purpose: GitHub issue templates and CI workflows
- Generated: No
- Committed: Yes

**`.planning/`:**
- Purpose: Project planning and analysis documents
- Generated: No (manual/tooling)
- Committed: Yes

**`node_modules/`:**
- Purpose: Installed dependencies
- Generated: Yes (by `pnpm install`)
- Committed: No (gitignored)

---

*Structure analysis: 2026-03-05*
