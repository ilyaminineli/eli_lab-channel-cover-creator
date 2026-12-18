# eli_lab — Channel Cover Creator

A local-first procedural composition studio for eli_lab YouTube video covers. It is an editable visual instrument, not a locked thumbnail template.

## Current implementation

- Browser-based 16:9 composition editor, 1280 × 720 preview and 3840 × 2160 PNG export for YouTube.
- Independently editable composition layers with stable IDs, ordering, visibility and locks.
- Canvas selection, drag positioning, keyboard nudging, numeric geometry and alignment actions.
- Grid and edge snapping, selected-object guides and text-fit/overflow warnings.
- Deterministic seeded composition geometry and dark chromatic palettes combining mineral yellow, violet, teal and warm oxide.
- Candidate-first variations: 4/6/8/12 alternatives, gentle Neighbour refinements, broader Explore/Remix/Wild modes, scoped mutations and one-click application.
- Role-based typography: Display, Supporting and Details with Balanced/Open/Compressed/Offbeat rhythms, Japanese kinsoku wrapping and line-fit checks.
- Typographic variation evaluation: scores actual block geometry, fit, hierarchy, spacing, safe bounds, density and structural difference—not only font pairings.
- Brand spelling is preserved exactly as `eli_lab`.
- Minimal visual grammar: flat chromatic colours and dark surfaces; no gradient/glow effect system.
- 4K export reports file size and warns when a PNG exceeds YouTube's desktop upload limit.
- Real project defaults from the eli_lab reference video “さよならもなく — Without Farewell | Chis-A (知声) Original Song”.
- Editable cover title and supporting typography kept separate from full platform metadata.
- Project JSON save/load and undo/redo.

## Run

Open `index.html`, or serve the directory with `python -m http.server 8000` and visit `http://localhost:8000`.

## Tests

Requires Node.js 18 or later; no third-party packages are required.

```bash
npm test
```

## Design principles

The project's philosophical basis is [THE UNFIXED](https://github.com/ilyaminineli/eli_lab-unfixed): visual meanings are contextual; no singular visual formula, palette, or gender code is treated as universal. Procedural variation must remain deterministic, inspectable and editable.

See [docs/MILESTONES.md](docs/MILESTONES.md), [docs/PROCEDURAL-VISION.md](docs/PROCEDURAL-VISION.md), and [docs/METADATA.md](docs/METADATA.md).
