import { describe, it, expect } from "vitest";
import { brickLayout, brickIsTileable } from "../../src/layouts/brick.js";
import { createPrng } from "../../src/prng.js";
import type { BrickLayoutConfig } from "../../src/types.js";

const canvas = { width: 800, height: 600 };

function makePrng(seed = 42) {
  return createPrng(seed);
}

describe("brickLayout", () => {
  it("returns exactly columns × rows PlacedPosition entries", () => {
    const config: BrickLayoutConfig = { mode: "brick", columns: 8, rows: 6 };
    const positions = brickLayout(config, canvas, makePrng());
    expect(positions.length).toBe(48);
  });

  it("even rows (0-indexed 0,2,4…) have no offset; odd rows (1,3,5…) are offset", () => {
    const config: BrickLayoutConfig = { mode: "brick", columns: 4, rows: 4, offset: 0.5 };
    const positions = brickLayout(config, canvas, makePrng());
    const cellW = canvas.width / 4;

    // Row 0 (even): first shape x ≈ cellW/2
    // Row 1 (odd): first shape x ≈ cellW/2 + 0.5*cellW = cellW
    // Check that row 0 and row 1 first shapes differ by offset*cellW
    const row0First = positions[0];  // cellIndex 0
    const row1First = positions[4];  // cellIndex 4 (first of row 1)
    const expectedOffset = 0.5 * cellW;
    expect(row1First.x - row0First.x).toBeCloseTo(expectedOffset, 2);
  });

  it("offset:0 produces same x-positions as grid (no offset)", () => {
    const config: BrickLayoutConfig = { mode: "brick", columns: 4, rows: 2, offset: 0 };
    const positions = brickLayout(config, canvas, makePrng());
    const cellW = canvas.width / 4;
    // All shapes in both rows should have x = col * cellW + cellW/2
    for (let row = 0; row < 2; row++) {
      for (let col = 0; col < 4; col++) {
        const pos = positions[row * 4 + col];
        expect(pos.x).toBeCloseTo(col * cellW + cellW / 2, 2);
      }
    }
  });

  it("all positions within canvas bounds", () => {
    const config: BrickLayoutConfig = { mode: "brick", columns: 10, rows: 8, offset: 0.5 };
    const positions = brickLayout(config, canvas, makePrng());
    for (const pos of positions) {
      expect(pos.x).toBeGreaterThanOrEqual(0);
      expect(pos.x).toBeLessThanOrEqual(canvas.width);
      expect(pos.y).toBeGreaterThanOrEqual(0);
      expect(pos.y).toBeLessThanOrEqual(canvas.height);
    }
  });

  it("cellIndex is monotonically increasing 0-based", () => {
    const config: BrickLayoutConfig = { mode: "brick", columns: 5, rows: 3 };
    const positions = brickLayout(config, canvas, makePrng());
    positions.forEach((pos, i) => expect(pos.cellIndex).toBe(i));
  });

  it("with jitter, positions differ from base but stay in bounds", () => {
    const config: BrickLayoutConfig = { mode: "brick", columns: 6, rows: 4, jitter: 0.5 };
    const noJitter: BrickLayoutConfig = { mode: "brick", columns: 6, rows: 4, jitter: 0 };
    const jittered = brickLayout(config, canvas, makePrng(1));
    const straight = brickLayout(noJitter, canvas, makePrng(1));
    // They should differ because jitter is applied
    expect(jittered).not.toEqual(straight);
    // But all positions must remain in bounds
    for (const pos of jittered) {
      expect(pos.x).toBeGreaterThanOrEqual(0);
      expect(pos.x).toBeLessThanOrEqual(canvas.width);
      expect(pos.y).toBeGreaterThanOrEqual(0);
      expect(pos.y).toBeLessThanOrEqual(canvas.height);
    }
  });

  it("same seed produces identical output (determinism)", () => {
    const config: BrickLayoutConfig = { mode: "brick", columns: 6, rows: 4, jitter: 0.3 };
    const a = brickLayout(config, canvas, makePrng(11));
    const b = brickLayout(config, canvas, makePrng(11));
    expect(a).toEqual(b);
  });
});

describe("brickIsTileable", () => {
  it("returns true when jitter is 0 or undefined", () => {
    expect(brickIsTileable({ mode: "brick", columns: 8, rows: 6 })).toBe(true);
    expect(brickIsTileable({ mode: "brick", columns: 8, rows: 6, jitter: 0 })).toBe(true);
  });

  it("returns false when jitter > 0", () => {
    expect(brickIsTileable({ mode: "brick", columns: 8, rows: 6, jitter: 0.1 })).toBe(false);
    expect(brickIsTileable({ mode: "brick", columns: 8, rows: 6, jitter: 1 })).toBe(false);
  });
});
