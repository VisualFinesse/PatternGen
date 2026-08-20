import { describe, it, expect } from "vitest";
import { radialLayout, radialIsTileable } from "../../src/layouts/radial.js";
import { createPrng } from "../../src/prng.js";
import type { RadialLayoutConfig } from "../../src/types.js";

const canvas = { width: 800, height: 600 };

function makePrng(seed = 42) {
  return createPrng(seed);
}

describe("radialLayout", () => {
  it("rings:3, shapesPerRing:8 → exactly 24 PlacedPosition entries", () => {
    const config: RadialLayoutConfig = { mode: "radial", rings: 3, shapesPerRing: 8 };
    const positions = radialLayout(config, canvas, makePrng());
    expect(positions.length).toBe(24);
  });

  it("shapesPerRing as array [6,12] for rings:2 → 18 entries total", () => {
    const config: RadialLayoutConfig = { mode: "radial", rings: 2, shapesPerRing: [6, 12] };
    const positions = radialLayout(config, canvas, makePrng());
    expect(positions.length).toBe(18);
  });

  it("shapesPerRing array shorter than rings repeats last value", () => {
    // [6] for rings:3 → 6+6+6 = 18
    const config: RadialLayoutConfig = { mode: "radial", rings: 3, shapesPerRing: [6] };
    const positions = radialLayout(config, canvas, makePrng());
    expect(positions.length).toBe(18);
  });

  it("auto radiusStep = Math.min(width, height) / 2 / rings when not specified", () => {
    const config: RadialLayoutConfig = { mode: "radial", rings: 3, shapesPerRing: 1 };
    const positions = radialLayout(config, canvas, makePrng());
    const expectedStep = Math.min(canvas.width, canvas.height) / 2 / 3; // 600/2/3 = 100
    const cx = canvas.width / 2;
    const cy = canvas.height / 2;

    // Ring 0 shapes should be at radius ~100 from center
    const r0 = Math.sqrt((positions[0].x - cx) ** 2 + (positions[0].y - cy) ** 2);
    expect(r0).toBeCloseTo(expectedStep * 1, 0);
    // Ring 1 shapes should be at radius ~200 from center
    const r1 = Math.sqrt((positions[1].x - cx) ** 2 + (positions[1].y - cy) ** 2);
    expect(r1).toBeCloseTo(expectedStep * 2, 0);
    // Ring 2 shapes should be at radius ~300 from center
    const r2 = Math.sqrt((positions[2].x - cx) ** 2 + (positions[2].y - cy) ** 2);
    expect(r2).toBeCloseTo(expectedStep * 3, 0);
  });

  it("shapes in each ring at expected radius from center (within tolerance)", () => {
    const config: RadialLayoutConfig = {
      mode: "radial",
      rings: 2,
      shapesPerRing: 4,
      radiusStep: 100,
    };
    const positions = radialLayout(config, canvas, makePrng());
    const cx = canvas.width / 2;
    const cy = canvas.height / 2;

    // First 4 shapes = ring 0, radius should be ~100
    for (const pos of positions.slice(0, 4)) {
      const r = Math.sqrt((pos.x - cx) ** 2 + (pos.y - cy) ** 2);
      expect(r).toBeCloseTo(100, 0);
    }
    // Next 4 shapes = ring 1, radius should be ~200
    for (const pos of positions.slice(4, 8)) {
      const r = Math.sqrt((pos.x - cx) ** 2 + (pos.y - cy) ** 2);
      expect(r).toBeCloseTo(200, 0);
    }
  });

  it("angular spacing within each ring is uniform", () => {
    const config: RadialLayoutConfig = {
      mode: "radial",
      rings: 1,
      shapesPerRing: 4,
      radiusStep: 100,
    };
    const positions = radialLayout(config, canvas, makePrng());
    const cx = canvas.width / 2;
    const cy = canvas.height / 2;

    // 4 shapes at 90° intervals → angular gap between consecutive shapes = π/2
    const angles = positions.map((p) => Math.atan2(p.y - cy, p.x - cx));
    const diffs = angles.slice(1).map((a, i) => {
      // Use the shorter arc between two angles (handles atan2 wraparound)
      const raw = Math.abs(a - angles[i]);
      return Math.min(raw, 2 * Math.PI - raw);
    });
    for (const diff of diffs) {
      expect(diff).toBeCloseTo(Math.PI / 2, 5);
    }
  });

  it("cellIndex is monotonically increasing 0-based", () => {
    const config: RadialLayoutConfig = { mode: "radial", rings: 2, shapesPerRing: 6 };
    const positions = radialLayout(config, canvas, makePrng());
    positions.forEach((pos, i) => expect(pos.cellIndex).toBe(i));
  });

  it("all positions within canvas bounds", () => {
    const config: RadialLayoutConfig = { mode: "radial", rings: 3, shapesPerRing: 12 };
    const positions = radialLayout(config, canvas, makePrng());
    for (const pos of positions) {
      expect(pos.x).toBeGreaterThanOrEqual(0);
      expect(pos.x).toBeLessThanOrEqual(canvas.width);
      expect(pos.y).toBeGreaterThanOrEqual(0);
      expect(pos.y).toBeLessThanOrEqual(canvas.height);
    }
  });

  it("same seed produces identical output (determinism)", () => {
    const config: RadialLayoutConfig = { mode: "radial", rings: 3, shapesPerRing: 8 };
    const a = radialLayout(config, canvas, makePrng(7));
    const b = radialLayout(config, canvas, makePrng(7));
    expect(a).toEqual(b);
  });
});

describe("radialIsTileable", () => {
  it("always returns false", () => {
    const configs: RadialLayoutConfig[] = [
      { mode: "radial", rings: 1 },
      { mode: "radial", rings: 3, shapesPerRing: 8 },
    ];
    for (const config of configs) {
      expect(radialIsTileable(config)).toBe(false);
    }
  });
});
