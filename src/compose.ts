import { generate, shapeId } from "foster-ts-shapes";
import type { Shape, GeneratorInput } from "foster-ts-shapes";
import type { ResolvedShapeEntry, PlacedShape, CanvasConfig } from "./types.js";

/**
 * Convert a ResolvedShapeEntry to the foster-ts-shapes Shape discriminated union.
 * For multi-dimension shapes (rectangle, oval, trapezoid), `size` is used as
 * the primary dimension with sensible derived values.
 *
 * Constitution VIII: all shape rendering goes through foster-ts-shapes.
 * We never reimplement shape geometry here.
 */
function toFosterShape(entry: ResolvedShapeEntry): Shape {
  const base = {
    x: entry.x,
    y: entry.y,
    rotation: entry.rotation,
    fill: entry.fill,
    opacity: entry.opacity,
    stroke: entry.stroke,
    strokeWidth: entry.strokeWidth,
    distort: entry.distort > 0 ? entry.distort : undefined,
    bezier: entry.bezier > 0 ? entry.bezier : undefined,
    bezierDirection: entry.bezierDirection,
    layer: entry.layer,
    extraAttrs: {
      "data-type": entry.type,
      "data-index": String(entry.index),
      "data-layer": String(entry.layer),
    },
  };

  switch (entry.type) {
    case "square":
      return { ...base, type: "square", size: entry.size };
    case "circle":
      return { ...base, type: "circle", size: entry.size };
    case "triangle":
      return { ...base, type: "triangle", size: entry.size };
    case "octagon":
      return { ...base, type: "octagon", size: entry.size };
    case "blob":
      return { ...base, type: "blob", size: entry.size };
    case "polygon":
      return { ...base, type: "polygon", sides: 6, size: entry.size };
    case "rectangle":
      return { ...base, type: "rectangle", width: entry.size, height: entry.size };
    case "oval":
      return { ...base, type: "oval", width: entry.size, height: Math.round(entry.size * 0.6) };
    case "trapezoid":
      return {
        ...base,
        type: "trapezoid",
        topWidth: Math.round(entry.size * 0.65),
        bottomWidth: entry.size,
        height: entry.size,
      };
  }
}

/**
 * Compose the final SVG and PlacedShape[] from resolved shape entries.
 *
 * - Builds a GeneratorInput for foster-ts-shapes with extraAttrs per shape
 * - Injects data-* attributes (data-type, data-index, data-layer)
 * - Optionally prepends a background rect
 * - Maps each entry to a PlacedShape using the svgId that foster-ts-shapes assigns
 *
 * Constitution X: every shape carries metadata for an external animator.
 */
export function composeSvg(
  resolvedEntries: ResolvedShapeEntry[],
  canvas: CanvasConfig,
  seed: number,
  background?: string
): { svg: string; placedShapes: PlacedShape[] } {
  const shapes: Shape[] = resolvedEntries.map(toFosterShape);

  const input: GeneratorInput = {
    seed,
    canvas,
    shapes,
  };

  const output = generate(input);
  let svg = output.svg;

  // Inject background rect immediately after the opening <svg...> tag
  if (background) {
    const closingBracket = svg.indexOf(">") + 1;
    const bgRect = `\n  <rect width="100%" height="100%" fill="${background}"/>`;
    svg = svg.slice(0, closingBracket) + bgRect + svg.slice(closingBracket);
  }

  // Build PlacedShape[] — svgId is the ID foster-ts-shapes assigns to each element
  const placedShapes: PlacedShape[] = resolvedEntries.map((entry) => ({
    id: `shape-${entry.index}`,
    svgId: shapeId(seed, entry.type, entry.index),
    index: entry.index,
    type: entry.type,
    x: entry.x,
    y: entry.y,
    size: entry.size,
    rotation: entry.rotation,
    fill: entry.fill,
    opacity: entry.opacity,
    stroke: entry.stroke,
    strokeWidth: entry.strokeWidth,
    distort: entry.distort,
    bezier: entry.bezier,
    layer: entry.layer,
  }));

  return { svg, placedShapes };
}
