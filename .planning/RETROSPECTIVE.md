# Project Retrospective

*A living document updated after each milestone. Lessons feed forward into future planning.*

## Milestone: v1.0 — MK8 Support

**Shipped:** 2026-03-08
**Phases:** 5 | **Plans:** 13 | **Sessions:** ~8

### What Was Built
- Inline SVG flow line system replacing overlay SVGs with pixel-coordinate rendering
- MK8 dual-meter support (gridMain/gridHouse) with 2 intermediate consumer slots
- Full visual editor with drag-and-drop intermediate device management
- Localization for all new editor labels across 15 languages
- Config migration for backward compatibility with existing single-grid setups

### What Worked
- Phase sequencing: tech debt cleanup (P1) → SVG migration (P2) → MK8 entities (P3) → editor (P4) gave a clean dependency chain
- TDD for geometry utilities (computeFlowGeometry, energy calculations) caught calculation bugs early
- Porting proven patterns from sister project (power-flow-card-cascade) via MIGRATION.md reduced design decisions
- 3-day execution timeline for 33 requirements was efficient
- Milestone audit + gap closure phase (P5) caught real issues (missing Phase 3 VERIFICATION.md, debug CSS left in editor)

### What Was Inefficient
- Phase 3 grew to 5 plans — the MK8 entity rendering could have been scoped tighter or split into sub-phases
- SUMMARY files lacked standardized one_liner frontmatter, making automated extraction fail
- Nyquist validation was partial across most phases — would benefit from being embedded in plan execution rather than retroactive
- STATE.md accumulated stale context (velocity metrics from early phases, outdated "current focus")

### Patterns Established
- Config migration pattern: mutate in setConfig() before validation, matching existing card convention
- SVG ID scoping: Math.random UID prefix for per-instance SVG element IDs
- Split spacer SVGs: one SVG per flow line (not shared SVG container) for Lit html``/svg`` context compatibility
- flow_overrides sub-object pattern for ha-form expandable nesting in editor schemas
- Underscore-prefix convention (_enable_grid_main) for UI-only fields deleted before persistence

### Key Lessons
1. Lit html`` vs svg`` context matters for mpath href resolution — always keep animated SVG elements in separate svg`` fragments
2. When adding features to a monolithic component, track file size growth explicitly — went from ~900 to ~2,100 lines
3. Gap closure phases are cheap and valuable — Phase 5 was 1 plan but caught 4 distinct audit gaps
4. Milestone audit before completion is worth the overhead — it's a quality gate that prevents shipping with known blind spots

### Cost Observations
- Model mix: ~80% opus, ~20% sonnet (quality profile)
- Sessions: ~8 across 3 days
- Notable: Phase 1-2 executed fastest (~2-3 min/plan); Phase 3 plans were denser

---

## Cross-Milestone Trends

### Process Evolution

| Milestone | Sessions | Phases | Key Change |
|-----------|----------|--------|------------|
| v1.0 | ~8 | 5 | Initial milestone — established phase sequencing, audit, gap closure |

### Cumulative Quality

| Milestone | Requirements | Audit Score | Gap Closure Needed |
|-----------|-------------|-------------|-------------------|
| v1.0 | 33/33 | 100% | Yes (Phase 5) |

### Top Lessons (Verified Across Milestones)

1. (Awaiting cross-validation from v1.1+)
