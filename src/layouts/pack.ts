import { registerLayout } from "./index.js";
import type { PackLayoutConfig, PlacedPosition, CanvasConfig } from "../types.js";
import type { LayoutFn, TileabilityFn } from "./index.js";

export const packLayout: LayoutFn<PackLayoutConfig> = (
  config: PackLayoutConfig,
  canvas: CanvasConfig,
  prng: () => number
): PlacedPosition[] => {
  const { count, iterations = 50 } = config;

  if (count <= 0) return [];

  // Auto-compute minimum distance: half the cell size of an equivalent grid
  const minDist = Math.sqrt((canvas.width * canvas.height) / count) * 0.5;

  const positions: PlacedPosition[] = [];

  for (let i = 0; i < count; i++) {
    let placed = false;

    for (let attempt = 0; attempt < iterations; attempt++) {
      const x = prng() * canvas.width;
      const y = prng() * canvas.height;

      let overlaps = false;
      for (const existing of positions) {
        const dx = x - existing.x;
        const dy = y - existing.y;
        if (Math.sqrt(dx * dx + dy * dy) < minDist) {
          overlaps = true;
          break;
        }
      }

      if (!overlaps) {
        positions.push({ x, y, cellIndex: positions.length });
        placed = true;
        break;
      }
    }

    // If placement exhausted, stop — canvas is packed
    if (!placed) break;
  }

  return positions;
};

export const packIsTileable: TileabilityFn<PackLayoutConfig> = (): boolean => false;

registerLayout("pack", packLayout as LayoutFn, packIsTileable as TileabilityFn);
