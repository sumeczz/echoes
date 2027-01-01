// Generuje release/parametry/PARAMETRY-HRY.md (2.9.0): definice
// parametrů hry jako základ pro budoucí prvky. Čísla a seznamy se
// berou ze skutečných dat/enginu, aby dokument nemohl zastarat
// potichu; co ve hře zatím není, je výslovně označené jako NÁVRH.
// Použití: bun scripts/generate-parameters.mjs
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import {
  ABILITY_NAMES, AFFIX_DEFS, CLASS_DEFS, ECHO_CHALLENGES,
  ECHO_ITEM_EFFECTS, MUTATIONS, RARITIES, SLOT_LABELS, SLOTS,
  TOWER_AFFIXES, WEAPON_INTERVAL_FACTOR, ZONE_DEFS, defaultCatalogs,
} from "../client/src/game/data.ts";
import {
  CLASS_COMBOS, GEM_DEFS, STARTER_COMBOS, WEAPON_ATTACKS,
  WEAPON_EVOLUTIONS, WEAPON_TYPE_NAMES, weaponSockets,
} from "../client/src/game/hero-defs.ts";
import {
  ABILITY_DEFS, ABILITY_EFFECT_LABELS, ULTIMATE_DEFS,
  abilityEffectText,
} from "../client/src/game/ability-defs.ts";
import {
  ABILITY_CORES, CORE_FAMILIES, ELEMENT_MODS, MATERIALS,
  RIDER_MODS, RISK_MODS, SHAPE_MODS, TRIGGER_MODS,
  combinationCount, forgeChance,
} from "../client/src/game/workshop-defs.ts";
import {
  ENEMY_ARCHETYPES, ENEMY_ROLES, SPECIAL_ENEMIES, SPAWN_RULES_TEXT,
  ZONE_SPAWN_RULES,
} from "../client/src/game/rules-defs.ts";
import { UNLOCK_DEFS } from "../client/src/game/unlocks.ts";
import {
  COMBO_THRESHOLDS, PERMANENT_UPGRADE_DEFS,
} from "../client/src/game/progression-defs.ts";
import { HERO_STAT_DEFS, HERO_STAT_GROUPS } from "../client/src/game/stats-defs.ts";
import { UI_ELEMENTS, UI_GROUP_LABELS } from "../client/src/game/ui-layout-defs.ts";
import { GAME_VERSION } from "../client/src/game/version.ts";
import { xpForLevel } from "../client/src/game/logic.ts";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const outDir = join(root, "release", "parametry");
mkdirSync(outDir, { recursive: true });
const cats = defaultCatalogs();

const num = (n) => {
  const v = Math.round(n * 1000) / 1000;
  return String(v).replace(".", ",");
};
const pct = (n) => `${num(n * 100)} %`;
const L = [];
const push = (...xs) => L.push(...xs);
const table = (head, rows) => {
  push(`| ${head.join(" | ")} |`);
  push(`| ${head.map(() => "---").join(" | ")} |`);
  for (const r of rows) push(`| ${r.join(" | ")} |`);
  push("");
};
const prompt = (text) => { push("```text", text, "```", ""); };

const STYLE = "clean pixel art, strong dark outline, flat colors, one highlight, " +
  "readable at small size, Nocturne Relics palette (ink blue-black background tones, " +
  "ember gold #F2B84B, echo teal #43DCC2, arcane violet #A98AF4), no text, no logo, no watermark";
const actorPrompt = (subject) =>
  `${subject}, full body side view facing right, heroic idle pose, ${STYLE}, transparent background, 128x128`;
const itemPrompt = (subject) =>
  `${subject}, single item icon centered, three-quarter view, ${STYLE}, transparent background, 96x96`;
const fxPrompt = (subject, palette) =>
  `${subject}, pixel art spell effect sprite, palette ${palette}, ${STYLE}, transparent background, 96x96`;
const zonePrompt = (subject) =>
  `${subject}, wide landscape game background 16:9, layered depth (sky, midground, ground), ` +
  `${STYLE}, no characters, no UI, no text`;

push(`# Parametry hry — Ozvěny pixelového království ${GAME_VERSION}`);
push("");
push("Tento dokument definuje parametry hry a slouží jako **základ pro");
push("budoucí nové prvky**: každá nová zbraň, schopnost, nepřítel, zóna");
push("nebo systém se navrhuje podle pravidel a číselných pásem odsud.");
push("Dokument se generuje z dat hry (`scripts/generate-parameters.mjs`),");
push("takže seznamy a čísla sedí s enginem.");
push("");
push("## Jak dokument číst");
push("");
push("- **Stav ve hře** = prvek je implementovaný a čísla platí.");
push("- **Návrh** = definice pro budoucí prvek; ve hře zatím není a");
push("  nesmí se tvářit, že funguje. Návrh se implementuje až po schválení.");
push("- **Prompt pro generátor** je u každého základního prvku (postavy,");
push("  předměty, schopnosti, nepřátelé, zóny) v angličtině, protože");
push("  generátory obrázků anglickým promptům rozumí nejlépe. Styl je");
push("  vždy jednotný (kapitola 1), mění se jen subjekt a paleta.");
push("- Hodnoty označené *(editor)* jdou přepsat v editoru prvků ve hře;");
push("  dokument popisuje výchozí hodnoty.");
push("");
push("## 0. Pravidla pro každý nový prvek");
push("");
push("1. **ID** je stabilní, malými písmeny s pomlčkami (`nova-zbran`),");
push("   nikdy se nemění po vydání – save, editor i wiki se na něj vážou.");
push("2. **Název a popis CS + EN**; popis v UI je jedna krátká věta,");
push("   podrobnosti patří pod ikonku (i) a do wiki (pravidla textu");
push("   a layoutu, `pravidla/PRAVIDLA-TEXTU-A-LAYOUTU.md`).");
push("3. **Čísla v pásmu**: nový prvek drží číselné pásmo své kategorie");
push("   (kapitoly níže). Silnější prvek musí mít cenu: delší cooldown,");
push("   pozdější odemčení, riziko nebo měnu.");
push("4. **Editor**: každá hodnota, kterou engine čte, je v editoru");
push("   prvků; pole jen s popiskem do editoru nepatří. U prvku je");
push("   napsané, co změna udělá.");
push("5. **Asset**: vlastní pixelart podle jednotného stylu (kapitola 1),");
push("   stejný asset v inventáři, na zemi i na postavě; tvar rámečku");
push("   podle skupiny (předmět hranatý tile, UI zaoblený čtverec, HUD");
push("   kruhový medailon, schopnost kruh s dvojitým prstencem, strom");
push("   klikání osmiúhelník).");
push("6. **Wiki a dokumentace**: prvek se přidá do wiki, seznamu ikon /");
push("   schopností / zvuků a sem, pokud mění parametry kategorie.");
push("7. **Save**: nový stav se přidává s migrací; starý save nikdy");
push("   nepřijde o postup. Žádný offline progres – čas běží jen při");
push("   aktivní hře v popředí.");
push("8. **UI vrstva**: nový prvek rozhraní dostane `data-ui-id` a záznam");
push("   v registru UI vrstvy (kapitola 7), aby šel přesouvat, měnit");
push("   velikost a popisek přímo ve hře.");
push("");
push("## 1. Jednotný grafický styl (Nocturne Relics)");
push("");
push("- Čistý pixel art, silný tmavý outline, ploché barvy, jeden");
push("  highlight, čitelnost i v malé velikosti. Žádné SVG a žádný");
push("  vektor převedený na PNG.");
push("- Paleta: inkoustově modro-uhlíkové pozadí `#080D14` / `#0D1420` /");
push("  `#131E2B`, text `#F3F6F8` / `#B8C5D1`, akcenty ember `#F2B84B`,");
push("  echo `#43DCC2`, arcane `#A98AF4`, sky `#75B9F2`, rose `#EF7B91`.");
push("- Vzácnost nikdy jen barvou rámu: neutrální rámeček + rohový");
push("  drahokam a tečky 1–5 v barvě vzácnosti, záře jen legendární");
push("  (zlatá) a ozvěnové (tyrkysová).");
push("- Postavy se kreslí celé, čitelné proti zemi; hrdina zleva,");
push("  nepřítel zprava, oba škálují s výškou obrazovky.");
push("");
push("Základní šablony promptů (subjekt se dosadí):");
push("");
prompt(`POSTAVA: ${actorPrompt("<subject>")}`);
prompt(`PŘEDMĚT: ${itemPrompt("<subject>")}`);
prompt(`EFEKT: ${fxPrompt("<subject>", "<palette>")}`);
prompt(`ZÓNA: ${zonePrompt("<subject>")}`);

// ------------------------------------------------------------------
// 2. Hrdina
// ------------------------------------------------------------------
push("## 2. Hrdina");
push("");
push("### 2.1 Třídy a základní statistiky (stav ve hře)");
push("");
push("Hra má **11 tříd**: 6 základních, 3 odemčené Zatměním (Paladin");
push("ozvěn, Černokněžník, Bard comba) a 2 Rozbřeskem (Strážce úsvitu,");
push("Prorok rozbřesku). Třídu určuje kombinace **typu zbraně + rodiny");
push("gemu** (2.3), takže změna zbraně nebo gemu mění třídu i schopnosti.");
push("Zásah = poškození jednoho útoku, interval = sekundy mezi útoky");
push("(pásmo 2,5–4,0 s, pomalé těžké útoky), DPS = zásah / interval.");
push("Hodnoty jdou přepsat v editoru (kategorie Třídy).");
push("");
table(["Třída", "Role", "Zásah", "Interval (s)", "DPS", "Životy", "Krit", "Kanonická kombinace"],
  CLASS_DEFS.map((c) => {
    const combo = STARTER_COMBOS[c.id];
    return [c.cs, c.role, c.dmg, num(c.interval), num(c.dmg / c.interval),
      c.hp, pct(c.crit),
      `${WEAPON_TYPE_NAMES.cs[combo.weaponBase]} + ${GEM_DEFS[combo.gemIdx].cs}`];
  }));
for (const c of CLASS_DEFS) {
  push(`- **${c.cs}** (${c.role}): ${c.descCs}`);
}
push("");
push("Prompt pro generátor – postava každé třídy:");
push("");
const CLASS_SUBJECTS = {
  knight: "knight hero with sword and shield, steel plate armor, teal cloak",
  hunter: "hunter hero with long bow, leather armor, green hood",
  mage: "mage hero with crystal staff, violet robe, pointed hat",
  cleric: "cleric hero with golden hammer and holy book, white-gold robe",
  rogue: "rogue hero with two daggers, dark hood, shadow cloak",
  necromancer: "necromancer hero with bone staff, dark robe, skull shoulder pad",
  paladin: "echo paladin hero with radiant sword and tower shield, gold-white armor",
  warlock: "warlock hero with ember staff, black-red robe, horned circlet",
  bard: "combo bard hero with lute and bow, colorful teal-gold outfit",
  dawnwarden: "dawn warden hero with sun hammer and shield, dawn-gold armor",
  sunseer: "daybreak prophet hero with sun staff, orange-white robe, sun circlet",
};
for (const c of CLASS_DEFS) {
  push(`- ${c.cs}:`);
  prompt(actorPrompt(CLASS_SUBJECTS[c.id]));
}
push("Vzhled hrdiny (generátor postavy) mění tělo, vlasy, obličej,");
push("barvu kůže, vlasů a akcentu; vzhled nemá herní vliv a nesmí");
push("zakrývat nasazenou výbavu – výbava se kreslí vrstvami na těle a");
push("stejný asset předmětu je v inventáři, na zemi i na postavě.");
push("");
push("### 2.2 Typy zbraní a typy útoků (stav ve hře + návrh orb)");
push("");
push("Ve hře je **6 typů zbraní**. Každý má unikátní typ útoku, vizuál,");
push("faktor intervalu (rychlejší zbraň = slabší zásah, DPS zůstává");
push("srovnatelné) a vlastní bonus. Interval třídy × faktor zbraně se");
push("drží v pásmu 2,5–4,0 s.");
push("");
table(["Zbraň", "Typ útoku", "Faktor intervalu", "Proti elitám/bossům", "Krit bonus", "Druhý zásah", "Combo nabíjení"],
  WEAPON_ATTACKS.map((w, i) => [w.cs, w.kindCs, num(WEAPON_INTERVAL_FACTOR[i]),
    `×${num(w.eliteMult)}`, w.critBonus ? `+${num(w.critBonus * 100)} p. b.` : "—",
    w.secondHit ? pct(w.secondHit) : "—",
    w.comboCharge ? `+${pct(w.comboCharge)}` : "—"]));
for (const w of WEAPON_ATTACKS) push(`- **${w.cs} – ${w.kindCs}**: ${w.descCs}`);
push("");
push("**Návrh – orb (zatím ve hře není):** levitující koule nad dlaní,");
push("typ útoku „orbitální střela“: orb obkrouží hrdinu a vystřelí");
push("paprsek; faktor intervalu 0,96, krit bonus +3 p. b., proti");
push("elitám/bossům ×1,0, combo nabíjení +15 %. Kritický zásah:");
push("rozštěpení orbu na tři střely. Orb by byl 7. řádek tabulky");
push("kombinací zbraň+gem a potřebuje vlastní asset, FX, zvuk a");
push("legendární zbraň; do té doby se v UI nenabízí.");
push("");
push("Prompt pro generátor – zbraň každého typu (ikona i na postavě):");
push("");
const WEAPON_SUBJECTS = {
  sword: "steel longsword with teal gem in the pommel",
  axe: "heavy battle axe with ember-orange edge runes",
  staff: "wooden staff with floating violet crystal",
  bow: "curved longbow with glowing teal string",
  dagger: "pair of curved shadow daggers with violet gems",
  hammer: "massive war hammer with golden sun emblem",
  orb: "levitating arcane orb with orbiting teal shards (proposal)",
};
for (const w of WEAPON_ATTACKS) {
  push(`- ${w.cs}:`);
  prompt(itemPrompt(WEAPON_SUBJECTS[w.id]));
}
push("- Orb (návrh):");
prompt(itemPrompt(WEAPON_SUBJECTS.orb));
push("### 2.3 Fáze útoku");
push("");
push("Každý útok (hrdina, ozvěna, mazlíček, nepřítel, schopnost) má");
push("čtyři fáze a poškození, číslo, částice i zvuk přicházejí přesně");
push("při dopadu – nikdy dřív:");
push("");
table(["Fáze", "Co se děje", "Vizuál", "Zvuk"],
  [
    ["1. Nápřah (windup)", "Postava se napřahuje; u těžkých útoků telegraf a varování", "Póza nápřahu, záře zbraně, u bosse titulek/telegraf", "Napnutí, nádech, varovný tón"],
    ["2. Let / švih (travel)", "Projektil letí nebo čepel opisuje oblouk; doba podle vzdálenosti", "Projektil/oblouk v barvě zbraně a elementu, stopa částic", "Svištění / let projektilu"],
    ["3. Dopad (impact)", "Poškození, krit, efekty, číslo poškození – vše v jeden okamžik", "Záblesk, částice, otřes u kladiva, paprsek lootu podle vzácnosti", "Dopad podle typu zbraně a kritu, stereo podle pozice"],
    ["4. Doznění (recovery)", "Postava se vrací do postoje, efekt doznívá, cooldown běží dál", "Doznívající částice, echo stopa u ozvěn", "Echo delay u comba a ultimátky"],
  ]);
push("Unikátní vizuál podle zbraně: meč = oblouk čepele a křížový řez");
push("při kritu; sekera = štípací sek a rozštípnutí; hůl = arkánní");
push("projektil z krystalu a exploze; luk = průrazný šíp a zásah");
push("slabiny; dýka = dvojité bodnutí a zákeřný řez; kladivo = plošný");
push("otřes a zemětřesení. Orb (návrh) = orbitální střela a rozštěpení.");
push("Nový typ zbraně musí definovat všechny čtyři fáze, krit vizuál,");
push("zvuk dopadu a FX záznam v editoru (kategorie FX).");
push("");
push("### 2.4 Gemy a kombinace zbraň + gem");
push("");
push("**8 rodin gemů**; gem v soketu zbraně spolu s typem zbraně určuje");
push("třídu a přidává vlastní bonus. Sokety: základní gem + další podle");
push("vzácnosti a evoluce zbraně; každý soket navíc zesiluje bonus gemu");
push("o polovinu.");
push("");
table(["Gem", "Bonus", "Barva", "Popis"],
  GEM_DEFS.map((g) => [g.cs, g.stat, g.color, g.descCs]));
push("Tabulka kombinací (řádek = zbraň, sloupec = gem v pořadí výše):");
push("");
table(["Zbraň", ...GEM_DEFS.map((g) => g.cs.split(" ")[0])],
  CLASS_COMBOS.map((row, i) => [WEAPON_TYPE_NAMES.cs[i],
    ...row.map((id) => CLASS_DEFS.find((c) => c.id === id)?.cs ?? id)]));
push("Kombinace mířící na zamčenou třídu (Zatmění/Rozbřesk) spadne na");
push("základní třídu podle samotné zbraně, dokud se vrstva neodemkne.");
push("Gemy se spojují (3 stejné → vyšší úroveň) a mají vlastní");
push("progresi; prompt pro generátor:");
push("");
for (const g of GEM_DEFS) {
  push(`- ${g.cs}:`);
  prompt(itemPrompt(`faceted ${g.en.toLowerCase()} gemstone, ${g.color} with ${g.light} highlight`));
}
push("### 2.5 Vzácnosti zbraní a předmětů");
push("");
table(["Vzácnost", "Násobič síly", "Affixů", "Barva drahokamu/teček", "Záře"],
  RARITIES.map((r, i) => [r.cs, `×${num(r.mult)}`, r.affixes, r.color,
    r.id === "legendary" ? "zlatá" : r.id === "echo" ? "tyrkysová" : "žádná"]));
push("Označení: neutrální rámeček dlaždice + rohový drahokam a tečky");
push("1–5 v barvě vzácnosti (běžné 1 … ozvěnové 5); název vzácnosti");
push("s tečkami je v detailu předmětu. Paprsek lootu v aréně podle");
push("vzácnosti, běžný loot bez paprsku. Síla předmětu roste se zónou");
push("(×2,42 za zónu) a úrovní předmětu; vzácnost násobí základ.");
push("Sokety zbraně podle vzácnosti/evoluce: " +
  RARITIES.map((r) => `${r.cs} ${weaponSockets(r.id, 0)}–${weaponSockets(r.id, 3)}`).join(", ") + ".");
push("");
push("Evoluce zbraně podle její úrovně:");
push("");
table(["Stupeň", "Od úrovně zbraně", "Podoba"],
  WEAPON_EVOLUTIONS.map((e) => [e.stage, e.level, e.cs]));
push("### 2.6 Sloty výbavy a affixy");
push("");
push(`**${SLOTS.length} slotů**: ${SLOTS.map((s) => SLOT_LABELS[s].cs).join(", ")}.`);
push("Každý slot má vlastní základy předmětů a váhy affixů; affix míří");
push("vždy na jednu z 20 statistik hrdiny (2.7). Skutečná hodnota");
push("affixu na lootu = základ × náhoda × (1 + zóna × 6 %).");
push("");
table(["Affix", "Statistika", "Základ", "Časté sloty (váha ×3)"],
  AFFIX_DEFS.map((a) => [a.cs, a.stat, num(a.base),
    a.slots.map((s) => SLOT_LABELS[s].cs).join(", ")]));
push("Prompt pro generátor – základ předmětu každého slotu:");
push("");
const SLOT_SUBJECTS = {
  weapon: "hero weapon (sword/axe/staff/bow/dagger/hammer) with socketed gem",
  gem: "faceted socket gem",
  offhand: "shield, spell book, orb or buckler offhand item",
  helm: "helmet, hood, crown or circlet",
  armor: "chest armor, robe, carapace or vest",
  cloak: "cloak, hooded cloak or shadow wings",
  gloves: "gloves, claws or bracers",
  boots: "boots, sandals or greaves",
  ring: "ring or signet ring with gem",
  amulet: "amulet, pendant or talisman",
};
for (const s of SLOTS) {
  push(`- ${SLOT_LABELS[s].cs}:`);
  prompt(itemPrompt(SLOT_SUBJECTS[s]));
}
push("### 2.7 Dvacet statistik hrdiny");
push("");
push("Statistiky jsou vidět na panelu Hrdina (4 sloupce podle skupin),");
push("mini v batohu a v detailu předmětu jako ovlivněné dlaždice.");
push("Klik na statistiku ukáže všechny zdroje (předměty, buffy,");
push("schopnosti, talenty, souhvězdí…) s hodnotami; součet/součin sedí");
push("s enginem. Koeficient a strop jdou přepsat v editoru");
push("(kategorie Statistiky hrdiny).");
push("");
for (const g of HERO_STAT_GROUPS) {
  push(`#### ${g.cs}`);
  push("");
  table(["Statistika", "Krátký účel", "Koeficient", "Strop"],
    HERO_STAT_DEFS.filter((s) => s.group === g.id).map((s) =>
      [s.cs, s.shortCs, num(s.coef), s.cap ? num(s.cap) : "—"]));
}
push("### 2.8 Prvky propojené s postavou");
push("");
push("- **Výbava a batoh**: 10 slotů, batoh 64 slotů v základu");
push("  *(editor: Balance/bagCapacity)* + bonusové sloty z upgradů;");
push("  plný batoh rozebere běžný loot na prach a úlomky, legendární/");
push("  ozvěnové/setové kusy nikdy nemizí. Drag & drop: nasazení,");
push("  kovárna, spojení gemů, rozebrání, prodej; klepnutí je alternativa.");
push("- **Kovárna**: vylepšení +0 až +10, šance " +
  [0, 3, 5, 8, 9].map((n) => `+${n}→+${n + 1} ${pct(forgeChance(n))}`).join(", ") +
  "; od +5 neúspěch bez ochrany krystaly snižuje úroveň o 1,");
push("  předmět nikdy nezmizí. Překování affixů za krystaly.");
push("- **Crafting**: recepty z materiálů pásma zóny (4 pásma po");
push("  3 zónách) a zlata; kvalita ingrediencí řídí šance vzácnosti.");
push("- **Sety**: 6 setů po 4 kusech, bonus za 2 a 4 kusy; **legendární");
push("  zbraně**: 6 zbraní s misí a unikátním efektem.");
push("- **Talenty** (6, body z úrovní), **trvalá vylepšení** (bod za");
push("  každý level-up, přežijí všechny prestige vrstvy), **vylepšení");
push("  za zlato** (poškození/životy/klik, cena škáluje s nejvyšší zónou).");
push("- **Souhvězdí** (60 uzlů za střepy času), **strom úsvitu**");
push("  (3 větve × 4 uzly za úsvitné krystaly), **strom klikání**");
push("  (7 větví, 28 uzlů, 88 úrovní za jiskry ozvěn).");
push("- **Ozvěny**: až 4 aktivní kopie minulých běhů, vlastní útočný");
push("  timer podle třídy, síla z prestige běhu; **mazlíčci**: 12 z vajec,");
push("  vlastní útok, FX a pasivní bonus, vylepšení prachem.");
push("- **Combo**: klepání sbírá Combo Points, Lv10 = 10 000 bodů,");
push("  násobič klepnutí ×1 až ×10; po 4 s bez klepnutí decay");
push("  5 bodů/s *(editor)*, jen aktivní čas.");
push("- **Měny**: zlato, prach, krystaly, střepy času, střepy ozvěn,");
push("  sluneční jádra, úsvitné krystaly, jiskry ozvěn, esence");
push("  schopností + materiály pásem. Detail Cennosti ukazuje, kde");
push("  každou získat a utratit, podle skutečných zdrojů enginu.");
push("");
push("### 2.9 Unlockables a hodnoty pro odemykání");
push("");
push("Prvky se odemykají postupně; zamčený prvek je ikona se zámkem a");
push("podmínkou v detailu, odemčení oznámí popup právě jednou. Práh");
push("jde přepsat v editoru (kategorie Odemykání). Metriky: úroveň");
push("běhu (resetuje se s prestige), úroveň celkem, nejvyšší zóna,");
push("prestige, zabití, zatmění, album, editor.");
push("");
const METRIC_CS = {
  runLevel: "úroveň běhu", level: "úroveň", highestZone: "nejvyšší zóna",
  prestiges: "prestige", kills: "zabití", eclipses: "zatmění",
  album: "album", editor: "editor",
};
table(["Prvek", "Podmínka", "Vliv na postavu / hru"],
  UNLOCK_DEFS.map((u) => [u.nameCs, `${METRIC_CS[u.metric]} ≥ ${u.threshold}`,
    u.descCs.replace(/\|/g, "/")]));
push("Další prahy: prestige od zóny běhu 5 *(editor: Balance/");
push("prestigeZone)*, Zatmění po 10 prestige od posledního Zatmění");
push("*(editor: Balance/eclipsePrestiges)*, Rozbřesk za 5 slunečních");
push("jader *(editor: Balance/daybreakCoreReq)*, třídy Zatmění po");
push("prvním Zatmění a třídy Rozbřesku po prvním Rozbřesku, komponenty");
push("dílny podle nejvyšší zóny a prestige (kapitola 3), zóny poražením");
push("bosse předchozí zóny (kapitola 5).");
push("");

// ------------------------------------------------------------------
// 3. Schopnosti
// ------------------------------------------------------------------
push("## 3. Schopnosti");
push("");
push("### 3.1 Druhy, třídy a sloty");
push("");
push("- **Třídní schopnosti**: 11 tříd × 4 = 44; odemykají se v běhu na");
push("  úrovních 1 / 3 / 5 / 8, po prestige rychleji. Slot 4 je");
push("  nejsilnější s nejdelším cooldownem.");
push("- **Ultimátky**: 11, jedna na třídu; cooldown řídí Balance/");
push("  ultCooldown (výchozích 50 s), ne hodnota prvku.");
push("- **Vlastní schopnosti z dílny**: 25 základních typů (jader) a");
push(`  procedurální tvorba z komponent – ${combinationCount().toLocaleString("cs-CZ")} kombinací.`);
push("- **Druhy podle cíle**: jednotlivý cíl, plocha (AoE, přebytek");
push("  přejde na dalšího nepřítele), více zásahů (hits), řetězení,");
push("  na hrdinu (buff/štít/léčení), na ozvěny, na combo/cooldowny.");
push("- **Elementy** (dílna): fyzický, oheň, led, jed, stín, světlo,");
push("  arkána, ozvěna, krev, příroda, zlato – element mění paletu,");
push("  násobič, cooldown a sílu efektu, ne základní logiku jádra.");
push("");
push("Popis schopnosti v UI má pevný formát všude stejně: ikona + název,");
push("meta jen cooldown, jedna věta, čip efektu a přesně 4 dlaždice");
push("(Poškození min–max, Cooldown, Kritická šance jen výsledné %,");
push("Efekt/Cíl). Další úroveň, cena a štítky „Proti komu vhodné“ jen");
push("v detailu; rozpad čísel pod (i).");
push("");
push("### 3.2 Jak schopnost přesně funguje");
push("");
push("- Poškození = **násobič × zásah hrdiny**; Inteligence ho dál");
push("  zvyšuje (+0,15 %/bod). Min = bez kritu, max = s kritem");
push("  (základní kritický násobič ×2,2). Více zásahů: celkový násobič");
push("  se dělí mezi zásahy, každý může kritovat zvlášť.");
push("- Úroveň vylepšení škáluje násobič i sílu efektu o **+15 % za");
push("  úroveň**; trvání, počet zásahů a krit bonus se nemění. Cena");
push("  vylepšení roste ×2,02 za úroveň a s nejvyšší zónou.");
push("- Cooldown běží jen v aktivním čase a zkracuje ho redukce");
push("  cooldownů ze statistik a synergie stromu klikání.");
push("- Magické střely a projektily mají fáze útoku (2.3): dopad až");
push("  po letu; bomby/AoE výbuchy přenášejí přebytečné poškození na");
push("  dalšího nepřítele; magie s DoT tiká po sekundách aktivního času.");
push("- Vliv na sílu hrdiny: schopnosti vycházejí ze zásahu hrdiny,");
push("  takže zbraň, Síla, affixy a vylepšení posilují i schopnosti;");
push("  buffy (buffDmg/buffClick/echoBuff) násobí poškození po dobu");
push("  trvání a sčítají se podle pravidel buffů v detailu statistiky.");
push("");
push("### 3.3 Buffy, debuffy a vedlejší efekty (16)");
push("");
const EFFECT_MEANING = {
  none: "jen poškození, celá síla v zásahu",
  dot: "amount = podíl zásahu hrdiny za sekundu po dobu trvání",
  slow: "amount = podíl zpomalení intervalu útoku nepřítele",
  stun: "nepřítel po dobu trvání neútočí (trvání = délka omráčení)",
  vuln: "amount = podíl zranitelnosti, nepřítel bere o tolik víc poškození",
  weaken: "amount = podíl oslabení poškození nepřítele",
  shield: "amount = podíl max. životů jako štít po dobu trvání",
  heal: "amount = podíl max. životů okamžitého léčení",
  buffDmg: "amount = podíl posílení poškození hrdiny po dobu trvání",
  buffClick: "amount = podíl posílení klepnutí a nabíjení comba",
  echoBuff: "amount = podíl posílení poškození ozvěn po dobu trvání",
  lifesteal: "amount = podíl způsobeného poškození vrácený jako životy",
  execute: "amount = bonusový podíl poškození, amount2 = práh životů nepřítele",
  comboCharge: "amount = okamžité Combo Points",
  cdRefund: "amount = podíl zkrácení zbývajících cooldownů schopností",
  sacrifice: "amount = bonus poškození, amount2 = cena v podílu aktuálních životů",
};
table(["Efekt", "Význam parametrů", "Druh"],
  Object.entries(ABILITY_EFFECT_LABELS).map(([id, l]) => [l.cs,
    EFFECT_MEANING[id],
    ["shield", "heal", "buffDmg", "buffClick", "echoBuff", "lifesteal", "comboCharge", "cdRefund"].includes(id)
      ? "buff (hrdina/družina)" : id === "none" ? "—" : "debuff / útok"]));
push("### 3.4 Všechny základní schopnosti a ultimátky");
push("");
push("Násobič a cooldown jdou přepsat v editoru (kategorie Schopnosti),");
push("parametry efektu v detailu prvku. Prompt pro generátor je u každé");
push("schopnosti: ikona v kruhu s dvojitým prstencem + FX efekt.");
push("");
const AB_SUBJECTS = {
  knight: ["shield slam shockwave", "taunting war banner", "golden resolve aura", "echo rampart fortress shield"],
  hunter: ["piercing glowing arrow", "volley of arrows", "thorn snare trap", "arrow rain from the sky"],
  mage: ["fireball with ember trail", "ice shard crystal", "arcane wave ring", "falling meteor"],
  cleric: ["holy light strike", "blessing light rays", "renewal healing leaves", "light rebirth phoenix glow"],
  rogue: ["sneak dagger cut", "poison vial splash", "shadow step afterimage", "thousand dagger cuts"],
  necromancer: ["rot curse skull", "life drain soul stream", "bone spear", "army of skeleton echoes"],
  paladin: ["judgement holy hammer", "guard aura shield dome", "holy hammer impact", "dawnbreak sun rays"],
  warlock: ["hell bolt fire", "blood sacrifice ritual", "chaos arcane explosion", "world end hellgate"],
  bard: ["musical chord notes", "song of courage notes", "dissonance sound wave", "echo symphony orchestra glow"],
  dawnwarden: ["shield ray of dawn", "morning watch lantern", "hope light beacon", "daybreak over battlefield"],
  sunseer: ["omen sun sign", "solar prophecy orb", "dawn mirror reflection", "first light prophecy rays"],
};
for (const c of CLASS_DEFS) {
  push(`#### ${c.cs}`);
  push("");
  const rows = ABILITY_DEFS[c.id].map((d, i) => [
    ABILITY_NAMES[c.id][i][0], `×${num(d.mult)}`, `${num(d.cooldown)} s`,
    abilityEffectText(d.params, 0, "cs") || ABILITY_EFFECT_LABELS[d.params.effect].cs,
    d.params.hits > 1 ? `${d.params.hits} zásahů` : d.params.critBonus ? `+${num(d.params.critBonus * 100)} p. b. kritu` : "—",
  ]);
  const ult = ULTIMATE_DEFS[c.id];
  rows.push([`Ultimátka: ${ult.nameCs}`, `×${num(ult.def.mult)}`, "50 s (Balance)",
    abilityEffectText(ult.def.params, 0, "cs") || ABILITY_EFFECT_LABELS[ult.def.params.effect].cs,
    ult.def.params.critBonus ? `+${num(ult.def.params.critBonus * 100)} p. b. kritu` : "—"]);
  table(["Schopnost", "Násobič", "Cooldown", "Efekt", "Extra"], rows);
  ABILITY_DEFS[c.id].forEach((d, i) => {
    push(`- ${ABILITY_NAMES[c.id][i][0]}:`);
    prompt(fxPrompt(AB_SUBJECTS[c.id][i], "class accent colors"));
  });
  push(`- Ultimátka ${ult.nameCs}:`);
  prompt(fxPrompt(`${AB_SUBJECTS[c.id][3]} ultimate version, larger and brighter`, "gold and echo teal"));
}
push("### 3.5 Dílna schopností – přesný postup tvorby");
push("");
push("1. **Jádro** (25 typů v 6 rodinách: poškození, DoT, kontrola,");
push("   debuff, podpora, speciální) určuje základní násobič, cooldown,");
push("   efekt, cíl, tvar FX a paletu. Jádra se odemykají nejvyšší");
push("   zónou a prestige a platí se esencí schopností.");
push("2. **Element** mění paletu a faktory násobiče/cooldownu/efektu.");
push("3. **Tvar/cíl** mění počet zásahů a rozložení poškození.");
push("4. **Spouštěč** mění podmínky seslání a faktory.");
push("5. **Vedlejší efekt (rider)** přidá jeden z efektů 3.3.");
push("6. **Riziko/cena** vymění nevýhodu za sílu (např. oběť životů).");
push("7. **Posílení 0–3** stupňuje sílu za esenci.");
push("8. Výsledek se ořízne stropy: DPS strop vlastní schopnosti");
push("   7,5 % zásahu/s, násobič max ×3,4, cooldown 10–110 s; validátor");
push("   v editoru (kategorie Pravidla schopností) hlídá rozpočty slotů.");
push("9. Stejná kombinace = stejná schopnost (stabilní id z receptu),");
push("   vlastní jméno, ikona, VFX a statistiky se generují z receptu;");
push("   náhled v dílně ukazuje stejný formát popisu jako hra.");
push("");
push("Rodiny jader: " + CORE_FAMILIES.map((f) => f.cs).join(", ") + ".");
push("");
table(["Jádro", "Rodina", "Násobič", "Cooldown", "Efekt", "Odemčení", "Esence", "Popis"],
  ABILITY_CORES.map((c) => [c.nameCs,
    CORE_FAMILIES.find((f) => f.id === c.family)?.cs ?? c.family,
    `×${num(c.mult)}`, `${num(c.cooldown)} s`,
    ABILITY_EFFECT_LABELS[c.params.effect].cs,
    `zóna ${c.unlockZone}${c.unlockPrestiges ? ` + ${c.unlockPrestiges}× prestige` : ""}`,
    c.essenceCost, c.descCs.replace(/\|/g, "/")]));
push("Prompt pro generátor – FX každého jádra dílny:");
push("");
for (const c of ABILITY_CORES) {
  push(`- ${c.nameCs} (tvar ${c.fxShape}, pohyb ${c.fxMotion}):`);
  prompt(fxPrompt(`${c.nameEn.toLowerCase()} spell effect, ${c.fxShape} shape, ${c.fxMotion} motion`,
    c.palette.join(", ")));
}
const modTable = (title, mods) => {
  push(`#### Komponenta: ${title}`);
  push("");
  table(["Komponenta", "Popis", "×násobič", "×cooldown", "×efekt", "Odemčení", "Esence"],
    mods.map((m) => [m.nameCs, m.descCs.replace(/\|/g, "/"),
      num(m.multFactor), num(m.cdFactor), num(m.effectFactor),
      `zóna ${m.unlockZone}${m.unlockPrestiges ? ` + ${m.unlockPrestiges}× prestige` : ""}`,
      m.essenceCost]));
};
modTable("Element", ELEMENT_MODS);
modTable("Tvar / cíl", SHAPE_MODS);
modTable("Spouštěč", TRIGGER_MODS);
modTable("Vedlejší efekt", RIDER_MODS);
modTable("Riziko / cena", RISK_MODS);
push("Nová komponenta dílny musí mít faktory v pásmu 0,7–1,4, cenu");
push("v esenci podle síly, odemčení zónou/prestige a popis jednou");
push("větou; nesmí obejít stropy DPS/násobiče/cooldownu.");
push("");

// ------------------------------------------------------------------
// 4. Nepřátelé
// ------------------------------------------------------------------
push("## 4. Nepřátelé");
push("");
push("### 4.1 Archetypy, rasy a role (stav ve hře)");
push("");
push("Bojuje se vždy proti **jednomu nepříteli**; družina hrdiny a ozvěn");
push("útočí na něj, on útočí na hrdinu. **8 archetypů** (ras/druhů) má");
push("vlastní interval útoku, profil životů/poškození a roli; jméno");
push("v zóně vzniká z přídavného jména zóny + archetypu. Životy a");
push("poškození škálují zónou (kapitola 5) a jdou přepsat v editoru");
push("(kategorie Nepřátelé, Bossové).");
push("");
const ENEMY_CS = { slime: "Slizoun", beast: "Šelma", skeleton: "Kostlivec",
  imp: "Skřet", golem: "Golem", spider: "Pavouk", ghost: "Duch", mushroom: "Houbák" };
const ENEMY_INTERVALS = { slime: 3.8, beast: 3.1, skeleton: 3.5, imp: 2.8,
  golem: 4.0, spider: 3.0, ghost: 3.6, mushroom: 3.9 };
table(["Archetyp", "Role", "Interval (s)", "Profil / chování"],
  ENEMY_ARCHETYPES.map((a) => [ENEMY_CS[a], ENEMY_ROLES[a].roleCs,
    num(ENEMY_INTERVALS[a]), ENEMY_ROLES[a].profileCs]));
push("Prompt pro generátor – nepřítel každého archetypu:");
push("");
const ENEMY_SUBJECTS = {
  slime: "round slime monster with crown-like droplet",
  beast: "wild wolf-like beast monster",
  skeleton: "skeleton warrior with rusty sword",
  imp: "small horned imp with fire claws",
  golem: "stone golem with glowing crystal core",
  spider: "giant spider with venom fangs",
  ghost: "floating ghost with torn cloak",
  mushroom: "mushroom monster with spore cap",
};
for (const a of ENEMY_ARCHETYPES) {
  push(`- ${ENEMY_CS[a]}:`);
  prompt(actorPrompt(ENEMY_SUBJECTS[a]).replace("facing right", "facing left"));
}
push("### 4.2 Role tank / healer / damage dealer / support / buffer");
push("");
push("**Stav ve hře:** role nepřátel jsou profily archetypů výše");
push("(golem = tank, skřet = damage dealer/striker, houbák = podpora");
push("profilem). Nepřítel nebojuje jako družina, neléčí spojence a");
push("nebuffuje je – v aréně je vždy jeden cíl.");
push("");
push("**Návrh rolí pro budoucí skupinové souboje** (každá s vlastní");
push("inteligencí a chováním; implementace až se skupinovým bojem):");
push("");
table(["Role", "Inteligence a chování (návrh)", "Číselné pásmo (návrh)"],
  [
    ["Tank", "Drží hrozbu: přesměruje útoky družiny na sebe, taunt při poklesu HP spojence, štít při 50 % HP", "Životy ×2,2 archetypu, poškození ×0,7, interval +10 %"],
    ["Healer", "Léčí nejzraněnějšího spojence, kouzlí jen když má koho léčit, přerušitelný stunem", "Životy ×0,8, léčení 4 % max HP spojence / 6 s, poškození ×0,5"],
    ["Damage dealer", "Cílí na hrdinu, po 30 s enrage +20 % poškození, slabý proti execute", "Poškození ×1,3, životy ×0,85, interval −10 %"],
    ["Support", "Střídá debuff na hrdinu (slow/weaken) a štít na spojence podle cooldownů", "Životy ×1,0, poškození ×0,8, efekt 15–25 % / 5–8 s"],
    ["Buffer", "Na začátku a každých 20 s buffuje spojence (+poškození/rychlost), sám slabý", "Životy ×0,9, buff +15 % / 10 s, poškození ×0,6"],
    ["Summoner", "Vyvolává slabé posily do stropu 3, po smrti posily zmizí", "Životy ×0,9, posila 25 % životů archetypu / 12 s"],
  ]);
push("Pravidla návrhu: role se pozná podle siluety a ikony nad");
push("nameplate, nikdy jen barvou; healer/buffer se nesmí objevit");
push("sám bez spojenců; odměna roste s počtem rolí ve skupině.");
push("");
push("### 4.3 Prefixy – speciální nepřátelé (stav ve hře)");
push("");
push("Prefix nahrazuje běžný spawn s šancí podle zóny (0 % v zóně 1 až");
push("8 % v zóně 12), nikdy na místě elity/bosse a nikdy jako první");
push("nepřítel zóny. Typ se losuje z povolených typů zóny (kapitola 5);");
push("výsledek je deterministický pro slot cyklu a prestige vrstvu.");
push("");
table(["Prefix", "Životy", "Poškození", "Interval", "Zlato", "XP", "Loot bonus", "Popis"],
  Object.values(SPECIAL_ENEMIES).map((s) => [s.prefixCs, `×${num(s.hpMult)}`,
    `×${num(s.dmgMult)}`, `×${num(s.intervalMult)}`, `×${num(s.goldMult)}`,
    `×${num(s.xpMult)}`, `+${num(s.lootBonus * 100)} p. b.`, s.descCs.replace(/\|/g, "/")]));
push("Elita: ×3 životů a ×1,6 poškození *(editor: Balance)*, 6. spawn");
push("cyklu zóny. Boss: ×6,2 životů a ×1,9 poškození, po 10 zabitích.");
push("");
push("### 4.4 Affixy nepřátel");
push("");
push("**Stav ve hře:** affixy mají Věž ozvěn (týdenní dvojice, kapitola");
push("5), mutace zón a prefixy výše. Obecný affix na běžném nepříteli");
push("zatím není.");
push("");
push("**Návrh affixů** (mohou se objevit náhodně, jen v určitém čase,");
push("eventu nebo zóně; vždy max 1 affix na běžném nepříteli, 2 na");
push("elitě, boss jen z affixů věže/mutací):");
push("");
table(["Affix (návrh)", "Podmínka výskytu", "Efekt", "Odměna navíc"],
  [
    ["Ohnivý", "zóny 5, 10; event Trh ohně", "DoT na hrdinu 2 % max HP / s po zásahu", "+25 % zlata"],
    ["Ledový", "zóna 4; zimní sezóna", "Zpomalí interval hrdiny o 15 %", "+25 % XP"],
    ["Jedovatý", "zóny 2, 6", "Jed stackuje −1 % poškození hrdiny (max 5)", "+20 p. b. loot"],
    ["Štítovaný", "mutace Štít / věž", "+40 % životů (jako mutace)", "+30 % zlata"],
    ["Zuřivý", "hardcore; event Lov elit", "Pod 30 % HP +40 % poškození", "+1 střep ozvěn"],
    ["Ozvěnový II", "zóny 9–12 po 1. prestige", "Po smrti vyvolá slabou kopii (30 % HP)", "+2 střepy ozvěn"],
    ["Zlatonosný", "event Zlatá horečka", "Utíká: po 20 s zmizí bez odměny", "×8 zlata"],
    ["Noční", "jen 22:00–06:00 místního času", "+20 % životů i poškození", "+50 % XP a loot"],
  ]);
push("Pravidla návrhu: affix je vidět v názvu i ikonou, podmínka");
push("výskytu je napsaná v detailu zóny a wiki, časové affixy nikdy");
push("neblokují postup (jen bonus) a odměna odpovídá riziku.");
push("");
push("### 4.5 Bossové");
push("");
push("12 bossů zón (jeden na zónu, unikátní silueta a jméno), 8 bossů");
push("Věže ozvěn rotujících po patrech, strážce denní výzvy a bossové");
push("výzev ozvěn. Boss nemá enrage ani časový limit – bránou je DPS");
push("a životy družiny. Prompt pro generátor:");
push("");
prompt(actorPrompt("zone boss monster, larger and more detailed than normal enemies, unique silhouette")
  .replace("facing right", "facing left"));

// ------------------------------------------------------------------
// 5. Zóny a lokace
// ------------------------------------------------------------------
push("## 5. Zóny a lokace");
push("");
push("### 5.1 Počet zón a přehled");
push("");
push("**12 zón** v lineární cestě na mapě světa. Cyklus zóny: 10 běžných");
push("nepřátel (elita 6. spawn) a boss po 10 zabitích; poražením bosse");
push("se odemkne další zóna a cyklus běží znovu (farmení). Škálování:");
push("životy ×3,85 za zónu a ×1,12 za zabití uvnitř zóny, poškození");
push("×3,0 za zónu a ×1,10 uvnitř *(editor: Balance)*; zlato ×2,95,");
push("XP ×2,9, síla lootu ×2,42 za zónu. Každá zóna má frakci,");
push("materiál pásma (4 pásma po 3 zónách), unikátní loot a mazlíčka");
push("z vejce.");
push("");
table(["Zóna", "Název", "Téma a složení", "Speciální prefixy", "Šance speciálního", "Materiál"],
  ZONE_DEFS.map((z, i) => {
    const rule = ZONE_SPAWN_RULES[i];
    return [i + 1, z.cs, rule.themeCs.replace(/\|/g, "/"),
      rule.specials.length ? rule.specials.map((s) => SPECIAL_ENEMIES[s].prefixCs).join(", ") : "žádné",
      pct(rule.params.specialChance),
      MATERIALS[Math.floor(i / 3)].nameCs];
  }));
push("Váhy archetypů (pořadí: " +
  ENEMY_ARCHETYPES.map((a) => ENEMY_CS[a]).join(", ") + ") a škálování");
push("zóny jdou přepsat v editoru (kategorie Pravidla spawnování):");
push("");
table(["Zóna", "Váhy archetypů", "HP škálování", "DMG škálování", "Interval škálování"],
  ZONE_SPAWN_RULES.map((r) => [r.zone, r.params.weights.join(" / "),
    `×${num(r.params.hpScale)}`, `×${num(r.params.dmgScale)}`,
    `×${num(r.params.intervalScale)}`]));
push(SPAWN_RULES_TEXT.cycleCs);
push("");
push(SPAWN_RULES_TEXT.specialCs);
push("");
push(SPAWN_RULES_TEXT.scalingCs);
push("");
push("### 5.2 Mutace a affixy zón");
push("");
table(["Mutace", "Efekt", "Kde platí"],
  MUTATIONS.map((m) => [m.cs, m.descCs,
    m.id === "shield" ? "zóna 5 + věž" : m.id === "swift" ? "zóna 10 + věž" : "věž (rotace po patrech)"]));
push("Affixy Věže ozvěn (týdenní dvojice podle kalendáře):");
push("");
table(["Affix věže", "Efekt"],
  TOWER_AFFIXES.map((a) => [a.cs, a.descCs.replace(/\|/g, "/")]));
push("Prefixy/affixy podle zóny jsou v tabulce 5.1 (povolené speciální");
push("typy) a návrh affixů v 4.4; nová zóna definuje povolené prefixy,");
push("mutaci (každá 5. zóna) a škálování v ±10 % základní křivky.");
push("");
push("### 5.3 Lokace na mapě světa a bonusové části");
push("");
push("Mapa světa ukazuje cestu 12 zón (odemčená část tyrkysově, zámky");
push("s podmínkou, „JSI TADY“), tlačítko pokračování do další zóny a");
push("lokace; pod mapou je detail vybrané zóny. Pravidla vstupu:");
push("");
table(["Lokace / bonusová část", "Pravidlo vstupu", "Co tam hráč získá"],
  [
    ["Další zóna", "Porazit bosse aktuální zóny (10 zabití + boss)", "Vyšší odměny, loot, materiál, frakce"],
    ["Tržiště (obchod)", "Odemyká se postupem (kapitola 2.9)", "Truhla lootu, prach, krystaly za zlato"],
    ["Věž ozvěn (aréna)", "Odemyká se postupem; patra bez stropu, týdenní affixy", "Střepy ozvěn, prach, krystaly, ozvěnové předměty"],
    ["Výzvy ozvěn", "Ozvěny v družině; časový limit výzvy *(editor)*", "Střepy ozvěn, tituly"],
    ["Denní výzva", "Jeden bodovaný pokus denně, další pokusy tréninkové", "Zlato, prach, krystaly, střepy ozvěn"],
    ["Expedice ozvěn", "Volné ozvěny; čas běží jen aktivním hraním (5 min–12 h)", "Odměny podle síly a složení rolí družiny"],
    ["Události", "Týdenní rotace + sezónní událost, týdenní cíl", "Bonusy měn, odměna za cíl"],
    ["Síně frakcí", "Reputace zabitími v zóně frakce", "Bonus v zóně, frakční obchod, speciální loot"],
    ["Kovárna / Dílna / Crafting", "Odemyká se postupem; suroviny podle pásma zóny", "Vylepšení +1 až +10, vlastní schopnosti, recepty"],
    ["Souhvězdí", "Střepy času z prestige", "Trvalé bonusy 60 uzlů"],
    ["Cennosti", "Vždy (klik na měnu v HUD)", "Přehled kde získat / kde utratit"],
  ]);
push("Bonusová část nikdy nesmí být povinná pro hlavní postup a její");
push("čas běží jen při aktivní hře (žádný offline progres).");
push("");
push("### 5.4 Prompt pro generátor – pozadí každé zóny");
push("");
const ZONE_SUBJECTS = [
  "dawn meadows with soft hills and first sunlight",
  "mushroom forest with giant glowing mushrooms",
  "sand ruins with broken pillars and dunes",
  "ice caves with crystal icicles",
  "lava mines with molten rivers and mine carts",
  "shadow swamps with mist and dead trees",
  "sky isles floating above clouds",
  "crystal depths with violet crystal clusters",
  "undead fields with gravestones and pale moon",
  "dragonspine mountain ridge with dragon silhouettes",
  "star void with floating rocks and nebula",
  "heart of echoes, teal crystal heart chamber",
];
ZONE_DEFS.forEach((z, i) => {
  push(`- Zóna ${i + 1} ${z.cs} (barvy obloha ${z.sky}, střed ${z.mid}, země ${z.ground}, akcent ${z.accent}):`);
  prompt(zonePrompt(ZONE_SUBJECTS[i]));
});
push(SPAWN_RULES_TEXT.templateCs);
push("");

// ------------------------------------------------------------------
// 6. Postup hráče
// ------------------------------------------------------------------
push("## 6. Postup hráče od úrovně 1 po maximální úroveň");
push("");
push("### 6.1 Úrovně a zkušenosti");
push("");
push("Maximální úroveň hrdiny je **200**. XP na další úroveň:");
push("`floor(55 × 1,40^(úroveň−1))`, XP z nepřátel roste ×2,9 za zónu,");
push("elita ×4 XP, boss ×10 XP. Každý level-up dá **bod trvalého");
push("vylepšení**, které přežije všechny prestige vrstvy:");
push("");
table(["Trvalé vylepšení", "Efekt za bod", "Strop bodů"],
  PERMANENT_UPGRADE_DEFS.map((u) => [u.cs, u.descCs.replace(/\|/g, "/"), u.cap ?? "—"]));
push("Milníky XP:");
push("");
table(["Úroveň", "XP na další úroveň", "Co se v běhu odemyká"],
  [1, 2, 3, 4, 5, 8, 10, 15, 20, 30, 50, 75, 100, 150, 199].map((lv) => [
    lv, xpForLevel(lv).toLocaleString("cs-CZ"),
    lv === 1 ? "1. schopnost" : lv === 2 ? "strom klikání" :
    lv === 3 ? "2. schopnost" : lv === 4 ? "ultimátka a combo" :
    lv === 5 ? "3. schopnost" : lv === 8 ? "4. schopnost" : "—",
  ]));
push("Combo prahy (Combo Points → level a násobič klepnutí):");
push("");
table(["Combo level", "Body celkem", "Násobič klepnutí"],
  COMBO_THRESHOLDS.map((t, i) => [i + 1, t.toLocaleString("cs-CZ"), `×${i + 1}`]));
push("### 6.2 Doporučená cesta prvním během");
push("");
push("1. **Úrovně 1–4, zóna 1**: naučit se klepání, combo a 1. schopnost;");
push("   vylepšovat hrdinu za zlato, nasazovat loot, plnit tutoriál.");
push("2. **Úrovně 5–8, zóny 2–3**: 3. a 4. schopnost, strom klikání,");
push("   kovárna/crafting, první gem spojení, frakce a mazlíček.");
push("3. **Zóny 4–5**: první ozvěnoví nepřátelé, mutace Štít v zóně 5;");
push("   od zóny běhu 5 jde prestige – první prestige se vyplatí,");
push("   když boss zóny 5 padá pomalu a střepy času koupí souhvězdí.");
push("4. **Po 1. prestige**: ozvěna prvního běhu bojuje po boku,");
push("   schopnosti se v běhu odemykají rychleji, souhvězdí zrychlí");
push("   návrat; cíl zóny 6–8, věž a výzvy ozvěn pro střepy ozvěn.");
push("5. **Po 2. a dalších prestige**: každá prestige přidá ozvěnu");
push("   (max 4 aktivní) a střepy času podle zóny běhu, úrovně a");
push("   bossů běhu; doporučený rytmus je prestige, když další zóna");
push("   trvá výrazně déle než předchozí a zisk střepů roste pomalu.");
push("6. **Po 10 prestige → Zatmění**: reset souhvězdí a střepů času");
push("   za sluneční jádra, odemknou se 3 třídy Zatmění; další");
push("   Zatmění dávají jádra podle střepů a prestige od posledního.");
push("7. **Rozbřesk za 5 slunečních jader**: reset jader, souhvězdí a");
push("   střepů za úsvitné krystaly, strom úsvitu a 2 třídy Rozbřesku.");
push("8. **Endgame**: zóna 12, hluboká věž, výzvy, sety a legendární");
push("   zbraně, hardcore pro ×1,5 odměn; úroveň 200 je dlouhodobý cíl");
push("   napříč běhy, ne jednoho běhu.");
push("");
push("### 6.3 Prestige, Zatmění, Rozbřesk – co se resetuje a co zůstává");
push("");
table(["Vrstva", "Podmínka", "Zisk", "Resetuje", "Zůstává"],
  [
    ["Prestige", "zóna běhu ≥ 5 *(editor)*",
      "střepy času = floor((zóna běhu−3)^1,8 × 3,5 + úroveň × 0,5 + bossové běhu × 0,25), hardcore ×1,5; nová ozvěna",
      "úroveň běhu, zlato běhu, zóna běhu, schopnosti běhu se odemykají znovu",
      "ozvěny, souhvězdí, trvalá vylepšení, strom klikání a jiskry, album, achievementy, UI rozložení, editor data"],
    ["Zatmění", "10 prestige od posledního Zatmění *(editor)*",
      "sluneční jádra = 1 + floor(střepy/350) + floor(prestige od Zatmění/10); 3 nové třídy",
      "souhvězdí, střepy času, combo běhu",
      "ozvěny, trvalá vylepšení, strom klikání, album, UI rozložení"],
    ["Rozbřesk", "5 slunečních jader *(editor)*",
      "úsvitné krystaly, strom úsvitu, 2 nové třídy",
      "sluneční jádra, souhvězdí, střepy času",
      "ozvěny, trvalá vylepšení, strom klikání, album, UI rozložení"],
  ]);
push("Po x-té prestige se postup opakuje rychleji díky ozvěnám,");
push("souhvězdí a trvalým vylepšením; hra je těžká schválně – bez");
push("farmení, vylepšování a schopností bossové nepadnou. Žádný");
push("offline progres: po zavření/skrytí hry se čas zastaví a nic se");
push("nedopočítává.");
push("");
// ------------------------------------------------------------------
// 7. UI/HUD vrstva a editor
// ------------------------------------------------------------------
push("## 7. UI/HUD vrstva a editor prvků");
push("");
push("### 7.1 Editovatelná UI vrstva (2.9.0)");
push("");
push("Celé rozhraní jde upravit přímo ve hře místo oprav v kódu:");
push("Editor mód → **UI vrstva**. Kliknutí vybere prvek (tyrkysový");
push("čárkovaný obrys), tažení ho přesune, úchyt ⤡ / posuvníky /");
push("šipky / klávesy +/− mění velikost, panel UI vrstvy mění popisek");
push("a popis do tooltipu (CS i EN), skrytí, reset prvku i všeho a");
push("export/import rozložení jako JSON. Změny jsou nejdřív **náhled**");
push("nad hrou; uložení do savu vyžaduje **dvě potvrzení** (1/2 souhrn");
push("změn, 2/2 zápis do savu) a zahození náhledu vrátí uložené");
push("rozložení. Limity: posun ±400 px, velikost 50–160 %, popisek");
push("max 60 znaků, popis max 300 znaků; nástroje a tlačítko Editor");
push("nejdou skrýt, aby šla vrstva vždy znovu otevřít.");
push("");
for (const [group, label] of Object.entries(UI_GROUP_LABELS)) {
  const items = UI_ELEMENTS.filter((e) => e.group === group);
  push(`#### ${label.cs} (${items.length})`);
  push("");
  table(["ID prvku", "Výchozí popisek", "Skrýt lze"],
    items.map((e) => [`\`${e.id}\``, e.labelCs, e.canHide === false ? "ne" : "ano"]));
}
push("Nový prvek rozhraní: přidat `data-ui-id`, záznam do registru");
push("`ui-layout-defs.ts`, styl přes `uiStyle`, popisek přes `uiLabel`");
push("a popis přes `uiDesc`; zavírací/info tlačítka panelů patří do");
push("`data-ui-passthrough`, aby šly ovládat i v UI vrstvě.");
push("");
push("### 7.2 Editor prvků");
push("");
push("Editor nabízí jen prvky a pole, která engine nebo UI skutečně");
push("čte; u každého prvku je napsané, co změna udělá. Kategorie jen");
push("s popiskem (měny, gemy, texty) v editoru nejsou – měna se");
push("upravuje jako asset kliknutím v Editor módu a umístěním v UI");
push("vrstvě. Duplikace a mazání prvků katalogu není k dispozici,");
push("protože kopii s novým id engine nikdy nepoužije. Export/import");
push("celého katalogu jako JSON zůstává. Rychlá změna assetu: 12 variant,");
push("jiný typ assetu s hledáním, nahrání vlastního obrázku (data URL");
push("v savu, max 40), okamžitý efekt, návrat na původní.");
push("");
push("## 8. Kontrolní seznam nového prvku");
push("");
push("- [ ] ID, název a popis CS/EN, popis jednou větou, detail pod (i)");
push("- [ ] Čísla v pásmu kategorie, cena/riziko za sílu, odemčení");
push("- [ ] Asset podle jednotného stylu + prompt v tomto dokumentu");
push("- [ ] Editor: jen pole s funkcí + text „co změna udělá“");
push("- [ ] Wiki, seznam ikon/schopností/zvuků, changelog CS/EN");
push("- [ ] Save migrace, starý postup zachovaný, žádný offline progres");
push("- [ ] UI prvek v registru UI vrstvy, ovládání i v UI vrstvě");
push("- [ ] Ověření ve hře: hover/dlouhý stisk, detail, drag & drop,");
push("      telefon landscape, text se vejde celý bez ořezu");
push("");
push(`*Generováno z dat hry ${GAME_VERSION} – \`bun scripts/generate-parameters.mjs\`.*`);
push("");

writeFileSync(join(outDir, "PARAMETRY-HRY.md"), L.join("\n"));
console.log(`PARAMETRY-HRY.md: ${L.length} řádků`);
