# Video metadata contract

## Purpose

Video metadata gives the cover editor editorial context. It must not take over the composition or silently replace the artist's chosen cover text.

The application distinguishes:

- **Platform title:** the complete YouTube title.
- **Cover title:** the designed headline, which may be shorter or use another language.
- **Subtitle:** supporting editorial language.
- **Eyebrow / series label:** recurring publication context.
- **Marker:** episode, study or sequence identifier.

## Source hierarchy

1. YouTube Data API v3, when the creator supplies a valid API key and has enabled the API.
2. YouTube oEmbed as a basic public fallback for title, author and thumbnail.
3. Manual entry when no endpoint is available.

A failed request must never be represented as successful metadata import. The editor should show which fields are source-provided, manually edited or unavailable.

## Imported fields

Recommended metadata object:

- videoId
- canonical URL
- title
- description
- tags
- channel title
- published timestamp
- duration
- statistics, when public and returned
- thumbnail URL
- retrieval timestamp
- source and completeness status

The metadata object is a snapshot. A later change to the YouTube video must not silently change an existing cover project.

## Privacy and API key handling

- API keys are used only for the creator's explicit import request.
- Never write an API key into project JSON, exported images, logs or metadata snapshots.
- Prefer HTTP referrer restrictions and API restrictions on the key.
- Never send the key to an unrelated endpoint.
- A static front-end cannot keep a browser-supplied API key secret. Document this limitation clearly.
- If a future server-side proxy is introduced, it must be optional and must not become a requirement for local editing or export.

## Reference fixture

The initial reference video was inspected through the connected YouTube source:

- Full title: **さよならもなく — Without Farewell | Chis-A (知声) Original Song**
- Video ID: **rVqvWdMbQkU**
- URL: https://youtu.be/rVqvWdMbQkU
- Channel label returned by source: **エリさん**
- Published: **13 November 2026**
- Duration: **3:13**
- Description identifies it as a Japanese original song and experimental music video featuring 知声 (Chis-A), performed using VoiSona.
- Credits include Music / MV / Visual Art: Ilya Minin (Eli) / イリヤ・ミニン; Vocal: 知声 (Chis-A) — VoiSona; Special Thanks: Takismana, Dynakyris, Hermann GMDA and TB-303.

The sample is a development fixture. Public counters can change and should be refreshed rather than treated as fixed design metadata.

## Mapping example

Suggested cover fields for this video:

- Cover title: **さよならもなく**
- Alternate cover title: **WITHOUT FAREWELL**
- Eyebrow: **ELI LAB / ORIGINAL MUSIC VIDEO**
- Supporting line: **知声 (Chis-A) · VoiSona**
- Marker: **2026 / ORIGINAL 01**

These are editorial suggestions, not source metadata. The full YouTube title should remain unchanged unless the user explicitly edits it.
