# TODO — Patterns Generator

## Working agreements
- Each stage = one branch (`NNN-stage-name`) + one spec folder (`specs/NNN-stage-name/`).
- Determinism-first: identical inputs => identical outputs.
- Every stage ships with: unit tests + snapshot tests for SVG + basic perf check.

## Stage index
- 001-basic-tiling — grid/stripes/polka/checker/zigzag/waves with explicit tile bounds
- 002-shape-driven — Shape Builder atoms as pattern elements; multiple layout types
- 003-seamless-validation — enforce edge continuity with automated seam checks
- 004-multi-layer — background + overlay + optional grain layer; opacity + contrast guardrails
- 005-rulebook-density — quiet zones, density caps behind text; readability risk score

---

## Stage 001 — basic-tiling
Branch: `001-basic-tiling`

### 0) Bootstrap (Spec Kit artifacts)
- [ ] Run `/speckit.constitution` — set non-negotiables (determinism, testing, performance budgets).
- [ ] Run `/speckit.specify` — write "what/why" for this stage.
- [ ] Run `/speckit.clarify` — resolve open questions (if needed).
- [ ] Run `/speckit.plan` — stack + folder/package choices.
- [ ] Run `/speckit.tasks` — generate task breakdown.
- [ ] Run `/speckit.analyze` — check consistency across artifacts (optional but recommended).

### 1) Contracts
- [ ] Define input types: `seed`, `canvas`, `patternType`, `tileSize`, `repeatBounds`, `styleHints`.
- [ ] Define output types: `svgDefs` (pattern element), `patternId`, `bbox`, `metrics`.
- [ ] Define SVG conventions (viewBox, `<pattern>` element, grouping, ids).
- [ ] Define RNG + sub-seeding strategy.

### 2) Implementation
- [ ] Implement pattern types: `grid`, `stripes`, `polka`, `checker`, `zigzag`, `waves`.
- [ ] Implement explicit `tileSize` + `repeatBounds` control.
- [ ] Add debug outputs: tile boundaries, repeat unit (optional).

### 3) Tests
- [ ] Determinism: identical outputs for 10 fixed seeds per pattern type.
- [ ] Tile edges align correctly (no gaps, no unexpected overlaps).
- [ ] Snapshot tests: golden SVG outputs for fixed seeds.
- [ ] Perf sanity: generate 30 patterns under acceptable ms threshold.

### 4) Definition of done
- [ ] Public API documented (README + examples).
- [ ] No open checklist items in spec/plan/tasks.
- [ ] Stage output integrated into demo harness (if exists).

### 5) Execute
- [ ] Run `/speckit.implement` (or implement tasks manually and keep `tasks.md` updated).

---

## Stage 002 — shape-driven
Branch: `002-shape-driven`

### 0) Bootstrap
- [ ] `/speckit.specify` → `/speckit.plan` → `/speckit.tasks`.

### 1) Contracts
- [ ] Define `PatternAtom` type consuming Shape Builder output.
- [ ] Define layout types: `scatter`, `lattice`, `hexPacking`, `diagonalFlow`.

### 2) Implementation
- [ ] Accept Shape Builder SVG groups as pattern atoms.
- [ ] Implement layout algorithms for each layout type.
- [ ] Preserve atom orientation/scale controls.

### 3) Tests
- [ ] Atoms tile correctly in each layout type.
- [ ] Layout types produce visually distinct outputs from same atom.
- [ ] Snapshot tests.

### 4) Definition of done
- [ ] Shape-driven API documented.
- [ ] No open checklist items.

### 5) Execute
- [ ] Run `/speckit.implement`.

---

## Stage 003 — seamless-validation
Branch: `003-seamless-validation`

### 0) Bootstrap
- [ ] `/speckit.specify` → `/speckit.plan` → `/speckit.tasks`.

### 1) Contracts
- [ ] Define seam continuity spec: left==right edges, top==bottom edges (within tolerance).
- [ ] Define `SeamCheckResult` type with pass/fail + violation locations.

### 2) Implementation
- [ ] Enforce edge continuity in tile generation.
- [ ] Implement automated seam check utility.

### 3) Tests
- [ ] All Stage 001 pattern types pass seam check after this stage.
- [ ] Seam violations are correctly detected and reported.
- [ ] Snapshot tests.

### 4) Definition of done
- [ ] Seamless API + seam checker documented.
- [ ] No open checklist items.

### 5) Execute
- [ ] Run `/speckit.implement`.

---

## Stage 004 — multi-layer
Branch: `004-multi-layer`

### 0) Bootstrap
- [ ] `/speckit.specify` → `/speckit.plan` → `/speckit.tasks`.

### 1) Contracts
- [ ] Define layer stack type: `background`, `overlay`, `grain` (optional).
- [ ] Define opacity bands + contrast thresholds for text zones.

### 2) Implementation
- [ ] Implement layer compositing (background + overlay + optional grain).
- [ ] Apply opacity bands per layer.
- [ ] Enforce contrast guardrails for declared text zones.

### 3) Tests
- [ ] Layer order is preserved in SVG output.
- [ ] Contrast within text zones stays within declared threshold.
- [ ] Grain layer does not exceed opacity cap.
- [ ] Snapshot tests.

### 4) Definition of done
- [ ] Multi-layer API documented.
- [ ] No open checklist items.

### 5) Execute
- [ ] Run `/speckit.implement`.

---

## Stage 005 — rulebook-density
Branch: `005-rulebook-density`

### 0) Bootstrap
- [ ] `/speckit.specify` → `/speckit.plan` → `/speckit.tasks`.

### 1) Contracts
- [ ] Wire Rulebook `validate()` + `score()` into Pattern pipeline.
- [ ] Define `quietZone` input: regions where pattern density must be minimal.
- [ ] Define "readability risk" score.

### 2) Implementation
- [ ] Enforce quiet zones (near-blank pattern in text regions).
- [ ] Implement density cap behind text.
- [ ] Score patterns for readability risk.

### 3) Tests
- [ ] Patterns with text regions respect quiet zone constraint.
- [ ] Readability risk score correctly identifies high-contrast patterns behind text.
- [ ] Determinism preserved through scoring.

### 4) Definition of done
- [ ] Rulebook integration documented.
- [ ] No open checklist items.

### 5) Execute
- [ ] Run `/speckit.implement`.
