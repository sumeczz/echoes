// Kontrola implementace a propojení (2.9.0): ověří, že všechny
// vytvořené prvky a systémy jsou ve hře zapojené
// data → engine → UI → editor → wiki → save, a vygeneruje
// release/kontrola/IMPLEMENTACE-A-PROPOJENI.md.
// Použití: bun scripts/check-implementation.mjs
import { mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { defaultCatalogs, RARITIES } from "../client/src/game/data.ts";
import {
  COMBO_DECAY_PER_SEC, COMBO_GRACE_SEC, COMBO_MAX_POINTS,
  COMBO_THRESHOLDS, addComboProgress, comboInfo, comboThresholds,
  decayCombo,
} from "../client/src/game/progression-defs.ts";
import { abilityStats } from "../client/src/game/ability-defs.ts";
import { GAME_VERSION } from "../client/src/game/version.ts";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const read = (rel) => readFileSync(join(root, rel), "utf8");
const srcFiles = [];
const walk = (dir) => {
  for (const name of readdirSync(join(root, dir), { withFileTypes: true })) {
    const rel = `${dir}/${name.name}`;
    if (name.isDirectory()) walk(rel);
    else if (/\.(ts|tsx)$/.test(name.name)) srcFiles.push(rel);
  }
};
walk("client/src");
walk("server/src");
const src = Object.fromEntries(srcFiles.map((f) => [f, read(f)]));
const allSrc = Object.values(src).join("\n");
const inFiles = (needle) =>
  srcFiles.filter((f) => src[f].includes(needle))
    .map((f) => f.replace("client/src/", "").replace("server/src/", "server/"));

const checks = [];
const check = (name, ok, detail) => checks.push({ name, ok, detail });

// --- Combo Points (2.7.0) ---
check("Combo Max Lv10 = 10 000 bodů",
  COMBO_MAX_POINTS === 10000 && COMBO_THRESHOLDS[9] === 10000
    && comboThresholds().join(",") === COMBO_THRESHOLDS.join(","),
  `prahy ${COMBO_THRESHOLDS.join(", ")}`);
{
  const s = { comboLevel: 1, comboPoints: 0, comboIdleSec: 0 };
  addComboProgress(s, 50);
  const lv2 = s.comboLevel === 2;
  addComboProgress(s, 9950);
  const max = s.comboLevel === 10 && s.comboPoints === 10000;
  addComboProgress(s, 500);
  const capped = s.comboPoints === 10000;
  check("Combo: povýšení prahy + strop 10 000", lv2 && max && capped,
    `Lv2 při 50 b., Lv10 při 10 000 b., přebytek se ořízne`);
}
{
  const s = { comboLevel: 5, comboPoints: 750, comboIdleSec: 0 };
  decayCombo(s, COMBO_GRACE_SEC); // přesně grace – ještě neklesá
  const graceOk = s.comboPoints === 750;
  decayCombo(s, 10); // 10 s × 5 b./s = −50
  const decayOk = s.comboPoints === 700 && s.comboLevel === 4;
  addComboProgress(s, 1); // klepnutí nuluje idle
  const resetOk = s.comboIdleSec === 0;
  check(`Combo: grace ${COMBO_GRACE_SEC} s, pak −${COMBO_DECAY_PER_SEC} bodů/s`,
    graceOk && decayOk && resetOk,
    "750 b. → po grace+10 s 700 b. a Lv4; klepnutí idle nuluje");
}
check("Combo: klesání jen aktivním časem (hlavní smyčka)",
  src["client/src/App.tsx"].includes("tickComboDecay(st, dt)")
    && src["client/src/game/logic.ts"].includes("comboIdleSec = 0"),
  "App tick po activeTickDt; sanitize po načtení idle nuluje (žádný offline decay)");
check("Combo: editor parametry (prahy, grace, rychlost)",
  allSrc.includes('"comboGraceSec"') && allSrc.includes('"comboDecayPerSec"')
    && defaultCatalogs().comboLevels.length === 9,
  "Balance: comboGraceSec/comboDecayPerSec; kategorie Combo levely 9 položek");
check("Combo: save migrace v20 (level+postup → body)",
  src["client/src/game/logic.ts"].includes("(raw.v ?? 1) < 20")
    && src["client/src/game/logic.ts"].includes("merged.v = 20"),
  "poměrný převod na nové prahy, katalog combo levelů obnoven");

// --- Popis schopností (2.7.0) ---
{
  const cats = defaultCatalogs();
  const item = cats.abilities.find((a) => a.id === "rogue-ab0")
    ?? cats.abilities[0];
  const stats = abilityStats({
    item, level: 0, heroDmg: 177, maxHp: 567, crit: 0.347,
    critMult: 2.2, cooldown: 15, castSec: 0.2, lang: "cs",
    fmt: (n) => String(Math.round(n)),
  });
  const labels = stats.rows.map((r) => r.label);
  const crit = stats.rows.find((r) => r.label === "Kritická šance");
  check("Schopnosti: žádná položka Škálování, krit jen výsledné %",
    !labels.includes("Škálování") && !!crit && !crit.value.includes("+")
      && !crit.value.includes("·"),
    `${item.nameCs}: řádky ${labels.join(", ")}; krit = ${crit?.value}`);
  const view = src["client/src/game/ability-stats.tsx"];
  check("Schopnosti: pevné 4 dlaždice, vylepšení jen v detailu",
    view.includes("upgradeTilesOf") && view.includes("!compact")
      && view.includes("abilityInfoBody"),
    "Poškození/Cooldown/Kritická šance/Efekt-Cíl; rozpad kritu pod (i)");
}

// --- Vzácnost (2.7.0) ---
check("Vzácnost: neutrální rámeček + drahokam/tečky + záře jen top",
  src["client/src/game/panels.tsx"].includes("RarityMark")
    && src["client/src/game/panels.tsx"].includes("rarityGlow")
    && !src["client/src/game/panels.tsx"].includes("borderColor: rarityColor(item.rarity)")
    && (src["client/src/game/rules-defs.ts"] ?? "").includes('frameColor: "#3B536A", bgColor: "#131E2B"'),
  RARITIES.map((r, i) => `${r.cs} ${i + 1} teč.`).join(", "));


// --- Batoh 64 slotů + wiki grafy (2.8.0) ---
{
  const logic = src["client/src/game/logic.ts"] ?? "";
  const panelsSrc = src["client/src/game/panels.tsx"] ?? "";
  const statsUi = src["client/src/game/stats-ui.tsx"] ?? "";
  const graphs = src["client/src/game/wiki-graphs.tsx"] ?? "";
  const website = src["client/src/game/website.tsx"] ?? "";
  check("Batoh: kapacita 64 v základu (editor) + bonus sloty",
    logic.includes("bagCapacity") && logic.includes("bagBonusSlots")
      && (src["client/src/game/data.ts"] ?? "").includes('ci("bagCapacity"'),
    "Balance bagCapacity=64 + bagBonusSlots pro budoucí upgrady");
  check("Batoh: loot nad kapacitu nemizí (rozebrání / přetečení vzácných)",
    logic.includes("export function addItemToBag")
      && logic.includes("salvagedDust") && logic.includes("overflow: true")
      && panelsSrc.includes("addItemToBag")
      && (src["client/src/App.tsx"] ?? "").includes("addItemToBag"),
    "běžný loot → prach+úlomky s hláškou; legendární/ozvěnové/setové přetečou");
  check("Batoh: 20 statistik mini vlevo + 8×8 kolonky vpravo",
    statsUi.includes("HeroStatsMini") && panelsSrc.includes("HeroStatsMini")
      && panelsSrc.includes("grid-cols-8"),
    "výbava + HeroStatsMini vlevo, 64 slotů vpravo");
  check("Wiki grafy z enginu (XP/zóny/combo/ceny/šance)",
    graphs.includes("xpForLevel") && graphs.includes("enemyStats")
      && graphs.includes("COMBO_THRESHOLDS")
      && graphs.includes("abilityUpgradeCost")
      && graphs.includes("CRAFT_QUALITIES")
      && website.includes("WikiGraphs"),
    "6 grafů počítaných funkcemi enginu, zapojené ve wiki záložce");
  check("Save v21 (bagBonusSlots + obnova web katalogu)",
    logic.includes("(raw.v ?? 1) < 21") && logic.includes("bagBonusSlots: 0"),
    "migrace v21, předměty se nikdy nemažou");
}

// --- Katalogy: data → editor/wiki/UI ---
const cats = defaultCatalogs();
const editorSrc = src["client/src/game/editor.tsx"] ?? "";
const catRows = Object.entries(cats).map(([cat, items]) => {
  const usedIn = inFiles(`cats.${cat}`).concat(inFiles(`catalogsOf(s).${cat}`));
  const inEditor = editorSrc.includes(`"${cat}"`) || editorSrc.includes(`${cat}:`);
  return { cat, count: items.length, usedIn: [...new Set(usedIn)], inEditor };
});
const orphanCats = catRows.filter((r) => r.usedIn.length === 0);
check("Katalogy: každá kategorie čtená enginem/UI",
  orphanCats.length === 0,
  orphanCats.length
    ? `nečtené: ${orphanCats.map((r) => r.cat).join(", ")}`
    : `${catRows.length} kategorií, ${catRows.reduce((a, r) => a + r.count, 0)} prvků`);

// --- Panely UI ---
const appSrc = src["client/src/App.tsx"];
const panelType = appSrc.match(/type Panel =([^;]+);/)?.[1] ?? "";
const panels = [...panelType.matchAll(/"([a-zA-Z]+)"/g)].map((m) => m[1]);
const unrendered = panels.filter((p) =>
  !appSrc.includes(`panel === "${p}"`) && !appSrc.includes(`case "${p}"`));
check("Panely: každý panel z typu Panel se vykresluje",
  unrendered.length === 0,
  `${panels.length} panelů${unrendered.length ? `; chybí: ${unrendered.join(", ")}` : ""}`);

// --- Server akce ---
const actions = [...(src["server/src/actions.ts"] ?? "")
  .matchAll(/^  (\w+): defineAction/gm)].map((m) => m[1]);
const unusedActions = actions.filter((a) => !allSrc.includes(`api.${a}`));
check("Server akce: každá volaná klientem",
  unusedActions.length === 0,
  `${actions.join(", ")}${unusedActions.length ? `; nevolané: ${unusedActions.join(", ")}` : ""}`);

// --- UI vrstva, editor, dokumenty (2.9.0) ---
{
  const uiDefs = src["client/src/game/ui-layout-defs.ts"] ?? "";
  const uiPanel = src["client/src/game/ui-layout.tsx"] ?? "";
  const logic = src["client/src/game/logic.ts"] ?? "";
  const elementCount = (uiDefs.match(/\bel\("/g) ?? []).length;
  check("UI vrstva: registr prvků + dvojí potvrzení uložení",
    elementCount >= 36 && uiPanel.includes("1/2") && uiPanel.includes("2/2")
      && appSrc.includes("data-ui-id") && logic.includes("uiLayout"),
    `${elementCount} explicitních + generované panely/měny/navigace/sloty, náhled + 2× potvrzení, save v22`);
  check("Editor: jen pole s funkcí (měny pryč, mrtvá pole skrytá)",
    !editorSrc.includes('"currencies"') && editorSrc.includes("DEAD_EDITOR_ITEMS")
      && editorSrc.includes("specFor") && editorSrc.includes("EFFECT_HINTS")
      && !editorSrc.includes("duplicate(selected)"),
    "currencies mimo editor, activeProgressOnly skrytý, per-item pole akcí, bez duplikace/mazání");
  check("Editor hodnoty napojené na engine (prestige/Zatmění/výzvy)",
    logic.includes("prestigeZoneReq") && logic.includes("eclipsePrestigeReq")
      && logic.includes("challengeTimeSec") && appSrc.includes("challengeTimeSec(st"),
    "Balance prestigeZone/eclipsePrestiges a čas výzvy čte engine");
  const docsOk = ["release/parametry/PARAMETRY-HRY.md",
    "release/grafika/PREVOD-NA-FINALNI-ASSETY.md",
    "release/grafika/TILESETY-PROMPTY.md"]
    .every((f) => { try { return read(f).length > 5000; } catch { return false; } });
  check("Dokumenty parametrů, assetů a tilesetů 5×5",
    docsOk && read("release/grafika/TILESETY-PROMPTY.md").includes("5 řádků × 5 sloupců"),
    "PARAMETRY-HRY + PREVOD-NA-FINALNI-ASSETY + TILESETY-PROMPTY v balíčku");
}

// --- Systémy: ruční mapa propojení (ověřená grepem výše + čtením) ---
const systems = [
  ["Aréna a boj (hrdina/ozvěny/mazlíček/nepřítel, nezávislé timery)", "App.tsx tick + logic.derived", "aréna, nameplate, buffy", "balance, fx, sfx", "sys-combat/wiki", "heroHp, zone, killsInZone"],
  ["Klepání + Combo Points + klesání", "progression-defs + logic.tickComboDecay", "spodní lišta, DPS pill, strom klikání", "comboLevels, balance", "sys-combo, combo levely", "comboPoints, comboIdleSec, comboLevel"],
  ["Schopnosti a ultimátka (55)", "ability-defs + ability-stats", "spodní lišta, detail, Hrdina, dílna", "abilities, abilityRules", "schopnosti + SEZNAM-SCHOPNOSTI", "abilityLevels"],
  ["Dílna schopností (jádra/mody/recepty)", "workshop-defs + workshop-panel", "panel Dílna, náhled kombinace", "abilityCores, abilityMods, craftRecipes", "dílna", "workshop (essence, forged)"],
  ["Strom klikání (28 uzlů, jiskry)", "click-tree-defs", "panel Strom klikání", "clickTree, balance", "strom klikání", "clickTree"],
  ["Předměty, batoh, výbava, drag&drop, vzácnost", "logic genItem/equip + panels RarityMark", "batoh, detail, drop plochy", "items, affixes, rarities, sets, legendaryWeapons", "předměty, vzácnosti", "inventory, equipped, bagBonusSlots"],
  ["Kovárna a crafting", "logic forge/craft + workshop-panel", "panel Kovárna/Crafting", "forgeRules, craftRecipes", "kovárna, crafting", "inventory, materiály"],
  ["Gemy a slučování, evoluce zbraně", "hero-defs + logic mergeGems", "batoh, detail zbraně", "gems, gemProgression, weaponProgression", "gemy, zbraně", "equipped.gem/weapon"],
  ["Třídy (11) ze zbraně+ gemu, tvorba postavy", "hero-defs CLASS_COMBOS + character-generator", "tvorba, Hrdina, aréna (vrstvy výbavy)", "classes, classCombos, heroGenerator, equipLayers", "třídy", "classId, appearance"],
  ["20 statistik + zdroje", "stats-defs + stat-sources + derived", "Hrdina (sloupce, detail zdrojů)", "heroStats", "statistiky", "odvozené, neukládají se"],
  ["Talenty, vylepšení za zlato, trvalá vylepšení", "logic + progression-defs", "Hrdina (badge bodů)", "talents, levelUpgrades", "talenty", "talents, upgrades, permanent"],
  ["Zóny (12), nepřátelé, bossové, mutace, speciální", "data ZONE_DEFS + logic spawn", "aréna, detail zóny, mapa světa", "zones, enemies, bosses, spawnRules", "zóny, nepřátelé", "zone, highestZone, killsInZone"],
  ["Mapa světa a lokace", "world.tsx", "panel Mapa světa + horní tlačítko", "zones, unlocks", "mapa", "zone"],
  ["Cennosti (13 měn/materiálů)", "world.tsx CurrencyDetail", "horní panel cenností, panel Cennosti", "currencies", "měny", "gold/dust/crystals/…"],
  ["Obchod, tržiště, frakce a nabídky", "logic shop/factions + panels/world", "panely Obchod/Frakce/Tržiště", "factions, factionOffers, currencies", "frakce, obchod", "gold, factionRep"],
  ["Ozvěny družiny + expedice", "logic echoes/expeditions", "aréna, panely Ozvěny/Expedice", "expeditions, echoItems", "ozvěny, expedice", "echoes, expeditions"],
  ["Mazlíčci a vejce", "living-defs + logic pets", "aréna, panel Mazlíčci", "pets, eggs", "mazlíčci", "pets, eggs, activePet"],
  ["Souhvězdí (60 uzlů)", "logic constellation", "panel Souhvězdí", "constellation", "souhvězdí", "constellation, shards"],
  ["Prestige / Zatmění / Rozbřesk + strom úsvitu", "logic prestige/eclipse/daybreak", "panely Prestige/Rozbřesk", "balance, dawnTree", "prestige vrstvy", "prestiges, eclipses, dawnbreaks, dawnTree"],
  ["Věž ozvěn, výzvy, denní výzva, události", "logic tower/challenge/daily/events", "horní herní pruh, síně", "towerBosses, towerAffixes, echoChallenges, events", "věž, události", "tower, daily, eventState"],
  ["Achievementy, tituly, album", "logic achievements + panels", "panely Achievementy/Tituly", "achievements, titles", "achievementy", "achievements, titles, album"],
  ["Tutoriál a odemykání", "tutorial-defs + unlocks", "tutoriálové kroky, zámky s podmínkou", "tutorial, unlocks", "návod", "odvozené z postupu"],
  ["Editor + Editor mód + asset override", "editor.tsx (klik na prvek)", "horní tlačítko Editor, katalog", "všechny kategorie s reálnými poli", "editor", "catalogs, assetOverrides"],
  ["Web hry, wiki, rekordy, online", "website.tsx + wiki-graphs + server webStats/heartbeat", "horní Wiki/Web, záložky", "web, records", "wiki (sama)", "records + server presence/records"],
  ["Online chat", "chat.tsx + server chatList/chatSend", "horní tlačítko Chat, popup", "— (server tabulka chat_messages)", "chat", "server DB, ne save"],
  ["Zvuky a hudba (139 SFX + 5 skladeb)", "audio-defs + audio.ts", "nastavení, FX vrstva", "sfx, music", "SEZNAM-ZVUKU", "settings"],
  ["FX a shader arény", "fx-defs + fx.tsx + arena-shader", "aréna", "fx, assetRules", "efekty", "settings.fx*"],
  ["Save (server + localStorage záloha standalone)", "backend.ts + server loadState/saveState", "automatické ukládání, pokračování", "—", "uložení", "celý GameState v21"],
];

const failed = checks.filter((c) => !c.ok);
const md = `# Implementace a propojení – kontrola ${GAME_VERSION}

Generuje \`scripts/check-implementation.mjs\` (bun). Ověřuje, že
všechny vytvořené a dostupné prvky jsou do hry implementované a
systémy správně propojené: **data → engine → UI → editor → wiki → save**.

## Automatické kontroly (${checks.length - failed.length}/${checks.length} OK)

${checks.map((c) => `- ${c.ok ? "✅" : "❌"} **${c.name}** – ${c.detail}`).join("\n")}

## Katalogy prvků (data)

| Kategorie | Prvků | Čte engine/UI v | V editoru |
| --- | ---: | --- | --- |
${catRows.map((r) => `| ${r.cat} | ${r.count} | ${r.usedIn.slice(0, 3).join(", ") || "—"} | ${r.inEditor ? "ano" : "ne*"} |`).join("\n")}

\\* Kategorie bez editoru jsou záměrně jen pro wiki/data (např.
gemy jako rodiny určuje engine); editovatelné prvky mají v editoru
jen pole, která engine reálně čte (2.6.0).

Celkem **${catRows.reduce((a, r) => a + r.count, 0)} prvků** v ${catRows.length} kategoriích.

## Systémy a jejich propojení

| Systém | Engine | UI | Editor | Wiki/dokument | Save |
| --- | --- | --- | --- | --- | --- |
${systems.map((s) => `| ${s.join(" | ")} |`).join("\n")}

## Panely UI

${panels.map((p) => `\`${p}\``).join(", ")} – každý se vykresluje
v \`App.tsx\` (kontrola výše).

## Server akce

${actions.map((a) => `\`${a}\``).join(", ")} – každá volaná klientem
přes \`api.*\` (kontrola výše). Tabulky: saves, presence, records,
chat_messages (migrace 0001–0004).

## Novinky 2.8.0 v propojení

- **Batoh**: \`logic.bagCapacity/addItemToBag\` (základ 64 z editoru
  Balance + \`bagBonusSlots\` pro budoucí upgrady) → všechny zdroje
  lootu (zóna, věž, obchod, frakce, crafting, expedice) → batoh
  8×8 vpravo, výbava + 20 statistik mini (\`HeroStatsMini\`) vlevo
  → save v21. Plný batoh: běžný loot se rozebere na prach+úlomky
  s hláškou, vzácné kusy přetečou nad kapacitu a nikdy nemizí.
- **Wiki grafy**: \`wiki-graphs.tsx\` počítá grafy funkcemi enginu
  (\`xpForLevel\`, \`enemyStats\`, \`COMBO_THRESHOLDS\`,
  \`abilityUpgradeCost\`, šance lootu a craftingu) → záložka wiki
  v \`website.tsx\`; web texty aktualizované (combo decay, mapa,
  chat, editor mód, cennosti, vzácnost, horní panely, batoh).

## Novinky 2.7.0 v propojení

- **Popis schopností**: \`ability-defs.abilityStats\` (jedna hodnota
  na řádek, bez Škálování) → \`ability-stats\` (pevné 4 dlaždice,
  \`abilityInfoBody\` pod (i)) → hover/detail/dílna/výběr třídy.
  Pravidla v \`pravidla/PRAVIDLA-TEXTU-A-LAYOUTU.md\` §11.
- **Combo Points**: \`progression-defs\` (prahy do 10 000, grace 4 s,
  decay 5 bodů/s) → \`logic.tickComboDecay\` z hlavní smyčky App
  (jen aktivní čas) → UI body + stav klesání → editor (Combo levely
  + Balance) → wiki sys-combo → save v20 s migrací.
- **Horní panely**: cennosti (klik → detail) + UI skupina
  Mapa/Chat/Editor/Wiki/Web; Wiki otevírá \`WebsitePanel\` rovnou
  na záložce wiki (\`initialTab\`); herní pruh zóny samostatně.
- **Vzácnost**: \`panels.RarityMark/rarityGlow\` v batohu, výbavě,
  detailu i při tažení; paprsek lootu v aréně podle vzácnosti;
  legenda v detailu pod (i), katalogu rarities a wiki.

## Nalezené mezery / poctivé poznámky

- Kategorie označené „ne*“ v editoru nejsou mezera, ale záměr
  (2.6.0: jen reálně konfigurovatelné prvky); jejich data dál
  řídí engine a wiki.
- Chat a rekordy fungují jen v online prostoru; standalone
  balíček ukazuje vysvětlující offline stav (žádní falešní hráči).
- Reálný telefon (dotyk, FPS, dlouhý stisk) není ověřený –
  kontrola běží nad kódem a auditními screenshoty.
${failed.length ? `\n## ❌ Selhané kontroly\n\n${failed.map((c) => `- ${c.name}: ${c.detail}`).join("\n")}\n` : ""}
`;

mkdirSync(join(root, "release", "kontrola"), { recursive: true });
writeFileSync(join(root, "release", "kontrola", "IMPLEMENTACE-A-PROPOJENI.md"), md);
for (const c of checks) console.log(c.ok ? "OK " : "FAIL", c.name, "–", c.detail);
console.log(`\n${checks.length - failed.length}/${checks.length} kontrol OK; dokument zapsán.`);
if (failed.length) process.exit(1);
