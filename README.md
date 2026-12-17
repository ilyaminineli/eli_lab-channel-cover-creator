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

## Run

Open `index.html` in a modern browser, or run `python -m http.server 8000` and visit `http://localhost:8000`.

No build step, framework, remote API or account is required. The editor and export run locally in the browser.

## Features

- 16:9 canvas with 1280 × 720 PNG export.
- Editable title, subtitle, eyebrow and episode marker.
- Local image upload, crop scale and positioning.
- Five procedural layout families and seeded variation.
- Independent palette, type style, alignment, contrast and texture.
- Undo/redo, randomise and reset.
- Save/load serialisable project JSON.
- Uploaded images stay local.

## Architecture

- `index.html` — editor structure.
- `assets/styles.css` — visual system and responsive layout.
- `assets/app.js` — state and interaction.
- `assets/renderer.js` — canvas composition and PNG renderer.

Preview and export consume the same renderer so their output stays consistent.

## Principles for future development

1. Keep project state serialisable and portable.
2. Keep visual parameters independent.
3. Keep seeded procedural generation deterministic.
4. Preserve text legibility and safe areas at actual thumbnail size.
5. Test at full canvas and reduced thumbnail size.
6. Add new composition systems as opt-in modules.
7. Avoid dependencies without a concrete need.

Initial framework-free studio foundation; the system should mature around actual use rather than premature abstraction.
