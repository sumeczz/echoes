// Sestaví samostatný balíček pro itch.io z aktuálního klientského buildu.
// Použití: nejdřív postav hru (web_artifacts.build), pak `bun run package:itch`.
// Výstup:
//   release/itch/            rozbalený balíček (index.html v kořenu)
//   docs/                    Kniha království (1.7.0) – zdroj dokumentace,
//                            kopíruje se do ZIPu i do release/docs/
//   release/ozveny-nocturne-relics-<verze>-itch.zip
//   CHANGELOG.md             v kořenu projektu (historie verzí)
import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import {
  GAME_VERSION, changelogMarkdown, itchPageText, packageReadme, standaloneIndexHtml,
} from "../client/src/game/version.ts";
import { roadmapMarkdown } from "../client/src/game/roadmap.ts";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const dist = join(root, "client", "dist");
const distAssets = join(dist, "assets");
if (!existsSync(join(dist, "index.html")) || !existsSync(distAssets)) {
  console.error("Chybí client/dist – nejdřív postav hru (web_artifacts.build).");
  process.exit(1);
}

const assetNames = readdirSync(distAssets).sort();
const scripts = assetNames.filter((n) => n.endsWith(".js"));
const styles = assetNames.filter((n) => n.endsWith(".css"));
if (scripts.length === 0) {
  console.error("V client/dist/assets není žádný JS bundle.");
  process.exit(1);
}

const releaseDir = join(root, "release");
const itchDir = join(releaseDir, "itch");
rmSync(itchDir, { recursive: true, force: true });
mkdirSync(join(itchDir, "assets"), { recursive: true });
for (const name of assetNames) cpSync(join(distAssets, name), join(itchDir, "assets", name));

writeFileSync(join(itchDir, "index.html"), standaloneIndexHtml({ scripts, styles }));
writeFileSync(join(itchDir, "CHANGELOG.md"), changelogMarkdown());
writeFileSync(join(itchDir, "PLAN-1.0.md"), roadmapMarkdown(GAME_VERSION));
writeFileSync(join(itchDir, "ITCH-PAGE-CS.md"), itchPageText("cs"));
writeFileSync(join(itchDir, "ITCH-PAGE-EN.md"), itchPageText("en"));
writeFileSync(join(itchDir, "README.md"), packageReadme());
writeFileSync(join(root, "CHANGELOG.md"), changelogMarkdown());
writeFileSync(join(root, "PLAN-1.0.md"), roadmapMarkdown(GAME_VERSION));

// Kniha království (1.7.0): MD dokumentace všech systémů je součástí
// balíčku (docs/ v ZIPu) a zároveň v release/docs/ vedle ZIPu.
// Zdroj je docs/ v kořenu projektu (generuje scripts/generate-docs.ts).
const docsSrc = join(root, "docs");
if (!existsSync(join(docsSrc, "README.md"))) {
  console.error("Chybí docs/README.md – nejdřív vygeneruj dokumentaci (bun scripts/generate-docs.ts).");
  process.exit(1);
}
const docNames = readdirSync(docsSrc).filter((n) => n.endsWith(".md")).sort();
if (docNames.length < 49) {
  console.error(`V docs/ je jen ${docNames.length} MD dokumentů, čeká se 48 systémů + README.`);
  process.exit(1);
}
for (const dest of [join(itchDir, "docs"), join(releaseDir, "docs")]) {
  rmSync(dest, { recursive: true, force: true });
  mkdirSync(dest, { recursive: true });
  for (const name of docNames) cpSync(join(docsSrc, name), join(dest, name));
}

// Seznam zvuků s prompty (2.1.0) – generuje scripts/generate-sound-list.mjs,
// do balíčku patří složka zvuky/SEZNAM-ZVUKU.md.
const soundList = join(releaseDir, "zvuky", "SEZNAM-ZVUKU.md");
if (!existsSync(soundList)) {
  console.error("Chybí release/zvuky/SEZNAM-ZVUKU.md – nejdřív vygeneruj (bun scripts/generate-sound-list.mjs).");
  process.exit(1);
}
mkdirSync(join(itchDir, "zvuky"), { recursive: true });
cpSync(soundList, join(itchDir, "zvuky", "SEZNAM-ZVUKU.md"));

// Pravidla textu a layoutu (2.2.0) – zdroj release/pravidla/, do ZIPu
// patří složka pravidla/PRAVIDLA-TEXTU-A-LAYOUTU.md.
const rulesSrc = join(releaseDir, "pravidla", "PRAVIDLA-TEXTU-A-LAYOUTU.md");
if (!existsSync(rulesSrc)) {
  console.error("Chybí release/pravidla/PRAVIDLA-TEXTU-A-LAYOUTU.md.");
  process.exit(1);
}
mkdirSync(join(itchDir, "pravidla"), { recursive: true });
cpSync(rulesSrc, join(itchDir, "pravidla", "PRAVIDLA-TEXTU-A-LAYOUTU.md"));

// Seznam všech základních schopností (2.3.0) – generuje
// scripts/generate-ability-list.mjs, do ZIPu patří
// schopnosti/SEZNAM-SCHOPNOSTI.md.
const abilityList = join(releaseDir, "schopnosti", "SEZNAM-SCHOPNOSTI.md");
if (!existsSync(abilityList)) {
  console.error("Chybí release/schopnosti/SEZNAM-SCHOPNOSTI.md – nejdřív vygeneruj (bun scripts/generate-ability-list.mjs).");
  process.exit(1);
}
mkdirSync(join(itchDir, "schopnosti"), { recursive: true });
cpSync(abilityList, join(itchDir, "schopnosti", "SEZNAM-SCHOPNOSTI.md"));

// Seznam všech grafických ikon + jednotný styl (2.4.0) – generuje
// scripts/generate-icon-list.mjs, do ZIPu patří ikony/SEZNAM-IKON.md.
const iconList = join(releaseDir, "ikony", "SEZNAM-IKON.md");
if (!existsSync(iconList)) {
  console.error("Chybí release/ikony/SEZNAM-IKON.md – nejdřív vygeneruj (bun scripts/generate-icon-list.mjs).");
  process.exit(1);
}
mkdirSync(join(itchDir, "ikony"), { recursive: true });
cpSync(iconList, join(itchDir, "ikony", "SEZNAM-IKON.md"));

// Kontrola implementace a propojení (2.7.0) – generuje
// scripts/check-implementation.mjs, do ZIPu patří
// kontrola/IMPLEMENTACE-A-PROPOJENI.md.
const implDoc = join(releaseDir, "kontrola", "IMPLEMENTACE-A-PROPOJENI.md");
if (!existsSync(implDoc)) {
  console.error("Chybí release/kontrola/IMPLEMENTACE-A-PROPOJENI.md – nejdřív vygeneruj (bun scripts/check-implementation.mjs).");
  process.exit(1);
}
mkdirSync(join(itchDir, "kontrola"), { recursive: true });
cpSync(implDoc, join(itchDir, "kontrola", "IMPLEMENTACE-A-PROPOJENI.md"));

// Stav hry a další kroky (2.8.0) – zdroj release/stav/, do ZIPu patří
// složka stav/STAV-HRY-A-DALSI-KROKY.md.
const stateDoc = join(releaseDir, "stav", "STAV-HRY-A-DALSI-KROKY.md");
if (!existsSync(stateDoc)) {
  console.error("Chybí release/stav/STAV-HRY-A-DALSI-KROKY.md.");
  process.exit(1);
}
mkdirSync(join(itchDir, "stav"), { recursive: true });
cpSync(stateDoc, join(itchDir, "stav", "STAV-HRY-A-DALSI-KROKY.md"));

// Parametry hry (2.9.0) – generuje scripts/generate-parameters.mjs,
// do ZIPu patří parametry/PARAMETRY-HRY.md.
const paramsDoc = join(releaseDir, "parametry", "PARAMETRY-HRY.md");
if (!existsSync(paramsDoc)) {
  console.error("Chybí release/parametry/PARAMETRY-HRY.md – nejdřív vygeneruj (bun scripts/generate-parameters.mjs).");
  process.exit(1);
}
mkdirSync(join(itchDir, "parametry"), { recursive: true });
cpSync(paramsDoc, join(itchDir, "parametry", "PARAMETRY-HRY.md"));

// Převod na finální grafické assety + tilesety 5×5 (2.9.0) –
// zdroj release/grafika/, do ZIPu patří složka grafika/.
for (const name of ["PREVOD-NA-FINALNI-ASSETY.md", "TILESETY-PROMPTY.md"]) {
  const src = join(releaseDir, "grafika", name);
  if (!existsSync(src)) {
    console.error(`Chybí release/grafika/${name} – tilesety generuje bun scripts/generate-tileset-prompts.mjs.`);
    process.exit(1);
  }
  mkdirSync(join(itchDir, "grafika"), { recursive: true });
  cpSync(src, join(itchDir, "grafika", name));
}

const zipName = `ozveny-nocturne-relics-${GAME_VERSION}-itch.zip`;
const zipPath = join(releaseDir, zipName);
rmSync(zipPath, { force: true });
const zip = Bun.spawnSync(["zip", "-r", "-q", zipPath, "."], { cwd: itchDir });
if (!zip.success) {
  console.error("Příkaz `zip` selhal – rozbalený balíček je v release/itch/.");
  process.exit(1);
}

// Ověření obsahu ZIPu: index.html musí být v kořenu.
const listing = Bun.spawnSync(["unzip", "-Z1", zipPath]).stdout.toString().trim().split("\n");
const required = ["index.html", "CHANGELOG.md", "PLAN-1.0.md", "ITCH-PAGE-CS.md", "ITCH-PAGE-EN.md", "README.md",
  ...docNames.map((n) => `docs/${n}`), "zvuky/SEZNAM-ZVUKU.md",
  "pravidla/PRAVIDLA-TEXTU-A-LAYOUTU.md",
  "schopnosti/SEZNAM-SCHOPNOSTI.md", "ikony/SEZNAM-IKON.md",
  "kontrola/IMPLEMENTACE-A-PROPOJENI.md",
  "stav/STAV-HRY-A-DALSI-KROKY.md",
  "parametry/PARAMETRY-HRY.md",
  "grafika/PREVOD-NA-FINALNI-ASSETY.md",
  "grafika/TILESETY-PROMPTY.md",
  ...scripts.map((n) => `assets/${n}`), ...styles.map((n) => `assets/${n}`)];
const missing = required.filter((name) => !listing.includes(name));
if (missing.length > 0) {
  console.error("V ZIPu chybí:", missing.join(", "));
  process.exit(1);
}

const pkgVersion = JSON.parse(readFileSync(join(root, "package.json"), "utf8")).version;
if (pkgVersion !== GAME_VERSION) {
  console.error(`Verze nesedí: package.json=${pkgVersion}, GAME_VERSION=${GAME_VERSION}`);
  process.exit(1);
}

// Cover pro itch.io (630×500 s názvem hry) vedle ZIPu – nahrává se
// zvlášť v nastavení stránky hry, ne dovnitř balíčku.
const coverSrc = join(root, "client", "src", "assets", "cover-itch.png");
const coverDst = join(releaseDir, `ozveny-nocturne-relics-${GAME_VERSION}-cover-630x500.png`);
if (existsSync(coverSrc)) cpSync(coverSrc, coverDst);

console.log(`Balíček ${GAME_VERSION} hotový:`);
console.log(`  ${coverDst} (cover pro itch.io)`);
console.log(`  ${zipPath}`);
console.log(`  ${itchDir}/ (index.html + assets/ + docs/ (${docNames.length} MD) + CHANGELOG.md + PLAN-1.0.md + ITCH-PAGE-CS/EN.md + README.md)`);
