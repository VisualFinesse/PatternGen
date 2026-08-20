import { describe, it, expect } from "vitest";
import { generatePattern } from "../src/generate.js";
import type { PatternConfig } from "../src/types.js";

const baseConfig: PatternConfig = {
  seed: 42,
  canvas: { width: 800, height: 600 },
  layout: { mode: "grid", columns: 8, rows: 6 },
  shapes: { pool: ["circle"], size: { min: 20, max: 40 } },
  style: { palette: ["#FF6B6B"] },
};

describe("determinism invariants", () => {
  it("same seed produces identical SVG on repeated calls", () => {
    const a = generatePattern(baseConfig);
    const b = generatePattern(baseConfig);
    expect(a.svg).toBe(b.svg);
  });

  it("svgId is stable across repeated calls", () => {
    const a = generatePattern(baseConfig);
    const b = generatePattern(baseConfig);
    expect(a.shapes.map((s) => s.svgId)).toEqual(b.shapes.map((s) => s.svgId));
  });

  it("different seeds produce different SVG", () => {
    const a = generatePattern({ ...baseConfig, seed: 42 });
    const b = generatePattern({ ...baseConfig, seed: 99 });
    expect(a.svg).not.toBe(b.svg);
  });

  it("shapes.length equals columns × rows", () => {
    const result = generatePattern(baseConfig);
    expect(result.shapes.length).toBe(8 * 6);
  });

  it("performance: 100-shape grid completes in ≤ 50ms", () => {
    const config: PatternConfig = {
      seed: 1,
      canvas: { width: 800, height: 800 },
      layout: { mode: "grid", columns: 10, rows: 10 },
      shapes: { pool: ["circle", "square"], size: { min: 15, max: 30 } },
      style: { palette: ["#aabbcc", "#ddeeff"] },
    };
    const start = performance.now();
    generatePattern(config);
    const elapsed = performance.now() - start;
    console.log(`100-shape grid: ${elapsed.toFixed(2)}ms`);
    expect(elapsed).toBeLessThan(50);
  });
});
