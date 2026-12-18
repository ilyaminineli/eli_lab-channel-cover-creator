# Procedural Vision System

The procedural layer is a family of directed, inspectable and reproducible visual processes—not a randomizer or a decorative-effects menu. THE UNFIXED informs the system: visual meanings are contextual, no singular palette or arrangement is inherently neutral, and authorship stays with the artist.

## Systems

### Composition grammar

Hierarchy, balance, asymmetry, rhythm, negative space, grouping, interruption, anchors, margins and safe regions. Use editable constraints and weighted preferences, not fixed template rules.

### Spatial fields

Vector/flow fields, scalar noise fields, contours, cellular/Voronoi partitions, radial/orbital attractors and exclusion fields. Each field exposes source, seed, scale, intensity, direction, falloff and masks.

### Signal and material

Paper, grain, ink, film gate, dust, emulsion, halftone, photocopy, scanlines, sampling, interference and signal drift. Geometry and material are separate non-destructive passes.

### Evolution

Each candidate records parent project/seed, mutation groups, mutation strength, random seed, output preview and creator notes. Candidate generation must not overwrite the source project.

## Procedural vocabulary

| Family       | Behaviour                             | Controls                             |
| ------------ | ------------------------------------- | ------------------------------------ |
| Flow         | streamlines, ribbons, particle trails | vector angle, curl, density, length  |
| Contour      | topographic paths, isobands           | interval, threshold, smoothness      |
| Cellular     | Voronoi cells, cracked surfaces       | site count, jitter, edge width       |
| Interference | moiré, phase shifts, scan patterns    | frequency, phase, angle, amplitude   |
| Orbit        | arcs, rings, radial clusters          | centre, radius, eccentricity         |
| Fracture     | broken grids and fragments            | break rate, scale, displacement      |
| Particles    | dust, points, directional swarms      | count, size, distribution, falloff   |
| Type-field   | repeated/clipped typography           | source string, spacing, mask, offset |
| Print        | halftone, stipple, registration drift | screen angle, dot size, threshold    |
| Film         | grain, scratches, gate and dust       | scale, rate, offset, opacity         |

## Controlled variation

Parameter groups: layout; typography; image treatment; palette; geometry/fields; material/signal; metadata visibility. Each group has lock, mutation range, weight, seed contribution and a human-readable change summary.

Modes: **Neighbour** (small local mutations), **Explore** (one/two groups), **Remix** (recombine while respecting locks), **Wild** (high mutation under legibility constraints). Diversity should be structural, not merely a different seed or a swapped typeface. Candidate sets are ranked by fit, hierarchy, spacing, safe bounds, density and geometric distinctiveness.

## Candidate evaluation

Candidate evaluation is not a font-name comparison. It reads text geometry and assigns a transparent, inspectable score:

- **Fit:** auto-fit result, overflow, line limits and minimum role sizes.
- **Hierarchy:** display/supporting/details scale ratios.
- **Rhythm:** measured space between title, supporting line and credit.
- **Safety:** text bounds against the canvas safe margin.
- **Density:** actual line width relative to its available measure.
- **Distinctiveness:** nearest-neighbour distance across title/supporting geometry, alignment, fitted sizes and structural arrangement. Typeface names contribute only a small part of this distance.

The score ranks candidates for comparison; it does not replace visual judgement. Candidate sets retain source text and artwork. Typographic studies explore anchored, offset, stacked, counterpoint, centered and loose arrangements. These are starting relationships, not immutable templates.

## Style DNA

Saved plates are structured profiles containing composition constraints, type roles/font references, palette relationships, image framing, geometric vocabulary, material stack, metadata mapping, variation ranges and locked rules. Style DNA describes what persists and what may change; it is not a rigid brand template.

## Layer model

Each element has stable ID, name, source type, transform, anchor, opacity, blend/clipping, visibility/lock, generator/parameters/seed and asset provenance. Project state is serialisable. Flattening occurs only at export.

## Rendering order

1. Background/base field.
2. Image and image treatment.
3. Geometry/spatial generators.
4. Material/signal passes.
5. Typography/editorial information.
6. Registration/border/export marks.

Canvas 2D first. WebGL is considered only after profiling establishes a real need.

## Typography as composition

Typography is organized by semantic role rather than a single global font control:

- **Display:** the primary title; carries the strongest scale and weight contrast.
- **Supporting:** translation or secondary phrase; distinct from the display role but subordinate in scale.
- **Details:** eyebrow and credit information; compact, quiet and consistently aligned.

The system offers a few curated rhythms instead of a desk full of tracking and leading sliders. Balanced is the neutral baseline; Open increases breathing room; Compressed tightens the block; Offbeat introduces controlled asymmetry. Every rhythm preserves role hierarchy, minimum sizes, line-count limits, readable contrast and safe bounds.

Mixed Japanese/Latin copy uses grapheme-aware wrapping, language-aware word segmentation and Japanese kinsoku rules: closing punctuation and small kana do not begin a line, while opening brackets do not end one. Autofit may reduce size only to a declared role minimum; overflow remains visible rather than silently clipping.

Variation mutates role combinations and typographic rhythm as a coherent system. Neighbour makes micro-adjustments; Explore and Remix can change face pairings and rhythm; Wild can push contrast further. None may rewrite editorial text or silently violate the role constraints.

The visual language stays minimal: flat colour fields, deliberate negative space, hierarchy and rhythm. Keep the brand spelling exactly `eli_lab`; do not uppercase or restyle the identifier. Gradients, glow, bevels and decorative effects are not default variation dimensions. The palette is chromatic but not gender-coded: deep neutral surfaces with restrained mineral, violet, teal and oxide relationships.

## Composition constraints

Maintain text-protection and focal zones; evaluate contrast against rendered pixels; test title fit at reduced scale; keep microtype/edge marks in safe regions; allow manual overrides; report relaxed constraints. Effects may intentionally break a safe region, but never accidentally.

## First eli_lab experiments

1. Broken registration field.
2. Topographic signal from noise and attractors.
3. Orbit/debris system with directional density.
4. Photocopy atmosphere with threshold breakup.
5. Type as spatial object behind readable title.
6. Image pressure map influencing field density without changing the source image.

These are experiments, not required house style.

## Non-goals

- Opaque one-click complete-cover generation.
- Same preset with only a changed title.
- Unseeded global randomization.
- Noise/glitch as a substitute for composition.
- Destructive baking into source artwork.
- Online image generation as a core renderer dependency.
