import type { PatternPreset } from "../types.js";

export const dots: PatternPreset = {
  name: "dots",
  description: "Minimal polka-dot — clean grid of circles with gentle size variation",
  seed: 42,
  canvas: { width: 800, height: 600 },
  layout: { mode: "grid", columns: 10, rows: 8 },
  shapes: {
    pool: ["circle"],
    size: { min: 22, max: 38 },
    rotation: { min: 0, max: 0 },
  },
  style: {
    palette: ["#FF6B6B", "#FFD93D", "#6BCB77", "#4D96FF", "#FF6BFF"],
    opacity: { min: 0.85, max: 1.0 },
  },
  background: "#FAFAFA",
};
