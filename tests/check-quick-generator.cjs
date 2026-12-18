const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const app = fs.readFileSync(path.join(__dirname, "..", "assets", "app.js"), "utf8");
const html = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");
const styles = fs.readFileSync(path.join(__dirname, "..", "assets", "styles.css"), "utf8");
const milestones = fs.readFileSync(path.join(__dirname, "..", "docs", "MILESTONES.md"), "utf8");

for (const token of [
  'count: 4',
  'mode: "explore"',
  'scope: "balanced"',
  'strength: 0.58',
  'CoverVariation.generateCandidates(state',
  'function renderVariationStudy()',
  'Use this cover',
  'function applyVariation(candidate)'
]) assert.ok(app.includes(token), "Quick generator implementation missing: " + token);

for (const token of [
  'id="randomise"',
  'id="generateAgain"',
  'id="variationGallery"',
  'id="variationResults"',
  'Generate 4 cover directions',
  'Choose one to use',
  'id="imageInput"',
  'Fine-tune / manual controls'
]) assert.ok(html.includes(token), "Quick generator UI missing: " + token);

for (const removed of [
  'id="familyProfileJson"',
  'id="applyFamilyProfile"',
  'id="variationMode"',
  'id="variationScope"',
  'id="variationCount"',
  'id="variationStrength"',
  'id="studyPreviewScale"',
  'id="saveProject"',
  'Save JSON',
  'Load JSON'
]) assert.ok(!html.includes(removed), "Internal control leaked into the default UI: " + removed);

assert.ok(styles.includes(".quick-result-card"));
assert.ok(styles.includes(".fine-tune"));
assert.ok(milestones.includes("M6.4 status: implemented"));
assert.ok(milestones.includes("portable bundles are not part of the current product workflow"));
console.log("M6.4 checks passed: one-click four-option generation, clean result selection, advanced controls tucked away, no raw JSON/bundle UI.");
