import { describe, it, expect } from "vitest";
import { gridLayout } from "../../src/layouts/grid.js";
import { createPrng } from "../../src/prng.js";
import type { GridLayoutConfig, CanvasConfig } from "../../src/types.js";

const canvas: CanvasConfig = { width: 800, height: 600 };

function makePrng(seed = 42) {
  return createPrng(seed);
}

describe("gridLayout", () => {
  it("returns exactly columns × rows positions", () => {
    const config: GridLayoutConfig = { mode: "grid", columns: 8, rows: 6 };
    const positions = gridLayout(config, canvas, makePrng());
    expect(positions.length).toBe(48);
  });

  it("all positions have x within canvas bounds", () => {
    const config: GridLayoutConfig = { mode: "grid", columns: 5, rows: 4 };
    const positions = gridLayout(config, canvas, makePrng());
    for (const pos of positions) {
      expect(pos.x).toBeGreaterThanOrEqual(0);
      expect(pos.x).toBeLessThanOrEqual(canvas.width);
    }
  });

  it("all positions have y within canvas bounds", () => {
    const config: GridLayoutConfig = { mode: "grid", columns: 5, rows: 4 };
    const positions = gridLayout(config, canvas, makePrng());
    for (const pos of positions) {
      expect(pos.y).toBeGreaterThanOrEqual(0);
      expect(pos.y).toBeLessThanOrEqual(canvas.height);
    }
  });

  it("cellIndex is monotonically increasing 0-based", () => {
    const config: GridLayoutConfig = { mode: "grid", columns: 4, rows: 3 };
    const positions = gridLayout(config, canvas, makePrng());
    positions.forEach((pos, i) => {
      expect(pos.cellIndex).toBe(i);
    });
  });

  it("with jitter=0, positions are on a regular grid", () => {
    const config: GridLayoutConfig = { mode: "grid", columns: 4, rows: 3, jitter: 0 };
    const positions = gridLayout(config, canvas, makePrng());
    const cellW = canvas.width / config.columns;
    const cellH = canvas.height / config.rows;
    positions.forEach((pos, i) => {
      const col = i % config.columns;
      const row = Math.floor(i / config.columns);
      const expectedX = col * cellW + cellW / 2;
      const expectedY = row * cellH + cellH / 2;
      expect(pos.x).toBeCloseTo(expectedX, 5);
      expect(pos.y).toBeCloseTo(expectedY, 5);
    });
  });

  it("with jitter>0, positions differ from regular grid", () => {
    const config: GridLayoutConfig = { mode: "grid", columns: 4, rows: 3, jitter: 0.5 };
    const prng = makePrng(1);
    const jittered = gridLayout(config, canvas, prng);

    const config0: GridLayoutConfig = { mode: "grid", columns: 4, rows: 3, jitter: 0 };
    const regular = gridLayout(config0, canvas, makePrng(1));

    // At least some positions should differ when jitter is applied
    const anyDiffers = jittered.some((pos, i) =>
      Math.abs(pos.x - regular[i]!.x) > 0.001 || Math.abs(pos.y - regular[i]!.y) > 0.001
    );
    expect(anyDiffers).toBe(true);
  });

  it("with jitter>0, positions still stay in canvas bounds", () => {
    const config: GridLayoutConfig = { mode: "grid", columns: 6, rows: 5, jitter: 1.0 };
    const positions = gridLayout(config, canvas, makePrng());
    for (const pos of positions) {
      expect(pos.x).toBeGreaterThanOrEqual(0);
      expect(pos.x).toBeLessThanOrEqual(canvas.width);
      expect(pos.y).toBeGreaterThanOrEqual(0);
      expect(pos.y).toBeLessThanOrEqual(canvas.height);
    }
  });

  it("is deterministic — same seed produces same positions", () => {
    const config: GridLayoutConfig = { mode: "grid", columns: 5, rows: 4, jitter: 0.3 };
    const a = gridLayout(config, canvas, makePrng(7));
    const b = gridLayout(config, canvas, makePrng(7));
    expect(a).toEqual(b);
  });
});
