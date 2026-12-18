const assert = require("node:assert/strict");
const Engine = require("../assets/renderer.js");
const Variation = require("../assets/variation.js");
const base = {
  seed: 4172, palette: "unfixedNight", layout: "editorial", texture: "grain", density: 0.18,
  typeface: "serif", titleScale: 1, imageTreatment: "photo", imageScale: 1, imageX: 50, imageY: 50,
  imageData: "fixture-image-data", title: "さよならもなく", subtitle: "WITHOUT FAREWELL",
  eyebrow: "ELI LAB / ORIGINAL MUSIC VIDEO", creditLine: "知声 (Chis-A) · VoiSona / ORIGINAL SONG",
  metadata: { videoId: "rVqvWdMbQkU" },
};
base.layers = Engine.createDefaultLayers(base);
const opts = { count: 8, mode: "explore", scope: "balanced", strength: 0.45 };
const a = Variation.generateCandidates(base, opts);
const b = Variation.generateCandidates(base, opts);
assert.equal(a.length, 8);
assert.deepEqual(a, b, "same seed and options should reproduce candidates");
assert.equal(new Set(a.map(x => x.state.seed)).size, 8);
for (const c of a) {
  assert.equal(c.state.title, base.title);
  assert.equal(c.state.subtitle, base.subtitle);
  assert.equal(c.state.creditLine, base.creditLine);
  assert.equal(c.state.imageData, base.imageData);
  assert.ok(c.changes.length > 0);
  assert.ok(c.state.layers.some(layer => layer.id === "image-source"));
  assert.ok(!c.state.layers.some(layer => layer.id === "marker"));
}
for (const count of [4,6,8,12]) assert.equal(Variation.generateCandidates(base,{...opts,count}).length,count);
const noImage={...base,imageData:null};
assert.ok(Variation.generateCandidates(noImage,opts).every(x=>!x.changes.includes("image")));
assert.ok(Variation.generateCandidates(base,{...opts,scope:"typography"}).every(x=>x.changes.length===1&&x.changes[0]==="typography"));
console.log("M9 checks passed: deterministic candidate sets, preserved copy/artwork, supported counts and scoped mutations.");
