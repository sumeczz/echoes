import { writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { CATEGORIES, CATEGORY_LABELS, defaultCatalogs } from "../client/src/game/data";

const catalogs = defaultCatalogs();
const counts = Object.fromEntries(CATEGORIES.map((category) => [category, catalogs[category]?.length ?? 0]));
const total = Object.values(counts).reduce((sum, count) => sum + count, 0);
const payload = {
  format: "echo-forge-source-catalog",
  schemaVersion: 1,
  sourceGameVersion: "2.9.0",
  exportedAt: new Date().toISOString(),
  categories: CATEGORIES.map((id) => ({
    id,
    nameCs: CATEGORY_LABELS[id]?.cs ?? id,
    nameEn: CATEGORY_LABELS[id]?.en ?? id,
    count: counts[id] ?? 0,
  })),
  totalItems: total,
  counts,
  catalogs,
};
const dir = resolve(import.meta.dir, "../echo-forge-creator");
writeFileSync(resolve(dir, "source-catalog-2.9.0.json"), JSON.stringify(payload, null, 2), "utf8");
writeFileSync(resolve(dir, "source-catalog-2.9.0.js"), "window.ECHO_FORGE_SOURCE_CATALOG = " + JSON.stringify(payload) + ";", "utf8");
console.log(JSON.stringify({ output: dir, categories: CATEGORIES.length, totalItems: total, counts }, null, 2));
