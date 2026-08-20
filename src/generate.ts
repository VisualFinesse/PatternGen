/**
 * Core pipeline: PatternConfig → PatternResult
 *
 * Execution order (Constitution VII — Geometry First):
 *   1. Validate config
 *   2. Initialize PRNG from seed
 *   3. Layout engine → PlacedPosition[] (consumes PRNG draws for jitter)
 *   4. Shape assignment — per position: type, size, rotation, distort, bezier
 *   5. Style assignment — per shape: fill, opacity, stroke
 *   6. Compose SVG via foster-ts-shapes
 *   7. Assemble PatternResult
 *
 * No side effects. No DOM. No Math.random(). Pure function.
 */

// Side-effect imports: register layout modes with the registry
import "./layouts/grid.js";
import "./layouts/scatter.js";
import "./layouts/wave.js";
import "./layouts/radial.js";
import "./layouts/spiral.js";
import "./layouts/pack.js";
import "./layouts/brick.js";
import "./layouts/path.js";

import { createPrng } from "./prng.js";
import { resolveRange, resolveOptionalRange, resolveFromPool } from "./resolve.js";
import { getLayout, getTileability } from "./layouts/index.js";
import { composeSvg } from "./compose.js";
import { GENERATOR_VERSION } from "./version.js";
import type {
  PatternConfig,
  PatternResult,
  ResolvedShapeEntry,
  RangeSpec,
} from "./types.js";

// ---------------------------------------------------------------------------
// Validation
// ---------------------------------------------------------------------------

function validateRangeSpec(spec: RangeSpec, label: string): void {
  if (spec.max < spec.min) {
    throw new Error(
      `foster-patterns: ${label} has max (${spec.max}) < min (${spec.min})`
    );
  }
}

function validateConfig(config: PatternConfig): void {
  if (config.canvas.width <= 0) {
    throw new Error(
      `foster-patterns: canvas.width must be > 0 (got ${config.canvas.width})`
    );
  }
  if (config.canvas.height <= 0) {
    throw new Error(
      `foster-patterns: canvas.height must be > 0 (got ${config.canvas.height})`
    );
  }
  if (config.shapes.pool.length === 0) {
    throw new Error("foster-patterns: shapes.pool must not be empty");
  }
  if (config.style.palette.length === 0) {
    throw new Error("foster-patterns: style.palette must not be empty");
  }

  validateRangeSpec(config.shapes.size, "shapes.size");
  if (config.shapes.rotation) validateRangeSpec(config.shapes.rotation, "shapes.rotation");
  if (config.shapes.distort) validateRangeSpec(config.shapes.distort, "shapes.distort");
  if (config.shapes.bezier) validateRangeSpec(config.shapes.bezier, "shapes.bezier");
  if (config.style.opacity) validateRangeSpec(config.style.opacity, "style.opacity");
  if (config.style.stroke && typeof config.style.stroke.width === "object") {
    validateRangeSpec(config.style.stroke.width, "style.stroke.width");
  }
}

// ---------------------------------------------------------------------------
// Primary function
// ---------------------------------------------------------------------------

export function generatePattern(config: PatternConfig): PatternResult {
  // 1. Validate
  validateConfig(config);

  // 2. Initialize PRNG — all randomness derives from seed; no other entropy source
  const prng = createPrng(config.seed);

  // 3. Layout engine — consumes PRNG draws for jitter before shape assignment
  const positions = getLayout(config.layout.mode)(config.layout, config.canvas, prng);

  // 4. Shape assignment (geometry phase — Constitution VII: Geometry First)
  const { shapes: shapeCfg } = config;
  const bezierDirection = shapeCfg.bezierDirection ?? "out";

  const geometryEntries = positions.map((pos) => ({
    type: resolveFromPool(shapeCfg.pool, prng),
    x: pos.x,
    y: pos.y,
    cellIndex: pos.cellIndex,
    size: resolveRange(shapeCfg.size, prng),
    rotation: (pos.pathAngle ?? 0) + resolveOptionalRange(shapeCfg.rotation, 0, prng),
    distort: resolveOptionalRange(shapeCfg.distort, 0, prng),
    bezier: resolveOptionalRange(shapeCfg.bezier, 0, prng),
    bezierDirection,
  }));

  // 5. Style assignment (cosmetic phase — geometry is complete before this runs)
  const { style } = config;
  const strokeColor = style.stroke?.color;
  const strokeWidthSpec = style.stroke?.width;

  const resolvedEntries: ResolvedShapeEntry[] = geometryEntries.map((entry, i) => ({
    index: i,
    type: entry.type,
    x: entry.x,
    y: entry.y,
    size: entry.size,
    rotation: entry.rotation,
    distort: entry.distort,
    bezier: entry.bezier,
    bezierDirection: entry.bezierDirection,
    layer: 0,
    fill: resolveFromPool(style.palette, prng),
    opacity: resolveOptionalRange(style.opacity, 1, prng),
    stroke: strokeColor,
    strokeWidth:
      strokeWidthSpec !== undefined
        ? typeof strokeWidthSpec === "object"
          ? resolveRange(strokeWidthSpec, prng)
          : strokeWidthSpec
        : undefined,
  }));

  // 6. Compose SVG via foster-ts-shapes
  const { svg, placedShapes } = composeSvg(
    resolvedEntries,
    config.canvas,
    config.seed,
    config.background
  );

  // 7. Assemble result
  return {
    svg,
    shapes: placedShapes,
    config,
    metadata: {
      shapeCount: placedShapes.length,
      layoutMode: config.layout.mode,
      tileable: getTileability(config.layout.mode, config.layout),
      canvasWidth: config.canvas.width,
      canvasHeight: config.canvas.height,
      generatorVersion: GENERATOR_VERSION,
    },
  };
}
