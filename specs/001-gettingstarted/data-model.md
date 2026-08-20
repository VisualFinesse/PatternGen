# Data Model: foster-patterns

**Branch**: `001-gettingstarted` | **Date**: 2026-03-02

---

## Entity Map

```
PatternConfig (user input)
  ├── seed: number
  ├── canvas: CanvasConfig
  ├── layout: LayoutConfig  ← discriminated union (8 modes)
  ├── shapes: ShapePoolConfig
  ├── style: StyleConfig
  └── background?: string

       │
       ▼ (normalize + validate)

ResolvedPatternConfig
  └── All ranges collapsed to concrete values
      All optional fields filled with defaults

       │
       ▼ (layout engine)

PlacedPosition[] (intermediate, internal)
  ├── x: number
  ├── y: number
  └── cellIndex: number

       │
       ▼ (shape + style assignment)

ResolvedShapeEntry[] (intermediate, internal)
  └── Full foster-ts-shapes Shape + our metadata

       │
       ▼ (compose)

PatternResult (output)
  ├── svg: string
  ├── shapes: PlacedShape[]
  ├── config: ResolvedPatternConfig
  └── metadata: PatternMetadata
```

---

## Input Types

### `PatternConfig`

The primary user-facing input type.

```typescript
interface PatternConfig {
  seed: number;
  canvas: CanvasConfig;
  layout: LayoutConfig;
  shapes: ShapePoolConfig;
  style: StyleConfig;
  background?: string;  // CSS color string; default "transparent"
}

interface CanvasConfig {
  width: number;   // positive integer, pixels
  height: number;  // positive integer, pixels
}
```

### `LayoutConfig` (discriminated union)

Each layout mode has its own config type, all sharing `mode` as the discriminant.

```typescript
type LayoutConfig =
  | GridLayoutConfig
  | ScatterLayoutConfig
  | WaveLayoutConfig
  | RadialLayoutConfig
  | SpiralLayoutConfig
  | PackLayoutConfig
  | BrickLayoutConfig
  | PathLayoutConfig;

interface GridLayoutConfig {
  mode: "grid";
  columns: number;          // number of columns
  rows: number;             // number of rows
  jitter?: number;          // 0–1; positional randomness per cell; default 0
  padding?: number;         // px gap between cells; default 0
}

interface ScatterLayoutConfig {
  mode: "scatter";
  count: number;            // total shapes to place
  padding?: number;         // minimum px distance between shape centers; default 0
  allowOverlap?: boolean;   // if false, retry placement to avoid overlap; default true
}

interface WaveLayoutConfig {
  mode: "wave";
  count: number;            // shapes along the wave (distributed across all lanes)
  waveType?: "sine" | "cosine" | "bezier";  // default "sine"; bezier control points auto-derived from amplitude+frequency
  amplitude?: number;       // px deviation from baseline; default canvas.height * 0.2
  frequency?: number;       // full cycles across canvas width; default 1
  baseline?: number;        // y-coordinate of wave center; default canvas.height / 2; ignored when lanes > 1
  lanes?: number;           // parallel wave lines evenly spaced across canvas height; default 1
}

interface RadialLayoutConfig {
  mode: "radial";
  rings: number;                       // number of concentric rings
  shapesPerRing?: number | number[];   // uniform count or per-ring array; default 8
  centerX?: number;                    // default canvas.width / 2
  centerY?: number;                    // default canvas.height / 2
  radiusStep?: number;                 // px between rings; default auto
}

interface SpiralLayoutConfig {
  mode: "spiral";
  count: number;
  spiralType?: "archimedean" | "logarithmic";  // default "archimedean"
  turns?: number;           // full rotations; default 3
  centerX?: number;         // default canvas.width / 2
  centerY?: number;         // default canvas.height / 2
}

interface PackLayoutConfig {
  mode: "pack";
  count: number;
  iterations?: number;      // placement retry attempts; default 50
}

interface BrickLayoutConfig {
  mode: "brick";
  columns: number;
  rows: number;
  offset?: number;          // 0–1; alternating row shift fraction; default 0.5
  jitter?: number;          // 0–1; default 0
  padding?: number;         // default 0
}

interface PathLayoutConfig {
  mode: "path";
  path: string;             // SVG path data string (M, L, C, Q, A commands)
  count: number;
  align?: boolean;          // rotate shapes to follow path tangent; default false
}
```

### `ShapePoolConfig`

Controls which shapes are placed and their geometric properties.
Geometry is resolved before style (Constitution VII: Geometry First).

```typescript
interface ShapePoolConfig {
  pool: ShapeType[];          // shape types to draw from; required, non-empty
  size: RangeSpec;            // resolved per shape via PRNG
  rotation?: RangeSpec;       // degrees; default { min: 0, max: 0 }
  distort?: RangeSpec;        // 0–1; default { min: 0, max: 0 }
  bezier?: RangeSpec;         // 0–1; default { min: 0, max: 0 }
  bezierDirection?: "in" | "out";  // default "out"
}

type ShapeType =
  | "square"
  | "rectangle"
  | "circle"
  | "triangle"
  | "trapezoid"
  | "octagon"
  | "polygon"
  | "oval"
  | "blob";

interface RangeSpec {
  min: number;
  max: number;  // max >= min; resolved to concrete value via PRNG draw
}
```

### `StyleConfig`

Cosmetic properties applied after geometry is fully resolved.

```typescript
interface StyleConfig {
  palette: string[];          // CSS color strings; selected per shape via PRNG
  stroke?: {
    color: string;            // CSS color string
    width: number | RangeSpec;
  };
  opacity?: RangeSpec;        // 0–1; default { min: 1, max: 1 }
}
```

---

## Intermediate Types (Internal)

### `PlacedPosition`

Output of the layout engine. Contains only spatial data — no shape or style information.
This is the boundary that enforces Geometry First.

```typescript
interface PlacedPosition {
  x: number;
  y: number;
  cellIndex: number;  // monotonically increasing, 0-based, stable order
}
```

---

## Output Types

### `PlacedShape`

The per-shape record in `PatternResult.shapes[]`. This is the Animation-Ready handoff
contract (Constitution X). An animator can target SVG elements by `svgId` and apply
motion using the resolved geometric and style properties — no SVG re-parsing required.

```typescript
interface PlacedShape {
  id: string;           // "shape-{index}" — our stable logical ID
  svgId: string;        // actual SVG element id (foster-ts-shapes format)
  index: number;        // placement order (0-based, matches cellIndex)
  type: ShapeType;
  x: number;            // final center-x position
  y: number;            // final center-y position
  size: number;         // resolved from RangeSpec
  rotation: number;     // degrees
  fill: string;         // resolved color from palette
  opacity: number;      // resolved from RangeSpec
  stroke?: string;
  strokeWidth?: number;
  distort: number;      // resolved from RangeSpec
  bezier: number;       // resolved from RangeSpec
  layer: number;        // z-order (lower = further back)
}
```

### `PatternResult`

The complete output of `generatePattern()`.

```typescript
interface PatternResult {
  svg: string;                    // complete <svg>...</svg> markup
  shapes: PlacedShape[];          // all placed shapes with resolved properties
  config: ResolvedPatternConfig;  // fully concrete config (no ranges)
  metadata: PatternMetadata;
}

interface PatternMetadata {
  shapeCount: number;
  layoutMode: string;
  tileable: boolean;        // set by layout; true only for grid and brick
  canvasWidth: number;
  canvasHeight: number;
  generatorVersion: string; // semver string from package.json
}
```

### `PatternReplayBundle`

Canonical replay contract. Same bundle → same output, guaranteed.

```typescript
interface PatternReplayBundle {
  generatorVersion: string;
  seed: number;
  config: PatternConfig;  // exact original input (ranges preserved, not resolved)
}
```

---

## Preset Type

A preset is a named `PatternConfig`. Nothing more.

```typescript
interface PatternPreset extends PatternConfig {
  name: string;
  description?: string;
}
```

---

## Validation Rules

| Field | Rule |
|-------|------|
| `seed` | Any integer (positive or negative); 0 is valid |
| `canvas.width/height` | Positive integer > 0 |
| `layout.columns/rows` | Integer ≥ 1 |
| `layout.count` | Integer ≥ 1 |
| `shapes.pool` | Non-empty array of valid ShapeType strings |
| `RangeSpec.max` | Must be ≥ min |
| `style.palette` | Non-empty array of CSS color strings |
| `layout.path` | Valid SVG path string (parseable) |

---

## Tileability Truth Table

Constitution XI requires honest tileability metadata.

| Layout Mode | `metadata.tileable` | Condition |
|-------------|---------------------|-----------|
| `grid` | `true` | When jitter = 0 and padding covers seam |
| `brick` | `true` | When jitter = 0 and offset = 0.5 |
| `scatter` | `false` | Always (random placement cannot guarantee seams) |
| `wave` | `false` | Always (continuous path, not repeating tile) |
| `radial` | `false` | Always (centered composition, not edge-matched) |
| `spiral` | `false` | Always |
| `pack` | `false` | Always |
| `path` | `false` | Always |

Note: grid and brick are marked `true` only when configured with parameters that
actually produce seamless edges. When jitter > 0, tileable becomes `false`.
