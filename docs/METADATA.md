# Video Metadata Contract

Metadata supplies editorial context. It must not silently replace the designed cover copy.

## Separate fields

- Platform title: full YouTube title.
- Cover title: designed headline, possibly shortened or translated.
- Subtitle: supporting editorial phrase.
- Eyebrow: series/publication context.
- Credits: performers/production context.
- Optional marker: date, duration, episode or sequence. This remains metadata only and is not automatically rendered on the cover.

## YouTube thumbnail output

The composition remains 16:9. YouTube currently recommends 3840 × 2160 for standard video thumbnails, accepts JPG or PNG, recommends a 16:9 aspect ratio and sets a 640 px minimum video-thumbnail width. The desktop upload limit is 50 MB. The exporter reports the generated PNG size and warns when it exceeds that limit. The editor keeps a 1280 × 720 preview for responsive work and exports at 3840 × 2160 (3×). Check the file size before upload. See [YouTube Help — Add custom thumbnails](https://support.google.com/youtube/answer/72431).

## Source hierarchy

1. YouTube Data API v3 with a user-provided API key.
2. Public oEmbed for basic title, author and thumbnail information.
3. Manual entry.

Show provenance and unavailable fields. Never pretend a failed request succeeded. Store a metadata snapshot so later YouTube edits do not silently mutate an existing project.

## Reference fixture

Retrieved from the user's connected YouTube source on 18 December 2026:

- Title: **さよならもなく — Without Farewell | Chis-A (知声) Original Song**
- Video ID: `rVqvWdMbQkU`
- URL: https://youtu.be/rVqvWdMbQkU
- Channel label returned by source: **エリさん**
- Published: **13 November 2026**
- Duration: **3:13**
- Description: Japanese original song and experimental music video featuring 知声 (Chis-A), performed using VoiSona; the English description frames it as a song about silence after someone disappears without a proper goodbye.
- Credits: Music / MV / Visual Art — Ilya Minin (Eli) / イリヤ・ミニン; Vocal — 知声 (Chis-A) / VoiSona; Special Thanks — Takismana, Dynakyris, Hermann GMDA, TB-303.
- Tags: captured in the project's `metadata.tags` fixture.

## Default cover copy (editorial, not platform metadata)

- Cover title: **さよならもなく**
- Supporting title: **WITHOUT FAREWELL**
- Eyebrow: **ELI LAB / ORIGINAL MUSIC VIDEO**
- Credits: **知声 (Chis-A) · VoiSona / ORIGINAL SONG**
- Marker: **omitted from the cover by design**

## Key handling

Browser-supplied API keys cannot be secret in a static application. Use only on explicit import, exclude keys from project JSON and logs, and recommend HTTP-referrer/API restrictions. Never send keys to unrelated endpoints. A future server proxy is optional and must not be required for local editing/export.
