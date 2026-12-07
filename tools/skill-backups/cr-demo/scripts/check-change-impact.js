#!/usr/bin/env node
const fs = require("node:fs");
const path = require("node:path");
const file = process.argv[2];
if (!file) { console.error("Usage: node check-change-impact.js <impact.json> [--strict]"); process.exit(2); }
const strict = process.argv.includes("--strict");
let data;
try { data = JSON.parse(fs.readFileSync(path.resolve(file), "utf8")); }
catch (error) { console.error(`Cannot read impact ledger: ${error.message}`); process.exit(1); }
const stages = Array.isArray(data.stages) ? data.stages : [];
const allowed = new Set(["pending", "implemented", "verified", "deferred"]);
if (!data.change || !stages.length) { console.error("Impact ledger needs a change and stages."); process.exit(1); }
const invalid = stages.filter((s) => !s.name || !allowed.has(s.status));
const incomplete = stages.filter((s) => s.status === "pending" || s.status === "implemented");
const invalidDeferred = stages.filter((s) => s.status === "deferred" && !s.reason);
for (const s of invalid) console.error(`Invalid stage: ${s.name || "unnamed"}`);
for (const s of invalidDeferred) console.error(`Deferred stage needs a reason: ${s.name}`);
console.log(`Change: ${data.change}`);
for (const s of stages) console.log(`- ${s.name}: ${s.status}${s.evidence ? ` (${s.evidence})` : s.reason ? ` (${s.reason})` : ""}`);
if (incomplete.length) console.error(`INCOMPLETE: ${incomplete.map((s) => s.name).join(", ")}`);
if (strict && (invalid.length || invalidDeferred.length || incomplete.length)) process.exit(1);
if (!invalid.length && !invalidDeferred.length && !incomplete.length) console.log("Impact ledger verified.");
