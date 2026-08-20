/**
 * PRNG utilities for foster-patterns.
 *
 * We import createPrng and shapeId from foster-ts-shapes (Constitution VIII:
 * Layer Boundary Downward — never reimplement what lives upstream).
 * The seed-mixing helper uses different prime constants to guarantee its PRNG
 * stream is independent from foster-ts-shapes' internal streams.
 */
export { createPrng, shapeId } from "foster-ts-shapes";

/**
 * Derive a deterministic seed for per-shape PRNG operations in the pattern
 * pipeline. Uses prime constants distinct from foster-ts-shapes' internal
 * blobSeed/varSeed/maskSeed to guarantee independence.
 */
export function seedForShape(seed: number, index: number): number {
  return (Math.imul(seed | 0, 1000037) + Math.imul(index, 2246822507)) | 0;
}
