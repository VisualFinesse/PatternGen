import { describe, it, expect } from "vitest";
import { spiralLayout, spiralIsTileable } from "../../src/layouts/spiral.js";
import { createPrng } from "../../src/prng.js";
import type { SpiralLayoutConfig } from "../../src/types.js";

const canvas = { width: 800, height: 600 };

function makePrng(seed = 42) {
  return createPrng(seed);
}

describe("spiralLayout", () => {
  it("placed shapes ≤ count (may be fewer if arms exit canvas)", () => {
    const config: SpiralLayoutConfig = { mode: "spiral", count: 30, turns: 3 };
    const positions = spiralLayout(config, canvas, makePrng());
    expect(positions.length).toBeLessThanOrEqual(30);
    expect(positions.length).toBeGreaterThan(0);
  });

  it("all positions within [0, canvas.width] × [0, canvas.height]", () => {
    const config: SpiralLayoutConfig = { mode: "spiral", count: 50, turns: 4 };
    const positions = spiralLayout(config, canvas, makePrng());
    for (const pos of positions) {
      expect(pos.x).toBeGreaterThanOrEqual(0);
      expect(pos.x).toBeLessThanOrEqual(canvas.width);
      expect(pos.y).toBeGreaterThanOrEqual(0);
      expect(pos.y).toBeLessThanOrEqual(canvas.height);
    }
  });

  it("archimedean and logarithmic produce different position sets", () => {
    const base = { mode: "spiral" as const, count: 20, turns: 3 };
    const archi = spiralLayout({ ...base, spiralType: "archimedean" }, canvas, makePrng(5));
    const log = spiralLayout({ ...base, spiralType: "logarithmic" }, canvas, makePrng(5));
    // They should differ (different r calculation)
    const archiXs = archi.map((p) => p.x);
    const logXs = log.map((p) => p.x);
    expect(archiXs).not.toEqual(logXs);
  });

  it("turns:0 returns 0 shapes", () => {
    const config: SpiralLayoutConfig = { mode: "spiral", count: 20, turns: 0 };
    const positions = spiralLayout(config, canvas, makePrng());
    expect(positions.length).toBe(0);
  });

  it("count:0 returns 0 shapes", () => {
    const config: SpiralLayoutConfig = { mode: "spiral", count: 0, turns: 3 };
    const positions = spiralLayout(config, canvas, makePrng());
    expect(positions.length).toBe(0);
  });

  it("cellIndex is monotonically increasing 0-based", () => {
    const config: SpiralLayoutConfig = { mode: "spiral", count: 20, turns: 2 };
    const positions = spiralLayout(config, canvas, makePrng());
    positions.forEach((pos, i) => expect(pos.cellIndex).toBe(i));
  });

  it("default centerX/centerY places shapes relative to canvas center", () => {
    const config: SpiralLayoutConfig = { mode: "spiral", count: 10, turns: 2 };
    const positions = spiralLayout(config, canvas, makePrng());
    // First shape (theta≈0) for archimedean starts near center
    // The first point with theta=0 would be at center itself, but r starts at 0 so it's at cx,cy
    // Actually for archimedean at theta=0, r=0 so first point IS the center
    const cx = canvas.width / 2;
    const cy = canvas.height / 2;
    // At least check that shapes exist and are within the canvas
    expect(positions.length).toBeGreaterThan(0);
    for (const pos of positions) {
      expect(pos.x).toBeGreaterThanOrEqual(0);
      expect(pos.x).toBeLessThanOrEqual(canvas.width);
      expect(pos.y).toBeGreaterThanOrEqual(0);
      expect(pos.y).toBeLessThanOrEqual(canvas.height);
    }
    // With default center, most positions should be clustered around canvas center
    const avgX = positions.reduce((s, p) => s + p.x, 0) / positions.length;
    const avgY = positions.reduce((s, p) => s + p.y, 0) / positions.length;
    expect(Math.abs(avgX - cx)).toBeLessThan(canvas.width * 0.4);
    expect(Math.abs(avgY - cy)).toBeLessThan(canvas.height * 0.4);
  });

  it("same seed produces identical output (determinism)", () => {
    const config: SpiralLayoutConfig = { mode: "spiral", count: 25, turns: 3 };
    const a = spiralLayout(config, canvas, makePrng(11));
    const b = spiralLayout(config, canvas, makePrng(11));
    expect(a).toEqual(b);
  });
});

describe("spiralIsTileable", () => {
  it("always returns false", () => {
    const configs: SpiralLayoutConfig[] = [
      { mode: "spiral", count: 10 },
      { mode: "spiral", count: 20, spiralType: "logarithmic" },
    ];
    for (const config of configs) {
      expect(spiralIsTileable(config)).toBe(false);
    }
  });
});
