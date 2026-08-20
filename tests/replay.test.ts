import { describe, it, expect } from "vitest";
import { generatePattern } from "../src/generate.js";
import { GENERATOR_VERSION } from "../src/version.js";
import type { PatternConfig, PatternReplayBundle } from "../src/types.js";

const config: PatternConfig = {
  seed: 7,
  canvas: { width: 400, height: 300 },
  layout: { mode: "grid", columns: 5, rows: 4 },
  shapes: { pool: ["square", "circle"], size: { min: 15, max: 35 }, rotation: { min: 0, max: 90 } },
  style: { palette: ["#aabbcc", "#ddeeff", "#112233"] },
};

describe("PatternReplayBundle contract", () => {
  it("generatePattern called twice with same config produces identical SVG", () => {
    const a = generatePattern(config);
    const b = generatePattern(config);
    expect(a.svg).toBe(b.svg);
  });

  it("generatorVersion in metadata matches GENERATOR_VERSION constant", () => {
    const result = generatePattern(config);
    expect(result.metadata.generatorVersion).toBe(GENERATOR_VERSION);
  });

  it("replay bundle round-trip: same config → same output", () => {
    const first = generatePattern(config);
    const bundle: PatternReplayBundle = {
      generatorVersion: first.metadata.generatorVersion,
      seed: config.seed,
      config,
    };
    const replayed = generatePattern(bundle.config);
    expect(replayed.svg).toBe(first.svg);
  });

  it("changing seed produces different output", () => {
    const a = generatePattern({ ...config, seed: 7 });
    const b = generatePattern({ ...config, seed: 8 });
    expect(a.svg).not.toBe(b.svg);
  });

  it("changing layout produces different output", () => {
    const a = generatePattern(config);
    const b = generatePattern({
      ...config,
      layout: { mode: "grid", columns: 6, rows: 4 },
    });
    expect(a.svg).not.toBe(b.svg);
  });

  it("changing palette produces different output", () => {
    const a = generatePattern(config);
    const b = generatePattern({
      ...config,
      style: { palette: ["#ff0000"] },
    });
    expect(a.svg).not.toBe(b.svg);
  });
});
