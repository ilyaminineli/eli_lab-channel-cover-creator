const assert = require("node:assert/strict");
const Engine = require("../assets/renderer.js");
const Variation = require("../assets/variation.js");

const base = {
  seed: 4172,
  palette: "unfixedNight",
  layout: "editorial",
  texture: "grain",
  density: 0.18,
  titleTypeface: "serif",
  supportTypeface: "serif",
  metaTypeface: "mono",
  typeRhythm: "balanced",
  titleScale: 1,
  imageTreatment: "photo",
  imageScale: 1,
  imageX: 50,
  imageY: 50,
  imageData: "fixture-image-data",
  title: "さよならもなく",
  subtitle: "WITHOUT FAREWELL",
  eyebrow: "eli_lab",
  creditLine: "知声 (Chis-A) · VoiSona / ORIGINAL SONG",
  metadata: { videoId: "rVqvWdMbQkU" },
};
base.layers = Engine.createDefaultLayers(base);

const options = { count: 8, mode: "explore", scope: "balanced", strength: 0.45 };
const first = Variation.generateCandidates(base, options);
const second = Variation.generateCandidates(base, options);
assert.equal(first.length, 8);
assert.deepEqual(first, second, "same seed and options must reproduce candidates");
assert.equal(new Set(first.map((item) => item.state.seed)).size, 8);

for (const candidate of first) {
  assert.equal(candidate.state.title, base.title);
  assert.equal(candidate.state.subtitle, base.subtitle);
  assert.equal(candidate.state.eyebrow, base.eyebrow);
  assert.equal(candidate.state.creditLine, base.creditLine);
  assert.equal(candidate.state.imageData, base.imageData);
  assert.ok(candidate.changes.length >= 1);
  assert.ok(candidate.state.layers.some((layer) => layer.id === "image-source"));
  assert.ok(!candidate.state.layers.some((layer) => layer.id === "marker"));
}

for (const count of [4, 6, 8, 12]) {
  assert.equal(
    Variation.generateCandidates(base, { ...options, count }).length,
    count,
  );
}

const neighbours = Variation.generateCandidates(base, {
  ...options,
  count: 6,
  mode: "neighbour",
});
assert.ok(neighbours.every((item) => !item.changes.includes("palette")));
assert.ok(neighbours.every((item) => item.state.layout === base.layout));
assert.ok(neighbours.every((item) => item.state.typeface === base.typeface));
assert.ok(neighbours.every((item) => item.state.imageTreatment === base.imageTreatment));
assert.ok(neighbours.every((item) => item.state.title === base.title));
assert.ok(neighbours.every((item) => item.state.imageData === base.imageData));
assert.ok(neighbours.every((item) => item.state.titleTypeface === (base.titleTypeface || "serif")));
assert.ok(neighbours.every((item) => item.state.typeRhythm === (base.typeRhythm || "balanced")));
const typographic = Variation.generateCandidates(base, {
  ...options, count: 8, scope: "typography", mode: "remix",
});
assert.ok(typographic.every((item) => ["serif", "sans", "condensed", "mono"].includes(item.state.titleTypeface)));
assert.ok(typographic.every((item) => ["serif", "sans", "mono"].includes(item.state.supportTypeface)));
assert.ok(typographic.every((item) => ["mono", "sans"].includes(item.state.metaTypeface)));
assert.ok(typographic.every((item) => ["balanced", "open", "compressed", "offbeat"].includes(item.state.typeRhythm)));
assert.equal(new Set(typographic.map((item) => item.state.typeRhythm)).size, 4);
assert.ok(new Set(typographic.map((item) => item.state.typographicSignature)).size >= 4);

const noImage = { ...base, imageData: null };
assert.ok(
  Variation.generateCandidates(noImage, options).every(
    (item) => !item.changes.includes("image"),
  ),
);
assert.ok(
  Variation.generateCandidates(base, {
    ...options,
    scope: "typography",
  }).every(
    (item) => item.changes.length === 1 && item.changes[0] === "typography",
  ),
);

console.log(
  "M9 checks passed: deterministic candidate sets, gentle Neighbour mode, preserved copy/artwork, supported counts and scoped mutations.",
);
