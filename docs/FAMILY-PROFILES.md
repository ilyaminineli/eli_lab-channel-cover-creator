# M5.1 — Family Profile Model

## Purpose

A family profile is an editable, serialisable description of a visual material grammar. It is not a layout preset and does not automatically alter layers, image treatments, palette or typography when selected.

M5.1 defines the model and project lifecycle. M5.2 will implement family-specific source/material permissions; M5.3 will connect family profiles to composition behaviour.

## Built-in identities

| ID | Name | Primary relationship |
|---|---|---|
| \`archive-plate\` | Archive Plate | Source fragment, plate geometry, annotation and negative space |
| \`collage\` | Collage | Authentic fragments, juxtaposition, repetition, interruption and material contact |
| \`document\` | Document | Documentary evidence, verified captions, provenance and page/index structure |

Profiles share a schema, not a shared visual template. Colour, density, mood and roughness are not family identifiers.

## Profile schema

Every profile includes:

- \`schemaVersion\`, \`id\`, \`name\`, \`profileVersion\`
- \`thesis\` and editable \`rationale\`
- \`source\`: preferred source kinds, fidelity, multiplicity, preservation, provenance and reconstruction policy
- \`framing\`: framing modes, reversible crop and aspect-ratio defaults
- \`composition\`: perceptual relationships, soft preferences and allowed departures
- \`typography\`: semantic roles, optionality and permitted relationships
- \`palette\`: source-led colour approach and relationships, not a fixed hex palette
- \`materials\`: permitted treatments, treatments to avoid by default and source-surface preservation
- \`metadata\`: factual requirements, optional on-cover fields, prohibited fabrications and automatic-render policy
- \`locks\`: default invariants and creator-overridable dimensions
- \`mutation\`: source, composition and material dimensions plus mode intent
- \`technical\`: recoverability, provenance and thumbnail-size checks
- \`examples\` and editable \`authorNotes\`

## Project model

Each project stores:

\`\`\`json
{
  "schemaVersion": 1,
  "primaryFamily": "archive-plate",
  "secondaryFamily": null,
  "hybridNote": "",
  "projectNotes": "",
  "profiles": {
    "archive-plate": { "id": "archive-plate", "...": "editable profile snapshot" },
    "collage": { "id": "collage", "...": "editable profile snapshot" },
    "document": { "id": "document", "...": "editable profile snapshot" }
  }
}
\`\`\`

All three profile snapshots travel with the project. This means a project-specific edit to one family survives switching to another family and survives a JSON round-trip. A future change to built-in defaults must not silently rewrite already stored project snapshots.

The primary family is the project's governing material logic. The secondary family is optional and records a deliberate hybrid, not an automatic blend. If both IDs are the same, the secondary is cleared. \`hybridNote\` explains the relationship; it does not silently modify either profile.

## Editing and migration

The editor provides primary/secondary family selection, an editable project rationale, a hybrid/project note and an advanced JSON editor for the active profile. Profile edits are validated and saved in the project's normal JSON snapshot and undo/redo history.

Older projects with no family model migrate to Archive Plate metadata by default because the reference project and EXP-002 selected that family. Migration does not rebuild or restyle the user's existing layers, text, source image or colour choices.

Unknown project-level fields are left outside the family model and remain part of the project snapshot. Unknown profile fields are retained during normalisation so forward-compatible profile extensions are not discarded.

## Boundaries

M5.1 does not yet:
- enforce source/material permissions;
- alter composition or rendering when a family is selected;
- prevent a user from violating a profile's soft preferences;
- generate family-aware variations;
- rank families or candidates;
- implement perceptual or virality scores.

These belong to later milestones. The profile is descriptive and editable at this stage; enforcement must remain explicit and reversible.


## M5.2 — Source and material enforcement

The profile's source and material fields now drive the image and texture controls. The current editor has one artwork source layer; image treatment and contrast are stored on that layer for later multi-fragment expansion.

### Source records

An imported file retains the original data URL in project state and records filename, MIME type, byte size, last-modified timestamp, intrinsic pixel dimensions, a creator-declared source kind and a provenance/context note. Source kind is a declaration, not an image classifier. Legacy projects without file-level details are marked `unrecorded-legacy`; no origin, date or authorship is invented.

Image filters are applied only during drawing. Cover/contain fitting and positioning clip the display viewport; the stored original is not rewritten. Source records are part of the image layer and survive JSON save/load and undo/redo.

### Effective material policy

The profile's source/material fields include:
- `source.acceptedKinds`: categories the creator may declare for the source.
- `materials.sourceImageTreatments`: supported source-image filters.
- `materials.allowSourceContrast`: whether the contrast control can affect the source.
- `materials.overlayTextures`: allowed whole-canvas overlays.
- `materials.imageFits`: permitted contain/cover framing modes.
- `materials.recommendedImageFit`: a recommendation, never an automatic restyle.
- `materials.cropMustBeExplicit`: under Document, scaling beyond a contained source is clamped until Crop to frame is explicitly selected.

Hybrid rules use the **intersection** of both families' permissions. A secondary family can tighten source/material handling, but cannot silently weaken Document's source-fidelity restrictions.

| Family | Source filters | Contrast | Recommended fit | Global texture overlays |
|---|---|---|---|---|
| Archive Plate | Source, monochrome | Allowed | Crop to frame | None |
| Collage | Source, monochrome, duotone, invert | Allowed | Crop to frame | None |
| Document | Source only | Locked | Fit entire source | None |

These permissions are policy, not visual presets. Choosing a family does not rewrite image position, scale, fit, filter or palette. A prohibited existing filter is suspended at render time; its saved selection remains in the project and returns if the creator chooses an allowed family or records an explicit override.

Global grain/grid/contour overlays are not permitted by default in any family because the renderer applies them to the entire canvas, not individual source fragments. This would violate Collage's per-fragment material logic and can fabricate surface qualities for Archive Plate or Document. Per-fragment material passes are deferred until the renderer can address source layers independently.

### Explicit material override

A creator can request an override, but it becomes active only when its reason contains at least eight characters. The reason is stored in the project. Overrides enable the currently supported filters/overlays and source-kind declarations; they never alter or replace the embedded original image.

### Legacy projects

Old projects keep existing filter, contrast and texture choices. When a legacy project uses a non-neutral material setting and has no override record, migration marks that choice as an override and records that it needs review. New projects start without a global texture overlay. This avoids silently damaging old compositions while making the departure visible.


## M5.3 — Fragment instances

A source asset and a fragment instance are different objects. The source registry retains the original data URL and source record once. Every image layer refers to it with `sourceId`. Duplicates share the same source asset but have independent transforms, crop, role, note, layer order and—under Collage—material settings. The project stores both the asset registry and the fragment layer instances; decoded Image objects remain runtime-only.


## M5.4 — Family-aware composition relationships

Profiles now define `composition.relationshipActions` and `composition.roleLabels`. Role keys remain portable (`primary`, `supporting`, `detail`, and where supported `repeated`), while labels carry family context. Relationship actions are intersected for hybrid projects.

| Family | Relationship actions |
|---|---|
| Archive Plate | Focus/detail, contextual pair, juxtaposition |
| Collage | Juxtaposition, repetition, overlap, collision, sequence |
| Document | Overall/detail, sequence, contact strip, juxtaposition |

The shared layer model records `compositionRelation`, `relationTargetId`, `relationshipGroupId`, `relationshipOrder` and `relationshipNote`. These fields reference stable fragment layer IDs, not pixel copies.

The relationship inspector applies editable arrangements:
- **Focus/detail** and **overall/detail** place a smaller detail instance over the selected primary/overall frame.
- **Contextual pair** and **juxtaposition** position two frames side by side.
- **Sequence** places the selected frame adjacent to its target.
- **Repetition** requires both instances to reference the same source asset.
- **Overlap** and **collision** create intentional intersections and move the selected fragment above its target in z-order.
- **Contact strip** arranges all image fragments in an ordered group with equal frame heights and source-preserving contain fitting.

Operations do not alter the source registry or bake materials into images. Geometry remains independently editable after application. Locked fragments cannot be repositioned; contact-strip requires every image fragment to be unlocked.

Relationship diagnostics are structural observations/constraints, not a quality score. They can report a missing target, a disallowed family relationship, source mismatch for repetition, multiple/no primary roles, expected overlap that no longer intersects, or an ostensibly side-by-side pair that now overlaps substantially. They do not infer the correct reading or universal eye path.


## M5.5 — Perceptual comparison and relationship-aware studies

A study captures the current editable composition as its parent. Applying a candidate does not discard the parent or comparison set; the creator can restore the captured arrangement during the session.

Candidate sets retain stable seeded order. The atlas does not sort by a composite score or assign an automatic winner. Each candidate records its parent, active family combination, exact before/after mutations and preserved source identities, fragment IDs, editable text, factual metadata and family selection.

Relationship studies use the M5.4 composition policy. Hybrid studies expose only the intersection of primary and secondary relationship actions. Repetition is offered only for instances sharing one source asset; locked fragments cannot be rearranged. Each relation mutation records the selected and target fragment IDs, previous and proposed relation, position, dimensions, role, z-order, bounded gap/scale/offset and the purpose of the experiment.

The board supports pin, exclude/reinstate, remix, apply and restore-parent. Per-candidate creator notes remain separate from relationship structure diagnostics and technical text-overflow/safe-margin checks. Candidates can be inspected at 1280 × 720, 320 × 180 and 160 × 90; these are inspection conditions, not quality grades. Review prompts include small-scale survival, figure/ground, grouping, hierarchy, balance/tension, material reading and promise/context.

Browser acceptance remains pending; automated checks cover deterministic generation, family intersections, source invariants, mutation records and study actions.
