# ELI LAB — Channel Cover Creator

A procedural, browser-based composition studio for ELI LAB YouTube video covers.

The tool is a reusable visual instrument rather than a fixed thumbnail template. Editorial content and visual construction are independent: title, subtitle, image, crop, palette, typography, texture and composition can be adjusted separately, then rendered to a high-resolution PNG.

## Design position

The generator takes its philosophical foundation from [THE UNFIXED](https://github.com/ilyaminineli/eli_lab-unfixed): visual meaning is contextual, perception is not intention, and no single visual formula should be treated as universal.

- No single "correct" template or mandatory visual identity.
- No default neutral palette or gender-coded design vocabulary.
- Independent controls for image, crop, type, contrast, hierarchy and texture.
- Generated variation remains inspectable, reproducible and editable.
- Presets are starting points, not locked styles.

## Current foundation

- Framework-free browser application.
- 16:9 composition with 1280 × 720 export.
- Editable title, subtitle, eyebrow and marker.
- Local image upload and crop controls.
- Multiple layout families, palettes and texture treatments.
- Seeded variation and JSON project export/import.
- Local-first editing and export.

See [Milestones](docs/MILESTONES.md) for the complete M0–M13 roadmap, status and acceptance criteria. See [Procedural Vision System](docs/PROCEDURAL-VISION.md) for the generative visual philosophy and technical vocabulary. See [Video Metadata Contract](docs/METADATA.md) for the YouTube metadata model and reference fixture.

## Run

Open index.html in a modern browser, or run:

```bash
python -m http.server 8000
```

Then visit http://localhost:8000.

No build step, framework, remote API or account is required for local composition and export.

## Architecture

- index.html — editor structure.
- assets/styles.css — visual system and responsive layout.
- assets/app.js — state and interaction.
- assets/renderer.js — canvas composition and PNG renderer.

Preview and export should consume the same renderer so their output remains consistent.

## Development principles

1. Keep project state serialisable and portable.
2. Keep visual parameters independent.
3. Keep seeded procedural generation deterministic.
4. Preserve text legibility and safe areas at actual thumbnail size.
5. Test at full canvas and reduced thumbnail size.
6. Keep presets editable and versioned.
7. Avoid dependencies without a concrete need.

A milestone is complete only when its deliverables are implemented, its acceptance criteria are checked and its limitations are documented.
