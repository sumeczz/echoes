import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";

const root = path.resolve(import.meta.dirname, "..");
const output = path.join(root, "echo-forge-creator", "runtime-usage-2.9.0.js");
const source = JSON.parse(fs.readFileSync(path.join(root, "echo-forge-creator", "source-catalog-2.9.0.json"), "utf8"));
const files = [];
const roots = ["client/src", "server/src"].map(x => path.join(root, x));
const extensions = new Set([".ts", ".tsx", ".js", ".jsx"]);
const excluded = /(?:^|[\\/])(?:data|editor)\.tsx?$/i;
function walk(dir) {
  if (!fs.existsSync(dir)) return;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (!["node_modules", "dist", "build", "__tests__", "tests"].includes(entry.name)) walk(full);
    } else if (extensions.has(path.extname(entry.name).toLowerCase()) && !excluded.test(full)) files.push(full);
  }
}
roots.forEach(walk);
const byId = new Map();
for (const [category, items] of Object.entries(source.catalogs)) for (const item of items || []) {
  if (!byId.has(item.id)) byId.set(item.id, []);
  byId.get(item.id).push({ category, id: item.id });
}
const byKey = {};
let literalMatches = 0;
for (const file of files) {
  const relative = path.relative(root, file).replace(/\\/g, "/");
  const text = fs.readFileSync(file, "utf8");
  const role = /(?:fx-defs|audio-defs|rules-defs|sprites)\.[jt]sx?$/i.test(file) ? "definition" : "runtime";
  const lines = text.split(/\r?\n/);
  for (let i = 0; i < lines.length; i++) {
    // Match exact quoted literals only; this deliberately does not claim dynamic usage.
    const re = /(["'`])([a-zA-Z0-9][a-zA-Z0-9_-]{1,100})\1/g;
    for (const match of lines[i].matchAll(re)) {
      const hits = byId.get(match[2]);
      if (!hits) continue;
      for (const hit of hits) {
        const key = hit.category + "::" + hit.id;
        (byKey[key] ||= []).push({ file: relative, line: i + 1, role, match: match[0] });
        literalMatches++;
      }
    }
  }
}
for (const entries of Object.values(byKey)) {
  const seen = new Set();
  for (let i = entries.length - 1; i >= 0; i--) {
    const k = entries[i].file + ":" + entries[i].line + ":" + entries[i].role;
    if (seen.has(k)) entries.splice(i, 1); else seen.add(k);
  }
  entries.sort((a,b) => a.file.localeCompare(b.file) || a.line-b.line);
}
const referenced = Object.keys(byKey).length;
const payload = {
  version: "1.0.0",
  sourceGameVersion: source.sourceGameVersion,
  generatedAt: new Date().toISOString(),
  filesScanned: files.length,
  catalogItems: Object.values(source.catalogs).reduce((n, xs) => n + (xs?.length || 0), 0),
  referencedItems: referenced,
  unreferencedItems: Object.values(source.catalogs).reduce((n, xs) => n + (xs || []).filter(x => !byKey[(Object.entries(source.catalogs).find(([k,v])=>v===xs)||[])[0] + "::" + x.id]).length, 0),
  literalMatches,
  byKey,
  note: "Quoted literal source mentions only. A match is not proof of runtime execution; no match is not proof of an orphan because the engine may be data-driven or dynamic."
};
fs.writeFileSync(output, "window.ECHO_FORGE_RUNTIME_USAGE = " + JSON.stringify(payload) + ";", "utf8");
console.log(JSON.stringify({ output, filesScanned: files.length, catalogItems: payload.catalogItems, referencedItems: referenced, literalMatches }, null, 2));
