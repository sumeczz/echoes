// Generátor základní postavy + systém třídy určené zbraní a gemem (0.8.0).
// Základní postava nemá žádný equip – vše viditelné navíc jsou vrstvy
// aktuálně nasazeného lootu. Třídu (a tím sadu schopností) určuje
// kombinace typu zbraně a gemu zasazeného do zbraně; stávající třídy
// jsou zachované jako kanonické kombinace (STARTER_COMBOS).

export interface Appearance {
  /** stavba těla 0 štíhlá, 1 atletická, 2 mohutná */
  body: number;
  skin: number;
  hairStyle: number;
  hairColor: number;
  /** obličej: oči + ústa */
  face: number;
  /** barva základního oděvu / akcentu */
  accent: number;
}

export const DEFAULT_APPEARANCE: Appearance = {
  body: 1, skin: 1, hairStyle: 1, hairColor: 1, face: 0, accent: 0,
};

export const SKIN_TONES = ["#ffe3c2", "#f2c49b", "#e0a878", "#c68642", "#9c6642", "#6f4a2f"];
export const HAIR_COLORS = ["#2b2118", "#5d3a1a", "#a86a2a", "#e8c46a", "#c94f2a", "#8a8fa8", "#63A8E8", "#EF7B91"];
export const ACCENT_COLORS = ["#43DCC2", "#63A8E8", "#F06B78", "#62D6A4", "#9B79D8", "#F2B84B", "#EF7B91", "#c9d4e8"];
export const BODY_NAMES = {
  cs: ["Štíhlá", "Atletická", "Mohutná"],
  en: ["Slim", "Athletic", "Sturdy"],
};
export const HAIR_NAMES = {
  cs: ["Holá hlava", "Krátké", "Dlouhé", "Číro", "Drdol", "Kudrnaté"],
  en: ["Bald", "Short", "Long", "Mohawk", "Bun", "Curly"],
};
export const FACE_NAMES = {
  cs: ["Klidný", "Odhodlaný", "Veselý", "Přísný"],
  en: ["Calm", "Determined", "Cheerful", "Stern"],
};

export function normalizeAppearance(raw: Partial<Appearance> | undefined): Appearance {
  const pick = (v: number | undefined, max: number, dflt: number) =>
    typeof v === "number" && isFinite(v) ? Math.min(max, Math.max(0, Math.floor(v))) : dflt;
  return {
    body: pick(raw?.body, 2, DEFAULT_APPEARANCE.body),
    skin: pick(raw?.skin, SKIN_TONES.length - 1, DEFAULT_APPEARANCE.skin),
    hairStyle: pick(raw?.hairStyle, HAIR_NAMES.cs.length - 1, DEFAULT_APPEARANCE.hairStyle),
    hairColor: pick(raw?.hairColor, HAIR_COLORS.length - 1, DEFAULT_APPEARANCE.hairColor),
    face: pick(raw?.face, FACE_NAMES.cs.length - 1, DEFAULT_APPEARANCE.face),
    accent: pick(raw?.accent, ACCENT_COLORS.length - 1, DEFAULT_APPEARANCE.accent),
  };
}

/** Vzhled odvozený ze seedu (ozvěny minulých běhů). */
export function appearanceFromSeed(seed: number): Appearance {
  const r = (n: number) => Math.abs(Math.floor(seed / n)) % 97;
  return {
    body: r(1) % 3,
    skin: r(3) % SKIN_TONES.length,
    hairStyle: r(7) % HAIR_NAMES.cs.length,
    hairColor: r(11) % HAIR_COLORS.length,
    face: r(13) % FACE_NAMES.cs.length,
    accent: r(17) % ACCENT_COLORS.length,
  };
}

// ---------- Gemy do zbraně ----------
// Gem se nasazuje do vlastního slotu a vizuálně sedí v patici zbraně.
// Jeho rodina spolu s typem zbraně určuje třídu a sadu schopností.
export interface GemDef {
  id: string;
  cs: string;
  en: string;
  color: string;
  light: string;
  dark: string;
  /** bonus rodiny gemu */
  stat: "hp" | "luck" | "crit" | "regen" | "spd" | "echo" | "combo" | "gold";
  descCs: string;
  descEn: string;
}

export const GEM_DEFS: GemDef[] = [
  { id: "ruby", cs: "Rubín stráže", en: "Guard Ruby", color: "#F06B78", light: "#F0A58F", dark: "#8f2436", stat: "hp", descCs: "Ochranný gem. Se zbraní určuje třídu, přidává životy.", descEn: "A warding gem. With your weapon it sets your class; adds health." },
  { id: "emerald", cs: "Smaragd divočiny", en: "Wild Emerald", color: "#62D6A4", light: "#a8f0c8", dark: "#1f7a52", stat: "luck", descCs: "Gem divočiny. Se zbraní určuje třídu, přidává štěstí na loot.", descEn: "A wild gem. With your weapon it sets your class; adds loot luck." },
  { id: "sapphire", cs: "Safír arkány", en: "Arcane Sapphire", color: "#63A8E8", light: "#B9DEF8", dark: "#2b5ea8", stat: "crit", descCs: "Arkánní gem. Se zbraní určuje třídu, přidává kritickou šanci.", descEn: "An arcane gem. With your weapon it sets your class; adds crit chance." },
  { id: "topaz", cs: "Topaz světla", en: "Light Topaz", color: "#F2B84B", light: "#F6D488", dark: "#B07F24", stat: "regen", descCs: "Svatý gem. Se zbraní určuje třídu, přidává regeneraci.", descEn: "A holy gem. With your weapon it sets your class; adds regeneration." },
  { id: "amethyst", cs: "Ametyst stínu", en: "Shadow Amethyst", color: "#9B79D8", light: "#C4AEE8", dark: "#6E56B8", stat: "spd", descCs: "Stínový gem. Se zbraní určuje třídu, zrychluje útoky.", descEn: "A shadow gem. With your weapon it sets your class; speeds attacks." },
  { id: "onyx", cs: "Onyx smrti", en: "Death Onyx", color: "#5a6b8a", light: "#c9d4e8", dark: "#23272b", stat: "echo", descCs: "Gem mrtvých. Se zbraní určuje třídu, posiluje ozvěny.", descEn: "A gem of the dead. With your weapon it sets your class; empowers echoes." },
  { id: "opal", cs: "Opál ozvěn", en: "Echo Opal", color: "#43DCC2", light: "#8FF0DC", dark: "#1F7A68", stat: "combo", descCs: "Gem comba. Se zbraní určuje třídu a zrychluje nabíjení combo baru při klepání.", descEn: "A combo gem. With your weapon it sets your class and speeds up combo bar charging while tapping." },
  { id: "sunstone", cs: "Sluneční kámen", en: "Sunstone", color: "#F08A45", light: "#F6D488", dark: "#c9501e", stat: "gold", descCs: "Gem rozbřesku. Se zbraní určuje třídu, přidává zlato.", descEn: "A daybreak gem. With your weapon it sets your class; adds gold." },
];

export const GEM_BY_ID = new Map(GEM_DEFS.map((g) => [g.id, g]));

/** Typy zbraní (baseIdx slotu weapon): meč, sekera, hůl, luk, dýka, kladivo. */
export const WEAPON_TYPE_NAMES = {
  cs: ["Meč", "Sekera", "Hůl", "Luk", "Dýka", "Kladivo"],
  en: ["Sword", "Axe", "Staff", "Bow", "Dagger", "Hammer"],
};

/**
 * Tabulka tříd: řádek = typ zbraně, sloupec = rodina gemu (pořadí GEM_DEFS).
 * Každá kombinace dává třídu; kanonické kombinace stávajících tříd
 * jsou v STARTER_COMBOS. Změna zbraně nebo gemu = změna třídy i schopností.
 */
export const CLASS_COMBOS: string[][] = [
  // ruby        emerald     sapphire    topaz       amethyst    onyx            opal        sunstone
  ["knight",    "hunter",   "mage",     "paladin",  "rogue",    "necromancer",  "bard",     "dawnwarden"], // meč
  ["knight",    "hunter",   "warlock",  "paladin",  "rogue",    "necromancer",  "bard",     "dawnwarden"], // sekera
  ["warlock",   "cleric",   "mage",     "cleric",   "warlock",  "necromancer",  "bard",     "sunseer"],    // hůl
  ["hunter",    "hunter",   "mage",     "cleric",   "rogue",    "necromancer",  "bard",     "sunseer"],    // luk
  ["rogue",     "hunter",   "mage",     "cleric",   "rogue",    "necromancer",  "bard",     "rogue"],      // dýka
  ["knight",    "knight",   "warlock",  "cleric",   "necromancer", "necromancer", "bard",    "dawnwarden"], // kladivo
];

/** Kanonická kombinace každé stávající třídy (start, prestige, migrace). */
export const STARTER_COMBOS: Record<string, { weaponBase: number; gemIdx: number }> = {
  knight: { weaponBase: 0, gemIdx: 0 },      // meč + rubín
  hunter: { weaponBase: 3, gemIdx: 1 },      // luk + smaragd
  mage: { weaponBase: 2, gemIdx: 2 },        // hůl + safír
  cleric: { weaponBase: 5, gemIdx: 3 },      // kladivo + topaz
  rogue: { weaponBase: 4, gemIdx: 4 },       // dýka + ametyst
  necromancer: { weaponBase: 2, gemIdx: 5 }, // hůl + onyx
  paladin: { weaponBase: 0, gemIdx: 3 },     // meč + topaz
  warlock: { weaponBase: 2, gemIdx: 0 },     // hůl + rubín
  bard: { weaponBase: 3, gemIdx: 6 },        // luk + opál
  dawnwarden: { weaponBase: 5, gemIdx: 7 },  // kladivo + sluneční kámen
  sunseer: { weaponBase: 2, gemIdx: 7 },     // hůl + sluneční kámen
};

/** Třída z kombinace zbraně a gemu; bez jednoho z nich null. */
export function comboClassId(weaponBase: number | undefined, gemIdx: number | undefined): string | null {
  if (weaponBase === undefined || gemIdx === undefined) return null;
  const row = CLASS_COMBOS[((weaponBase % 6) + 6) % 6];
  return row?.[((gemIdx % GEM_DEFS.length) + GEM_DEFS.length) % GEM_DEFS.length] ?? null;
}

/** Třídy zamčené za prestige vrstvami (jako dřívější výběr třídy). */
export function classLocked(classId: string, eclipses: number, dawnbreaks: number): boolean {
  if (["paladin", "warlock", "bard"].includes(classId)) return eclipses === 0;
  if (["dawnwarden", "sunseer"].includes(classId)) return dawnbreaks === 0;
  return false;
}

/** Základní třída podle samotné zbraně (když kombinace míří na zamčenou třídu). */
export const WEAPON_FALLBACK_CLASS = ["knight", "knight", "mage", "hunter", "rogue", "cleric"];

// ---------- Druhy útoku podle zbraně (0.8.0) ----------
// Každý druh zbraně útočí jinak: pohyb, dosah, tvar zásahu, projektil,
// plošný/jednotlivý zásah i kritický efekt (FX v fx-defs.ts).
export interface WeaponAttackDef {
  id: string;
  cs: string;
  en: string;
  kindCs: string;
  kindEn: string;
  /** násobek poškození proti elitám/bossům (sekera štípe, kladivo drtí) */
  eliteMult: number;
  /** bonus kritické šance druhu */
  critBonus: number;
  /** druhý zásah za podíl poškození (dýka) */
  secondHit: number;
  /** bonus k nabíjení comba při aktivním klepání (hůl/kladivo) */
  comboCharge: number;
  descCs: string;
  descEn: string;
}

export const WEAPON_ATTACKS: WeaponAttackDef[] = [
  { id: "sword", cs: "Meč", en: "Sword", kindCs: "Oblouk čepele", kindEn: "Blade arc", eliteMult: 1, critBonus: 0.02, secondHit: 0, comboCharge: 0, descCs: "Vyvážený obloukový sek na blízko. Kritický zásah: zářivý křížový řez.", descEn: "A balanced close-range arc slash. Crit: a shining cross cut." },
  { id: "axe", cs: "Sekera", en: "Axe", kindCs: "Štípací sek", kindEn: "Cleaving chop", eliteMult: 1.18, critBonus: 0, secondHit: 0, comboCharge: 0, descCs: "Těžký sek, který štípe zbroj elit a bossů (+18 %). Kritický zásah: rozštípnutí.", descEn: "A heavy chop that cleaves elite and boss armor (+18%). Crit: a splitting blow." },
  { id: "staff", cs: "Hůl", en: "Staff", kindCs: "Arkánní projektil", kindEn: "Arcane projectile", eliteMult: 1, critBonus: 0.01, secondHit: 0, comboCharge: 0.1, descCs: "Projektil z krystalu hole na dálku. Aktivní klepání nabíjí combo o 10 % rychleji. Kritický zásah: arkánní exploze.", descEn: "A ranged crystal projectile. Active tapping charges combo 10% faster. Crit: an arcane explosion." },
  { id: "bow", cs: "Luk", en: "Bow", kindCs: "Průrazný šíp", kindEn: "Piercing arrow", eliteMult: 1.08, critBonus: 0.04, secondHit: 0, comboCharge: 0, descCs: "Rychlý průrazný šíp na dálku, vyšší kritická šance. Kritický zásah: šíp do slabiny.", descEn: "A fast piercing arrow at range, higher crit chance. Crit: an arrow to the weak spot." },
  { id: "dagger", cs: "Dýka", en: "Dagger", kindCs: "Dvojité bodnutí", kindEn: "Double stab", eliteMult: 0.95, critBonus: 0.06, secondHit: 0.35, comboCharge: 0, descCs: "Nejrychlejší útok: druhý zásah za 35 % poškození, vysoká kritická šance. Kritický zásah: zákeřný řez.", descEn: "The fastest attack: a second hit for 35% damage, high crit chance. Crit: a sneak cut." },
  { id: "hammer", cs: "Kladivo", en: "Hammer", kindCs: "Plošný otřes", kindEn: "Area shockwave", eliteMult: 1.12, critBonus: 0, secondHit: 0, comboCharge: 0.2, descCs: "Pomalý plošný otřes: drtí bossy (+12 %). Aktivní klepání nabíjí combo o 20 % rychleji. Kritický zásah: zemětřesení.", descEn: "A slow area shockwave: crushes bosses (+12%). Active tapping charges combo 20% faster. Crit: an earthquake." },
];

/** Evoluce zbraně podle její úrovně (progrese 0.8.0). */
export const WEAPON_EVOLUTIONS = [
  { stage: 0, level: 1, cs: "Běžná podoba", en: "Plain form" },
  { stage: 1, level: 5, cs: "Vybroušená", en: "Honed" },
  { stage: 2, level: 12, cs: "Runová", en: "Runed" },
  { stage: 3, level: 25, cs: "Ozvěnová forma", en: "Echo form" },
] as const;

/** Sokety zbraně: základní gem + další podle rarity a evoluce.
 * Každý soket navíc zesiluje bonus gemu o polovinu. */
export function weaponSockets(rarity: string, evolutionStage: number): number {
  return 1 + (rarity === "epic" || rarity === "legendary" || rarity === "echo" ? 1 : 0) +
    (evolutionStage >= 2 ? 1 : 0);
}
