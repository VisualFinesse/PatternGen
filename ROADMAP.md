# Roadmap — Patterns Generator

**Intent:** Backgrounds and overlays — tiled, seamless, and controllably complex.

---

## Common Principles

1. **Determinism-first:** every generator returns the same output given `(seed, canvas, inputs)`.
2. **Design law aware:** constrained by a rulebook (hard rules) + heuristics (soft scoring).
3. **Data-contract first:** define JSON/TS types each generator consumes/returns before implementation.
4. **Composition-first integration:** Composition Generator allocates space and constraints; this generator fills.

---

## Shared Milestones

| Stage | Goal |
|-------|------|
| Stage 0 | Types + contracts + deterministic RNG utilities + minimal test harness |
| Stage 1 | Baseline outputs (simple but correct) |
| Stage 2 | Variation knobs (controlled randomness + clamping) |
| Stage 3 | Constraints integration (Rulebook hooks) |
| Stage 4 | Quality pass (scoring, rejection sampling, performance, snapshots) |

---

## Stage 1 — Basic Tiling Patterns

- Grid, stripes, polka, checker, zigzag, simple waves
- Deterministic tiling with explicit tile size and repeat bounds

## Stage 2 — Shape-Driven Patterns

- Use Shape Builder outputs as pattern atoms
- Pattern layout types: scatter, lattice, hex packing, diagonal flow

## Stage 3 — Seamless Edge Constraints

- True seamless tile generation: edges match perfectly
- Option: generate tile + verify seam continuity tests

## Stage 4 — Multi-Layer Patterns

- Background + overlay layers with independent opacity
- "Noise layer" (vector grain) and "texture hints" (hatching)

## Stage 5 — Rulebook-Aware Pattern Density

- Limit contrast behind text
- Enforce pattern "quiet zones" where text will sit
