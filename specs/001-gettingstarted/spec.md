# Feature Specification: Phase 2 — Core Layout Modes

**Feature Branch**: `001-gettingstarted`
**Created**: 2026-03-02
**Status**: Clarified
**Input**: README.md (functional specification) + 5 clarification questions answered 2026-03-02

## Scope

Phase 2 implements four additional layout modes for `foster-patterns`:
`scatter`, `wave`, `radial`, `spiral`.

**Out of scope for this spec**: `pack`, `brick`, `path` (Phase 3), z-plane depth transform
(Branch 2), presets. Grid layout is already complete (Phase 1).

---

## Clarifications

### Session 2026-03-02

- Q: Should all 7 remaining layouts be implemented together or phased? → A: Phase 2 only — scatter, wave, radial, spiral (4 layouts). Pack, brick, path deferred to Phase 3.
- Q: When `scatter` with `allowOverlap: false` exhausts placement attempts, what happens? → A: Emit however many shapes fit; issue `console.warn` describing count requested vs. count placed so the caller is not left guessing.
- Q: When `waveType: "bezier"`, how are control points determined? → A: Auto-derive from `amplitude` and `frequency` — no new config fields; consistent API across all wave types.
- Q: When `spiral` arms extend outside canvas bounds, what happens to those positions? → A: Skip out-of-bounds positions; `metadata.shapeCount` reflects actual placed count.
- Q: Should `wave` support multiple parallel wave lines? → A: Yes — add optional `lanes?: number` to `WaveLayoutConfig`; lanes are evenly spaced across canvas height.

---

## User Scenarios & Testing

### User Story 1 — Scatter Layout (Priority: P1)

A developer wants to place shapes at randomized positions across the canvas, optionally
preventing overlap, to produce a confetti or terrazzo-style pattern.

**Why this priority**: Scatter is the most-used layout in the planned presets (`confetti`,
`terrazzo`, `memphis`). It unblocks preset authoring for the most visually varied patterns.

**Independent Test**: Call `generatePattern` with `{ layout: { mode: "scatter", count: 50 } }`.
Result must have `result.shapes.length === 50`, all positions within canvas bounds, same seed
produces identical output, `metadata.tileable === false`.

**Acceptance Scenarios**:

1. **Given** a scatter config with `count: 50` and `allowOverlap: true` (default),
   **When** `generatePattern` is called,
   **Then** exactly 50 shapes are placed, all within canvas bounds, deterministically.

2. **Given** a scatter config with `allowOverlap: false` and a `count` that fits,
   **When** `generatePattern` is called,
   **Then** all `count` shapes are placed with no two centers closer than `padding` px apart.

3. **Given** a scatter config with `allowOverlap: false` and a `count` impossible to satisfy
   (canvas too small for the requested density),
   **When** `generatePattern` is called,
   **Then** however many shapes fit are placed, `metadata.shapeCount` reflects the actual
   count placed (not the requested count), and `console.warn` emits a message stating the
   requested count and the actual count placed.

4. **Given** two calls with identical seed and config,
   **When** comparing outputs,
   **Then** `result.svg` is strictly equal and all `svgId` values are identical.

---

### User Story 2 — Wave Layout (Priority: P2)

A developer wants to distribute shapes along a wave path (sine, cosine, or bezier curve),
optionally in multiple parallel lanes, to produce flowing, organic patterns.

**Why this priority**: Wave is used by the `waves` preset and is the most visually distinctive
of the Phase 2 layouts. Parallel lanes significantly expand the design space.

**Independent Test**: Call `generatePattern` with `{ layout: { mode: "wave", count: 20,
waveType: "sine" } }`. All shape y-positions must fall within `[0, canvas.height]`, x-positions
span the full canvas width, same seed produces identical output, `metadata.tileable === false`.

**Acceptance Scenarios**:

1. **Given** `waveType: "sine"` (default) with `amplitude` and `frequency`,
   **When** `generatePattern` is called,
   **Then** shapes are distributed evenly along the x-axis, y-positions follow a sine wave
   centered on `baseline` (default `canvas.height / 2`), all within canvas bounds.

2. **Given** `waveType: "cosine"`,
   **When** `generatePattern` is called,
   **Then** same behavior as sine, shifted 90° in phase (first shape starts at peak amplitude).

3. **Given** `waveType: "bezier"`,
   **When** `generatePattern` is called,
   **Then** control points are auto-derived from `amplitude` and `frequency`; no additional
   config fields required; wave has a smooth bezier character distinguishable from sine.

4. **Given** `lanes: 3` (3 parallel waves),
   **When** `generatePattern` is called,
   **Then** shapes are distributed across 3 evenly-spaced parallel wave paths, each with the
   same `amplitude` and `frequency`; baselines are auto-computed to divide canvas height equally;
   `count` shapes are distributed across all lanes.

5. **Given** `lanes: 1` (default, single wave),
   **When** `generatePattern` is called,
   **Then** behavior is identical to omitting `lanes`.

---

### User Story 3 — Radial Layout (Priority: P3)

A developer wants to place shapes in concentric rings emanating from a center point, to produce
starburst, target, or mandala-style patterns.

**Why this priority**: Radial is used by the `starburst` preset. Rings-based composition is
visually high-impact and uniquely distinct from grid/scatter.

**Independent Test**: Call `generatePattern` with `{ layout: { mode: "radial", rings: 3,
shapesPerRing: 8 } }`. Result must have `result.shapes.length === 24`, all positions within
canvas bounds, shapes in each ring at equal angular spacing, `metadata.tileable === false`.

**Acceptance Scenarios**:

1. **Given** `rings: 3` and `shapesPerRing: 8` (uniform),
   **When** `generatePattern` is called,
   **Then** exactly 24 shapes placed in 3 rings of 8, evenly spaced angularly per ring.

2. **Given** `shapesPerRing: [6, 12, 18]` (per-ring array),
   **When** `generatePattern` is called,
   **Then** ring 0 has 6 shapes, ring 1 has 12, ring 2 has 18 (total 36).

3. **Given** `shapesPerRing` array shorter than `rings` count,
   **When** `generatePattern` is called,
   **Then** remaining rings repeat the last value in the array.

4. **Given** no `radiusStep` specified,
   **When** `generatePattern` is called,
   **Then** `radiusStep` is auto-computed as `Math.min(canvas.width, canvas.height) / 2 / rings`.

5. **Given** custom `centerX` and `centerY` outside canvas bounds,
   **When** `generatePattern` is called,
   **Then** shapes that fall outside canvas bounds are skipped; `metadata.shapeCount` reflects
   the actual placed count.

---

### User Story 4 — Spiral Layout (Priority: P4)

A developer wants to place shapes along a spiral path (Archimedean or logarithmic) outward from
a center point, to produce hypnotic vortex-style patterns.

**Why this priority**: Spiral is used by the `vortex` preset. It is the most mathematically
distinctive layout, producing patterns impossible with other modes.

**Independent Test**: Call `generatePattern` with `{ layout: { mode: "spiral", count: 30,
turns: 3 } }`. Result must have `metadata.shapeCount <= 30` (may be fewer if arms exit canvas),
all placed positions within canvas bounds, `metadata.tileable === false`, same seed = same output.

**Acceptance Scenarios**:

1. **Given** `spiralType: "archimedean"` (default) with `turns: 3`,
   **When** `generatePattern` is called,
   **Then** shapes are placed along an Archimedean spiral (equal spacing between turns),
   centered at `centerX`/`centerY` (default canvas center).

2. **Given** `spiralType: "logarithmic"`,
   **When** `generatePattern` is called,
   **Then** shapes are placed along a logarithmic spiral (spacing increases with radius);
   shapes closer to center are denser.

3. **Given** a `count` and `turns` combination where outer arms exceed canvas bounds,
   **When** `generatePattern` is called,
   **Then** out-of-bounds positions are silently skipped; `metadata.shapeCount` reflects actual
   placed count; no error is thrown.

4. **Given** two identical seed+config calls,
   **When** comparing outputs,
   **Then** `result.svg` is strictly equal (determinism guarantee preserved).

---

### Edge Cases

- `scatter` with `allowOverlap: false` and `count: 1` — always succeeds; no warn needed.
- `scatter` with `padding` larger than canvas dimensions — 0 or 1 shapes placed; warn emitted.
- `wave` with `lanes > 1` and `amplitude` so large adjacent lanes overlap visually — allowed; no validation.
- `wave` with `count < lanes` — distribute remaining shapes across as many lanes as possible; some lanes may have 0 shapes.
- `radial` with `rings: 1` — single ring at `radiusStep` distance from center.
- `radial` `shapesPerRing` array with all zeros — 0 shapes placed; no error (vacuously valid).
- `spiral` with `turns: 0` or `count: 0` — returns 0 shapes, valid empty result.
- All layouts: canvas dimensions of 1×1 — valid; shapes placed at or near (0,0).

---

## Requirements

### Functional Requirements

- **FR-001**: System MUST implement `scatter` layout as `src/layouts/scatter.ts` registering via `registerLayout("scatter", ...)`.
- **FR-002**: System MUST implement `wave` layout as `src/layouts/wave.ts` registering via `registerLayout("wave", ...)`.
- **FR-003**: System MUST implement `radial` layout as `src/layouts/radial.ts` registering via `registerLayout("radial", ...)`.
- **FR-004**: System MUST implement `spiral` layout as `src/layouts/spiral.ts` registering via `registerLayout("spiral", ...)`.
- **FR-005**: Each layout module MUST export a `LayoutModule<T>` conforming to `contracts/layout-plugin.ts`.
- **FR-006**: `scatter` MUST place shapes at uniformly random positions within canvas bounds when `allowOverlap: true`.
- **FR-007**: `scatter` with `allowOverlap: false` MUST retry placement up to a reasonable limit; emit `console.warn` if not all shapes fit; `metadata.shapeCount` reflects actual placed count.
- **FR-008**: `wave` MUST support `waveType: "sine" | "cosine" | "bezier"`; bezier control points MUST be auto-derived from `amplitude` and `frequency`.
- **FR-009**: `wave` MUST support optional `lanes?: number`; lanes are evenly spaced across canvas height; `count` shapes distributed across all lanes.
- **FR-010**: `radial` with `shapesPerRing` as array shorter than `rings` MUST repeat the last array value for remaining rings.
- **FR-011**: `radial` `radiusStep` when unspecified MUST default to `Math.min(canvas.width, canvas.height) / 2 / rings`.
- **FR-012**: `spiral` MUST skip positions that fall outside canvas bounds; `metadata.shapeCount` reflects placed count only.
- **FR-013**: All four layouts MUST return `metadata.tileable === false` unconditionally.
- **FR-014**: All four layouts MUST be deterministic: identical seed + config → identical `PlacedPosition[]` output.
- **FR-015**: `generate.ts` MUST import each new layout as a side-effect to trigger registry registration (same pattern as grid).
- **FR-016**: Each layout MUST have a corresponding test file in `tests/layouts/`.

### Key Entities

- **`ScatterLayoutConfig`**: `{ mode: "scatter", count, padding?, allowOverlap? }` — defined in `src/types.ts`.
- **`WaveLayoutConfig`**: `{ mode: "wave", count, waveType?, amplitude?, frequency?, baseline?, lanes? }` — `lanes` added by this spec.
- **`RadialLayoutConfig`**: `{ mode: "radial", rings, shapesPerRing?, centerX?, centerY?, radiusStep? }` — defined in `src/types.ts`.
- **`SpiralLayoutConfig`**: `{ mode: "spiral", count, spiralType?, turns?, centerX?, centerY? }` — defined in `src/types.ts`.

---

## Success Criteria

### Measurable Outcomes

- **SC-001**: All four layout test files pass: `tests/layouts/scatter.test.ts`, `tests/layouts/wave.test.ts`, `tests/layouts/radial.test.ts`, `tests/layouts/spiral.test.ts`.
- **SC-002**: Existing Phase 1 tests (`tests/determinism.test.ts`, `tests/generate.test.ts`, `tests/replay.test.ts`, `tests/layouts/grid.test.ts`) continue to pass without modification.
- **SC-003**: `generatePattern` with any of the 4 new layout modes completes in ≤ 50ms for 100 shapes on a single core.
- **SC-004**: `metadata.tileable === false` for all 4 new modes across all test configurations.
- **SC-005**: Scatter `console.warn` fires when placed count < requested count (verified in test via spy).
- **SC-006**: `wave` with `lanes: 3` produces shapes distributed across 3 distinct baseline y-values.
- **SC-007**: TypeScript build (`npm run build`) produces no type errors after adding `lanes?` to `WaveLayoutConfig`.
