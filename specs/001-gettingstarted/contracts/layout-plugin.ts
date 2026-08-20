/**
 * foster-patterns — Layout Plugin Contract
 *
 * Defines the interface every layout mode must implement, and how new layout
 * modes are registered. This contract enables Constitution V (Incremental
 * Expansion) — new layouts are additions, never modifications.
 *
 * To add a new layout mode:
 *   1. Create src/layouts/{mode}.ts implementing LayoutFn
 *   2. Register it in src/layouts/index.ts — no other files change
 */

import type { LayoutConfig, CanvasConfig } from "./public-api.js";

// ---------------------------------------------------------------------------
// Core layout contract
// ---------------------------------------------------------------------------

/**
 * A placed position is the only output of the layout engine.
 * It carries spatial data ONLY — no shape type, no color, no style.
 *
 * This boundary enforces Constitution VII (Geometry First):
 * the layout engine is pure spatial computation.
 */
export interface PlacedPosition {
  x: number;
  y: number;
  /** Monotonically increasing 0-based index; stable across calls with same inputs. */
  cellIndex: number;
}

/**
 * Every layout mode is a pure function of this shape.
 *
 * Constraints:
 * - MUST be a pure function; no side effects
 * - MUST be deterministic; same (config, canvas, prng-sequence) → same output
 * - MUST consume randomness exclusively via the provided `prng` function
 * - MUST NOT call Math.random(), Date, or any external state
 * - The prng draws from the same seed stream as the rest of the pipeline;
 *   do NOT create a new PRNG inside the layout function
 */
export type LayoutFn<T extends LayoutConfig = LayoutConfig> = (
  config: T,
  canvas: CanvasConfig,
  prng: () => number
) => PlacedPosition[];

// ---------------------------------------------------------------------------
// Registry type
// ---------------------------------------------------------------------------

/**
 * The layout registry maps mode strings to their implementation functions.
 * This is the extension point for new layout modes.
 *
 * The registry is a plain Record — no class, no framework, no IoC container.
 */
export type LayoutRegistry = {
  [K in LayoutConfig["mode"]]: LayoutFn<Extract<LayoutConfig, { mode: K }>>;
};

// ---------------------------------------------------------------------------
// Tileability declaration contract
// ---------------------------------------------------------------------------

/**
 * Each layout module MUST export a tileability function that determines,
 * given its config, whether the produced layout is genuinely tileable.
 *
 * Constitution XI: output metadata MUST accurately declare tileability.
 * The layout module is the only place with enough information to decide.
 *
 * Examples:
 *   grid:    (config) => config.jitter === 0  (jitter breaks seam continuity)
 *   brick:   (config) => config.jitter === 0
 *   scatter: () => false                       (always non-tileable)
 */
export type TileabilityFn<T extends LayoutConfig = LayoutConfig> = (
  config: T
) => boolean;

// ---------------------------------------------------------------------------
// Layout module shape
// ---------------------------------------------------------------------------

/**
 * Each file in src/layouts/ MUST export a LayoutModule-conforming structure.
 * The registry builder (src/layouts/index.ts) reads these exports.
 */
export interface LayoutModule<T extends LayoutConfig = LayoutConfig> {
  layout: LayoutFn<T>;
  isTileable: TileabilityFn<T>;
}
