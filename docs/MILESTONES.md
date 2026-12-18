# Project milestones

The following roadmap preserves the original M1–M6 priorities and expands the procedural direction through M13. Status reflects the current repository state, not intended future features.

## M0 — Browser Studio Foundation

**Status: implemented; basic checks pass.** Static web application, serialisable state, local image import, preview/export renderer, initial layouts and procedural textures.

Exit checks: local launch, preview/export parity, JSON round-trip, no mandatory service dependency.

## M1 — Composition Engine

**Status: implemented foundation; visual/browser acceptance remains in progress.**

Deliverables:

- Normalized 1280 × 720 coordinates.
- Independent layer objects with stable IDs, type, bounds, transforms, opacity, visibility, lock and editable state.
- Layer list, selection, z-order, visibility and lock controls.
- Canvas hit-testing, pointer drag, keyboard nudging and numeric X/Y/W/H controls.
- Alignment actions, grid display, grid/edge snapping and guides.
- Text wrapping, constrained autofit and overflow reporting.
- Composition families can be reapplied as editable layer arrangements.
- Shared renderer for editor preview and PNG export.

Acceptance still needed: browser-level interaction tests; preview/export pixel comparison; robust drag history; overlap and snapping edge cases; manual acceptance at thumbnail scale.

## M2 — Typography Laboratory

**Status: implemented foundation; browser acceptance remains in progress.** Three semantic roles (Display, Supporting, Details) have independent Japanese-capable font-family fallbacks; four curated rhythms (Balanced, Open, Compressed, Offbeat) control hierarchy, weight, tracking, leading and supporting-text offset. Mixed Japanese/Latin wrapping uses grapheme and word segmentation, kinsoku line-start/line-end rules, role-specific line limits and auto-fit/overflow reporting. The Japanese reference title retains a single-line default. Remaining: real-browser font metrics, font-loading fallback tests, optical alignment review and saved type systems.

Font choices use local/system stacks with Japanese-capable fallbacks; no remote font download or bundled font dependency is required. The variation engine explores complementary role combinations and rhythm families rather than exposing a manual typesetting panel.

## M3 — Image Laboratory

Multiple image layers, non-destructive crop/transform, focal point, alpha masks, frame geometry, colour adjustments, blending and reusable local assets.

## M4 — Visual Grammar

Hierarchy, spacing, negative-space rules, density, contrast, asymmetry, geometric and organic vocabularies, editable composition constraints and visual audit tools.

## M5 — eli_lab Presets

Named editable plates, separate style components, image/text replacement, versioning, duplication, comparison and restore.

## M6 — Production & Export

**Status: 4K YouTube video-thumbnail export implemented.** The editor previews at 1280 × 720 and exports 3840 × 2160 PNG, waits for fonts, and warns if the PNG exceeds the 50 MB desktop upload limit. Remaining M6 work: JPG export/quality control, batch export, safe-area audit and portable bundles.

## M7 — Procedural Vision Engine

Seeded vector/flow fields, contours, cellular/Voronoi partitions, layered noise, orbits, fractures, lattices, ribbons, particles, interference and text-protection/exclusion zones. Canvas 2D first; GPU only after profiling.

## M8 — Material & Signal Laboratory

Non-destructive paper, ink, toner, photocopy, halftone, film grain, dust, scratches, gate weave, scanlines, sampling, compression and registration treatments. Geometry and material remain independent.

## M9 — Variation Atlas & Evolution

**Status: structural candidate evaluation implemented; visual acceptance remains in progress.** Candidate generation creates typographic composition studies that alter title/supporting block width, position, alignment, rhythm and spacing—not only font-family pairings. Six arrangements are explored: Anchored, Offset, Stacked, Counterpoint, Centered and Loose.

Each candidate is measured using the browser's loaded font metrics. The evaluator scores fit/overflow, hierarchy, vertical rhythm, safe margins and text density, then adds pairwise structural distinctiveness and ranks the set. Candidate cards expose the quality breakdown and short diagnostic notes. Typography-only generation deliberately cycles through arrangement families so the set does not collapse into near-identical font swaps.

Remaining: human visual review at full and thumbnail scale, perceptual judgement beyond geometric proxies, candidate pin/lock controls, set comparison and recombination/history. Scores are decision support, not an automatic definition of good design.

## M10 — Metadata & Editorial Context

YouTube URL parsing; optional YouTube Data API; oEmbed fallback; metadata provenance and snapshots; separate full platform title from designed cover copy; API key excluded from project files.

## M11 — Project Library & Provenance

IndexedDB/local project library, search, tags, collections, asset integrity checks, project history, provenance and portable project bundles.

## M12 — Quality, Accessibility & Reliability

Unit and visual-regression tests, Unicode/font/export/browser checks, keyboard accessibility, focus, reduced motion, responsive layout, large-image profiling and recoverable errors.

## M13 — Series & Batch Studio

Series from plates, batch metadata/title ingestion, per-item images and overrides, contact sheets, selected/all export and series consistency checks.

## Dependencies

- M1 is the structural prerequisite for M2–M9.
- M2 typography refinement and M9 candidate generation are the active creative priorities; M9 expands as M7/M8 parameter groups become available.
- M2 and M3 can progress independently after the layer model stabilizes.
- M4 informs M5, M7 and M8.
- M6 must be hardened against the M1–M5 model.
- The first M9 pass uses the stable M1 layer model and existing layout/palette/type/material parameters; deeper field and material variation expands as M7/M8 mature.
- M10 remains separate from rendering.
- M11 consolidates persistence introduced earlier.
- M12 is continuous and a release gate.
- M13 depends on stable plates, metadata mapping, persistence and batch export.

Milestones are complete only when implementation, acceptance checks and limitations are recorded. A mock-up or a control without behaviour is not completion.
