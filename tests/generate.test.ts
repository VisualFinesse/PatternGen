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

describe("generatePattern — pipeline integration", () => {
  it("svg starts with <svg and ends with </svg>", () => {
    const result = generatePattern(baseConfig);
    expect(result.svg.trimStart()).toMatch(/^<svg/);
    expect(result.svg.trimEnd()).toMatch(/<\/svg>$/);
  });

  it("metadata.layoutMode is 'grid'", () => {
    const result = generatePattern(baseConfig);
    expect(result.metadata.layoutMode).toBe("grid");
  });

  it("metadata.tileable is true for jitter: 0", () => {
    const result = generatePattern({
      ...baseConfig,
      layout: { mode: "grid", columns: 8, rows: 6, jitter: 0 },
    });
    expect(result.metadata.tileable).toBe(true);
  });

  it("metadata.tileable is true when jitter is undefined", () => {
    const result = generatePattern(baseConfig);
    expect(result.metadata.tileable).toBe(true);
  });

  it("metadata.tileable is false when jitter > 0", () => {
    const result = generatePattern({
      ...baseConfig,
      layout: { mode: "grid", columns: 8, rows: 6, jitter: 0.1 },
    });
    expect(result.metadata.tileable).toBe(false);
  });

  it("metadata.shapeCount equals columns × rows", () => {
    const result = generatePattern(baseConfig);
    expect(result.metadata.shapeCount).toBe(8 * 6);
  });

  it("metadata.canvasWidth and canvasHeight match input", () => {
    const result = generatePattern(baseConfig);
    expect(result.metadata.canvasWidth).toBe(800);
    expect(result.metadata.canvasHeight).toBe(600);
  });

  it("result.config reflects input config", () => {
    const result = generatePattern(baseConfig);
    expect(result.config.seed).toBe(42);
    expect(result.config.canvas).toEqual({ width: 800, height: 600 });
  });

  it("throws a descriptive error for empty shapes.pool", () => {
    expect(() =>
      generatePattern({ ...baseConfig, shapes: { ...baseConfig.shapes, pool: [] } })
    ).toThrow(/pool/i);
  });

  it("throws a descriptive error for empty style.palette", () => {
    expect(() =>
      generatePattern({ ...baseConfig, style: { palette: [] } })
    ).toThrow(/palette/i);
  });

  it("throws for canvas.width <= 0", () => {
    expect(() =>
      generatePattern({ ...baseConfig, canvas: { width: 0, height: 600 } })
    ).toThrow(/canvas\.width/i);
  });

  it("throws for canvas.height <= 0", () => {
    expect(() =>
      generatePattern({ ...baseConfig, canvas: { width: 800, height: -1 } })
    ).toThrow(/canvas\.height/i);
  });

  it("throws for RangeSpec with max < min", () => {
    expect(() =>
      generatePattern({
        ...baseConfig,
        shapes: { ...baseConfig.shapes, size: { min: 50, max: 10 } },
      })
    ).toThrow(/max.*min|size/i);
  });

  it("PlacedShape has correct fields", () => {
    const result = generatePattern(baseConfig);
    const shape = result.shapes[0]!;
    expect(typeof shape.id).toBe("string");
    expect(typeof shape.svgId).toBe("string");
    expect(typeof shape.index).toBe("number");
    expect(typeof shape.type).toBe("string");
    expect(typeof shape.x).toBe("number");
    expect(typeof shape.y).toBe("number");
    expect(typeof shape.fill).toBe("string");
    expect(typeof shape.layer).toBe("number");
  });

  it("shapes have unique logical ids", () => {
    const result = generatePattern(baseConfig);
    const ids = result.shapes.map((s) => s.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("background is injected into SVG when provided", () => {
    const result = generatePattern({ ...baseConfig, background: "#1a1a2e" });
    expect(result.svg).toContain("#1a1a2e");
  });
});
