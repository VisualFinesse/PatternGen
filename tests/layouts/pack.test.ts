import { describe, it, expect } from "vitest";
import { packLayout, packIsTileable } from "../../src/layouts/pack.js";
import { createPrng } from "../../src/prng.js";
import type { PackLayoutConfig } from "../../src/types.js";

const canvas = { width: 800, height: 600 };

function makePrng(seed = 42) {
  return createPrng(seed);
}

describe("packLayout", () => {
  it("placed shapes ≤ count", () => {
    const config: PackLayoutConfig = { mode: "pack", count: 30 };
    const positions = packLayout(config, canvas, makePrng());
    expect(positions.length).toBeLessThanOrEqual(30);
    expect(positions.length).toBeGreaterThan(0);
  });

  it("all positions within canvas bounds", () => {
    const config: PackLayoutConfig = { mode: "pack", count: 40 };
    const positions = packLayout(config, canvas, makePrng());
    for (const pos of positions) {
      expect(pos.x).toBeGreaterThanOrEqual(0);
      expect(pos.x).toBeLessThanOrEqual(canvas.width);
      expect(pos.y).toBeGreaterThanOrEqual(0);
      expect(pos.y).toBeLessThanOrEqual(canvas.height);
    }
  });

  it("no two centers closer than auto minDist", () => {
    const count = 20;
    const config: PackLayoutConfig = { mode: "pack", count };
    const positions = packLayout(config, canvas, makePrng());
    const minDist = Math.sqrt((canvas.width * canvas.height) / count) * 0.5;

    for (let i = 0; i < positions.length; i++) {
      for (let j = i + 1; j < positions.length; j++) {
        const dx = positions[i].x - positions[j].x;
        const dy = positions[i].y - positions[j].y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        expect(dist).toBeGreaterThanOrEqual(minDist - 0.01); // float tolerance
      }
    }
  });

  it("count:0 returns 0 shapes", () => {
    const config: PackLayoutConfig = { mode: "pack", count: 0 };
    const positions = packLayout(config, canvas, makePrng());
    expect(positions.length).toBe(0);
  });

  it("cellIndex is monotonically increasing 0-based", () => {
    const config: PackLayoutConfig = { mode: "pack", count: 15 };
    const positions = packLayout(config, canvas, makePrng());
    positions.forEach((pos, i) => expect(pos.cellIndex).toBe(i));
  });

  it("shapes are distributed across the canvas (not all in one quadrant)", () => {
    const config: PackLayoutConfig = { mode: "pack", count: 30 };
    const positions = packLayout(config, canvas, makePrng());
    // At least one shape in each quadrant of the canvas
    const midX = canvas.width / 2;
    const midY = canvas.height / 2;
    const q1 = positions.some((p) => p.x < midX && p.y < midY);
    const q2 = positions.some((p) => p.x >= midX && p.y < midY);
    const q3 = positions.some((p) => p.x < midX && p.y >= midY);
    const q4 = positions.some((p) => p.x >= midX && p.y >= midY);
    expect(q1 || q2 || q3 || q4).toBe(true); // At minimum at least one quadrant
    // At least 2 quadrants should be populated (pack should spread shapes)
    const populated = [q1, q2, q3, q4].filter(Boolean).length;
    expect(populated).toBeGreaterThanOrEqual(2);
  });

  it("same seed produces identical output (determinism)", () => {
    const config: PackLayoutConfig = { mode: "pack", count: 20 };
    const a = packLayout(config, canvas, makePrng(7));
    const b = packLayout(config, canvas, makePrng(7));
    expect(a).toEqual(b);
  });

  it("different seeds produce different placements", () => {
    const config: PackLayoutConfig = { mode: "pack", count: 20 };
    const a = packLayout(config, canvas, makePrng(1));
    const b = packLayout(config, canvas, makePrng(2));
    expect(a).not.toEqual(b);
  });
});

describe("packIsTileable", () => {
  it("always returns false", () => {
    const configs: PackLayoutConfig[] = [
      { mode: "pack", count: 10 },
      { mode: "pack", count: 50, iterations: 100 },
    ];
    for (const config of configs) {
      expect(packIsTileable(config)).toBe(false);
    }
  });
});
