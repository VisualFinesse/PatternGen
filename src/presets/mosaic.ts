import type { PatternPreset } from "../types.js";

export const mosaic: PatternPreset = {
  name: "mosaic",
  description: "Broken tile artsy — squares and rectangles in high-jitter grid with earthy palette",
  seed: 7,
  canvas: { width: 800, height: 600 },
  layout: { mode: "grid", columns: 9, rows: 7, jitter: 0.6, padding: 4 },
  shapes: {
    pool: ["square", "rectangle"],
    size: { min: 28, max: 55 },
    rotation: { min: -20, max: 20 },
  },
  style: {
    palette: ["#C9784B", "#E8B89A", "#8B6347", "#F2D5B8", "#A0522D", "#D2956C"],
    opacity: { min: 0.7, max: 1.0 },
    stroke: { color: "#5C3317", width: 1.5 },
  },
  background: "#F5EDD8",
};
