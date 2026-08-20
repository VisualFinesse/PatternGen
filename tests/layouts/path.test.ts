import { describe, it, expect } from "vitest";
import { pathLayout, pathIsTileable } from "../../src/layouts/path.js";
import { createPrng } from "../../src/prng.js";
import type { PathLayoutConfig } from "../../src/types.js";

const canvas = { width: 800, height: 600 };

function makePrng(seed = 42) {
  return createPrng(seed);
}

describe("pathLayout", () => {
  it("straight horizontal line produces count positions all with y≈300", () => {
    const config: PathLayoutConfig = {
      mode: "path",
      path: "M 0 300 L 800 300",
      count: 10,
    };
    const positions = pathLayout(config, canvas, makePrng());
    expect(positions.length).toBe(10);
    for (const pos of positions) {
      expect(pos.y).toBeCloseTo(300, 0);
    }
  });

  it("straight horizontal line x-positions span canvas width", () => {
    const config: PathLayoutConfig = {
      mode: "path",
      path: "M 0 300 L 800 300",
      count: 5,
    };
    const positions = pathLayout(config, canvas, makePrng());
    const xs = positions.map((p) => p.x);
    expect(Math.min(...xs)).toBeCloseTo(0, 0);
    expect(Math.max(...xs)).toBeCloseTo(800, 0);
  });

  it("diagonal line positions follow expected slope", () => {
    const config: PathLayoutConfig = {
      mode: "path",
      path: "M 0 0 L 800 600",
      count: 5,
    };
    const positions = pathLayout(config, canvas, makePrng());
    expect(positions.length).toBe(5);
    // Slope should be y/x ≈ 600/800 = 0.75 for all points
    for (const pos of positions) {
      if (pos.x > 0) {
        expect(pos.y / pos.x).toBeCloseTo(0.75, 1);
      }
    }
  });

  it("cubic bezier path returns count valid positions within canvas bounds", () => {
    const config: PathLayoutConfig = {
      mode: "path",
      path: "M 0 300 C 200 100 600 500 800 300",
      count: 12,
    };
    const positions = pathLayout(config, canvas, makePrng());
    expect(positions.length).toBe(12);
    for (const pos of positions) {
      expect(pos.x).toBeGreaterThanOrEqual(0);
      expect(pos.x).toBeLessThanOrEqual(canvas.width);
      expect(pos.y).toBeGreaterThanOrEqual(0);
      expect(pos.y).toBeLessThanOrEqual(canvas.height);
    }
  });

  it("count:0 returns 0 shapes", () => {
    const config: PathLayoutConfig = {
      mode: "path",
      path: "M 0 300 L 800 300",
      count: 0,
    };
    const positions = pathLayout(config, canvas, makePrng());
    expect(positions.length).toBe(0);
  });

  it("cellIndex is monotonically increasing 0-based", () => {
    const config: PathLayoutConfig = {
      mode: "path",
      path: "M 0 300 L 800 300",
      count: 8,
    };
    const positions = pathLayout(config, canvas, makePrng());
    positions.forEach((pos, i) => expect(pos.cellIndex).toBe(i));
  });

  it("align:true sets pathAngle on returned positions", () => {
    // Diagonal path has non-zero tangent angle
    const config: PathLayoutConfig = {
      mode: "path",
      path: "M 0 0 L 800 600",
      count: 5,
      align: true,
    };
    const positions = pathLayout(config, canvas, makePrng());
    expect(positions.length).toBeGreaterThan(0);
    // At least some positions should have pathAngle defined and non-zero
    const hasAngles = positions.some((p) => p.pathAngle !== undefined);
    expect(hasAngles).toBe(true);
    // For a diagonal going right+down, angle should be positive (roughly 36.87°)
    const angles = positions.filter((p) => p.pathAngle !== undefined).map((p) => p.pathAngle!);
    // All angles should be the same for a straight line
    expect(angles[0]).toBeCloseTo(angles[angles.length - 1], 0);
  });

  it("align:false (default) leaves pathAngle undefined", () => {
    const config: PathLayoutConfig = {
      mode: "path",
      path: "M 0 0 L 800 600",
      count: 5,
      align: false,
    };
    const positions = pathLayout(config, canvas, makePrng());
    for (const pos of positions) {
      expect(pos.pathAngle).toBeUndefined();
    }
  });

  it("quadratic bezier path returns valid positions", () => {
    const config: PathLayoutConfig = {
      mode: "path",
      path: "M 0 300 Q 400 50 800 300",
      count: 8,
    };
    const positions = pathLayout(config, canvas, makePrng());
    expect(positions.length).toBe(8);
    for (const pos of positions) {
      expect(pos.x).toBeGreaterThanOrEqual(0);
      expect(pos.x).toBeLessThanOrEqual(canvas.width);
      expect(pos.y).toBeGreaterThanOrEqual(0);
      expect(pos.y).toBeLessThanOrEqual(canvas.height);
    }
  });

  it("same seed produces identical output (determinism)", () => {
    const config: PathLayoutConfig = {
      mode: "path",
      path: "M 0 300 C 200 100 600 500 800 300",
      count: 10,
    };
    const a = pathLayout(config, canvas, makePrng(99));
    const b = pathLayout(config, canvas, makePrng(99));
    expect(a).toEqual(b);
  });
});

describe("pathIsTileable", () => {
  it("always returns false", () => {
    const config: PathLayoutConfig = {
      mode: "path",
      path: "M 0 0 L 800 600",
      count: 10,
    };
    expect(pathIsTileable(config)).toBe(false);
  });
});
