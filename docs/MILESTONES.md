# Project milestones

ELI LAB — Channel Cover Creator is a procedural composition instrument for repeatable YouTube video covers. The application should let a creator move between deliberate art direction and controlled generative exploration without losing authorship, editability or provenance.

This roadmap preserves the original M1–M6 plan and extends it with a deeper procedural visual system. Milestones describe intended deliverables and acceptance gates; they are not claims that those features are already implemented.

## M0 — Browser Studio Foundation

**Status: foundation committed; acceptance still provisional.**

A small, framework-free static web application with a 16:9 canvas, editable editorial fields, image upload, layout options, palette and texture settings, seeded variation, project JSON and PNG export.

Deliverables:

- Browser entry point and responsive editor shell.
- Serialisable project state.
- Shared rendering path for preview and export.
- Local image input and no mandatory server dependency.
- Initial procedural layout and texture experiments.

Exit gate:

- App loads locally with no build tooling.
- Preview and exported PNG render the same composition.
- Project JSON can be saved and reopened.
- Known renderer limitations are recorded before M1 is treated as complete.

## M1 — Composition Engine

**Goal:** replace rigid, hand-positioned layout fragments with a coherent composition system.

Deliverables:

- A normalized 1280 × 720 coordinate space with responsive preview scaling.
- Independent objects for headline, subtitle, metadata, image, frames, rules, shapes and decorative elements.
- Bounding boxes, anchor points, margins, safe areas and layer ordering.
- Drag positioning, keyboard nudging, snapping, alignment guides and grid controls.
- Text-fit constraints, line wrapping, maximum line counts and overflow warnings.
- Optical alignment adjustments that can be inspected and overridden.
- Composition families expressed as editable starting arrangements, not hard-coded canvases.

Acceptance:

- Changing title length does not silently clip text or collide with metadata.
- Repositioning one object does not unexpectedly move unrelated objects.
- Every visible object can be selected, hidden, locked and reordered.
- The composition remains legible in the full preview and at reduced thumbnail size.
- Export and preview use the same object model and renderer.

## M2 — Typography Laboratory

**Goal:** turn type into a deliberate, controllable part of the visual instrument.

Deliverables:

- Distinct type roles: display, supporting text, metadata, annotation and micro-label.
- Font selection, local font loading, weight, width, tracking, leading, alignment and optical-size controls where supported.
- Font loading and measurement readiness before export.
- Robust line breaking, text fitting and manual line-break preservation.
- Japanese and mixed-script support, including appropriate fallback stacks and punctuation handling.
- Font provenance and licence notes for bundled or redistributed fonts.
- Typography presets that can be saved independently from composition presets.

Initial type direction:

- Display: Roboto Slab or DM Serif Display as alternatives to test against the supplied cover.
- Supporting text: Inter or Space Grotesk.
- Metadata: IBM Plex Mono.
- The choices must remain editable. No font is mandated as the only identity.

Acceptance:

- No clipped or substituted display fonts in preview/export.
- Japanese titles and metadata render without missing glyphs.
- Optical alignment, tracking and leading remain predictable across supported browsers.
- Type roles can be independently changed without altering unrelated layers.

## M3 — Image Laboratory

**Goal:** make the image area a flexible art-direction surface rather than a single crop slot.

Deliverables:

- Multiple image layers and independent transforms.
- Crop, scale, pan, rotate, flip and focal-point controls.
- Alpha transparency, masks, clipping shapes and image framing.
- Exposure, contrast, saturation, monochrome, duotone and channel adjustments.
- Blend modes and optional foreground/background separation.
- Local asset handling with reusable source files and non-destructive edits.
- Empty image states that remain composed and intentional.

Acceptance:

- Source image data is not destructively overwritten by crop or colour adjustments.
- Image transforms are saved in project state.
- Alpha is preserved where the source and export format support it.
- Large images do not freeze the editor during ordinary interaction.

## M4 — Visual Grammar

**Goal:** define the reusable design language from independent visual rules.

Deliverables:

- A grammar of hierarchy, scale, spacing, alignment, contrast, rhythm, density and negative space.
- Independent shape vocabularies: geometric, organic, typographic, diagrammatic and photographic.
- Rules for balancing text, image and empty space without enforcing one fixed look.
- Layer relationships, grouping, repetition, interruption, asymmetry and deliberate imbalance.
- Composition presets as readable parameter sets, not flattened images.
- A visual audit mode for hierarchy, contrast, safe area and crowded regions.

Acceptance:

- A visual grammar can produce visibly different compositions without changing the content.
- The grammar does not default to one palette, gender code or genre shorthand.
- The system can explain which parameters contributed to a generated arrangement.
- The creator can override every automatic decision.

## M5 — ELI LAB Presets

**Goal:** make established cover designs reusable as editable plates.

Deliverables:

- Save a composition as a named plate with a preview and descriptive notes.
- Save typography, palette, spacing, frame, texture and layout parameters as separate style components.
- Replace title, subtitle, artwork and episode metadata without reconstructing the design.
- Version plates so edits do not silently mutate existing work.
- Duplicate, rename, compare and restore earlier versions.
- A small initial ELI LAB plate library based on creator-approved designs.

Acceptance:

- A saved plate reproduces its composition from structured data.
- Replacing a source image does not reset typography or composition.
- A plate can be copied into another project without hidden external dependencies.
- The original reference artwork remains untouched.

## M6 — Production & Export

**Goal:** make the output reliable enough for actual publishing.

Deliverables:

- PNG export at 1280 × 720 and optional larger working resolutions.
- Export scale, format and quality controls where relevant.
- Preview at 100%, fit-to-stage and reduced thumbnail size.
- Safe-area and edge checks.
- Font readiness and image-readiness checks before export.
- Filename templates based on project and video metadata.
- Batch export of selected variations and saved plates.
- Optional project bundle containing JSON and referenced local assets.

Acceptance:

- Export matches the visible composition.
- The output has exact requested pixel dimensions.
- Transparent layers are handled correctly by the chosen format.
- Export warnings identify clipping, missing assets and unresolved font loading.

## M7 — Procedural Vision Engine

**Goal:** move beyond random arrangement into a generative visual system with its own spatial behaviour.

This is the major creative expansion. Procedural imagery should behave like a designed visual instrument, not a random background generator.

Deliverables:

- Seeded field systems: vector fields, flow lines, contour fields, cellular patterns, Voronoi partitions and layered noise.
- Parameterized geometry: arcs, rings, grids, fractures, repetitions, lattices, ribbons, particles and irregular forms.
- Interference systems: moiré, scanline displacement, phase offsets, registration drift and controlled distortions.
- Composition forces: attraction, repulsion, flow direction, clustering, exclusion zones and text-protection zones.
- Field masks and spatial envelopes that can be shaped by the image or typography.
- Editable field layers with blend, opacity, scale, rotation, density and seed controls.
- Deterministic rendering so identical project state and seed yield identical results.
- Performance tiers: lightweight Canvas 2D by default; GPU/WebGL only where profiling demonstrates a real need.

Acceptance:

- A field can be generated, edited, saved and reproduced from project state.
- Text-protection and image focal zones remain respected by procedural systems.
- Changing one field parameter does not silently regenerate unrelated layers.
- Procedural effects remain optional and can be disabled or removed.
- The result can be exported without a live external service.

## M8 — Material & Signal Laboratory

**Goal:** develop material character and analogue signal behaviour as non-destructive, composable layers.

Deliverables:

- Paper fibres, print grain, ink spread, toner noise, photocopy degradation and halftone screens.
- Film grain, dust, scratches, gate weave, exposure variation and registration offsets.
- Screen-print, risograph-inspired and offset-print layering experiments.
- Signal artefacts: scanlines, chromatic misregistration, low-resolution sampling, compression blocks and waveform-like interference.
- Controls for intensity, scale, frequency, angle, threshold, roughness and layer interaction.
- Preset material recipes that can be combined and tuned.
- Separate controls for surface texture and geometric distortion.

Acceptance:

- Materials can be stacked and individually adjusted.
- Texture does not make important text unreadable.
- Texture parameters are deterministic and survive save/load.
- Effects are not baked into original user artwork.

## M9 — Variation Atlas & Evolution

**Goal:** make controlled variation a first-class creative workflow.

Deliverables:

- Generate 4, 6, 8 or 12 candidates from a single project.
- Variation scopes: composition, typography, image treatment, colour, material, procedural field or all.
- Lock selected layers or parameter groups while varying the rest.
- Mutation strength and diversity controls, from near-neighbour refinements to radical departures.
- Seed lineage: record the parent seed, changed parameter groups and generation settings.
- Select, compare, favourite, duplicate and branch candidates.
- Recombine chosen elements from different candidates without flattening them.
- Preserve candidate history so an interesting direction can be revisited.

Acceptance:

- The same parent state, seed and mutation settings reproduce the same candidate set.
- Locked properties remain unchanged.
- Each candidate can be opened as a fully editable project.
- Variation generation never overwrites the source project.
- Diversity is measurable through changed parameter groups, not only a new random seed.

## M10 — Metadata & Editorial Context

**Goal:** connect the artwork to the video without letting platform metadata dictate the visual composition.

Deliverables:

- Parse YouTube video URLs and extract video IDs.
- Optional YouTube Data API integration for title, description, tags, duration, channel, publish date, statistics and thumbnail URL.
- Public oEmbed fallback for basic title, author and thumbnail information when full API access is unavailable.
- Metadata card with source, retrieval status and fields that were unavailable.
- Separate full platform title from cover headline, subtitle, eyebrow, series label and episode marker.
- Field mapping rules that can be saved per plate.
- Metadata snapshot in the project so a later title change on YouTube does not silently alter an existing cover.
- API key handling that is local-only, excluded from project JSON and never sent to unrelated endpoints.

Reference fixture:

- Video: “さよならもなく — Without Farewell | Chis-A (知声) Original Song”
- Video ID: rVqvWdMbQkU
- Published: 13 November 2026
- Duration: 3:13
- Channel label returned by the source: エリさん
- The long YouTube title is metadata; “さよならもなく” or “WITHOUT FAREWELL” may be the separate editorial cover title.

Acceptance:

- Import never replaces the current cover text without an explicit user action.
- Missing or private metadata is reported, not fabricated.
- API keys are not stored in project files, logs or exported images.
- Metadata can be edited locally after import.
- A project records the source video ID and the metadata snapshot used at creation.

## M11 — Project Library & Provenance

**Goal:** build a durable local archive of plates, source assets, projects and exported variants.

Deliverables:

- Local project library using IndexedDB or an equivalent browser storage layer.
- Search, tags, collections, recent projects and favourites.
- Asset references and integrity checks.
- Project version history and recovery.
- Provenance records for generated layers: source asset, generator, parameters, seed and timestamp.
- Import/export of a portable project bundle.
- Clear storage management and warnings before deleting referenced assets.

Acceptance:

- Projects reopen after browser restart on the same profile.
- Missing assets are identified and can be relinked.
- Project history can restore a previous state.
- Portable bundles work without access to the original browser storage.

## M12 — Quality, Accessibility & Reliability

**Goal:** make the editor dependable across real content, screen sizes and browsers.

Deliverables:

- Unit tests for state serialization, seeded randomness, text fitting and metadata parsing.
- Visual regression fixtures for representative compositions.
- Browser checks for font loading, canvas export, alpha, image decoding and Unicode.
- Keyboard-accessible controls and visible focus.
- Reduced-motion support and readable contrast in the interface.
- Responsive editor layout and mobile preview.
- Performance profiling for large images and dense procedural fields.
- Graceful error handling for failed image imports, invalid project files and API limits.

Acceptance:

- Core editor works offline after the app assets are cached or served locally.
- No loss of project data after invalid input.
- Keyboard users can reach all core editing and export controls.
- Critical workflows pass supported browser tests.
- Failures provide actionable messages rather than silent blank previews.

## M13 — Series & Batch Studio

**Goal:** extend one-off cover creation into a coherent publishing workflow.

Deliverables:

- Create a series from a saved plate and shared style DNA.
- Batch input of titles, subtitles, episode numbers and video metadata.
- Per-item image replacement and manual override.
- Generate a contact sheet for review.
- Export selected or all approved covers with predictable filenames.
- Series-level consistency checks for margins, display type, metadata placement and palette.
- Per-cover exceptions remain possible and editable.

Acceptance:

- A series can be generated without flattening the original plate.
- One changed global style property can be previewed across the series before applying.
- Individual covers can diverge without corrupting the shared series definition.
- Batch export reports exactly which files were created and which failed.

---

## Dependency map

- M1 is the structural prerequisite for the full M2–M9 editing experience.
- M2 and M3 can be developed in parallel after the M1 object model stabilizes.
- M4 builds on M1–M3 and becomes the parameter foundation for M5, M7 and M8.
- M5 depends on serialisable composition, typography and image state.
- M6 should be hardened incrementally and completed against the M1–M5 model.
- M7 and M8 are separate generators that plug into the M1 layer/object model.
- M9 consumes the parameter model from M4, M7 and M8.
- M10 can begin early as a separate metadata adapter; it must remain independent from visual rendering.
- M11 formalizes persistence already introduced by M5 and M6.
- M12 is continuous, with a release gate before M6 and M13 are considered production-ready.
- M13 depends on stable plates, metadata mapping, project persistence and batch export.

## Development rule

A milestone is complete only when its deliverables are implemented, its acceptance criteria are checked, and its limitations are documented. A visual mockup or a list of controls alone does not complete a milestone.
