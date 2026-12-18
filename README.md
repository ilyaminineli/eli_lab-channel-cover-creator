# eli_lab — Channel Cover Creator

A local-first procedural composition studio for eli_lab YouTube video covers. It is an editable visual instrument, not a locked thumbnail template.

## Current implementation

- Browser-based 16:9 composition editor and 1280 × 720 PNG export.
- Independently editable composition layers with stable IDs, ordering, visibility and locks.
- Canvas selection, drag positioning, keyboard nudging, numeric geometry and alignment actions.
- Grid and edge snapping, selected-object guides and text-fit/overflow warnings.
- Deterministic seeded composition geometry and reusable dark chromatic palettes.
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
