/**
 * foster-patterns — Public API Contract
 *
 * This file is the canonical source of truth for all types exposed by the library.
 * It is written as valid TypeScript but lives in specs/contracts/ as a design
 * artifact — it is the contract, not the implementation.
 *
 * Implementation must match these types exactly. Any deviation is a contract violation.
 */

// ---------------------------------------------------------------------------
// Primitive building blocks
// ---------------------------------------------------------------------------

export interface CanvasConfig {
  width: number;   // positive integer, pixels
  height: number;  // positive integer, pixels
}

/** A range that resolves to a single concrete value via the PRNG. */
export interface RangeSpec {
  min: number;
  max: number;  // must be >= min
}

/** All shape types supported by foster-ts-shapes (passed through). */
export type ShapeType =
  | "square"
  | "rectangle"
  | "circle"
  | "triangle"
  | "trapezoid"
  | "octagon"
  | "polygon"
  | "oval"
  | "blob";

// ---------------------------------------------------------------------------
// Layout configs (discriminated union on `mode`)
// ---------------------------------------------------------------------------

export interface GridLayoutConfig {
  mode: "grid";
  columns: number;
  rows: number;
  jitter?: number;   // 0–1; default 0
  padding?: number;  // px; default 0
}

export interface ScatterLayoutConfig {
  mode: "scatter";
  count: number;
  padding?: number;       // min px between centers; default 0
  allowOverlap?: boolean; // default true
}

export interface WaveLayoutConfig {
  mode: "wave";
  count: number;
  waveType?: "sine" | "cosine" | "bezier";  // default "sine"
  amplitude?: number;  // px; default canvas.height * 0.2
  frequency?: number;  // cycles across width; default 1
  baseline?: number;   // y-center; default canvas.height / 2
}

export interface RadialLayoutConfig {
  mode: "radial";
  rings: number;
  shapesPerRing?: number | number[];  // default 8
  centerX?: number;                   // default canvas.width / 2
  centerY?: number;                   // default canvas.height / 2
  radiusStep?: number;                // px between rings; default auto
}

export interface SpiralLayoutConfig {
  mode: "spiral";
  count: number;
  spiralType?: "archimedean" | "logarithmic";  // default "archimedean"
  turns?: number;   // default 3
  centerX?: number; // default canvas.width / 2
  centerY?: number; // default canvas.height / 2
}

export interface PackLayoutConfig {
  mode: "pack";
  count: number;
  iterations?: number;  // placement retry limit; default 50
}

export interface BrickLayoutConfig {
  mode: "brick";
  columns: number;
  rows: number;
  offset?: number;   // 0–1 row-shift fraction; default 0.5
  jitter?: number;   // 0–1; default 0
  padding?: number;  // px; default 0
}

export interface PathLayoutConfig {
  mode: "path";
  path: string;       // SVG path data (M, L, C, Q, A)
  count: number;
  align?: boolean;    // rotate shapes to path tangent; default false
}

export type LayoutConfig =
  | GridLayoutConfig
  | ScatterLayoutConfig
  | WaveLayoutConfig
  | RadialLayoutConfig
  | SpiralLayoutConfig
  | PackLayoutConfig
  | BrickLayoutConfig
  | PathLayoutConfig;

// ---------------------------------------------------------------------------
// Shape and style pool configs
// ---------------------------------------------------------------------------

export interface ShapePoolConfig {
  pool: ShapeType[];          // non-empty
  size: RangeSpec;
  rotation?: RangeSpec;       // degrees; default { min: 0, max: 0 }
  distort?: RangeSpec;        // 0–1; default { min: 0, max: 0 }
  bezier?: RangeSpec;         // 0–1; default { min: 0, max: 0 }
  bezierDirection?: "in" | "out";  // default "out"
}

export interface StyleConfig {
  palette: string[];   // non-empty; CSS color strings
  stroke?: {
    color: string;
    width: number | RangeSpec;
  };
  opacity?: RangeSpec; // 0–1; default { min: 1, max: 1 }
}

// ---------------------------------------------------------------------------
// Primary input type
// ---------------------------------------------------------------------------

export interface PatternConfig {
  seed: number;
  canvas: CanvasConfig;
  layout: LayoutConfig;
  shapes: ShapePoolConfig;
  style: StyleConfig;
  background?: string;  // CSS color; default "transparent"
}

// ---------------------------------------------------------------------------
// Output types
// ---------------------------------------------------------------------------

/**
 * Per-shape record in PatternResult.shapes[].
 *
 * This is the Animation-Ready handoff contract (Constitution X).
 * An external animator can target any SVG element by svgId and reconstruct
 * its full geometric and style state from this record — no SVG parsing needed.
 */
export interface PlacedShape {
  /** Our stable logical ID: "shape-{index}" */
  id: string;
  /** The actual SVG element id as emitted by foster-ts-shapes */
  svgId: string;
  /** 0-based placement order */
  index: number;
  type: ShapeType;
  x: number;
  y: number;
  size: number;
  rotation: number;
  fill: string;
  opacity: number;
  stroke?: string;
  strokeWidth?: number;
  distort: number;
  bezier: number;
  /** Z-order; lower = further back */
  layer: number;
}

export interface PatternMetadata {
  shapeCount: number;
  layoutMode: string;
  /**
   * True only for layouts that provably produce seamless edges
   * (grid with jitter=0, brick with jitter=0).
   * Constitution XI: never claim tileability we cannot guarantee.
   */
  tileable: boolean;
  canvasWidth: number;
  canvasHeight: number;
  /** Semver string from package.json — included for replay integrity verification */
  generatorVersion: string;
}

export interface ResolvedPatternConfig extends PatternConfig {
  // All RangeSpec fields are still present but implementation treats them as
  // concrete values that were used (for audit/replay purposes).
  // The resolved config is the exact config that produced the output.
}

export interface PatternResult {
  svg: string;
  shapes: PlacedShape[];
  config: ResolvedPatternConfig;
  metadata: PatternMetadata;
}

// ---------------------------------------------------------------------------
// Canonical replay contract
// ---------------------------------------------------------------------------

/**
 * The minimal bundle needed to reproduce any pattern, now or in the future.
 * Storing this bundle guarantees identical output via generatePattern(bundle.config)
 * with the same seed on the same or compatible generator version.
 *
 * Constitution IV: same replay bundle → same output, always.
 */
export interface PatternReplayBundle {
  generatorVersion: string;
  seed: number;
  config: PatternConfig;
}

// ---------------------------------------------------------------------------
// Preset type
// ---------------------------------------------------------------------------

/** A preset is simply a named PatternConfig. No magic. */
export interface PatternPreset extends PatternConfig {
  name: string;
  description?: string;
}

// ---------------------------------------------------------------------------
// Primary function signature
// ---------------------------------------------------------------------------

/**
 * Generate a deterministic SVG pattern from a config.
 *
 * - Same seed + same config = same output. Always. On any machine.
 * - No side effects. Pure function.
 * - No DOM dependency. Works in Node.js, WASM, or browser.
 */
export declare function generatePattern(config: PatternConfig): PatternResult;
