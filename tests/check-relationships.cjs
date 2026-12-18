const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const Families = require("../assets/family-profiles.js");
const Fragments = require("../assets/fragments.js");

const makeImage = (id, sourceId, x, y, width = 360, height = 260, extra = {}) => ({
  id, name: id, type: "image", sourceId, x, y, width, height,
  visible: true, locked: false, opacity: 1,
  imageScale: 1, imageFit: "cover", imageX: 50, imageY: 50,
  fragmentRole: "supporting", fragmentNote: "",
  compositionRelation: "independent", relationTargetId: null,
  relationshipGroupId: null, relationshipOrder: 0, relationshipNote: "",
  fragmentMaterial: "source", ...extra,
});
const makeFamily = (id, secondary = null) => {
  let model = Families.createProjectModel(id);
  if (secondary) model = Families.setSecondaryFamily(model, secondary);
  return model;
};
const baseLayers = () => [
  { id: "background", name: "Background", type: "rect", x: 0, y: 0, width: 1280, height: 720, visible: true, locked: true },
  makeImage("image-source", "source-a", 120, 120),
  makeImage("fragment-2", "source-b", 620, 150),
  makeImage("fragment-3", "source-a", 220, 420, 240, 180),
  { id: "title", name: "Title", type: "text", x: 60, y: 40, width: 400, height: 90, visible: true, locked: false },
];

// Family-specific relationship actions and their hybrid intersection.
const archive = Fragments.getCompositionPolicy(makeFamily("archive-plate"));
const collage = Fragments.getCompositionPolicy(makeFamily("collage"));
const document = Fragments.getCompositionPolicy(makeFamily("document"));
assert.deepEqual(archive.allowed, ["independent", "focus-detail", "contextual-pair", "juxtaposition"]);
assert.deepEqual(collage.allowed, ["independent", "juxtaposition", "repetition", "overlap", "collision", "sequence"]);
assert.deepEqual(document.allowed, ["independent", "overall-detail", "sequence", "contact-strip", "juxtaposition"]);
assert.equal(archive.roleLabels.primary, "Primary source");
assert.equal(collage.roleLabels.repeated, "Repeated motif");
assert.equal(document.roleLabels.primary, "Overall view");
assert.equal(archive.allowedRoles.includes("repeated"), false);

const collageDocument = Fragments.getCompositionPolicy(makeFamily("collage", "document"));
assert.deepEqual(collageDocument.allowed, ["independent", "juxtaposition", "sequence"]);
assert.equal(collageDocument.allowedRoles.includes("repeated"), true);
const archiveDocument = Fragments.getCompositionPolicy(makeFamily("archive-plate", "document"));
assert.deepEqual(archiveDocument.allowed, ["independent", "juxtaposition"]);
assert.equal(archiveDocument.allowedRoles.includes("repeated"), false);

// Applying a relationship returns a new layer array and leaves the source project untouched.
let layers = baseLayers();
const before = Fragments.clone(layers);
let result = Fragments.applyRelationship(layers, {
  selectedId: "fragment-2", targetId: "image-source",
  relation: "juxtaposition", policy: collage, gap: 28,
});
assert.deepEqual(layers, before);
let selected = result.layers.find(layer => layer.id === "fragment-2");
let target = result.layers.find(layer => layer.id === "image-source");
assert.equal(selected.compositionRelation, "juxtaposition");
assert.equal(selected.relationTargetId, "image-source");
assert.equal(selected.relationshipNote, "");
assert.equal(selected.fragmentRole, "supporting");
assert.equal(target.relationshipGroupId, selected.relationshipGroupId);
assert.equal(Fragments.rectangleIntersection(selected, target).ratio, 0);
assert.equal(selected.width, 360, "side-by-side arrangement preserves the existing frame size");
assert.equal(selected.height, 260);

// Collage overlap and collision create real frame intersections and explicit z-order.
result = Fragments.applyRelationship(layers, {
  selectedId: "fragment-2", targetId: "image-source",
  relation: "overlap", policy: collage, note: "Cross the two source fields deliberately.",
});
selected = result.layers.find(layer => layer.id === "fragment-2");
target = result.layers.find(layer => layer.id === "image-source");
assert.ok(Fragments.rectangleIntersection(selected, target).ratio > 0.02);
assert.ok(result.layers.indexOf(selected) > result.layers.indexOf(target));
assert.equal(selected.relationshipNote, "Cross the two source fields deliberately.");

result = Fragments.applyRelationship(layers, {
  selectedId: "fragment-2", targetId: "image-source",
  relation: "collision", policy: collage,
});
selected = result.layers.find(layer => layer.id === "fragment-2");
target = result.layers.find(layer => layer.id === "image-source");
assert.ok(Fragments.rectangleIntersection(selected, target).ratio > 0.02);
assert.ok(result.layers.indexOf(selected) > result.layers.indexOf(target));

// Archive Plate and Document expose different detail relationships.
result = Fragments.applyRelationship(layers, {
  selectedId: "fragment-2", targetId: "image-source",
  relation: "focus-detail", policy: archive,
});
selected = result.layers.find(layer => layer.id === "fragment-2");
target = result.layers.find(layer => layer.id === "image-source");
assert.equal(selected.fragmentRole, "detail");
assert.equal(target.fragmentRole, "primary");
assert.ok(selected.width < 360 && selected.height < 260);
assert.ok(result.layers.indexOf(selected) > result.layers.indexOf(target));

result = Fragments.applyRelationship(layers, {
  selectedId: "fragment-2", targetId: "image-source",
  relation: "overall-detail", policy: document,
});
assert.equal(result.layers.find(layer => layer.id === "fragment-2").fragmentRole, "detail");
assert.equal(result.layers.find(layer => layer.id === "image-source").fragmentRole, "primary");

// Repetition is allowed only when both instances reference the same source asset.
result = Fragments.applyRelationship(layers, {
  selectedId: "fragment-3", targetId: "image-source",
  relation: "repetition", policy: collage,
});
selected = result.layers.find(layer => layer.id === "fragment-3");
target = result.layers.find(layer => layer.id === "image-source");
assert.equal(selected.sourceId, target.sourceId);
assert.equal(selected.fragmentRole, "repeated");
assert.equal(selected.relationshipGroupId, target.relationshipGroupId);
assert.ok(Fragments.rectangleIntersection(selected, target).ratio > 0.02);
assert.throws(() => Fragments.applyRelationship(layers, {
  selectedId: "fragment-2", targetId: "image-source",
  relation: "repetition", policy: collage,
}), /same source asset/);

// Sequence is pairwise; contact-strip arranges all image fragments as an ordered group.
result = Fragments.applyRelationship(layers, {
  selectedId: "fragment-2", targetId: "image-source",
  relation: "sequence", policy: document,
});
selected = result.layers.find(layer => layer.id === "fragment-2");
target = result.layers.find(layer => layer.id === "image-source");
assert.equal(selected.fragmentRole, "supporting");
assert.equal(Fragments.rectangleIntersection(selected, target).ratio, 0);

result = Fragments.applyRelationship(layers, {
  selectedId: "fragment-2", targetId: "image-source",
  relation: "contact-strip", policy: document,
});
const strip = Fragments.getImageLayers(result.layers);
assert.equal(strip.length, 3);
assert.equal(new Set(strip.map(layer => layer.relationshipGroupId)).size, 1);
assert.deepEqual(strip.map(layer => layer.relationshipOrder), [0, 1, 2]);
assert.ok(strip.every(layer => layer.compositionRelation === "contact-strip"));
assert.ok(strip.every(layer => layer.imageFit === "contain"));
assert.equal(Fragments.rectangleIntersection(strip[0], strip[1]).ratio, 0);
assert.equal(strip[0].fragmentRole, "primary");
const movedStrip = Fragments.clone(result.layers);
movedStrip.find(layer => layer.id === "fragment-2").y += 50;
assert.ok(
  Fragments.analyzeRelationships(movedStrip, makeFamily("document"))
    .some(item => item.code === "contact-strip-drift"),
  "manual strip departures should be visible as an observation, not auto-corrected",
);

// Policy and lock boundaries are enforced by the arrangement API.
assert.throws(() => Fragments.applyRelationship(layers, {
  selectedId: "fragment-2", targetId: "image-source",
  relation: "collision", policy: document,
}), /not available/);
const locked = baseLayers();
locked.find(layer => layer.id === "image-source").locked = true;
assert.throws(() => Fragments.applyRelationship(locked, {
  selectedId: "fragment-2", targetId: "image-source",
  relation: "juxtaposition", policy: collage,
}), /Unlock both/);
const lockedStrip = baseLayers();
lockedStrip.find(layer => layer.id === "fragment-3").locked = true;
assert.throws(() => Fragments.applyRelationship(lockedStrip, {
  selectedId: "fragment-2", targetId: "image-source",
  relation: "contact-strip", policy: document,
}), /Unlock all image fragments/);

// Structural diagnostics do not assign aesthetic scores.
let diagnostics = Fragments.analyzeRelationships(result.layers, makeFamily("document"));
assert.equal(diagnostics.length, 0);
const malformed = Fragments.clone(result.layers);
malformed.find(layer => layer.id === "fragment-2").relationTargetId = "missing-fragment";
malformed.find(layer => layer.id === "fragment-3").fragmentRole = "primary";
diagnostics = Fragments.analyzeRelationships(malformed, makeFamily("collage"));
assert.ok(diagnostics.some(item => item.code === "missing-target"));
assert.ok(diagnostics.some(item => item.code === "multiple-primary"));
const forbidden = Fragments.clone(layers);
const forbiddenLayer = forbidden.find(layer => layer.id === "fragment-2");
forbiddenLayer.compositionRelation = "collision";
forbiddenLayer.relationTargetId = "image-source";
diagnostics = Fragments.analyzeRelationships(forbidden, makeFamily("document"));
assert.ok(diagnostics.some(item => item.code === "family-relation"));
const mismatch = Fragments.clone(layers);
const repeatLayer = mismatch.find(layer => layer.id === "fragment-2");
repeatLayer.compositionRelation = "repetition";
repeatLayer.relationTargetId = "image-source";
diagnostics = Fragments.analyzeRelationships(mismatch, makeFamily("collage"));
assert.ok(diagnostics.some(item => item.code === "repetition-source"));

// Duplicating a fragment starts a new, independent relation record.
const duplicated = Fragments.duplicateFragment(layers, "image-source", 8);
const copy = duplicated.find(layer => layer.id === "fragment-8");
assert.equal(copy.compositionRelation, "independent");
assert.equal(copy.relationTargetId, null);
assert.equal(copy.relationshipGroupId, null);

// Relationship metadata survives source/project migration and JSON serialization.
const persisted = Fragments.normalizeProjectSources({
  imageSources: { "source-a": { dataUrl: "data:image/png;base64,ONE" } },
  layers: result.layers,
  primarySourceId: "source-a",
});
const roundTrip = Fragments.normalizeProjectSources(JSON.parse(JSON.stringify(persisted)));
assert.deepEqual(roundTrip.layers, persisted.layers);
assert.equal(roundTrip.layers.find(layer => layer.id === "fragment-2").compositionRelation, "contact-strip");

// App integration: family gating, action and diagnostics are wired to visible controls.
const app = fs.readFileSync(path.join(__dirname, "..", "assets", "app.js"), "utf8");
const html = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");
assert.ok(app.includes("CoverFragments.getCompositionPolicy(state.familyProfile)"));
assert.ok(app.includes("CoverFragments.applyRelationship"));
assert.ok(app.includes("CoverFragments.analyzeRelationships"));
assert.ok(app.includes("pushHistory();\n      state.layers = result.layers;"));
for (const id of [
  "fragmentRelationship", "fragmentRelationshipTarget", "fragmentRelationshipNote",
  "applyFragmentRelationship", "relationshipDiagnostics",
]) assert.ok(html.includes('id="' + id + '"'), "M5.4 control missing: " + id);
console.log("M5.4 checks passed: family relationship policy, deterministic arrangements, source/role invariants and diagnostics.");
