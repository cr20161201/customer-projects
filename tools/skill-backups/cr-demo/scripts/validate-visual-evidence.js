#!/usr/bin/env node
const fs = require("node:fs");
const path = require("node:path");

const manifestPath = path.resolve(process.argv[2] || "visual-evidence.json");
if (!fs.existsSync(manifestPath)) {
  console.error(`Visual evidence manifest not found: ${manifestPath}`);
  process.exit(1);
}

let manifest;
try {
  manifest = JSON.parse(fs.readFileSync(manifestPath, "utf8"));
} catch (error) {
  console.error(`Invalid visual evidence manifest: ${error.message}`);
  process.exit(1);
}

const errors = [];
const direction = manifest.visualDirection;
if (!direction || !["approved", "preserved"].includes(direction.status)) {
  errors.push("visualDirection.status must be approved or preserved");
}
if (direction?.status === "approved" && !direction.reference) {
  errors.push("approved visualDirection requires a reference");
}
if (!manifest.targetViewport?.width || !manifest.targetViewport?.height) {
  errors.push("targetViewport.width and targetViewport.height are required");
}
if (!Array.isArray(manifest.screenshots) || manifest.screenshots.length < 2) {
  errors.push("at least two screenshot records are required");
} else {
  for (const screenshot of manifest.screenshots) {
    if (!screenshot.screen || !screenshot.path) {
      errors.push("each screenshot requires screen and path");
      continue;
    }
    const screenshotPath = path.resolve(path.dirname(manifestPath), screenshot.path);
    if (!fs.existsSync(screenshotPath)) errors.push(`missing screenshot: ${screenshot.path}`);
  }
}
if (Number(manifest.findings?.highImpactOpen || 0) > 0) {
  errors.push("high-impact visual findings remain open");
}
if (!manifest.assessment?.design || !manifest.assessment?.aiSlop) {
  errors.push("assessment.design and assessment.aiSlop are required");
}

if (errors.length) {
  console.error(`Visual gate failed with ${errors.length} issue(s):`);
  for (const error of errors) console.error(`- ${error}`);
  process.exit(1);
}

console.log(`Visual gate passed: ${manifest.screenshots.length} screenshots, ${direction.status} direction, 0 high-impact findings open.`);
