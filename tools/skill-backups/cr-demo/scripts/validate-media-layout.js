#!/usr/bin/env node
const fs = require("node:fs");
const path = require("node:path");
const root = path.resolve(process.argv[2] || ".");
const strict = process.argv.includes("--strict");
const files = [];
function walk(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if ([".git", "node_modules", "dist"].includes(entry.name)) continue;
    const target = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(target);
    else if (/\.(html|css|js)$/.test(entry.name)) files.push(target);
  }
}
if (!fs.existsSync(root)) { console.error(`Directory not found: ${root}`); process.exit(1); }
walk(root);
let media = 0, fitRules = 0, warnings = 0;
for (const file of files) {
  const source = fs.readFileSync(file, "utf8");
  const relative = path.relative(root, file);
  media += (source.match(/<(?:img|video|picture|canvas)\b/gi) || []).length;
  fitRules += (source.match(/object-fit\s*:/g) || []).length;
  if (/(?:<video\b|<img\b)/i.test(source) && !/object-fit\s*:|aspect-ratio\s*:|width\s*[:=]|height\s*[:=]/i.test(source)) {
    console.warn(`WARN ${relative}: media element has no obvious sizing or fit rule`);
    warnings++;
  }
}
console.log(`Scanned ${files.length} source files`);
console.log(`Media elements: ${media}; object-fit rules: ${fitRules}; warnings: ${warnings}`);
if (strict && warnings) process.exit(1);
