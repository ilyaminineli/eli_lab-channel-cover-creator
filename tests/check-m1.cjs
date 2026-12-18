const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const Engine = require("../assets/renderer.js");

const state = {
  seed: 4172,
  palette: "unfixedNight",
  layout: "editorial",
  imageData: null,
  imageScale: 1,
  imageX: 50,
  imageY: 50,
  imageTreatment: "photo",
  title: "さよならもなく",
  subtitle: "WITHOUT FAREWELL",
  eyebrow: "eli_lab",
  creditLine: "知声 (Chis-A) · VoiSona / ORIGINAL SONG",
  titleScale: 1,
  alignment: "left",
  typeface: "serif",
};

const first = Engine.createDefaultLayers(state);
const second = Engine.createDefaultLayers(state);
assert.deepEqual(
  first,
  second,
  "same seed and state must create deterministic layer geometry",
);
assert.ok(
  first.length >= 12,
  "default composition should contain independently editable objects",
);
assert.equal(
  new Set(first.map((layer) => layer.id)).size,
  first.length,
  "layer ids must be unique",
);
for (const layer of first) {
  assert.equal(typeof layer.id, "string");
  assert.ok(Number.isFinite(layer.x) && Number.isFinite(layer.y));
  assert.ok(Number.isFinite(layer.width) && layer.width > 0);
  assert.ok(Number.isFinite(layer.height) && layer.height > 0);
  assert.equal(typeof layer.visible, "boolean");
  assert.equal(typeof layer.locked, "boolean");
}
assert.ok(first.some((layer) => layer.id === "title" && layer.type === "text"));
assert.equal(first.find((layer) => layer.id === "title").style.maxLines, 2);
assert.equal(first.find((layer) => layer.id === "subtitle").style.maxLines, 2);
assert.equal(first.find((layer) => layer.id === "creditLine").style.maxLines, 1);
assert.equal(first.find((layer) => layer.id === "title").style.fontFamily, Engine.TYPEFACES.serif);
assert.deepEqual(Engine.TYPE_ROLES.display.faces, ["serif", "sans", "condensed", "mono"]);
assert.ok(Engine.TYPE_RHYTHMS.offbeat.supportOffsetX > 0);
assert.ok(
  first.some(
    (layer) => layer.id === "image-placeholder" && layer.type === "placeholder",
  ),
);
assert.ok(
  first.some(
    (layer) => layer.id === "surface-texture" && layer.type === "texture",
  ),
);
assert.ok(!first.some((layer) => layer.id === "marker"));
assert.ok(!first.some((layer) => layer.id === "specimen-label"));
assert.equal(
  Engine.PALETTES.unfixedNight.bg,
  "#101116",
  "default palette must start from a deep dark surface",
);
assert.equal(
  Engine.PALETTES.unfixedNight.accent,
  "#d8d17d",
  "default palette should use the mineral yellow accent",
);
assert.ok(
  Engine.PALETTES.unfixedNight.secondary.toLowerCase() !==
    Engine.PALETTES.unfixedNight.tertiary.toLowerCase(),
);

const roundTrip = JSON.parse(JSON.stringify(first));
assert.deepEqual(
  Engine.normalizeLayers(roundTrip),
  first,
  "layer state must survive JSON serialization",
);
const duplicated = Engine.normalizeLayers([...first, first[0]]);
assert.equal(
  duplicated.length,
  first.length,
  "normalization must discard duplicate IDs",
);

const titleLayer = first.find((layer) => layer.id === "title");
const fakeContext = {
  font: "",
  measureText(value) {
    const match = this.font.match(/(\d+(?:\.\d+)?)px/);
    const size = match ? Number(match[1]) : 16;
    let width = 0;
    for (const character of Array.from(value))
      width += /[\u3000-\u9fff\uf900-\ufaff]/u.test(character)
        ? size
        : size * 0.56;
    return { width };
  },
};
const fit = Engine.measureTextLayout(fakeContext, titleLayer);
assert.ok(fit.lines.length >= 1);
assert.equal(
  fit.lines.length,
  1,
  "the default Japanese cover title should stay on one line at thumbnail scale",
);
assert.ok(fit.fontSize <= titleLayer.style.fontSize);
const tinyBox = {
  ...titleLayer,
  width: 22,
  height: 18,
  style: { ...titleLayer.style, fontSize: 60, minFontSize: 40 },
};
assert.equal(
  Engine.measureTextLayout(fakeContext, tinyBox).overflow,
  true,
  "text fit should report overflow when minimum size cannot fit",
);

const layerStack = [
  Engine.makeLayer("lower", "Lower", "rect", {
    x: 10,
    y: 10,
    width: 100,
    height: 100,
  }),
  Engine.makeLayer("upper", "Upper", "rect", {
    x: 30,
    y: 30,
    width: 100,
    height: 100,
  }),
];
assert.equal(
  Engine.hitTest(layerStack, 40, 40).id,
  "upper",
  "hit-testing should select the visually topmost overlapping object",
);
assert.equal(Engine.hitTest(layerStack, 15, 15).id, "lower");
assert.equal(Engine.hitTest(layerStack, 500, 500), null);
const wrapContext = {
  measureText(value) { return { width: Array.from(value).length * 10 }; },
};
const japaneseLines = Engine.wrapText(wrapContext, "「さよならもなく、次」", 40);
assert.ok(japaneseLines.every((line) => !/^[、。，．？！）」』】]/u.test(line)));
assert.ok(japaneseLines.every((line) => !/[「『（［]$/u.test(line)));
assert.equal(Engine.graphemes("👩‍🎨").length, 1, "grapheme segmentation must preserve joined emoji");

const calls = [];
const context = new Proxy(
  {
    measureText(value) {
      return { width: String(value).length * 10 };
    },
    save() {},
    restore() {},
    clearRect() {},
    scale() {},
    beginPath() {},
    ellipse() {},
    fill() {},
    stroke() {},
    rect() {},
    clip() {},
    drawImage() {},
    strokeRect() {},
    fillText() {},
    setLineDash() {},
    moveTo() {},
    lineTo() {},
    translate() {},
    rotate() {},
    fillRect() {},
  },
  {
    set(target, property, value) {
      target[property] = value;
      calls.push(property);
      return true;
    },
  },
);
const canvas = { width: 1280, height: 720, getContext: () => context };
const renderState = {
  ...state,
  colors: Engine.PALETTES.unfixedNight,
  layers: first,
  image: null,
};
Engine.render(canvas, renderState, {
  selectedLayerId: "title",
  showGrid: true,
  snapGuides: { x: 640, y: 360 },
});
assert.ok(
  calls.includes("fillStyle") && calls.includes("strokeStyle"),
  "renderer should execute drawing layers and editor overlays",
);

const html = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");
const app = fs.readFileSync(
  path.join(__dirname, "..", "assets", "app.js"),
  "utf8",
);
const rendererSource = fs.readFileSync(path.join(__dirname, "..", "assets", "renderer.js"), "utf8");
const stylesSource = fs.readFileSync(path.join(__dirname, "..", "assets", "styles.css"), "utf8");
for (const id of [
  "layerList",
  "layerX",
  "layerY",
  "layerW",
  "layerH",
  "snapToggle",
  "gridToggle",
  "fitWarning",
  "creditLine",
  "variationResults",
  "variationGallery",
  "randomise",
  "generateAgain",
]) {
  assert.ok(html.includes(`id="${id}"`), `editor is missing ${id}`);
}
assert.ok(
  app.includes('videoId: "rVqvWdMbQkU"'),
  "reference video metadata must remain the project default",
);
assert.ok(html.includes('value="eli_lab"'), "Brand spelling must remain eli_lab");
assert.ok(!html.includes("ELI LAB"));
assert.ok(app.includes('eyebrow: "eli_lab"'), "Application default must preserve eli_lab");
assert.ok(!app.includes("ELI LAB"));
assert.ok(
  app.includes("Without Farewell"),
  "reference video title must be retained in metadata",
);
assert.ok(app.includes('publishedAt: "2026-11-13T11:30:07Z"'), "release date remains metadata");
assert.ok(!html.includes('id="marker"'));
assert.ok(!html.includes("Index / marker"));
assert.ok(!rendererSource.includes("FIG. 01 / SOURCE IMAGE"));
assert.ok(!rendererSource.includes("IMAGE / SOURCE FIELD"));
assert.ok(app.includes("generateVariationSet"));
assert.ok(app.includes('$("variationGallery").hidden = false'));
assert.ok(app.includes("renderVariationStudy"));
assert.ok(app.includes("CoverVariation.generateCandidates(state"), "the quick generator calls the internal evaluation engine");
assert.ok(!app.includes("candidate.evaluation.overall"), "M5.5 must not expose a composite candidate winner score");
assert.ok(!app.includes("candidate.rank"), "M5.5 must not assign automatic candidate ranks");
assert.ok(app.includes("context: metricsContext"));
assert.ok(app.includes('!["marker", "specimen-label"].includes(layer.id)'));
assert.ok(app.includes("delete migrated.marker"));
assert.ok(app.includes("project.titleTypeface || project.typeface"));
assert.ok(app.includes("migrated.typeRhythm = project.typeRhythm || DEFAULTS.typeRhythm"));
assert.ok(!html.includes('id="typeface"'));
assert.ok(!html.includes('id="titleScale"'));
assert.ok(html.includes('id="titleTypeface"'));
assert.ok(html.includes('id="supportTypeface"'));
assert.ok(html.includes('id="metaTypeface"'));
assert.ok(html.includes('id="typeRhythm"'));
assert.ok(!rendererSource.includes("createLinearGradient"));
assert.ok(!rendererSource.includes("createRadialGradient"));
assert.ok(!stylesSource.includes("gradient("));
assert.ok(app.includes('layer.name = "Artwork"'));
assert.ok(app.includes("const getExportDimensions = () => {"));
assert.ok(app.includes("output.width = dimensions.width"));
assert.ok(app.includes("output.height = dimensions.height"));

console.log(
  `M1 checks passed: ${first.length} deterministic layers, JSON round-trip, hit-testing, CJK text fitting, overflow warning, dark Unfixed palette and real video metadata.`,
);
