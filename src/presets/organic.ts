import type { PatternPreset } from "../types.js";

export const organic: PatternPreset = {
  name: "organic",
  description: "Natural cellular — blobs arranged in circle-packing with soft greens",
  seed: 55,
  canvas: { width: 800, height: 600 },
  layout: { mode: "pack", count: 55, iterations: 80 },
  shapes: {
    pool: ["blob"],
    size: { min: 30, max: 60 },
    rotation: { min: 0, max: 360 },
    distort: { min: 0.1, max: 0.4 },
  },
  style: {
    palette: ["#4ECDC4", "#6BCEA7", "#3DB8A6", "#56C596", "#2AAB90", "#88D8B0", "#A8E6CF"],
    opacity: { min: 0.55, max: 0.85 },
  },
  background: "#0A1F1C",
};
