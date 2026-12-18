# eli_lab — Channel Cover Creator

A local-first procedural composition studio for eli_lab YouTube video covers. It is an editable visual instrument, not a locked thumbnail template.

## Creative direction

The system is grounded in [THE UNFIXED](https://github.com/ilyaminineli/eli_lab-unfixed), particularly M4 — Image and Perception Atlas. It distinguishes source structure, perceptual organisation, interpretation and artistic judgement.

The studio is family-first, not template-first. Its three visual families are distinct material grammars:

- **ARCHIVE PLATE** — source-faithful image fragments, purposeful plate geometry, restrained annotation and meaningful negative space.
- **COLLAGE** — authentic fragments, juxtaposition, visible joins, repetition, interruption and material contrast.
- **DOCUMENT** — genuine documentary images, verified captions, provenance and page/index/contact-sheet logic.

M5.1 stores editable, versioned family profile snapshots in each project. M5.2 enforces family-specific source/material permissions; M5.3 separates original assets from fragment instances; M5.4 adds family-gated composition relationships; M5.5 adds parent-preserving comparison studies with relationship-aware candidates and no automatic winner ranking. Family selection does not automatically restyle existing layers, and hybrid projects record primary and secondary logic.

## Current implementation

- Browser-based 16:9 composition editor, 1280 × 720 preview and 3840 × 2160 PNG (lossless) and quality-adjustable JPEG export, plus exact 1280 × 720, 320 × 180 and 160 × 90 inspection/export sizes.
- Independently editable composition layers with stable IDs, ordering, visibility and locks.
- Canvas selection, drag positioning, keyboard nudging, numeric geometry and alignment actions.
- Grid and edge snapping, selected-object guides and text-fit/overflow warnings.
- Deterministic seeded composition geometry and dark chromatic palettes combining mineral yellow, violet, teal and warm oxide.
- Candidate-first studies: 4/6/8/12 alternatives, Neighbour/Explore/Remix/Wild modes, stable seed order, exact mutations, parent restore, pin/exclude/remix/apply and 1280/320/160 inspection. Relationship studies use the active family/hybrid action intersection; no composite score or automatic winner is produced.
- Role-based typography with Japanese kinsoku wrapping and line-fit checks; semantic roles are optional by family and are not a mandatory headline/translation/credits stack.
- Candidate evaluation reports text overflow and safe-margin contact as technical diagnostics; perceptual judgements remain creator-authored.
- **M5.1:** Archive Plate, Collage and Document have editable, serialisable profiles; project JSON stores snapshots, primary/secondary family selection, rationale overrides and hybrid notes.
- Brand spelling is preserved exactly as \`eli_lab\`.
- Minimal baseline rendering: flat colour fields and no default gradient/glow system.
- 4K PNG/JPEG export reports actual file size and warns if either format exceeds YouTube's desktop upload limit; JPEG quality is adjustable (60–100%, default 92%).
- Reference project defaults from \`さよならもなく — Without Farewell | Chis-A (知声) Original Song\`.
- Editable cover text remains separate from full platform metadata.
- Project JSON save/load and undo/redo.

## Run

Open \`index.html\`, or serve the directory with \`python -m http.server 8000\` and visit \`http://localhost:8000\`.

## Tests

Requires Node.js 18 or later; no third-party packages are required.

\`\`\`bash
npm test
\`\`\`

## Development

Family profiles are data, not preset layouts. M5.1 provides profile selection and project snapshots. M5.2 enforces source/material permissions. M5.3 separates original source assets from independently editable fragment instances and enables per-fragment Collage material simulations. M5.4 adds family-gated relationship actions and editable fragment arrangements.

See [docs/FAMILY-PROFILES.md](docs/FAMILY-PROFILES.md), [docs/SOURCE-MATERIAL-RULES.md](docs/SOURCE-MATERIAL-RULES.md), [docs/MILESTONES.md](docs/MILESTONES.md), [docs/PROCEDURAL-VISION.md](docs/PROCEDURAL-VISION.md), and [docs/METADATA.md](docs/METADATA.md).


## M5.2 — Source and material rules

The imported source remains embedded in its original form. Per-layer source records store available file metadata, dimensions, a creator-declared category and provenance note. Filters and viewport fitting are reversible renderer operations.

- Archive Plate: source and monochrome filters; contrast permitted.
- Collage: source, monochrome, duotone and invert filters; contrast permitted.
- Document: source-only rendering; contrast locked; full-source fit recommended and crop requires an explicit Crop to frame choice.
- Hybrid profiles use the intersection of source/material permissions.
- Whole-canvas texture overlays remain unavailable under family rules because they cannot yet be applied per fragment.
- Legacy material choices are preserved and explicitly marked for review.

See [docs/SOURCE-MATERIAL-RULES.md](docs/SOURCE-MATERIAL-RULES.md) for the implemented multi-fragment model and family material rules.


## M5.3 — Multiple fragments and per-fragment materials

- Multi-file local import with stable source IDs and per-source provenance.
- Independent fragment layers with crop, fit, scale, focal position, role, note and z-order.
- Duplicate creates a new editable fragment instance referencing the same original asset.
- Removing a fragment prunes its source only after the last instance is gone.
- Collage supports independent Source / Photocopy simulation / Source-specific grain simulation per fragment. All effects are reversible renderer passes.
- Archive Plate and Document retain shared/source-preserving material policies.
- Variation candidates preserve all source fragments and their references.
- Project JSON stores each original once under `imageSources`; decoded images are loaded at runtime.

See [docs/FAMILY-PROFILES.md](docs/FAMILY-PROFILES.md) and [docs/SOURCE-MATERIAL-RULES.md](docs/SOURCE-MATERIAL-RULES.md) for relationship policies and source preservation.


## M5.4 — Family-aware composition relationships

The relationship inspector exposes only the actions shared by the active family/hybrid:
- Archive Plate: focus/detail, contextual pair and juxtaposition.
- Collage: juxtaposition, repetition, overlap, collision and sequence.
- Document: overall/detail, sequence, contact strip and juxtaposition.

Arrangements operate on editable fragment frames and z-order. They store target/group/order metadata, preserve original source references and remain adjustable. Repetition requires shared source identity. Contact strips arrange all fragments into a grouped, ordered sequence. Structural diagnostics report relationship inconsistencies without ranking aesthetic quality.

See [docs/FAMILY-PROFILES.md](docs/FAMILY-PROFILES.md) and [docs/SOURCE-MATERIAL-RULES.md](docs/SOURCE-MATERIAL-RULES.md). M5.5 moves toward relationship-aware comparison, not fixed templates.


## M5.5 — Perceptual comparison studies

The current composition is captured as a study parent. Candidates remain in deterministic seed order and record exact changes, family context and preserved source/text/metadata invariants. Relationship candidates use the existing family relationship policy and store before/after geometry and z-order. Pin, exclude/reinstate, remix, apply and restore-parent keep alternatives connected to their original parent.

Each candidate supports manual perceptual notes and inspection at 1280 × 720, 320 × 180 and 160 × 90. Technical text-fit/safe-margin diagnostics and relationship-structure observations are separate. No composite score or automatic winner rank is used. Browser-level acceptance remains pending.


## M6.1 — PNG and JPEG export

The export panel offers lossless PNG and quality-adjustable JPEG at 3840 × 2160. JPEG quality is adjustable from 60–100% (default 92%) and is an export setting, not a composition mutation. The encoder MIME type is checked before download and the filename matches the actual format. Browser-level encoder acceptance remains pending.

## M6.2 — Reduced-size inspection and export

The working canvas uses 1280 × 720 composition coordinates. Live 320 × 180 and 160 × 90 proofs render independently from the same composition, without crop or editor selection/grid/snap overlays. The export size selector offers 3840 × 2160, 1280 × 720, 320 × 180 and 160 × 90 for both PNG and JPEG. Size is a delivery choice and does not modify project state. Browser-level small-scale review remains pending.


## M6.3 — Family-aware safe-area diagnostics

Family profiles carry editable technical inset guidance: Archive Plate 6%, Collage 3%, Document 5%. A hybrid uses the stricter/larger inset; a project can override it from 0–20% in half-point steps. The live canvas guide and text-bound diagnostic share the same policy. Visible text only is checked: intentional image/background bleed is not flagged, and the editor never auto-moves content or assigns an aesthetic score. Browser-level interaction review remains pending.
