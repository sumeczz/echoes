// Generuje release/ikony/SEZNAM-IKON.md (2.4.0): závazná definice
// jednotného stylu ikon Nocturne Relics + seznam všech grafických
// ikon hry s funkcí, použitím a anglickým promptem pro generátor.
// Data se berou z definic hry, takže seznam sedí s kódem.
// Použití: bun scripts/generate-icon-list.mjs
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { ACTION_DEFS, REQUIREMENT_DEFS } from "../client/src/game/action-defs.ts";
import { HERO_STAT_DEFS } from "../client/src/game/stats-defs.ts";
import { VERSUS_DEFS } from "../client/src/game/versus.ts";
import {
  ABILITY_CORES, ELEMENT_MODS, RIDER_MODS, RISK_MODS, SHAPE_MODS,
  TRIGGER_MODS,
} from "../client/src/game/workshop-defs.ts";
import {
  CLASS_DEFS, RARITIES, SLOT_LABELS, SLOTS, ZONE_DEFS,
} from "../client/src/game/data.ts";
import { GAME_VERSION } from "../client/src/game/version.ts";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const outDir = join(root, "release", "ikony");
mkdirSync(outDir, { recursive: true });

const STYLE = "clean pixel art game icon, single bold silhouette, "
  + "thick dark outline (#080D14), flat colors with one highlight "
  + "from top-right and one deep shadow, Nocturne Relics palette "
  + "(ink navy #0D1420 background tile, ember gold #F2B84B, echo teal "
  + "#43DCC2, arcane violet #A98AF4, sky #75B9F2, rose #EF7B91), "
  + "readable at 24 px, centered with 2 px padding on a 26x26 pixel "
  + "grid, no text, no numbers, no watermark, transparent background";
const prompt = (subject) => `${subject}, ${STYLE}`;

// UI ikony (drawIcon v sprites.tsx): [funkce, použití, EN subjekt]
const UI_ICONS = {
  album: ["Album / sbírka", "panel Více, sbírka objevů", "open collection album with a star photo"],
  bag: ["Batoh", "navigace, inventář", "brown adventurer backpack with a gold clasp"],
  boot: ["Rychlost pohybu/útoku", "statistika Rychlost útoku, štítek Rychlí", "swift winged boot in motion"],
  burst: ["Kritické poškození", "statistika Kritické poškození", "exploding star burst of critical damage"],
  calendar: ["Kalendář událostí", "horní HUD, události", "wall calendar page with marked days"],
  challenge: ["Výzva", "denní výzva, aréna výzev", "two crossed echo banners facing off"],
  clickTree: ["Strom klikání", "panel stromu klikání, combo", "glowing teal click tree with gold sparks"],
  clover: ["Štěstí", "statistika Štěstí", "four-leaf clover, lucky green"],
  constellation: ["Souhvězdí", "navigace, prestige strom", "connected constellation stars"],
  cooldown: ["Cooldown / čas", "statistika Redukce cooldownů, štítek Rotace", "hourglass with falling gold sand"],
  cores: ["Sluneční jádra", "měna Zatmění", "glowing solar core orb with rays"],
  crit: ["Šance na krit", "statistika Šance na krit, štítek Krit build", "critical strike star impact"],
  crystals: ["Krystaly", "měna překování", "cluster of sky-blue crystals"],
  daily: ["Denní odměna", "denní bonus", "calendar page with a gift star"],
  dawn: ["Rozbřesk", "prestige vrstva Rozbřesk", "sunrise over a dark horizon"],
  dawnCrystals: ["Krystaly rozbřesku", "měna Rozbřesku", "gold dawn crystal cluster"],
  defense: ["Obrana", "statistika Obrana, štítek Pancéřovaní", "sturdy steel shield with rivets"],
  dexterity: ["Obratnost", "statistika Obratnost", "swift feather with motion lines"],
  dust: ["Magický prach", "měna z rozebírání", "sparkling magic dust pile"],
  echoShards: ["Střepy ozvěn", "měna ozvěn", "violet echo crystal shards"],
  echoes: ["Ozvěny", "navigace, družina ozvěn, štítek Družina", "two ghostly echo companions, teal and violet"],
  eclipse: ["Zatmění", "prestige vrstva Zatmění", "gold sun eclipsed by a dark moon"],
  editor: ["Editor", "herní editor prvků", "paintbrush editing a pixel tile"],
  egg: ["Vejce mazlíčka", "batoh, líhnutí", "speckled magical pet egg"],
  essence: ["Esence schopností", "měna dílny schopností", "violet essence star crystal"],
  expedition: ["Expedice", "expedice ozvěn", "brass expedition compass"],
  faction: ["Frakce / reputace", "frakce zón, obchod", "faction banner crest"],
  fight: ["Boj", "navigace Boj, útok", "two crossed swords"],
  gold: ["Zlato", "základní měna, štítek Ekonomika", "shiny gold coin with embossed center"],
  hand: ["Síla klepnutí", "statistika Síla klepnutí, štítek Klepání", "tapping hand with impact spark"],
  heart: ["Životy (HP)", "statistika Životy, štítek Doražení", "red heart with highlight"],
  hero: ["Hrdina", "navigace Hrdina, talentové body", "knight hero portrait with sword and shield"],
  intellect: ["Inteligence", "statistika Inteligence, škálování", "open spellbook with arcane rune"],
  legendary: ["Legendární předmět", "pojmenované legendy", "glowing named legendary blade"],
  level: ["Úroveň", "úroveň hrdiny, trvalé body", "level-up arrow badge"],
  lifesteal: ["Vysátí života", "statistika Vysátí života", "vampire fang draining a red drop"],
  loot: ["Šance na loot", "statistika Šance na loot", "loot pouch with a clover"],
  "mat-echo": ["Ozvěnový materiál", "crafting materiál", "teal echo ore chunks"],
  "mat-gold": ["Zlatý materiál", "crafting materiál", "gold ore chunks"],
  "mat-silver": ["Stříbrný materiál", "crafting materiál", "silver ore chunks"],
  material: ["Materiál", "crafting materiály obecně", "copper ore chunks"],
  more: ["Více", "navigace Více", "three dots menu"],
  music: ["Hudba", "nastavení hudby, soundtrack", "two music notes with echo beam"],
  online: ["Právě online", "web hry, ukazatel hráčů", "glowing online presence dot with rings"],
  pet: ["Mazlíček", "panel mazlíčků", "cute pixel pet companion"],
  prestige: ["Prestige", "prestige běh, měna střepů", "teal prestige arrow rising"],
  records: ["Rekordy", "žebříčky webu hry", "record scroll with a medal"],
  regen: ["Regenerace", "statistika Regenerace", "green healing cross with leaves"],
  resistance: ["Odolnost", "statistika Odolnost", "runic ward shield resisting magic"],
  set: ["Set výbavy", "setové bonusy", "armor set: helm, cuirass and sword trio"],
  settings: ["Nastavení", "panel nastavení", "gear cog settings wheel"],
  shards: ["Střepy času", "měna prestige", "teal time crystal shards"],
  shield: ["Štít", "statistika Štít, štítek Přežití", "glowing magic energy shield"],
  sound: ["Zvuk", "nastavení zvuku", "speaker with sound waves"],
  sparks: ["Jiskry ozvěn", "měna stromu klikání", "gold echo spark star"],
  strength: ["Síla", "statistika Síla", "flexed strong arm"],
  sword: ["Poškození", "statistika Poškození, min–max dmg", "upright steel sword"],
  target: ["Cíl", "zaměření, přesnost", "red and white target bullseye"],
  title: ["Titul", "tituly hrdiny", "golden crown title badge"],
  tower: ["Věž ozvěn", "věž, patra", "dark echo tower with teal beacon"],
  trophy: ["Trofej / úspěch", "úspěchy, rekordy", "gold trophy cup"],
  vitality: ["Vitalita", "statistika Vitalita", "vital life flame in a chest emblem"],
  web: ["Web hry", "web a wiki hry", "globe with meridians"],
  wiki: ["Wiki", "herní wiki", "open wiki book with violet spine"],
  xp: ["Bonus zkušeností", "statistika Bonus zkušeností", "experience star with level arrow"],
  zone: ["Zóna", "výběr zóny, požadavek zóny", "two mountain peaks with a flag"],
  chat: ["Chat", "tlačítko online chatu hráčů, badge nových zpráv", "speech bubble with three dots"],
  map: ["Mapa světa", "tlačítko mapy světa, výběr cesty", "folded treasure map with a dashed path and X mark"],
  elite: ["Elita", "elita v detailu zóny, lov elit", "golden crown above a star"],
  mutation: ["Mutace lokace", "efekty a mutace zóny v detailu lokace", "purple spiral vortex rune"],
};

// Ověření úplnosti proti sprites.tsx: každá drawIcon ikona musí
// mít záznam výše, jinak generátor selže (žádná ikona bez popisu).
const sprites = readFileSync(
  join(root, "client", "src", "game", "sprites.tsx"), "utf8");
const drawn = [...sprites.matchAll(/name === "([a-zA-Z-]+)"/g)]
  .map((m) => m[1]);
const missing = [...new Set(drawn)].filter((n) => !(n in UI_ICONS));
if (missing.length) {
  throw new Error(`Chybí popis UI ikon: ${missing.join(", ")}`);
}

const esc = (t) => String(t).replaceAll("|", "\\|");
const table = (head, rows) => [
  `| ${head.join(" | ")} |`,
  `| ${head.map(() => "---").join(" | ")} |`,
  ...rows.map((r) => `| ${r.map(esc).join(" | ")} |`),
].join("\n");

const lines = [];
lines.push(`# Seznam grafických ikon — Ozvěny pixelového království ${GAME_VERSION}`);
lines.push("");
lines.push("Všechny grafické ikony hry: funkce, kde se používají a anglický");
lines.push("prompt pro generátor ikon. Dokument se generuje z definic hry");
lines.push("(`scripts/generate-icon-list.mjs`), takže sedí s kódem. Ikony");
lines.push("schopností (44 + 11 + 25) popisuje `schopnosti/SEZNAM-SCHOPNOSTI.md`,");
lines.push("zvuky `zvuky/SEZNAM-ZVUKU.md`.");
lines.push("");
lines.push("## Jednotný styl ikon (závazný)");
lines.push("");
lines.push("- **Technika:** čistý pixel art na mřížce 26×26 px, kreslený po");
lines.push("  pixelech. Nikdy SVG ani vektor převedený na PNG.");
lines.push("- **Silueta:** jeden výrazný tvar podle funkce; hráč musí ikonu");
lines.push("  poznat bez popisku i ve velikosti 24 px. Žádný text ani čísla");
lines.push("  uvnitř ikony.");
lines.push("- **Obrys:** silný tmavý outline `#080D14` kolem siluety.");
lines.push("- **Světlo:** ploché barvy, jeden highlight zprava nahoře, jeden");
lines.push("  hluboký stín. Žádné gradienty, žádná záře přes celou ikonu");
lines.push("  (glow jen výjimečný stav: připravená ultimátka, nový loot).");
lines.push("- **Paleta Nocturne Relics:** inkoustové pozadí `#0D1420`/`#131E2B`,");
lines.push("  ember zlato `#F2B84B` (odměny), echo tyrkys `#43DCC2` (energie/");
lines.push("  potvrzení), arcane fialová `#A98AF4` (magie), sky `#75B9F2`");
lines.push("  (informace), rose `#EF7B91` (nebezpečí). Barva nikdy není");
lines.push("  jediný nositel stavu — vždy i tvar/štítek (zámek, MAX, ✓, !).");
lines.push("- **Tvary skupin:** schopnosti = kruh s dvojitým prstencem;");
lines.push("  předměty = hranatý tile s barvou vzácnosti; UI akce = zaoblený");
lines.push("  čtverec; HUD měny = kruhový medailon; strom klikání = osmiúhelník;");
lines.push("  statistiky v dlaždici = ikona v malém čtvercovém rámečku + label.");
lines.push("- **Velikosti:** 15–18 px čipy, 20–26 px dlaždice a tlačítka,");
lines.push("  34–52 px hlavičky detailů, 64–72 px aréna schopností.");
lines.push("  Dotykový cíl vždy min. 44×44 px, i když je ikona menší.");
lines.push("- **Popisek:** každá ikona má hover/dlouhý stisk s názvem a funkcí;");
lines.push("  v popisu schopnosti/předmětu je u ikony vždy viditelný label.");
lines.push("- **Stejný asset všude:** předmět vypadá stejně v batohu, na zemi");
lines.push("  i nasazený na postavě; statistika má stejnou ikonu v panelu");
lines.push("  Hrdina, detailu předmětu i popisu schopnosti.");
lines.push("- **Základní prompt pro generátor** (doplň subjekt z tabulek):");
lines.push("");
lines.push("```text");
lines.push(prompt("<subject>"));
lines.push("```");
lines.push("");

lines.push(`## UI ikony (${Object.keys(UI_ICONS).length})`);
lines.push("");
lines.push(table(
  ["Ikona (kind)", "Funkce", "Použití", "Prompt (EN)"],
  Object.entries(UI_ICONS).sort(([a], [b]) => a.localeCompare(b))
    .map(([name, [fn, use, subject]]) =>
      [`icon:${name}`, fn, use, prompt(subject)]),
));
lines.push("");

lines.push(`## Akční tlačítka (${ACTION_DEFS.length})`);
lines.push("");
lines.push("Jedna funkce = jedna silueta v zaobleném čtverci, tón podle");
lines.push("kategorie (primary tyrkys, gold zlato, danger rose, arcane fialová).");
lines.push("");
lines.push(table(
  ["Ikona (kind)", "Akce", "Kategorie / tón", "Funkce", "Prompt (EN)"],
  ACTION_DEFS.map((a) => [
    `action:${a.id}`, `${a.nameCs} (${a.nameEn})`,
    `${a.category} / ${a.tone}`, a.descCs,
    prompt(`${a.nameEn.toLowerCase()} action button icon`),
  ]),
));
lines.push("");

lines.push(`## Statistiky hrdiny (${HERO_STAT_DEFS.length})`);
lines.push("");
lines.push(table(
  ["Ikona (kind)", "Statistika", "Účel", "Prompt (EN)"],
  HERO_STAT_DEFS.map((d) => [
    d.icon, `${d.cs} (${d.en})`, d.shortCs,
    prompt(`${d.en.toLowerCase()} hero statistic icon`),
  ]),
));
lines.push("");

lines.push(`## Měny a požadavky (${REQUIREMENT_DEFS.length})`);
lines.push("");
lines.push(table(
  ["Ikona (kind)", "Měna / požadavek", "Barva", "Funkce", "Prompt (EN)"],
  REQUIREMENT_DEFS.map((d) => [
    d.icon, `${d.nameCs} (${d.nameEn})`, d.color, d.descCs,
    prompt(`${d.nameEn.toLowerCase()} currency icon`),
  ]),
));
lines.push("");

lines.push(`## Štítky „proti komu vhodné“ (${Object.keys(VERSUS_DEFS).length})`);
lines.push("");
lines.push(table(
  ["Ikona (kind)", "Štítek", "Barva", "Proč", "Prompt (EN)"],
  Object.entries(VERSUS_DEFS).map(([id, d]) => [
    d.icon, `${d.cs} (${d.en})`, d.color, d.whyCs,
    prompt(`${d.en.toLowerCase()} enemy type badge icon`),
  ]),
));
lines.push("");

const modSection = (title, mods, subject) => {
  lines.push(`## ${title} (${mods.length})`);
  lines.push("");
  lines.push(table(
    ["Prvek", "Funkce", "Prompt (EN)"],
    mods.map((m) => [
      `${m.nameCs} (${m.nameEn})`, m.descCs,
      prompt(`${m.nameEn.toLowerCase()} ${subject} icon`),
    ]),
  ));
  lines.push("");
};
modSection("Jádra dílny schopností", ABILITY_CORES, "ability core");
modSection("Elementy dílny", ELEMENT_MODS, "element");
modSection("Tvary / cíle dílny", SHAPE_MODS, "ability shape");
modSection("Spouštěče dílny", TRIGGER_MODS, "ability trigger");
modSection("Vedlejší efekty dílny", RIDER_MODS, "rider effect");
modSection("Cena / riziko dílny", RISK_MODS, "risk");

lines.push(`## Vzácnosti předmětů (${RARITIES.length})`);
lines.push("");
lines.push("Vzácnost nese barva rámečku tile a názvu, ne samostatná ikona.");
lines.push("");
lines.push(table(
  ["Vzácnost", "Barva", "Affixy", "Prompt (EN)"],
  RARITIES.map((r) => [
    `${r.cs} (${r.en})`, r.color, String(r.affixes),
    prompt(`${r.en.toLowerCase()} rarity item tile frame, ${r.color} border`),
  ]),
));
lines.push("");

lines.push(`## Sloty výbavy (${SLOTS.length})`);
lines.push("");
lines.push(table(
  ["Slot", "Prompt (EN)"],
  SLOTS.map((slot) => [
    `${SLOT_LABELS[slot].cs} (${SLOT_LABELS[slot].en})`,
    prompt(`${SLOT_LABELS[slot].en.toLowerCase()} equipment item icon`),
  ]),
));
lines.push("");

lines.push(`## Třídy hrdiny (${CLASS_DEFS.length})`);
lines.push("");
lines.push("Ikona třídy = postava třídy (hlava, zbroj a zbraň podle třídy),");
lines.push("stejná v aréně, panelu Hrdina i výběru třídy.");
lines.push("");
lines.push(table(
  ["Třída", "Role", "Prompt (EN)"],
  CLASS_DEFS.map((c) => [
    `${c.cs} (${c.en})`, c.role,
    prompt(`${c.en.toLowerCase()} hero character portrait, ${c.role} class`),
  ]),
));
lines.push("");

lines.push(`## Zóny (${ZONE_DEFS.length})`);
lines.push("");
lines.push(table(
  ["Zóna", "Akcent", "Prompt (EN)"],
  ZONE_DEFS.map((z) => [
    `${z.cs} (${z.en})`, z.accent,
    prompt(`${z.en.toLowerCase()} zone landscape emblem`),
  ]),
));
lines.push("");

lines.push("## Stavy tlačítek a prvků");
lines.push("");
lines.push(table(
  ["Stav", "Zobrazení", "Prompt (EN)"],
  [
    ["Dostupné", "zelená tečka v rohu dlaždice", prompt("small green ready dot badge")],
    ["Zamčeno", "zámek + šedý tón, důvod v popisku", prompt("padlock locked badge")],
    ["MAX", "zlatý štítek MAX", prompt("gold MAX level badge")],
    ["Chybí suroviny", "červený štítek !, chybějící množství v detailu", prompt("red exclamation missing resources badge")],
    ["Cooldown", "stmavená ikona + odpočet, ikona čitelná", prompt("cooldown clock sweep overlay")],
    ["Vybráno", "tyrkysový rámeček + světlejší pozadí", prompt("teal selected frame highlight")],
    ["Nový loot", "zlatý paprsek a rámeček na zemi", prompt("gold loot beam marker")],
    ["Info (i)", "kruhová ikonka i, podrobný popis", prompt("circled letter i information icon")],
  ],
));
lines.push("");
lines.push("## Poznámky");
lines.push("");
lines.push("- Nová ikona vzniká jen podle stylu výše a hned se přidá sem");
lines.push("  (generátor selže, když ikona v kódu nemá popis).");
lines.push("- Ikona bez srozumitelné funkce se nepoužívá; raději label + ikona.");
lines.push("- Barvy elementů, měn a vzácností se nemění bez změny tohoto dokumentu.");
lines.push("");

writeFileSync(join(outDir, "SEZNAM-IKON.md"), lines.join("\n"));
console.log(`SEZNAM-IKON.md: UI ${Object.keys(UI_ICONS).length}, akce ${ACTION_DEFS.length}, `
  + `statistiky ${HERO_STAT_DEFS.length}, měny ${REQUIREMENT_DEFS.length}`);
