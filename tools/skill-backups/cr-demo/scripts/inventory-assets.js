#!/usr/bin/env node
const fs = require("node:fs");
const path = require("node:path");

const root = path.resolve(process.argv[2] || ".");
if (!fs.existsSync(root) || !fs.statSync(root).isDirectory()) {
  console.error(`Asset directory not found: ${root}`);
  process.exit(1);
}

const mediaExtensions = new Set([".avif", ".gif", ".jpeg", ".jpg", ".mp4", ".png", ".svg", ".webm", ".webp"]);
const records = [];

function walk(directory) {
  for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
    if (entry.name === ".DS_Store") continue;
    const absolute = path.join(directory, entry.name);
    if (entry.isDirectory()) walk(absolute);
    else if (mediaExtensions.has(path.extname(entry.name).toLowerCase())) {
      const stat = fs.statSync(absolute);
      records.push({ path: path.relative(root, absolute).split(path.sep).join("/"), bytes: stat.size, extension: path.extname(entry.name).toLowerCase() });
    }
  }
}

walk(root);
records.sort((a, b) => a.path.localeCompare(b.path));
const byExtension = Object.fromEntries([...new Set(records.map(item => item.extension))].map(extension => [extension, records.filter(item => item.extension === extension).length]));
console.log(JSON.stringify({ root, count: records.length, byExtension, files: records }, null, 2));
