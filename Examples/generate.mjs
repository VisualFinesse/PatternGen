/**
 * foster-patterns — Example generator
 * Run: node examples/generate.mjs
 * Outputs SVG files to examples/ and an index.html gallery.
 */

import { writeFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { generatePattern } from "../dist/index.js";

const __dirname = dirname(fileURLToPath(import.meta.url));
const out = (name) => join(__dirname, `${name}.svg`);

// ---------------------------------------------------------------------------
// Pattern definitions
// ---------------------------------------------------------------------------

const patterns = [

  // 1. Polka Dots — clean grid, full circles, classic palette
  {
    name: "polka-dots",
    title: "Polka Dots",
    desc: "Clean grid · circles · no jitter",
    config: {
      seed: 42,
      canvas: { width: 800, height: 600 },
      layout: { mode: "grid", columns: 10, rows: 8 },
      shapes: {
        pool: ["circle"],
        size: { min: 22, max: 38 },
        rotation: { min: 0, max: 0 },
      },
      style: {
        palette: ["#FF6B6B", "#FFD93D", "#6BCB77", "#4D96FF", "#FF6BFF"],
        opacity: { min: 0.85, max: 1.0 },
      },
      background: "#FAFAFA",
    },
  },

  // 2. Mosaic — high jitter, squares & rectangles, earthy palette
  {
    name: "mosaic",
    title: "Mosaic",
    desc: "High jitter · squares + rectangles · earthy tones",
    config: {
      seed: 7,
      canvas: { width: 800, height: 600 },
      layout: { mode: "grid", columns: 9, rows: 7, jitter: 0.6, padding: 4 },
      shapes: {
        pool: ["square", "rectangle"],
        size: { min: 28, max: 55 },
        rotation: { min: -20, max: 20 },
      },
      style: {
        palette: ["#C9784B", "#E8B89A", "#8B6347", "#F2D5B8", "#A0522D", "#D2956C"],
        opacity: { min: 0.7, max: 1.0 },
        stroke: { color: "#5C3317", width: 1.5 },
      },
      background: "#F5EDD8",
    },
  },

  // 3. Confetti — mixed shapes, high jitter, party palette
  {
    name: "confetti",
    title: "Confetti",
    desc: "Mixed shapes · high jitter · party palette",
    config: {
      seed: 99,
      canvas: { width: 800, height: 600 },
      layout: { mode: "grid", columns: 12, rows: 9, jitter: 0.85, padding: 2 },
      shapes: {
        pool: ["square", "circle", "triangle", "rectangle"],
        size: { min: 12, max: 32 },
        rotation: { min: 0, max: 360 },
      },
      style: {
        palette: ["#FF4757", "#FFA502", "#2ED573", "#1E90FF", "#FF6B81", "#ECCC68", "#7BED9F", "#70A1FF"],
        opacity: { min: 0.75, max: 1.0 },
      },
      background: "#FFFFFF",
    },
  },

  // 4. Honeycomb — polygon(6), tight grid, golden hues
  {
    name: "honeycomb",
    title: "Honeycomb",
    desc: "Polygon hexagons · clean grid · golden palette",
    config: {
      seed: 13,
      canvas: { width: 800, height: 600 },
      layout: { mode: "grid", columns: 11, rows: 8 },
      shapes: {
        pool: ["polygon"],
        size: { min: 30, max: 36 },
        rotation: { min: 0, max: 0 },
      },
      style: {
        palette: ["#F9A825", "#FBC02D", "#FDD835", "#F57F17", "#FF8F00", "#E65100"],
        opacity: { min: 0.8, max: 1.0 },
        stroke: { color: "#BF6900", width: 1 },
      },
      background: "#1A120B",
    },
  },

  // 5. Organic Blobs — blobs, gentle jitter, soft organic palette
  {
    name: "organic",
    title: "Organic",
    desc: "Blobs · gentle jitter · soft greens + teals",
    config: {
      seed: 55,
      canvas: { width: 800, height: 600 },
      layout: { mode: "grid", columns: 8, rows: 6, jitter: 0.35, padding: 6 },
      shapes: {
        pool: ["blob"],
        size: { min: 35, max: 65 },
        rotation: { min: 0, max: 360 },
        distort: { min: 0.1, max: 0.4 },
      },
      style: {
        palette: ["#4ECDC4", "#6BCEA7", "#3DB8A6", "#56C596", "#2AAB90", "#88D8B0"],
        opacity: { min: 0.6, max: 0.9 },
      },
      background: "#F0FAF5",
    },
  },

  // 6. Memphis — all shapes, high distort, 80s palette
  {
    name: "memphis",
    title: "Memphis",
    desc: "All shapes · high distort · bold 80s palette",
    config: {
      seed: 1984,
      canvas: { width: 800, height: 600 },
      layout: { mode: "grid", columns: 10, rows: 8, jitter: 0.5, padding: 3 },
      shapes: {
        pool: ["square", "circle", "triangle", "octagon", "blob"],
        size: { min: 18, max: 42 },
        rotation: { min: 0, max: 360 },
        distort: { min: 0.0, max: 0.3 },
        bezier: { min: 0.0, max: 0.25 },
      },
      style: {
        palette: ["#FF0080", "#00CFFF", "#FFEA00", "#FF6600", "#00FF88", "#FF3366"],
        opacity: { min: 0.8, max: 1.0 },
        stroke: { color: "#000000", width: 2 },
      },
      background: "#FFFFCC",
    },
  },

  // 7. Midnight — circles, dark bg, cool blue/indigo palette
  {
    name: "midnight",
    title: "Midnight",
    desc: "Circles · dark background · cool indigo palette",
    config: {
      seed: 404,
      canvas: { width: 800, height: 600 },
      layout: { mode: "grid", columns: 12, rows: 9, jitter: 0.15 },
      shapes: {
        pool: ["circle"],
        size: { min: 16, max: 36 },
      },
      style: {
        palette: ["#4361EE", "#3A0CA3", "#7209B7", "#560BAD", "#480CA8", "#3F37C9", "#4895EF", "#4CC9F0"],
        opacity: { min: 0.4, max: 0.9 },
      },
      background: "#03023B",
    },
  },

  // 8. Circuit Board — octagons + squares, no jitter, neon-on-dark
  {
    name: "circuit",
    title: "Circuit Board",
    desc: "Octagons + squares · tight grid · neon on dark",
    config: {
      seed: 256,
      canvas: { width: 800, height: 600 },
      layout: { mode: "grid", columns: 14, rows: 10 },
      shapes: {
        pool: ["octagon", "square"],
        size: { min: 20, max: 28 },
        rotation: { min: 0, max: 45 },
      },
      style: {
        palette: ["#00FF41", "#39FF14", "#00E676", "#69FF47", "#B2FF59"],
        opacity: { min: 0.5, max: 1.0 },
        stroke: { color: "#00FF41", width: 0.5 },
      },
      background: "#0D0D0D",
    },
  },

  // 9. Terrazzo — blobs + triangles + circles, scatter-like jitter, stone palette
  {
    name: "terrazzo",
    title: "Terrazzo",
    desc: "Blobs + triangles + circles · high jitter · stone palette",
    config: {
      seed: 777,
      canvas: { width: 800, height: 600 },
      layout: { mode: "grid", columns: 11, rows: 9, jitter: 0.9, padding: 2 },
      shapes: {
        pool: ["blob", "triangle", "circle"],
        size: { min: 10, max: 40 },
        rotation: { min: 0, max: 360 },
        distort: { min: 0, max: 0.2 },
      },
      style: {
        palette: ["#C0392B", "#E74C3C", "#F39C12", "#2ECC71", "#27AE60", "#2980B9", "#8E44AD", "#FFFFFF"],
        opacity: { min: 0.85, max: 1.0 },
      },
      background: "#EDEDED",
    },
  },

  // 10. Cosmic — blobs with heavy bezier, deep space palette
  {
    name: "cosmic",
    title: "Cosmic",
    desc: "Blobs + ovals · bezier curves · deep space palette",
    config: {
      seed: 2001,
      canvas: { width: 800, height: 600 },
      layout: { mode: "grid", columns: 7, rows: 6, jitter: 0.45, padding: 8 },
      shapes: {
        pool: ["blob", "oval"],
        size: { min: 40, max: 80 },
        rotation: { min: 0, max: 360 },
        distort: { min: 0.1, max: 0.35 },
        bezier: { min: 0.2, max: 0.6 },
      },
      style: {
        palette: ["#6A0572", "#A020F0", "#7B2FBE", "#9B59B6", "#5E35B1", "#3949AB"],
        opacity: { min: 0.5, max: 0.85 },
      },
      background: "#0B0014",
    },
  },

  // 11. Pastel Pop — mixed shapes, medium jitter, soft pastel palette
  {
    name: "pastel-pop",
    title: "Pastel Pop",
    desc: "Mixed shapes · medium jitter · soft pastels",
    config: {
      seed: 321,
      canvas: { width: 800, height: 600 },
      layout: { mode: "grid", columns: 10, rows: 8, jitter: 0.4, padding: 4 },
      shapes: {
        pool: ["circle", "square", "blob"],
        size: { min: 20, max: 48 },
        rotation: { min: 0, max: 180 },
        bezier: { min: 0, max: 0.3 },
      },
      style: {
        palette: ["#FFB3BA", "#FFDFBA", "#FFFFBA", "#BAFFC9", "#BAE1FF", "#E8BAFF"],
        opacity: { min: 0.7, max: 1.0 },
        stroke: { color: "rgba(0,0,0,0.08)", width: 1 },
      },
      background: "#FFFEF7",
    },
  },

  // 12. Starburst — triangles + polygons, radial-ish dense grid, fiery palette
  {
    name: "starburst",
    title: "Starburst",
    desc: "Triangles + polygons · dense tight grid · fiery palette",
    config: {
      seed: 888,
      canvas: { width: 800, height: 600 },
      layout: { mode: "grid", columns: 15, rows: 11, jitter: 0.2 },
      shapes: {
        pool: ["triangle", "polygon"],
        size: { min: 14, max: 28 },
        rotation: { min: 0, max: 360 },
      },
      style: {
        palette: ["#FF4500", "#FF6347", "#FF7F50", "#FFA500", "#FFD700", "#FFEC00"],
        opacity: { min: 0.7, max: 1.0 },
      },
      background: "#1A0500",
    },
  },

  // 13. Scatter Confetti — pure random scatter, mixed shapes, party palette
  {
    name: "scatter-confetti",
    title: "Scatter Confetti",
    desc: "Pure scatter · mixed shapes · no overlap · party palette",
    config: {
      seed: 2024,
      canvas: { width: 800, height: 600 },
      layout: { mode: "scatter", count: 120, allowOverlap: true },
      shapes: {
        pool: ["square", "circle", "triangle", "rectangle"],
        size: { min: 10, max: 30 },
        rotation: { min: 0, max: 360 },
      },
      style: {
        palette: ["#FF4757", "#FFA502", "#2ED573", "#1E90FF", "#FF6B81", "#ECCC68", "#7BED9F", "#70A1FF"],
        opacity: { min: 0.75, max: 1.0 },
      },
      background: "#FFFFFF",
    },
  },

  // 14. Waves — 3-lane sine wave, circles + ovals, teal palette
  {
    name: "waves",
    title: "Waves",
    desc: "3-lane sine wave · circles + ovals · teal palette",
    config: {
      seed: 314,
      canvas: { width: 800, height: 600 },
      layout: { mode: "wave", count: 60, waveType: "sine", lanes: 3, amplitude: 50, frequency: 2 },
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
    },
  },

  // 15. Starburst Radial — 5 concentric rings, triangles + polygons, fiery palette
  {
    name: "starburst-radial",
    title: "Starburst Radial",
    desc: "5 concentric rings · triangles + polygons · fiery palette",
    config: {
      seed: 500,
      canvas: { width: 800, height: 600 },
      layout: { mode: "radial", rings: 5, shapesPerRing: [6, 10, 16, 22, 30] },
      shapes: {
        pool: ["triangle", "polygon"],
        size: { min: 12, max: 26 },
        rotation: { min: 0, max: 360 },
      },
      style: {
        palette: ["#FF4500", "#FF6347", "#FF7F50", "#FFA500", "#FFD700"],
        opacity: { min: 0.7, max: 1.0 },
      },
      background: "#0D0600",
    },
  },

  // 16. Vortex — logarithmic spiral, 4 turns, mixed shapes, space palette
  {
    name: "vortex",
    title: "Vortex",
    desc: "Logarithmic spiral · 4 turns · deep space palette",
    config: {
      seed: 2001,
      canvas: { width: 800, height: 600 },
      layout: { mode: "spiral", count: 60, spiralType: "logarithmic", turns: 4 },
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
    },
  },

  // 17. Organic Pack — blobs packed densely, soft green palette
  {
    name: "organic-pack",
    title: "Organic Pack",
    desc: "Circle-packing · blobs · soft cellular greens",
    config: {
      seed: 303,
      canvas: { width: 800, height: 600 },
      layout: { mode: "pack", count: 55, iterations: 80 },
      shapes: {
        pool: ["blob"],
        size: { min: 30, max: 60 },
        rotation: { min: 0, max: 360 },
        distort: { min: 0.1, max: 0.4 },
      },
      style: {
        palette: ["#4ECDC4", "#6BCEA7", "#3DB8A6", "#56C596", "#2AAB90", "#88D8B0", "#A8E6CF"],
        opacity: { min: 0.55, max: 0.85 },
      },
      background: "#0A1F1C",
    },
  },

  // 18. Honeycomb Brick — offset grid, polygon(6), golden palette, dark bg
  {
    name: "honeycomb-brick",
    title: "Honeycomb Brick",
    desc: "Brick offset grid · hexagon polygons · golden palette",
    config: {
      seed: 600,
      canvas: { width: 800, height: 600 },
      layout: { mode: "brick", columns: 10, rows: 8, offset: 0.5, padding: 2 },
      shapes: {
        pool: ["polygon"],
        size: { min: 28, max: 34 },
        rotation: { min: 0, max: 0 },
      },
      style: {
        palette: ["#F9A825", "#FBC02D", "#FDD835", "#F57F17", "#FF8F00", "#E65100"],
        opacity: { min: 0.8, max: 1.0 },
        stroke: { color: "#BF6900", width: 1 },
      },
      background: "#1A120B",
    },
  },

  // 19. Path Wave — shapes distributed along a curved bezier path
  {
    name: "path-wave",
    title: "Path Wave",
    desc: "Bezier path distribution · circles + ovals · ocean palette",
    config: {
      seed: 777,
      canvas: { width: 800, height: 600 },
      layout: {
        mode: "path",
        path: "M 0 300 C 133 100 267 500 400 300 C 533 100 667 500 800 300",
        count: 40,
        align: true,
      },
      shapes: {
        pool: ["circle", "oval"],
        size: { min: 14, max: 30 },
        rotation: { min: -20, max: 20 },
      },
      style: {
        palette: ["#006994", "#0095B6", "#00A693", "#4CB8C4", "#3CD3AD", "#56C8D8"],
        opacity: { min: 0.65, max: 1.0 },
        stroke: { color: "rgba(0,100,150,0.3)", width: 1 },
      },
      background: "#001A2C",
    },
  },

];

// ---------------------------------------------------------------------------
// Generate and write SVGs
// ---------------------------------------------------------------------------

console.log(`Generating ${patterns.length} patterns...\n`);

const results = [];

for (const { name, title, desc, config } of patterns) {
  const result = generatePattern(config);
  const filePath = out(name);
  writeFileSync(filePath, result.svg, "utf-8");
  results.push({ name, title, desc, file: `${name}.svg`, shapeCount: result.metadata.shapeCount, tileable: result.metadata.tileable });
  console.log(`  ✓ ${name}.svg  (${result.metadata.shapeCount} shapes, tileable: ${result.metadata.tileable})`);
}

// ---------------------------------------------------------------------------
// Generate HTML gallery
// ---------------------------------------------------------------------------

const galleryHtml = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>foster-patterns — Example Gallery</title>
  <style>
    *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
      background: #111;
      color: #eee;
      padding: 2rem;
    }
    header {
      margin-bottom: 2.5rem;
    }
    header h1 {
      font-size: 1.75rem;
      font-weight: 600;
      color: #fff;
      margin-bottom: 0.35rem;
    }
    header p {
      color: #888;
      font-size: 0.9rem;
    }
    .grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(360px, 1fr));
      gap: 1.5rem;
    }
    .card {
      background: #1a1a1a;
      border-radius: 10px;
      overflow: hidden;
      border: 1px solid #2a2a2a;
      transition: border-color 0.15s;
    }
    .card:hover { border-color: #555; }
    .card img {
      width: 100%;
      display: block;
      height: 220px;
      object-fit: cover;
    }
    .card-body {
      padding: 0.9rem 1rem;
    }
    .card-title {
      font-size: 1rem;
      font-weight: 600;
      color: #fff;
      margin-bottom: 0.25rem;
    }
    .card-desc {
      font-size: 0.78rem;
      color: #888;
      margin-bottom: 0.6rem;
    }
    .card-meta {
      display: flex;
      gap: 0.5rem;
      font-size: 0.72rem;
    }
    .badge {
      background: #2a2a2a;
      border: 1px solid #3a3a3a;
      border-radius: 4px;
      padding: 2px 7px;
      color: #aaa;
    }
    .badge.tileable { color: #6BCB77; border-color: #2a4a2a; background: #152015; }
    footer {
      margin-top: 3rem;
      text-align: center;
      color: #444;
      font-size: 0.8rem;
    }
  </style>
</head>
<body>
  <header>
    <h1>foster-patterns</h1>
    <p>${results.length} generated patterns · grid layout · foster-ts-shapes renderer</p>
  </header>
  <div class="grid">
${results.map(({ title, desc, file, shapeCount, tileable }) => `    <div class="card">
      <img src="${file}" alt="${title}" loading="lazy">
      <div class="card-body">
        <div class="card-title">${title}</div>
        <div class="card-desc">${desc}</div>
        <div class="card-meta">
          <span class="badge">${shapeCount} shapes</span>
          ${tileable ? '<span class="badge tileable">tileable</span>' : '<span class="badge">non-tileable</span>'}
        </div>
      </div>
    </div>`).join("\n")}
  </div>
  <footer>foster-patterns v0.1.0 · foster-ts-shapes renderer · all output deterministic</footer>
</body>
</html>`;

writeFileSync(join(__dirname, "index.html"), galleryHtml, "utf-8");
console.log(`\n  ✓ index.html (gallery)\n`);
console.log(`Done. Open examples/index.html in a browser to view all patterns.`);
