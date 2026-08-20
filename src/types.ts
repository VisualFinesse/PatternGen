// ---------------------------------------------------------------------------
// Primitive building blocks
// ---------------------------------------------------------------------------

export interface CanvasConfig {
  width: number;
  height: number;
}

/** A range that resolves to a single concrete value via the PRNG. */
export interface RangeSpec {
  min: number;
  max: number;
}

/** All shape types supported by foster-ts-shapes. */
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
  padding?: number;
  allowOverlap?: boolean;
}

export interface WaveLayoutConfig {
  mode: "wave";
  count: number;
  waveType?: "sine" | "cosine" | "bezier";
  amplitude?: number;
  frequency?: number;
  baseline?: number;
  lanes?: number;  // parallel wave lines evenly spaced across canvas height; default 1
}

export interface RadialLayoutConfig {
  mode: "radial";
  rings: number;
  shapesPerRing?: number | number[];
  centerX?: number;
  centerY?: number;
  radiusStep?: number;
}

export interface SpiralLayoutConfig {
  mode: "spiral";
  count: number;
  spiralType?: "archimedean" | "logarithmic";
  turns?: number;
  centerX?: number;
  centerY?: number;
}

export interface PackLayoutConfig {
  mode: "pack";
  count: number;
  iterations?: number;
}

export interface BrickLayoutConfig {
  mode: "brick";
  columns: number;
  rows: number;
  offset?: number;
  jitter?: number;
  padding?: number;
}

export interface PathLayoutConfig {
  mode: "path";
  path: string;
  count: number;
  align?: boolean;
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
  pool: ShapeType[];
  size: RangeSpec;
  rotation?: RangeSpec;
  distort?: RangeSpec;
  bezier?: RangeSpec;
  bezierDirection?: "in" | "out";
}

export interface StyleConfig {
  palette: string[];
  stroke?: {
    color: string;
    width: number | RangeSpec;
  };
  opacity?: RangeSpec;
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
  background?: string;
}

// ---------------------------------------------------------------------------
// Intermediate types (internal)
// ---------------------------------------------------------------------------

/** Output of the layout engine — spatial only, no shape/style. */
export interface PlacedPosition {
  x: number;
  y: number;
  cellIndex: number;
  /** Path tangent angle in degrees — set by path layout when align:true. */
  pathAngle?: number;
}

/**
 * Internal resolved shape entry. Holds all per-shape resolved values
 * before the compose step passes them to foster-ts-shapes.
 */
export interface ResolvedShapeEntry {
  index: number;
  type: ShapeType;
  x: number;
  y: number;
  size: number;
  rotation: number;
  distort: number;
  bezier: number;
  bezierDirection: "in" | "out";
  layer: number;
  fill: string;
  opacity: number;
  stroke?: string;
  strokeWidth?: number;
}

// ---------------------------------------------------------------------------
// Output types
// ---------------------------------------------------------------------------

/**
 * Per-shape record in PatternResult.shapes[].
 * Animation-Ready handoff contract (Constitution X).
 */
export interface PlacedShape {
  /** "shape-{index}" — stable logical ID */
  id: string;
  /** Actual SVG element id as emitted by foster-ts-shapes */
  svgId: string;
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
  layer: number;
}

export interface PatternMetadata {
  shapeCount: number;
  layoutMode: string;
  /** True only for layouts that provably produce seamless edges. Constitution XI. */
  tileable: boolean;
  canvasWidth: number;
  canvasHeight: number;
  generatorVersion: string;
}

export interface ResolvedPatternConfig extends PatternConfig {}

export interface PatternResult {
  svg: string;
  shapes: PlacedShape[];
  config: ResolvedPatternConfig;
  metadata: PatternMetadata;
}

// ---------------------------------------------------------------------------
// Canonical replay contract
// ---------------------------------------------------------------------------

export interface PatternReplayBundle {
  generatorVersion: string;
  seed: number;
  config: PatternConfig;
}

// ---------------------------------------------------------------------------
// Preset type
// ---------------------------------------------------------------------------

export interface PatternPreset extends PatternConfig {
  name: string;
  description?: string;
}
