# Research: foster-patterns Foundation

**Branch**: `001-gettingstarted` | **Date**: 2026-03-02
**Source**: README.md (project specification) + ShapeBuilder source inspection

---

## D-001: PRNG Strategy

**Decision**: Import `createPrng` from `foster-ts-shapes` (requires upstream export addition).

**Rationale**: `createPrng` (mulberry32) already exists and is tested in
`foster-ts-shapes/src/prng.ts`. Duplicating it creates two sources of truth for the
same algorithm. Since Pattern Generator explicitly depends on foster-ts-shapes (and the
constitution mandates this), importing the PRNG from there is the correct expression of
that dependency. A duplicate copy would diverge silently if the upstream implementation
is ever refined.

**Upstream action required**: Add `createPrng` to `foster-ts-shapes/src/index.ts`
exports. This is a non-breaking, additive change (no existing API is touched).

**Alternatives considered**:
- Own copy of mulberry32 — rejected. Duplication risks silent divergence and violates the
  spirit of Constitution VIII, which calls for upstream additions rather than local
  reimplementation when a capability exists upstream.

---

## D-002: SVG Element Identity & Data Attribute Injection

**Decision**: Request two upstream additions to foster-ts-shapes:
1. Export `shapeId` from `src/index.ts` so Pattern Generator can predict SVG element IDs.
2. Add `extraAttrs?: Record<string, string>` to `ShapeBase` (propagated through
   `assembleSvg`) so Pattern Generator can inject `data-type`, `data-index`, and
   `data-layer` attributes at generation time without SVG string post-processing.

**Rationale**: foster-ts-shapes' current `generate()` assigns IDs in the format
`s{seed}-{type}-{index}` and provides no hook to inject custom attributes. Pattern
Generator needs custom data-* attributes for CSS animation and animator handoff.
Injecting them via SVG string manipulation (regex targeting known IDs) is fragile —
it couples us to foster-ts-shapes' internal SVG serialization format. A small upstream
extension (optional `extraAttrs` field) is the clean, forward-compatible solution.

**Upstream actions required**:
- Export `shapeId(seed, type, index): string` from foster-ts-shapes.
- Add `extraAttrs?: Record<string, string>` to `ShapeBase` in `types.ts`.
- Emit extra attrs in `assembleSvg` (after id, before other attrs).

Both are non-breaking additive changes.

**Alternatives considered**:
- SVG string post-processing (regex injection) — rejected. Fragile; breaks if
  foster-ts-shapes changes serialization. Not detectable at compile time.
- Per-shape `generate()` calls — not possible; individual shape renderers are not
  exported from foster-ts-shapes and there is no per-element API.
- Accept foster-ts-shapes IDs as-is and store the mapping in PlacedShape.svgId —
  viable but loses data-* attributes on SVG elements, weakening the CSS-animation
  story. Deferred as fallback if upstream changes are delayed.

---

## D-003: Package Name

**Decision**: `foster-patterns`

**Rationale**: README.md explicitly uses `import { generatePattern } from "foster-patterns"`
throughout. The `-ts-` infix in `foster-ts-shapes` was chosen to distinguish from a
hypothetical non-TypeScript build; no such ambiguity exists here.

**Alternatives considered**:
- `foster-ts-patterns` — rejected. README establishes `foster-patterns`. Adds noise
  without disambiguation value.

---

## D-004: Performance Baseline

**Decision**: Target ≤ 50ms for a 100-shape pattern on a single CPU core in Node.js.

**Rationale**: No explicit performance requirement was stated in the README. For a
design-tool library called on demand (not in a render loop), 50ms per invocation is
conservative enough to accommodate complex pack/spiral layouts while preventing
unnoticed regressions. A Vitest benchmark in `tests/determinism.test.ts` will track
this baseline from Phase 1 onward.

**Alternatives considered**:
- No performance target — rejected. Without a baseline, regressions are only discovered
  when noticeable.
- 10ms target — too aggressive for pack layout (circle-packing is iterative).

---

## Upstream Change Summary

The following non-breaking additions to `foster-ts-shapes` MUST land before
Pattern Generator's `compose.ts` is implemented (Phase 1, compose step):

| Change | File | Priority |
|--------|------|----------|
| Export `createPrng` | `src/index.ts` | Before Phase 1 PRNG step |
| Export `shapeId` | `src/index.ts` | Before Phase 1 compose step |
| Add `extraAttrs` to `ShapeBase` | `src/types.ts` | Before Phase 1 compose step |
| Propagate `extraAttrs` in `assembleSvg` | `src/svg.ts` | Before Phase 1 compose step |
