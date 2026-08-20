import { registerLayout } from "./index.js";
import type { ScatterLayoutConfig, PlacedPosition, CanvasConfig } from "../types.js";
import type { LayoutFn, TileabilityFn } from "./index.js";

export const scatterLayout: LayoutFn<ScatterLayoutConfig> = (
  config: ScatterLayoutConfig,
  canvas: CanvasConfig,
  prng: () => number
): PlacedPosition[] => {
  const { count, padding = 0, allowOverlap = true } = config;
  const positions: PlacedPosition[] = [];

  if (allowOverlap) {
    for (let i = 0; i < count; i++) {
      positions.push({
        x: prng() * canvas.width,
        y: prng() * canvas.height,
        cellIndex: i,
      });
    }
    return positions;
  }

  // Rejection sampling for allowOverlap: false
  const budget = count * 10;
  let attempts = 0;

  while (positions.length < count && attempts < budget) {
    attempts++;
    const x = prng() * canvas.width;
    const y = prng() * canvas.height;

    let overlaps = false;
    for (const existing of positions) {
      const dx = x - existing.x;
      const dy = y - existing.y;
      if (Math.sqrt(dx * dx + dy * dy) < padding) {
        overlaps = true;
        break;
      }
    }

    if (!overlaps) {
      positions.push({ x, y, cellIndex: positions.length });
    }
  }

  if (positions.length < count) {
    console.warn(
      `foster-patterns: scatter could not place all ${count} shapes without overlap (placed ${positions.length} of ${count})`
    );
  }

  return positions;
};

export const scatterIsTileable: TileabilityFn<ScatterLayoutConfig> = (): boolean => false;

registerLayout("scatter", scatterLayout as LayoutFn, scatterIsTileable as TileabilityFn);
