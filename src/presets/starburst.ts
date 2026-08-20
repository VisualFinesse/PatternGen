import type { PatternPreset } from "../types.js";

export const starburst: PatternPreset = {
  name: "starburst",
  description: "Explosive radiant — triangles and polygons in concentric rings with fiery palette",
  seed: 888,
  canvas: { width: 800, height: 600 },
  layout: {
    mode: "radial",
    rings: 5,
    shapesPerRing: [6, 10, 16, 22, 30],
  },
  shapes: {
    pool: ["triangle", "polygon"],
    size: { min: 12, max: 26 },
    rotation: { min: 0, max: 360 },
  },
  style: {
    palette: ["#FF4500", "#FF6347", "#FF7F50", "#FFA500", "#FFD700"],
    opacity: { min: 0.7, max: 1.0 },
  },
  background: "#0D0600",
};
