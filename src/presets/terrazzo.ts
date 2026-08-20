import type { PatternPreset } from "../types.js";

export const terrazzo: PatternPreset = {
  name: "terrazzo",
  description: "Material textured — blobs, triangles and circles scattered with high jitter",
  seed: 777,
  canvas: { width: 800, height: 600 },
  layout: { mode: "scatter", count: 140, padding: 12, allowOverlap: true },
  shapes: {
    pool: ["blob", "triangle", "circle"],
    size: { min: 10, max: 40 },
    rotation: { min: 0, max: 360 },
    distort: { min: 0, max: 0.2 },
  },
  style: {
    palette: [
      "#C0392B", "#E74C3C", "#F39C12", "#2ECC71",
      "#27AE60", "#2980B9", "#8E44AD", "#FFFFFF",
    ],
    opacity: { min: 0.85, max: 1.0 },
  },
  background: "#EDEDED",
};
