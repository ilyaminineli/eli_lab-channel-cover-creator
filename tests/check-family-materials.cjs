const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const Families = require("../assets/family-profiles.js");
require("../assets/renderer.js");

const model = Families.createProjectModel("archive-plate");
let policy = Families.getEffectiveMaterialPolicy(model);
assert.deepEqual(policy.allowedImageTreatments, ["photo", "mono"]);
assert.deepEqual(policy.allowedOverlayTextures, ["none"]);
assert.equal(policy.allowSourceContrast, true);
assert.equal(policy.recommendedImageFit, "cover");
assert.equal(policy.overrideActive, false);

const collageModel = Families.setPrimaryFamily(model, "collage");
policy = Families.getEffectiveMaterialPolicy(collageModel);
assert.deepEqual(policy.allowedImageTreatments, ["photo", "mono", "duotone", "invert"]);
assert.deepEqual(policy.allowedOverlayTextures, ["none"]);
assert.equal(policy.allowSourceContrast, true);

const documentModel = Families.setPrimaryFamily(model, "document");
policy = Families.getEffectiveMaterialPolicy(documentModel);
assert.deepEqual(policy.allowedImageTreatments, ["photo"]);
assert.equal(policy.allowSourceContrast, false);
assert.equal(policy.recommendedImageFit, "contain");
assert.equal(policy.cropMustBeExplicit, true);

// Hybrid permissions use intersection, never a union that weakens source rules.
let hybrid = Families.setSecondaryFamily(Families.setPrimaryFamily(model, "archive-plate"), "document");
policy = Families.getEffectiveMaterialPolicy(hybrid);
assert.deepEqual(policy.allowedImageTreatments, ["photo"]);
assert.equal(policy.allowSourceContrast, false);
assert.deepEqual(policy.allowedSourceKinds, ["video-frame"]);

hybrid = Families.setSecondaryFamily(Families.setPrimaryFamily(model, "archive-plate"), "collage");
policy = Families.getEffectiveMaterialPolicy(hybrid);
assert.deepEqual(policy.allowedImageTreatments, ["photo", "mono"]);
assert.equal(policy.allowSourceContrast, true);

// A requested override is inert until its explanation is long enough.
policy = Families.getEffectiveMaterialPolicy(documentModel, true, "short");
assert.equal(policy.overrideActive, false);
assert.equal(policy.overrideNeedsReason, true);
policy = Families.getEffectiveMaterialPolicy(documentModel, true, "Intentional duotone study");
assert.equal(policy.overrideActive, true);
assert.ok(policy.allowedImageTreatments.includes("invert"));
assert.equal(policy.allowSourceContrast, true);
assert.ok(policy.allowedOverlayTextures.includes("grain"));

// Source records preserve real file metadata and clearly mark unknown legacy provenance.
const source = Families.createSourceRecord({
  fileName: "frame_01.png", mimeType: "image/png", byteSize: 12800,
  width: 1920, height: 1080, lastModified: 1766000000000,
  kind: "video-frame", sourceNote: "Frame exported from the original edit.",
});
assert.equal(source.fileName, "frame_01.png");
assert.equal(source.width, 1920);
assert.equal(source.height, 1080);
assert.equal(source.retention, "embedded-original");
assert.equal(source.provenanceStatus, "file-metadata-recorded");
assert.equal(Families.validateSourceKind("video-frame", policy), true);
const legacySource = Families.createSourceRecord({ width: 800, height: 600 });
assert.equal(legacySource.kind, "unclassified");
assert.equal(legacySource.fileName, "");
assert.equal(legacySource.provenanceStatus, "unrecorded-legacy");
assert.equal(legacySource.retention, "embedded-original");

// A project-specific profile edit changes enforcement.
const edited = Families.updateProfile(documentModel, "document", {
  materials: { sourceImageTreatments: ["photo", "mono"], allowSourceContrast: true },
});
policy = Families.getEffectiveMaterialPolicy(edited);
assert.deepEqual(policy.allowedImageTreatments, ["photo", "mono"]);
assert.equal(policy.allowSourceContrast, true);

const rendererPath = path.join(__dirname, "..", "assets", "renderer.js");
const renderer = fs.readFileSync(rendererPath, "utf8");
assert.ok(renderer.includes("policy.allowedImageTreatments.includes(requestedTreatment)"));
assert.ok(renderer.includes("policy.allowSourceContrast"));
assert.ok(renderer.includes("policy.allowedOverlayTextures.includes(mode)"));
assert.ok(renderer.includes('fit === "contain"'));
const app = fs.readFileSync(path.join(__dirname, "..", "assets", "app.js"), "utf8");
assert.ok(app.includes("CoverFamilies.getEffectiveMaterialPolicy"));
assert.ok(app.includes("CoverFamilies.createSourceRecord"));
assert.ok(app.includes("familyMaterialOverrideReason"));
assert.ok(app.includes("materialPolicy, ...serializable"));
assert.ok(app.includes("await applyImage(dataUrl, file)"));
assert.ok(app.includes('"unrecorded-legacy"'));
assert.ok(app.includes('texture: "none"'));

const html = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");
for (const id of [
  "imageFit", "imageFitHint", "sourceIntegrity", "sourceKind", "sourceKindHint",
  "sourceNote", "imageTreatmentHint", "contrastHint", "textureHint",
  "familyMaterialOverride", "familyMaterialOverrideReason", "familyMaterialPolicySummary",
]) {
  assert.ok(html.includes('id="' + id + '"'), "Source/material UI is missing " + id);
}
assert.ok(html.includes('value="contain">Fit entire source'));
console.log("M5.2 checks passed: family material policy, hybrid intersection, override reasoning, source provenance and reversible rendering.");
