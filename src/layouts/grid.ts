import type { GridLayoutConfig, CanvasConfig, PlacedPosition } from "../types.js";
import type { LayoutFn, TileabilityFn } from "./index.js";
import { registerLayout } from "./index.js";

/**
 * Grid layout — places shapes in regular rows and columns with optional jitter.
 *
 * Constitution VI (Domain Integrity): this layout remains a separate module
 * and is never collapsed into a generic "cells" function.
 *
 * Constitution XI (Tileability Honesty): isTileable returns true only when
 * jitter is zero, because any positional randomness breaks seam continuity.
 */

export const gridLayout: LayoutFn<GridLayoutConfig> = (
  config: GridLayoutConfig,
  canvas: CanvasConfig,
  prng: () => number
): PlacedPosition[] => {
  const { columns, rows, jitter = 0, padding = 0 } = config;
  const cellW = canvas.width / columns;
  const cellH = canvas.height / rows;

  const positions: PlacedPosition[] = [];

  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < columns; col++) {
      const cellIndex = row * columns + col;

      // Center of this cell, shrunk by padding on each side
      const usableW = cellW - padding * 2;
      const usableH = cellH - padding * 2;
      const baseCx = col * cellW + cellW / 2;
      const baseCy = row * cellH + cellH / 2;

      let x = baseCx;
      let y = baseCy;

      if (jitter > 0) {
        // Jitter offset: ±(jitter * usableHalf) in each axis, clamped to canvas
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

export const gridIsTileable: TileabilityFn<GridLayoutConfig> = (
  config: GridLayoutConfig
): boolean => {
  return config.jitter === undefined || config.jitter === 0;
};

// Register this layout with the registry
registerLayout("grid", gridLayout as LayoutFn, gridIsTileable as TileabilityFn);
