import { registerLayout } from "./index.js";
import type { RadialLayoutConfig, PlacedPosition, CanvasConfig } from "../types.js";
import type { LayoutFn, TileabilityFn } from "./index.js";

export const radialLayout: LayoutFn<RadialLayoutConfig> = (
  config: RadialLayoutConfig,
  canvas: CanvasConfig,
  _prng: () => number
): PlacedPosition[] => {
  const { rings } = config;
  const cx = config.centerX ?? canvas.width / 2;
  const cy = config.centerY ?? canvas.height / 2;
  const radiusStep =
    config.radiusStep ?? Math.min(canvas.width, canvas.height) / 2 / rings;

  // Normalize shapesPerRing to a full array of length `rings`
  const spr = config.shapesPerRing ?? 8;
  let perRingArray: number[];
  if (typeof spr === "number") {
    perRingArray = Array(rings).fill(spr) as number[];
  } else {
    // Extend array by repeating last element if shorter than rings
    perRingArray = [...spr];
    while (perRingArray.length < rings) {
      perRingArray.push(perRingArray[perRingArray.length - 1]);
    }
  }

  const positions: PlacedPosition[] = [];
  let cellIndex = 0;

  for (let r = 0; r < rings; r++) {
    const radius = (r + 1) * radiusStep;
    const ringCount = perRingArray[r];

    for (let j = 0; j < ringCount; j++) {
      const theta = (2 * Math.PI * j) / ringCount;
      const x = cx + radius * Math.cos(theta);
      const y = cy + radius * Math.sin(theta);

      // Skip out-of-bounds positions
      if (x < 0 || x > canvas.width || y < 0 || y > canvas.height) {
        continue;
      }

      positions.push({ x, y, cellIndex: cellIndex++ });
    }
  }

  return positions;
};

export const radialIsTileable: TileabilityFn<RadialLayoutConfig> = (): boolean => false;

registerLayout("radial", radialLayout as LayoutFn, radialIsTileable as TileabilityFn);
