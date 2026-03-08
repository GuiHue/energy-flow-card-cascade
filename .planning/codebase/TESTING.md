# Testing Patterns

**Analysis Date:** 2026-03-05

## Test Framework

**Runner:**
- Jest 29.7.0
- Config: `jest.config.ts`

**Assertion Library:**
- Jest built-in (`expect` from `@jest/globals`)

**Transpilation:**
- Babel with `@babel/preset-env` (targeting current Node) and `@babel/preset-typescript`
- Config: `babel.config.js`

**Run Commands:**
```bash
pnpm test               # Run all tests
pnpm precommit          # Runs typecheck + format + test
```

## Test File Organization

**Location:**
- Separate `__tests__/` directory at project root (not co-located with source)

**Naming:**
- `[feature].test.ts` pattern: `i18n.test.ts`

**Structure:**
```
__tests__/
└── i18n.test.ts         # Language file validation
```

## Test Structure

**Suite Organization:**
```typescript
import { describe, expect, test } from "@jest/globals";

describe("Language files", () => {
  test("cs.json should have the same properties as en.json", () => {
    const csKeys = getAllKeys(cs);
    expect(csKeys).toEqual(enKeys);
  });
});
```

**Patterns:**
- Import test functions explicitly from `@jest/globals` (not relying on Jest globals)
- Single `describe` block per test file
- Individual `test()` calls (not `it()`) for each case
- Helper functions defined at file scope above the `describe` block
- No `beforeEach`/`afterEach` setup/teardown in existing tests

## Jest Configuration

**Key Settings:**
- `testEnvironment`: `"node"` (not jsdom - no DOM testing)
- `clearMocks`: `true` (automatically clear mock state before each test)
- `coverageProvider`: `"v8"`
- All other settings use Jest defaults (default `testMatch` pattern: `**/__tests__/**/*.[jt]s?(x)`)

## Mocking

**Framework:** Jest built-in (no additional mocking libraries)

**Patterns:**
- No mocking observed in existing tests
- Tests validate static data (JSON files) rather than runtime behavior
- No mocks for Home Assistant, Lit, or DOM APIs

**What is Mocked:**
- Nothing currently

**What is NOT Mocked:**
- Home Assistant connection/state (no component tests exist)
- Lit rendering pipeline (no component tests exist)
- Browser APIs (no DOM tests exist)

## Fixtures and Factories

**Test Data:**
```typescript
// Language JSON files serve as test fixtures
import en from "../src/localize/languages/en.json";
import cs from "../src/localize/languages/cs.json";

// Helper function to extract all nested keys for comparison
function getAllKeys(obj: { [key: string]: any }): string[] {
  let keys: string[] = [];
  for (const key in obj) {
    if (obj.hasOwnProperty(key)) {
      keys.push(key);
      if (typeof obj[key] === "object") {
        const nestedKeys = getAllKeys(obj[key]);
        keys = keys.concat(nestedKeys.map((nestedKey) => `${key}.${nestedKey}`));
      }
    }
  }
  return keys;
}
```

**Location:**
- No dedicated fixtures directory
- Test data comes from source files (language JSON files imported directly)

## Coverage

**Requirements:** None enforced (no `coverageThreshold` configured)

**View Coverage:**
```bash
# Not configured - would need to add --coverage flag
pnpm test -- --coverage
```

## Test Types

**Unit Tests:**
- Only i18n validation tests exist
- Verify all language JSON files have identical key structures to the English baseline (`en.json`)
- 13 language files tested: cs, de, dk, es, fi, fr, it, nl, pl, pt-BR, pt-PT, ru, sk
- Note: `sv.json` exists in source but is NOT tested in `__tests__/i18n.test.ts`

**Integration Tests:**
- Not present

**E2E Tests:**
- Not present

**Component Tests:**
- Not present (no Lit component rendering tests)

## Current Test Scope

The test suite is minimal. Only one test file exists (`__tests__/i18n.test.ts`) which validates that translation files maintain key parity with the English baseline. There are no tests for:

- Utility functions in `src/utils/index.ts` (e.g., `formatState`, `normalizeStateValue`, `coerceNumber`)
- Energy data processing in `src/energy/index.ts` (e.g., `getStatistics`, `calculateStatisticSumGrowth`)
- Config validation and normalization in `src/energy-flow-card-plus.ts`
- Action handling in `src/handle-actions.ts`
- UI editor behavior in `src/ui-editor/ui-editor.ts`
- The main component rendering logic (1926-line `src/energy-flow-card-plus.ts`)

## Adding New Tests

**Pure function tests (recommended starting point):**
- Place in `__tests__/` directory at project root
- Name as `[module].test.ts`
- Import from `@jest/globals`: `import { describe, expect, test } from "@jest/globals"`
- Good candidates for testing without mocks:
  - `formatState()`, `normalizeStateValue()`, `coerceNumber()`, `coerceStringArray()`, `isNumberValue()` from `src/utils/index.ts`
  - `calculateStatisticSumGrowth()` (currently not exported, would need to be exported) from `src/energy/index.ts`
  - `getDefaultConfig()` from `src/utils/get-default-config.ts` (requires HA mock)

**Component tests (would require additional setup):**
- Would need `jsdom` test environment or `@open-wc/testing`
- Would need mocks for `HomeAssistant`, `custom-card-helpers`, and `home-assistant-js-websocket`
- Not currently set up

---

*Testing analysis: 2026-03-05*
