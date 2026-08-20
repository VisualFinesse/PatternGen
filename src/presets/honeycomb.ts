import type { PatternPreset } from "../types.js";

export const honeycomb: PatternPreset = {
  name: "honeycomb",
  description: "Geometric clean — hexagons in offset brick layout with golden palette",
  seed: 13,
  canvas: { width: 800, height: 600 },
  layout: { mode: "brick", columns: 11, rows: 8, offset: 0.5, padding: 1 },
  shapes: {
    pool: ["polygon"],
    size: { min: 28, max: 36 },
    rotation: { min: 0, max: 0 },
  },
  style: {
    palette: ["#F9A825", "#FBC02D", "#FDD835", "#F57F17", "#FF8F00", "#E65100"],
    opacity: { min: 0.8, max: 1.0 },
    stroke: { color: "#BF6900", width: 1 },
  },
  background: "#1A120B",
};
