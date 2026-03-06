---
phase: 3
slug: mk8-entity-rendering
status: draft
nyquist_compliant: false
wave_0_complete: false
created: 2026-03-06
---

# Phase 3 -- Validation Strategy

> Per-phase validation contract for feedback sampling during execution.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | Jest 29.7 |
| **Config file** | `jest.config.ts` |
| **Quick run command** | `pnpm test` |
| **Full suite command** | `pnpm test` |
| **Estimated runtime** | ~5 seconds |

---

## Sampling Rate

- **After every task commit:** Run `pnpm test`
- **After every plan wave:** Run `pnpm test && pnpm typecheck`
- **Before `/gsd:verify-work`:** Full suite must be green
- **Max feedback latency:** 10 seconds

---

## Per-Task Verification Map

| Task ID | Plan | Wave | Requirement | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|-----------|-------------------|-------------|--------|
| 03-01-01 | 01 | 1 | MK8-08 | unit | `pnpm test -- --testPathPattern computeEnergyFlows` | No -- W0 | pending |
| 03-01-02 | 01 | 1 | MK8-12 | unit | `pnpm test -- --testPathPattern computeEnergyFlows` | No -- W0 | pending |
| 03-01-03 | 01 | 1 | MK8-03 | unit | `pnpm test -- --testPathPattern computeFlowGeometry` | Partial -- W0 | pending |
| 03-02-01 | 02 | 1 | MK8-01 | manual | Visual verification in HA dashboard | N/A | pending |
| 03-02-02 | 02 | 1 | MK8-02 | manual | Visual verification -- existing configs unchanged | N/A | pending |
| 03-02-03 | 02 | 1 | MK8-07 | manual | Visual verification | N/A | pending |
| 03-02-04 | 02 | 1 | MK8-08 | unit | `pnpm test -- --testPathPattern computeEnergyFlows` | W0 | pending |
| 03-03-01 | 03 | 2 | MK8-04 | manual | Visual verification in HA dashboard | N/A | pending |
| 03-03-02 | 03 | 2 | MK8-05 | manual | Visual verification | N/A | pending |
| 03-03-03 | 03 | 2 | MK8-06 | manual | Visual verification | N/A | pending |
| 03-03-04 | 03 | 2 | MK8-09 | manual | Visual verification | N/A | pending |
| 03-03-05 | 03 | 2 | MK8-10 | unit | `pnpm test -- --testPathPattern computeEnergyFlows` | W0 | pending |
| 03-03-06 | 03 | 2 | MK8-11 | manual | Visual verification / interaction test | N/A | pending |
| 03-03-07 | 03 | 2 | MK8-12 | unit + manual | `pnpm test` + visual verification | Partial -- W0 | pending |

*Status: pending / green / red / flaky*

---

## Wave 0 Requirements

- [ ] `__tests__/computeEnergyFlows.test.ts` -- stubs for MK8-08, MK8-10, and backward compat tests for MK8-12
- [ ] Update `__tests__/computeFlowGeometry.test.ts` -- add hasGridMain parameter tests for MK8-03

*Wave 0 creates test stubs and backward compat snapshots before any production code changes.*

*Note: Backward compatibility tests (task 03-01-02) live inside `computeEnergyFlows.test.ts` alongside other energy calc tests -- no separate file needed.*

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| gridMain circle renders with correct icon/state | MK8-01 | LitElement rendering in HA dashboard | Configure `grid_main` entity, verify circle appears with `mdi:transmission-tower` icon and correct power value |
| gridHouse circle renders correctly when gridMain present | MK8-02 | Visual rendering | Configure both grid entities, verify gridHouse shows `mdi:home-lightning-bolt` icon |
| Intermediate circles render in correct slots | MK8-04 | Visual rendering + layout | Add 1-2 intermediates, verify top/bottom slot placement |
| Curved flow lines from gridHouse to intermediates | MK8-05 | SVG rendering | Verify animated dots follow curved paths from gridHouse to each intermediate |
| Curved flow lines from gridMain to intermediates | MK8-06 | SVG rendering | Verify animated dots follow curved paths from gridMain to each intermediate |
| Horizontal flow line gridMain to gridHouse | MK8-07 | SVG rendering | Verify animated dots on horizontal line between grid meters |
| Secondary info on intermediate circles | MK8-09 | Visual rendering | Configure secondary_info on intermediates, verify display |
| Tap actions on intermediates | MK8-11 | Interaction testing | Tap/hold/double-tap intermediate circles, verify configured actions fire |

---

## Validation Sign-Off

- [ ] All tasks have `<automated>` verify or Wave 0 dependencies
- [ ] Sampling continuity: no 3 consecutive tasks without automated verify
- [ ] Wave 0 covers all MISSING references
- [ ] No watch-mode flags
- [ ] Feedback latency < 10s
- [ ] `nyquist_compliant: true` set in frontmatter

**Approval:** pending
