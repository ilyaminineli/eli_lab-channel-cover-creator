# eli_lab — Channel Cover Creator

A local-first procedural composition studio for eli_lab YouTube video covers. It is an editable visual instrument, not a locked thumbnail template.

## Creative direction

The system is grounded in [THE UNFIXED](https://github.com/ilyaminineli/eli_lab-unfixed), particularly M4 — Image and Perception Atlas. It distinguishes source structure, perceptual organisation, interpretation and artistic judgement.

The studio is family-first, not template-first. Its three visual families are distinct material grammars:

- **ARCHIVE PLATE** — source-faithful image fragments, plate geometry, restrained annotation and purposeful negative space.
- **COLLAGE** — authentic fragments, juxtaposition, visible joins, repetition, interruption and material contrast.
- **DOCUMENT** — genuine documentary images, verified captions, provenance and page/index/contact-sheet logic.

A family is not a colour preset, a fixed layout or an emotional tone. Hybrid work is allowed. See [docs/PROCEDURAL-VISION.md](docs/PROCEDURAL-VISION.md) for the full material rules and variation policy.

## Current implementation

- Browser-based 16:9 composition editor, 1280 × 720 preview and 3840 × 2160 PNG export for YouTube.
- Independently editable composition layers with stable IDs, ordering, visibility and locks.
- Canvas selection, drag positioning, keyboard nudging, numeric geometry and alignment actions.
- Grid and edge snapping, selected-object guides and text-fit/overflow warnings.
- Deterministic seeded composition geometry and dark chromatic palettes combining mineral yellow, violet, teal and warm oxide.
- Candidate-first variations: 4/6/8/12 alternatives, Neighbour/Explore/Remix/Wild modes, scoped mutations and one-click application. **These controls are not yet family-aware.**
- Role-based typography: Display, Supporting and Details with Japanese kinsoku wrapping and line-fit checks. Roles are semantic; they are not a mandatory headline/translation/credits stack.
- Existing variation evaluator measures fit, hierarchy, spacing, safe bounds, density and structural difference. These are provisional diagnostics; its composite ranking is not an artistic quality measure and is slated for redesign.
- Brand spelling is preserved exactly as `eli_lab`.
- Minimal baseline rendering: flat colour fields and no default gradient/glow system.
- 4K export reports file size and warns when a PNG exceeds YouTube's desktop upload limit.
- Reference project defaults from `さよならもなく — Without Farewell | Chis-A (知声) Original Song`.
- Editable cover text remains separate from full platform metadata.
- Project JSON save/load and undo/redo.

## Run

Open `index.html`, or serve the directory with `python -m http.server 8000` and visit `http://localhost:8000`.

## Tests

Requires Node.js 18 or later; no third-party packages are required.

```bash
npm test
```

## Development

The current app is an early composition/typography instrument. Do not interpret its default layout, palette or current ranking model as the final creative direction.

Next work is to implement family profiles and family-aware mutation rules before extending perceptual evaluation. The evaluator should present technical checks and contextual observations separately; it must not define one universal best cover, eye path or viral style.

See [docs/MILESTONES.md](docs/MILESTONES.md), [docs/PROCEDURAL-VISION.md](docs/PROCEDURAL-VISION.md), and [docs/METADATA.md](docs/METADATA.md).