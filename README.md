# foster-patterns — Project Plan (v2)

---

## System Map

```
┌──────────────────────────────────────────────────────┐
│                                                      │
│   Designer (Future)                                  │
│   Decides WHAT patterns to use, WHERE, and WHY.      │
│   Owns aesthetic rules, page composition, theming.   │
│                                                      │
│          │                                           │
│          ▼                                           │
│   ┌──────────────────────────────────────┐           │
│   │                                      │           │
│   │   Pattern Generator  ◀── WE ARE HERE │           │
│   │                                      │           │
│   │   Decides HOW to arrange shapes      │           │
│   │   into repeating spatial structures. │           │
│   │                                      │           │
│   │          │                           │           │
│   │          ▼                           │           │
│   │   foster-ts-shapes (dependency)      │           │
│   │   Produces individual SVG shapes.    │           │
│   │                                      │           │
│   └──────────────────────────────────────┘           │
│          │                                           │
│          ▼                                           │
│   Shape Animator (Future — separate package)         │
│   Animates ANY generator's output, not just ours.    │
│   Consumes the metadata we emit.                     │
│                                                      │
└──────────────────────────────────────────────────────┘
```

**Boundaries:**

- Pattern Generator does NOT decide aesthetics. That's the Designer.
- Pattern Generator does NOT animate. That's the Shape Animator.
- Pattern Generator ONLY arranges shapes spatially and emits SVG + metadata.
- Pattern Generator calls foster-ts-shapes. It never reimplements shape logic.

**Extendability contract:**

- The output metadata must be rich enough for a future animator to work without re-parsing SVG.
- The input config must be serializable so a future designer can produce configs programmatically.
- Neither animator nor designer exist yet. We design for them without building for them.

---

## What Pattern Generator Does

Takes a seed and a pattern configuration.
Returns a deterministic SVG string and structured metadata describing every placed shape.

Same seed + same config = same output. Always. On any machine. Any version (within semver).

The SVG contains shapes arranged in spatial patterns (grids, scatters, waves, spirals, etc.) using foster-ts-shapes as the rendering engine.

---

## Layout Modes

Eight spatial strategies for placing shapes. This is the core of what makes this a _pattern_ generator rather than just calling `generate()` in a loop.

| Mode          | Description                                                           |
| ------------- | --------------------------------------------------------------------- |
| **`grid`**    | Regular rows and columns with optional jitter (positional randomness) |
| **`scatter`** | Randomized placement with density and overlap controls                |
| **`wave`**    | Shapes distributed along sine, cosine, or bezier curves               |
| **`radial`**  | Concentric rings emanating from a center point                        |
| **`spiral`**  | Shapes placed along a spiral path (Archimedean, logarithmic, etc.)    |
| **`pack`**    | Circle-packing / space-filling algorithm                              |
| **`brick`**   | Offset grid — alternating row offsets like brickwork or honeycomb     |
| **`path`**    | Shapes distributed along an arbitrary SVG path string                 |

Each layout mode is a self-contained module. New layout modes can be added without modifying existing ones (registry pattern, same as foster-ts-shapes uses for shape types).

---

## Z-Plane / Depth (Second Branch)

An optional depth layer that tilts the pattern plane to create a perspective / 3D feel.

This is a _transform applied after layout_, not a layout mode itself. Any layout mode can have z-plane depth applied on top.

Conceptually:

```
Layout places shapes in 2D (x, y)
  → Z-plane maps (x, y) to (x', y') with scale/opacity adjustments
  → Simulates a tilted plane receding into depth
```

Implementation considerations:

- Shapes further "back" get smaller (scale factor based on z-position)
- Shapes further "back" get lower opacity (optional)
- Y-axis compression simulates perspective tilt angle
- This is purely a 2D SVG transform — no actual 3D. Just math that fakes it.
- Must remain deterministic — the z-transform is a pure function of position + config

**This lives on a separate branch and merges after the core 8 layouts are stable.**

---

## Tech Stack (Matching foster-ts-shapes)

| Concern              | Choice                                  | Rationale                                 |
| -------------------- | --------------------------------------- | ----------------------------------------- |
| Language             | TypeScript (strict mode)                | Matches foster-ts-shapes                  |
| Module format        | ESM only (`"type": "module"`)           | Matches foster-ts-shapes                  |
| Build                | `tsc` (plain TypeScript compiler)       | Matches foster-ts-shapes — no bundler     |
| Testing              | Vitest                                  | Matches foster-ts-shapes                  |
| Runtime dependencies | `foster-ts-shapes` only                 | One dep. The one we own.                  |
| Dev dependencies     | `typescript`, `vitest`, `@types/node`   | Matches foster-ts-shapes                  |
| Entry point          | `./dist/index.js` + `./dist/index.d.ts` | Matches foster-ts-shapes export structure |
| Output mode          | SVG string + metadata object            | Same contract style as foster-ts-shapes   |

**What's NOT in foster-ts-shapes that we might need:**

- Nothing, currently. The PRNG (mulberry32) lives in foster-ts-shapes. We either re-import it (if exported) or implement our own instance of the same algorithm for layout decisions. Either way, same deterministic foundation.
- If foster-ts-shapes doesn't export the PRNG as a standalone utility, we should consider whether to: (a) add that export upstream, or (b) include our own mulberry32 copy. Option (a) is cleaner. Option (b) avoids coupling. **Decision needed.**

---

## API Shape (Draft)

### Primary function

```typescript
import { generatePattern } from "foster-patterns";

const result = generatePattern({
  seed: 42,
  canvas: { width: 800, height: 600 },
  layout: {
    mode: "grid",
    columns: 8,
    rows: 6,
    jitter: 0.1,
    padding: 10,
  },
  shapes: {
    pool: ["circle", "triangle", "blob"],
    size: { min: 20, max: 60 },
    rotation: { min: 0, max: 360 },
    distort: { min: 0, max: 0.2 },
    bezier: { min: 0, max: 0.3 },
  },
  style: {
    palette: ["#FF6B6B", "#4ECDC4", "#45B7D1", "#96CEB4"],
    stroke: { color: "rgba(0,0,0,0.1)", width: 1 },
    opacity: { min: 0.6, max: 1.0 },
  },
  background: "#1a1a2e",
});
```

Note the separation: `shapes` controls _what_ gets placed (geometry). `style` controls _how_ it looks (color, opacity, stroke). This mirrors the constitution's "Geometry First" principle — geometric definition stays independent from styling.

### Output

```typescript
interface PatternResult {
  svg: string; // Complete <svg>...</svg> markup
  shapes: PlacedShape[]; // Every shape with resolved position, id, properties
  config: ResolvedPatternConfig; // The fully resolved config (no ranges — all concrete values)
  metadata: {
    shapeCount: number;
    layoutMode: string;
    tileable: boolean; // Whether this pattern was designed to tile
    canvasWidth: number;
    canvasHeight: number;
    generatorVersion: string; // For replay integrity
  };
}

interface PlacedShape {
  id: string; // Unique, matches SVG element id attribute
  index: number; // Placement order
  type: ShapeType; // "circle", "blob", "polygon", etc.
  x: number; // Final position
  y: number;
  size: number; // Resolved from range
  rotation: number;
  fill: string;
  opacity: number;
  stroke?: string;
  strokeWidth?: number;
  distort: number;
  bezier: number;
  layer: number;
  // Any other resolved foster-ts-shapes properties
}
```

**Why `PlacedShape[]` matters:**

This is the handoff point to a future Shape Animator. The animator doesn't need to parse SVG. It reads `result.shapes`, knows every shape's id, position, type, and properties, and applies motion. We design this metadata contract _now_ so the animator can consume it _later_ without us changing our output format.

Every SVG element also gets:

- `id="shape-{index}"` attribute
- `data-type="{type}"` attribute
- `data-layer="{layer}"` attribute
- `data-index="{index}"` attribute

So CSS-only animation is possible without JS, and JS animation can target elements by any dimension.

### Canonical replay

Following the constitution's replay principle:

```typescript
interface PatternReplayBundle {
  generatorVersion: string;
  seed: number;
  config: PatternConfig; // The exact input config
}
```

Same bundle → same output → guaranteed. This is a non-negotiable invariant, inherited directly from foster-ts-shapes.

---

## Presets (Saved Patterns)

Presets are just named `PatternConfig` objects. Nothing magic.

```typescript
import { presets } from "foster-patterns";

// A preset IS a PatternConfig
const result = generatePattern({ ...presets.confetti, seed: 42 });

// Users can make their own
const myPreset: PatternConfig = {
  /* ... */
};
export { myPreset };
```

### Shipped presets (initial set)

| Name        | Layout             | Primary shapes              | Character          |
| ----------- | ------------------ | --------------------------- | ------------------ |
| `confetti`  | scatter            | squares, triangles, circles | Party, celebration |
| `honeycomb` | brick              | polygon(6)                  | Geometric, clean   |
| `waves`     | wave               | circles, ovals              | Flowing, organic   |
| `dots`      | grid               | circles                     | Minimal, polka-dot |
| `starburst` | radial             | triangles, polygons         | Explosive, radiant |
| `organic`   | pack               | blobs                       | Natural, cellular  |
| `mosaic`    | grid (high jitter) | squares, rectangles         | Broken tile, artsy |
| `terrazzo`  | scatter            | blobs, triangles, circles   | Material, textured |
| `vortex`    | spiral             | mixed                       | Hypnotic, pulling  |
| `memphis`   | scatter            | all shapes, high distort    | 80s, playful       |

Presets should be tree-shakeable — import only what you use.

---

## Package Structure

```
foster-patterns/
├── src/
│   ├── index.ts                 # Public API: generatePattern, presets, types
│   ├── generate.ts              # Core pipeline: config → resolve → layout → compose → result
│   ├── types.ts                 # All interfaces and type definitions
│   ├── prng.ts                  # Seeded PRNG (mulberry32 — see tech decision above)
│   ├── resolve.ts               # Range resolution: { min, max } → concrete value via PRNG
│   ├── compose.ts               # Takes placed positions → calls foster-ts-shapes → assembles SVG
│   ├── layouts/
│   │   ├── index.ts             # Layout registry (maps mode string → layout function)
│   │   ├── grid.ts
│   │   ├── scatter.ts
│   │   ├── wave.ts
│   │   ├── radial.ts
│   │   ├── spiral.ts
│   │   ├── pack.ts
│   │   ├── brick.ts
│   │   └── path.ts
│   ├── presets/
│   │   ├── index.ts
│   │   ├── confetti.ts
│   │   ├── honeycomb.ts
│   │   ├── waves.ts
│   │   ├── dots.ts
│   │   └── ...
│   └── z-plane.ts               # (Branch 2) Depth transform — applied after layout
├── tests/
│   ├── generate.test.ts
│   ├── determinism.test.ts      # Snapshot: same seed = same SVG
│   ├── layouts/
│   │   ├── grid.test.ts
│   │   ├── scatter.test.ts
│   │   └── ...
│   └── presets.test.ts
├── package.json
├── tsconfig.json
└── vitest.config.ts
```

---

## Pipeline Detail

```
PatternConfig (user input)
  │
  ▼
Normalize & Validate
  │  Fill defaults. Reject unknown fields.
  │  Canonicalize the config (no ambiguity).
  │
  ▼
Initialize PRNG(seed)
  │
  ▼
Resolve ranges
  │  { min: 20, max: 60 } → 37 (via PRNG)
  │  palette: ["red", "blue"] → pick per shape (via PRNG)
  │  pool: ["circle", "blob"] → pick per position (via PRNG)
  │
  ▼
Layout engine
  │  Selected by config.layout.mode
  │  Returns: PlacedPosition[] — just (x, y, cellIndex) coordinates
  │  Layout does NOT know about shapes or colors.
  │
  ▼
Shape assignment
  │  For each position, resolve: which shape type, what size, rotation, distort, bezier
  │  All via PRNG from the same seed stream
  │
  ▼
Style assignment
  │  For each shape, resolve: fill (from palette), opacity, stroke
  │  Geometry is done. This is purely cosmetic layering.
  │
  ▼
Compose SVG
  │  Build foster-ts-shapes GeneratorInput from all resolved shapes
  │  Call foster-ts-shapes generate()
  │  Add data-* attributes and ids to SVG elements
  │  Wrap in root <svg> with background
  │
  ▼
PatternResult { svg, shapes, config, metadata }
```

This pipeline enforces the constitution's "Geometry First" principle — layout and shape selection happen before styling touches anything.

---

## Constitution Approach

The foster-ts-shapes constitution is the template. The pattern generator constitution inherits its principles and adapts them to the pattern domain. Here's a draft outline — we hand-write this, not auto-generate:

### Principles to inherit directly:

- **Scope Discipline** — Pattern Generator arranges shapes. It does not animate, design, or make aesthetic decisions beyond what the config dictates.
- **Deterministic Variation** — All randomness from seed. No runtime entropy.
- **Library-First Core** — Standalone, framework-agnostic TypeScript. No DOM, no side effects.
- **Explicit Contracts and Canonical Replay** — Same replay bundle, same output, always.
- **Incremental Expansion** — Extend without rewriting. New layouts via registry.
- **Domain Integrity** — A grid is not a scatter. Layout modes remain distinct even if implementation could collapse them.
- **Geometry First** — Layout (spatial) before style (cosmetic). Never entangled.

### Principles to add:

- **Layer Boundary (Downward)** — Pattern Generator depends on foster-ts-shapes. It never reimplements shape rendering. If a shape capability is missing, it gets added upstream.
- **Layer Boundary (Upward)** — Pattern Generator does not know about Designer or Animator. It produces output they can consume but never imports from them.
- **Animation-Ready Output** — Every shape in the output carries enough metadata for an external system to animate it without re-parsing SVG. This is a design constraint, not a feature we build.
- **Tileability Honesty** — If a pattern is tileable, metadata says so. If it's not, metadata says so. We never claim tileability we can't guarantee.

### TaskFlow:

Same as foster-ts-shapes. Small increments, extension points, invariant tests, readability first.

### Governance:

Same as foster-ts-shapes. Replay integrity, contract discipline, merge rules.

---

## Implementation Phases

### Phase 1: Foundation

- Types, PRNG, config normalization, pipeline skeleton
- Compose module (calls foster-ts-shapes, assembles SVG)
- One layout (grid) to prove the pipeline end-to-end
- Determinism snapshot test

### Phase 2: Core Layouts

- Scatter, wave, radial, spiral
- Each with its own layout-specific config options
- Tests per layout

### Phase 3: Remaining Layouts + Tiling

- Pack, brick, path
- Tiling/edge-wrapping for grid, brick (patterns that should repeat seamlessly)

### Phase 4: Style System

- Palette resolution, gradient passthrough
- Per-shape style overrides
- Background

### Phase 5: Presets

- Ship initial preset library
- Tree-shakeable exports

### Phase 6: Z-Plane (Branch 2)

- Depth transform applied after any layout
- Perspective scaling, opacity fade, y-compression
- Merges when stable

---

## Open Decisions

1. **PRNG sharing**: Does foster-ts-shapes export mulberry32? If yes, we import it. If no, do we (a) add that export upstream or (b) ship our own copy? Preference?

2. **Package name**: `foster-patterns`? Or match the npm convention of `foster-ts-patterns`?

3. **SVG composition strategy**: Do we call `generate()` from foster-ts-shapes once with ALL shapes in a single pass? Or call it per-shape and stitch SVGs together ourselves? Single-pass is cleaner if foster-ts-shapes handles layering well. Per-shape gives us more control over element IDs and data attributes.

4. **Constitution**: Hand-write it fully before coding, or draft it and refine as we build Phase 1?

5. **Spec-kit usage**: Use spec-kit for the full workflow (`/speckit.specify` → `/speckit.plan` → `/speckit.tasks` → `/speckit.implement`)? Or use it selectively (e.g., just for task breakdown)?
