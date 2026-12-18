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


## M5.3 — Multiple fragments and per-fragment materials

The editor separates **source assets** from **fragment instances**. A source asset stores one embedded original and its provenance record. One or more fragment layers reference it using a stable `sourceId`. Duplicating a fragment creates a new editable instance that shares the same asset; it does not duplicate or alter original bytes.

Each fragment stores its own stable layer ID, role (primary/supporting/detail/repeated), note, position, dimensions, scale, focal position, fit and crop viewport. Where the active family permits, it also stores image treatment, contrast and a surface simulation. Fragments remain ordinary editable layers: they can be selected on the canvas or in the layer list, moved, reordered, duplicated and removed.

Multiple local image files can be imported in one action. Each creates an independent source asset and fragment instance. Project JSON stores each original data URL once in the source registry and stores layer references separately. Decoded runtime images are rebuilt on load and are not serialised.

### Per-fragment material rules

- **Collage:** each fragment can independently select Source, Photocopy simulation or Source-specific grain simulation, subject to the existing image-filter/contrast rules. Grain is seeded and clipped to that fragment's visible source-image rectangle. Photocopy is a labelled renderer-filter simulation.
- **Archive Plate:** source material treatment remains consistent across image fragments. Framing and position are independently editable; filter and contrast are shared.
- **Document:** source-only appearance and locked contrast remain enforced; factual/source fidelity is not weakened by duplicating or rearranging evidence fragments.
- **Hybrid:** permissions remain the intersection of active profiles. Collage + Document therefore does not gain per-fragment material departures.

These are renderer simulations, not claims of physical paper, toner or film provenance. Source pixels remain untouched.

### Candidate preservation

The existing variation path carries all image fragment layers and asset references into a candidate rather than rebuilding a single placeholder image. This is a preservation fix, not family-aware variation; it does not yet propose fragment mutations or evaluate collage relationships.

### Migration

A legacy single `imageData` project migrates to one source asset and one fragment reference. The original source record and image-layer ID are retained. New project snapshots store originals once under `imageSources`; the legacy top-level `imageData` alias is reconstructed on load for compatibility. Unreferenced assets are pruned only after their final fragment instance is removed.


## M5.4 — Family-aware composition relationships

Each built-in family declares allowed relationship actions and family-specific labels for fragment roles. A hybrid exposes only the intersection of the two relationship-action sets and role keys.

Relationship metadata is attached to fragment instances:
- `compositionRelation`
- `relationTargetId`
- `relationshipGroupId`
- `relationshipOrder`
- `relationshipNote`

Arrangement actions preserve source IDs and asset data. They adjust only editable fragment geometry and, for overlap/detail/collision, z-order. Repetition is accepted only for two instances of the same source asset. Contact-strip is a whole-fragment-set operation; every member receives the same group ID and an explicit order. All frames retain their original source references and use reversible renderer operations.

The relationship inspector also provides diagnostics. A warning may flag a relationship that is no longer geometrically consistent after manual edits. This is an observation, not an instruction to restore a preset; the creator may keep the departure and edit its note.
