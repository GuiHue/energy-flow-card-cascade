---
phase: 4
slug: visual-editor-and-localization
status: draft
nyquist_compliant: false
wave_0_complete: false
created: 2026-03-08
---

# Phase 4 -- Validation Strategy

> Per-phase validation contract for feedback sampling during execution.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | Jest (via ts-jest) |
| **Config file** | `jest.config.js` |
| **Quick run command** | `npx jest __tests__/i18n.test.ts -x` |
| **Full suite command** | `npx jest` |
| **Estimated runtime** | ~5 seconds |

---

## Sampling Rate

- **After every task commit:** Run `npx jest __tests__/i18n.test.ts -x`
- **After every plan wave:** Run `npx jest`
- **Before `/gsd:verify-work`:** Full suite must be green
- **Max feedback latency:** 10 seconds

---

## Per-Task Verification Map

| Task ID | Plan | Wave | Requirement | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|-----------|-------------------|-------------|--------|
| 04-01-xx | 01 | 1 | EDIT-01 | manual-only | N/A - requires HA runtime | N/A | pending |
| 04-01-xx | 01 | 1 | EDIT-02 | manual-only | N/A - requires HA runtime | N/A | pending |
| 04-01-xx | 01 | 1 | EDIT-06 | manual-only | N/A - requires HA runtime | N/A | pending |
| 04-02-xx | 02 | 1 | EDIT-03 | manual-only | N/A - requires HA runtime | N/A | pending |
| 04-02-xx | 02 | 1 | EDIT-04 | manual-only | N/A - requires HA runtime | N/A | pending |
| 04-02-xx | 02 | 1 | EDIT-05 | unit | `npx jest __tests__/i18n.test.ts -x` | Partial | pending |
| 04-03-xx | 03 | 1 | L10N-01 | unit | `npx jest __tests__/i18n.test.ts -x` | Yes | pending |

*Status: pending / green / red / flaky*

---

## Wave 0 Requirements

- [ ] Add `sv.json` (Swedish) to `__tests__/i18n.test.ts` -- currently untested
- [ ] No schema unit tests exist -- editor schemas are only tested via manual HA interaction (acceptable for ha-form declarative schemas)

*Existing infrastructure covers most phase requirements. Only i18n test gap for sv.json needs fixing.*

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| Grid House expandable appears when grid_main configured | EDIT-01 | Requires HA runtime with ha-form rendering | Add grid_main to test config, open editor, verify Grid House section appears |
| Grid Main expandable appears when grid_main configured | EDIT-02 | Requires HA runtime with ha-form rendering | Add grid_main to test config, open editor, verify Grid Main section appears |
| Intermediate 1/2 expandable sections visible in MK8 mode | EDIT-03 | Requires HA runtime with ha-form rendering | Enable MK8 mode, verify Intermediate 1 and 2 sections appear after Individual 2 |
| Intermediate form has all required fields | EDIT-04 | Requires HA runtime with ha-form rendering | Expand Intermediate 1, verify entity picker, name, icon, colors, secondary info, flow overrides, tap action fields |
| MK8 entries hidden when grid_main not configured | EDIT-06 | Requires HA runtime with ha-form rendering | Remove grid_main from config, verify Grid House, Grid Main, Intermediate sections disappear |

---

## Validation Sign-Off

- [ ] All tasks have `<automated>` verify or Wave 0 dependencies
- [ ] Sampling continuity: no 3 consecutive tasks without automated verify
- [ ] Wave 0 covers all MISSING references
- [ ] No watch-mode flags
- [ ] Feedback latency < 10s
- [ ] `nyquist_compliant: true` set in frontmatter

**Approval:** pending
