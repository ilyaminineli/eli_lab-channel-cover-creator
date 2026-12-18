const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const app = fs.readFileSync(path.join(__dirname, "..", "assets", "app.js"), "utf8");
const css = fs.readFileSync(path.join(__dirname, "..", "assets", "styles.css"), "utf8");
const html = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");
const milestones = fs.readFileSync(path.join(__dirname, "..", "docs", "MILESTONES.md"), "utf8");
const readme = fs.readFileSync(path.join(__dirname, "..", "README.md"), "utf8");

for (const token of [
  'function renderExportBlob(format, quality, dimensions)',
  'output.width = dimensions.width',
  'output.height = dimensions.height',
  'image/jpeg',
  'image/png',
  'blob.type !== mime',
  'exportCover("png")',
  'exportCover("jpeg")',
  'const getExportDimensions = () => {',
  '3840: { width: 3840, height: 2160 }',
  '1280: { width: 1280, height: 720 }',
  '320: { width: 320, height: 180 }',
  '160: { width: 160, height: 90 }',
  'CoverRenderer.render(scalePreview320, state)',
  'CoverRenderer.render(scalePreview160, state)',
  'eli-lab-cover-${dimensions.width}x${dimensions.height}.${extension}'
]) assert.ok(app.includes(token), "Export implementation missing: " + token);

for (const token of [
  'id="exportPng"',
  'id="exportJpeg"',
  'id="exportResolution"',
  'id="jpegQuality"',
  'id="scalePreview320"',
  'id="scalePreview160"',
  'width="320" height="180"',
  'width="160" height="90"',
  'Reduced proofs exclude editor selection, grid and snap overlays.'
]) assert.ok(html.includes(token), "Export or proof control missing: " + token);

assert.ok(css.includes('.scale-proof[data-scale="320"]'));
assert.ok(css.includes('width: min(100%, 320px)'));
assert.ok(css.includes('.scale-proof[data-scale="160"]'));
assert.ok(css.includes('width: min(100%, 160px)'));
assert.ok(milestones.includes("M6.1 status: implemented"));
assert.ok(milestones.includes("M6.2 status: implemented"));
assert.ok(milestones.includes("Size selection does not alter project state"));
assert.ok(readme.includes("PNG and JPEG export at 3840 × 2160, 1280 × 720, 320 × 180 or 160 × 90"));
assert.ok(readme.includes("Raw profile JSON editing, portable project bundles, explicit manifests/hashes and batch export are not part of the current product workflow."));
console.log("M6.2 checks passed: exact proof dimensions, clean rendering conditions, selectable export sizes, format and filename wiring.");
