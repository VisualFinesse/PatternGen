export { generatePattern } from "./generate.js";
export { GENERATOR_VERSION } from "./version.js";

export type {
  PatternConfig,
  PatternResult,
  PatternReplayBundle,
  PatternPreset,
  PlacedShape,
  PatternMetadata,
  ResolvedPatternConfig,
  LayoutConfig,
  GridLayoutConfig,
  ScatterLayoutConfig,
  WaveLayoutConfig,
  RadialLayoutConfig,
  SpiralLayoutConfig,
  PackLayoutConfig,
  BrickLayoutConfig,
  PathLayoutConfig,
  ShapePoolConfig,
  StyleConfig,
  RangeSpec,
  ShapeType,
  CanvasConfig,
} from "./types.js";

/** Preset library — populated in Phase 5. Tree-shakeable by design. */
export { presets } from "./presets/index.js";
