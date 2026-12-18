# eli_lab — Channel Cover Creator

A local-first procedural cover generator. The default experience is intentionally direct: edit the cover text, optionally add source image(s), generate four alternatives, choose one, and export.

## Quick workflow

1. Edit the cover title and supporting title.
2. Add one or more images, or generate without an image.
3. Press **Generate 4 cover directions**.
4. Choose **Use this cover** on the result that works.
5. Export PNG or JPEG. Further adjustments are optional.

The generator explores composition, typography and colour together using sensible internal defaults. Repeated clicks produce a fresh set. You do not need to adjust seeds, mutation strength, variation scopes or candidate counts.

## Engine and creative direction

The generator remains grounded in [THE UNFIXED](https://github.com/ilyaminineli/eli_lab-unfixed). Its internal engine retains the three visual-family grammars:

- **Archive Plate** — source-faithful image fragments, purposeful plate geometry, restrained annotation and negative space.
- **Collage** — authentic fragments, juxtaposition, visible joins, repetition, interruption and material contrast.
- **Document** — genuine documentary images, verified captions, provenance and page/index/contact-sheet logic.

Source identity, family intersections, fragment relationships, reversible materials, safe-area guidance and perceptual diagnostics remain engine capabilities. They inform generated alternatives without becoming mandatory steps in the default workflow. A closed **Fine-tune / manual controls** panel exposes the existing editor when direct adjustment is actually needed.

No automatic aesthetic score or winner ranking is used. The creator chooses the result.

## Output and persistence

- Live 16:9 composition preview at 1280 × 720.
- PNG and JPEG export at 3840 × 2160, 1280 × 720, 320 × 180 or 160 × 90.
- Local image sources remain embedded in the running project state.
- Undo/redo for manual changes.
- Raw profile JSON editing, portable project bundles, explicit manifests/hashes and batch export are not part of the current product workflow. Project structures and provenance data stay inside the engine.

## Run

Open `index.html`, or serve the directory with `python -m http.server 8000` and visit `http://localhost:8000`.

## Tests

Requires Node.js 18 or later; no third-party packages are required.

```bash
npm test
```

## M6.4 — Quick generator workflow

The default product path is cover text + optional image(s) → one click → four balanced alternatives → choose one → export. Candidate count (4), explore mode, balanced mutation scope and strength are internal defaults. Each run advances the generation seed automatically. Detailed family/material/composition/typography/layer controls remain under **Fine-tune / manual controls**.

Raw profile JSON editing, portable bundles, manifests/hashes and batch export are intentionally deferred; internal project/profile structures are not part of the default user workflow.
