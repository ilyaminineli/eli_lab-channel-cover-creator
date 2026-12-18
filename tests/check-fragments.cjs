const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const Families = require("../assets/family-profiles.js");
const Fragments = require("../assets/fragments.js");
const Renderer = require("../assets/renderer.js");
const Variation = require("../assets/variation.js");

const archive = Families.createProjectModel("archive-plate");
const collage = Families.setPrimaryFamily(archive, "collage");
const document = Families.setPrimaryFamily(archive, "document");

let policy = Families.getEffectiveMaterialPolicy(archive);
assert.equal(policy.perFragmentTreatment, false);
assert.deepEqual(policy.allowedFragmentMaterials, ["source"]);
policy = Families.getEffectiveMaterialPolicy(collage);
assert.equal(policy.perFragmentTreatment, true);
assert.deepEqual(policy.allowedFragmentMaterials, ["source", "photocopy", "grain"]);
policy = Families.getEffectiveMaterialPolicy(document);
assert.equal(policy.perFragmentTreatment, false);
assert.deepEqual(policy.allowedFragmentMaterials, ["source"]);
policy = Families.getEffectiveMaterialPolicy(Families.setSecondaryFamily(collage, "document"));
assert.equal(policy.perFragmentTreatment, false);
assert.deepEqual(policy.allowedFragmentMaterials, ["source"]);

const assets = {
  "source-1": {
    dataUrl: "data:image/png;base64,ONE",
    sourceRecord: Families.createSourceRecord({fileName:"one.png",kind:"creator-artwork",width:1920,height:1080}),
  },
  "source-2": {
    dataUrl: "data:image/png;base64,TWO",
    sourceRecord: Families.createSourceRecord({fileName:"two.png",kind:"photograph",width:1200,height:1600}),
  },
};
const base = {
  projectVersion: 3,
  title: "Fragments", subtitle: "", eyebrow: "eli_lab", creditLine: "",
  titleScale: 1, imageScale: 1, imageX: 50, imageY: 50, imageFit: "cover",
  layout: "editorial", alignment: "left", imageTreatment: "photo", texture: "none", density: 0,
  palette: "unfixedNight", accent: "#d8d17d", titleTypeface: "serif", supportTypeface: "serif",
  metaTypeface: "mono", typeRhythm: "balanced", supportScale: 1,
  titleTrackingAdjust: 0, supportTrackingAdjust: 0, metaTrackingAdjust: 0,
  contrast: 1, seed: 4172,
  imageData: assets["source-1"].dataUrl, imageSources: assets, primarySourceId: "source-1",
  familyProfile: collage,
};
base.layers = Renderer.createDefaultLayers(base);
const primary = base.layers.find(layer => layer.id === "image-source");
primary.sourceId = "source-1";
primary.fragmentRole = "primary";
primary.fragmentMaterial = "source";
const secondary = Fragments.createFragmentLayer(
  base.layers, "source-2", {x:360,y:160,width:460,height:350}, Renderer.makeLayer,
);
secondary.fragmentRole = "supporting";
base.layers.splice(base.layers.indexOf(primary)+1,0,secondary);

assert.equal(Fragments.getImageLayers(base.layers).length,2);
assert.equal(Fragments.getSelectedImageLayer(base.layers, secondary.id).sourceId,"source-2");

const duplicateLayers = Fragments.duplicateFragment(base.layers, "fragment-2");
const duplicate = duplicateLayers.find(layer=>layer.id==="fragment-3");
assert.equal(duplicate.sourceId,"source-2","duplicate references the original asset instead of copying it");
duplicate.imageTreatment = "mono";
duplicate.fragmentMaterial = "grain";
secondary.imageTreatment = "photo";
assert.equal(duplicate.imageTreatment,"mono");
assert.equal(secondary.imageTreatment,"photo");
assert.equal(assets[duplicate.sourceId].sourceRecord.fileName,"two.png");

const withoutSecond = Fragments.removeFragment(duplicateLayers,"fragment-2");
assert.ok(withoutSecond.some(layer=>layer.id==="fragment-3"));
assert.deepEqual(
  Object.keys(Fragments.pruneImageSources(assets,withoutSecond)).sort(),
  ["source-1","source-2"],
);
const withoutLastRef = Fragments.removeFragment(withoutSecond,"fragment-3");
assert.deepEqual(
  Object.keys(Fragments.pruneImageSources(assets,withoutLastRef)),
  ["source-1"],
);

// Legacy single-image projects migrate to one source asset and one image layer reference.
const legacy = Fragments.normalizeProjectSources({
  imageData: "data:image/png;base64,LEGACY",
  layers: [{
    id:"image-source",name:"Artwork",type:"image",x:10,y:20,width:300,height:200,
    sourceRecord:{kind:"video-frame",fileName:"legacy.png",provenanceStatus:"file-metadata-recorded"},
  }],
});
assert.equal(legacy.primarySourceId,"source-1");
assert.equal(legacy.imageSources["source-1"].dataUrl,"data:image/png;base64,LEGACY");
assert.equal(legacy.imageSources["source-1"].sourceRecord.fileName,"legacy.png");
assert.equal(legacy.layers[0].sourceId,"source-1");
assert.equal(legacy.layers[0].fragmentRole,"primary");

// Earlier single-image data paired with a placeholder still hydrates into an image fragment.
const legacyPlaceholder = Fragments.normalizeProjectSources({
  imageData: "data:image/png;base64,PLACEHOLDER",
  layers: [{
    id:"image-placeholder",name:"Image placeholder",type:"placeholder",
    x:20,y:30,width:300,height:200,
  }],
});
assert.equal(legacyPlaceholder.layers[0].id,"image-source");
assert.equal(legacyPlaceholder.layers[0].type,"image");
assert.equal(legacyPlaceholder.layers[0].sourceId,"source-1");

// Asset and fragment counters remain monotonic after deleting their latest active instance.
assert.equal(Fragments.nextSourceId({}, 5), "source-5");
assert.equal(Fragments.nextFragmentNumber([], 8), 8);
const highIdCopy = Fragments.duplicateFragment([primary], "image-source", 8)
  .find((layer) => layer.id === "fragment-8");
assert.ok(highIdCopy);

// Multi-image variation candidates preserve every layer and source reference.
const candidates = Variation.generateCandidates(base,{
  count:4,mode:"explore",scope:"composition",strength:0.45,
});
for(const candidate of candidates){
  const images=candidate.state.layers.filter(layer=>layer.type==="image");
  assert.equal(images.length,2,"variation must not collapse the source set to one image");
  assert.deepEqual(images.map(layer=>layer.sourceId).sort(),["source-1","source-2"]);
  assert.deepEqual(Object.keys(candidate.state.imageSources).sort(),["source-1","source-2"]);
}

const app=fs.readFileSync(path.join(__dirname,"..","assets","app.js"),"utf8");
const renderer=fs.readFileSync(path.join(__dirname,"..","assets","renderer.js"),"utf8");
const variation=fs.readFileSync(path.join(__dirname,"..","assets","variation.js"),"utf8");
const html=fs.readFileSync(path.join(__dirname,"..","index.html"),"utf8");
assert.ok(app.includes("CoverFragments.normalizeProjectSources"));
assert.ok(app.includes("CoverFragments.duplicateFragment"));
assert.ok(app.includes("CoverFragments.pruneImageSources"));
assert.ok(app.includes("state.imageSources[sourceId] = { dataUrl, sourceRecord }"));
assert.ok(app.includes("delete serializable.imageData"));
assert.ok(app.includes("await applyImage(dataUrl, file)"));
assert.ok(renderer.includes("state.loadedImages[sourceId]"));
assert.ok(renderer.includes('activeMaterial === "grain"'));
assert.ok(variation.includes("CoverRenderer.clone(source.layers)"), "Variations must preserve the complete authored layer stack, including manually edited fragments");
for(const id of ["imageInput","duplicateFragment","fragmentMaterial","fragmentRole","fragmentNote","fragmentSelectionSummary"]) {
  assert.ok(html.includes('id="'+id+'"'),"M5.3 UI missing "+id);
}
assert.ok(html.includes('multiple'));
console.log("M5.3 checks passed: multiple embedded sources, independent fragment instances, per-fragment materials and candidate preservation.");
