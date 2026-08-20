import type { PatternPreset } from "../types.js";

export const waves: PatternPreset = {
  name: "waves",
  description: "Flowing organic — circles and ovals riding sine waves over deep teal",
  seed: 314,
  canvas: { width: 800, height: 600 },
  layout: {
    mode: "wave",
    count: 60,
    waveType: "sine",
    lanes: 3,
    amplitude: 50,
    frequency: 2,
  },
  shapes: {
    pool: ["circle", "oval"],
    size: { min: 14, max: 28 },
    rotation: { min: 0, max: 360 },
  },
  style: {
    palette: ["#4ECDC4", "#45B7D1", "#26C6DA", "#00BCD4", "#80DEEA", "#B2EBF2"],
    opacity: { min: 0.6, max: 1.0 },
  },
  background: "#012A36",
};
