// Fáze C: Rozbřesk (0.7.0) – třetí prestige vrstva nad Zatměním,
// strom úsvitu, expedice ozvěn, sety výbavy a legendární zbraně s misí.
// Každý prvek má vlastní pixel asset (sprites.tsx: dawn:/expedition:/
// set:/legendary:), záznam v editoru (data.ts) a odemykání (unlocks.ts).
// Mechaniky a vzorce jsou v logic.ts.

import type { Slot } from "./data";

// ---------- Strom úsvitu ----------
// 3 větve po 4 uzlech, kupují se postupně za úsvitné krystaly.
// value v editoru = cena v krystalech, value2 = velikost bonusu.
export type DawnStat =
  | "dmg" | "hp" | "gold" | "xp" | "luck" | "crit" | "echo"
  | "combo" | "click" | "expedition" | "set" | "ult";

export interface DawnNodeDef {
  id: string;
  branch: "light" | "echoes" | "voyage";
  cs: string;
  en: string;
  descCs: string;
  descEn: string;
  stat: DawnStat;
  amount: number; // podíl (0.15 = +15 %; u crit/luck absolutní body)
  cost: number; // úsvitné krystaly
}

export const DAWN_BRANCHES = [
  { id: "light", cs: "Světlo", en: "Light" },
  { id: "echoes", cs: "Ozvěny", en: "Echoes" },
  { id: "voyage", cs: "Výpravy", en: "Voyages" },
] as const;

export const DAWN_NODES: DawnNodeDef[] = [
  // Světlo – hrdina
  { id: "dawn-light-1", branch: "light", cs: "První paprsek", en: "First Ray", descCs: "+15 % poškození hrdiny.", descEn: "+15% hero damage.", stat: "dmg", amount: 0.15, cost: 1 },
  { id: "dawn-light-2", branch: "light", cs: "Teplo úsvitu", en: "Dawn Warmth", descCs: "+20 % životů hrdiny.", descEn: "+20% hero health.", stat: "hp", amount: 0.20, cost: 2 },
  { id: "dawn-light-3", branch: "light", cs: "Zlatá hodina", en: "Golden Hour", descCs: "+25 % zlata a +15 % zkušeností.", descEn: "+25% gold and +15% experience.", stat: "gold", amount: 0.25, cost: 3 },
  { id: "dawn-light-4", branch: "light", cs: "Slunce v zenitu", en: "Sun at Zenith", descCs: "+35 % poškození ultimátky a +4 % kritické šance.", descEn: "+35% ultimate damage and +4% crit chance.", stat: "ult", amount: 0.35, cost: 5 },
  // Ozvěny – družina
  { id: "dawn-echo-1", branch: "echoes", cs: "Ranní sbor", en: "Morning Choir", descCs: "+20 % síly ozvěn.", descEn: "+20% echo power.", stat: "echo", amount: 0.20, cost: 1 },
  { id: "dawn-echo-2", branch: "echoes", cs: "Kombo rozbřesku", en: "Daybreak Combo", descCs: "Combo bar se při klepání nabíjí o 40 % rychleji.", descEn: "The combo bar charges 40% faster while tapping.", stat: "combo", amount: 0.40, cost: 2 },
  { id: "dawn-echo-3", branch: "echoes", cs: "Hlasy minulých běhů", en: "Voices of Past Runs", descCs: "+30 % síly ozvěn a +25 % síly kliku.", descEn: "+30% echo power and +25% click power.", stat: "echo", amount: 0.30, cost: 4 },
  { id: "dawn-echo-4", branch: "echoes", cs: "První ozvěna bdí", en: "The First Echo Wakes", descCs: "+50 % síly ozvěn.", descEn: "+50% echo power.", stat: "echo", amount: 0.50, cost: 6 },
  // Výpravy – expedice, loot, sety
  { id: "dawn-voyage-1", branch: "voyage", cs: "Mapy úsvitu", en: "Daybreak Maps", descCs: "+30 % odměn z expedic ozvěn.", descEn: "+30% expedition rewards.", stat: "expedition", amount: 0.30, cost: 1 },
  { id: "dawn-voyage-2", branch: "voyage", cs: "Štěstí poutníka", en: "Wanderer's Luck", descCs: "+6 % štěstí na loot.", descEn: "+6% loot luck.", stat: "luck", amount: 0.06, cost: 2 },
  { id: "dawn-voyage-3", branch: "voyage", cs: "Kovář setů", en: "Set Smith", descCs: "Bonusy setů výbavy jsou o 50 % silnější.", descEn: "Item set bonuses are 50% stronger.", stat: "set", amount: 0.50, cost: 4 },
  { id: "dawn-voyage-4", branch: "voyage", cs: "Pokladnice rozbřesku", en: "Daybreak Treasury", descCs: "+60 % odměn z expedic a +20 % zkušeností.", descEn: "+60% expedition rewards and +20% experience.", stat: "expedition", amount: 0.60, cost: 6 },
];

export const DAWN_NODE_BY_ID = new Map(DAWN_NODES.map((n) => [n.id, n]));

// ---------- Expedice ozvěn ----------
// Časované výpravy: pošleš 1–4 ozvěny, mezitím nebojují v hlavní aréně.
// Odměna podle síly družiny vůči cíli a složení rolí (tank/DPS/léčitel/
// podpora – každá jiná role +12 %). Čas expedice ubíhá jen aktivním
// hraním v popředí (1.0.3); mimo hru stojí a odměna počká k vyzvednutí.
export interface ExpeditionDef {
  id: string;
  cs: string;
  en: string;
  descCs: string;
  descEn: string;
  /** trvání v sekundách (editor: hodnota) */
  durationSec: number;
  /** násobek odměn (editor: hodnota 2) */
  rewardMult: number;
  /** doporučená nejvyšší zóna hráče */
  zone: number;
  /** šance na kus setu při plné odměně */
  setChance: number;
  /** šance na úsvitný krystal při plné odměně */
  dawnChance: number;
  /** šance na vejce mazlíčka při plné odměně */
  eggChance: number;
}

export const EXPEDITIONS: ExpeditionDef[] = [
  { id: "exp-meadows", cs: "Průzkum luk úsvitu", en: "Dawn Meadows Survey", descCs: "Krátká výprava po loukách. Zlato a prach pro začátek.", descEn: "A short venture across the meadows. Gold and dust to start.", durationSec: 300, rewardMult: 1, zone: 3, setChance: 0.05, dawnChance: 0, eggChance: 0.05 },
  { id: "exp-forest", cs: "Houbový les: sběr spor", en: "Mushroom Forest: Spore Harvest", descCs: "Ozvěny sbírají vzácné spory. Prach a krystaly.", descEn: "Echoes gather rare spores. Dust and crystals.", durationSec: 900, rewardMult: 2.2, zone: 4, setChance: 0.10, dawnChance: 0, eggChance: 0.08 },
  { id: "exp-ruins", cs: "Písečné ruiny: hledání pokladu", en: "Sand Ruins: Treasure Hunt", descCs: "V ruinách leží zlato faraonů a občas kus setu.", descEn: "Pharaoh gold lies in the ruins, and sometimes a set piece.", durationSec: 2700, rewardMult: 5, zone: 5, setChance: 0.22, dawnChance: 0.03, eggChance: 0.10 },
  { id: "exp-abyss", cs: "Krystalové hlubiny: těžba", en: "Crystal Depths: Mining", descCs: "Těžba krystalů v hlubinách. Střepy ozvěn a krystaly.", descEn: "Mining crystals in the depths. Echo shards and crystals.", durationSec: 7200, rewardMult: 11, zone: 7, setChance: 0.35, dawnChance: 0.10, eggChance: 0.12 },
  { id: "exp-dragon", cs: "Dračí hřbet: výstup", en: "Dragonspine Ascent", descCs: "Nebezpečný výstup. Velké odměny, šance na set i vejce.", descEn: "A dangerous climb. Big rewards, a chance at a set piece and an egg.", durationSec: 21600, rewardMult: 26, zone: 9, setChance: 0.55, dawnChance: 0.25, eggChance: 0.20 },
  { id: "exp-heart", cs: "Srdce ozvěn: pouť rozbřesku", en: "Heart of Echoes: Daybreak Pilgrimage", descCs: "Pouť k Srdci ozvěn. Největší odměny a úsvitné krystaly.", descEn: "A pilgrimage to the Heart of Echoes. The greatest rewards and dawn crystals.", durationSec: 43200, rewardMult: 55, zone: 11, setChance: 0.80, dawnChance: 0.60, eggChance: 0.30 },
];

export const EXPEDITION_BY_ID = new Map(EXPEDITIONS.map((e) => [e.id, e]));

// ---------- Sety výbavy (6 setů × 4 kusy) ----------
// Bonus za 2 a za 4 nasazené kusy. Kusy padají z elit, bossů, věže
// a expedic (epické a lepší); album ukazuje nalezené kusy.
export interface SetPieceDef {
  id: string;
  setId: string;
  slot: Slot;
  cs: string;
  en: string;
}

export interface ItemSetDef {
  id: string;
  cs: string;
  en: string;
  descCs: string;
  descEn: string;
  color: string;
  /** bonus za 2 kusy */
  bonus2: { stat: DawnStat; amount: number; cs: string; en: string };
  /** bonus za 4 kusy (navíc k bonusu za 2) */
  bonus4: { stat: DawnStat; amount: number; cs: string; en: string };
  pieces: SetPieceDef[];
}

function setDef(
  id: string, cs: string, en: string, descCs: string, descEn: string, color: string,
  bonus2: ItemSetDef["bonus2"], bonus4: ItemSetDef["bonus4"],
  pieces: [Slot, string, string][],
): ItemSetDef {
  return {
    id, cs, en, descCs, descEn, color, bonus2, bonus4,
    pieces: pieces.map(([slot, pcs, pen]) => ({
      id: `${id}-${slot}`, setId: id, slot, cs: pcs, en: pen,
    })),
  };
}

export const ITEM_SETS: ItemSetDef[] = [
  setDef("set-dawn", "Set úsvitu", "Dawn Set",
    "Zbroj prvních strážců luk. Světlo, které nikdy nezhasne.",
    "Armor of the first meadow wardens. A light that never fades.", "#F2B84B",
    { stat: "dmg", amount: 0.12, cs: "+12 % poškození", en: "+12% damage" },
    { stat: "ult", amount: 0.30, cs: "+30 % poškození ultimátky", en: "+30% ultimate damage" },
    [
      ["weapon", "Čepel úsvitu", "Dawn Blade"],
      ["armor", "Zbroj prvního světla", "First Light Armor"],
      ["helm", "Koruna rozbřesku", "Daybreak Crown"],
      ["amulet", "Sluneční přívěsek", "Sun Pendant"],
    ]),
  setDef("set-echo", "Set ozvěn", "Echo Set",
    "Kusy, které si pamatují všechny tvé běhy.",
    "Pieces that remember all your runs.", "#43DCC2",
    { stat: "echo", amount: 0.20, cs: "+20 % síly ozvěn", en: "+20% echo power" },
    { stat: "combo", amount: 0.50, cs: "Combo bar se při klepání nabíjí o 50 % rychleji", en: "The combo bar charges 50% faster while tapping" },
    [
      ["offhand", "Kniha ozvěn", "Book of Echoes"],
      ["armor", "Róba sboru", "Choir Robe"],
      ["gloves", "Rukavice comba", "Combo Gloves"],
      ["ring", "Prsten první ozvěny", "Ring of the First Echo"],
    ]),
  setDef("set-storm", "Set bouře", "Storm Set",
    "Ukován za bouře na nebeských ostrovech.",
    "Forged in a storm above the sky isles.", "#63A8E8",
    { stat: "crit", amount: 0.06, cs: "+6 % kritické šance", en: "+6% crit chance" },
    { stat: "click", amount: 0.60, cs: "+60 % síly kliku", en: "+60% click power" },
    [
      ["weapon", "Bleskový luk", "Lightning Bow"],
      ["gloves", "Rukavice hromu", "Thunder Gloves"],
      ["boots", "Boty vichřice", "Gale Boots"],
      ["ring", "Prsten bouře", "Storm Ring"],
    ]),
  setDef("set-frost", "Set věčného ledu", "Eternal Frost Set",
    "Led, který nikdy neroztaje. Ani v lávových dolech.",
    "Ice that never melts. Not even in the lava mines.", "#75B9F2",
    { stat: "hp", amount: 0.25, cs: "+25 % životů", en: "+25% health" },
    { stat: "dmg", amount: 0.20, cs: "+20 % poškození", en: "+20% damage" },
    [
      ["offhand", "Štít ledovce", "Glacier Shield"],
      ["helm", "Helma ledové královny", "Ice Queen Helm"],
      ["armor", "Krunýř mrazu", "Frost Carapace"],
      ["boots", "Boty věčného ledu", "Eternal Ice Boots"],
    ]),
  setDef("set-ash", "Set popela", "Ash Set",
    "Popel horníků, kteří nikdy neuhasili své pece.",
    "Ash of miners who never let their furnaces die.", "#F08A45",
    { stat: "gold", amount: 0.30, cs: "+30 % zlata", en: "+30% gold" },
    { stat: "luck", amount: 0.10, cs: "+10 % štěstí na loot", en: "+10% loot luck" },
    [
      ["weapon", "Kladivo popela", "Ash Hammer"],
      ["helm", "Kápě horníka", "Miner's Hood"],
      ["gloves", "Pařáty pece", "Furnace Claws"],
      ["amulet", "Talisman žáru", "Ember Talisman"],
    ]),
  setDef("set-stars", "Set hvězd", "Star Set",
    "Kartografové hvězdné prázdnoty ho šili z hvězdného prachu.",
    "Star cartographers sewed it from stardust.", "#A98AF4",
    { stat: "xp", amount: 0.25, cs: "+25 % zkušeností", en: "+25% experience" },
    { stat: "echo", amount: 0.35, cs: "+35 % síly ozvěn", en: "+35% echo power" },
    [
      ["weapon", "Hůl souhvězdí", "Constellation Staff"],
      ["armor", "Róba prázdnoty", "Void Robe"],
      ["ring", "Obruč hvězd", "Star Band"],
      ["amulet", "Přívěsek novy", "Nova Pendant"],
    ]),
];

export const ITEM_SET_BY_ID = new Map(ITEM_SETS.map((s) => [s.id, s]));
export const SET_PIECE_BY_ID = new Map(
  ITEM_SETS.flatMap((s) => s.pieces.map((p) => [p.id, p] as const)),
);

// ---------- Legendární zbraně s vlastní misí ----------
// Každá zbraň má misi (metrika + cíl); po splnění si ji vyzvedneš
// v albu. Unikátní efekt platí, dokud je zbraň nasazená.
export type LegendaryMetric =
  | "bossKills" | "towerBest" | "comboLevelUps" | "factionRep"
  | "expeditions" | "eclipses";

export interface LegendaryDef {
  id: string;
  cs: string;
  en: string;
  descCs: string;
  descEn: string;
  missionCs: string;
  missionEn: string;
  metric: LegendaryMetric;
  /** cíl mise (editor: hodnota) */
  target: number;
  /** násobek síly zbraně (editor: hodnota 2) */
  powerMult: number;
  effect: { stat: DawnStat; amount: number; cs: string; en: string };
}

export const LEGENDARY_WEAPONS: LegendaryDef[] = [
  {
    id: "leg-dawnblade", cs: "Rozbřesk – čepel prvního světla", en: "Daybreak – Blade of First Light",
    descCs: "Čepel ukovaná z prvního paprsku, který kdy dopadl na království.",
    descEn: "A blade forged from the first ray that ever touched the kingdom.",
    missionCs: "Poraz 25 bossů zón.", missionEn: "Defeat 25 zone bosses.",
    metric: "bossKills", target: 25, powerMult: 1.6,
    effect: { stat: "ult", amount: 0.50, cs: "Ultimátka +50 % poškození", en: "Ultimate +50% damage" },
  },
  {
    id: "leg-echobow", cs: "Sborový luk", en: "Choir Bow",
    descCs: "Každá tětiva zní jako hlas jedné z tvých ozvěn.",
    descEn: "Every string sounds like one of your echoes' voices.",
    missionCs: "Dosáhni 10. patra Věže ozvěn.", missionEn: "Reach floor 10 of the Echo Tower.",
    metric: "towerBest", target: 10, powerMult: 1.6,
    effect: { stat: "echo", amount: 0.40, cs: "Ozvěny +40 % síly", en: "Echoes +40% power" },
  },
  {
    id: "leg-stormhammer", cs: "Kladivo comba", en: "Hammer of Combo",
    descCs: "Bij do rytmu a bouře bije s tebou.",
    descEn: "Strike in rhythm and the storm strikes with you.",
    missionCs: "Zasaď 100 povýšení comba.", missionEn: "Land 100 combo level-ups.",
    metric: "comboLevelUps", target: 100, powerMult: 1.6,
    effect: { stat: "combo", amount: 0.80, cs: "Combo bar se při klepání nabíjí o 80 % rychleji", en: "The combo bar charges 80% faster while tapping" },
  },
  {
    id: "leg-factionblade", cs: "Čepel dvanácti praporů", en: "Blade of Twelve Banners",
    descCs: "Všechny frakce zón do ní vryly svůj znak.",
    descEn: "Every zone faction carved its emblem into it.",
    missionCs: "Získej celkem 1 000 reputace frakcí.", missionEn: "Earn 1,000 total faction reputation.",
    metric: "factionRep", target: 1000, powerMult: 1.7,
    effect: { stat: "gold", amount: 0.50, cs: "+50 % zlata", en: "+50% gold" },
  },
  {
    id: "leg-voyagestaff", cs: "Hůl poutníka ozvěn", en: "Staff of the Echo Wanderer",
    descCs: "Prošla všemi výpravami a vždy se vrátila domů.",
    descEn: "It walked every expedition and always came home.",
    missionCs: "Dokonči 5 expedic ozvěn.", missionEn: "Complete 5 echo expeditions.",
    metric: "expeditions", target: 5, powerMult: 1.7,
    effect: { stat: "expedition", amount: 0.60, cs: "Expedice +60 % odměn", en: "Expeditions +60% rewards" },
  },
  {
    id: "leg-eclipsedagger", cs: "Dýka zatmění", en: "Eclipse Dagger",
    descCs: "Ostří, které řeže i stín slunce.",
    descEn: "An edge that cuts even the sun's shadow.",
    missionCs: "Proveď 1 Zatmění.", missionEn: "Perform 1 Eclipse.",
    metric: "eclipses", target: 1, powerMult: 1.8,
    effect: { stat: "crit", amount: 0.10, cs: "+10 % kritické šance", en: "+10% crit chance" },
  },
];

export const LEGENDARY_BY_ID = new Map(LEGENDARY_WEAPONS.map((w) => [w.id, w]));
