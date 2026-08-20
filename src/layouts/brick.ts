import { registerLayout } from "./index.js";
import type { BrickLayoutConfig, PlacedPosition, CanvasConfig } from "../types.js";
import type { LayoutFn, TileabilityFn } from "./index.js";

export const brickLayout: LayoutFn<BrickLayoutConfig> = (
  config: BrickLayoutConfig,
  canvas: CanvasConfig,
  prng: () => number
): PlacedPosition[] => {
  const { columns, rows, offset = 0.5, jitter = 0, padding = 0 } = config;

  const cellW = canvas.width / columns;
  const cellH = canvas.height / rows;

  const positions: PlacedPosition[] = [];

  for (let row = 0; row < rows; row++) {
    // Odd rows (1, 3, 5…) are shifted by offset * cellW
    const rowOffset = row % 2 === 1 ? offset * cellW : 0;

    for (let col = 0; col < columns; col++) {
      const cellIndex = row * columns + col;

      const usableW = cellW - padding * 2;
      const usableH = cellH - padding * 2;
      const baseCx = col * cellW + cellW / 2 + rowOffset;
      const baseCy = row * cellH + cellH / 2;

      let x = baseCx;
      let y = baseCy;

      if (jitter > 0) {
        const jitterX = (prng() - 0.5) * 2 * jitter * (usableW / 2);
        const jitterY = (prng() - 0.5) * 2 * jitter * (usableH / 2);
        x = Math.max(0, Math.min(canvas.width, baseCx + jitterX));
        y = Math.max(0, Math.min(canvas.height, baseCy + jitterY));
      }

      positions.push({ x, y, cellIndex });
    }
  }

  return positions;
};

export const brickIsTileable: TileabilityFn<BrickLayoutConfig> = (
  config: BrickLayoutConfig
): boolean => {
  return config.jitter === undefined || config.jitter === 0;
};

registerLayout("brick", brickLayout as LayoutFn, brickIsTileable as TileabilityFn);
