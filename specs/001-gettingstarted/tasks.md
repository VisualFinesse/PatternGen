---
description: "Task list for foster-patterns foundation"
---

# Tasks: foster-patterns Foundation

**Input**: Design documents from `specs/001-gettingstarted/`
**Prerequisites**: plan.md ✅, data-model.md ✅, research.md ✅, contracts/ ✅, quickstart.md ✅
**Note**: No spec.md exists — user stories derived from plan.md + README.md.
**Tests**: Included — Constitution TaskFlow mandates invariant tests fail before implementation.

## Format: `[ID] [P?] [Story?] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (US1)
- Exact file paths in every description

## Path Conventions

- **Single project**: `src/`, `tests/` at repository root
- Source layout follows plan.md Project Structure exactly

---

## Phase 1: Setup

**Purpose**: Project initialization, tooling, and the upstream foster-ts-shapes changes
that are prerequisite to all implementation work.

- [x] T001 Initialize package.json — name `foster-patterns`, version `0.1.0`, `"type": "module"`, scripts: `build: tsc`, `test: vitest run`, `test:watch: vitest`, dependencies: `foster-ts-shapes`, devDependencies: `typescript`, `vitest`, `@types/node`
- [x] T002 [P] Create tsconfig.json — `strict: true`, `module: NodeNext`, `moduleResolution: NodeNext`, `outDir: ./dist`, `rootDir: ./src`, `declaration: true`, `declarationMap: true`, `sourceMap: true`
- [x] T003 [P] Create vitest.config.ts — ESM-compatible config, test pattern `tests/**/*.test.ts`, no DOM environment
- [x] T004 Apply upstream foster-ts-shapes changes in `../ShapeBuilder/src/` — (a) export `createPrng` and `shapeId` from `src/index.ts`; (b) add `extraAttrs?: Record<string, string>` to `ShapeBase` in `src/types.ts`; (c) emit `extraAttrs` in `assembleSvg` in `src/svg.ts` (loop after `id`, before other attrs); bump foster-ts-shapes patch version and rebuild
- [x] T005 [P] Create directory scaffolding — `src/`, `src/layouts/`, `src/presets/`, `tests/`, `tests/layouts/` (add `.gitkeep` in empty dirs); run `npm install` to link foster-ts-shapes

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Core types, PRNG wiring, range resolution, and the layout registry skeleton.
These files are shared across all user stories and MUST be complete before US1 work begins.

**⚠️ CRITICAL**: No US1 work can begin until this phase is complete.

- [x] T006 Create `src/types.ts` — transcribe all interfaces from `specs/001-gettingstarted/contracts/public-api.ts`: `PatternConfig`, `CanvasConfig`, `RangeSpec`, `ShapeType`, all 8 `LayoutConfig` variants (discriminated union), `ShapePoolConfig`, `StyleConfig`, `PlacedPosition`, `PlacedShape`, `PatternResult`, `PatternMetadata`, `ResolvedPatternConfig`, `PatternReplayBundle`, `PatternPreset`; also add internal-only `ResolvedShapeEntry` (foster-ts-shapes `Shape` + `id: string` + `layer: number`)
- [x] T007 [P] Create `src/prng.ts` — re-export `{ createPrng, shapeId }` from `foster-ts-shapes`; add `seedForShape(seed: number, index: number): number` (same mix as foster-ts-shapes `varSeed` — use different prime constants to guarantee independence from the shape library's internal PRNG stream)
- [x] T008 [P] Create `src/resolve.ts` — implement: `resolveRange(spec: RangeSpec, prng: () => number): number` (linear interpolation: `min + prng() * (max - min)`); `resolveFromPool<T>(pool: readonly T[], prng: () => number): T` (index via `Math.floor(prng() * pool.length)`); `resolveOptionalRange(spec: RangeSpec | undefined, fallback: number, prng: () => number): number`
- [x] T009 Create `src/layouts/index.ts` — define `LayoutRegistry` type (mapped type over all 8 mode strings → `LayoutFn`); define `TileabilityRegistry` type; export empty `layoutRegistry: Partial<LayoutRegistry>` and `tileabilityRegistry: Partial<TileabilityRegistry>`; export `getLayout(mode: string): LayoutFn` (throws descriptive error for unknown mode); export `getTileability(mode: string, config: LayoutConfig): boolean`

**Checkpoint**: Types, PRNG, resolve, and registry are defined. US1 can begin.

---

## Phase 3: User Story 1 — Grid Pattern End-to-End (Priority: P1) 🎯 MVP

**Goal**: A developer can call `generatePattern()` with a grid layout config and receive
a deterministic SVG string and structured `PlacedShape[]` metadata.

**Independent Test**: Call `generatePattern` twice with identical `{ seed: 42, canvas:
{ width: 800, height: 600 }, layout: { mode: "grid", columns: 8, rows: 6 }, shapes:
{ pool: ["circle"], size: { min: 20, max: 40 } }, style: { palette: ["#FF6B6B"] } }` —
`result.svg` must be a string-identical match. `result.metadata.tileable === true`.
`result.shapes.length === 48`. Library importable with no DOM present.

### Tests for User Story 1 ⚠️

> **Write these tests FIRST — confirm they FAIL before any implementation**

- [x] T010 [P] [US1] Create `tests/layouts/grid.test.ts` — test `gridLayout(config, canvas, prng)` directly: (1) returns exactly `columns × rows` PlacedPosition entries; (2) all positions have x within `[0, canvas.width]` and y within `[0, canvas.height]`; (3) cellIndex is monotonically increasing 0-based; (4) with jitter=0, positions are on a regular grid (center coords match expected formula); (5) with jitter>0, positions differ from regular grid but stay in bounds
- [x] T011 [P] [US1] Create `tests/determinism.test.ts` — core invariant tests: (1) call `generatePattern` twice with seed 42 → `result.svg` strictly equal; (2) `result.shapes[i].svgId` identical across calls; (3) different seeds (42 vs 99) → different `result.svg`; (4) `result.shapes.length` equals `columns * rows`
- [x] T012 [P] [US1] Create `tests/generate.test.ts` — pipeline integration: (1) `result.svg` starts with `<svg` and ends with `</svg>`; (2) `result.metadata.layoutMode === "grid"`; (3) `result.metadata.tileable === true` for `{ jitter: 0 }`, `false` for `{ jitter: 0.1 }`; (4) `result.metadata.shapeCount === columns * rows`; (5) `result.metadata.canvasWidth` and `canvasHeight` match input; (6) `result.config` reflects input config; (7) throws on empty `shapes.pool`; (8) throws on empty `style.palette`
- [x] T013 [P] [US1] Create `tests/replay.test.ts` — replay bundle contract: (1) construct `PatternReplayBundle { generatorVersion, seed, config }`; (2) call `generatePattern(bundle.config)` twice → identical SVG; (3) assert `result.metadata.generatorVersion` matches `bundle.generatorVersion`; (4) modify one field in config → different SVG (verifies config is fully consumed)

### Implementation for User Story 1

- [x] T014 [US1] Implement `src/layouts/grid.ts` — export `LayoutModule<GridLayoutConfig>`: `layout(config, canvas, prng)` computes `cellW = canvas.width / columns`, `cellH = canvas.height / rows`, centers each cell at `(col * cellW + cellW/2, row * cellH + cellH/2)`, applies jitter offset `jitter * cellW * (prng()-0.5) * 2` on x and y when `jitter > 0`, respects `padding` by shrinking the usable cell area, returns PlacedPosition[] in row-major order; `isTileable(config)` returns `config.jitter === 0 || config.jitter === undefined`
- [x] T015 [US1] Register grid in `src/layouts/index.ts` — import `grid` from `./grid.js`; add `grid: grid.layout` to `layoutRegistry`; add `grid: grid.isTileable` to `tileabilityRegistry`; ensure TypeScript is satisfied (no `Partial<>` escape hatch needed once first layout is registered — update type to reflect partial registry is valid)
- [x] T016 [US1] Implement `src/compose.ts` — `composeSvg(resolvedEntries: ResolvedShapeEntry[], canvas: CanvasConfig, seed: number, background?: string): { svg: string; placedShapes: PlacedShape[] }`: build `GeneratorInput` from entries (each entry becomes a foster-ts-shapes `Shape` with `extraAttrs: { "data-type": type, "data-index": String(index), "data-layer": String(layer) }`); call `generate(generatorInput)` from foster-ts-shapes; compute `svgId` via `shapeId(seed, type, index)` for each entry; map to `PlacedShape[]`; if background provided, inject `<rect width="100%" height="100%" fill="{background}"/>` as first child of the SVG (via string prepend after `<svg ...>` tag close)
- [x] T017 [US1] Implement `src/generate.ts` — `generatePattern(config: PatternConfig): PatternResult`: (1) validate config (canvas dims > 0, pool non-empty, palette non-empty, RangeSpec max >= min, layout mode registered); (2) `const prng = createPrng(config.seed)`; (3) resolve per-shape geometry: for each PlacedPosition from layoutEngine, call resolveFromPool(shapes.pool), resolveRange(size), resolveRange(rotation), resolveOptionalRange(distort), resolveOptionalRange(bezier); (4) resolve per-shape style: resolveFromPool(palette) for fill, resolveOptionalRange(opacity), resolve stroke width; (5) call `getLayout(config.layout.mode)(config.layout, config.canvas, prng)` → PlacedPosition[]; (6) call composeSvg; (7) assemble PatternResult with metadata; read version from package.json for `generatorVersion`
- [x] T018 [US1] Create `src/index.ts` — `export { generatePattern } from "./generate.js"`; `export type { PatternConfig, PatternResult, PatternReplayBundle, PlacedShape, PatternMetadata, PatternPreset, LayoutConfig, GridLayoutConfig, ScatterLayoutConfig, WaveLayoutConfig, RadialLayoutConfig, SpiralLayoutConfig, PackLayoutConfig, BrickLayoutConfig, PathLayoutConfig, ShapePoolConfig, StyleConfig, RangeSpec, ShapeType, CanvasConfig } from "./types.js"`; `export const presets: Record<string, never> = {}` (placeholder — populated in Phase 5)
- [x] T019 [US1] Build and run all tests — `npm run build && npm test`; confirm T010–T013 all pass; fix any compilation errors; this checkpoint validates US1 is independently complete and testable

**Checkpoint**: `generatePattern` works end-to-end with grid layout. Output is deterministic, metadata is honest, replay bundle contract holds.

---

## Phase N: Polish & Cross-Cutting Concerns

**Purpose**: Robustness, performance baseline, and documentation validation.

- [x] T020 [P] Add config validation to `src/generate.ts` — throw `Error("foster-patterns: canvas.width must be > 0")` style messages for: `canvas.width <= 0`, `canvas.height <= 0`, `shapes.pool.length === 0`, `style.palette.length === 0`, `RangeSpec.max < min`, unknown layout mode; add corresponding test cases to `tests/generate.test.ts` for each error condition
- [x] T021 [P] Add performance assertion to `tests/determinism.test.ts` — generate a 100-shape grid pattern (`columns: 10, rows: 10`) and assert total wall time ≤ 50ms using `performance.now()` before/after; log shape count and duration for CI visibility
- [x] T022 Validate `specs/001-gettingstarted/quickstart.md` against implementation — verify all code examples in quickstart.md compile against the built `dist/index.js`; update any examples that reference incorrect field names or API shapes discovered during implementation

---

## Phase 2A: Foundation Check (Phase 2 prerequisite)

**Purpose**: Confirm the `lanes` field added to `WaveLayoutConfig` in `src/types.ts` compiles
cleanly before any layout implementation begins.

- [x] T023 Run `npm run build` — confirm zero TypeScript errors after adding `lanes?: number` to `WaveLayoutConfig`; this is the entry gate for all Phase 2 layout work

**Checkpoint**: Build is green. Phase 2 layout implementation can begin.

---

## Phase 3: User Story 1 — Scatter Layout (Priority: P1) 🎯 MVP

**Goal**: Developer can call `generatePattern` with `layout: { mode: "scatter", count: N }` and
receive a deterministic, randomly-distributed SVG. When `allowOverlap: false`, placement retries
and falls back gracefully with a `console.warn` if not all shapes fit.

**Independent Test**: Call `generatePattern` with `{ seed: 42, canvas: { width: 800, height: 600 }, layout: { mode: "scatter", count: 50 }, shapes: { pool: ["circle"], size: { min: 20, max: 40 } }, style: { palette: ["#FF6B6B"] } }` twice — `result.svg` must be string-identical; `result.shapes.length === 50`; all x within [0,800], y within [0,600]; `metadata.tileable === false`.

### Tests for User Story 1 ⚠️

> **Write FIRST — confirm they FAIL before any implementation**

- [x] T024 [P] [US1] Create `tests/layouts/scatter.test.ts` — test `scatterLayout(config, canvas, prng)` directly: (1) returns exactly `count` PlacedPosition entries when `allowOverlap: true`; (2) all x within `[0, canvas.width]` and y within `[0, canvas.height]`; (3) `allowOverlap: false` with feasible count places all shapes with no two centers within `padding` px of each other; (4) `allowOverlap: false` with impossible count (count=1000 on 100×100 canvas with padding=20) places fewer than count AND fires `console.warn` containing "scatter" and both the requested and placed counts; (5) same seed → identical output; (6) `isTileable` returns false for all configs

### Implementation for User Story 1

- [x] T025 [US1] Implement `src/layouts/scatter.ts` — export `LayoutModule<ScatterLayoutConfig>`: `layout(config, canvas, prng)` draws random x via `prng() * canvas.width` and y via `prng() * canvas.height` per shape; when `allowOverlap: false`, use rejection sampling — for each candidate, check all accepted centers: distance ≥ `config.padding ?? 0`; retry budget = `config.count * 10` attempts total across all shapes; when budget exhausted with placed < count, emit `console.warn(\`foster-patterns: scatter could not place all ${config.count} shapes without overlap (placed ${placed} of ${config.count})\`)`; return what was placed; `isTileable` always returns `false`
- [x] T026 [US1] Register scatter in `src/generate.ts` — add `import "./layouts/scatter.js";` on the line below the existing `import "./layouts/grid.js";` line; run `npm test` to confirm scatter tests pass and no regressions

**Checkpoint**: `generatePattern` works end-to-end with scatter. Overflow warns correctly.

---

## Phase 4: User Story 2 — Wave Layout (Priority: P2)

**Goal**: Developer can distribute shapes along a sine, cosine, or bezier wave path. Optionally
specify `lanes` for multiple parallel wave lines evenly distributed across canvas height.

**Independent Test**: Call `generatePattern` with `{ layout: { mode: "wave", count: 20, waveType: "sine" } }` — `result.shapes.length === 20`; all y-positions within `[0, canvas.height]`; x-positions span full canvas width; `metadata.tileable === false`; same seed → identical output.

### Tests for User Story 2 ⚠️

> **Write FIRST — confirm they FAIL before any implementation**

- [x] T027 [P] [US2] Create `tests/layouts/wave.test.ts` — test `waveLayout(config, canvas, prng)` directly: (1) returns exactly `count` PlacedPosition entries for waveType `"sine"`; (2) all y-positions within `[0, canvas.height]`; (3) x-positions distributed evenly across canvas width; (4) `waveType: "cosine"` produces different y-values than `"sine"` for same seed and config; (5) `waveType: "bezier"` produces valid positions within bounds; (6) `lanes: 3` produces shapes with y-values clustering around 3 distinct baselines (canvas.height/6, canvas.height/2, 5*canvas.height/6); (7) `lanes: 1` output matches omitting `lanes`; (8) same seed → identical output; (9) `isTileable` returns false

### Implementation for User Story 2

- [x] T028 [US2] Implement `src/layouts/wave.ts` — export `LayoutModule<WaveLayoutConfig>`: `lanesCount = config.lanes ?? 1`; `amplitude = config.amplitude ?? canvas.height * 0.2`; `frequency = config.frequency ?? 1`; distribute `count` shapes across lanes round-robin (shape i → lane i % lanesCount); per-lane baseline = `canvas.height * (laneIndex + 0.5) / lanesCount` (when lanes > 1, overrides `config.baseline`; when lanes === 1, use `config.baseline ?? canvas.height / 2`); per shape: `shapesInLane = Math.ceil(count / lanesCount)`, `xIndex = Math.floor(i / lanesCount)`, `x = canvas.width * (xIndex / (shapesInLane - 1 || 1))`, `theta = 2 * Math.PI * frequency * (x / canvas.width)`; sine: `y = baseline + amplitude * Math.sin(theta)`; cosine: `y = baseline + amplitude * Math.cos(theta)`; bezier: cubic interpolation using 4 control points per cycle derived from amplitude: P0=(0,baseline), P1=(cycleW*0.25, baseline+amplitude), P2=(cycleW*0.75, baseline-amplitude), P3=(cycleW, baseline) where cycleW=canvas.width/frequency, evaluate at x via de Casteljau; clamp y to `[0, canvas.height]`; `isTileable` always returns `false`
- [x] T029 [US2] Register wave in `src/generate.ts` — add `import "./layouts/wave.js";` below the scatter import; run `npm test` to confirm wave tests pass and no regressions

**Checkpoint**: `generatePattern` works with wave. All 3 wave types produce valid output. Lanes distribute shapes correctly.

---

## Phase 5: User Story 3 — Radial Layout (Priority: P3)

**Goal**: Developer can place shapes in concentric rings from a center point. `shapesPerRing` as
a number gives uniform rings; as an array gives per-ring control with last-value extension.

**Independent Test**: Call `generatePattern` with `{ layout: { mode: "radial", rings: 3, shapesPerRing: 8 } }` — `result.shapes.length === 24`; all positions within canvas bounds; shapes in each ring at roughly equal angular spacing; `metadata.tileable === false`; same seed → identical output.

### Tests for User Story 3 ⚠️

> **Write FIRST — confirm they FAIL before any implementation**

- [x] T030 [P] [US3] Create `tests/layouts/radial.test.ts` — test `radialLayout(config, canvas, prng)` directly: (1) `rings: 3, shapesPerRing: 8` → 24 PlacedPosition entries; (2) `shapesPerRing: [6, 12]` for `rings: 2` → 18 entries; (3) `shapesPerRing: [6]` for `rings: 3` → repeats last value → 18 entries (6+6+6); (4) auto `radiusStep` = `Math.min(canvas.width, canvas.height) / 2 / rings` when not specified; (5) shapes in ring i have distance from center ≈ `(i+1) * radiusStep` (within floating-point tolerance); (6) angular spacing within each ring is uniform (delta angle = 2π / shapesPerRing[i]); (7) `isTileable` returns false; (8) same seed → identical output

### Implementation for User Story 3

- [x] T031 [US3] Implement `src/layouts/radial.ts` — export `LayoutModule<RadialLayoutConfig>`: `cx = config.centerX ?? canvas.width / 2`; `cy = config.centerY ?? canvas.height / 2`; `radiusStep = config.radiusStep ?? Math.min(canvas.width, canvas.height) / 2 / config.rings`; normalize `shapesPerRing` to array: if number, `Array(rings).fill(n)`; if array shorter than rings, extend by repeating last element until length === rings; for each ring r (0-based): `radius = (r + 1) * radiusStep`, `ringCount = shapesPerRingArray[r]`, for each shape j: `theta = (2 * Math.PI * j) / ringCount`, `x = cx + radius * Math.cos(theta)`, `y = cy + radius * Math.sin(theta)`; skip if x < 0 || x > canvas.width || y < 0 || y > canvas.height; `isTileable` always returns `false`
- [x] T032 [US3] Register radial in `src/generate.ts` — add `import "./layouts/radial.js";` below the wave import; run `npm test` to confirm radial tests pass and no regressions

**Checkpoint**: `generatePattern` works with radial. Per-ring control and auto-radiusStep both functional.

---

## Phase 6: User Story 4 — Spiral Layout (Priority: P4)

**Goal**: Developer can place shapes along an Archimedean or logarithmic spiral outward from
center. Out-of-bounds positions are silently skipped; `metadata.shapeCount` reflects actual placed.

**Independent Test**: Call `generatePattern` with `{ layout: { mode: "spiral", count: 30, turns: 3 } }` — `metadata.shapeCount <= 30`; all positions within canvas bounds; `metadata.tileable === false`; same seed → identical output.

### Tests for User Story 4 ⚠️

> **Write FIRST — confirm they FAIL before any implementation**

- [x] T033 [P] [US4] Create `tests/layouts/spiral.test.ts` — test `spiralLayout(config, canvas, prng)` directly: (1) placed shapes ≤ `count` (may be fewer due to out-of-bounds skipping); (2) all positions within `[0, canvas.width] × [0, canvas.height]`; (3) `spiralType: "archimedean"` and `"logarithmic"` produce different position sets for same seed; (4) `turns: 0` or `count: 0` returns 0 shapes; (5) `isTileable` returns false; (6) same seed → identical output; (7) default `centerX`/`centerY` places first shape near canvas center

### Implementation for User Story 4

- [x] T034 [US4] Implement `src/layouts/spiral.ts` — export `LayoutModule<SpiralLayoutConfig>`: `cx = config.centerX ?? canvas.width / 2`; `cy = config.centerY ?? canvas.height / 2`; `turns = config.turns ?? 3`; `count = config.count`; `thetaMax = turns * 2 * Math.PI`; step = `thetaMax / (count || 1)`; `maxR = Math.min(canvas.width, canvas.height) / 2`; for i in 0..count-1: `theta = i * step`; archimedean: `r = maxR * theta / thetaMax`; logarithmic: `b = Math.log(maxR) / thetaMax` (so r=1 at theta=0 and r=maxR at theta=thetaMax), `r = Math.exp(b * theta)`; `x = cx + r * Math.cos(theta)`, `y = cy + r * Math.sin(theta)`; if x < 0 || x > canvas.width || y < 0 || y > canvas.height: skip; `isTileable` always returns `false`
- [x] T035 [US4] Register spiral in `src/generate.ts` — add `import "./layouts/spiral.js";` below the radial import; run `npm test` to confirm spiral tests pass and no regressions

**Checkpoint**: All 4 Phase 2 layouts implemented and individually tested.

---

## Phase N2: Polish & Validation

**Purpose**: Full suite verification and updated example gallery.

- [x] T036 [P] Run `npm run build && npm test` — all tests must pass: `tests/layouts/scatter.test.ts`, `tests/layouts/wave.test.ts`, `tests/layouts/radial.test.ts`, `tests/layouts/spiral.test.ts`, plus all 4 original Phase 1 test files; fix any failures before proceeding
- [x] T037 [P] Update `examples/generate.mjs` — append 4 new pattern definitions: (1) `"scatter-confetti"` (scatter, count:120, mixed shapes, party palette, allowOverlap:true); (2) `"waves"` (wave, count:60, waveType:"sine", lanes:3, teal palette); (3) `"starburst-radial"` (radial, rings:5, shapesPerRing:[6,10,16,22,30], fiery palette, dark bg); (4) `"vortex"` (spiral, count:60, spiralType:"logarithmic", turns:4, purple/space palette, dark bg); run the script to regenerate all SVG files and `examples/index.html`

---

## Phase 3A: Foundation (Phase 3 prerequisite)

**Purpose**: Extend `PlacedPosition` to carry optional path tangent angle, enabling `path` layout
`align` support without breaking the existing public API.

- [x] T038 Extend `src/types.ts` — add `pathAngle?: number` to `PlacedPosition` interface (optional, non-breaking); update `src/generate.ts` geometry pass to use `pos.pathAngle` as a base rotation offset when present: `rotation = (pos.pathAngle ?? 0) + resolveOptionalRange(shapeCfg.rotation, 0, prng)`

---

## Phase 7: User Story 1 — Pack Layout (Priority: P1) 🎯

**Goal**: Developer can place shapes using circle-packing / space-filling placement. Shapes are
distributed across the canvas with automatic minimum spacing. Places as many as fit up to `count`.

**Independent Test**: Call `generatePattern` with `{ layout: { mode: "pack", count: 30 } }` —
`result.shapes.length <= 30`; all positions within canvas bounds; shapes distributed across canvas
(not clustered); `metadata.tileable === false`; same seed → identical output.

### Tests for User Story 1 ⚠️

> **Write FIRST — confirm they FAIL before any implementation**

- [x] T039 [P] [US1] Create `tests/layouts/pack.test.ts` — test `packLayout(config, canvas, prng)` directly: (1) placed shapes ≤ `count`; (2) all positions within canvas bounds; (3) no two centers closer than `minDist` (auto-computed as `sqrt(W*H/count)*0.5`); (4) different seeds produce different placements; (5) same seed → identical output; (6) `count:0` returns 0 shapes; (7) `isTileable` always returns false; (8) shapes are distributed across the canvas (not all in one quadrant)

### Implementation for User Story 1

- [x] T040 [US1] Implement `src/layouts/pack.ts` — export `LayoutModule<PackLayoutConfig>`: auto-compute `minDist = Math.sqrt(canvas.width * canvas.height / config.count) * 0.5`; place shapes using Poisson-disc rejection sampling: for each of `count` shapes, try up to `config.iterations ?? 50` random positions; accept position if distance to all accepted centers ≥ `minDist`; if no position found after retries, skip (stop placing); `isTileable` always returns `false`
- [x] T041 [US1] Register pack in `src/generate.ts` — add `import "./layouts/pack.js";` below the spiral import; run `npm test` to confirm pack tests pass

**Checkpoint**: Pack layout places shapes with automatic density control.

---

## Phase 8: User Story 2 — Brick Layout (Priority: P2)

**Goal**: Developer can create offset-grid patterns (brickwork, honeycomb). Alternating rows are
offset by a configurable fraction of cell width. Tileable when jitter is zero.

**Independent Test**: Call `generatePattern` with `{ layout: { mode: "brick", columns: 8, rows: 6,
offset: 0.5 } }` — `result.shapes.length === 48`; odd rows have x-positions offset by half a cell
width; `metadata.tileable === true`; same seed → identical output.

### Tests for User Story 2 ⚠️

> **Write FIRST — confirm they FAIL before any implementation**

- [x] T042 [P] [US2] Create `tests/layouts/brick.test.ts` — test `brickLayout(config, canvas, prng)` directly: (1) returns exactly `columns × rows` PlacedPosition entries; (2) odd rows (1-indexed) are offset by `offset * cellWidth` relative to even rows; (3) `offset:0` produces same x-positions as grid (no offset); (4) all positions within canvas bounds; (5) `isTileable` returns `true` when jitter=0 (or undefined); (6) `isTileable` returns `false` when jitter>0; (7) cellIndex is monotonically 0-based; (8) same seed → identical output with jitter>0

### Implementation for User Story 2

- [x] T043 [US2] Implement `src/layouts/brick.ts` — export `LayoutModule<BrickLayoutConfig>`: `cellW = canvas.width / columns`, `cellH = canvas.height / rows`; for each row r: `rowOffset = (r % 2 === 1) ? (config.offset ?? 0.5) * cellW : 0`; center: `x = col * cellW + cellW/2 + rowOffset`, `y = row * cellH + cellH/2`; apply jitter same as grid when `jitter > 0`; `isTileable(config)` returns `config.jitter === 0 || config.jitter === undefined`
- [x] T044 [US2] Register brick in `src/generate.ts` — add `import "./layouts/brick.js";` below the pack import; run `npm test` to confirm brick tests pass

**Checkpoint**: Brick layout produces offset-grid patterns. isTileable honest for brick.

---

## Phase 9: User Story 3 — Path Layout (Priority: P3)

**Goal**: Developer can distribute shapes along an arbitrary SVG path string. Supports M, L, C, Q
path commands. Optional `align:true` rotates shapes to follow the path tangent.

**Independent Test**: Call `generatePattern` with `{ layout: { mode: "path", path: "M 0 300 L 800 300",
count: 10 } }` — `result.shapes.length === 10`; all y-positions ≈ 300; x-positions evenly span
0–800; `metadata.tileable === false`; same seed → identical output.

### Tests for User Story 3 ⚠️

> **Write FIRST — confirm they FAIL before any implementation**

- [x] T045 [P] [US3] Create `tests/layouts/path.test.ts` — test `pathLayout(config, canvas, prng)` directly: (1) straight horizontal line `"M 0 300 L 800 300"` with count:10 → 10 positions all with y≈300; (2) all positions within canvas bounds; (3) diagonal line positions follow expected slope; (4) cubic bezier path returns count valid positions within bounds; (5) `count:0` returns 0 shapes; (6) `isTileable` always returns false; (7) same seed → identical output; (8) `align:true` sets `pathAngle` on returned positions (non-zero for diagonal); (9) `align:false` (default) leaves `pathAngle` undefined on returned positions

### Implementation for User Story 3

- [x] T046 [US3] Implement `src/layouts/path.ts` — export `LayoutModule<PathLayoutConfig>`: implement inline SVG path sampler supporting M/m, L/l, H/h, V/v, C/c, Q/q, Z/z commands; tokenize path string; build array of typed segments (Line, CubicBezier, QuadBezier); compute segment lengths via subdivision (20 steps per segment); accumulate total length; sample `count` equidistant points by walking cumulative length; for each sample: compute (x,y) by interpolating within the segment; if `align:true`, compute tangent angle via finite difference (nudge t by ±0.001) and set `pathAngle`; skip positions outside canvas bounds; `isTileable` always returns `false`
- [x] T047 [US3] Register path in `src/generate.ts` — add `import "./layouts/path.js";` below the brick import; run `npm test` to confirm path tests pass

**Checkpoint**: All 8 layout modes implemented and tested.

---

## Phase N3: Polish & Validation

**Purpose**: Full suite verification and updated example gallery for all 8 layouts.

- [x] T048 [P] Run `npm run build && npm test` — all tests must pass across all 9 test files (grid, scatter, wave, radial, spiral, pack, brick, path + core tests); fix any failures
- [x] T049 [P] Update `examples/generate.mjs` — append 3 new pattern definitions: (1) `"organic-pack"` (pack, count:50, blobs, soft greens, dense bg); (2) `"honeycomb-brick"` (brick, 10 cols, 8 rows, offset:0.5, polygon(6), golden palette, dark bg); (3) `"path-wave"` (path, curved bezier path, count:40, circles + ovals, ocean palette); run script to regenerate all SVGs + gallery

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies — start immediately
  - T001 first (package.json needed for npm install)
  - T002, T003, T005 in parallel after T001
  - T004 can run in parallel (different repo); must complete before T016
- **Foundational (Phase 2)**: Depends on Setup completion — BLOCKS all US1 implementation
  - T006 first (types needed by all)
  - T007, T008 in parallel after T006
  - T009 after T006 (references types)
- **US1 (Phase 3)**: Depends on Foundational phase completion
  - Tests (T010–T013) can be written immediately — write first, confirm failure
  - T014 (grid.ts) after foundational complete
  - T015 (register grid) after T014
  - T016 (compose.ts) after T015; also requires T004 (upstream changes)
  - T017 (generate.ts) after T015, T016
  - T018 (index.ts) after T017
  - T019 (verify tests pass) after T018
- **Polish (Phase N)**: Depends on US1 completion

### Within US1

- Tests (T010–T013) MUST be written and confirmed failing first
- T014 → T015 → T016 → T017 → T018 → T019 (sequential pipeline)
- Exception: T016 and T014/T015 can be parallelized since compose.ts doesn't import grid.ts

### Critical Dependency

- **T004 → T016**: `compose.ts` calls `extraAttrs` and `shapeId` from foster-ts-shapes.
  If T004 is delayed, T016 cannot be completed. Unblock T004 as early as possible.

---

## Parallel Example: Phase 1

```bash
# After T001 completes:
Task: "Create tsconfig.json"            # T002
Task: "Create vitest.config.ts"         # T003
Task: "Apply upstream foster-ts-shapes changes"  # T004
Task: "Create directory scaffolding + npm install"  # T005
```

## Parallel Example: US1 Tests

```bash
# All test stubs can be written in parallel (different files):
Task: "tests/layouts/grid.test.ts"      # T010
Task: "tests/determinism.test.ts"       # T011
Task: "tests/generate.test.ts"          # T012
Task: "tests/replay.test.ts"            # T013
```

---

## Implementation Strategy

### MVP First (US1 Only)

1. Complete Phase 1: Setup
2. Complete Phase 2: Foundational (CRITICAL — blocks all US1 work)
3. Write all US1 tests (T010–T013) — confirm they fail
4. Implement grid layout + pipeline (T014–T018)
5. **STOP and VALIDATE**: run `npm test` — all 4 test files must pass
6. Foundation is complete — subsequent layouts (scatter, wave, etc.) are separate features

### Task Count Summary

| Phase | Tasks | Parallelizable |
|-------|-------|---------------|
| Phase 1: Setup | 5 | 4 after T001 |
| Phase 2: Foundational | 4 | 2 after T006 |
| Phase 3: US1 (grid) | 10 | 4 (tests), 1 (T016 vs T014/T015) |
| Phase N: Polish (Phase 1) | 3 | 2 |
| **Phase 1 Total** | **22** | ✅ All complete |
| Phase 2A: Foundation Check | 1 | — |
| Phase 3: US1 (scatter) | 3 | 1 (test) |
| Phase 4: US2 (wave) | 3 | 1 (test) |
| Phase 5: US3 (radial) | 3 | 1 (test) |
| Phase 6: US4 (spiral) | 3 | 1 (test) |
| Phase N2: Polish (Phase 2) | 2 | 2 |
| **Phase 2 Total** | **15** | |
| **Grand Total** | **37** | |

### Phase 2 Dependencies

- **T023**: Entry gate — build must be clean before layout work
- **T024, T027, T030, T033** [all P]: All 4 test files can be written simultaneously after T023
- **T025 → T026**: scatter impl → register (sequential, T026 modifies generate.ts)
- **T028 → T029**: wave impl → register (sequential)
- **T031 → T032**: radial impl → register (sequential)
- **T034 → T035**: spiral impl → register (sequential)
- **T036, T037** [P]: Both can run in parallel after T035

### Phase 2 Parallel Example: Test Writing

```bash
# All 4 test files can be written simultaneously after T023:
Task: "tests/layouts/scatter.test.ts"   # T024
Task: "tests/layouts/wave.test.ts"      # T027
Task: "tests/layouts/radial.test.ts"   # T030
Task: "tests/layouts/spiral.test.ts"   # T033
```

---

## Notes

- [P] tasks = different files, no unmet dependencies at time of execution
- Test tasks T010–T013 MUST be written before implementation — Red before Green
- T004 is in a sibling repo (`../ShapeBuilder`); coordinate with foster-ts-shapes work
- The `presets` export in T018 is intentionally empty — presets are a future phase
- Each vitest test file imports from `../src/` directly (not from dist/) for faster iteration
- `npm run build` generates `dist/` — run before final validation only
- Phase 2 register tasks (T026, T029, T032, T035) each modify `src/generate.ts` — run sequentially
- Scatter warn contract: `console.warn` must include both requested count and placed count
- Wave bezier: de Casteljau cubic with control points derived from amplitude only — no new config
- Spiral skip: silently skip out-of-bounds; no warn needed (unlike scatter)
