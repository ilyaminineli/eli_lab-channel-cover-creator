const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const Families = require("../assets/family-profiles.js");
const Engine = require("../assets/renderer.js");
const Variation = require("../assets/variation.js");

const fontContext = {
  font: "400 16px sans-serif",
  measureText(value) {
    const match = String(this.font).match(/(\\d+(?:\\.\\d+)?)px/);
    const size = match ? Number(match[1]) : 16;
    return { width: Array.from(String(value)).length * size * 0.55 };
  },
};
const createState = (primary, secondary = null, override = null) => {
  const state = {
    seed: 4172,
    title: "Safe area check",
    subtitle: "",
    eyebrow: "",
    creditLine: "",
    familyProfile: Families.createProjectModel(primary),
    safeAreaInsetPercent: override,
  };
  if (secondary) state.familyProfile = Families.setSecondaryFamily(state.familyProfile, secondary);
  state.layers = Engine.createDefaultLayers(state);
  const title = state.layers.find((layer) => layer.id === "title");
  title.x = 50;
  title.y = 80;
  return state;
};

// A title 50 px from the edge crosses Archive Plate's 6% inset but clears Collage's 3%.
const archive = createState("archive-plate");
const archiveReport = Variation.evaluateCandidate(archive, fontContext);
assert.equal(archiveReport.safeAreaInsetPercent, 6);
assert.ok(archiveReport.safeAreaContact.includes("title"));

const collage = createState("collage");
const collageReport = Variation.evaluateCandidate(collage, fontContext);
assert.equal(collageReport.safeAreaInsetPercent, 3);
assert.ok(!collageReport.safeAreaContact.includes("title"));

const hybrid = createState("collage", "document");
const hybridReport = Variation.evaluateCandidate(hybrid, fontContext);
assert.equal(hybridReport.safeAreaInsetPercent, 5);

const override = createState("archive-plate", null, 2.5);
const overrideReport = Variation.evaluateCandidate(override, fontContext);
assert.equal(overrideReport.safeAreaInsetPercent, 2.5);
assert.ok(!overrideReport.safeAreaContact.includes("title"));

// Hidden editorial text does not trigger a contact warning.
const hidden = createState("archive-plate");
hidden.layers.find((layer) => layer.id === "title").visible = false;
assert.ok(!Variation.evaluateCandidate(hidden, fontContext).safeAreaContact.includes("title"));

const app = fs.readFileSync(path.join(__dirname, "..", "assets", "app.js"), "utf8");
const html = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");
const styles = fs.readFileSync(path.join(__dirname, "..", "assets", "styles.css"), "utf8");
assert.ok(app.includes('$("safeAreaGuide").style.inset = insetPercent + "%"'));
assert.ok(app.includes('state.safeAreaInsetPercent = Math.round(value * 2) / 2'));
assert.ok(html.includes('id="safeAreaGuide"'));
assert.ok(html.includes('id="safeAreaGuideLabel"'));
assert.ok(styles.includes(".safe-area-policy-panel"));
console.log("M6.3 checks passed: family and hybrid safe insets, creator override, live technical contacts, hidden-text handling, and UI wiring.");
