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
