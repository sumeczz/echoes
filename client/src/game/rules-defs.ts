// Pravidla království (1.3.0): závazné definice pro generování
// grafických assetů, návrh schopností a spawnování nepřátel.
// Jeden zdroj pravdy pro hru, editor, wiki i testy: budoucí obsah
// (nový předmět, schopnost, zóna, nepřítel) se navrhuje podle těchto
// tabulek a validátor v editoru hlídá odchylky. Žádné SVG, žádný
// vektor převedený na PNG – všechny assety jsou čistý pixel art
// kreslený z pixelové mřížky (sprites.tsx / fx-defs.ts).

import {
  ABILITY_EFFECT_LABELS, abilityParamsOf, parseAbilityId,
  type AbilityEffect, type AbilityItemLike,
} from "./ability-defs";

export type RuleLang = "cs" | "en";

// ---------------------------------------------------------------------------
// 1) Grafický manuál: skupiny, barevné kódování a rámečky
// ---------------------------------------------------------------------------

/** Skupina assetu určuje tvar rámečku, pozadí a barevný kód.
 * Předměty = hranatý neutrální rámeček (vzácnost nese drahokam + tečky, ne zlatý rám), UI = zaoblený tyrkysový,
 * HUD = kruhový jantarový, schopnosti = kruhový fialový s dvojitým
 * prstencem, strom klikání = osmiúhelník, postavy a svět bez rámečku
 * (stojí přímo v aréně). Skupina jde poznat i bez barvy, jen tvarem. */
export type AssetGroup = "item" | "ui" | "hud" | "ability" | "click" | "actor" | "world";

export interface AssetGroupDef {
  id: AssetGroup;
  code: string;
  nameCs: string; nameEn: string;
  frameShapeCs: string; frameShapeEn: string;
  frameColor: string;
  bgColor: string;
  /** CSS border-radius rámečku v náhledech a ikonách */
  radius: string;
  /** dvojitý prstenec (schopnosti) */
  doubleRing?: boolean;
  /** osmiúhelník přes clip-path (strom klikání) */
  octagon?: boolean;
  /** bez rámečku a pozadí (postavy v aréně, pozadí zón) */
  frameless?: boolean;
}

export const ASSET_GROUPS: Record<AssetGroup, AssetGroupDef> = {
  item: {
    id: "item", code: "ITM", nameCs: "Předměty", nameEn: "Items",
    frameShapeCs: "hranatý čtverec, ostré rohy", frameShapeEn: "sharp-cornered square",
    frameColor: "#3B536A", bgColor: "#131E2B", radius: "4px",
  },
  ui: {
    id: "ui", code: "UI", nameCs: "UI ikony", nameEn: "UI icons",
    frameShapeCs: "zaoblený čtverec", frameShapeEn: "rounded square",
    frameColor: "#43DCC2", bgColor: "#12262b", radius: "30%",
  },
  hud: {
    id: "hud", code: "HUD", nameCs: "HUD ikony", nameEn: "HUD icons",
    frameShapeCs: "kruh", frameShapeEn: "circle",
    frameColor: "#F0B85A", bgColor: "#2b1a10", radius: "50%",
  },
  ability: {
    id: "ability", code: "ABL", nameCs: "Ikony schopností", nameEn: "Ability icons",
    frameShapeCs: "kruh s dvojitým prstencem", frameShapeEn: "circle with a double ring",
    frameColor: "#A98AF4", bgColor: "#1e1433", radius: "50%", doubleRing: true,
  },
  click: {
    id: "click", code: "CLK", nameCs: "Strom klikání", nameEn: "Click Tree",
    frameShapeCs: "osmiúhelník", frameShapeEn: "octagon",
    frameColor: "#62D6A4", bgColor: "#12291c", radius: "18%", octagon: true,
  },
  actor: {
    id: "actor", code: "ACT", nameCs: "Postavy a nepřátelé", nameEn: "Characters and enemies",
    frameShapeCs: "bez rámečku, stojí v aréně", frameShapeEn: "frameless, stands in the arena",
    frameColor: "#F06B78", bgColor: "transparent", radius: "0", frameless: true,
  },
  world: {
    id: "world", code: "WLD", nameCs: "Svět a pozadí", nameEn: "World and backgrounds",
    frameShapeCs: "bez rámečku, celé pozadí", frameShapeEn: "frameless, full background",
    frameColor: "#75B9F2", bgColor: "transparent", radius: "0", frameless: true,
  },
};

/** Barevné kódování vzácnosti (lem předmětu, záře, rámeček slotu). */
export const RARITY_COLOR_CODE = [
  { id: "common", cs: "Běžné", en: "Common", color: "#9AA6B2" },
  { id: "rare", cs: "Vzácné", en: "Rare", color: "#63A8E8" },
  { id: "epic", cs: "Epické", en: "Epic", color: "#A98AF4" },
  { id: "legendary", cs: "Legendární", en: "Legendary", color: "#F2B84B" },
  { id: "echo", cs: "Ozvěnové", en: "Echo", color: "#43DCC2" },
] as const;

/** Barevné kódování elementů a efektů (ikony schopností, gemy, FX). */
export const ELEMENT_COLOR_CODE = [
  { id: "fire", cs: "Oheň", en: "Fire", color: "#F08A45" },
  { id: "frost", cs: "Led", en: "Frost", color: "#75B9F2" },
  { id: "nature", cs: "Příroda / jed", en: "Nature / poison", color: "#8ACB69" },
  { id: "shadow", cs: "Stín / smrt", en: "Shadow / death", color: "#9B79D8" },
  { id: "holy", cs: "Světlo / úsvit", en: "Light / dawn", color: "#F6D488" },
  { id: "arcane", cs: "Arkánní", en: "Arcane", color: "#EF7B91" },
  { id: "echo", cs: "Ozvěna / combo", en: "Echo / combo", color: "#43DCC2" },
  { id: "blood", cs: "Krev / oběť", en: "Blood / sacrifice", color: "#F06B78" },
] as const;

export interface AssetRule {
  id: string;
  group: AssetGroup;
  nameCs: string; nameEn: string;
  /** zdrojová velikost assetu v px (předměty min. 64×64, hra kreslí 96/128) */
  sizePx: number;
  /** pixelová mřížka, na kterou se kreslí (26×26 = čitelná silueta) */
  grid: number;
  paletteCs: string; paletteEn: string;
  silhouetteCs: string; silhouetteEn: string;
  /** vzorový asset pro náhled v editoru a wiki */
  exampleKind: string;
  exampleSeed: number;
}

type RuleRow = [
  id: string, group: AssetGroup, cs: string, en: string, sizePx: number,
  paletteCs: string, paletteEn: string,
  silhouetteCs: string, silhouetteEn: string, exampleKind: string,
];

const R = (row: RuleRow): AssetRule => ({
  id: row[0], group: row[1], nameCs: row[2], nameEn: row[3], sizePx: row[4],
  grid: row[4] >= 128 ? 32 : 26,
  paletteCs: row[5], paletteEn: row[6],
  silhouetteCs: row[7], silhouetteEn: row[8],
  exampleKind: row[9], exampleSeed: 12345,
});

const STEEL_CS = "ocel #E4ECF2/#93a5c4, rukojeť dřevo #8a6a45, lem a záře podle vzácnosti, akcent podle elementu gemu";
const STEEL_EN = "steel #E4ECF2/#93a5c4, wooden grip #8a6a45, trim and glow by rarity, accent by gem element";
const GEAR_CS = "materiál podle varianty (kůže #a87c4f, ocel, látka v paletě seedu), lem podle vzácnosti, jeden akcent";
const GEAR_EN = "material by variant (leather #a87c4f, steel, cloth in the seed palette), trim by rarity, one accent";

/** Přesná definice každého typu assetu. Nový typ = nový řádek sem
 * + kreslicí funkce ve sprites.tsx podle siluety; bez definice se
 * nový typ do hry nepřidává. */
export const ASSET_RULES: AssetRule[] = [
  // --- Zbraně podle druhu (diagonálně, hrot/hlava nahoru) ---
  R(["item-weapon-sword", "item", "Předmět: meč", "Item: sword", 96, STEEL_CS, STEEL_EN,
    "rovná čepel svisle, hrot nahoru, záštita vodorovně v dolní třetině, hlavice dole; čepel zabírá 60 % výšky",
    "straight blade vertical, point up, crossguard horizontal in the lower third, pommel at the bottom; blade takes 60% of height",
    "item:weapon:0:rare"]),
  R(["item-weapon-axe", "item", "Předmět: sekera", "Item: axe", 96, STEEL_CS, STEEL_EN,
    "toporo diagonálně z levého dolního rohu, široká hlava sekery nahoře vpravo, ostří ven",
    "haft diagonal from the bottom-left, broad axe head top-right, edge facing out",
    "item:weapon:1:rare"]),
  R(["item-weapon-staff", "item", "Předmět: hůl", "Item: staff", 96, STEEL_CS, STEEL_EN,
    "dlouhá hůl svisle, nahoře velký krystal v barvě elementu se zářivým jádrem, dole patka",
    "long staff vertical, large element-coloured crystal with a glowing core on top, foot at the bottom",
    "item:weapon:2:epic"]),
  R(["item-weapon-bow", "item", "Předmět: luk", "Item: bow", 96, STEEL_CS, STEEL_EN,
    "oblouk luku vlevo svisle, tětiva rovná vpravo, šíp vodorovně míří vpravo",
    "bow arc vertical on the left, straight string on the right, arrow horizontal pointing right",
    "item:weapon:3:rare"]),
  R(["item-weapon-dagger", "item", "Předmět: dýka", "Item: dagger", 96, STEEL_CS, STEEL_EN,
    "krátká čepel diagonálně hrotem nahoru vpravo, malá záštita, rukojeť dole vlevo; kratší a širší než meč",
    "short blade diagonal, point up-right, small guard, grip bottom-left; shorter and broader than a sword",
    "item:weapon:4:rare"]),
  R(["item-weapon-hammer", "item", "Předmět: kladivo", "Item: hammer", 96, STEEL_CS, STEEL_EN,
    "toporo svisle, masivní obdélníková hlava nahoře přes celou šířku, runa/akcent uprostřed hlavy",
    "haft vertical, massive rectangular head on top spanning the width, rune/accent in the head's centre",
    "item:weapon:5:epic"]),
  // --- Ostatní sloty ---
  R(["item-gem", "item", "Předmět: gem do zbraně", "Item: weapon gem", 96,
    "barva rodiny gemu (rubín červená, safír modrá, smaragd zelená, ametyst fialová, topaz žlutá, opál tyrkysová), bílý odlesk vlevo nahoře",
    "gem family colour (ruby red, sapphire blue, emerald green, amethyst purple, topaz yellow, opal teal), white glint top-left",
    "jeden fasetovaný krystal uprostřed, tvar podle rodiny (diamant/ovál/špička/kabošon), dvě jiskry v rozích",
    "one faceted crystal centred, shape by family (diamond/oval/point/cabochon), two sparkles in the corners",
    "gem:ruby"]),
  R(["item-offhand", "item", "Předmět: štít / kniha / koule", "Item: shield / book / orb", 96, GEAR_CS, GEAR_EN,
    "štít: erbový tvar špičkou dolů s emblémem; kniha: obdélník s hřbetem vlevo; koule: kruh na podstavci",
    "shield: heater shape point-down with an emblem; book: rectangle with spine on the left; orb: circle on a stand",
    "item:offhand:0:rare"]),
  R(["item-helm", "item", "Předmět: helma / kápě / koruna", "Item: helm / hood / crown", 96, GEAR_CS, GEAR_EN,
    "pokrývka hlavy čelně, otvor pro obličej tmavý a prázdný (bez tváře), koruna má tři hroty",
    "headgear front-on, face opening dark and empty (no face), crown has three points",
    "item:helm:0:rare"]),
  R(["item-armor", "item", "Předmět: zbroj / róba", "Item: armor / robe", 96, GEAR_CS, GEAR_EN,
    "trup čelně bez hlavy a rukou, nárameníky v horních rozích, emblém nebo spona uprostřed hrudi",
    "torso front-on without head or arms, pauldrons in the top corners, emblem or clasp at chest centre",
    "item:armor:0:rare"]),
  R(["item-cloak", "item", "Předmět: plášť", "Item: cloak", 96, GEAR_CS, GEAR_EN,
    "plášť zezadu: spona nahoře uprostřed, látka se rozšiřuje dolů, spodní lem vlnitý",
    "cloak from behind: clasp top-centre, cloth widening downwards, wavy bottom hem",
    "item:cloak:0:epic"]),
  R(["item-gloves", "item", "Předmět: rukavice", "Item: gloves", 96, GEAR_CS, GEAR_EN,
    "pár rukavic vedle sebe prsty nahoru, manžety dole s lemem vzácnosti",
    "a pair of gloves side by side, fingers up, cuffs at the bottom with rarity trim",
    "item:gloves:0:rare"]),
  R(["item-boots", "item", "Předmět: boty", "Item: boots", 96, GEAR_CS, GEAR_EN,
    "pár bot z profilu špičkou vpravo, podrážka tmavá, horní lem vzácnosti",
    "a pair of boots in profile, toes right, dark soles, rarity trim on top",
    "item:boots:0:rare"]),
  R(["item-ring", "item", "Předmět: prsten", "Item: ring", 96,
    "obroučka zlatá/stříbrná podle vzácnosti, kámen v barvě elementu",
    "band gold/silver by rarity, stone in the element colour",
    "kruh obroučky uprostřed, jeden kámen nahoře uprostřed, odlesk na kameni",
    "band circle centred, one stone top-centre, glint on the stone",
    "item:ring:0:epic"]),
  R(["item-amulet", "item", "Předmět: amulet", "Item: amulet", 96, GEAR_CS, GEAR_EN,
    "řetízek do V z horních rohů, přívěsek uprostřed dolní poloviny, kámen/akcent v přívěsku",
    "chain in a V from the top corners, pendant centred in the lower half, stone/accent inside",
    "item:amulet:0:epic"]),
  R(["item-consumable", "item", "Předmět: spotřební (vejce, lektvar)", "Item: consumable (egg, potion)", 96,
    "výrazná jedna barva obsahu, sklo/skořápka světlá, zátka nebo skvrny jako rozpoznávací znak",
    "one bold content colour, pale glass/shell, cork or spots as the recognition mark",
    "jeden předmět uprostřed na podstavě, žádný další objekt; vejce oválné špičkou nahoru",
    "one object centred on a base, nothing else; egg oval point-up",
    "egg:egg-z1"]),
  R(["item-set", "item", "Předmět: kus setu", "Item: set piece", 96,
    "pevná paleta setu (úsvit zlatá, ozvěny tyrkysová, bouře modrá, mráz ledová, popel oranžová, hvězdy fialová) – seed paletu nemění",
    "fixed set palette (dawn gold, echo teal, storm blue, frost ice, ash orange, stars purple) – seed never changes it",
    "silueta podle slotu jako běžný předmět + emblém setu; pozná se podle palety, ne tvaru",
    "slot silhouette like a normal item + set emblem; recognised by palette, not shape",
    "set:set-dawn"]),
  R(["item-legendary", "item", "Předmět: legendární zbraň", "Item: legendary weapon", 96,
    "unikátní paleta zbraně + zlatá záře a jiskry; vždy legendární lem",
    "unique weapon palette + golden glow and sparkles; always legendary trim",
    "silueta druhu zbraně zvětšená o 10 %, výrazný unikátní detail (runa, křídlo, jádro) – nikdy generická",
    "weapon-kind silhouette 10% larger, one bold unique detail (rune, wing, core) – never generic",
    "legendary:leg-dawnblade"]),
  // --- HUD ---
  R(["hud-currency", "hud", "HUD: měna", "HUD: currency", 96,
    "pevná barva měny: zlato žlutá, prach světlá, krystaly ledová, střepy času tyrkysová, jádra oranžová, střepy ozvěn fialová, úsvitné krystaly zlatá, jiskry tyrkysovo-zlatá",
    "fixed currency colour: gold yellow, dust pale, crystals ice, time shards teal, cores orange, echo shards purple, dawn crystals gold, sparks teal-gold",
    "jeden symbol měny uprostřed (mince, krystal, střep, jiskra), čitelný v 18 px; číslo je vždy mimo ikonu",
    "one currency symbol centred (coin, crystal, shard, spark), readable at 18px; the number always sits outside the icon",
    "currency:gold"]),
  R(["hud-hp", "hud", "HUD: životy (HP)", "HUD: health (HP)", 96,
    "červená #F06B78 na tmavém, bílý odlesk; nikdy jiná barva",
    "red #F06B78 on dark, white glint; never another colour",
    "srdce čelně, symetrické, špička dolů; bar HP pod postavou je zelený→červený podle podílu",
    "heart front-on, symmetric, point down; the HP bar under a fighter runs green→red by fraction",
    "icon:heart"]),
  R(["hud-combo", "hud", "HUD: combo", "HUD: combo", 96,
    "tyrkysová ozvěna #43DCC2 + zlaté jádro; level comba mění jen číslo, ne ikonu",
    "echo teal #43DCC2 + golden core; combo level changes only the number, not the icon",
    "čtyřcípá jiskra/hvězda, delší svislé cípy; combo bar plní zleva doprava",
    "four-point spark/star, longer vertical points; the combo bar fills left to right",
    "fx:fx-combo"]),
  R(["hud-cooldown", "hud", "HUD: cooldown útoku", "HUD: attack cooldown", 96,
    "bílá/tyrkysová na tmavém poloprůhledném pozadí popisku",
    "white/teal on the dark translucent nameplate background",
    "zkřížené meče nebo přesýpací tvar + zbývající sekundy textem vedle; plnící se bar zleva doprava",
    "crossed swords or hourglass shape + remaining seconds as text beside it; filling bar left to right",
    "icon:fight"]),
  R(["hud-buff", "hud", "HUD: buff (posílení)", "HUD: buff", 96,
    "zelená/tyrkysová, šipka nebo záře nahoru; čip efektu má zelený lem",
    "green/teal, arrow or glow pointing up; the effect chip has a green trim",
    "symbol efektu + směr nahoru (šipka, paprsky); zbývající čas textem v čipu",
    "effect symbol + upward direction (arrow, rays); remaining time as text in the chip",
    "icon:level"]),
  R(["hud-debuff", "hud", "HUD: debuff (oslabení)", "HUD: debuff", 96,
    "červená/fialová, šipka nebo kapka dolů; čip efektu má červený lem",
    "red/purple, arrow or drop pointing down; the effect chip has a red trim",
    "symbol efektu + směr dolů (šipka, jedová kapka, řetěz); zbývající čas textem v čipu",
    "effect symbol + downward direction (arrow, poison drop, chain); remaining time as text in the chip",
    "icon:target"]),
  // --- UI ---
  R(["ui-nav", "ui", "UI: navigace (záložky, panely)", "UI: navigation (tabs, panels)", 96,
    "jedna hlavní barva na tmavém, tyrkysový rámeček skupiny; aktivní záložka svítí a má odznak počtu",
    "one main colour on dark, teal group frame; the active tab glows and carries a count badge",
    "jeden předmět/symbol místa (batoh, věž, kalendář), silueta čitelná v 24 px bez textu",
    "one object/place symbol (bag, tower, calendar), silhouette readable at 24px without text",
    "icon:bag"]),
  R(["ui-action", "ui", "UI: akce (tlačítka)", "UI: action (buttons)", 96,
    "barva podle důsledku: tyrkysová neutrální, zlatá odměna/nákup, červená nebezpečí/smazání",
    "colour by consequence: teal neutral, gold reward/buy, red danger/delete",
    "slovesný symbol (meč = boj, kladivo = vylepšit, koš = smazat); nikdy dva významy na jednu ikonu",
    "a verb symbol (sword = fight, hammer = upgrade, bin = delete); never two meanings on one icon",
    "action:upgrade-weapon"]),
  R(["ui-settings", "ui", "UI: nastavení a systém", "UI: settings and system", 96,
    "světlá šedá/bílá na tmavém, bez elementové barvy",
    "light grey/white on dark, no element colour",
    "ozubené kolo, reproduktor, nota, zámek – standardní tvary, žádné fantasy detaily",
    "gear, speaker, note, lock – standard shapes, no fantasy details",
    "icon:settings"]),
  R(["ui-achievement", "ui", "UI: achievement / titul", "UI: achievement / title", 96,
    "zlatá pohár/koruna; nesplněný achievement je tlumený, splněný svítí",
    "golden trophy/crown; locked achievement dimmed, earned one glowing",
    "pohár čelně se dvěma uchy, nebo koruna o třech hrotech; stupeň římskou číslicí mimo ikonu",
    "trophy front-on with two handles, or a three-point crown; tier as a roman numeral outside the icon",
    "icon:trophy"]),
  // --- Akční tlačítka a požadavky (1.4.0) ---
  ...([
    ["combat", "boj a sesílání", "combat and casting", "action:attack",
      "zkřížené meče, jiskra schopnosti nebo zlatá koruna ultimátky; pohyb/dopad čitelný ze siluety",
      "crossed swords, an ability spark or the golden ultimate crown; motion/impact readable from the silhouette"],
    ["upgrade", "vylepšování", "upgrading", "action:upgrade-weapon",
      "šipka nahoru + vylepšovaný předmět (meč, kus výbavy, jádro schopnosti); základna tlačítka zlatá",
      "an upward arrow + the upgraded object (sword, gear piece, ability core); golden button base"],
    ["item", "úpravy předmětů", "item actions", "action:reforge",
      "kladivo překování, zámek, bedna rozebrání, zbroj nasazení; destruktivní akce vždy červená",
      "reforge hammer, lock, salvage crate, equip armor; destructive actions always red"],
    ["economy", "nákup a odměny", "buying and rewards", "action:buy",
      "měšec nákupu nebo dárek vyzvednutí ve zlaté; cena nikdy v ikoně, vždy čipem vedle",
      "a buy pouch or claim gift in gold; the price never inside the icon, always as a chip beside it"],
    ["progression", "progrese a prestige", "progression and prestige", "action:prestige",
      "symbol vrstvy (ozvěna, zatmění, rozbřesk) nebo kruhové šipky respecu; hlavní akce zlatá/fialová",
      "the layer symbol (echo, eclipse, daybreak) or circular respec arrows; main action gold/purple"],
    ["party", "družina a expedice", "party and expeditions", "action:expedition-send",
      "kompas expedice se směrovou šipkou, vejce líhnutí, postava ozvěny; směr šipky = vyslat/stáhnout",
      "expedition compass with a direction arrow, hatching egg, echo figure; arrow direction = send/recall"],
    ["navigation", "navigace a potvrzení", "navigation and confirmation", "action:confirm",
      "fajfka potvrzení zelená, křížek zrušení/zavření červený, šipky zpět/další tyrkysové; vždy stejné místo v panelu",
      "green confirm check, red cancel/close cross, teal back/next arrows; always the same place in a panel"],
    ["system", "systém a editor", "system and editor", "action:duplicate",
      "standardní tvary (plus, kopie, šipka importu/exportu, kostka náhody); světlé na tmavém, bez elementové barvy",
      "standard shapes (plus, copy, import/export arrow, random die); light on dark, no element colour"],
  ] as const).map(([cat, cs, en, kind, silCs, silEn]) =>
    R([`ui-action-${cat}`, "ui", `UI akce: ${cs}`, `UI action: ${en}`, 96,
      "tón podle důsledku: tyrkysová hlavní, zlatá odměna/nákup, zelená potvrzení/nasazení, fialová arkánní úprava, červená nebezpečí/nevratné, neutrální fialovo-šedá vedlejší",
      "tone by consequence: teal primary, gold reward/buy, green confirm/equip, purple arcane modification, red danger/irreversible, neutral purple-grey secondary",
      `${silCs}; jedna ikona = jedna funkce, čitelná v 24 px, dotykový cíl tlačítka min. 44 px, stav (zamčeno/max/nedostupné/aktivní) odznakem v rohu, nikdy jen barvou`,
      `${silEn}; one icon = one function, readable at 24px, button touch target at least 44px, state (locked/max/unaffordable/active) as a corner badge, never by colour alone`,
      kind])),
  R(["ui-requirement", "ui", "UI: čip požadavku / ceny", "UI: requirement / price chip", 96,
    "ikona skutečné měny/materiálu v její pevné barvě; splněno = tyrkysový lem + ✓, nesplněno = červený lem + ✕ a chybějící množství, odměna = zelený lem a +",
    "the actual currency/material icon in its fixed colour; fulfilled = teal trim + ✓, unfulfilled = red trim + ✕ and the missing amount, reward = green trim and +",
    "pilulka: ikona měny vlevo (15–18 px), číslo vpravo; nikdy textové symboly ● ◆ ✦ místo ikony; popisek čipu říká název, cenu, kolik máš a kolik chybí",
    "a pill: currency icon left (15–18px), number right; never text symbols ● ◆ ✦ instead of the icon; the chip label states the name, price, how much you have and how much is missing",
    "currency:gold"]),
  R(["ui-tooltip", "ui", "UI: status popisek tlačítka", "UI: button status tooltip", 96,
    "tmavé pozadí #0D1420, tyrkysový lem, bílý nadpis, světle fialový text; chybějící požadavky červené, splněné zelené",
    "dark background #0D1420, teal trim, white title, pale purple text; missing requirements red, fulfilled green",
    "karta nad tlačítkem (pod ním, když nahoře není místo), nikdy tlačítko nezakrývá a nikdy nepřetéká obrazovku; nadpis = název akce, text = co dělá, čipy = cena/požadavky, poslední řádek = stav",
    "a card above the button (below it when there is no room above), never covering the button and never overflowing the screen; title = action name, text = what it does, chips = price/requirements, last line = state",
    "action:info"]),
  R(["ui-stat-icon", "ui", "UI: ikona statistiky hrdiny", "UI: hero statistic icon", 96,
    "jedna pevná barva statistiky na tmavém (Síla kůže/zlatá, Obratnost tyrkysová, Inteligence fialová, Vitalita červená+zelená, Štěstí zelená, Obrana ocelová, Odolnost ledová, Vysátí červená, Štít azurová); hodnota je vždy textem vedle ikony",
    "one fixed statistic colour on dark (Strength skin/gold, Dexterity teal, Intellect purple, Vitality red+green, Luck green, Defense steel, Resistance ice, Lifesteal red, Shield azure); the value is always text beside the icon",
    "jedna statistika = jedna silueta (pěst, pírko, krystal nad knihou, srdce s lístkem, čtyřlístek, meč, terč, výbuch, bota, ruka, srdce, štít zbroje, runový diamant, kapka, kříž, magický štít, přesýpací hodiny, mince, hvězda, měšec), čitelná v 20 px, UI rámeček manuálu, žádný text ani číslo uvnitř",
    "one statistic = one silhouette (fist, feather, crystal over a book, heart with a leaf, clover, sword, target, burst, boot, hand, heart, armor shield, rune diamond, droplet, cross, magic shield, hourglass, coin, star, pouch), readable at 20px, manual UI frame, no text or number inside",
    "icon:strength"]),
  // --- Schopnosti ---
  R(["ability-damage", "ability", "Schopnost: poškození", "Ability: damage", 96,
    "barva elementu třídy (oheň oranžová, led ledová, stín fialová…), bílý střed dopadu",
    "class element colour (fire orange, frost ice, shadow purple…), white impact core",
    "projektil nebo výbuch míří vpravo dolů na cíl; jeden dominantní tvar, pohyb čitelný z ikony",
    "projectile or blast aimed down-right at the target; one dominant shape, motion readable from the icon",
    "fx:fx-mage-ab0"]),
  R(["ability-control", "ability", "Schopnost: kontrola (stun/slow)", "Ability: control (stun/slow)", 96,
    "ledová/fialová + bílý znak zastavení (řetěz, past, vločka)",
    "ice/purple + a white stop mark (chain, trap, snowflake)",
    "cíl sevřený znakem kontroly (past dole, řetěz přes, hvězdičky omráčení nahoře)",
    "target gripped by the control mark (trap below, chain across, stun stars above)",
    "fx:fx-hunter-ab2"]),
  R(["ability-support", "ability", "Schopnost: podpora (heal/buff/štít)", "Ability: support (heal/buff/shield)", 96,
    "zelená/zlatá/bílá, záře nahoru; štít vždy erbový tvar",
    "green/gold/white, glow upwards; a shield is always the heater shape",
    "symbol pomoci uprostřed (kříž, štít, aura), paprsky ven; žádný projektil",
    "help symbol centred (cross, shield, aura), rays outward; no projectile",
    "fx:fx-cleric-ab2"]),
  R(["ability-ultimate", "ability", "Schopnost: ultimátka", "Ability: ultimate", 96,
    "barva elementu třídy + zlatý vnější prstenec navíc; nejjasnější ikona na HUD",
    "class element colour + an extra golden outer ring; the brightest icon on the HUD",
    "silueta nejsilnějšího efektu třídy zvětšená, koruna/jádro nahoře; pozná se i bez barvy podle zlatého prstence",
    "the class's strongest effect silhouette enlarged, crown/core on top; recognisable without colour by the golden ring",
    "fx:fx-ult-mage"]),
  // --- Strom klikání podle větve ---
  ...([
    ["power", "Síla klepnutí", "Tap Power", "ruka/dlaň s dopadovou vlnou", "hand/palm with an impact wave", "icon:hand", "oranžová"],
    ["combo", "Combo", "Combo", "tyrkysová jiskra comba", "teal combo spark", "fx:fx-combo", "tyrkysová"],
    ["crit", "Kritické klepnutí", "Critical Taps", "hvězda zásahu s paprsky", "impact star with rays", "icon:crit", "červená"],
    ["splash", "Ozvěnový odraz", "Echo Splash", "vlna odrazu do dvou směrů", "splash wave in two directions", "icon:burst", "fialová"],
    ["boss", "Lovec bossů", "Boss Hunter", "koruna bosse s terčem", "boss crown with a target", "boss:0", "zlatá"],
    ["rhythm", "Rytmus", "Rhythm", "terč s pulzujícími kruhy", "target with pulsing rings", "icon:target", "zelená"],
    ["synergy", "Synergie", "Synergy", "dvě propojené jiskry", "two linked sparks", "icon:echoes", "modrá"],
  ] as const).map(([branch, cs, en, silCs, silEn, kind, colorCs]) =>
    R([`click-${branch}`, "click", `Strom klikání: ${cs}`, `Click Tree: ${en}`, 96,
      `${colorCs} barva větve na tmavém, osmiúhelníkový rámeček skupiny; zakoupený uzel svítí, dostupný pulzuje zlatě, zamčený je tlumený`,
      `branch colour on dark, octagon group frame; a bought node glows, an affordable one pulses gold, a locked one is dimmed`,
      `${silCs}; všechny uzly větve sdílejí symbol, liší se jen detailem a číslem úrovně mimo ikonu`,
      `${silEn}; every node of the branch shares the symbol, differing only in detail and the level number outside the icon`,
      kind])),
  // --- Postavy a nepřátelé ---
  R(["actor-hero", "actor", "Postava: hrdina a ozvěny", "Character: hero and echoes", 128,
    "paleta třídy/zbraně+ gemu; ozvěna je poloprůhledná kopie s tyrkysovým/fialovým nádechem",
    "class/weapon+gem palette; an echo is a translucent copy with a teal/purple tint",
    "celá postava čelně, hlava v horní čtvrtině, zbraň vpravo, štít/kniha vlevo, nohy na zemi; obličej jednoduchý (oči), vybavení ve vrstvách přes základ",
    "full figure front-on, head in the top quarter, weapon right, shield/book left, feet on the ground; simple face (eyes), gear layered over the base",
    "class:knight"]),
  ...([
    ["slime", "Slizoun (odolný)", "Slime (resilient)", "kapkovitý blob, oči uprostřed, výhonek nahoře", "droplet blob, eyes centred, sprout on top"],
    ["beast", "Šelma (rychlá)", "Beast (fast)", "čtyřnohé zvíře z profilu hlavou vpravo, tesáky, ocas vlevo", "quadruped in profile, head right, fangs, tail left"],
    ["skeleton", "Kostlivec (vyvážený)", "Skeleton (balanced)", "kostra čelně, lebka s planoucíma očima, rezavý meč vpravo", "skeleton front-on, skull with glowing eyes, rusty sword right"],
    ["imp", "Skřet (útočník)", "Imp (striker)", "malý démon s rohy a křídly, trojzubec vpravo", "small demon with horns and wings, trident right"],
    ["golem", "Golem (tank)", "Golem (tank)", "masivní kamenný trup, malé oči, svítící jádro v hrudi, velké pěsti", "massive stone torso, small eyes, glowing chest core, huge fists"],
    ["spider", "Pavouk (rychlý/jed)", "Spider (fast/venom)", "kulaté tělo, osm nohou do stran, tři červené oči vpravo", "round body, eight legs splayed, three red eyes right"],
    ["ghost", "Duch (nepolapitelný)", "Ghost (evasive)", "světlý plášť bez nohou, vlnitý spodní lem, tmavé oči a ústa", "pale shroud without legs, wavy bottom hem, dark eyes and mouth"],
    ["mushroom", "Houbák (podpora)", "Shroom (support)", "velký klobouk se skvrnami, malý obličej pod ním, krátké nohy", "large spotted cap, small face beneath, short legs"],
  ] as const).map(([arch, cs, en, silCs, silEn]) =>
    R([`enemy-${arch}`, "actor", `Nepřítel: ${cs}`, `Enemy: ${en}`, 128,
      "paleta zóny (adjektivum zóny mění barvy, ne siluetu); oči vždy kontrastní (červené/planoucí)",
      "zone palette (the zone adjective changes colours, not the silhouette); eyes always contrasting (red/glowing)",
      `${silCs}; čelí vlevo proti hrdinovi (v aréně zrcadlený), nohy/spodek na zemi`,
      `${silEn}; faces left towards the hero (mirrored in the arena), feet/bottom on the ground`,
      `enemy:${arch}`])),
  R(["actor-elite", "actor", "Nepřítel: elita", "Enemy: elite", 128,
    "paleta archetypu + oranžový nádech a ◆ u jména; o 15 % větší než běžný nepřítel",
    "archetype palette + orange tint and ◆ by the name; 15% larger than a normal enemy",
    "silueta archetypu zóny, navíc rohy/ostny nebo aura podle mutace; pozná se velikostí a ◆, ne novým tvarem",
    "zone archetype silhouette plus horns/spikes or an aura by mutation; recognised by size and ◆, not a new shape",
    "enemy:golem"]),
  R(["actor-boss", "actor", "Nepřítel: boss zóny", "Enemy: zone boss", 128,
    "unikátní paleta bosse + zlatá koruna a ★ u jména; o 25 % větší, zlatý nameplate",
    "unique boss palette + golden crown and ★ by the name; 25% larger, golden nameplate",
    "unikátní silueta odvozená z tématu zóny (král slizů, faraon, drak…), koruna nahoře; intro banner se jménem",
    "unique silhouette from the zone theme (slime king, pharaoh, dragon…), crown on top; intro banner with the name",
    "boss:0"]),
  R(["actor-special", "actor", "Nepřítel: speciální", "Enemy: special", 128,
    "zlatý = zlatá záře, pancéřovaný = ocelové pláty, rychlý = větrné čáry, ozvěnový = tyrkysová aura; štítek typu nad nameplate",
    "golden = golden glow, armored = steel plates, swift = wind lines, echo-touched = teal aura; type badge above the nameplate",
    "silueta archetypu zóny + jeden výrazný znak typu; jméno má předponu typu (Zlatý, Pancéřovaný…)",
    "zone archetype silhouette + one bold type mark; the name carries the type prefix (Golden, Armored…)",
    "enemy:imp"]),
  R(["actor-pet", "actor", "Mazlíček", "Pet", 128,
    "paleta zóny vejce, roztomilé proporce (velká hlava), žádné hrozivé prvky",
    "egg-zone palette, cute proportions (big head), no threatening features",
    "malé zvíře čelně vedle hrdiny, o polovinu menší než hrdina, velké oči",
    "small animal front-on beside the hero, half the hero's size, big eyes",
    "pet:pet-z1"]),
  // --- Svět ---
  R(["world-zone-bg", "world", "Pozadí zóny", "Zone background", 390,
    "čtyři barvy zóny (obloha, střed, země, akcent) z definice zóny; postavy musí proti pozadí číst – pozadí je tmavší a méně syté než postavy",
    "four zone colours (sky, mid, ground, accent) from the zone definition; fighters must read against it – background darker and less saturated than fighters",
    "vrstvy: obloha s měsícem/hvězdami, siluety v dálce, země dole; žádný text, žádné postavy v pozadí",
    "layers: sky with moon/stars, distant silhouettes, ground at the bottom; no text, no figures in the background",
    "zone:z1"]),
  R(["world-fx", "world", "Efekt (FX)", "Effect (FX)", 96,
    "paleta efektu z fx-defs (4 barvy), bílý střed dopadu, průhlednost podle fáze",
    "effect palette from fx-defs (4 colours), white impact core, opacity by phase",
    "částicový vzor podle tvaru efektu (výbuch, paprsek, vlna, jiskry); dopad synchronizovaný s číslem poškození a zvukem",
    "particle pattern by effect shape (burst, beam, wave, sparks); impact synchronised with the damage number and sound",
    "fx:fx-crit"]),
  // --- Dílna schopností, kovárna a crafting (1.6.0) ---
  R(["ability-core", "ability", "Schopnost: vlastní (jádro + element)", "Ability: custom (core + element)", 96,
    "tvar a pohyb podle jádra (25 typů), paleta podle elementu (oheň oranžová, led ledová, jed zelená, stín fialová, světlo zlatá, arkánní růžová, ozvěna tyrkysová, fyzický paleta jádra); fialový kruh s dvojitým prstencem skupiny ABL",
    "shape and motion by core (25 types), palette by element (fire orange, frost ice, venom green, shadow purple, holy gold, arcane pink, echo teal, physical = core palette); purple double-ring circle of the ABL group",
    "pixel pattern jádra uprostřed, bílý střed dopadu; každá kombinace jádro+element+seed má unikátní ikonu i VFX, silueta čitelná v 24 px",
    "core pixel pattern centred, white impact core; every core+element+seed combination has a unique icon and VFX, silhouette readable at 24px",
    "core:strike:fire"]),
  R(["ui-forge", "ui", "UI: kovárna (vylepšování)", "UI: forge (upgrading)", 96,
    "oranžová výheň + ocelová kovadlina/kladivo; šance a ochrana vždy čipy vedle, ne v ikoně",
    "orange forge fire + steel anvil/hammer; chance and protection always as chips beside, never in the icon",
    "kovadlina čelně s kladivem nahoře a jiskrami; pozná se od craftingu (bedna/recept) i dílny (jádro schopnosti)",
    "anvil front-on with a hammer above and sparks; distinct from crafting (crate/recipe) and the workshop (ability core)",
    "action:upgrade-weapon"]),
  R(["ui-craft", "ui", "UI: crafting (výroba)", "UI: crafting", 96,
    "dřevěná bedna + svitek receptu a úlomky v barvě pásma zón; kvalita ingrediencí barevným lemem tlačítka",
    "wooden crate + recipe scroll and shards in the zone-band colour; ingredient quality as the button trim colour",
    "otevřená bedna se svitkem a úlomky nahoře; žádná šance na selhání – výsledek je vždy předmět",
    "open crate with a scroll and shards on top; no failure chance – the result is always an item",
    "action:buy"]),
  R(["ui-workshop", "ui", "UI: dílna schopností", "UI: ability workshop", 96,
    "fialové jádro schopnosti + tyrkysové jiskry esence; komponenty jako malé ikony kolem náhledu",
    "purple ability core + teal essence sparks; components as small icons around the preview",
    "krystal jádra uprostřed s oběžnými jiskrami komponent; náhled schopnosti vždy ukazuje ikonu, statistiky a cenu před vytvořením",
    "core crystal centred with orbiting component sparks; the ability preview always shows icon, statistics and price before creation",
    "core:nova:echo"]),
  R(["hud-essence", "hud", "HUD: esence schopností", "HUD: ability essence", 96,
    "fialovo-tyrkysová kapka/jiskra na tmavém; číslo vždy mimo ikonu",
    "purple-teal droplet/spark on dark; the number always outside the icon",
    "jedna kapka esence s bílým odleskem, čitelná v 18 px; získává se z elit a bossů",
    "one essence droplet with a white glint, readable at 18px; earned from elites and bosses",
    "currency:echoShards"]),
  R(["hud-material", "hud", "HUD: úlomky zón (materiál)", "HUD: zone shards (material)", 96,
    "barva pásma: měděná (zóny 1–3), stříbrná (4–6), zlatá (7–9), ozvěnová tyrkysová (10–12)",
    "band colour: copper (zones 1–3), silver (4–6), gold (7–9), echo teal (10–12)",
    "tři úlomky v hromádce, největší uprostřed; pásmo poznáš barvou i popiskem čipu",
    "three shards in a pile, largest centred; the band reads by colour and chip label",
    "currency:dust"]),
];

export const ASSET_RULE_BY_ID = new Map(ASSET_RULES.map((r) => [r.id, r]));

/** Společná pravidla všech assetů (obrys, světlo, detail, zákazy). */
export const ASSET_COMMON = {
  outlineCs: "tmavý obrys #080D14, 2 px při 96 px (3 px při 128 px), kolem celé siluety",
  outlineEn: "dark outline #080D14, 2px at 96px (3px at 128px), around the whole silhouette",
  lightingCs: "světlo zprava nahoře: horní/levá hrana světlejší, spodní stín; gradient jen přes neprůhledné pixely",
  lightingEn: "light from the top-right: top/left edge lighter, bottom shadow; gradient only over opaque pixels",
  detailCs: "čistý pixel art na mřížce, max 12 barev, žádné anti-aliasing přechody; silueta čitelná v 24 px, detail až v 64 px+",
  detailEn: "clean pixel art on the grid, max 12 colours, no anti-aliased transitions; silhouette readable at 24px, detail only at 64px+",
  backgroundCs: "průhledné pozadí assetu; pozadí a rámeček dodává skupina (ITM/UI/HUD/ABL/CLK), postavy a svět bez rámečku",
  backgroundEn: "transparent asset background; background and frame come from the group (ITM/UI/HUD/ABL/CLK), characters and world frameless",
  forbiddenCs: "zakázáno: SVG a vektor převedený na PNG, text a čísla v ikoně, fotografie, rozmazání, cizí logo, stejná silueta pro dva různé typy",
  forbiddenEn: "forbidden: SVG and vector converted to PNG, text and numbers inside the icon, photographs, blur, third-party logos, the same silhouette for two different types",
  provenanceCs: "původ: assety kreslí kód hry z pixelové mřížky podle seedu (sprites.tsx, fx-defs.ts); cover hry je generovaný pixel-art obrázek. Seed určuje variantu palety a detailů, typ určuje siluetu – stejný typ vždy vypadá podobně",
  provenanceEn: "provenance: assets are drawn by game code from a pixel grid by seed (sprites.tsx, fx-defs.ts); the game cover is a generated pixel-art image. Seed sets palette variant and details, type sets the silhouette – the same type always looks similar",
};

/** Úplný text definice assetu pro editor a wiki. */
export function assetRuleText(rule: AssetRule, lang: RuleLang): string {
  const g = ASSET_GROUPS[rule.group];
  if (lang === "cs") {
    return [
      `Skupina ${g.code} (${g.nameCs}): rámeček ${g.frameShapeCs}, barva rámu ${g.frameColor}${g.frameless ? "" : `, pozadí ${g.bgColor}`}.`,
      `Rozměr ${rule.sizePx}×${rule.sizePx} px, mřížka ${rule.grid}×${rule.grid}.`,
      `Paleta: ${rule.paletteCs}.`,
      `Silueta a kompozice: ${rule.silhouetteCs}.`,
      `Obrys: ${ASSET_COMMON.outlineCs}. Světlo: ${ASSET_COMMON.lightingCs}. Detail: ${ASSET_COMMON.detailCs}.`,
      ASSET_COMMON.forbiddenCs + ".",
    ].join(" ");
  }
  return [
    `Group ${g.code} (${g.nameEn}): frame ${g.frameShapeEn}, frame colour ${g.frameColor}${g.frameless ? "" : `, background ${g.bgColor}`}.`,
    `Size ${rule.sizePx}×${rule.sizePx}px, grid ${rule.grid}×${rule.grid}.`,
    `Palette: ${rule.paletteEn}.`,
    `Silhouette and composition: ${rule.silhouetteEn}.`,
    `Outline: ${ASSET_COMMON.outlineEn}. Lighting: ${ASSET_COMMON.lightingEn}. Detail: ${ASSET_COMMON.detailEn}.`,
    ASSET_COMMON.forbiddenEn + ".",
  ].join(" ");
}

/** Šablona promptu/definice pro generování nového assetu daného typu,
 * aby budoucí asset vypadal jako stávající. */
export function assetPromptTemplate(rule: AssetRule, lang: RuleLang): string {
  const g = ASSET_GROUPS[rule.group];
  if (lang === "cs") {
    return `Čistý pixel art, ${rule.sizePx}×${rule.sizePx} px na mřížce ${rule.grid}×${rule.grid}, průhledné pozadí. ` +
      `Typ: ${rule.nameCs} (skupina ${g.code}, rámeček ${g.frameShapeCs} ${g.frameColor}). ` +
      `Silueta: ${rule.silhouetteCs}. Paleta: ${rule.paletteCs}. ` +
      `Tmavý obrys #080D14, světlo zprava nahoře, max 12 barev, bez anti-aliasingu. ` +
      `Bez textu, bez čísel, bez SVG/vektoru, bez fotografie. Silueta čitelná v 24 px.`;
  }
  return `Clean pixel art, ${rule.sizePx}×${rule.sizePx}px on a ${rule.grid}×${rule.grid} grid, transparent background. ` +
    `Type: ${rule.nameEn} (group ${g.code}, frame ${g.frameShapeEn} ${g.frameColor}). ` +
    `Silhouette: ${rule.silhouetteEn}. Palette: ${rule.paletteEn}. ` +
    `Dark outline #080D14, light from the top-right, max 12 colours, no anti-aliasing. ` +
    `No text, no numbers, no SVG/vector, no photograph. Silhouette readable at 24px.`;
}

const WEAPON_RULES = [
  "item-weapon-sword", "item-weapon-axe", "item-weapon-staff",
  "item-weapon-bow", "item-weapon-dagger", "item-weapon-hammer",
];
const SLOT_RULES: Record<string, string> = {
  gem: "item-gem", offhand: "item-offhand", helm: "item-helm",
  armor: "item-armor", cloak: "item-cloak", gloves: "item-gloves",
  boots: "item-boots", ring: "item-ring", amulet: "item-amulet",
};
const HUD_ICONS = new Set(["heart", "level", "target", "crit", "burst", "hand"]);
const SETTINGS_ICONS = new Set(["settings", "music", "sound", "editor", "online", "web", "records"]);

/** Přiřadí každému existujícímu assetu (kind) jeho definici z manuálu.
 * Neznámý kind spadne na UI akci – nový typ ale musí dostat vlastní
 * definici v ASSET_RULES, jinak ho test pokrytí nahlásí. */
export function assetRuleForKind(kind: string): AssetRule {
  const parts = kind.split(":");
  const type = parts[0] ?? "";
  const sub = parts[1] ?? "";
  const byId = (id: string) => ASSET_RULE_BY_ID.get(id) ?? ASSET_RULES[0]!;
  switch (type) {
    case "item": {
      if (sub === "weapon") {
        const idx = Number(parts[2] ?? 0) || 0;
        return byId(WEAPON_RULES[((idx % 6) + 6) % 6]!);
      }
      return byId(SLOT_RULES[sub] ?? "item-armor");
    }
    case "gem": return byId("item-gem");
    case "set": return byId("item-set");
    case "legendary": return byId("item-legendary");
    case "egg": return byId("item-consumable");
    case "currency": return byId("hud-currency");
    case "class": return byId("actor-hero");
    case "enemy": return byId(`enemy-${sub}`);
    case "boss": return byId("actor-boss");
    case "pet": return byId("actor-pet");
    case "zone": return byId("world-zone-bg");
    case "click": return byId(`click-${sub}`);
    case "perm": return byId("hud-buff");
    case "core": return byId("ability-core");
    case "fx": {
      if (sub.startsWith("fx-core-")) return byId("ability-core");
      if (sub.startsWith("fx-ult-")) return byId("ability-ultimate");
      if (/-ab\d$/.test(sub)) return byId("ability-damage");
      if (sub === "fx-combo") return byId("hud-combo");
      return byId("world-fx");
    }
    case "icon": {
      if (sub === "heart") return byId("hud-hp");
      if (sub === "fight") return byId("hud-cooldown");
      if (sub === "trophy" || sub === "title") return byId("ui-achievement");
      if (sub === "clickTree") return byId("click-power");
      if (SETTINGS_ICONS.has(sub)) return byId("ui-settings");
      if (HUD_ICONS.has(sub)) return byId("hud-buff");
      return byId("ui-nav");
    }
    case "action": {
      if (["attack", "ability", "ultimate", "start", "practice"].includes(sub)) return byId("ui-action-combat");
      if (sub.startsWith("upgrade")) return byId("ui-action-upgrade");
      if (["equip", "unequip", "salvage", "salvage-all", "reforge", "lock", "unlock", "merge-gems", "auto-equip", "sort"].includes(sub)) return byId("ui-action-item");
      if (["buy", "claim"].includes(sub)) return byId("ui-action-economy");
      if (["prestige", "eclipse", "daybreak", "respec"].includes(sub)) return byId("ui-action-progression");
      if (sub.startsWith("expedition") || ["hatch", "set-active", "bench", "sacrifice"].includes(sub)) return byId("ui-action-party");
      if (["travel", "enter", "confirm", "cancel", "close", "back", "next", "previous", "open"].includes(sub)) return byId("ui-action-navigation");
      return byId("ui-action-system");
    }
    case "achievement": return byId("ui-achievement");
    case "node": return byId("ui-nav");
    case "faction": case "event": case "expedition": case "dawn":
      return byId("ui-nav");
    default: return byId("ui-action");
  }
}

export function assetGroupForKind(kind: string): AssetGroupDef {
  return ASSET_GROUPS[assetRuleForKind(kind).group];
}

// ---------------------------------------------------------------------------
// 2) Pravidla schopností
// ---------------------------------------------------------------------------

export interface AbilitySlotRule {
  /** 0..3 schopnosti, -1 ultimátka */
  slot: number;
  id: string;
  nameCs: string; nameEn: string;
  multMin: number; multMax: number;
  cdMin: number; cdMax: number;
  /** strop DPS rozpočtu: násobek / cooldown (v jednotkách zásahu hrdiny) */
  dpsCap: number;
  roleCs: string; roleEn: string;
}

/** Rozpočet podle slotu: slot 0 = častá, slot 3 = vzácná silná,
 * ultimátka = vrchol. Silnější efekt musí platit delším cooldownem
 * nebo nižším násobkem – DPS rozpočet hlídá validátor. */
export const ABILITY_SLOT_RULES: AbilitySlotRule[] = [
  { slot: 0, id: "ability-slot-0", nameCs: "Schopnost slot 1 (častá)", nameEn: "Ability slot 1 (frequent)",
    multMin: 0.5, multMax: 1.6, cdMin: 12, cdMax: 26, dpsCap: 0.09,
    roleCs: "základní rotace, krátký cooldown, malý efekt", roleEn: "core rotation, short cooldown, small effect" },
  { slot: 1, id: "ability-slot-1", nameCs: "Schopnost slot 2 (utility)", nameEn: "Ability slot 2 (utility)",
    multMin: 0.4, multMax: 1.4, cdMin: 22, cdMax: 40, dpsCap: 0.05,
    roleCs: "utility a kontrola, střední cooldown", roleEn: "utility and control, medium cooldown" },
  { slot: 2, id: "ability-slot-2", nameCs: "Schopnost slot 3 (silná utility)", nameEn: "Ability slot 3 (strong utility)",
    multMin: 0.5, multMax: 2.1, cdMin: 30, cdMax: 52, dpsCap: 0.055,
    roleCs: "silný efekt nebo burst, delší cooldown", roleEn: "strong effect or burst, longer cooldown" },
  { slot: 3, id: "ability-slot-3", nameCs: "Schopnost slot 4 (vrchol)", nameEn: "Ability slot 4 (capstone)",
    multMin: 1.8, multMax: 4.8, cdMin: 70, cdMax: 110, dpsCap: 0.055,
    roleCs: "vrchol sady, velký násobek, dlouhý cooldown", roleEn: "set capstone, big multiplier, long cooldown" },
  { slot: -1, id: "ability-ultimate", nameCs: "Ultimátka", nameEn: "Ultimate",
    multMin: 5.0, multMax: 9.0, cdMin: 40, cdMax: 70, dpsCap: 0.18,
    roleCs: "největší zásah třídy, cooldown řídí Balance/ultCooldown (výchozích 50 s), klepání ji nenabíjí",
    roleEn: "the class's biggest hit, cooldown from Balance/ultCooldown (50s default), tapping never charges it" },
];

/** Stropy vedlejších efektů (amount / duration) pro všechny schopnosti. */
export const ABILITY_EFFECT_CAPS: Record<AbilityEffect, {
  amountMax: number; durationMax: number; noteCs: string; noteEn: string;
}> = {
  none: { amountMax: 0, durationMax: 0, noteCs: "čistý zásah platí kritem nebo počtem zásahů", noteEn: "a pure hit pays with crit or hit count" },
  dot: { amountMax: 0.65, durationMax: 6, noteCs: "DoT tická každou sekundu aktivního hraní, celkový DoT ≤ 3,9× zásahu", noteEn: "DoT ticks every second of active play, total DoT ≤ 3.9× the hit" },
  slow: { amountMax: 0.4, durationMax: 6, noteCs: "zpomalení prodlužuje interval útoku nepřítele, nestackuje se samo se sebou", noteEn: "slow lengthens the enemy attack interval, never stacks with itself" },
  stun: { amountMax: 0, durationMax: 1.5, noteCs: "omráčení na elitě a bossovi trvá polovinu; boss nikdy nedostane plný stun", noteEn: "stun lasts half on elites and bosses; a boss never takes a full stun" },
  vuln: { amountMax: 0.3, durationMax: 8, noteCs: "zranitelnost zvyšuje přijaté poškození, strop +30 %", noteEn: "vulnerability raises damage taken, capped at +30%" },
  weaken: { amountMax: 0.25, durationMax: 8, noteCs: "oslabení snižuje poškození nepřítele, strop −25 %", noteEn: "weaken lowers enemy damage, capped at −25%" },
  shield: { amountMax: 0.35, durationMax: 10, noteCs: "štít je podíl max. životů hrdiny, po vypršení mizí", noteEn: "shield is a fraction of hero max HP, expires when its time ends" },
  heal: { amountMax: 0.35, durationMax: 0, noteCs: "léčí jen schopnost, která to říká v popisku; žádné skryté plošné léčení", noteEn: "only an ability that says so heals; no hidden blanket healing" },
  buffDmg: { amountMax: 0.35, durationMax: 10, noteCs: "buff poškození hrdiny, strop +35 %", noteEn: "hero damage buff, capped at +35%" },
  buffClick: { amountMax: 0.5, durationMax: 10, noteCs: "buff klikání a nabíjení comba, strop +50 %", noteEn: "click and combo-charge buff, capped at +50%" },
  echoBuff: { amountMax: 0.65, durationMax: 12, noteCs: "buff ozvěn, strop +65 %; ozvěny samy schopnosti nesesílají", noteEn: "echo buff, capped at +65%; echoes never cast abilities themselves" },
  lifesteal: { amountMax: 0.8, durationMax: 0, noteCs: "vysátí je podíl způsobeného poškození, strop 80 %", noteEn: "lifesteal is a fraction of damage dealt, capped at 80%" },
  execute: { amountMax: 1.0, durationMax: 0, noteCs: "bonus jen pod prahem životů nepřítele 20–40 % (amount2), strop +100 %", noteEn: "bonus only below the enemy HP threshold 20–40% (amount2), capped at +100%" },
  comboCharge: { amountMax: 35, durationMax: 0, noteCs: "okamžité body combo baru, strop 35; combo jinak roste jen klepáním", noteEn: "instant combo-bar points, capped at 35; combo otherwise grows only by tapping" },
  cdRefund: { amountMax: 0.4, durationMax: 0, noteCs: "zkrátí zbývající cooldowny ostatních schopností, strop 40 %, nikdy ultimátku pod 5 s", noteEn: "shortens other abilities' remaining cooldowns, capped at 40%, never the ultimate below 5s" },
  sacrifice: { amountMax: 0.3, durationMax: 10, noteCs: "bonus poškození za cenu podílu aktuálních životů (amount2 ≤ 15 %), nikdy nezabije hrdinu", noteEn: "damage bonus for a fraction of current HP (amount2 ≤ 15%), never kills the hero" },
};

export const ABILITY_RULES_TEXT = {
  templateCs: "Šablona schopnosti: třída a slot (1–4 nebo ultimátka), název odpovídá efektu (past zpomaluje, jed otravuje), násobek zásahu hrdiny a cooldown podle rozpočtu slotu, jeden vedlejší efekt v rámci stropů, počet zásahů dělí násobek a každý hází krit zvlášť, bonus kritu ≤ +35 p. b. Cíl je vždy aktuální nepřítel (plocha = více zásahů na něj), doba sesílání do dopadu je nápřah+let z FX efektu (0,2–0,8 s). Vylepšení za zlato: +15 % násobiče i efektu za úroveň, trvání a počet zásahů se nemění. Popisek se statistikami generuje engine z dat – nikdy ruční text s čísly. Nová třída dostane 4 schopnosti + ultimátku podle stejných rozpočtů a vlastní FX efekt pro každou.",
  templateEn: "Ability template: class and slot (1–4 or ultimate), the name matches the effect (a trap slows, poison poisons), hero-hit multiplier and cooldown by the slot budget, one secondary effect within the caps, hit count splits the multiplier and each hit rolls crit separately, crit bonus ≤ +35 pp. The target is always the current enemy (area = multiple hits on it), cast time to impact is windup+travel from the FX effect (0.2–0.8s). Gold upgrades: +15% multiplier and effect per level, duration and hits unchanged. The statistics tooltip is generated by the engine from data – never hand-written numbers. A new class gets 4 abilities + an ultimate under the same budgets and its own FX effect for each.",
  synergyCs: "Synergie: schopnosti neplní combo bar (kromě efektu nabití comba), klepání nezkracuje cooldowny (kromě synergie stromu klikání), ozvěny schopnosti nesesílají a těží jen z buffu ozvěn. Cooldowny běží jen aktivním hraním – žádný offline progres.",
  synergyEn: "Synergy: abilities never fill the combo bar (except the combo-charge effect), tapping never shortens cooldowns (except Click Tree synergy), echoes never cast and benefit only from the echo buff. Cooldowns run only during active play – no offline progress.",
};

export interface AbilityWarning { code: string; cs: string; en: string }

/** Validátor schopnosti proti pravidlům 1.3.0. `slotOverrides` jsou
 * hodnoty z editorové kategorie Pravidla schopností (value = DPS
 * strop, value2 = max. cooldown) – úprava pravidel v editoru se
 * projeví ve validátoru okamžitě. */
export function validateAbility(
  item: AbilityItemLike,
  slotOverrides?: Map<string, { dpsCap: number; cdMax: number }>,
  ultCooldown = 50,
): AbilityWarning[] {
  const warnings: AbilityWarning[] = [];
  const parsed = parseAbilityId(item.id);
  const slot = parsed ? parsed.idx : 0;
  const rule = ABILITY_SLOT_RULES.find((r) => r.slot === slot) ?? ABILITY_SLOT_RULES[0]!;
  const override = slotOverrides?.get(rule.id);
  const dpsCap = override && override.dpsCap > 0 ? override.dpsCap : rule.dpsCap;
  const cdMax = override && override.cdMax > 0 ? override.cdMax : rule.cdMax;
  const cd = slot < 0 ? ultCooldown : item.value2;
  const params = abilityParamsOf(item);
  const push = (code: string, cs: string, en: string) => warnings.push({ code, cs, en });

  if (!(item.value >= rule.multMin && item.value <= rule.multMax)) {
    push("mult",
      `Násobek ×${item.value} je mimo rozsah slotu ×${rule.multMin}–×${rule.multMax}.`,
      `Multiplier ×${item.value} is outside the slot range ×${rule.multMin}–×${rule.multMax}.`);
  }
  if (!(cd >= rule.cdMin && cd <= cdMax)) {
    push("cd",
      `Cooldown ${cd} s je mimo rozsah slotu ${rule.cdMin}–${cdMax} s.`,
      `Cooldown ${cd}s is outside the slot range ${rule.cdMin}–${cdMax}s.`);
  }
  const dps = cd > 0 ? item.value / cd : Infinity;
  if (dps > dpsCap) {
    push("dps",
      `DPS rozpočet překročen: ×${item.value}/${cd} s = ${dps.toFixed(3)} > strop ${dpsCap}. Zvyš cooldown nebo sniž násobek.`,
      `DPS budget exceeded: ×${item.value}/${cd}s = ${dps.toFixed(3)} > cap ${dpsCap}. Raise the cooldown or lower the multiplier.`);
  }
  const cap = ABILITY_EFFECT_CAPS[params.effect];
  const label = ABILITY_EFFECT_LABELS[params.effect];
  if (params.amount > cap.amountMax) {
    push("effect-amount",
      `Efekt ${label.cs}: velikost ${params.amount} překračuje strop ${cap.amountMax}.`,
      `Effect ${label.en}: amount ${params.amount} exceeds the cap ${cap.amountMax}.`);
  }
  if (params.duration > cap.durationMax) {
    push("effect-duration",
      `Efekt ${label.cs}: trvání ${params.duration} s překračuje strop ${cap.durationMax} s.`,
      `Effect ${label.en}: duration ${params.duration}s exceeds the cap ${cap.durationMax}s.`);
  }
  if (params.hits > 8) {
    push("hits", `Počet zásahů ${params.hits} překračuje strop 8.`,
      `Hit count ${params.hits} exceeds the cap of 8.`);
  }
  if (params.critBonus > 0.35) {
    push("crit", `Bonus kritu +${Math.round(params.critBonus * 100)} p. b. překračuje strop +35 p. b.`,
      `Crit bonus +${Math.round(params.critBonus * 100)} pp exceeds the +35 pp cap.`);
  }
  if (params.effect === "execute" && !(params.amount2 >= 0.2 && params.amount2 <= 0.4)) {
    push("execute-threshold",
      `Práh popravy ${params.amount2} musí být 0,2–0,4 (20–40 % životů nepřítele).`,
      `Execute threshold ${params.amount2} must be 0.2–0.4 (20–40% enemy HP).`);
  }
  if (params.effect === "sacrifice" && params.amount2 > 0.15) {
    push("sacrifice-cost",
      `Cena oběti ${params.amount2} překračuje strop 0,15 (15 % aktuálních životů).`,
      `Sacrifice cost ${params.amount2} exceeds the 0.15 cap (15% of current HP).`);
  }
  if (params.effect === "dot" && params.amount * params.duration > 3.9) {
    push("dot-total",
      `Celkový DoT ${params.amount}×${params.duration} s překračuje strop 3,9× zásahu.`,
      `Total DoT ${params.amount}×${params.duration}s exceeds the 3.9× hit cap.`);
  }
  return warnings;
}

// ---------------------------------------------------------------------------
// 3) Pravidla spawnování nepřátel podle zón
// ---------------------------------------------------------------------------

/** Archetypy nepřátel a jejich role. Pořadí odpovídá katalogu
 * nepřátel (z<zóna>-e<index>) a vahám ve spawn pravidlech. */
export const ENEMY_ARCHETYPES = [
  "slime", "beast", "skeleton", "imp", "golem", "spider", "ghost", "mushroom",
] as const;
export type EnemyArchetype = (typeof ENEMY_ARCHETYPES)[number];

export const ENEMY_ROLES: Record<EnemyArchetype, {
  roleCs: string; roleEn: string; profileCs: string; profileEn: string;
}> = {
  slime: { roleCs: "odolný", roleEn: "resilient",
    profileCs: "nízké poškození, pomalý útok (3,8 s), drží tempo zóny",
    profileEn: "low damage, slow attack (3.8s), sets the zone tempo" },
  beast: { roleCs: "rychlý", roleEn: "fast",
    profileCs: "rychlejší útok (3,1 s), tlak na životy hrdiny",
    profileEn: "faster attack (3.1s), pressure on hero HP" },
  skeleton: { roleCs: "vyvážený", roleEn: "balanced",
    profileCs: "střední životy i poškození (3,5 s), páteř pozdních zón",
    profileEn: "medium HP and damage (3.5s), backbone of late zones" },
  imp: { roleCs: "útočník", roleEn: "striker",
    profileCs: "nejrychlejší útok (2,8 s), málo životů, vysoké poškození",
    profileEn: "fastest attack (2.8s), low HP, high damage" },
  golem: { roleCs: "tank", roleEn: "tank",
    profileCs: "nejvíc životů, nejpomalejší útok (4,0 s), zkouška DPS",
    profileEn: "most HP, slowest attack (4.0s), a DPS check" },
  spider: { roleCs: "rychlý / jed", roleEn: "fast / venom",
    profileCs: "rychlý útok (3,0 s), častý v lesních a bažinných zónách",
    profileEn: "fast attack (3.0s), common in forest and swamp zones" },
  ghost: { roleCs: "nepolapitelný", roleEn: "evasive",
    profileCs: "pomalý útok (3,6 s), vysoké životy, téma nemrtvých a prázdnoty",
    profileEn: "slow attack (3.6s), high HP, undead and void theme" },
  mushroom: { roleCs: "podpora", roleEn: "support",
    profileCs: "nejpomalejší běžný útok (3,9 s), hodně životů, lesní téma",
    profileEn: "slowest normal attack (3.9s), high HP, forest theme" },
};

export type SpecialEnemyType = "golden" | "armored" | "swift" | "echo";

export const SPECIAL_ENEMIES: Record<SpecialEnemyType, {
  nameCs: string; nameEn: string; prefixCs: string; prefixEn: string;
  hpMult: number; dmgMult: number; intervalMult: number;
  goldMult: number; xpMult: number; lootBonus: number; echoShards: number;
  descCs: string; descEn: string;
}> = {
  golden: {
    nameCs: "Zlatý nepřítel", nameEn: "Golden enemy",
    prefixCs: "Zlatý", prefixEn: "Golden",
    hpMult: 0.8, dmgMult: 0.8, intervalMult: 0.85,
    goldMult: 6, xpMult: 1.5, lootBonus: 0.35, echoShards: 0,
    descCs: "Méně životů a rychlejší útok, ale ×6 zlato a +35 p. b. šance na loot. Lov ho dřív, než tě ukouše.",
    descEn: "Less HP and a faster attack, but ×6 gold and +35 pp loot chance. Hunt it before it bites you down.",
  },
  armored: {
    nameCs: "Pancéřovaný nepřítel", nameEn: "Armored enemy",
    prefixCs: "Pancéřovaný", prefixEn: "Armored",
    hpMult: 2.2, dmgMult: 1.1, intervalMult: 1.1,
    goldMult: 2, xpMult: 2.5, lootBonus: 0.5, echoShards: 0,
    descCs: "×2,2 životů a pomalejší útok; odměna ×2 zlato, ×2,5 XP a +50 p. b. loot. Zkouška DPS jako mini-elita.",
    descEn: "×2.2 HP and a slower attack; reward ×2 gold, ×2.5 XP and +50 pp loot. A DPS check like a mini-elite.",
  },
  swift: {
    nameCs: "Rychlý nepřítel", nameEn: "Swift enemy",
    prefixCs: "Rychlý", prefixEn: "Swift",
    hpMult: 0.7, dmgMult: 1.3, intervalMult: 0.65,
    goldMult: 2.5, xpMult: 2, lootBonus: 0.25, echoShards: 0,
    descCs: "Útočí o 35 % rychleji a tvrději, ale má málo životů; odměna ×2,5 zlato a ×2 XP.",
    descEn: "Attacks 35% faster and harder but has low HP; reward ×2.5 gold and ×2 XP.",
  },
  echo: {
    nameCs: "Ozvěnový nepřítel", nameEn: "Echo-touched enemy",
    prefixCs: "Ozvěnový", prefixEn: "Echo-touched",
    hpMult: 1.4, dmgMult: 1.2, intervalMult: 0.95,
    goldMult: 1.5, xpMult: 1.5, lootBonus: 0.25, echoShards: 2,
    descCs: "Dotčený ozvěnou: silnější ve všem a po smrti dá +2 střepy ozvěn navíc. Objevuje se až od zóny 4.",
    descEn: "Touched by an echo: stronger at everything and drops +2 extra echo shards. Appears only from zone 4.",
  },
};

export interface SpawnParams {
  /** váhy archetypů [slime, beast, skeleton, imp, golem, spider, ghost, mushroom] */
  weights: number[];
  /** po kolika zabitích v zóně přijde elita (výchozích 5) */
  eliteKill: number;
  /** šance speciálního nepřítele na běžný spawn (0..1) */
  specialChance: number;
  /** násobky škálování zóny nad základní křivku */
  hpScale: number; dmgScale: number; intervalScale: number;
}

export interface ZoneSpawnRule {
  zone: number;
  themeCs: string; themeEn: string;
  params: SpawnParams;
  /** povolené typy speciálních nepřátel v zóně */
  specials: SpecialEnemyType[];
}

const sp = (
  weights: number[], specialChance: number,
  hpScale = 1, dmgScale = 1, intervalScale = 1, eliteKill = 5,
): SpawnParams => ({ weights, eliteKill, specialChance, hpScale, dmgScale, intervalScale });

/** Složení každé zóny: každá má vlastní charakter, ne jen vyšší čísla.
 * Váhy řídí četnost archetypů, škálování ladí obtížnost nad základní
 * křivku (životy ×3,85 za zónu, poškození ×3,0 za zónu, růst uvnitř
 * zóny za každé zabití – editor Balance). Boss po 10 zabitích,
 * elita po 5 (týdenní lov elit přidá elity po 3 a 8). */
export const ZONE_SPAWN_RULES: ZoneSpawnRule[] = [
  { zone: 1, themeCs: "Louky úsvitu: klidný úvod, hlavně slizouni a šelmy, žádní speciální nepřátelé.",
    themeEn: "Dawn Meadows: a gentle start, mostly slimes and beasts, no special enemies.",
    params: sp([34, 24, 8, 6, 4, 8, 2, 14], 0, 0.95, 0.95), specials: [] },
  { zone: 2, themeCs: "Houbový les: houbáci a pavouci ovládají les, první zlatí nepřátelé.",
    themeEn: "Mushroom Forest: shrooms and spiders rule the forest, first golden enemies.",
    params: sp([14, 14, 8, 8, 6, 20, 4, 26], 0.04), specials: ["golden"] },
  { zone: 3, themeCs: "Písečné ruiny: kostlivci a golemové stráží ruiny, pomalejší a tvrdší boje.",
    themeEn: "Sand Ruins: skeletons and golems guard the ruins, slower and tougher fights.",
    params: sp([10, 10, 26, 10, 20, 8, 6, 10], 0.045, 1.08, 1, 1.03), specials: ["golden", "armored"] },
  { zone: 4, themeCs: "Ledové jeskyně: duchové a golemové, boje delší, první ozvěnoví nepřátelé.",
    themeEn: "Ice Caves: ghosts and golems, longer fights, first echo-touched enemies.",
    params: sp([12, 8, 16, 8, 22, 6, 20, 8], 0.05, 1.1, 0.98, 1.05), specials: ["golden", "armored", "echo"] },
  { zone: 5, themeCs: "Lávové doly (mutace Štít): skřeti a golemové, štítovaní nepřátelé +40 % životů.",
    themeEn: "Lava Mines (Shield mutation): imps and golems, shielded enemies +40% HP.",
    params: sp([8, 12, 14, 24, 22, 6, 6, 8], 0.05, 1, 1.05), specials: ["golden", "armored", "swift", "echo"] },
  { zone: 6, themeCs: "Bažiny stínů: pavouci, duchové a houbáci, rychlé útoky z mlhy.",
    themeEn: "Shadow Swamps: spiders, ghosts and shrooms, fast attacks from the mist.",
    params: sp([12, 10, 10, 10, 8, 24, 16, 10], 0.055, 0.98, 1.03, 0.97), specials: ["golden", "swift", "echo"] },
  { zone: 7, themeCs: "Nebeské ostrovy: šelmy a skřeti, nejrychlejší zóna, tlak na životy.",
    themeEn: "Sky Isles: beasts and imps, the fastest zone, pressure on HP.",
    params: sp([6, 26, 10, 24, 8, 10, 10, 6], 0.055, 0.95, 1.06, 0.94), specials: ["golden", "swift", "echo"] },
  { zone: 8, themeCs: "Krystalové hlubiny: golemové a kostlivci, pancéřovaní speciálové častější.",
    themeEn: "Crystal Depths: golems and skeletons, armored specials more common.",
    params: sp([8, 8, 22, 10, 26, 6, 12, 8], 0.06, 1.1, 1, 1.02), specials: ["golden", "armored", "echo"] },
  { zone: 9, themeCs: "Nemrtvé pole: kostlivci a duchové, dlouhé boje, ozvěnoví nepřátelé.",
    themeEn: "Undead Fields: skeletons and ghosts, long fights, echo-touched enemies.",
    params: sp([6, 8, 30, 8, 12, 6, 24, 6], 0.06, 1.05, 1.02, 1.03), specials: ["golden", "armored", "echo"] },
  { zone: 10, themeCs: "Dračí hřbet (mutace Rychlost): šelmy a skřeti útočí o 30 % rychleji.",
    themeEn: "Dragonspine (Swift mutation): beasts and imps attack 30% faster.",
    params: sp([6, 24, 14, 24, 14, 8, 6, 4], 0.065, 1, 1.05, 0.96), specials: ["golden", "armored", "swift", "echo"] },
  { zone: 11, themeCs: "Hvězdná prázdnota: duchové a skřeti, nepředvídatelné složení.",
    themeEn: "Star Void: ghosts and imps, unpredictable composition.",
    params: sp([8, 10, 14, 20, 12, 8, 22, 6], 0.07, 1.02, 1.05, 0.98), specials: ["golden", "swift", "echo"] },
  { zone: 12, themeCs: "Srdce ozvěn: vyvážený mix všeho, nejvyšší šance speciálních nepřátel.",
    themeEn: "Heart of Echoes: a balanced mix of everything, the highest special-enemy chance.",
    params: sp([12, 14, 16, 14, 14, 10, 12, 8], 0.08, 1.05, 1.05), specials: ["golden", "armored", "swift", "echo"] },
];

export const SPAWN_RULES_TEXT = {
  cycleCs: "Cyklus zóny má 11 spawnů: 10 běžných nepřátel (elita je 6. spawn, po 5 zabitích; týdenní lov elit přidá elity po 3 a 8 zabitích) a boss po 10 zabitích. Po porážce bosse se zóna odemkne dál a cyklus běží znovu; farmení stejné zóny opakuje stejná pravidla. Boss zóny nemá enrage ani časový limit – bránou je DPS a životy družiny, na hardcore navíc násobky životů a poškození z Balance. Mutace platí každou 5. zónu (5 Štít, 10 Rychlost) a ve Věži ozvěn rotují všechny čtyři po patrech.",
  cycleEn: "A zone cycle has 11 spawns: 10 normal enemies (the elite is the 6th spawn, after 5 kills; the weekly elite hunt adds elites after 3 and 8 kills) and the boss after 10 kills. Beating the boss unlocks the next zone and the cycle repeats; farming the same zone repeats the same rules. A zone boss has no enrage or time limit – the gate is party DPS and HP, plus hardcore HP/damage multipliers from Balance. A mutation applies every 5th zone (5 Shield, 10 Swift) and all four rotate by floor in the Echo Tower.",
  specialCs: "Speciální nepřítel nahrazuje běžný spawn s šancí podle zóny (0 % v zóně 1 až 8 % v zóně 12), nikdy na místě elity ani bosse a nikdy jako první nepřítel zóny. Typ se losuje z povolených typů zóny; výsledek je deterministický pro daný slot cyklu a prestige vrstvu, takže přepínáním zón nejde přelosovat. Odměny: zlatý ×6 zlato, pancéřovaný ×2,5 XP, rychlý ×2,5 zlato, ozvěnový +2 střepy ozvěn.",
  specialEn: "A special enemy replaces a normal spawn with the zone chance (0% in zone 1 up to 8% in zone 12), never in the elite or boss slot and never as the zone's first enemy. The type is drawn from the zone's allowed types; the result is deterministic for the cycle slot and prestige layer, so switching zones cannot reroll it. Rewards: golden ×6 gold, armored ×2.5 XP, swift ×2.5 gold, echo-touched +2 echo shards.",
  scalingCs: "Škálování: životy rostou ×3,85 za zónu a ×1,12 za každé zabití uvnitř zóny, poškození ×3,0 za zónu a ×1,10 uvnitř zóny (editor Balance), interval útoku podle archetypu 2,8–4,0 s. Elita má ×3 životů a ×1,6 poškození, boss ×6,2 životů a ×1,9 poškození. Škálování zóny v pravidlech spawnování (hp/dmg/interval) ladí charakter zóny v rozmezí ±10 %, nikdy nenahrazuje základní křivku. Prestige vrstvy (prestige, Zatmění, Rozbřesk) spawn pravidla nemění – mění sílu hráče a odměny; hluboké opakování zóny 12 drží stejné složení a roste jen přes hardcore a mutace věže.",
  scalingEn: "Scaling: HP grows ×3.85 per zone and ×1.12 per kill inside a zone, damage ×3.0 per zone and ×1.10 inside a zone (Balance editor), attack interval by archetype 2.8–4.0s. An elite has ×3 HP and ×1.6 damage, a boss ×6.2 HP and ×1.9 damage. Zone scaling in the spawn rules (hp/dmg/interval) tunes zone character within ±10%, never replaces the base curve. Prestige layers (prestige, Eclipse, Daybreak) never change spawn rules – they change player power and rewards; deep zone-12 repeats keep the same composition and grow only through hardcore and tower mutations.",
  templateCs: "Šablona budoucí zóny: téma a 4 barvy pozadí, dominantní 2 archetypy (≥20 % váhy), jeden vzácný archetyp (≤6 %), povolené speciální typy, škálování v ±10 %, boss s unikátní siluetou a jménem, frakce a mazlíček zóny, loot tabulka. Šablona budoucího nepřítele: archetyp a role, silueta podle grafického manuálu, interval 2,6–4,2 s, životy v pásmu archetypu, váha aspoň v jedné zóně, popis ve wiki. Nový archetyp navíc potřebuje kreslicí funkci, roli a váhy ve všech zónách.",
  templateEn: "Future zone template: theme and 4 background colours, 2 dominant archetypes (≥20% weight), one rare archetype (≤6%), allowed special types, scaling within ±10%, a boss with a unique silhouette and name, zone faction and pet, loot table. Future enemy template: archetype and role, silhouette by the graphics manual, interval 2.6–4.2s, HP within the archetype band, weight in at least one zone, wiki description. A new archetype also needs a drawing function, a role and weights in every zone.",
};

/** Sanitizace spawn parametrů z editoru/importu savu. */
export function cleanSpawnParams(raw: unknown): SpawnParams | undefined {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return undefined;
  const e = raw as Record<string, unknown>;
  const num = (v: unknown, min: number, max: number, dflt: number) =>
    typeof v === "number" && Number.isFinite(v)
      ? Math.min(max, Math.max(min, v)) : dflt;
  const weightsRaw = Array.isArray(e.weights) ? e.weights : [];
  const weights = ENEMY_ARCHETYPES.map((_, i) => num(weightsRaw[i], 0, 1000, 10));
  return {
    weights,
    eliteKill: Math.floor(num(e.eliteKill, 1, 9, 5)),
    specialChance: num(e.specialChance, 0, 0.5, 0.05),
    hpScale: num(e.hpScale, 0.5, 2, 1),
    dmgScale: num(e.dmgScale, 0.5, 2, 1),
    intervalScale: num(e.intervalScale, 0.6, 1.6, 1),
  };
}

function hash32(n: number): number {
  let h = (n * 2654435761) >>> 0;
  h ^= h >>> 15; h = Math.imul(h, 2246822519);
  h ^= h >>> 13; h = Math.imul(h, 3266489917);
  h ^= h >>> 16;
  return (h >>> 0) / 4294967296;
}

export interface SpawnPlan {
  archetypeIdx: number;
  isBoss: boolean;
  isElite: boolean;
  special: SpecialEnemyType | null;
}

/** Plán spawnu pro aktuální slot cyklu zóny. Deterministický podle
 * zóny, pozice v cyklu a prestige vrstvy (runSeed): stejný slot dá
 * vždy stejného nepřítele, přepínání zón nic nepřelosuje. Váhy a
 * šance čte z pravidel zóny (editor kategorie Pravidla spawnování). */
export function spawnPlan(
  zone: number, killsInZone: number, params: SpawnParams,
  opts: { eliteHunt?: boolean; runSeed?: number; specials?: SpecialEnemyType[] } = {},
): SpawnPlan {
  const rule = ZONE_SPAWN_RULES[Math.min(11, Math.max(0, zone - 1))]!;
  const specials = opts.specials ?? rule.specials;
  const runSeed = opts.runSeed ?? 0;
  const isBoss = killsInZone >= 10;
  const eliteKill = Math.min(9, Math.max(1, Math.floor(params.eliteKill) || 5));
  const isElite = !isBoss && (killsInZone === eliteKill ||
    (opts.eliteHunt === true && (killsInZone === 3 || killsInZone === 8)));

  // Vážený výběr archetypu pro sloty 0..killsInZone s ochranou proti
  // opakování stejného archetypu dvakrát po sobě.
  const weights = ENEMY_ARCHETYPES.map((_, i) => Math.max(0, params.weights[i] ?? 0));
  const total = weights.reduce((a, b) => a + b, 0) || 1;
  let prev = -1;
  let archetypeIdx = 0;
  const weightedPick = (slot: number, salt: number): number => {
    let roll = hash32(zone * 100003 + slot * 9176 + runSeed * 131 + salt * 7919) * total;
    let pick = 0;
    for (let i = 0; i < weights.length; i++) {
      roll -= weights[i] ?? 0;
      if (roll < 0) { pick = i; break; }
      pick = i;
    }
    return pick;
  };
  for (let slot = 0; slot <= Math.min(10, killsInZone); slot++) {
    let pick = weightedPick(slot, 0);
    // Ochrana proti opakování: přelosuj s jiným saltem (zachová
    // váhy líp než posun na sousední archetyp), max 4 pokusy.
    for (let salt = 1; pick === prev && salt <= 4 &&
        weights.some((w, i) => w > 0 && i !== prev); salt++) {
      pick = weightedPick(slot, salt);
    }
    archetypeIdx = pick;
    prev = pick;
  }

  let special: SpecialEnemyType | null = null;
  if (!isBoss && !isElite && killsInZone >= 1 && specials.length > 0 &&
      params.specialChance > 0) {
    const roll = hash32(zone * 31337 + killsInZone * 7717 + runSeed * 104729 + 555);
    if (roll < Math.min(0.5, params.specialChance)) {
      const typeRoll = hash32(zone * 99991 + killsInZone * 3313 + runSeed * 17 + 777);
      special = specials[Math.floor(typeRoll * specials.length) % specials.length] ?? null;
    }
  }
  return { archetypeIdx, isBoss, isElite, special };
}

/** Simulace spawnů zóny přes mnoho cyklů a prestige vrstev – pro
 * testy, wiki a report. Vrací složení archetypů a četnosti. */
export function simulateSpawns(
  zone: number, params: SpawnParams, cycles = 400,
): {
  composition: number[]; elitePerCycle: number; bossPerCycle: number;
  specialPerCycle: number; specialShare: number;
} {
  const rule = ZONE_SPAWN_RULES[Math.min(11, Math.max(0, zone - 1))]!;
  const counts = ENEMY_ARCHETYPES.map(() => 0);
  let elites = 0, bosses = 0, specials = 0, normal = 0;
  for (let cycle = 0; cycle < cycles; cycle++) {
    for (let kills = 0; kills <= 10; kills++) {
      const plan = spawnPlan(zone, kills, params,
        { runSeed: cycle, specials: rule.specials });
      if (plan.isBoss) { bosses++; continue; }
      counts[plan.archetypeIdx] = (counts[plan.archetypeIdx] ?? 0) + 1;
      normal++;
      if (plan.isElite) elites++;
      if (plan.special) specials++;
    }
  }
  return {
    composition: counts.map((c) => (normal > 0 ? c / normal : 0)),
    elitePerCycle: elites / cycles,
    bossPerCycle: bosses / cycles,
    specialPerCycle: specials / cycles,
    specialShare: normal > 0 ? specials / normal : 0,
  };
}

/** Text složení zóny pro editor a wiki (váhy v procentech). */
export function zoneCompositionText(
  zone: number, params: SpawnParams, lang: RuleLang,
  archetypeNames: { cs: string; en: string }[],
): string {
  const total = params.weights.reduce((a, b) => a + Math.max(0, b), 0) || 1;
  const parts = ENEMY_ARCHETYPES.map((arch, i) => ({
    arch, share: Math.max(0, params.weights[i] ?? 0) / total,
    name: archetypeNames[i]?.[lang] ?? arch,
  })).sort((a, b) => b.share - a.share);
  const list = parts
    .map((p) => `${p.name} ${Math.round(p.share * 100)} %`)
    .join(", ");
  const rule = ZONE_SPAWN_RULES[Math.min(11, Math.max(0, zone - 1))]!;
  const specialNames = rule.specials
    .map((s) => SPECIAL_ENEMIES[s][lang === "cs" ? "nameCs" : "nameEn"])
    .join(", ");
  if (lang === "cs") {
    return `Složení zóny ${zone}: ${list}. Elita po ${params.eliteKill} zabitích, boss po 10. ` +
      `Šance speciálního nepřítele ${Math.round(params.specialChance * 100)} %` +
      (specialNames ? ` (${specialNames})` : " (žádní speciální)") +
      `. Škálování zóny: životy ×${params.hpScale}, poškození ×${params.dmgScale}, interval ×${params.intervalScale}.`;
  }
  return `Zone ${zone} composition: ${list}. Elite after ${params.eliteKill} kills, boss after 10. ` +
    `Special enemy chance ${Math.round(params.specialChance * 100)}%` +
    (specialNames ? ` (${specialNames})` : " (no specials)") +
    `. Zone scaling: HP ×${params.hpScale}, damage ×${params.dmgScale}, interval ×${params.intervalScale}.`;
}
