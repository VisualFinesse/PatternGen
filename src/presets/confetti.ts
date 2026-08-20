import type { PatternPreset } from "../types.js";

export const confetti: PatternPreset = {
  name: "confetti",
  description: "Party celebration — mixed shapes scattered with high jitter over a white canvas",
  seed: 42,
  canvas: { width: 800, height: 600 },
  layout: { mode: "scatter", count: 160, padding: 10, allowOverlap: true },
  shapes: {
    pool: ["square", "triangle", "circle"],
    size: { min: 8, max: 28 },
    rotation: { min: 0, max: 360 },
  },
  style: {
    palette: [
      "#FF4757", "#FFA502", "#2ED573", "#1E90FF",
      "#FF6B81", "#ECCC68", "#7BED9F", "#70A1FF",
    ],
    opacity: { min: 0.7, max: 1.0 },
  },
  background: "#FFFFFF",
};
