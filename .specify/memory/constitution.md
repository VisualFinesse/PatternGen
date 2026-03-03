<!--
SYNC IMPACT REPORT
==================
Version change: (blank template) → 1.0.0
Bump rationale: Initial constitution fill — all sections and principles new.

Principles added (all new — initial fill):
  I.   Scope Discipline
  II.  Deterministic Variation
  III. Library-First Core
  IV.  Explicit Contracts and Canonical Replay
  V.   Incremental Expansion
  VI.  Domain Integrity
  VII. Geometry First
  VIII. Layer Boundary (Downward)
  IX.  Layer Boundary (Upward)
  X.   Animation-Ready Output
  XI.  Tileability Honesty

Sections added:
  - Core Principles (inherited + new)
  - TaskFlow
  - Governance

Templates reviewed:
  - .specify/templates/plan-template.md    ✅ No updates required
    (Constitution Check section uses generic gate text; gates now concrete)
  - .specify/templates/spec-template.md    ✅ No updates required
    (Scope/requirement sections compatible with principles as-written)
  - .specify/templates/tasks-template.md   ✅ No updates required
    (Task categories cover invariant testing; no conflicts with principles)
  - .specify/templates/agent-file-template.md ✅ No updates required

Deferred TODOs: None — all fields resolved.
-->

# Pattern Generator Constitution

## Core Principles

### I. Scope Discipline

Pattern Generator arranges shapes. It MUST NOT animate, make aesthetic decisions,
or handle design logic beyond what the config explicitly specifies. Any capability
not described in the config contract is out of scope and belongs in a higher-layer
system.

*Rationale*: Unbounded scope creep is the primary cause of architecture collapse in
generative tools. A hard scope fence lets each layer evolve independently.

### II. Deterministic Variation

All randomness MUST derive from a seeded PRNG. No runtime entropy sources
(`Math.random()`, `Date`, external state, OS random) are permitted in any generator
function. Given identical `(seed, config, canvas)` inputs, output MUST be
bit-for-bit identical across any execution context.

*Rationale*: Replay, debugging, snapshot testing, and designer trust all depend on
output being fully predictable from inputs alone.

### III. Library-First Core

The core library MUST be standalone TypeScript: no DOM dependencies, no framework
imports, no side effects at module load. It MUST be independently importable and
testable in a Node.js or WASM context without a browser or rendering runtime.

*Rationale*: Keeping the core free of runtime coupling allows it to be consumed by
web renderers, CLI tools, servers, and test harnesses without modification.

### IV. Explicit Contracts and Canonical Replay

Every generator MUST accept a typed replay bundle (seed + full config snapshot) and
MUST produce identical output from that bundle at any future point. Contracts MUST
be defined and reviewed before implementation begins. Any change that breaks an
existing replay bundle is a breaking change and MUST trigger a major version bump.

*Rationale*: Contracts are the unit of trust between layers. Canonical replay is the
mechanism that makes that trust verifiable.

### V. Incremental Expansion

New layout modes MUST be added via registry extension — new entries, new files, new
implementations — not by modifying existing generators. Existing generators MUST
remain functional and unaltered after any expansion. Rewrites of stable generators
require explicit deprecation documentation and a migration path.

*Rationale*: Each stable layout mode is a tested, versioned asset. Modification risk
compounds with generator count; extension avoids that compounding.

### VI. Domain Integrity

Grid, scatter, hex-pack, diagonal-flow, and any future layout modes are distinct
domains. Their implementations MUST remain separate even when a unified approach
would be technically simpler. Collapsing layout modes for implementation convenience
is prohibited.

*Rationale*: Domain collapse destroys the precision of the config API and forces
consumers to reason about unified internals rather than clean abstractions. A grid is
not a scatter with step=1.

### VII. Geometry First

Spatial layout (position, size, repetition, tiling bounds) MUST be computed before
and independently of style (fill, stroke, opacity, decoration). These two concerns
MUST NOT be entangled in the same function, data model, or processing pass.

*Rationale*: Geometry is stable and deterministic; style is variable and consumer-
driven. Entangling them makes both harder to test and harder to reuse.

### VIII. Layer Boundary (Downward)

Pattern Generator MUST depend on `foster-ts-shapes` for all shape rendering, path
construction, and geometry primitives. It MUST NOT reimplement any capability that
belongs in that library. If a required shape capability is absent upstream, it MUST
be added to `foster-ts-shapes` — not reimplemented here.

*Rationale*: Duplicate implementations diverge. All shape logic lives in one place
so fixes and improvements propagate to all consumers automatically.

### IX. Layer Boundary (Upward)

Pattern Generator MUST NOT import from, reference, or couple to Designer, Animator,
or any higher-layer system. It produces output that higher layers may consume, but it
has no compile-time or runtime knowledge of them. This boundary is unconditional and
has no exceptions.

*Rationale*: Upward coupling collapses the layered architecture. Pattern Generator
must remain deployable and testable without any higher-layer system present.

### X. Animation-Ready Output

Every shape in the generator's output MUST carry sufficient metadata — at minimum:
stable identity, transform origin, semantic role, and layer assignment — for an
external animation system to operate without re-parsing SVG structure. This is a
structural output contract, not an optional decoration.

*Rationale*: SVG re-parsing to recover layout intent is brittle and slow. Embedding
metadata at generation time is the only way to guarantee animator fidelity.

### XI. Tileability Honesty

Output metadata MUST accurately declare whether a pattern is tileable. If tileability
cannot be guaranteed by the generator (e.g., scatter layouts with boundary overflow),
metadata MUST declare the pattern non-tileable. Claiming tileability the generator
cannot verify is a contract violation.

*Rationale*: Downstream renderers and export pipelines make hard decisions based on
tileability flags. A false positive causes silent visual defects at seam boundaries.

## TaskFlow

- **Small increments**: Each task MUST deliver a self-contained, verifiable
  increment. No task may span multiple unrelated concerns.
- **Extension points**: New functionality MUST hook into existing registries and
  interfaces. Patching or modifying stable generator internals requires justification.
- **Invariant tests first**: Core determinism invariants and contract compliance tests
  MUST be written and confirmed failing before any implementation begins.
  Red-Green-Refactor is the mandatory cycle.
- **Readability first**: Code clarity is the default. Complexity MUST be justified
  explicitly. Clever solutions that obscure intent are not acceptable without
  documented rationale.

## Governance

**Amendment procedure**: Any amendment to this constitution MUST include a documented
rationale, a version bump following the semantic rules below, and an update to this
file's Sync Impact Report comment.

**Versioning policy**:
- MAJOR: Principle removed, redefined, or made backward-incompatible.
- MINOR: New principle or section added, or materially expanded guidance.
- PATCH: Wording clarification, typo fix, non-semantic refinement.

**Replay integrity**: Any code change that would cause an existing canonical replay
bundle to produce different output MUST be treated as a breaking change, regardless
of how the change is otherwise scoped.

**Contract discipline**: All inter-layer contracts (input/output types, replay bundle
schema) MUST be versioned and documented before implementation. Undocumented contracts
do not exist.

**Merge rules**: All PRs MUST pass a Constitution Check before merge. The check MUST
reference the applicable principles by numeral (I–XI). Principle violations MUST be
resolved or formally excepted with documented justification — they MUST NOT be
suppressed or ignored.

**Compliance review**: Every `plan.md` MUST include a Constitution Check section.
Every significant architectural decision MUST be traceable to one or more principles
in this document.

---

**Version**: 1.0.0 | **Ratified**: 2026-03-02 | **Last Amended**: 2026-03-02
