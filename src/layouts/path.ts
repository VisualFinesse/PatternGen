import { registerLayout } from "./index.js";
import type { PathLayoutConfig, PlacedPosition, CanvasConfig } from "../types.js";
import type { LayoutFn, TileabilityFn } from "./index.js";

// ---------------------------------------------------------------------------
// Minimal SVG path parser & sampler
// Supports: M/m, L/l, H/h, V/v, C/c, Q/q, Z/z
// ---------------------------------------------------------------------------

interface Point {
  x: number;
  y: number;
}

interface PathSegment {
  /** Total arc length of this segment (approximated). */
  length: number;
  /** Sample a point at parameter t ∈ [0, 1] along the segment. */
  pointAt(t: number): Point;
  /** Tangent angle at t in degrees (used for align). */
  angleAt(t: number): number;
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function lerpPt(a: Point, b: Point, t: number): Point {
  return { x: lerp(a.x, b.x, t), y: lerp(a.y, b.y, t) };
}

/** Approximate arc length of a curve via linear subdivision. */
function approxLength(sample: (t: number) => Point, steps = 20): number {
  let len = 0;
  let prev = sample(0);
  for (let i = 1; i <= steps; i++) {
    const cur = sample(i / steps);
    const dx = cur.x - prev.x;
    const dy = cur.y - prev.y;
    len += Math.sqrt(dx * dx + dy * dy);
    prev = cur;
  }
  return len;
}

function lineSegment(from: Point, to: Point): PathSegment {
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const length = Math.sqrt(dx * dx + dy * dy);
  return {
    length,
    pointAt(t) {
      return lerpPt(from, to, t);
    },
    angleAt(_t) {
      return Math.atan2(dy, dx) * (180 / Math.PI);
    },
  };
}

function cubicBezierSegment(p0: Point, p1: Point, p2: Point, p3: Point): PathSegment {
  const sample = (t: number): Point => {
    const mt = 1 - t;
    return {
      x: mt * mt * mt * p0.x + 3 * mt * mt * t * p1.x + 3 * mt * t * t * p2.x + t * t * t * p3.x,
      y: mt * mt * mt * p0.y + 3 * mt * mt * t * p1.y + 3 * mt * t * t * p2.y + t * t * t * p3.y,
    };
  };
  const length = approxLength(sample);
  return {
    length,
    pointAt: sample,
    angleAt(t) {
      const dt = 0.001;
      const t0 = Math.max(0, t - dt);
      const t1 = Math.min(1, t + dt);
      const a = sample(t0);
      const b = sample(t1);
      return Math.atan2(b.y - a.y, b.x - a.x) * (180 / Math.PI);
    },
  };
}

function quadBezierSegment(p0: Point, p1: Point, p2: Point): PathSegment {
  const sample = (t: number): Point => {
    const mt = 1 - t;
    return {
      x: mt * mt * p0.x + 2 * mt * t * p1.x + t * t * p2.x,
      y: mt * mt * p0.y + 2 * mt * t * p1.y + t * t * p2.y,
    };
  };
  const length = approxLength(sample);
  return {
    length,
    pointAt: sample,
    angleAt(t) {
      const dt = 0.001;
      const t0 = Math.max(0, t - dt);
      const t1 = Math.min(1, t + dt);
      const a = sample(t0);
      const b = sample(t1);
      return Math.atan2(b.y - a.y, b.x - a.x) * (180 / Math.PI);
    },
  };
}

// ---------------------------------------------------------------------------
// Tokenizer
// ---------------------------------------------------------------------------

/** Tokenize SVG path data into [command, ...args] chunks. */
function tokenizePath(d: string): Array<{ cmd: string; args: number[] }> {
  const re = /([MmLlHhVvCcQqZz])|([+-]?(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?)/g;
  const tokens: string[] = [];
  let m: RegExpExecArray | null;
  while ((m = re.exec(d)) !== null) {
    tokens.push(m[0]);
  }

  const chunks: Array<{ cmd: string; args: number[] }> = [];
  let cmd = "";
  let args: number[] = [];

  for (const tok of tokens) {
    if (/^[MmLlHhVvCcQqZz]$/.test(tok)) {
      if (cmd) chunks.push({ cmd, args });
      cmd = tok;
      args = [];
    } else {
      args.push(parseFloat(tok));
    }
  }
  if (cmd) chunks.push({ cmd, args });
  return chunks;
}

/** Build PathSegment array from SVG path data string. */
function buildSegments(d: string): PathSegment[] {
  const chunks = tokenizePath(d);
  const segments: PathSegment[] = [];
  let cur: Point = { x: 0, y: 0 };
  let start: Point = { x: 0, y: 0 };

  for (const { cmd, args } of chunks) {
    switch (cmd) {
      case "M":
        cur = { x: args[0], y: args[1] };
        start = { ...cur };
        // Implicit lineto for subsequent coord pairs
        for (let i = 2; i + 1 < args.length; i += 2) {
          const to = { x: args[i], y: args[i + 1] };
          segments.push(lineSegment(cur, to));
          cur = to;
        }
        break;
      case "m":
        cur = { x: cur.x + args[0], y: cur.y + args[1] };
        start = { ...cur };
        for (let i = 2; i + 1 < args.length; i += 2) {
          const to = { x: cur.x + args[i], y: cur.y + args[i + 1] };
          segments.push(lineSegment(cur, to));
          cur = to;
        }
        break;
      case "L":
        for (let i = 0; i + 1 < args.length; i += 2) {
          const to = { x: args[i], y: args[i + 1] };
          segments.push(lineSegment(cur, to));
          cur = to;
        }
        break;
      case "l":
        for (let i = 0; i + 1 < args.length; i += 2) {
          const to = { x: cur.x + args[i], y: cur.y + args[i + 1] };
          segments.push(lineSegment(cur, to));
          cur = to;
        }
        break;
      case "H":
        for (const ax of args) {
          const to = { x: ax, y: cur.y };
          segments.push(lineSegment(cur, to));
          cur = to;
        }
        break;
      case "h":
        for (const ax of args) {
          const to = { x: cur.x + ax, y: cur.y };
          segments.push(lineSegment(cur, to));
          cur = to;
        }
        break;
      case "V":
        for (const ay of args) {
          const to = { x: cur.x, y: ay };
          segments.push(lineSegment(cur, to));
          cur = to;
        }
        break;
      case "v":
        for (const ay of args) {
          const to = { x: cur.x, y: cur.y + ay };
          segments.push(lineSegment(cur, to));
          cur = to;
        }
        break;
      case "C":
        for (let i = 0; i + 5 < args.length; i += 6) {
          const p1 = { x: args[i], y: args[i + 1] };
          const p2 = { x: args[i + 2], y: args[i + 3] };
          const to = { x: args[i + 4], y: args[i + 5] };
          segments.push(cubicBezierSegment(cur, p1, p2, to));
          cur = to;
        }
        break;
      case "c":
        for (let i = 0; i + 5 < args.length; i += 6) {
          const p1 = { x: cur.x + args[i], y: cur.y + args[i + 1] };
          const p2 = { x: cur.x + args[i + 2], y: cur.y + args[i + 3] };
          const to = { x: cur.x + args[i + 4], y: cur.y + args[i + 5] };
          segments.push(cubicBezierSegment(cur, p1, p2, to));
          cur = to;
        }
        break;
      case "Q":
        for (let i = 0; i + 3 < args.length; i += 4) {
          const p1 = { x: args[i], y: args[i + 1] };
          const to = { x: args[i + 2], y: args[i + 3] };
          segments.push(quadBezierSegment(cur, p1, to));
          cur = to;
        }
        break;
      case "q":
        for (let i = 0; i + 3 < args.length; i += 4) {
          const p1 = { x: cur.x + args[i], y: cur.y + args[i + 1] };
          const to = { x: cur.x + args[i + 2], y: cur.y + args[i + 3] };
          segments.push(quadBezierSegment(cur, p1, to));
          cur = to;
        }
        break;
      case "Z":
      case "z":
        if (cur.x !== start.x || cur.y !== start.y) {
          segments.push(lineSegment(cur, start));
          cur = { ...start };
        }
        break;
    }
  }

  return segments;
}

/** Sample a point at arc-length distance `dist` from the start of the path. */
function sampleAtDist(
  segments: PathSegment[],
  cumLengths: number[],
  dist: number
): { point: Point; angle: number } {
  const total = cumLengths[cumLengths.length - 1];
  if (total === 0) return { point: segments[0]?.pointAt(0) ?? { x: 0, y: 0 }, angle: 0 };

  const clampedDist = Math.max(0, Math.min(total, dist));

  for (let i = 0; i < segments.length; i++) {
    const segStart = i === 0 ? 0 : cumLengths[i - 1];
    const segEnd = cumLengths[i];
    if (clampedDist <= segEnd || i === segments.length - 1) {
      const segLen = segEnd - segStart;
      const t = segLen > 0 ? (clampedDist - segStart) / segLen : 0;
      const clampedT = Math.max(0, Math.min(1, t));
      return {
        point: segments[i].pointAt(clampedT),
        angle: segments[i].angleAt(clampedT),
      };
    }
  }

  const last = segments[segments.length - 1];
  return { point: last.pointAt(1), angle: last.angleAt(1) };
}

// ---------------------------------------------------------------------------
// Layout function
// ---------------------------------------------------------------------------

export const pathLayout: LayoutFn<PathLayoutConfig> = (
  config: PathLayoutConfig,
  canvas: CanvasConfig,
  _prng: () => number
): PlacedPosition[] => {
  const { count, align = false } = config;
  if (count <= 0) return [];

  const segments = buildSegments(config.path);
  if (segments.length === 0) return [];

  // Build cumulative length array
  const cumLengths: number[] = [];
  let running = 0;
  for (const seg of segments) {
    running += seg.length;
    cumLengths.push(running);
  }
  const totalLength = running;
  if (totalLength === 0) return [];

  // Sample count equidistant points along the path
  const positions: PlacedPosition[] = [];
  let cellIndex = 0;

  for (let i = 0; i < count; i++) {
    const dist = count <= 1 ? 0 : (i / (count - 1)) * totalLength;
    const { point, angle } = sampleAtDist(segments, cumLengths, dist);

    // Skip positions outside canvas bounds
    if (point.x < 0 || point.x > canvas.width || point.y < 0 || point.y > canvas.height) {
      continue;
    }

    const pos: PlacedPosition = { x: point.x, y: point.y, cellIndex: cellIndex++ };
    if (align) {
      pos.pathAngle = angle;
    }
    positions.push(pos);
  }

  return positions;
};

export const pathIsTileable: TileabilityFn<PathLayoutConfig> = (): boolean => false;

registerLayout("path", pathLayout as LayoutFn, pathIsTileable as TileabilityFn);
