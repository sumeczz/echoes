// Generuje release/grafika/TILESETY-PROMPTY.md (2.9.0): závazné
// pravidlo PNG tilesetů 5×5 a hotový anglický prompt ke každému
// tilesetu pro celou hru včetně přesného seznamu 25 dlaždic.
// Použití: bun scripts/generate-tileset-prompts.mjs
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import {
  ABILITY_NAMES, CLASS_DEFS, defaultCatalogs,
} from "../client/src/game/data.ts";
import { GAME_VERSION } from "../client/src/game/version.ts";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const outDir = join(root, "release", "grafika");
mkdirSync(outDir, { recursive: true });
const cats = defaultCatalogs();
const en = (cat) => (cats[cat] ?? []).map((i) => i.nameEn);
const chunk = (arr, n) => {
  const out = [];
  for (let i = 0; i < arr.length; i += n) out.push(arr.slice(i, i + n));
  return out;
};
const pad25 = (arr, filler) => {
  const out = [...arr];
  let i = 0;
  while (out.length < 25) out.push(`${filler} variant ${++i}`);
  return out.slice(0, 25);
};

const STYLE = "clean pixel art, strong dark outline (#080D14), flat colors, " +
  "one highlight from top-right, one deep shadow, Nocturne Relics palette " +
  "(ink navy, ember gold #F2B84B, echo teal #43DCC2, arcane violet #A98AF4, " +
  "sky #75B9F2, rose #EF7B91), readable at small size";
const gridPrompt = (subject, tiles) => [
  `Create one PNG sprite tileset sheet, exactly 5 rows x 5 columns = 25 tiles, ` +
  `each tile 256x256 px, whole sheet 1280x1280 px, transparent background, ` +
  `no outer border, no gaps between tiles, do not draw grid lines or frames. ` +
  `Subject: ${subject}. Style for every tile: ${STYLE}. ` +
  `All 25 subjects at the same scale, same outline thickness, same light direction, ` +
  `each centered in its tile with about 16 px inner padding, nothing touching tile edges. ` +
  `No text, no numbers, no labels, no logo, no watermark, no background scenery. ` +
  `Tiles in exact order, row by row:`,
  ...[0, 1, 2, 3, 4].map((r) =>
    `Row ${r + 1}: ${tiles.slice(r * 5, r * 5 + 5).join("; ")}.`),
].join("\n");

const sets = [];
const add = (id, titleCs, subject, tiles, noteCs) =>
  sets.push({ id, titleCs, subject, tiles: pad25(tiles, subject), noteCs });

const weapons = ["steel longsword with teal pommel gem", "heavy battle axe with ember runes",
  "wooden staff with floating violet crystal", "curved longbow with glowing teal string",
  "pair of curved shadow daggers", "massive war hammer with golden sun emblem"];
add("tileset-weapons-01", "Zbraně a evoluce",
  "hero weapons, single item icon per tile, three-quarter view",
  [...weapons.map((w) => `${w} (plain form)`),
   ...weapons.map((w) => `${w} (honed form, brighter edge)`),
   ...weapons.map((w) => `${w} (runed form, glowing runes)`),
   "round shield", "spell book", "levitating orb offhand", "buckler shield",
   "levitating arcane orb weapon with orbiting shards (proposal)",
   "echo-form sword with teal echo trail", "echo-form staff with teal echo trail"],
  "Orb je návrh (zatím ve hře není); evoluce = detail navíc, ne jiná silueta.");
add("tileset-armor-01", "Zbroj a doplňky podle slotů",
  "armor and accessory item icons, single item per tile",
  ["steel helmet", "hood", "golden crown", "circlet",
   "plate chest armor", "mage robe", "carapace armor", "leather vest",
   "travel cloak", "hooded cloak", "echo cloak", "shadow wings cloak",
   "leather gloves", "claw gauntlets", "bracers",
   "travel boots", "sandals", "forged greaves",
   "gem ring", "signet ring", "plain band ring",
   "amulet", "pendant", "talisman", "loot chest"],
  "Vzácnost řeší UI drahokam + tečky, asset je bez rámečku.");
add("tileset-gems-currencies-01", "Gemy, materiály a měny",
  "faceted gems, materials and currency icons, single item per tile",
  [...en("gems").map((g) => `${g} faceted gemstone`),
   ...en("currencies").map((c) => `${c} currency icon`),
   "echo spark", "ability essence vial", "sun core", "dawn crystal"],
  "13 měn katalogu vč. 4 materiálů pásem; poslední 4 dlaždice jsou velké verze klíčových měn.");
add("tileset-characters-01", "Třídy hrdiny a mazlíčci",
  "full-body pixel art characters, side view, heroes facing right, pets facing right",
  [...CLASS_DEFS.map((c) => `${c.en} hero`),
   ...en("pets").map((p) => `${p} pet companion`),
   "base hero body template", "echo hero translucent teal version"],
  "Ozvěny sdílí asset třídy s průsvitností; vrstvy výbavy se kotví na tělo.");
add("tileset-enemies-01", "Nepřátelé, prefixy a role",
  "full-body pixel art monsters, side view facing left",
  ["round slime monster", "wolf-like beast monster", "skeleton warrior",
   "horned fire imp", "stone golem with crystal core", "giant venom spider",
   "floating ghost", "mushroom monster",
   "golden slime variant", "armored skeleton variant", "swift beast variant",
   "echo-touched ghost variant", "elite crown overlay monster",
   "tank role monster with tower shield", "healer role monster with staff",
   "damage dealer monster with claws", "support monster with banner",
   "buffer monster with drum", "summoner monster with portal",
   "meadow slime with flower", "ice golem variant", "lava imp variant",
   "crystal spider variant", "undead skeleton variant", "void ghost variant"],
  "Varianty zón = paleta + detail; role healer/support/buffer jsou návrh pro skupinový boj.");
add("tileset-bosses-01", "Bossové",
  "large full-body pixel art boss monsters, side view facing left, unique silhouettes",
  ["Slime King boss", "Shroom Mother boss", "Ruins Pharaoh boss",
   "Ice Queen boss", "Magma Giant boss", "Swamp Shadow boss",
   "Sky Warden boss", "Crystal Tyrant boss", "Lord of Dead boss",
   "Ancient Dragon boss", "Star Eater boss", "First Echo boss",
   "Warden of the First Floor tower boss", "Echo of the Knight tower boss",
   "Mother of Shards tower boss", "Silent Bellringer tower boss",
   "Lord of the Stair tower boss", "King's Double tower boss",
   "Heart of the Tower boss", "The Last Echo tower boss",
   "daily challenge guardian boss", "echo challenge choir boss",
   "echo challenge storm boss", "echo challenge silent boss",
   "final choir boss"],
  "Boss +25 % proti běžnému nepříteli, detailnější silueta.");

const abilityTiles = [];
for (const c of CLASS_DEFS) {
  for (const [cs, nameEn] of ABILITY_NAMES[c.id]) abilityTiles.push(`${nameEn} ability icon`);
  abilityTiles.push(`${c.en} ultimate ability icon, golden ring`);
}
chunk(abilityTiles, 25).forEach((tiles, i) =>
  add(`tileset-abilities-0${i + 1}`, `Ikony schopností a ultimátek ${i + 1}/3`,
    "ability icons inside a circle with double ring, bold single symbol per tile",
    tiles, "Kruh s dvojitým prstencem kreslí UI; dlaždice je symbol uvnitř."));
chunk(en("abilityCores").map((n) => `${n} workshop core icon`), 25)
  .forEach((tiles, i) =>
    add(`tileset-workshop-cores-0${i + 1}`, "Jádra dílny schopností",
      "workshop ability core icons inside a circle with double ring", tiles,
      "25 jader = přesně jeden tileset."));
chunk(en("abilityMods").map((n) => `${n} workshop component icon`), 25)
  .forEach((tiles, i) =>
    add(`tileset-workshop-mods-0${i + 1}`, `Komponenty dílny ${i + 1}/2`,
      "small workshop component icons, single symbol per tile", tiles,
      "Element/tvar/spouštěč/rider/riziko; doplňkové dlaždice jsou varianty elementů."));
add("tileset-ui-01", "UI ikony – navigace a nástroje",
  "UI action icons, single bold symbol per tile, rounded-square friendly",
  ["fight swords icon", "hero portrait icon", "echoes icon", "backpack icon",
   "constellation icon", "more menu icon", "world map icon", "chat icon",
   "editor pencil icon", "wiki book icon", "website globe icon",
   "settings gear icon", "sound on icon", "sound off icon", "music icon",
   "info i icon", "lock icon", "unlock icon", "check mark icon",
   "warning exclamation icon", "star icon", "trophy icon", "calendar icon",
   "clock icon", "heart icon"],
  "Dotykový cíl min. 44×44 px řeší UI, ikona se zobrazuje 20–34 px.");
chunk(en("actionButtons").filter((n) => !n.toLowerCase().includes("tooltip"))
  .map((n) => `${n} action icon`), 25).forEach((tiles, i) =>
  add(`tileset-actions-0${i + 1}`, `Akční tlačítka ${i + 1}/3`,
    "UI action button icons, single bold symbol per tile", tiles,
    "Tón tlačítka podle funkce kreslí UI, asset je symbol."));
add("tileset-stats-01", "Statistiky hrdiny a požadavky",
  "hero statistic icons, single bold symbol per tile",
  [...en("heroStats").map((n) => `${n} statistic icon`),
   "level requirement icon", "zone requirement icon", "prestige requirement icon",
   "kills requirement icon", "album requirement icon"],
  "Stejná ikona v Hrdinovi, batohu, detailu i tooltipu.");
chunk(en("fx").slice(0, 75).map((n) => `${n} spell effect sprite`), 25)
  .forEach((tiles, i) =>
    add(`tileset-fx-0${i + 1}`, `FX efekty ${i + 1}/3 (klíčové sprity)`,
      "pixel art spell effect sprites, glowing center, transparent edges", tiles,
      "Částice dál řídí parametry FX; dlaždice je klíčový sprite efektu."));
add("tileset-sets-legendary-01", "Sety, legendární zbraně, ozvěnové předměty",
  "legendary item icons, single item per tile, brighter detail",
  [...en("setPieces").map((n) => `${n} set piece`),
   "set bonus emblem"],
  "24 kusů setů + znak setu; legendární zbraně a ozvěnové předměty jsou v dalším tilesetu.");
add("tileset-legendary-eggs-01", "Legendární zbraně, vejce a tituly",
  "legendary weapon, pet egg and title emblem icons, single item per tile",
  [...en("legendaryWeapons").map((n) => `${n} legendary weapon`),
   ...en("echoItems").map((n) => `${n} echo item`),
   ...en("pets").map((p) => `${p} pet egg`),
   "title emblem banner"],
  "Vejce podle zóny mazlíčka, tituly jako emblém.");
add("tileset-locations-01", "Lokace, mapa světa a prvky pozadí",
  "small location and map element icons, single symbol per tile",
  ["market stall icon", "echo tower icon", "forge anvil icon",
   "ability workshop icon", "crafting table icon", "expedition flag icon",
   "faction hall icon", "constellation shrine icon", "treasures vault icon",
   "world map path node", "locked zone node", "current zone marker",
   "boss gate icon", "elite marker icon", "mutation icon",
   "meadow background prop", "mushroom forest prop", "sand ruins prop",
   "ice cave prop", "lava mine prop", "swamp prop", "sky isle prop",
   "crystal depth prop", "undead field prop", "echo heart prop"],
  "Celá pozadí zón a mapa se generují samostatně 16:9, ne jako tileset.");
add("tileset-events-factions-01", "Události, frakce a expedice",
  "event, faction and expedition emblem icons, single symbol per tile",
  [...en("events").map((n) => `${n} event emblem`),
   ...en("factions").map((n) => `${n} faction emblem`),
   ...en("expeditions").map((n) => `${n} expedition icon`)].slice(0, 25),
  "Znak frakce se používá v detailu zóny, síni frakce i mapě.");

const L = [];
L.push(`# Tilesety a prompty — Ozvěny pixelového království ${GAME_VERSION}`);
L.push("");
L.push("Nové grafické assety se generují jako **PNG tilesety**, aby se");
L.push("zkrátil čas generování. Tento dokument je závazné pravidlo");
L.push("tilesetů a hotové prompty pro celou hru. Navazuje na");
L.push("`grafika/PREVOD-NA-FINALNI-ASSETY.md`, `ikony/SEZNAM-IKON.md`");
L.push("a `parametry/PARAMETRY-HRY.md`.");
L.push("");
L.push("## 1. Závazné pravidlo tilesetů 5×5");
L.push("");
L.push("- **Všechny tilesety: 5 řádků × 5 sloupců = 25 dlaždic.**");
L.push("  Žádný jiný rozměr mřížky, žádné generování po jedné dlaždici.");
L.push("- **Velikost:** dlaždice 256×256 px, celý list 1280×1280 px,");
L.push("  PNG s **průhledným pozadím**.");
L.push("- **Mezery a okraj:** žádný vnější okraj, žádné mezery mezi");
L.push("  dlaždicemi, mřížka se nekreslí (žádné čáry ani rámečky).");
L.push("  Subjekt je vycentrovaný v dlaždici s vnitřním odsazením");
L.push("  ~16 px a nedotýká se okraje dlaždice.");
L.push("- **Jednotný styl Nocturne Relics:** čistý pixel art, silný tmavý");
L.push("  outline `#080D14`, ploché barvy, jeden highlight zprava");
L.push("  nahoře, jeden hluboký stín, paleta ember `#F2B84B`, echo");
L.push("  `#43DCC2`, arcane `#A98AF4`, sky `#75B9F2`, rose `#EF7B91`.");
L.push("  Žádné SVG, žádný vektor převedený na PNG, žádné gradienty");
L.push("  přes celou dlaždici.");
L.push("- **Stejné měřítko:** všech 25 dlaždic stejná velikost subjektu,");
L.push("  tloušťka outline a směr světla. Do jednoho tilesetu patří");
L.push("  jen prvky stejné skupiny a velikosti; nepatří tam pozadí");
L.push("  zón, mapa světa, cover ani banner (generují se samostatně");
L.push("  16:9 / 630×500) a nemíchají se postavy s ikonami měn.");
L.push("- **Žádné texty navíc:** žádné popisky, čísla, názvy, loga ani");
L.push("  vodoznaky v obrázku; pořadí dlaždic určuje tento dokument.");
L.push("- **Pojmenování:** soubor `tileset-<skupina>-<cislo>.png`");
L.push("  (např. `tileset-weapons-01.png`) v `client/src/assets/tilesets/`;");
L.push("  dlaždice se označuje `r<řádek>c<sloupec>` (řádek i sloupec");
L.push("  1–5, počítáno zleva nahoře) a v asset registry se mapuje na");
L.push("  `kind` prvku. Pořadí 25 dlaždic níže je závazné.");
L.push("- **Rozřezání a napojení:** list se při buildu rozřeže na");
L.push("  25 PNG 256×256 (uložený asset 96×96 ikony / 128×128 aktéři),");
L.push("  nebo se použije jako sprite sheet; `PixelSprite` bere asset");
L.push("  z registry podle `kind`, editor výměna assetu nabízí dlaždice");
L.push("  stejné skupiny jako varianty, vlastní obrázek má přednost,");
L.push("  chybějící asset kryje procedurální fallback.");
L.push("- **Kontrola kvality a konzistence:** každá dlaždice správný");
L.push("  subjekt podle pořadí, čitelnost v cílové velikosti (ikona");
L.push("  24 px), outline, paleta, průhlednost, subjekt se nedotýká");
L.push("  okraje, žádný vektorový vzhled. Vadné dlaždice se sbírají do");
L.push("  opravného tilesetu 5×5, nikdy se negeneruje jedna dlaždice");
L.push("  mimo mřížku.");
L.push("");
L.push(`## 2. Seznam tilesetů pro celou hru (${sets.length} tilesetů, ${sets.length * 25} dlaždic)`);
L.push("");
L.push("| Tileset | Obsah | Fáze |");
L.push("| --- | --- | --- |");
for (const s of sets) L.push(`| \`${s.id}.png\` | ${s.titleCs} | viz PREVOD-NA-FINALNI-ASSETY kap. 7 |`);
L.push("");
L.push("Pozadí 12 zón, mapa světa, cover a banner nejsou tilesety —");
L.push("prompty jsou v `parametry/PARAMETRY-HRY.md` (zóny) a dokumentu");
L.push("převodu (formáty).");
L.push("");
L.push("## 3. Hotové prompty (anglicky, kopírovat celé)");
L.push("");
for (const s of sets) {
  L.push(`### ${s.id}.png — ${s.titleCs}`);
  L.push("");
  if (s.noteCs) { L.push(s.noteCs); L.push(""); }
  L.push("Dlaždice v pořadí řádků:");
  L.push("");
  [0, 1, 2, 3, 4].forEach((r) => {
    L.push(`- Řádek ${r + 1}: ` + s.tiles.slice(r * 5, r * 5 + 5)
      .map((t, c) => `r${r + 1}c${c + 1} ${t}`).join("; "));
  });
  L.push("");
  L.push("```text");
  L.push(gridPrompt(s.subject, s.tiles));
  L.push("```");
  L.push("");
}
L.push(`*Generováno z dat hry ${GAME_VERSION} – \`bun scripts/generate-tileset-prompts.mjs\`.*`);
L.push("");
writeFileSync(join(outDir, "TILESETY-PROMPTY.md"), L.join("\n"));
console.log(`TILESETY-PROMPTY.md: ${sets.length} tilesetů, ${L.length} řádků`);
