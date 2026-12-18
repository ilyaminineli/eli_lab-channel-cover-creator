# Project milestones

This roadmap preserves the original M0–M13 structure. The active creative direction is family-first: ARCHIVE PLATE, COLLAGE and DOCUMENT are distinct material grammars grounded in THE UNFIXED / M4. Implementation status describes what exists in code; a documented direction is not considered implemented until its controls, persistence and acceptance checks work.

## M0 — Browser Studio Foundation

**Status: implemented; basic checks pass.** Static web application, serialisable state, local image import, shared preview/export renderer, initial layout and procedural rendering foundations.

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

**Status: implemented foundation; browser acceptance remains in progress.** Three semantic roles (Display, Supporting, Details) have independent Japanese-capable font-family fallbacks; four curated rhythms (Balanced, Open, Compressed, Offbeat) control hierarchy, weight, tracking, leading and supporting-text offset. Mixed Japanese/Latin wrapping uses grapheme and word segmentation, kinsoku line-start/line-end rules, role-specific line limits and auto-fit/overflow reporting.

Remaining: real-browser font metrics, font-loading fallback tests, optical alignment review, role optionality per family, and saved family-aware type systems. Display/Supporting/Details are semantic roles, not a mandatory title stack. The cover title, translation and credit line may be omitted or rearranged when the artwork calls for it.

## M3 — Image Laboratory

Multiple image layers, non-destructive crop/transform, focal point, alpha masks, frame geometry, colour adjustments, blending and reusable local assets.

Family-aware requirements:
- Preserve source files and their provenance.
- Store reversible crop/tonal/image-treatment parameters.
- Keep the original source available beside derived previews.
- Permit one image, selected details, contact strips and multiple fragments as distinct source relations.
- Do not reconstruct missing documentary or subject content.

## M4 — Visual Grammar

Hierarchy, grouping, figure/ground, contour completion, overlap, depth cues, cue conflict, framing, negative space, density, contrast, asymmetry, interruption and contextual reading.

Acceptance: expose preferences as editable constraints; permit deliberate violations; distinguish technical failures from perceptual trade-offs; avoid universal eye-path or cultural-reading assumptions.

## M5 — eli_lab Visual Families & Style DNA

**M5.1 status: implemented foundation; browser acceptance remains in progress.** Archive Plate, Collage and Document are versioned, editable profile snapshots stored in each project JSON. The editor supports primary/secondary family selection, hybrid/project notes, project-specific rationale edits and an advanced validated JSON profile editor. Existing compositions are not automatically restyled when the family changes.

**M5.2 status: implemented foundation; browser acceptance remains in progress.** Family profiles govern accepted source-kind declarations, image-filter permissions, contrast, image fitting and texture overlays. Hybrid permissions use intersection. Original image bytes remain embedded and unmodified; per-layer source records retain file metadata and provenance notes. Material overrides require a recorded reason.

**M5.3 status: implemented foundation; browser acceptance remains in progress.** Source assets are stored once with provenance and can be referenced by multiple editable fragment layers. Multi-file import, independent transforms/crops, role and notes, duplication/removal, per-fragment Collage filters and source-specific grain/photocopy simulations are implemented. Variations preserve the full source-fragment set.

**M5.4 status: implemented foundation; browser acceptance remains in progress.** Family profiles define relationship actions and role labels. The relationship inspector gates actions by the primary/secondary family intersection. Applying a relation creates editable geometry and stable target/group metadata for focus/detail, contextual pair, overall/detail, juxtaposition, repetition, overlap, collision, sequence and contact-strip arrangements. Diagnostics report structural mismatches without producing artistic scores.

**M5.5 status: implemented foundation; browser acceptance remains in progress.** The atlas creates parented comparison studies in stable seeded order without a composite score or automatic winner. Candidates record exact parameter/layer mutations, family context, preserved source/text/metadata invariants and technical text-fit/safe-margin diagnostics. Relationship studies propose only actions allowed by the primary/secondary family intersection and record the relation, target, before/after geometry and z-order, and reason. The study board supports pin, exclude/reinstate, remix, apply and restore-parent actions, with previews at 1280 × 720, 320 × 180 and 160 × 90. Creator notes remain perceptual observations, separate from technical diagnostics.


M5.5 acceptance checks:
- Candidate sets reproduce from the same parent state and seed, in generation order.
- No composite artistic quality score or automatic winner rank is presented.
- Every candidate identifies its parent, family, preserved invariants and exact changed parameters/layers.
- Relationship studies use the active family/hybrid intersection and preserve source asset and fragment IDs.
- Repetition requires two instances of the same source asset; locked fragments cannot be rearranged.
- Relationship alternatives record selected/target IDs, prior/new relation, geometry, z-order and reason.
- Creator can pin, exclude/reinstate, remix, apply and restore the original parent without discarding the study.
- Each candidate can be inspected at 1280 × 720, 320 × 180 and 160 × 90.
- Technical text-fit/safe-margin diagnostics remain separate from creator-authored perceptual notes and relationship observations.
- Browser interaction and visual acceptance remain a separate release check.

The three editable family profiles live in [FAMILY-PROFILES.md](FAMILY-PROFILES.md) and `assets/family-profiles.js`. Source/material permissions are enforced by M5.2/M5.3, and composition relationship actions are family-gated by M5.4.

The families are not colour palettes or layout presets:
- **ARCHIVE PLATE:** genuine source fragment; source fidelity; purposeful plate geometry; sparse editable annotation; room for negative space; no invented archive marks or routine image distress.
- **COLLAGE:** source-faithful fragments; juxtaposition, repetition, interruption, visible joins and material contrast; density ranges from sparse to crowded; roughness is purposeful rather than decorative.
- **DOCUMENT:** genuine documentary evidence; accurate captions and provenance; conservative image treatment; page/index/contact-sheet organisation; no invented facts or fake institutional styling.

Family is a starting material grammar, not a rigid layout, palette, mood or emotional register. Hybrid work is allowed, named and reversible. Each profile must record source rules, composition relations, typography optionality, palette relationships, permitted materials, factual locks, mutation ranges and examples.

Exit checks:
- Project model stores all three editable profile snapshots with schema/version identity.
- Primary and optional secondary family selections are serialisable.
- Profile rationale, author notes and full profile JSON edits survive save/load and undo/redo.
- Legacy projects migrate to Archive Plate metadata without rebuilding layers.
- Creator can select and switch families without losing layers or source assets.
- Each family stores and enforces source/material permissions.
- Source assets and fragment instances have separate stable IDs; duplicates share one source asset.
- Multi-file import creates distinct source assets and provenance records.
- Each fragment has independent framing, position, role and note.
- Collage supports per-fragment material filters and clipped, seeded grain simulation.
- Archive Plate and Document retain shared/source-preserving material policy.
- Removing a fragment preserves a source while any instance still references it.
- Project migration and variation candidates preserve all source and fragment references.
- Each family defines relationship actions and role labels; hybrid actions use intersection.
- Relationships store target fragment IDs, group identity, order and creator note.
- Applying a relationship changes editable geometry/z-order, not source pixels or asset identity.
- Repetition requires shared source identity; contact strips retain group/order metadata.
- Relationship diagnostics distinguish family constraints from perceptual observations without ranking artistic quality.
- Forbidden treatments are suspended at render time without deleting saved settings or mutating the source.
- Global textures are unavailable where the renderer cannot apply them per fragment.
- Material-rule overrides require a recorded reason and remain reversible.
- Legacy material choices are retained and explicitly marked for review.
- A hybrid records primary and secondary logic.
- Existing projects migrate without being destructively restyled.

## M6 — Production & Export

**M6.1 status: implemented; browser acceptance remains pending.** The editor exports PNG (lossless) and JPEG (quality adjustable from 60–100%, default 92%). Both formats use the same renderer and wait for fonts. Output MIME type is validated, filenames match the actual format and selected dimensions, and file sizes are reported with a format-neutral 50 MB warning.

**M6.2 status: implemented; browser acceptance remains pending.** The working canvas remains 1280 × 720. Live reduced proofs render at exact 320 × 180 and 160 × 90 dimensions from the same 1280 × 720 composition space. They are full-frame, uncropped and exclude editor selection/grid/snap overlays. The editor view's overlays are explicitly distinguished from clean export proofs. PNG and JPEG export can target 3840 × 2160, 1280 × 720, 320 × 180 or 160 × 90; the chosen dimensions are reflected in the filename and status.

**M6.3 status: implemented; browser acceptance remains pending.** Archive Plate recommends a 6% text inset, Collage 3%, and Document 5%. Hybrid projects use the larger inset so the shared safe region respects both family grammars. The project may override the recommendation from 0–20% in half-point steps. A live guide and technical contact report inspect visible text-layer bounds only. Image/background bleed is not treated as a violation, and no layout is automatically moved or scored.

**M6.4 status: implemented; browser acceptance remains pending.** The default workflow is now a one-click generator: cover text plus optional image → four balanced alternatives → choose one → export. The generator fixes sensible internal defaults for count, mode, scope and strength, advances its seed on each run, and keeps family/source/material rules inside the engine. Manual family, source, composition, typography and layer controls remain available under the closed Fine-tune panel. Raw profile JSON editing and project-bundle workflows are not exposed.

**Deferred / not in the current product workflow:** portable bundles, explicit manifests/hashes and batch export. Internal project/profile structures remain implementation details; the default generator does not ask the creator to manage them.
- M6.5 — Batch export: only after portable bundles and per-project export settings are stable.

M6.1 acceptance:
- PNG and JPEG export at exactly 3840 × 2160 from the same authored state.
- PNG remains lossless; JPEG quality control is an export setting and does not mutate project composition.
- JPEG quality is clamped to 60–100%; the selected value is shown next to the slider.
- Browser encoder MIME type is validated before download.
- Filename extension matches actual output format.
- File size is reported and the 50 MB warning is format-neutral.
- Font readiness is awaited before either format renders.

M6.2 acceptance:
- Working canvas uses 1280 × 720 coordinates.
- Clean full-frame proofs use exact 320 × 180 and 160 × 90 backing dimensions and update after every composition render.
- Reduced proofs exclude editor selection, grid and snap overlays; their rendering conditions are visible beside the previews.
- Export size selector offers 3840 × 2160, 1280 × 720, 320 × 180 and 160 × 90.
- PNG/JPEG exports use the selected exact dimensions and match the output filename and status.
- Size selection does not alter project state, layer geometry, source assets or variation parent state.
- Browser interaction, small-scale perceptual review and cross-browser encoder acceptance remain a release check.

M6.3 acceptance:
- Archive Plate, Collage and Document carry editable, serialisable technical inset recommendations in their family profiles.
- Hybrid recommendations use the largest inset among active families.
- A per-project 0–20% override is saved in project JSON and restored by undo/redo and project load.
- The visible guide and diagnostic use the same effective inset.
- Only visible text-layer bounds trigger contact warnings; hidden layers are ignored.
- Image and background bleed can remain intentional and does not trigger a warning.
- Variation candidate diagnostics use the same family/hybrid/override policy as the editor.
- Diagnostics are technical observations only; no layer is auto-moved and no artistic score or winner is generated.
- Browser interaction and manual visual acceptance remain a release check.

## M7 — Procedural Vision Engine

Seeded vector/flow fields, contours, cellular/Voronoi partitions, layered noise, orbits, fractures, lattices, ribbons, particles, interference and text-protection/exclusion zones.

Family-aware requirements:
- Generators are available as mechanisms, not automatically activated styling.
- Every field has source, seed, scale, intensity, direction, falloff and masks.
- Preserve/exclude zones can be hard locks or soft preferences.
- Geometry and surface treatments remain separate, non-destructive passes.
- A generator must explain what relation it explores: grouping, rhythm, depth, contour, interruption, density or similar.
- Canvas 2D first; GPU only after profiling.

## M8 — Material & Signal Laboratory

**Direction established; actual source-faithful material stacks remain to be implemented and accepted.**

Non-destructive paper, ink, toner, photocopy, halftone, film grain, dust, scratches, gate weave, scanlines, sampling, compression and registration treatments. Geometry and material remain independent.

Material rules:
- ARCHIVE PLATE: preserve source surface; no default grain, border, bloom, sharpening or colour grade.
- COLLAGE: per-fragment material treatment; seams, paper, print, scan and registration can remain visible when they explain assembly.
- DOCUMENT: retain documentary source appearance; use captions and page structure instead of artificial distress.
- All families: label procedural simulation as simulation; never claim generated texture is physical provenance.

## M9 — Variation Atlas & Evolution

**Status: M5.5 comparison-study foundation implemented; broader family-aware variation and browser perceptual acceptance remain in progress.** Candidate sets now retain seed order, exact mutation records and parent state. Composite scoring/ranking has been removed; text overflow and safe-margin contact are technical diagnostics, while perceptual observations remain creator-authored.

Purpose: explore meaningful alternatives while preserving creator-declared invariants—not maximise candidate count or produce a universal winner.

Each variation declares:
- **Preserve:** source assets, text, factual metadata, primary family or individual layer/material locks.
- **Vary:** the chosen parameters and bounded mutation ranges.
- **Explore:** an explicit departure, controlled violation or secondary-family logic invited by the creator.

Modes:
- **Neighbour:** small local changes within the chosen family.
- **Explore:** meaningful alternatives across one or two relations.
- **Remix:** recombine chosen parts while respecting locks.
- **Wild:** stronger changes, collisions, asymmetry, cue conflict and controlled rudeness; never permission to falsify documentary content or erase source provenance.

Candidate sets must record seed, parent, family, changed groups and a human-readable mutation summary. They must not overwrite their source.

Existing text geometry checks remain useful as **diagnostics**: fit/overflow, line limits, safe-area contact and actual rendered contrast. Pairwise structural difference may help users avoid redundant candidates. Neither becomes a composite artistic quality score or automatic ranking. Present candidates as a comparison board in stable seed order unless the creator chooses another order. Report technical failures separately from perceptual observations.

Perceptual review includes small-scale survival, figure/ground, grouping, hierarchy, balance/tension, material reading and promise/context. No single metric predicts an eye path, satisfaction or virality.

Exit checks:
- Same seed and source state reproduce the same set.
- All locked parameters remain unchanged.
- Each candidate shows its exact mutations and family.
- The creator can pin, exclude, apply, remix and restore without losing the parent.
- No hidden automatic quality winner.
- Every candidate can be inspected at 1280 × 720, 320 × 180 and 160 × 90.

## M10 — Metadata & Editorial Context

YouTube URL parsing; optional YouTube Data API; oEmbed fallback; metadata provenance and snapshots; separate full platform title from designed cover copy; API key excluded from project files. Metadata must not be fabricated or automatically rendered merely because a field exists.

## M11 — Project Library & Provenance

IndexedDB/local project library, search, tags, collections, asset integrity checks, project history, provenance and portable project bundles.

## M12 — Quality, Accessibility & Reliability

Unit and visual-regression tests, Unicode/font/export/browser checks, keyboard accessibility, focus, reduced motion, responsive layout, large-image profiling and recoverable errors.

Evaluation controls must distinguish technical validation, perceptual observation and artistic judgement.

## M13 — Series & Batch Studio

Series from plates, batch metadata/title ingestion, per-item images and overrides, contact sheets, selected/all export and series consistency checks. Consistency means coherent provenance and editorial relationships, not identical cover layouts.

## Dependencies

- M1 is the structural prerequisite for M2–M9.
- M2 typography and M9 variation are active technical work, but family-first M5 and M4's perceptual grammar now govern the next creative implementation.
- M3 image provenance and non-destructive transformations underpin all three families.
- M4 informs M5, M7, M8 and M9.
- M5 must precede family-aware M7–M9 behavior.
- M6 export hardening applies to all families.
- M10 remains separate from rendering.
- M11 consolidates persistence and provenance.
- M12 is continuous and a release gate.
- M13 depends on stable families, metadata mapping, persistence and batch export.

Milestones are complete only when implementation, acceptance checks and limitations are recorded. A mock-up, a document-only direction, or a control without behaviour is not completion.