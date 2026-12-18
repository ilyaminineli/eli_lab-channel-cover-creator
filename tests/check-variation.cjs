const assert = require("node:assert/strict");
const Families = require("../assets/family-profiles.js");
const Engine = require("../assets/renderer.js");
const Variation = require("../assets/variation.js");

const base = {
  seed: 4172, palette: "unfixedNight", layout: "editorial", texture: "grain", density: 0.18,
  titleTypeface: "serif", supportTypeface: "serif", metaTypeface: "mono",
  typeRhythm: "balanced", typeComposition: "anchored", titleScale: 1, supportScale: 1,
  imageTreatment: "photo", imageScale: 1, imageX: 50, imageY: 50,
  imageData: "fixture-image-data", title: "さよならもなく", subtitle: "WITHOUT FAREWELL",
  eyebrow: "eli_lab", creditLine: "知声 (Chis-A) · VoiSona / ORIGINAL SONG",
  metadata: { videoId: "rVqvWdMbQkU" },
};
base.layers = Engine.createDefaultLayers(base);

let font = "400 16px sans-serif";
const metricsContext = {
  get font() { return font; },
  set font(value) { font = String(value); },
  measureText(value) {
    const match = font.match(/(\d+(?:\.\d+)?)px/);
    const size = match ? Number(match[1]) : 16;
    let width = 0;
    for (const glyph of Engine.graphemes(String(value))) {
      const code = glyph.codePointAt(0) || 0;
      const wide = (code >= 0x3000 && code <= 0x9fff) ||
        (code >= 0xf900 && code <= 0xfaff) ||
        (code >= 0x3040 && code <= 0x30ff) || code > 0x1f000;
      width += wide ? size : size * 0.55;
    }
    return { width };
  },
};

const options = {
  count: 12,
  mode: "remix",
  scope: "typography",
  strength: 0.65,
  context: metricsContext,
};
const first = Variation.generateCandidates(base, options);
const second = Variation.generateCandidates(base, options);
assert.equal(first.length, 12);
assert.deepEqual(first, second, "same seed and metrics must reproduce ranked candidates");
assert.deepEqual(first.map((item) => item.studyIndex), Array.from({ length: 12 }, (_, index) => index + 1));
assert.ok(first.every((item) => item.rank === undefined), "No automatic winner rank");
assert.ok(first.every((item) => !("quality" in item.evaluation) && !("overall" in item.evaluation)));
assert.equal(new Set(first.map((item) => item.state.typeComposition)).size, 6);

const geometricSignatures = new Set(first.map((item) => {
  const title = item.state.layers.find((layer) => layer.id === "title");
  const support = item.state.layers.find((layer) => layer.id === "subtitle");
  return [
    title.x, title.y, title.width, title.style.align,
    support.x, support.y, support.width, support.style.align,
  ].join(":");
}));
assert.ok(
  geometricSignatures.size >= 6,
  "Candidates must differ in geometry, not merely font names",
);

for (const candidate of first) {
  assert.equal(candidate.state.title, base.title);
  assert.equal(candidate.state.subtitle, base.subtitle);
  assert.equal(candidate.state.eyebrow, base.eyebrow);
  assert.equal(candidate.state.creditLine, base.creditLine);
  assert.equal(candidate.state.imageData, base.imageData);
  assert.ok(Array.isArray(candidate.mutations));
  assert.equal(candidate.parentId, "parent-4172");
  assert.ok(Array.isArray(candidate.evaluation.textOverflow));
  assert.ok(Array.isArray(candidate.evaluation.safeAreaContact));
  assert.ok(candidate.changes.includes("typography"));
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
assert.ok(neighbours.every((item) => item.state.layout === base.layout));
assert.ok(neighbours.every((item) => item.state.titleTypeface === base.titleTypeface));
assert.ok(neighbours.every((item) => item.state.typeComposition === base.typeComposition));

const noImage = { ...base, imageData: null };
assert.ok(
  Variation.generateCandidates(noImage, options).every((item) => !item.changes.includes("image")),
);

const broken = Engine.clone(base);
broken.layers = Engine.createDefaultLayers(broken);
const titleLayer = broken.layers.find((layer) => layer.id === "title");
titleLayer.width = 8;
titleLayer.height = 12;
titleLayer.style.fontSize = 110;
titleLayer.style.minFontSize = 90;
const failed = Variation.evaluateCandidate(broken, metricsContext);
assert.ok(failed.textOverflow.includes("title"), "overflow is a technical text-fit diagnostic");
assert.ok(failed.notes.some((note) => note.includes("overflow")));

console.log(
  "M9/M5.5 checks passed: stable seed order, mutation records, technical diagnostics and no automatic ranking.",
);
