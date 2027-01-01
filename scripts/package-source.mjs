// Sestaví kompletní ZIP se zdrojovými soubory hry.
// Použití: `bun scripts/package-source.mjs`
// Výstup: release/ozveny-nocturne-relics-<verze>-zdrojove-soubory.zip
//   s jednou kořenovou složkou ozveny-nocturne-relics-<verze>/.
//
// Balí se: klient, server, migrace, skripty, dokumenty (docs/ + release/
// dokumenty), assety, cover a screenshoty. Nebalí se: node_modules,
// sestavené bundly (dist/), databáze, save ani žádná uživatelská data,
// audity a starší vydané balíčky pro itch.io (jdou znovu sestavit
// přes scripts/package-itch.mjs).
import { createHash } from "node:crypto";
import {
  cpSync, existsSync, mkdirSync, mkdtempSync, readdirSync,
  readFileSync, rmSync, statSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { GAME_VERSION } from "../client/src/game/version.ts";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const folderName = `ozveny-nocturne-relics-${GAME_VERSION}`;
const zipName = `${folderName}-zdrojove-soubory.zip`;
const zipPath = join(root, "release", zipName);

// Soubory v kořenu projektu, které patří do zdrojového balíčku.
const rootFiles = [
  "README.md",
  "CHANGELOG.md",
  "PLAN-1.0.md",
  "DATA-PLAN.md",
  "AGENTS.md",
  "package.json",
  "bun.lock",
  "bunfig.toml",
  "tsconfig.base.json",
  "space.json",
  "icon.webp",
];

// Složky balené celé (s výjimkami níže).
const dirs = ["client", "server", "drizzle", "scripts", "docs"];

// Dokumenty a assety z release/ (starší ZIPy a duplicitní covery ne).
const releaseDirs = [
  "grafika", "ikony", "kontrola", "parametry",
  "pravidla", "schopnosti", "stav", "zvuky",
];
const releaseFiles = [
  `ozveny-nocturne-relics-${GAME_VERSION}-cover-630x500.png`,
  "itch/ITCH-PAGE-CS.md",
  "itch/ITCH-PAGE-EN.md",
];

// Nikdy nebalit: závislosti, build výstupy, databáze/save, interní stav.
const excludedNames = new Set([
  "node_modules", "dist", ".bun-cache", "audits",
  ".space-build", ".space-build-cloudflare", ".space-build-cvm",
  ".harness", "app.db", "app.db-shm", "app.db-wal",
]);
const isExcluded = (name) =>
  excludedNames.has(name) || name.startsWith(".tsbuildinfo");

function copyDir(src, dst) {
  mkdirSync(dst, { recursive: true });
  for (const entry of readdirSync(src, { withFileTypes: true })) {
    if (isExcluded(entry.name)) continue;
    const from = join(src, entry.name);
    const to = join(dst, entry.name);
    if (entry.isDirectory()) copyDir(from, to);
    else if (entry.isFile()) cpSync(from, to);
  }
}

function requirePath(path) {
  if (!existsSync(path)) {
    console.error(`Chybí ${path} – zdrojový balíček by nebyl kompletní.`);
    process.exit(1);
  }
}

const staging = mkdtempSync(join(tmpdir(), "ozveny-source-"));
try {
  const dest = join(staging, folderName);
  mkdirSync(dest, { recursive: true });

  for (const name of rootFiles) {
    requirePath(join(root, name));
    cpSync(join(root, name), join(dest, name));
  }
  for (const name of dirs) {
    requirePath(join(root, name));
    copyDir(join(root, name), join(dest, name));
  }
  for (const name of releaseDirs) {
    requirePath(join(root, "release", name));
    copyDir(join(root, "release", name), join(dest, "release", name));
  }
  // Screenshoty všech verzí (grafický záznam vývoje hry).
  for (const name of readdirSync(join(root, "release"))) {
    if (name.startsWith("screenshots-")) {
      copyDir(join(root, "release", name), join(dest, "release", name));
    }
  }
  for (const name of releaseFiles) {
    requirePath(join(root, "release", name));
    mkdirSync(dirname(join(dest, "release", name)), { recursive: true });
    cpSync(join(root, "release", name), join(dest, "release", name));
  }

  rmSync(zipPath, { force: true });
  const zip = Bun.spawnSync(["zip", "-r", "-q", "-X", zipPath, folderName], {
    cwd: staging,
  });
  if (!zip.success) {
    console.error("Příkaz `zip` selhal.");
    process.exit(1);
  }
} finally {
  rmSync(staging, { recursive: true, force: true });
}

// Ověření obsahu ZIPu: povinné soubory ano, zakázané ne.
const listing = Bun.spawnSync(["unzip", "-Z1", zipPath])
  .stdout.toString().trim().split("\n").filter(Boolean);
const files = listing.filter((name) => !name.endsWith("/"));
const required = [
  "README.md", "CHANGELOG.md", "package.json", "bun.lock",
  "client/index.html", "client/build.mjs", "client/src/App.tsx",
  "client/src/main.tsx", "client/src/theme.css",
  "client/src/game/logic.ts", "client/src/game/data.ts",
  "client/src/game/version.ts", "client/src/assets/cover.webp",
  "server/src/actions.ts", "server/src/schema.ts",
  "drizzle/0001_initial.sql", "drizzle/0004_chat_messages.sql",
  "scripts/package-itch.mjs", "scripts/package-source.mjs",
  "docs/README.md",
  "release/parametry/PARAMETRY-HRY.md",
  "release/grafika/TILESETY-PROMPTY.md",
  `release/ozveny-nocturne-relics-${GAME_VERSION}-cover-630x500.png`,
].map((name) => `${folderName}/${name}`);
const missing = required.filter((name) => !listing.includes(name));
if (missing.length > 0) {
  console.error("V ZIPu chybí:", missing.join(", "));
  process.exit(1);
}
const forbidden = files.filter((name) =>
  /(^|\/)(node_modules|dist|audits|\.harness)(\/|$)/.test(name)
  || /(^|\/)app\.db/.test(name)
  || name.endsWith("-itch.zip"));
if (forbidden.length > 0) {
  console.error("V ZIPu je, co tam být nemá:", forbidden.join(", "));
  process.exit(1);
}

const bytes = readFileSync(zipPath);
const sha256 = createHash("sha256").update(bytes).digest("hex");
console.log(`Zdrojový balíček ${GAME_VERSION} hotový:`);
console.log(`  ${zipPath}`);
console.log(`  souborů: ${files.length}, velikost: ${(statSync(zipPath).size / 1024 / 1024).toFixed(2)} MB`);
console.log(`  SHA-256: ${sha256}`);
