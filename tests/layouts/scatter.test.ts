import { describe, it, expect, vi, afterEach } from "vitest";
import { scatterLayout, scatterIsTileable } from "../../src/layouts/scatter.js";
import { createPrng } from "../../src/prng.js";
import type { ScatterLayoutConfig } from "../../src/types.js";

const canvas = { width: 800, height: 600 };

function makePrng(seed = 42) {
  return createPrng(seed);
}

describe("scatterLayout", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("returns exactly count PlacedPosition entries when allowOverlap:true", () => {
    const config: ScatterLayoutConfig = { mode: "scatter", count: 50 };
    const positions = scatterLayout(config, canvas, makePrng());
    expect(positions.length).toBe(50);
  });

  it("all x within [0, canvas.width] and y within [0, canvas.height]", () => {
    const config: ScatterLayoutConfig = { mode: "scatter", count: 80 };
    const positions = scatterLayout(config, canvas, makePrng());
    for (const pos of positions) {
      expect(pos.x).toBeGreaterThanOrEqual(0);
      expect(pos.x).toBeLessThanOrEqual(canvas.width);
      expect(pos.y).toBeGreaterThanOrEqual(0);
      expect(pos.y).toBeLessThanOrEqual(canvas.height);
    }
  });

  it("cellIndex is monotonically increasing 0-based", () => {
    const config: ScatterLayoutConfig = { mode: "scatter", count: 20 };
    const positions = scatterLayout(config, canvas, makePrng());
    positions.forEach((pos, i) => expect(pos.cellIndex).toBe(i));
  });

  it("allowOverlap:false with feasible count places all shapes with no overlapping centers", () => {
    const config: ScatterLayoutConfig = {
      mode: "scatter",
      count: 10,
      padding: 40,
      allowOverlap: false,
    };
    const positions = scatterLayout(config, canvas, makePrng());
    expect(positions.length).toBe(10);
    for (let i = 0; i < positions.length; i++) {
      for (let j = i + 1; j < positions.length; j++) {
        const dx = positions[i].x - positions[j].x;
        const dy = positions[i].y - positions[j].y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        expect(dist).toBeGreaterThanOrEqual(40);
      }
    }
  });

  it("allowOverlap:false with impossible count fires console.warn and places fewer shapes", () => {
    const warnSpy = vi.spyOn(console, "warn").mockImplementation(() => {});
    const config: ScatterLayoutConfig = {
      mode: "scatter",
      count: 1000,
      padding: 20,
      allowOverlap: false,
    };
    const tinyCanvas = { width: 100, height: 100 };
    const positions = scatterLayout(config, tinyCanvas, makePrng());

    expect(positions.length).toBeLessThan(1000);
    expect(warnSpy).toHaveBeenCalledOnce();

    const warnMsg: string = warnSpy.mock.calls[0][0] as string;
    expect(warnMsg).toMatch(/scatter/i);
    expect(warnMsg).toMatch(/1000/);
    expect(warnMsg).toMatch(new RegExp(String(positions.length)));
  });

  it("same seed produces identical output (determinism)", () => {
    const config: ScatterLayoutConfig = { mode: "scatter", count: 30 };
    const a = scatterLayout(config, canvas, makePrng(99));
    const b = scatterLayout(config, canvas, makePrng(99));
    expect(a).toEqual(b);
  });

  it("different seeds produce different output", () => {
    const config: ScatterLayoutConfig = { mode: "scatter", count: 30 };
    const a = scatterLayout(config, canvas, makePrng(1));
    const b = scatterLayout(config, canvas, makePrng(2));
    expect(a).not.toEqual(b);
  });
});

describe("scatterIsTileable", () => {
  it("always returns false regardless of config", () => {
    const configs: ScatterLayoutConfig[] = [
      { mode: "scatter", count: 10 },
      { mode: "scatter", count: 10, allowOverlap: false },
      { mode: "scatter", count: 10, padding: 5 },
    ];
    for (const config of configs) {
      expect(scatterIsTileable(config)).toBe(false);
    }
  });
});
