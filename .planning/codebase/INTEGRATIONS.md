# External Integrations

**Analysis Date:** 2026-03-05

## APIs & External Services

**Home Assistant WebSocket API:**
- This card runs entirely within the Home Assistant frontend and communicates exclusively via the HA WebSocket API
- SDK/Client: `home-assistant-js-websocket` ^8.0.1
- Auth: Handled by HA frontend (card receives authenticated `hass` object automatically)

**WebSocket Calls Used:**

1. **`recorder/statistics_during_period`** - Fetches energy statistics
   - File: `src/energy/index.ts` (lines 113-128, `fetchStatistics` function)
   - Parameters: start_time, end_time, statistic_ids, period (5minute/hour/day/week/month)
   - Used by: `getStatistics()` to compute energy consumption/production sums

2. **`config/entity_registry/get`** - Fetches extended entity registry info
   - File: `src/hass.ts` (lines 37-44, `getExtendedEntityRegistryEntry` function)
   - Parameters: entity_id
   - Used by: `getEntityArea()` to resolve entity-to-area mappings

3. **Energy Data Collection** - Subscribes to HA's internal energy data collection
   - File: `src/energy/index.ts` (lines 105-111, `getEnergyDataCollection` function)
   - Accesses `hass.connection._energy` collection directly
   - Provides: EnergyData with preferences, statistics, CO2 signal data, fossil energy consumption

**Home Assistant Frontend Events:**
- File: `src/handle-actions.ts`
- `hass-more-info` - Opens entity detail dialog
- `hass-notification` - Shows toast notifications
- `ll-custom` - Fires custom Lovelace events (fire-dom-event action)

**Home Assistant Services (called via actions):**
- File: `src/handle-actions.ts` (lines 101-117)
- `hass.callService(domain, service, data, target)` - Generic service calls triggered by user tap/hold/double-tap actions

## Data Storage

**Databases:**
- None directly. All data comes from Home Assistant's recorder database via WebSocket API.

**File Storage:**
- None. Card configuration stored in HA's Lovelace dashboard config (YAML or UI-managed).

**Caching:**
- `memoize-one` used for single-result memoization of computed values
- HA's internal `EnergyCollection` handles data caching and refresh cycles

## Authentication & Identity

**Auth Provider:**
- Home Assistant (built-in)
- The card receives an authenticated `hass` object from the HA frontend framework
- User ID accessed via `hass.user.id` (used for action confirmation exemptions in `src/handle-actions.ts`)

## Monitoring & Observability

**Error Tracking:**
- Custom logging module at `src/logging.ts`
- `logError()` function used for error reporting

**Logs:**
- Console-based logging (browser developer tools)

## CI/CD & Deployment

**Hosting:**
- Self-hosted within Home Assistant instances
- Distributed via HACS (Home Assistant Community Store)
- Config: `hacs.json` declares filename and metadata

**Release Pipeline:**
- semantic-release ^20.1.0 for automated versioning
- Plugins: @semantic-release/changelog, @semantic-release/git
- Conventional commits format
- GitHub-based (repository: `git@github.com:flixlix/energy-flow-card-plus.git`)

**CI Pipeline:**
- Not detected in repository files (no `.github/workflows/` explored, but semantic-release implies GitHub Actions usage)

## Environment Configuration

**Required env vars:**
- None for the card itself (runs in browser)
- `ROLLUP_WATCH` - Auto-set by Rollup, controls dev server activation

**Secrets location:**
- Not applicable. Card has no secrets; authentication handled by HA frontend.

## Webhooks & Callbacks

**Incoming:**
- None. Card receives data via HA WebSocket subscriptions, not webhooks.

**Outgoing:**
- None.

## Localization

**i18n System:**
- Custom implementation at `src/localize/localize.ts`
- 15 languages supported: cs, de, dk, en, es, fi, fr, it, nl, pl, pt-BR, pt-PT, ru, sk, sv
- Language files: `src/localize/languages/*.json`
- Language detection: reads `localStorage.getItem("selectedLanguage")`, falls back to "en"

## Key Integration Patterns

**SubscribeMixin Pattern:**
- File: `src/energy/subscribe-mixin.ts`
- Copied from HA frontend source
- Manages WebSocket subscription lifecycle (subscribe on connect, unsubscribe on disconnect)
- Main card class `EnergyFlowCardPlus` extends `SubscribeMixin(LitElement)`

**Card Registration:**
- File: `src/utils/register-custom-card.ts`
- Registers with HA's custom element registry as `energy-flow-card-plus`
- Provides `getStubConfig()` for default configuration generation
- Provides `getConfigElement()` for visual UI editor (`energy-flow-card-plus-editor`)

---

*Integration audit: 2026-03-05*
