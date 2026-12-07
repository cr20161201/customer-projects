#!/usr/bin/env node
const fs = require("node:fs");
const path = require("node:path");

const skillRoot = path.resolve(__dirname, "..");
const catalogPath = path.join(skillRoot, "references", "design-anchor-catalog.json");
const catalog = JSON.parse(fs.readFileSync(catalogPath, "utf8"));
const inputArg = process.argv[2];
// Prefer the current workspace backup; allow explicit selection elsewhere.
function workspaceLibrary(start) {
  let current = path.resolve(start);
  while (true) {
    const candidate = path.join(current, 'docs/reuse/vendor/awesome-design-md/design-md');
    if (fs.existsSync(candidate)) return candidate;
    const parent = path.dirname(current);
    if (parent === current) return null;
    current = parent;
  }
}
const libraryRoot = process.env.CR_DESIGN_LIBRARY
  ? path.resolve(process.env.CR_DESIGN_LIBRARY)
  : workspaceLibrary(process.cwd()) || catalog.libraryRoot;

if (!inputArg) {
  console.error("Usage: node match-design-anchor.js '<json>' OR node match-design-anchor.js /path/to/input.json");
  process.exit(1);
}

let input;
try {
  input = inputArg.trim().startsWith("{") ? JSON.parse(inputArg) : JSON.parse(fs.readFileSync(path.resolve(inputArg), "utf8"));
} catch (error) {
  console.error(`Unable to read design input: ${error.message}`);
  process.exit(1);
}

const dimensionWeights = {
  industry: 4,
  audience: 3,
  scenario: 4,
  device: 4,
  content: 3,
  personality: 2,
  density: 2,
  goals: 3
};

function values(value) {
  return Array.isArray(value) ? value : value == null ? [] : [value];
}

function score(archetype) {
  const matches = [];
  let total = 0;
  for (const [dimension, weight] of Object.entries(dimensionWeights)) {
    const text = values(input[dimension]).join(" ").toLowerCase();
    if (!text) continue;
    const hits = archetype.keywords.filter(keyword => text.includes(keyword.toLowerCase()));
    if (hits.length) {
      total += weight * Math.min(hits.length, 2);
      matches.push({ dimension, keywords: hits });
    }
  }
  return { ...archetype, score: total, matches };
}

const ranked = catalog.archetypes.map(score).sort((a, b) => b.score - a.score || a.name.localeCompare(b.name));
const positive = ranked.filter(item => item.score > 0);
const selected = (positive.length ? positive : ranked).slice(0, 3).map((item, index) => ({
  rank: index + 1,
  role: index === 0 ? "primary" : "supporting",
  id: item.id,
  name: item.name,
  score: item.score,
  matches: item.matches,
  principles: item.principles,
  avoid: item.avoid,
  sources: item.sources.map(source => ({
    name: source,
    design: path.join(libraryRoot, source, "DESIGN.md"),
    preview: path.join(libraryRoot, source, "preview.html"),
    exists: fs.existsSync(path.join(libraryRoot, source, "DESIGN.md"))
  }))
}));

const missingSources = selected.flatMap(item => item.sources).filter(source => !source.exists);
console.log(JSON.stringify({ input, selected, libraryRoot }, null, 2));
if (missingSources.length) process.exitCode = 2;
