# Quickstart: foster-patterns

**Branch**: `001-gettingstarted` | **Date**: 2026-03-02

---

## Prerequisites

- Node.js 18+ (ESM support required)
- `foster-ts-shapes` installed (local workspace or npm)
- TypeScript 5.x

---

## Install

```bash
# From the design system workspace root
npm install foster-patterns

# Or link the local package during development
cd PatternGen && npm link
cd ../YourProject && npm link foster-patterns
```

---

## Basic Usage

```typescript
import { generatePattern } from "foster-patterns";

const result = generatePattern({
  seed: 42,
  canvas: { width: 800, height: 600 },
  layout: {
    mode: "grid",
    columns: 8,
    rows: 6,
    jitter: 0,
    padding: 10,
  },
  shapes: {
    pool: ["circle", "triangle"],
    size: { min: 20, max: 60 },
    rotation: { min: 0, max: 360 },
  },
  style: {
    palette: ["#FF6B6B", "#4ECDC4", "#45B7D1"],
    opacity: { min: 0.6, max: 1.0 },
  },
  background: "#1a1a2e",
});

// result.svg — full <svg>...</svg> markup, ready to inject or export
// result.shapes — PlacedShape[] for animation handoff
// result.metadata.tileable — true for grid with jitter: 0
console.log(result.svg);
```

---

## Determinism Guarantee

Same seed + same config = identical output, every time:

```typescript
const a = generatePattern({ seed: 7, canvas: ..., layout: ..., shapes: ..., style: ... });
const b = generatePattern({ seed: 7, canvas: ..., layout: ..., shapes: ..., style: ... });

assert(a.svg === b.svg); // always true
```

---

## Using a Preset

> **Note**: Presets are scheduled for Phase 5. The `presets` export is currently
> an empty object. The API below describes the intended usage once presets ship.

```typescript
import { generatePattern, presets } from "foster-patterns";

const result = generatePattern({ ...presets.confetti, seed: 99 });
```

Planned presets: `confetti`, `honeycomb`, `waves`, `dots`, `starburst`,
`organic`, `mosaic`, `terrazzo`, `vortex`, `memphis`.

---

## Canonical Replay

Store the replay bundle; reproduce the exact same pattern at any time:

```typescript
import type { PatternReplayBundle } from "foster-patterns";

// Store this
const bundle: PatternReplayBundle = {
  generatorVersion: result.metadata.generatorVersion,
  seed: 42,
  config: { /* original input config */ },
};

// Reproduce later — guaranteed identical
const reproduced = generatePattern(bundle.config);
assert(reproduced.svg === original.svg);
```

---

## Animation Handoff

The `result.shapes` array is the handoff to any external animation system.
No SVG re-parsing required:

```typescript
for (const shape of result.shapes) {
  const el = document.getElementById(shape.svgId);
  if (!el) continue;

  // All geometric and style properties are available
  console.log(shape.type, shape.x, shape.y, shape.size, shape.layer);
  // Apply your animation framework here
}
```

SVG elements also carry data attributes for CSS or querySelector:

```css
/* Target all circles by data attribute */
[data-type="circle"] { animation: pulse 2s infinite; }

/* Target back-layer shapes */
[data-layer="0"] { opacity: 0.5; }
```

---

## Adding a New Layout Mode

1. Create `src/layouts/yourmode.ts`:

```typescript
import type { LayoutModule } from "../types.js";
import type { YourLayoutConfig } from "../types.js";

export const yourmode: LayoutModule<YourLayoutConfig> = {
  layout(config, canvas, prng) {
    // Return PlacedPosition[] — spatial only, no shape/style
    return [];
  },
  isTileable(config) {
    return false; // be honest
  },
};
```

2. Register in `src/layouts/index.ts`:

```typescript
import { yourmode } from "./yourmode.js";
export const layoutRegistry = { ...existing, yourmode: yourmode.layout };
export const tileabilityRegistry = { ...existing, yourmode: yourmode.isTileable };
```

That's it. Zero changes to core pipeline files.

---

## Running Tests

```bash
npm test                 # all tests
npm test determinism     # snapshot + replay invariant tests
npm test layouts/grid    # single layout
```

---

## Build

```bash
npm run build  # tsc → dist/
```

Output: `dist/index.js` + `dist/index.d.ts` (ESM).
