import type { LayoutConfig, CanvasConfig, PlacedPosition } from "../types.js";

// ---------------------------------------------------------------------------
// Layout function type
// ---------------------------------------------------------------------------

/**
 * A layout function takes config, canvas, and a PRNG draw function, and
 * returns an array of placed positions (spatial only — no shape/style info).
 * Constitution VII: Geometry First.
 */
export type LayoutFn<T extends LayoutConfig = LayoutConfig> = (
  config: T,
  canvas: CanvasConfig,
  prng: () => number
) => PlacedPosition[];

/**
 * A tileability function returns true only when the layout provably produces
 * seamless tile edges for the given config. Constitution XI: Tileability Honesty.
 */
export type TileabilityFn<T extends LayoutConfig = LayoutConfig> = (
  config: T
) => boolean;

// ---------------------------------------------------------------------------
// Registries
// ---------------------------------------------------------------------------

const layoutRegistry: Partial<Record<LayoutConfig["mode"], LayoutFn>> = {};
const tileabilityRegistry: Partial<Record<LayoutConfig["mode"], TileabilityFn>> = {};

/** Register a layout mode. Called by each layout module. */
export function registerLayout(
  mode: LayoutConfig["mode"],
  layout: LayoutFn,
  isTileable: TileabilityFn
): void {
  layoutRegistry[mode] = layout;
  tileabilityRegistry[mode] = isTileable;
}

/**
 * Look up the layout function for a mode. Throws a descriptive error for
 * unknown modes so consumers get a clear message.
 */
export function getLayout(mode: string): LayoutFn {
  const fn = layoutRegistry[mode as LayoutConfig["mode"]];
  if (!fn) {
    const known = Object.keys(layoutRegistry).join(", ") || "(none registered yet)";
    throw new Error(
      `foster-patterns: unknown layout mode "${mode}". Known modes: ${known}`
    );
  }
  return fn;
}

/**
 * Determine tileability for a layout mode + config combination.
 * Returns false for unregistered modes (safe default).
 */
export function getTileability(mode: string, config: LayoutConfig): boolean {
  const fn = tileabilityRegistry[mode as LayoutConfig["mode"]];
  return fn ? fn(config) : false;
}
