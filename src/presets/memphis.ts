import type { PatternPreset } from "../types.js";

export const memphis: PatternPreset = {
  name: "memphis",
  description: "80s playful — all shapes with high distort and bezier, bold neon palette",
  seed: 1984,
  canvas: { width: 800, height: 600 },
  layout: { mode: "scatter", count: 130, padding: 8, allowOverlap: true },
  shapes: {
    pool: ["square", "circle", "triangle", "octagon", "blob"],
    size: { min: 14, max: 38 },
    rotation: { min: 0, max: 360 },
    distort: { min: 0.0, max: 0.3 },
    bezier: { min: 0.0, max: 0.25 },
  },
  style: {
    palette: ["#FF0080", "#00CFFF", "#FFEA00", "#FF6600", "#00FF88", "#FF3366"],
    opacity: { min: 0.8, max: 1.0 },
    stroke: { color: "#000000", width: 2 },
  },
  background: "#FFFFCC",
};
