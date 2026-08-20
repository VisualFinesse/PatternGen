import { registerLayout } from "./index.js";
import type { SpiralLayoutConfig, PlacedPosition, CanvasConfig } from "../types.js";
import type { LayoutFn, TileabilityFn } from "./index.js";

export const spiralLayout: LayoutFn<SpiralLayoutConfig> = (
  config: SpiralLayoutConfig,
  canvas: CanvasConfig,
  _prng: () => number
): PlacedPosition[] => {
  const { count, spiralType = "archimedean" } = config;
  const turns = config.turns ?? 3;
  const cx = config.centerX ?? canvas.width / 2;
  const cy = config.centerY ?? canvas.height / 2;

  if (count <= 0 || turns <= 0) return [];

  const thetaMax = turns * 2 * Math.PI;
  const step = thetaMax / count;
  const maxR = Math.min(canvas.width, canvas.height) / 2;

  // Logarithmic: r grows from near-zero to maxR over the full angle sweep
  // r = exp(b * theta) where b = ln(maxR) / thetaMax
  const b = Math.log(maxR) / thetaMax;

  const positions: PlacedPosition[] = [];
  let cellIndex = 0;

  for (let i = 0; i < count; i++) {
    const theta = i * step;

    let r: number;
    if (spiralType === "archimedean") {
      r = maxR * (theta / thetaMax);
    } else {
      // logarithmic: r goes from 1 (near center) to maxR at thetaMax
      r = Math.exp(b * theta);
    }

    const x = cx + r * Math.cos(theta);
    const y = cy + r * Math.sin(theta);

    // Skip out-of-bounds positions
    if (x < 0 || x > canvas.width || y < 0 || y > canvas.height) {
      continue;
    }

    positions.push({ x, y, cellIndex: cellIndex++ });
  }

  return positions;
};

export const spiralIsTileable: TileabilityFn<SpiralLayoutConfig> = (): boolean => false;

registerLayout("spiral", spiralLayout as LayoutFn, spiralIsTileable as TileabilityFn);
