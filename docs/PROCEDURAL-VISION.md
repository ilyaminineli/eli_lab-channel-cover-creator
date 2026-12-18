# Procedural Vision System

## Position

The procedural layer is not a randomizer and not a library of decorative effects. It is a family of visual processes that can be directed, inspected, repeated, saved and intentionally broken.

The creator remains the art director. The system supplies structures, interactions and surprising combinations; it does not decide what a cover is supposed to mean.

This follows THE UNFIXED as a working philosophy: no visual cue is universal, no one arrangement is the neutral default, and a visual reading is not proof of authorial intent.

## Four connected systems

### 1. Composition grammar

Composition describes relationships:

- hierarchy between display title, supporting title, image and metadata;
- balance, asymmetry, rhythm and negative space;
- repetition, grouping, interruption and contrast;
- anchors, safe regions, margins and alignment;
- foreground, middle ground and background.

The grammar should work with constraints and weighted preferences rather than a fixed template. For example, protect the headline region, let a visual field accumulate toward the right, and keep one deliberate interruption near the frame. The creator can change or remove any rule.

### 2. Spatial fields

A field is a spatial system that influences how generated elements behave.

Candidate field types:

- vector and flow fields for lines, particles, ribbons and directional movement;
- scalar/noise fields for density, brightness, displacement and scale;
- contour fields for topographic lines and pressure maps;
- cellular and Voronoi fields for segmentation and irregular partitions;
- radial, orbital and attractor fields for rings, arcs and clustered marks;
- exclusion fields that reserve calm regions around text or focal images.

Each field should expose its source, seed, scale, intensity, direction, falloff and mask. Multiple fields can be combined, but their contributions must remain understandable.

### 3. Signal and material

A generated structure may be rendered through a material system:

- paper, grain and ink;
- film gate, dust and emulsion;
- halftone, photocopy and print registration;
- scanlines, sampling, interference and signal drift.

Geometry and material must remain separate. A grain effect must not change the underlying shape; a displacement pass must not erase the original image; an analogue treatment must be reversible.

### 4. Evolution and selection

The generator should expose a set of candidates and let the creator select what matters.

A candidate is a project-state mutation with:

- parent project and parent seed;
- changed parameter groups;
- mutation strength;
- random seed;
- resulting preview;
- optional creator notes and rating.

This makes variation a traceable process, not a one-way random button.

## Procedural vocabulary

The following are candidate modules, not mandatory defaults.

| Family       | Visual behaviours                                               | Useful controls                                   |
| ------------ | --------------------------------------------------------------- | ------------------------------------------------- |
| Flow         | directional line fields, streamlines, particle trails           | vector angle, curl, density, length, perturbation |
| Contour      | topographic paths, isobands, nested traces                      | interval, threshold, smoothness, field source     |
| Cellular     | Voronoi cells, cracked surfaces, irregular grids                | site count, jitter, edge width, cell weight       |
| Interference | moiré, phase shifts, scan patterns                              | frequency, phase, angle, amplitude                |
| Orbit        | arcs, rings, eccentric paths, radial clusters                   | centre, radius, eccentricity, repetition          |
| Fracture     | broken grids, discontinuous rules, segmented forms              | break rate, fragment scale, displacement          |
| Particles    | dust, points, specks and directional swarms                     | count, size, distribution, falloff, seed          |
| Type-field   | typographic repetition, clipping, line masks and spacing shifts | source string, repetition, mask, offset           |
| Print        | halftone, stipple, ink spread and registration drift            | screen angle, dot size, threshold, channel offset |
| Film         | gate, grain, dust, scratches and frame marks                    | grain scale, scratch rate, gate offset, opacity   |

A module should not be accepted just because it looks impressive in isolation. It must be composable with a real video title, real cover image and metadata.

## Controlled variation model

Use deterministic pseudo-randomness and explicit parameter groups.

Recommended groups:

1. Layout and spatial relationships.
2. Typography and text geometry.
3. Image crop and treatment.
4. Palette and value structure.
5. Geometry and procedural fields.
6. Material and signal treatment.
7. Metadata visibility and annotation.

Each group has:

- a lock state;
- a mutation range;
- a variation weight;
- a seed contribution;
- a human-readable change summary.

Variation modes:

- **Neighbour:** very small, local mutations.
- **Explore:** moderate changes in one or two selected groups.
- **Remix:** broader recombination while preserving locked groups.
- **Wild:** high mutation across multiple groups, still constrained by legibility and safe areas.

Do not confuse variety with uncontrolled noise. A candidate set should contain meaningful structural differences.

## Style DNA

A saved style plate should be represented as a structured, editable profile, not a screenshot.

Suggested fields:

- composition grammar and constraints;
- role-based type system and font references;
- palette and contrast relationships;
- image frame and masking behaviour;
- geometric vocabulary;
- material stack;
- metadata mapping;
- variation ranges and locked rules.

Style DNA should describe what remains stable across a series and what is allowed to change. It is not a rigid brand template.

## Layer model

Every generated or imported visual element should be a layer with:

- stable ID and human-readable name;
- source type (text, image, shape, field, texture, metadata or group);
- transform and anchor;
- opacity, blend and clipping;
- visibility and lock state;
- generator ID, parameters and seed where procedural;
- provenance for external source assets.

Layer state must be serialisable. Flattening is an export operation, not the primary project representation.

## Rendering strategy

Start with Canvas 2D for deterministic 2D rendering and easy export. Profile the actual workload before moving a generator to WebGL. Keep each visual system behind a renderer interface so a GPU implementation can be introduced without replacing the project model.

Keep render order explicit:

1. background and base field;
2. image and image treatment;
3. geometric and spatial generators;
4. material and signal passes;
5. typography and editorial information;
6. registration, border and export marks.

The order may be changed by the artist, but the initial system should have a predictable default.

## Legibility and composition constraints

Procedural generation must not obscure the content that makes a cover identifiable.

- Maintain explicit text-protection zones.
- Evaluate text contrast against the rendered background, not only the base palette.
- Check title overflow at multiple preview scales.
- Keep edge marks and microtype inside a defined safe region.
- Let the creator override automatic positioning.
- Show when a constraint has been relaxed or violated.

A procedural effect can cross the safe area when intentionally enabled; it should not do so accidentally.

## First expressive experiments

The first distinctive ELI LAB visual field prototypes should include:

1. **Broken registration field** — offset parallel marks and interrupted film-like borders; controllable irregularity.
2. **Topographic signal** — contour lines generated from combined noise and attractor fields.
3. **Orbit / debris system** — sparse arcs, points and fragments with directional density.
4. **Photocopy atmosphere** — layered grain, paper noise, threshold breakup and edge loss.
5. **Type as a spatial object** — repeated, clipped or partially displaced text used as texture behind the readable title.
6. **Image pressure map** — a brightness or edge-derived field that influences particles, contours or halftone density without altering the source image.

These are prototypes to explore, not a prescribed house style. A saved cover may use only one of them, combine several, or use none.

## Non-goals

- Automatically generating a complete cover with no inspectable controls.
- Making every cover look like the same preset with a different title.
- Randomizing all parameters at once without a reproducible seed.
- Treating grain, glitch or noise as a substitute for composition.
- Baking generated effects irreversibly into source images.
- Depending on online image-generation services for the core renderer.
