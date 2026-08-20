import type { RangeSpec } from "./types.js";

/**
 * Resolve a RangeSpec to a single concrete value.
 * Always consumes exactly one PRNG draw, even when min === max.
 * This ensures the PRNG stream position is stable regardless of range width.
 */
export function resolveRange(spec: RangeSpec, prng: () => number): number {
  return spec.min + prng() * (spec.max - spec.min);
}

/**
 * Resolve an optional RangeSpec. Returns the fallback WITHOUT consuming a
 * PRNG draw when the spec is undefined. When the spec is present, delegates
 * to resolveRange (one draw consumed).
 */
export function resolveOptionalRange(
  spec: RangeSpec | undefined,
  fallback: number,
  prng: () => number
): number {
  return spec !== undefined ? resolveRange(spec, prng) : fallback;
}

/**
 * Pick a random item from a non-empty pool via PRNG.
 * Always consumes exactly one draw.
 */
export function resolveFromPool<T>(pool: readonly T[], prng: () => number): T {
  return pool[Math.floor(prng() * pool.length)]!;
}
