#!/usr/bin/env node
const fs = require("node:fs");
const path = require("node:path");

const root = path.resolve(process.argv[2] || ".");
const sourceExtensions = new Set([".css", ".html", ".js", ".json"]);
const assetPattern = /(?:src|href)=["']([^"'#?]+)|["'`](assets\/[^"'`?#]+)["'`]/g;
const missing = new Set();
const checked = new Set();

if (!fs.existsSync(root) || !fs.statSync(root).isDirectory()) {
  console.error(`Demo directory not found: ${root}`);
  process.exit(1);
}

function walk(directory) {
  for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
    if ([".git", "node_modules"].includes(entry.name)) continue;
    const absolute = path.join(directory, entry.name);
    if (entry.isDirectory()) walk(absolute);
    else if (sourceExtensions.has(path.extname(entry.name).toLowerCase())) inspect(absolute);
  }
}

function inspect(file) {
  const source = fs.readFileSync(file, "utf8");
  for (const match of source.matchAll(assetPattern)) {
    const reference = match[1] || match[2];
    if (!reference || reference.includes("${") || /^(?:data:|https?:|mailto:|javascript:)/.test(reference)) continue;
    const clean = reference.split("?")[0];
    const target = clean.startsWith("assets/") ? path.join(root, clean) : path.resolve(path.dirname(file), clean);
    checked.add(path.relative(root, target));
    if (!fs.existsSync(target)) missing.add(`${path.relative(root, file)} -> ${clean}`);
  }
}

walk(root);
if (missing.size) {
  console.error(`Missing ${missing.size} referenced file(s):`);
  for (const item of [...missing].sort()) console.error(`- ${item}`);
  process.exit(1);
}
console.log(`Validated ${checked.size} local references in ${root}`);
