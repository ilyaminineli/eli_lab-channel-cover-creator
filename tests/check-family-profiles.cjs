const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const Families = require("../assets/family-profiles.js");

assert.deepEqual(Families.FAMILY_IDS, ["archive-plate", "collage", "document"]);

const model = Families.createProjectModel("archive-plate");
assert.equal(model.schemaVersion, 1);
assert.equal(model.primaryFamily, "archive-plate");
assert.equal(model.secondaryFamily, null);
assert.deepEqual(Object.keys(model.profiles), Families.FAMILY_IDS);

for (const id of Families.FAMILY_IDS) {
  const profile = Families.getProfile(model, id);
  assert.equal(profile.id, id);
  assert.ok(profile.name);
  assert.ok(profile.thesis);
  assert.ok(profile.rationale);
  for (const section of [
    "source", "framing", "composition", "typography", "palette",
    "materials", "metadata", "locks", "mutation", "technical",
  ]) {
    assert.ok(profile[section] && typeof profile[section] === "object", id + " is missing " + section);
  }
  assert.equal(profile.source.preserveOriginal, true);
  assert.equal(profile.source.provenanceRequired, true);
  assert.equal(profile.source.generativeReconstruction, false);
  assert.equal(profile.metadata.renderAutomatically, false);
  assert.ok(Array.isArray(profile.examples));
  assert.ok(Families.validateProfile(profile, id));
}

assert.equal(Families.getProfile(model, "archive-plate").source.multiplicity, "one-dominant-fragment");
assert.equal(Families.getProfile(model, "collage").materials.perFragmentTreatment, true);
assert.equal(Families.getProfile(model, "document").metadata.requiredInProject.includes("verified-factual-captions"), true);

// Safe-area recommendations are profile data; hybrids use the stricter shared inset.
assert.equal(Families.getSafeAreaPolicy(model).insetPercent, 6);
const collageModel = Families.createProjectModel("collage");
assert.equal(Families.getSafeAreaPolicy(collageModel).insetPercent, 3);
const documentModel = Families.createProjectModel("document");
assert.equal(Families.getSafeAreaPolicy(documentModel).insetPercent, 5);
const archiveCollage = Families.setSecondaryFamily(model, "collage");
assert.equal(Families.getSafeAreaPolicy(archiveCollage).insetPercent, 6);
const collageDocument = Families.setSecondaryFamily(collageModel, "document");
assert.equal(Families.getSafeAreaPolicy(collageDocument).insetPercent, 5);
const overridden = Families.getSafeAreaPolicy(collageDocument, 2.5);
assert.equal(overridden.insetPercent, 2.5);
assert.equal(overridden.isOverride, true);
assert.equal(overridden.recommendedInsetPercent, 5);
assert.throws(() => Families.updateProfile(model, "archive-plate", {
  technical: { safeArea: { insetPercent: 21, rationale: "Invalid." } },
}), /safe-area guidance/);

// Built-in templates are copied into the project, not shared mutable references.
const second = Families.createProjectModel("collage");
model.profiles["archive-plate"].rationale = "Edited for this project.";
assert.notEqual(
  Families.getProfile(second, "archive-plate").rationale,
  "Edited for this project.",
);

// Family selection and hybrid metadata are separate from layout state.
let selected = Families.setSecondaryFamily(model, "document");
selected.hybridNote = "Use a documentary caption structure with the Archive Plate source relation.";
selected = Families.setPrimaryFamily(selected, "collage");
assert.equal(selected.primaryFamily, "collage");
assert.equal(selected.secondaryFamily, "document");
selected = Families.setSecondaryFamily(selected, "collage");
assert.equal(selected.secondaryFamily, null);
selected = Families.setSecondaryFamily(selected, "none");
assert.equal(selected.secondaryFamily, null);

// Profile editing keeps unknown project-specific fields and round-trips as JSON.
selected = Families.updateProfile(selected, "collage", {
  rationale: "Sparse source fragments with abrupt interruptions.",
  palette: { projectOverride: "preserve original source colours" },
  authorNotes: "Creator-specific annotation.",
});
assert.equal(selected.profiles.collage.rationale, "Sparse source fragments with abrupt interruptions.");
assert.equal(selected.profiles.collage.palette.projectOverride, "preserve original source colours");
assert.equal(selected.profiles.collage.palette.approach, "source-and-material-led-plural");
assert.equal(selected.profiles.collage.authorNotes, "Creator-specific annotation.");

const restored = Families.normalizeProjectModel(JSON.parse(JSON.stringify(selected)));
assert.deepEqual(restored, selected);
assert.deepEqual(Families.serializeProjectModel(restored), selected);
assert.equal(restored.hybridNote, selected.hybridNote);

const replacement = Families.clone(Families.getProfile(restored, "document"));
replacement.rationale = "A project-specific documentary profile.";
const replaced = Families.replaceProfile(restored, "document", replacement);
assert.equal(Families.getProfile(replaced, "document").rationale, replacement.rationale);
assert.throws(
  () => Families.replaceProfile(replaced, "document", { ...replacement, id: "collage" }),
  /Profile ID cannot be changed/,
);
assert.throws(
  () => Families.updateProfile(replaced, "document", { metadata: null }),
  /Profile section is missing or invalid: metadata/,
);
assert.throws(() => Families.getProfile(replaced, "unknown"), /Unknown family/);

// Legacy projects acquire a default family without losing any existing fields.
const legacy = { title: "さよならもなく", seed: 4172, layers: [{ id: "title" }] };
const migrated = Families.normalizeProjectModel(legacy.familyProfile, "archive-plate");
assert.equal(migrated.primaryFamily, "archive-plate");
assert.equal(migrated.profiles["archive-plate"].name, "Archive Plate");

// The UI exposes selection, project-level hybrid notes and full editable profile JSON.
const html = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");
const app = fs.readFileSync(path.join(__dirname, "..", "assets", "app.js"), "utf8");
assert.ok(html.includes('src="assets/family-profiles.js"'));
for (const id of ["familyPrimary", "familySecondary", "familyRationale", "familyIntent", "familyProfileJson", "applyFamilyProfile", "safeAreaInset", "resetSafeAreaInset", "safeAreaPolicySummary", "safeAreaWarning"]) {
  assert.ok(html.includes('id="' + id + '"'), "Family UI is missing " + id);
}
assert.ok(app.includes("CoverFamilies.normalizeProjectModel"));
assert.ok(app.includes("CoverFamilies.replaceProfile"));
assert.ok(app.includes("familyProfile: CoverFamilies.createProjectModel"));
assert.ok(app.includes("CoverFamilies.getSafeAreaPolicy"));
assert.ok(app.includes("updateSafeAreaDiagnostics"));
console.log("M5.1 checks passed: three editable family profiles, project snapshots, hybrid metadata, JSON round-trip, validation and legacy migration.");
