# eli_lab — Channel Cover Creator

A local-first procedural composition studio for eli_lab YouTube video covers. It is an editable visual instrument, not a locked thumbnail template.

## Creative direction

The system is grounded in [THE UNFIXED](https://github.com/ilyaminineli/eli_lab-unfixed), particularly M4 — Image and Perception Atlas. It distinguishes source structure, perceptual organisation, interpretation and artistic judgement.

The studio is family-first, not template-first. Its three visual families are distinct material grammars:

- **ARCHIVE PLATE** — source-faithful image fragments, purposeful plate geometry, restrained annotation and meaningful negative space.
- **COLLAGE** — authentic fragments, juxtaposition, visible joins, repetition, interruption and material contrast.
- **DOCUMENT** — genuine documentary images, verified captions, provenance and page/index/contact-sheet logic.

M5.1 stores editable, versioned family profile snapshots in each project. The selected family does not automatically restyle existing layers. Hybrid projects record primary and secondary family logic. Full material permissions and mutation enforcement are later work (M5.2 onward).

## Current implementation

- Browser-based 16:9 composition editor, 1280 × 720 preview and 3840 × 2160 PNG export for YouTube.
- Independently editable composition layers with stable IDs, ordering, visibility and locks.
- Canvas selection, drag positioning, keyboard nudging, numeric geometry and alignment actions.
- Grid and edge snapping, selected-object guides and text-fit/overflow warnings.
- Deterministic seeded composition geometry and dark chromatic palettes combining mineral yellow, violet, teal and warm oxide.
- Candidate-first variations: 4/6/8/12 alternatives, Neighbour/Explore/Remix/Wild modes and scoped mutations. **These controls are not yet family-aware.**
- Role-based typography with Japanese kinsoku wrapping and line-fit checks; semantic roles are optional by family and are not a mandatory headline/translation/credits stack.
- Existing candidate evaluator is provisional; technical diagnostics are not an artistic quality score.
- **M5.1:** Archive Plate, Collage and Document have editable, serialisable profiles; project JSON stores snapshots, primary/secondary family selection, rationale overrides and hybrid notes.
- Brand spelling is preserved exactly as \`eli_lab\`.
- Minimal baseline rendering: flat colour fields and no default gradient/glow system.
- 4K export reports file size and warns if a PNG exceeds YouTube's desktop upload limit.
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

Family profiles are data, not preset layouts. M5.1 provides profile selection, editing and project snapshots without automatically changing an existing composition. M5.2 will introduce family-specific source/material permissions, and M5.3 will connect those permissions to composition controls.

See [docs/FAMILY-PROFILES.md](docs/FAMILY-PROFILES.md), [docs/MILESTONES.md](docs/MILESTONES.md), [docs/PROCEDURAL-VISION.md](docs/PROCEDURAL-VISION.md), and [docs/METADATA.md](docs/METADATA.md).


## M5.2 — Source and material rules

The imported source remains embedded in its original form. Per-layer source records store available file metadata, dimensions, a creator-declared category and provenance note. Filters and viewport fitting are reversible renderer operations.

- Archive Plate: source and monochrome filters; contrast permitted.
- Collage: source, monochrome, duotone and invert filters; contrast permitted.
- Document: source-only rendering; contrast locked; full-source fit recommended and crop requires an explicit Crop to frame choice.
- Hybrid profiles use the intersection of source/material permissions.
- Whole-canvas texture overlays remain unavailable under family rules because they cannot yet be applied per fragment.
- Legacy material choices are preserved and explicitly marked for review.

See [docs/SOURCE-MATERIAL-RULES.md](docs/SOURCE-MATERIAL-RULES.md). M5.3 will extend the same policy model to multiple fragments and per-fragment material passes.
