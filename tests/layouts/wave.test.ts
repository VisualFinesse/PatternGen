import { describe, it, expect } from "vitest";
import { waveLayout, waveIsTileable } from "../../src/layouts/wave.js";
import { createPrng } from "../../src/prng.js";
import type { WaveLayoutConfig } from "../../src/types.js";

const canvas = { width: 800, height: 600 };

function makePrng(seed = 42) {
  return createPrng(seed);
}

describe("waveLayout", () => {
  it("returns exactly count PlacedPosition entries for waveType 'sine'", () => {
    const config: WaveLayoutConfig = { mode: "wave", count: 20, waveType: "sine" };
    const positions = waveLayout(config, canvas, makePrng());
    expect(positions.length).toBe(20);
  });

  it("all y-positions within [0, canvas.height]", () => {
    const config: WaveLayoutConfig = {
      mode: "wave",
      count: 40,
      amplitude: canvas.height * 0.4,
    };
    const positions = waveLayout(config, canvas, makePrng());
    for (const pos of positions) {
      expect(pos.y).toBeGreaterThanOrEqual(0);
      expect(pos.y).toBeLessThanOrEqual(canvas.height);
    }
  });

  it("x-positions distributed across canvas width", () => {
    const config: WaveLayoutConfig = { mode: "wave", count: 10 };
    const positions = waveLayout(config, canvas, makePrng());
    const xs = positions.map((p) => p.x);
    expect(Math.min(...xs)).toBeGreaterThanOrEqual(0);
    expect(Math.max(...xs)).toBeLessThanOrEqual(canvas.width);
  });

  it("waveType 'cosine' produces different y-values than 'sine' for same seed", () => {
    const base: Omit<WaveLayoutConfig, "waveType"> = { mode: "wave", count: 12, frequency: 2 };
    const sine = waveLayout({ ...base, waveType: "sine" }, canvas, makePrng(7));
    const cosine = waveLayout({ ...base, waveType: "cosine" }, canvas, makePrng(7));
    const sineYs = sine.map((p) => p.y);
    const cosYs = cosine.map((p) => p.y);
    expect(sineYs).not.toEqual(cosYs);
  });

  it("waveType 'bezier' produces valid positions within bounds", () => {
    const config: WaveLayoutConfig = { mode: "wave", count: 16, waveType: "bezier" };
    const positions = waveLayout(config, canvas, makePrng());
    expect(positions.length).toBe(16);
    for (const pos of positions) {
      expect(pos.x).toBeGreaterThanOrEqual(0);
      expect(pos.x).toBeLessThanOrEqual(canvas.width);
      expect(pos.y).toBeGreaterThanOrEqual(0);
      expect(pos.y).toBeLessThanOrEqual(canvas.height);
    }
  });

  it("cellIndex is monotonically increasing 0-based", () => {
    const config: WaveLayoutConfig = { mode: "wave", count: 15 };
    const positions = waveLayout(config, canvas, makePrng());
    positions.forEach((pos, i) => expect(pos.cellIndex).toBe(i));
  });

  it("lanes:3 produces shapes with y-values clustering around 3 distinct baselines", () => {
    const config: WaveLayoutConfig = { mode: "wave", count: 30, lanes: 3, amplitude: 20 };
    const positions = waveLayout(config, canvas, makePrng());
    expect(positions.length).toBe(30);

    // With 3 lanes and small amplitude, y-values should cluster near 3 baselines:
    // canvas.height * 0.5/3, canvas.height * 1.5/3, canvas.height * 2.5/3
    const expectedBaselines = [
      canvas.height * (0.5 / 3),
      canvas.height * (1.5 / 3),
      canvas.height * (2.5 / 3),
    ];
    const ys = positions.map((p) => p.y);
    // Check that at least one shape is near each baseline (within amplitude+tolerance)
    const tolerance = 30;
    for (const baseline of expectedBaselines) {
      const nearBaseline = ys.some((y) => Math.abs(y - baseline) <= tolerance);
      expect(nearBaseline).toBe(true);
    }
  });

  it("lanes:1 output matches omitting lanes", () => {
    const seed = 55;
    const base = { mode: "wave" as const, count: 12 };
    const withLane1 = waveLayout({ ...base, lanes: 1 }, canvas, createPrng(seed));
    const withoutLanes = waveLayout({ ...base }, canvas, createPrng(seed));
    expect(withLane1).toEqual(withoutLanes);
  });

  it("same seed produces identical output (determinism)", () => {
    const config: WaveLayoutConfig = { mode: "wave", count: 20, waveType: "sine", lanes: 2 };
    const a = waveLayout(config, canvas, makePrng(13));
    const b = waveLayout(config, canvas, makePrng(13));
    expect(a).toEqual(b);
  });
});

describe("waveIsTileable", () => {
  it("always returns false regardless of config", () => {
    const configs: WaveLayoutConfig[] = [
      { mode: "wave", count: 10 },
      { mode: "wave", count: 10, waveType: "bezier" },
      { mode: "wave", count: 10, lanes: 3 },
    ];
    for (const config of configs) {
      expect(waveIsTileable(config)).toBe(false);
    }
  });
});
