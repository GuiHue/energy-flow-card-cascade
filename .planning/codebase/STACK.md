# Technology Stack

**Analysis Date:** 2026-03-05

## Languages

**Primary:**
- TypeScript ~4.9.5 - All source code in `src/`

**Secondary:**
- JSON - Localization files in `src/localize/languages/`
- JavaScript - Build configuration (`rollup.config.js`, `babel.config.js`)

## Runtime

**Environment:**
- Browser (runs inside Home Assistant frontend as a Lovelace custom card)
- No Node.js server runtime; this is a client-side web component

**Package Manager:**
- pnpm (lockfile: `pnpm-lock.yaml` present)

## Frameworks

**Core:**
- Lit ^2.2.2 - Web component framework (LitElement base class, decorators, html/svg tagged templates)
- lit-element ^2.4.0 - LitElement base (re-exported alongside Lit)
- lit-html ^2.7.0 - Template rendering

**Home Assistant Integration:**
- custom-card-helpers ^1.9.0 - HA Lovelace card utilities (HomeAssistant type, fireEvent, formatNumber, navigate, toggleEntity)
- home-assistant-js-websocket ^8.0.1 - HA WebSocket API client (HassEntities, HassEntity, Collection, UnsubscribeFunc)

**Testing:**
- Jest ^29.7.0 - Test runner
- @jest/globals ^29.7.0 - Jest type-safe globals
- Babel (core ^7.17.9, preset-env, preset-typescript) - Jest transform

**Build/Dev:**
- Rollup ^2.70.2 - Module bundler
  - @rollup/plugin-typescript ^8.3.2 - TS compilation
  - @rollup/plugin-babel ^5.3.1 - Babel transform
  - @rollup/plugin-commonjs ^21.1.0 - CJS interop
  - @rollup/plugin-node-resolve ^13.2.1 - Node module resolution
  - @rollup/plugin-json ^4.1.0 - JSON imports
  - @rollup/plugin-terser ^0.4.4 - Minification
  - rollup-plugin-minify-html-literals ^1.2.6 - HTML template minification
  - rollup-plugin-serve ^1.1.0 - Dev server (port 5000)

**Code Quality:**
- ESLint ^8.14.0 with @typescript-eslint, @open-wc/eslint-config, eslint-config-prettier, eslint-plugin-wc
- Prettier 2.8.8 (pinned version)

**Release:**
- semantic-release ^20.1.0 with @semantic-release/changelog, @semantic-release/git, semantic-release-replace-plugin
- conventional-changelog-conventionalcommits ^4.6.3

## Key Dependencies

**Critical:**
- `lit` ^2.2.2 - Core rendering framework; all UI is Lit web components
- `custom-card-helpers` ^1.9.0 - Required HA card integration layer (types, events, utilities)
- `home-assistant-js-websocket` ^8.0.1 - WebSocket communication with HA backend for entity states, statistics, subscriptions

**Functional:**
- `@mdi/js` ^7.2.96 - Material Design Icons as JS SVG paths
- `date-fns` ^3.6.0 - Date manipulation (addHours, differenceInDays) for energy statistics period calculation in `src/energy/index.ts`
- `memoize-one` ^6.0.0 - Single-result memoization for performance
- `superstruct` ^1.0.3 - Runtime data validation/coercion (config schema validation)
- `sortablejs` ^1.15.0 - Drag-and-drop sorting (likely for UI editor entity reordering)

**Infrastructure:**
- `tslib` ^2.4.0 - TypeScript runtime helpers

## Configuration

**TypeScript (`tsconfig.json`):**
- Target: ES2017
- Module: ESNext
- Strict mode enabled (but `noImplicitAny: false`)
- `experimentalDecorators: true` (required for Lit decorators)
- `noEmit: true` (Rollup handles emit via its own TS plugin)

**Build (`rollup.config.js`):**
- Entry point: `src/energy-flow-card-plus.ts`
- Output: `dist/` directory, ES module format, inlined dynamic imports
- Dev mode: detected via `ROLLUP_WATCH` env var, enables serve on port 5000

**HACS (`hacs.json`):**
- Filename: `energy-flow-card-plus.js`
- Render README enabled

## Build Commands

```bash
pnpm build            # Production build (rollup -c)
pnpm start            # Dev build with watch + serve (rollup -wc)
pnpm watch            # Watch mode without serve (rollup -c --watch)
pnpm lint             # ESLint on src/*
pnpm typecheck        # tsc --noEmit
pnpm format:write     # Prettier write
pnpm format:check     # Prettier check
pnpm test             # Jest
pnpm precommit        # typecheck + format:write + test
```

## Platform Requirements

**Development:**
- Node.js (version not pinned, no .nvmrc)
- pnpm package manager
- Home Assistant instance for testing (card loads in HA frontend)

**Production:**
- Home Assistant with Lovelace dashboard
- HACS (Home Assistant Community Store) for installation
- Single bundled JS file (`energy-flow-card-plus.js`) served by HA frontend

---

*Stack analysis: 2026-03-05*
