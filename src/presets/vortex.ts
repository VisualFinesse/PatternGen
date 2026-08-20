import type { PatternPreset } from "../types.js";

export const vortex: PatternPreset = {
  name: "vortex",
  description: "Hypnotic pulling — mixed shapes along a logarithmic spiral in deep space",
  seed: 2001,
  canvas: { width: 800, height: 600 },
  layout: {
    mode: "spiral",
    count: 60,
    spiralType: "logarithmic",
    turns: 4,
  },
  shapes: {
    pool: ["circle", "blob", "oval"],
    size: { min: 10, max: 36 },
    rotation: { min: 0, max: 360 },
    distort: { min: 0, max: 0.3 },
  },
  style: {
    palette: ["#6A0572", "#A020F0", "#7B2FBE", "#9B59B6", "#5E35B1", "#3949AB", "#4CC9F0"],
    opacity: { min: 0.5, max: 0.9 },
  },
  background: "#050010",
};
