import { confetti } from "./confetti.js";
import { honeycomb } from "./honeycomb.js";
import { waves } from "./waves.js";
import { dots } from "./dots.js";
import { starburst } from "./starburst.js";
import { organic } from "./organic.js";
import { mosaic } from "./mosaic.js";
import { terrazzo } from "./terrazzo.js";
import { vortex } from "./vortex.js";
import { memphis } from "./memphis.js";

import type { PatternPreset } from "../types.js";

/**
 * All shipped presets, keyed by name.
 * Each preset IS a PatternConfig with an added `name` and `description`.
 * Tree-shakeable: import individual presets from their files.
 */
export const presets: Record<string, PatternPreset> = {
  confetti,
  honeycomb,
  waves,
  dots,
  starburst,
  organic,
  mosaic,
  terrazzo,
  vortex,
  memphis,
};

export { confetti } from "./confetti.js";
export { honeycomb } from "./honeycomb.js";
export { waves } from "./waves.js";
export { dots } from "./dots.js";
export { starburst } from "./starburst.js";
export { organic } from "./organic.js";
export { mosaic } from "./mosaic.js";
export { terrazzo } from "./terrazzo.js";
export { vortex } from "./vortex.js";
export { memphis } from "./memphis.js";
