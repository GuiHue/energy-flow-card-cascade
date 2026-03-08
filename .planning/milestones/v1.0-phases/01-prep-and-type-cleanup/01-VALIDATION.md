---
phase: 1
slug: prep-and-type-cleanup
status: draft
nyquist_compliant: false
wave_0_complete: false
created: 2026-03-05
---

# Phase 1 — Validation Strategy

> Per-phase validation contract for feedback sampling during execution.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | Jest 29.x (via pnpm test) |
| **Config file** | `jest.config.ts` |
| **Quick run command** | `pnpm typecheck` |
| **Full suite command** | `pnpm typecheck && pnpm test && pnpm build` |
| **Estimated runtime** | ~15 seconds |

---

## Sampling Rate

- **After every task commit:** Run `pnpm typecheck`
- **After every plan wave:** Run `pnpm typecheck && pnpm test && pnpm build`
- **Before `/gsd:verify-work`:** Full suite must be green + manual multi-card visual check
- **Max feedback latency:** 15 seconds

---

## Per-Task Verification Map

| Task ID | Plan | Wave | Requirement | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|-----------|-------------------|-------------|--------|
| 01-01-01 | 01 | 1 | PREP-01 | compile | `pnpm typecheck` | N/A (compiler) | ⬜ pending |
| 01-01-02 | 01 | 1 | PREP-02 | compile+grep | `pnpm typecheck && grep -c 'cirlce' src/style.ts \|\| true` (expect 0) | N/A (grep) | ⬜ pending |
| 01-01-03 | 01 | 1 | PREP-03 | compile | `pnpm typecheck` | N/A (compiler) | ⬜ pending |
| 01-02-01 | 02 | 1 | PREP-04 | manual | Visual: 2+ cards on HA dashboard | N/A (manual) | ⬜ pending |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

---

## Wave 0 Requirements

Existing infrastructure covers all phase requirements.

- `pnpm typecheck` (tsc --noEmit) handles PREP-01, PREP-02, PREP-03
- No new test files needed — Phase 1 verification is primarily compile-time
- Config migration for PREP-03 could benefit from a unit test, but user decided "No unit tests for Phase 1"

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| Multiple cards render independent SVG animations | PREP-04 | SVG xlink:href resolution is a browser runtime behavior — cannot be tested via tsc or Jest | 1. `pnpm start` to serve built JS. 2. Add 2+ energy-flow-card-plus cards to HA dashboard. 3. Verify each card's dot animations run independently without cross-card interference. |

---

## Validation Sign-Off

- [x] All tasks have `<automated>` verify or Wave 0 dependencies
- [x] Sampling continuity: no 3 consecutive tasks without automated verify
- [x] Wave 0 covers all MISSING references
- [x] No watch-mode flags
- [x] Feedback latency < 15s
- [ ] `nyquist_compliant: true` set in frontmatter

**Approval:** pending
