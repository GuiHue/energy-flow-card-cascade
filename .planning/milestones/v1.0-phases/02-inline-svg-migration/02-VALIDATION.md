---
phase: 2
slug: inline-svg-migration
status: draft
nyquist_compliant: true
wave_0_complete: false
created: 2026-03-06
---

# Phase 2 — Validation Strategy

> Per-phase validation contract for feedback sampling during execution.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | Jest 29 |
| **Config file** | `jest.config.ts` |
| **Quick run command** | `pnpm test` |
| **Full suite command** | `pnpm test` |
| **Estimated runtime** | ~10 seconds |

---

## Sampling Rate

- **After every task commit:** Run `pnpm test`
- **After every plan wave:** Run `pnpm test && pnpm typecheck && pnpm build`
- **Before `/gsd:verify-work`:** Full suite must be green
- **Max feedback latency:** 15 seconds

---

## Per-Task Verification Map

| Task ID | Plan | Wave | Requirement | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|-----------|-------------------|-------------|--------|
| 02-01-01 | 01 | 1 | SVG-02 | unit | `pnpm test -- --testPathPattern=flowGeometry` | W0 | pending |
| 02-01-02 | 01 | 1 | SVG-03 | unit | `pnpm test -- --testPathPattern=flowGeometry` | W0 | pending |
| 02-02-01 | 02 | 2 | SVG-01 | manual | Visual inspection in HA dashboard | N/A | pending |
| 02-02-02 | 02 | 2 | SVG-04 | manual | Visual inspection in HA dashboard | N/A | pending |
| 02-02-03 | 02 | 2 | SVG-05 | manual | Visual inspection in HA dashboard | N/A | pending |
| 02-02-04 | 02 | 2 | SVG-06 | manual | Visual inspection (already inline) | N/A | pending |
| 02-02-05 | 02 | 2 | SVG-07 | manual | Visual inspection in HA dashboard | N/A | pending |
| 02-03-01 | 03 | 3 | SVG-08 | unit | `pnpm test -- --testPathPattern=style-cleanup` | W0 | pending |
| 02-03-02 | 03 | 3 | SVG-09 | manual | Visual inspection on resize | N/A | pending |
| 02-03-03 | 03 | 3 | SVG-10 | manual | Side-by-side visual comparison | N/A | pending |

*Status: pending / green / red / flaky*

---

## Wave 0 Requirements

- [ ] `__tests__/computeFlowGeometry.test.ts` — stubs for SVG-02, SVG-03 (computeFlowGeometry + coordinate math)
- [ ] `__tests__/style-cleanup.test.ts` — stubs for SVG-08 (verify no .lines CSS rules in output)

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| Flow lines render inline in spacer divs | SVG-01 | Visual rendering in Home Assistant | Load card in HA dashboard, verify flow lines visible between circles |
| Curved SVG paths render correctly | SVG-04 | Visual geometry verification | Check solar-home, solar-grid, battery-home, battery-grid curves are smooth and correctly directed |
| Straight horizontal paths render correctly | SVG-05 | Visual geometry verification | Check grid-to-home horizontal line is straight and spans full gap |
| Vertical flow lines render inline | SVG-06 | Already inline; visual confirmation | Verify solar-to-battery vertical line appears between circles |
| Animated dots on all flow lines | SVG-07 | Animation behavior | Verify dots animate along each flow path when entity has power flow |
| flex-shrink: 0 and dynamic --row-max-width | SVG-09 | Layout behavior on resize | Resize browser window; verify circles don't shrink and layout adapts |
| Backward compatibility gate | SVG-10 | End-to-end visual parity | Side-by-side screenshot comparison of pre- and post-migration rendering |

---

## Validation Sign-Off

- [x] All tasks have `<automated>` verify or Wave 0 dependencies
- [x] Sampling continuity: no 3 consecutive tasks without automated verify
- [x] Wave 0 covers all MISSING references
- [x] No watch-mode flags
- [x] Feedback latency < 15s
- [x] `nyquist_compliant: true` set in frontmatter

**Approval:** approved 2026-03-06
