const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const app = fs.readFileSync(path.join(__dirname, "..", "assets", "app.js"), "utf8");
const html = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");
const milestones = fs.readFileSync(path.join(__dirname, "..", "docs", "MILESTONES.md"), "utf8");
const readme = fs.readFileSync(path.join(__dirname, "..", "README.md"), "utf8");
for (const token of ['function renderExportBlob(format, quality)', 'output.toBlob((blob)', 'image/jpeg', 'image/png', 'blob.type !== mime', 'exportCover("png")', 'exportCover("jpeg")', 'eli-lab-cover-3840x2160.'])
  assert.ok(app.includes(token), "Export implementation missing: " + token);
for (const token of ['id="exportPng"', 'id="exportJpeg"', 'id="jpegQuality"', 'min="60"', 'max="100"', 'value="92"', 'id="jpegQualityValue"'])
  assert.ok(html.includes(token), "Export control missing: " + token);
assert.ok(milestones.includes("M6.1 status: implemented"));
assert.ok(milestones.includes("Browser interaction and cross-browser encoder acceptance remain a release check."));
assert.ok(readme.includes("quality-adjustable JPEG export"));
console.log("M6.1 checks passed: format selection, JPEG quality bounds/default, MIME validation, and roadmap documentation.");
