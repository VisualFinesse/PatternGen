import { registerLayout } from "./index.js";
import type { WaveLayoutConfig, PlacedPosition, CanvasConfig } from "../types.js";
import type { LayoutFn, TileabilityFn } from "./index.js";

/** Evaluate a cubic bezier at parameter t using de Casteljau. Returns y value. */
function cubicBezierY(
  p0y: number, p1y: number, p2y: number, p3y: number,
  t: number
): number {
  const mt = 1 - t;
  return (
    mt * mt * mt * p0y +
    3 * mt * mt * t * p1y +
    3 * mt * t * t * p2y +
    t * t * t * p3y
  );
}

export const waveLayout: LayoutFn<WaveLayoutConfig> = (
  config: WaveLayoutConfig,
  canvas: CanvasConfig,
  _prng: () => number
): PlacedPosition[] => {
  const {
    count,
    waveType = "sine",
    amplitude = canvas.height * 0.2,
    frequency = 1,
    lanes: lanesCount = 1,
  } = config;

  const positions: PlacedPosition[] = [];

  // Per-lane baseline: evenly divide canvas height
  // lane 0 → H*(0.5/L), lane 1 → H*(1.5/L), ...
  const baselines = Array.from({ length: lanesCount }, (_, lane) => {
    if (lanesCount === 1) {
      return config.baseline ?? canvas.height / 2;
    }
    return canvas.height * (lane + 0.5) / lanesCount;
  });

  // Count per lane (round-robin: shape i goes to lane i % lanesCount)
  // Compute how many shapes are in each lane
  const shapesPerLane = Array(lanesCount).fill(0) as number[];
  for (let i = 0; i < count; i++) {
    shapesPerLane[i % lanesCount]++;
  }

  let globalIndex = 0;
  for (let lane = 0; lane < lanesCount; lane++) {
    const baseline = baselines[lane];
    const n = shapesPerLane[lane];

    for (let j = 0; j < n; j++) {
      // Distribute shapes evenly across canvas width
      const x = n <= 1 ? canvas.width / 2 : canvas.width * (j / (n - 1));
      const theta = 2 * Math.PI * frequency * (x / canvas.width);

      let y: number;
      if (waveType === "sine") {
        y = baseline + amplitude * Math.sin(theta);
      } else if (waveType === "cosine") {
        y = baseline + amplitude * Math.cos(theta);
      } else {
        // bezier: cubic per cycle, control points derived from amplitude
        const cycleW = canvas.width / frequency;
        // Which cycle are we in?
        const xInCycle = x % cycleW;
        const t = xInCycle / cycleW;
        // Control points: P0 at baseline, P1 peak up, P2 peak down, P3 back to baseline
        y = cubicBezierY(
          baseline,
          baseline + amplitude,
          baseline - amplitude,
          baseline,
          t
        );
      }

      // Clamp y to canvas bounds
      y = Math.max(0, Math.min(canvas.height, y));

      positions.push({ x, y, cellIndex: globalIndex++ });
    }
  }

  return positions;
};

export const waveIsTileable: TileabilityFn<WaveLayoutConfig> = (): boolean => false;

registerLayout("wave", waveLayout as LayoutFn, waveIsTileable as TileabilityFn);
