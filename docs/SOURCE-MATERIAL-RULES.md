# M5.2 — Source and Material Rules

## Scope

M5.2 connects the editable family profiles to the current source-image renderer. It enforces source/material permissions while keeping all operations reversible. It does not yet implement multi-fragment collage rendering or physical/material synthesis.

## Source preservation

The imported image remains embedded as its original data URL in project state. The renderer applies filters to the draw operation only. It never writes filtered pixels back into the source image.

Each image layer carries a source record:
- file name, MIME type, byte size and last-modified timestamp when available;
- decoded intrinsic width and height;
- creator-declared source kind;
- a freeform provenance/context note;
- retention status (`embedded-original`);
- provenance status, including the explicit `unrecorded-legacy` state for older projects.

Source kind is not inferred from the pixels. The application does not claim to verify authorship, location, date or provenance. A source category outside the active family's accepted set remains recorded and is flagged; it is not silently relabelled.

## Family permissions

| Rule | Archive Plate | Collage | Document |
|---|---|---|---|
| Accepted source kinds | Video frame, creator artwork, photograph, scan | Archive types plus typography and approved fragments | Installation/performance/interface/location/object records and video frame |
| Image filter | Source, monochrome | Source, monochrome, duotone, invert | Source only |
| Contrast adjustment | Allowed | Allowed | Locked |
| Image fit | Crop or contain | Crop or contain | Contain recommended; crop explicit |
| Whole-canvas grain/grid/contour | Unavailable | Unavailable | Unavailable |

"Source" means the unfiltered source rendering. All filters remain non-destructive renderer operations. Image fit changes the visible viewport relationship, not the embedded original. In Document, `contain` cannot be enlarged past the frame; choose `Crop to frame` before scaling into a crop. This makes crop a deliberate action while preserving the source.

The selected family does not automatically restyle the composition or apply its recommended fit. The policy may suspend a filter that conflicts with the active family, but it retains the selected value in the saved project so switching back or applying an override restores the creator's setting.

## Hybrid policy

Permissions combine by intersection. For example, Archive Plate + Document permits only the source filter, locks contrast and limits source declarations to categories accepted by both profiles. The secondary family can tighten restrictions but cannot broaden them without an explicit override.

## Global texture limitation

The existing texture renderer draws one canvas-wide pass. It cannot yet target each image fragment independently. Grain, grid and contour overlays are therefore blocked by the built-in family rules. This is deliberate: a global overlay must not masquerade as source-specific print grain, collage abrasion or documentary surface evidence. A reasoned override remains available for a conscious whole-canvas intervention.

## Override

The override checkbox alone is insufficient. It becomes active only when the reason has at least eight characters. The state and reason are saved in project JSON and undo/redo. The override changes renderer permissions; it does not mutate source pixels, erase provenance or invent documentary facts.

## Backward compatibility

Projects created before M5.2 retain their saved treatment, contrast and texture settings. When those settings depart from the new family policy and the project has no previous override field, migration records them as a legacy override with a review note. New projects default to no global texture overlay. Projects without recorded source-file details receive an `unrecorded-legacy` source record; missing metadata is never guessed.
