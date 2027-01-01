// Herní data: třídy, zóny, nepřátelé, předměty, souhvězdí, achievementy.
// Každý prvek má stabilní ID a vlastní pixel asset (seed -> unikátní sprite).

import { FX_DEFS, fxParamsOf, type FxParams } from "./fx-defs";
import { FORGE_CATALOG_OVERRIDES } from "./forge-catalog-overrides";
import { MUSIC_DEFS, SFX_DEFS, audioParamsOf, type AudioParams } from "./audio-defs";
import { UNLOCK_DEFS } from "./unlocks";
import { TUTORIAL_STEPS } from "./tutorial-defs";
import { ROADMAP } from "./roadmap";
import {
  FACTION_DEFS, FACTION_OFFERS, PET_DEFS, SEASONAL_EVENTS, WEEKLY_EVENTS,
} from "./living-defs";
import {
  DAWN_NODES, EXPEDITIONS, ITEM_SETS, LEGENDARY_WEAPONS,
} from "./dawn-defs";
import { RECORD_DEFS, WEB_DEFS } from "./web-defs";
import {
  COMBO_LEVEL_DEFS, PERMANENT_UPGRADE_DEFS, comboLevelItemId,
} from "./progression-defs";
import {
  ABILITY_DEFS, ULTIMATE_DEFS, abilityItemId, abilitySummaryText,
  ultimateItemId, type AbilityParams,
} from "./ability-defs";
import {
  CLICK_BRANCHES, CLICK_NODE_DEFS, clickNodeEffectText,
} from "./click-tree-defs";
import {
  ACCENT_COLORS, BODY_NAMES, CLASS_COMBOS, FACE_NAMES, GEM_DEFS, HAIR_COLORS,
  HAIR_NAMES, SKIN_TONES, STARTER_COMBOS, WEAPON_ATTACKS, WEAPON_EVOLUTIONS,
  WEAPON_TYPE_NAMES,
} from "./hero-defs";
import {
  ABILITY_EFFECT_CAPS, ABILITY_RULES_TEXT, ABILITY_SLOT_RULES, ASSET_RULES,
  ENEMY_ROLES, SPECIAL_ENEMIES, SPAWN_RULES_TEXT,
  ZONE_SPAWN_RULES, assetPromptTemplate, assetRuleText, zoneCompositionText,
  type SpawnParams,
} from "./rules-defs";
import { ABILITY_EFFECT_LABELS } from "./ability-defs";
import { actionCatalogItems, requirementCatalogItems } from "./action-defs";
import { HERO_STAT_DEFS, HERO_STAT_GROUPS } from "./stats-defs";
import {
  ABILITY_CORES, ALL_MODS, CRAFT_QUALITIES, MATERIALS, WORKSHOP_TEXT,
  combinationCount, craftCost, forgeChance, unlockText,
} from "./workshop-defs";

export type Lang = "cs" | "en";

export interface CatalogItem {
  id: string;
  nameCs: string;
  nameEn: string;
  descCs: string;
  descEn: string;
  /** hlavní číselná hodnota (poškození / násobek / cena podle kategorie) */
  value: number;
  /** sekundární hodnota (cooldown, rychlost, cíl…) */
  value2: number;
  /** varianta pixel assetu */
  seed: number;
  kind: string;
  /** parametry FX efektu (1.0.2; jen kategorie fx) */
  fx?: FxParams;
  /** parametry zvukového podpisu (1.0.2; jen kategorie sfx) */
  audio?: AudioParams;
  /** parametry efektu schopnosti (1.2.0; jen kategorie abilities) */
  ability?: AbilityParams;
  /** parametry spawnování zóny (1.3.0; jen kategorie spawnRules) */
  spawn?: SpawnParams;
  /** Per-enemy loot override; undefined = use zone/global loot chance. */
  dropChance?: number;
  /** Runtime weapon attack tuning. */
  attack?: { secondHit?: number; comboCharge?: number };
}

export type Catalogs = Record<string, CatalogItem[]>;

export const CATEGORIES = [
  "classes", "abilities", "talents", "comboLevels", "levelUpgrades",
  "clickTree",
  "zones", "enemies", "bosses",
  "items", "affixes", "rarities", "loot", "constellation",
  "achievements", "currencies", "texts", "fx", "balance",
  "towerBosses", "towerAffixes", "echoChallenges", "echoItems", "titles",
  "unlocks", "tutorial", "roadmap",
  "events", "factions", "factionOffers", "pets", "eggs",
  "dawnTree", "expeditions", "sets", "setPieces", "legendaryWeapons",
  "gems", "heroGenerator", "equipLayers", "classCombos",
  "weapons", "weaponProgression", "gemProgression",
  "music", "sfx",
  "web", "records",
  "assetRules", "abilityRules", "spawnRules",
  "actionButtons", "requirements", "heroStats",
  "abilityCores", "abilityMods", "craftRecipes", "forgeRules",
] as const;

export const CATEGORY_LABELS: Record<string, { cs: string; en: string }> = {
  classes: { cs: "Třídy", en: "Classes" },
  abilities: { cs: "Schopnosti", en: "Abilities" },
  talents: { cs: "Talenty", en: "Talents" },
  comboLevels: { cs: "Combo levely", en: "Combo levels" },
  levelUpgrades: { cs: "Trvalá vylepšení", en: "Permanent upgrades" },
  clickTree: { cs: "Strom klikání", en: "Click Tree" },
  zones: { cs: "Zóny", en: "Zones" },
  enemies: { cs: "Nepřátelé", en: "Enemies" },
  bosses: { cs: "Bossové", en: "Bosses" },
  items: { cs: "Předměty", en: "Items" },
  affixes: { cs: "Affixy", en: "Affixes" },
  rarities: { cs: "Rarity", en: "Rarities" },
  loot: { cs: "Loot tabulky", en: "Loot tables" },
  constellation: { cs: "Souhvězdí", en: "Constellation" },
  achievements: { cs: "Achievementy", en: "Achievements" },
  currencies: { cs: "Měny", en: "Currencies" },
  texts: { cs: "Texty", en: "Texts" },
  fx: { cs: "FX efekty", en: "FX effects" },
  balance: { cs: "Balance", en: "Balance" },
  towerBosses: { cs: "Bossové věže", en: "Tower bosses" },
  towerAffixes: { cs: "Týdenní affixy věže", en: "Weekly tower affixes" },
  echoChallenges: { cs: "Výzvy ozvěn", en: "Echo challenges" },
  echoItems: { cs: "Ozvěnové předměty", en: "Echo items" },
  titles: { cs: "Tituly", en: "Titles" },
  unlocks: { cs: "Odemykání", en: "Unlocks" },
  tutorial: { cs: "Tutoriál", en: "Tutorial" },
  roadmap: { cs: "Plán vývoje", en: "Development plan" },
  events: { cs: "Události kalendáře", en: "Calendar events" },
  factions: { cs: "Frakce zón", en: "Zone factions" },
  factionOffers: { cs: "Frakční obchod", en: "Faction shop" },
  pets: { cs: "Mazlíčci", en: "Pets" },
  eggs: { cs: "Vejce mazlíčků", en: "Pet eggs" },
  dawnTree: { cs: "Strom úsvitu", en: "Dawn Tree" },
  expeditions: { cs: "Expedice ozvěn", en: "Echo expeditions" },
  sets: { cs: "Sety výbavy", en: "Item sets" },
  setPieces: { cs: "Kusy setů", en: "Set pieces" },
  legendaryWeapons: { cs: "Legendární zbraně", en: "Legendary weapons" },
  gems: { cs: "Gemy do zbraně", en: "Weapon gems" },
  heroGenerator: { cs: "Generátor postavy", en: "Character generator" },
  equipLayers: { cs: "Vrstvy equipu", en: "Equipment layers" },
  classCombos: { cs: "Kombinace zbraň + gem", en: "Weapon + gem combos" },
  weapons: { cs: "Zbraně a druhy útoku", en: "Weapons and attack kinds" },
  weaponProgression: { cs: "Progrese zbraní", en: "Weapon progression" },
  gemProgression: { cs: "Progrese gemů", en: "Gem progression" },
  music: { cs: "Hudba", en: "Music" },
  sfx: { cs: "Zvukové efekty", en: "Sound effects" },
  web: { cs: "Web a wiki", en: "Website and wiki" },
  records: { cs: "Rekordy a online", en: "Records and online" },
  assetRules: { cs: "Pravidla assetů", en: "Asset rules" },
  abilityRules: { cs: "Pravidla schopností", en: "Ability rules" },
  spawnRules: { cs: "Pravidla spawnování", en: "Spawn rules" },
  actionButtons: { cs: "Akční tlačítka a popisky", en: "Action buttons and tooltips" },
  requirements: { cs: "Požadavky a ceny", en: "Requirements and prices" },
  heroStats: { cs: "Statistiky hrdiny", en: "Hero statistics" },
  abilityCores: { cs: "Jádra schopností (25 typů)", en: "Ability cores (25 types)" },
  abilityMods: { cs: "Komponenty schopností", en: "Ability components" },
  craftRecipes: { cs: "Recepty craftingu", en: "Crafting recipes" },
  forgeRules: { cs: "Pravidla kovárny a dílny", en: "Forge and workshop rules" },
};

function ci(
  id: string, nameCs: string, nameEn: string, value: number, value2: number,
  kind: string, descCs = "", descEn = "", seed = 0,
): CatalogItem {
  return { id, nameCs, nameEn, descCs, descEn, value, value2, kind, seed: seed || hashSeed(id) };
}

export function hashSeed(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h % 100000);
}

export function assetHash(id: string, seed: number): string {
  let h = hashSeed(id + ":" + seed);
  return "px-" + h.toString(16).padStart(5, "0");
}

// ---------- Obtížnost ----------
// Normální je těžká sama o sobě; hardcore násobí životy i poškození
// nepřátel (bossové ještě víc), smrt stojí zlato a zónu, odměny jsou vyšší.
// Čísla jdou přepsat v editoru (kategorie Balance).
export type Difficulty = "normal" | "hardcore";
export const DIFFICULTY_DEFS = [
  { id: "normal", cs: "Normální", en: "Normal" },
  { id: "hardcore", cs: "Hardcore", en: "Hardcore" },
] as const;

// ---------- Třídy (6 + 3 zatmění + 2 rozbřesk) ----------
// dmg = poškození jednoho zásahu, interval = sekundy mezi útoky (2,5–3,9 s).
// Každý zásah je těžký a pomalý; DPS = dmg / interval.
export const CLASS_DEFS = [
  { id: "knight", cs: "Rytíř", en: "Knight", role: "tank", dmg: 40, interval: 3.0, hp: 300, crit: 0.08, descCs: "Tank. Drží nepřítele a chrání družinu.", descEn: "Tank. Holds the enemy and shields the party." },
  { id: "hunter", cs: "Lovec", en: "Hunter", role: "dps", dmg: 54, interval: 2.7, hp: 150, crit: 0.18, descCs: "Těžké šípy, vysoký kritický zásah.", descEn: "Heavy arrows, high critical chance." },
  { id: "mage", cs: "Mág", en: "Mage", role: "dps", dmg: 64, interval: 3.9, hp: 135, crit: 0.12, descCs: "Nejpomalejší, ale drtivá kouzla.", descEn: "Slowest but devastating spells." },
  { id: "cleric", cs: "Klerik", en: "Cleric", role: "healer", dmg: 32, interval: 3.2, hp: 210, crit: 0.06, descCs: "Léčí družinu při každém útoku.", descEn: "Heals the party with every attack." },
  { id: "rogue", cs: "Zloděj", en: "Rogue", role: "dps", dmg: 52, interval: 2.5, hp: 145, crit: 0.25, descCs: "Nejrychlejší útoky, štěstí na loot.", descEn: "Fastest attacks, lucky with loot." },
  { id: "necromancer", cs: "Nekromant", en: "Necromancer", role: "support", dmg: 43, interval: 3.4, hp: 150, crit: 0.1, descCs: "Kletby oslabují nepřítele. Pasivně +15 % clicker poškození.", descEn: "Curses weaken the enemy. Passive +15% clicker damage." },
  { id: "paladin", cs: "Paladin ozvěn", en: "Echo Paladin", role: "tank", dmg: 60, interval: 3.0, hp: 380, crit: 0.12, descCs: "Odemčeno Zatmění. Tank a léčitel.", descEn: "Unlocked by Eclipse. Tank and healer." },
  { id: "warlock", cs: "Černokněžník", en: "Warlock", role: "dps", dmg: 81, interval: 3.6, hp: 160, crit: 0.16, descCs: "Odemčeno Zatmění. Čistá destrukce.", descEn: "Unlocked by Eclipse. Pure destruction." },
  { id: "bard", cs: "Bard comba", en: "Combo Bard", role: "support", dmg: 51, interval: 2.8, hp: 175, crit: 0.14, descCs: "Odemčeno Zatmění. Pasivně +25 % nabíjení comba a +15 % clicker poškození.", descEn: "Unlocked by Eclipse. Passive +25% combo charging and +15% clicker damage." },
  { id: "dawnwarden", cs: "Strážce úsvitu", en: "Dawn Warden", role: "tank", dmg: 66, interval: 3.1, hp: 430, crit: 0.12, descCs: "Odemčeno Rozbřesk. Tank, který léčí světlem.", descEn: "Unlocked by Daybreak. A tank who heals with light." },
  { id: "sunseer", cs: "Prorok rozbřesku", en: "Daybreak Prophet", role: "support", dmg: 58, interval: 2.9, hp: 195, crit: 0.16, descCs: "Odemčeno Rozbřesk. Vidí příští úsvit; pasivně +20 % nabíjení comba.", descEn: "Unlocked by Daybreak. Sees the next dawn; passive +20% combo charging." },
] as const;

/** Zbraň posouvá interval útoku (i sílu zásahu): dýka rychlá a slabší,
 * kladivo pomalé a drtivé. Základní interval se drží v pásmu 2,5–4,0 s. */
export const WEAPON_INTERVAL_FACTOR = [1.0, 1.12, 1.08, 0.92, 0.84, 1.18]; // meč, sekera, hůl, luk, dýka, kladivo
export function weaponIntervalFactor(baseIdx: number): number {
  return WEAPON_INTERVAL_FACTOR[baseIdx % WEAPON_INTERVAL_FACTOR.length] ?? 1;
}

export const ABILITY_NAMES: Record<string, [string, string][]> = {
  knight: [["Štítový náraz", "Shield Slam"], ["Výzva", "Taunt"], ["Odhodlání", "Resolve"], ["Poslední bašta", "Last Bastion"]],
  hunter: [["Průrazný šíp", "Piercing Arrow"], ["Salva", "Volley"], ["Past", "Snare"], ["Déšť šípů", "Arrow Rain"]],
  mage: [["Ohnivá koule", "Fireball"], ["Ledový střep", "Ice Shard"], ["Arkánní vlna", "Arcane Wave"], ["Meteor", "Meteor"]],
  cleric: [["Svatý úder", "Holy Strike"], ["Požehnání", "Blessing"], ["Obnova", "Renewal"], ["Vzkříšení světla", "Light Rebirth"]],
  rogue: [["Zákeřný řez", "Sneak Cut"], ["Jed", "Poison"], ["Stínový krok", "Shadow Step"], ["Tisíc řezů", "Thousand Cuts"]],
  necromancer: [["Kletba hniloby", "Rot Curse"], ["Vysátí života", "Life Drain"], ["Kostěný oštěp", "Bone Spear"], ["Armáda mrtvých", "Army of Dead"]],
  paladin: [["Soud", "Judgement"], ["Aura ochrany", "Guard Aura"], ["Svaté kladivo", "Holy Hammer"], ["Úsvit", "Dawnbreak"]],
  warlock: [["Pekelný šíp", "Hell Bolt"], ["Oběť", "Sacrifice"], ["Chaos", "Chaos"], ["Konec světa", "World's End"]],
  bard: [["Akord", "Chord"], ["Píseň odvahy", "Song of Courage"], ["Disonance", "Dissonance"], ["Symfonie ozvěn", "Echo Symphony"]],
  dawnwarden: [["Paprsek štítu", "Shield Ray"], ["Ranní hlídka", "Morning Watch"], ["Světlo naděje", "Light of Hope"], ["Rozbřesk nad bojištěm", "Daybreak over the Battlefield"]],
  sunseer: [["Předzvěst", "Omen"], ["Sluneční věštba", "Solar Prophecy"], ["Zrcadlo úsvitu", "Mirror of Dawn"], ["Proroctví prvního světla", "Prophecy of First Light"]],
};

// ---------- Zóny ----------
export const ZONE_DEFS = [
  { id: "z1", cs: "Louky úsvitu", en: "Dawn Meadows", sky: "#2b3a67", mid: "#3f6b4f", ground: "#274435", accent: "#ffd98a" },
  { id: "z2", cs: "Houbový les", en: "Mushroom Forest", sky: "#1e2b3a", mid: "#2e5d4b", ground: "#1d3a2e", accent: "#ff9d76" },
  { id: "z3", cs: "Písečné ruiny", en: "Sand Ruins", sky: "#4a3550", mid: "#8a6a45", ground: "#5d4630", accent: "#ffcf7d" },
  { id: "z4", cs: "Ledové jeskyně", en: "Ice Caves", sky: "#16283f", mid: "#3d6a8a", ground: "#274b63", accent: "#B9DEF8" },
  { id: "z5", cs: "Lávové doly", en: "Lava Mines", sky: "#33151c", mid: "#6e2b25", ground: "#47201d", accent: "#F08A45" },
  { id: "z6", cs: "Bažiny stínů", en: "Shadow Swamps", sky: "#1c2433", mid: "#33473c", ground: "#22302a", accent: "#8ACB69" },
  { id: "z7", cs: "Nebeské ostrovy", en: "Sky Isles", sky: "#35507e", mid: "#5d7fa8", ground: "#3c5a7d", accent: "#ffffff" },
  { id: "z8", cs: "Krystalové hlubiny", en: "Crystal Depths", sky: "#241a3d", mid: "#4b3573", ground: "#31234e", accent: "#D58BEF" },
  { id: "z9", cs: "Nemrtvé pole", en: "Undead Fields", sky: "#23272b", mid: "#41483f", ground: "#2c312a", accent: "#cfe8a8" },
  { id: "z10", cs: "Dračí hřbet", en: "Dragonspine", sky: "#3a2030", mid: "#6b3a3a", ground: "#47272c", accent: "#F0B85A" },
  { id: "z11", cs: "Hvězdná prázdnota", en: "Star Void", sky: "#0d0d26", mid: "#26265c", ground: "#17173d", accent: "#75B9F2" },
  { id: "z12", cs: "Srdce ozvěn", en: "Heart of Echoes", sky: "#1a1030", mid: "#3d2566", ground: "#261743", accent: "#43DCC2" },
] as const;

export const MUTATIONS = [
  { id: "shield", cs: "Štítovaní nepřátelé", en: "Shielded enemies", descCs: "Nepřátelé mají +40 % životů.", descEn: "Enemies have +40% health." },
  { id: "swift", cs: "Rychlé útoky", en: "Swift attacks", descCs: "Nepřátelé útočí o 30 % rychleji.", descEn: "Enemies attack 30% faster." },
  { id: "greedy", cs: "Zlatá horečka", en: "Gold fever", descCs: "Dvojnásobné zlato, silnější nepřátelé.", descEn: "Double gold, stronger enemies." },
  { id: "echoing", cs: "Combo pole", en: "Combo field", descCs: "Aktivní klepání nabíjí combo bar dvakrát rychleji.", descEn: "Active tapping charges the combo bar twice as fast." },
] as const;

const ENEMY_ARCHETYPES = ["slime", "beast", "skeleton", "imp", "golem", "spider", "ghost", "mushroom"] as const;
/** Interval útoku archetypu v sekundách – i nepřátelé útočí pomalu a těžce. */
const ENEMY_INTERVALS = [3.8, 3.1, 3.5, 2.8, 4.0, 3.0, 3.6, 3.9];
const ENEMY_CS = ["Slizoun", "Šelma", "Kostlivec", "Skřet", "Golem", "Pavouk", "Duch", "Houbák"];
const ENEMY_EN = ["Slime", "Beast", "Skeleton", "Imp", "Golem", "Spider", "Ghost", "Shroom"];
const ZONE_ADJ_CS = ["luční", "lesní", "písečný", "ledový", "lávový", "bažinný", "nebeský", "krystalový", "nemrtvý", "dračí", "hvězdný", "ozvěnový"];
const ZONE_ADJ_EN = ["Meadow", "Forest", "Sand", "Ice", "Lava", "Swamp", "Sky", "Crystal", "Undead", "Dragon", "Star", "Echo"];
const BOSS_CS = ["Král slizů", "Houbová matka", "Faraon ruin", "Ledová královna", "Magmový obr", "Stín bažin", "Nebeský strážce", "Krystalový tyran", "Pán mrtvých", "Pradrak", "Požírač hvězd", "První ozvěna"];
const BOSS_EN = ["Slime King", "Shroom Mother", "Ruins Pharaoh", "Ice Queen", "Magma Giant", "Swamp Shadow", "Sky Warden", "Crystal Tyrant", "Lord of Dead", "Ancient Dragon", "Star Eater", "First Echo"];

export const SLOTS = ["weapon", "gem", "offhand", "helm", "armor", "cloak", "gloves", "boots", "ring", "amulet"] as const;
export type Slot = (typeof SLOTS)[number];
export const SLOT_LABELS: Record<Slot, { cs: string; en: string }> = {
  weapon: { cs: "Zbraň", en: "Weapon" },
  gem: { cs: "Gem do zbraně", en: "Weapon gem" },
  cloak: { cs: "Plášť", en: "Cloak" },
  offhand: { cs: "Štít / kniha", en: "Shield / book" },
  helm: { cs: "Helma", en: "Helm" },
  armor: { cs: "Zbroj", en: "Armor" },
  gloves: { cs: "Rukavice", en: "Gloves" },
  boots: { cs: "Boty", en: "Boots" },
  ring: { cs: "Prsten", en: "Ring" },
  amulet: { cs: "Amulet", en: "Amulet" },
};

export const RARITIES = [
  { id: "common", cs: "Běžné", en: "Common", mult: 1, color: "#9AA6B2", affixes: 0 },
  { id: "rare", cs: "Vzácné", en: "Rare", mult: 1.5, color: "#63A8E8", affixes: 1 },
  { id: "epic", cs: "Epické", en: "Epic", mult: 2.2, color: "#A98AF4", affixes: 2 },
  { id: "legendary", cs: "Legendární", en: "Legendary", mult: 3.2, color: "#F2B84B", affixes: 3 },
  { id: "echo", cs: "Ozvěnové", en: "Echo", mult: 4.5, color: "#43DCC2", affixes: 4 },
] as const;

const ITEM_BASE_CS: Record<Slot, string[]> = {
  weapon: ["Meč", "Sekera", "Hůl", "Luk", "Dýka", "Kladivo"],
  gem: GEM_DEFS.map((g) => g.cs),
  cloak: ["Plášť", "Kápě s pláštěm", "Plášť ozvěn", "Křídla stínu"],
  offhand: ["Štít", "Kniha", "Koule", "Pukléř"],
  helm: ["Helma", "Kápě", "Koruna", "Čelenka"],
  armor: ["Zbroj", "Róba", "Krunýř", "Vesta"],
  gloves: ["Rukavice", "Pařáty", "Nátepníky"],
  boots: ["Boty", "Sandály", "Kované boty"],
  ring: ["Prsten", "Pečetní prsten", "Obruč"],
  amulet: ["Amulet", "Přívěsek", "Talisman"],
};
const ITEM_BASE_EN: Record<Slot, string[]> = {
  weapon: ["Sword", "Axe", "Staff", "Bow", "Dagger", "Hammer"],
  gem: GEM_DEFS.map((g) => g.en),
  cloak: ["Cloak", "Hooded cloak", "Echo cloak", "Shadow wings"],
  offhand: ["Shield", "Book", "Orb", "Buckler"],
  helm: ["Helm", "Hood", "Crown", "Circlet"],
  armor: ["Armor", "Robe", "Carapace", "Vest"],
  gloves: ["Gloves", "Claws", "Bracers"],
  boots: ["Boots", "Sandals", "Greaves"],
  ring: ["Ring", "Signet", "Band"],
  amulet: ["Amulet", "Pendant", "Talisman"],
};
const ITEM_SUFFIX_CS = ["úsvitu", "ozvěn", "stínů", "království", "hvězd", "popela", "ledu", "bouře", "ticha", "plamene"];
const ITEM_SUFFIX_EN = ["of Dawn", "of Echoes", "of Shadows", "of the Kingdom", "of Stars", "of Ash", "of Ice", "of Storms", "of Silence", "of Flame"];

// Affixy předmětů (1.5.0: 20 typů, každý míří na statistiku hrdiny).
// base = základní hodnota affixu (editor: kategorie Affixy, hodnota);
// skutečná hodnota na lootu = base × náhoda × (1 + zóna × 6 %).
// slots = sloty, kde affix padá častěji (váha ×3), jinde vzácněji.
export const AFFIX_DEFS = [
  { id: "dmg", cs: "Poškození", en: "Damage", stat: "damage", base: 0.06, slots: ["weapon", "gem", "ring", "amulet", "gloves"] },
  { id: "crit", cs: "Kritická šance", en: "Crit chance", stat: "critChance", base: 0.02, slots: ["weapon", "ring", "gloves", "amulet"] },
  { id: "spd", cs: "Rychlost útoku", en: "Attack speed", stat: "attackSpeed", base: 0.06, slots: ["weapon", "boots", "gloves", "gem"] },
  { id: "hp", cs: "Životy", en: "Health", stat: "maxHp", base: 0.06, slots: ["armor", "helm", "offhand", "cloak", "boots"] },
  { id: "gold", cs: "Bonus zlata", en: "Gold bonus", stat: "goldBonus", base: 0.06, slots: ["ring", "amulet", "cloak", "boots"] },
  { id: "luck", cs: "Štěstí", en: "Luck", stat: "luck", base: 0.06, slots: ["amulet", "cloak", "ring", "boots"] },
  { id: "click", cs: "Síla klepnutí", en: "Tap power", stat: "tapPower", base: 0.06, slots: ["weapon", "gloves", "ring", "gem"] },
  { id: "regen", cs: "Regenerace", en: "Regeneration", stat: "regeneration", base: 0.06, slots: ["armor", "amulet", "offhand", "helm"] },
  { id: "str", cs: "Síla", en: "Strength", stat: "strength", base: 0.08, slots: ["weapon", "gloves", "armor", "offhand"] },
  { id: "dex", cs: "Obratnost", en: "Dexterity", stat: "dexterity", base: 0.08, slots: ["weapon", "boots", "gloves", "cloak"] },
  { id: "int", cs: "Inteligence", en: "Intellect", stat: "intellect", base: 0.08, slots: ["weapon", "helm", "ring", "amulet", "offhand"] },
  { id: "vit", cs: "Vitalita", en: "Vitality", stat: "vitality", base: 0.08, slots: ["armor", "helm", "offhand", "boots"] },
  { id: "def", cs: "Obrana", en: "Defense", stat: "defense", base: 0.08, slots: ["armor", "offhand", "boots", "helm"] },
  { id: "res", cs: "Odolnost", en: "Resistance", stat: "resistance", base: 0.08, slots: ["cloak", "offhand", "armor", "amulet"] },
  { id: "critDmg", cs: "Kritické poškození", en: "Crit damage", stat: "critDamage", base: 0.08, slots: ["weapon", "ring", "gloves", "amulet"] },
  { id: "lifesteal", cs: "Vysátí života", en: "Lifesteal", stat: "lifesteal", base: 0.012, slots: ["weapon", "ring", "gloves", "amulet"] },
  { id: "cdr", cs: "Redukce cooldownů", en: "Cooldown reduction", stat: "cooldownReduction", base: 0.02, slots: ["helm", "amulet", "ring", "gem"] },
  { id: "xp", cs: "Bonus zkušeností", en: "XP bonus", stat: "xpBonus", base: 0.06, slots: ["ring", "amulet", "helm", "cloak"] },
  { id: "loot", cs: "Šance na loot", en: "Loot chance", stat: "lootChance", base: 0.015, slots: ["boots", "cloak", "ring", "amulet"] },
  { id: "shield", cs: "Štít", en: "Shield", stat: "shield", base: 0.05, slots: ["offhand", "armor", "amulet", "cloak"] },
] as const;

export const BRANCHES = [
  { id: "power", cs: "Síla", en: "Power", stat: "dmg" },
  { id: "speed", cs: "Rychlost", en: "Speed", stat: "spd" },
  { id: "luck", cs: "Štěstí", en: "Luck", stat: "luck" },
  { id: "echoes", cs: "Ozvěny", en: "Echoes", stat: "echo" },
] as const;

const ACH_TEMPLATES: { id: string; cs: string; en: string; metric: string; tiers: number[] }[] = [
  { id: "kills", cs: "Zabití nepřátelé", en: "Enemies slain", metric: "kills", tiers: [10, 100, 500, 2000, 10000, 50000] },
  { id: "boss", cs: "Porazení bossové", en: "Bosses defeated", metric: "bossKills", tiers: [1, 5, 12, 30, 75, 150] },
  { id: "zone", cs: "Nejvyšší zóna", en: "Highest zone", metric: "highestZone", tiers: [2, 4, 6, 8, 10, 12] },
  { id: "level", cs: "Úroveň hrdiny", en: "Hero level", metric: "level", tiers: [5, 15, 30, 60, 100, 200] },
  { id: "clicks", cs: "Kliknutí", en: "Clicks", metric: "clicks", tiers: [50, 500, 2000, 10000, 50000, 200000] },
  { id: "combo", cs: "Úroveň comba", en: "Combo level", metric: "comboLevel", tiers: [2, 3, 5, 7, 9, 10] },
  { id: "loot", cs: "Nalezený loot", en: "Loot found", metric: "lootFound", tiers: [5, 25, 100, 400, 1500, 5000] },
  { id: "prestige", cs: "Prestige běhy", en: "Prestige runs", metric: "prestiges", tiers: [1, 3, 5, 10, 20, 40] },
  { id: "echoes", cs: "Ozvěny ve sbírce", en: "Echoes collected", metric: "echoCount", tiers: [1, 2, 4, 6, 9, 12] },
  { id: "gold", cs: "Celkem zlata", en: "Lifetime gold", metric: "goldTotal", tiers: [1000, 50000, 1000000, 50000000, 1000000000, 100000000000] },
  { id: "tower", cs: "Patra věže", en: "Tower floors", metric: "towerBest", tiers: [1, 5, 10, 25, 50, 100] },
  { id: "challenge", cs: "Výzvy ozvěn", en: "Echo challenges", metric: "challengeWins", tiers: [1, 3, 6, 12, 25, 50] },
  { id: "pets", cs: "Mazlíčci ve sbírce", en: "Pets collected", metric: "petCount", tiers: [1, 2, 4, 6, 9, 12] },
  { id: "faction", cs: "Reputace frakcí celkem", en: "Total faction reputation", metric: "factionRep", tiers: [50, 200, 600, 1500, 4000, 10000] },
  { id: "events", cs: "Splněné události", en: "Events completed", metric: "eventClaims", tiers: [1, 2, 4, 8, 16, 32] },
  { id: "expeditions", cs: "Expedice ozvěn", en: "Echo expeditions", metric: "expeditions", tiers: [1, 3, 6, 12, 25, 50] },
  { id: "dawnbreaks", cs: "Rozbřesky", en: "Daybreaks", metric: "dawnbreaks", tiers: [1, 2, 3, 5, 8, 12] },
  { id: "sets", cs: "Kusy setů v albu", en: "Set pieces in album", metric: "setPieces", tiers: [1, 4, 8, 12, 18, 24] },
  { id: "legendary", cs: "Legendární zbraně", en: "Legendary weapons", metric: "legendary", tiers: [1, 2, 3, 4, 5, 6] },
  { id: "clickTree", cs: "Úrovně stromu klikání", en: "Click Tree levels", metric: "clickTree", tiers: [1, 5, 15, 35, 60, 88] },
  { id: "sparks", cs: "Jiskry ozvěn celkem", en: "Lifetime echo sparks", metric: "sparks", tiers: [10, 50, 150, 400, 1000, 2500] },
];


// ---------- Fáze A: Síně ozvěn ----------
export const TOWER_AFFIXES = [
  { id: "echoStorm", cs: "Bouře ozvěn", en: "Echo storm", descCs: "Ozvěny +30 % poškození, boss +15 % životů.", descEn: "Echoes +30% damage, boss +15% health.", hp: 1.15, dmg: 1, echo: 1.3, hero: 1, reward: 1 },
  { id: "brittle", cs: "Křehké zdi", en: "Brittle walls", descCs: "Boss −20 % životů, +25 % poškození.", descEn: "Boss −20% health, +25% damage.", hp: 0.8, dmg: 1.25, echo: 1, hero: 1, reward: 1 },
  { id: "comboField", cs: "Combo pole", en: "Combo field", descCs: "Aktivní klepání nabíjí combo bar dvakrát rychleji, boss +10 % životů.", descEn: "Active tapping charges the combo bar twice as fast, boss +10% health.", hp: 1.1, dmg: 1, echo: 1, hero: 1, reward: 1 },
  { id: "greedyVault", cs: "Chamtivá klenba", en: "Greedy vault", descCs: "+50 % odměn, boss +20 % životů i poškození.", descEn: "+50% rewards, boss +20% health and damage.", hp: 1.2, dmg: 1.2, echo: 1, hero: 1, reward: 1.5 },
  { id: "swiftWarden", cs: "Hbitý strážce", en: "Swift warden", descCs: "Boss útočí o 35 % rychleji.", descEn: "Boss attacks 35% faster.", hp: 1, dmg: 0.9, echo: 1, hero: 1, reward: 1.15 },
  { id: "heroTrial", cs: "Zkouška hrdiny", en: "Hero trial", descCs: "Hrdina +25 % poškození, ozvěny −15 %.", descEn: "Hero +25% damage, echoes −15%.", hp: 1.1, dmg: 1, echo: 0.85, hero: 1.25, reward: 1 },
  { id: "echoTrial", cs: "Zkouška ozvěn", en: "Echo trial", descCs: "Ozvěny +25 % poškození, hrdina −15 %.", descEn: "Echoes +25% damage, hero −15%.", hp: 1.1, dmg: 1, echo: 1.25, hero: 0.85, reward: 1 },
  { id: "ironEcho", cs: "Železná ozvěna", en: "Iron echo", descCs: "Boss +35 % životů, odměny +30 %.", descEn: "Boss +35% health, rewards +30%.", hp: 1.35, dmg: 1, echo: 1, hero: 1, reward: 1.3 },
] as const;

export const TOWER_BOSSES = [
  ["Strážce prvního patra", "Warden of the First Floor"], ["Ozvěna rytíře", "Echo of the Knight"],
  ["Matka střepů", "Mother of Shards"], ["Tichý zvoník", "Silent Bellringer"],
  ["Pán schodiště", "Lord of the Stair"], ["Dvojník krále", "King's Double"],
  ["Srdce věže", "Heart of the Tower"], ["Poslední ozvěna", "The Last Echo"],
] as const;

export const ECHO_CHALLENGES = [
  { id: "ch1", cs: "První zkouška", en: "First Trial", power: 1, time: 45, reward: 5, title: "title-echo-adept" },
  { id: "ch2", cs: "Sbor čtyř hlasů", en: "Choir of Four", power: 2.2, time: 45, reward: 9, title: "title-choirmaster" },
  { id: "ch3", cs: "Bez hrdiny", en: "Without a Hero", power: 4.5, time: 50, reward: 15, title: "title-echo-keeper" },
  { id: "ch4", cs: "Ozvěnová bouře", en: "Echo Storm", power: 9, time: 50, reward: 24, title: "title-storm-voice" },
  { id: "ch5", cs: "Síně ticha", en: "Halls of Silence", power: 18, time: 55, reward: 38, title: "title-silent-one" },
  { id: "ch6", cs: "Poslední sbor", en: "The Final Choir", power: 36, time: 60, reward: 60, title: "title-voice-of-echoes" },
] as const;

export const TITLES = [
  { id: "title-echo-adept", cs: "Adept ozvěn", en: "Echo Adept" },
  { id: "title-choirmaster", cs: "Sbormistr", en: "Choirmaster" },
  { id: "title-echo-keeper", cs: "Strážce ozvěn", en: "Echo Keeper" },
  { id: "title-storm-voice", cs: "Hlas bouře", en: "Voice of the Storm" },
  { id: "title-silent-one", cs: "Tichý", en: "The Silent One" },
  { id: "title-voice-of-echoes", cs: "Hlas ozvěn", en: "Voice of Echoes" },
  { id: "title-tower-5", cs: "Lezec věže", en: "Tower Climber" },
  { id: "title-tower-10", cs: "Strážce schodiště", en: "Stair Warden" },
  { id: "title-tower-25", cs: "Pán pater", en: "Lord of Floors" },
  { id: "title-tower-50", cs: "Vrchol ozvěn", en: "Summit of Echoes" },
  { id: "title-faction-legend", cs: "Legenda frakce", en: "Faction Legend" },
  { id: "title-pet-keeper", cs: "Strážce mazlíčků", en: "Pet Keeper" },
  { id: "title-dawnbreaker", cs: "Nositel rozbřesku", en: "Dawnbearer" },
  { id: "title-expedition-leader", cs: "Vůdce expedic", en: "Expedition Leader" },
  { id: "title-set-collector", cs: "Sběratel setů", en: "Set Collector" },
  { id: "title-legend-bearer", cs: "Nositel legendy", en: "Legend Bearer" },
] as const;

export const ECHO_ITEM_EFFECTS = [
  { id: "echoAmp", cs: "Zesílení ozvěn", en: "Echo Amplification", descCs: "Ozvěny +15 % poškození.", descEn: "Echoes deal +15% damage." },
  { id: "towerWard", cs: "Ochrana věže", en: "Tower Ward", descCs: "Ve Věži ozvěn dostáváš −12 % poškození.", descEn: "Take −12% damage in the Echo Tower." },
  { id: "comboSurge", cs: "Vlna comba", en: "Combo Surge", descCs: "Combo bar se při klepání nabíjí o 40 % rychleji.", descEn: "The combo bar charges 40% faster while tapping." },
  { id: "shardFinder", cs: "Hledač střepů", en: "Shard Finder", descCs: "+1 střep ozvěn z bossů věže a výzev.", descEn: "+1 echo shard from tower bosses and challenges." },
  { id: "echoVitality", cs: "Život ozvěn", en: "Echo Vitality", descCs: "Ozvěny mají +30 % životů ve výzvách.", descEn: "Echoes have +30% health in challenges." },
  { id: "towerBane", cs: "Zhouba věže", en: "Tower Bane", descCs: "+18 % poškození bossům věže.", descEn: "+18% damage to tower bosses." },
] as const;

export function weeklyAffixes(date = new Date()) {
  const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
  const day = d.getUTCDay() || 7;
  d.setUTCDate(d.getUTCDate() + 4 - day);
  const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
  const week = Math.ceil((((d.getTime() - yearStart.getTime()) / 86400000) + 1) / 7);
  const seed = hashSeed(d.getUTCFullYear() + "-w" + week);
  const first = TOWER_AFFIXES[seed % TOWER_AFFIXES.length]!;
  let second = TOWER_AFFIXES[(seed >> 4) % TOWER_AFFIXES.length]!;
  if (second.id === first.id) second = TOWER_AFFIXES[(seed % TOWER_AFFIXES.length + 3) % TOWER_AFFIXES.length]!;
  return { week, year: d.getUTCFullYear(), affixes: [first, second] };
}

let cachedCatalogs: Catalogs | null = null;
export function defaultCatalogs(): Catalogs {
  if (cachedCatalogs) return cachedCatalogs;
  const cats: Catalogs = {};

  cats.classes = CLASS_DEFS.map((c) =>
    ci(c.id, c.cs, c.en, c.dmg, c.interval, "class:" + c.id,
      c.descCs + ` Útok každých ${c.interval.toFixed(1)} s.`,
      c.descEn + ` Attacks every ${c.interval.toFixed(1)}s.`));
  // Schopnosti a ultimátky (1.2.0): každá má vlastní násobič, cooldown
  // a efekt podle názvu (ability-defs.ts). Hodnota = násobič zásahu,
  // hodnota 2 = cooldown v sekundách (u ultimátky platí Balance/
  // ultCooldown), parametry efektu v detailu prvku editoru. Popis
  // nese základní čísla; živé statistiky počítá UI z aktuálních statů.
  cats.abilities = CLASS_DEFS.flatMap((c) => {
    const items = (ABILITY_NAMES[c.id] ?? []).map(([cs, en], i) => {
      const def = ABILITY_DEFS[c.id]?.[i];
      const item = ci(abilityItemId(c.id, i), cs, en,
        def?.mult ?? 1, def?.cooldown ?? 20, `fx:fx-${c.id}-ab${i}`, "", "");
      item.ability = def ? { ...def.params } : undefined;
      // 2.2.0: popis schopnosti = jen krátký souhrn (×násobek · CD · efekt)
      item.descCs = abilitySummaryText(item, item.value2, "cs");
      item.descEn = abilitySummaryText(item, item.value2, "en");
      return item;
    });
    const ult = ULTIMATE_DEFS[c.id];
    if (ult) {
      const item = ci(ultimateItemId(c.id),
        `Ultimátka: ${ult.nameCs}`, `Ultimate: ${ult.nameEn}`,
        ult.def.mult, ult.def.cooldown, `fx:fx-ult-${c.id}`, "", "");
      item.ability = { ...ult.def.params };
      item.descCs = abilitySummaryText(item, 50, "cs");
      item.descEn = abilitySummaryText(item, 50, "en");
      items.push(item);
    }
    return items;
  });
  const TALENT_DEFS = [
    ["Síla", "Strength", "+4 % poškození za bod talentu.", "+4% damage per talent point."],
    ["Hbitost", "Agility", "+4 % rychlosti útoku za bod talentu.", "+4% attack speed per talent point."],
    ["Vitalita", "Vitality", "+4 % maximálních životů za bod talentu.", "+4% maximum health per talent point."],
    ["Štěstí", "Luck", "+0,04 štěstí na loot za bod talentu.", "+0.04 loot luck per talent point."],
    ["Kombo", "Combo", "+8 % clicker poškození a +2 % nabíjení comba za bod talentu.", "+8% clicker damage and +2% combo charging per talent point."],
    ["Vedení", "Leadership", "+4 % poškození ozvěn za bod talentu.", "+4% echo damage per talent point."],
  ] as const;
  cats.talents = TALENT_DEFS.map(([cs, en, descCs, descEn], i) =>
    ci("talent" + i, cs, en, 0.04, 10, "talent", descCs, descEn));

  // Combo Points (2.7.0): hodnota = body k povýšení z předchozího
  // levelu (součet přírůstků Lv 2–10 = 10 000), hodnota 2 = násobič
  // clicker poškození na tomto levelu.
  cats.comboLevels = COMBO_LEVEL_DEFS.map((d) =>
    ci(comboLevelItemId(d.level), d.nameCs, d.nameEn, d.required, d.multiplier,
      d.kind, d.descCs, d.descEn));
  // Trvalá vylepšení (1.1.0): hodnota = bonus za 1 bod z level-upu,
  // hodnota 2 = sekundární bonus (Rychlé prsty: nabíjení comba).
  // kind perm:<stat> drží význam i pro duplikáty z editoru.
  cats.levelUpgrades = PERMANENT_UPGRADE_DEFS.map((d) =>
    ci(d.id, d.nameCs, d.nameEn, d.value, d.value2, `perm:${d.stat}`,
      d.descCs, d.descEn));

  // Strom klikání (1.2.0): hodnota = efekt za úroveň, hodnota 2 =
  // základní cena v jiskrách ozvěn. kind click:<větev>:<stat> drží
  // význam i pro duplikáty z editoru.
  cats.clickTree = CLICK_NODE_DEFS.map((d) => {
    const branch = CLICK_BRANCHES.find((b) => b.id === d.branch);
    return ci(d.id, d.nameCs, d.nameEn, d.value, d.baseCost,
      `click:${d.branch}:${d.stat}`,
      `${branch?.nameCs ?? d.branch}: ${clickNodeEffectText(d, "cs")} za úroveň (max ${d.maxLevel}). Cena roste ×1,65 za úroveň, platí se jiskrami ozvěn z aktivního klepání.`,
      `${branch?.nameEn ?? d.branch}: ${clickNodeEffectText(d, "en")} per level (max ${d.maxLevel}). Cost grows ×1.65 per level, paid in echo sparks from active tapping.`);
  });

  // Zóny, nepřátelé a bossové nesou pravidla spawnování 1.3.0:
  // složení zóny, role archetypu a cyklus elita/boss přímo v popisu.
  const archetypeNames = ENEMY_ARCHETYPES.map((_, ei) => ({
    cs: ENEMY_CS[ei] ?? "", en: ENEMY_EN[ei] ?? "",
  }));
  cats.zones = ZONE_DEFS.map((z, i) => {
    const rule = ZONE_SPAWN_RULES[i]!;
    return ci(z.id, z.cs, z.en, Math.pow(3.85, i), i + 1, "zone:" + z.id,
      `Zóna ${i + 1}. ${rule.themeCs} ${zoneCompositionText(i + 1, rule.params, "cs", archetypeNames)} Mutace každou 5. zónu.`,
      `Zone ${i + 1}. ${rule.themeEn} ${zoneCompositionText(i + 1, rule.params, "en", archetypeNames)} Mutation every 5th zone.`);
  });

  cats.enemies = ZONE_DEFS.flatMap((z, zi) =>
    ENEMY_ARCHETYPES.map((arch, ei) => {
      const role = ENEMY_ROLES[arch];
      const weight = ZONE_SPAWN_RULES[zi]?.params.weights[ei] ?? 0;
      const total = (ZONE_SPAWN_RULES[zi]?.params.weights ?? [])
        .reduce((a, b) => a + b, 0) || 1;
      return ci(`${z.id}-e${ei}`, `${ZONE_ADJ_CS[zi]} ${ENEMY_CS[ei]}`, `${ZONE_ADJ_EN[zi]} ${ENEMY_EN[ei]}`,
        1 + ei * 0.12, ENEMY_INTERVALS[ei] ?? 3.4, "enemy:" + arch,
        `Nepřítel zóny ${z.cs}, role ${role.roleCs}: ${role.profileCs}. Četnost v zóně ${Math.round(weight / total * 100)} % podle pravidel spawnování.`,
        `Enemy of ${z.en}, role ${role.roleEn}: ${role.profileEn}. Zone frequency ${Math.round(weight / total * 100)}% by the spawn rules.`);
    }));
  cats.bosses = ZONE_DEFS.map((z, zi) =>
    ci(z.id + "-boss", BOSS_CS[zi] ?? "Boss", BOSS_EN[zi] ?? "Boss", 6.2, 4.4,
      "boss:" + (zi % 4),
      `Boss zóny ${z.cs}. Spawnuje se po 10 zabitích v zóně, bez enrage a časového limitu; životy ×6,2 a poškození ×1,9 proti běžnému nepříteli zóny.`,
      `Boss of ${z.en}. Spawns after 10 kills in the zone, no enrage or time limit; ×6.2 HP and ×1.9 damage vs a normal zone enemy.`));

  cats.items = SLOTS.flatMap((slot) =>
    ITEM_BASE_CS[slot].map((cs, i) =>
      ci(`${slot}-${i}`, cs, ITEM_BASE_EN[slot][i] ?? cs, 1 + i * 0.15, 0,
        "item:" + slot, SLOT_LABELS[slot].cs, SLOT_LABELS[slot].en)));
  cats.affixes = AFFIX_DEFS.map((a) => {
    const stat = HERO_STAT_DEFS.find((d) => d.id === a.stat);
    return ci(a.id, a.cs, a.en, a.base, 0, stat?.icon ?? "affix",
      `Affix předmětu: ${a.cs}. Základní hodnota ${a.base}, na lootu × náhoda × (1 + zóna × 6 %). Častěji padá na slotech: ${a.slots.map((sl) => SLOT_LABELS[sl as Slot].cs).join(", ")}. ${stat?.descCs ?? ""}`,
      `Item affix: ${a.en}. Base value ${a.base}, on loot × random × (1 + zone × 6%). Drops more often on: ${a.slots.map((sl) => SLOT_LABELS[sl as Slot].en).join(", ")}. ${stat?.descEn ?? ""}`);
  });
  // Statistiky hrdiny (1.5.0): hodnota = koeficient efektu,
  // hodnota 2 = strop, kind = ikona. Název i popis jdou přepsat
  // a projeví se v inventáři, detailu předmětu i wiki.
  cats.heroStats = HERO_STAT_DEFS.map((d) => {
    const group = HERO_STAT_GROUPS.find((g) => g.id === d.group);
    return ci("stat-" + d.id, d.cs, d.en, d.coef, d.cap, d.icon,
      `${group?.cs ?? ""}. ${d.descCs}`,
      `${group?.en ?? ""}. ${d.descEn}`);
  });
  cats.rarities = RARITIES.map((r, i) =>
    ci(r.id, r.cs, r.en, r.mult, r.affixes, "rarity",
      `Násobek síly ×${r.mult}, ${r.affixes} affixů. Označení: drahokam v rohu dlaždice a ${i + 1} ${i === 0 ? "tečka" : i < 4 ? "tečky" : "teček"} dole; rámeček je neutrální${r.id === "legendary" ? ", zlatá záře" : r.id === "echo" ? ", tyrkysová záře" : ""}.`,
      `Power multiplier ×${r.mult}, ${r.affixes} affixes. Marking: corner gem and ${i + 1} dot${i === 0 ? "" : "s"} at the bottom; neutral frame${r.id === "legendary" ? ", golden glow" : r.id === "echo" ? ", teal glow" : ""}.`));
  cats.loot = ZONE_DEFS.map((z, i) =>
    ci(z.id + "-loot", `Loot: ${z.cs}`, `Loot: ${z.en}`, 0.14 + i * 0.008, 0.02 + i * 0.004,
      "loot", "Šance na loot / vzácnější loot.", "Loot chance / rarer loot chance."));

  cats.constellation = BRANCHES.flatMap((b, bi) =>
    Array.from({ length: 15 }, (_, i) =>
      ci(`${b.id}-${i}`, `${b.cs} ${i + 1}`, `${b.en} ${i + 1}`,
        b.stat === "spd" ? 0.03 : 0.08, Math.ceil(2 * Math.pow(1.45, i) * (1 + bi * 0.2)),
        "node:" + b.id, `Větev ${b.cs}, uzel ${i + 1}.`, `${b.en} branch, node ${i + 1}.`)));

  cats.achievements = ACH_TEMPLATES.flatMap((t) =>
    t.tiers.map((tier, i) =>
      ci(`${t.id}-${i}`, `${t.cs} ${["I", "II", "III", "IV", "V", "VI"][i]}`, `${t.en} ${["I", "II", "III", "IV", "V", "VI"][i]}`,
        tier, [1, 2, 3, 4, 6, 9][i] ?? 1, "achievement:" + t.metric, `Dosáhni ${tier}.`, `Reach ${tier}.`)));

  cats.currencies = [
    ci("gold", "Zlato", "Gold", 1, 0, "currency:gold", "Měna běhu z nepřátel a bossů. Platí vylepšení hrdiny, schopnosti a obchod; při prestige se resetuje.", "Run currency from enemies and bosses. Pays for hero upgrades, abilities and the shop; resets at prestige."),
    ci("dust", "Prach", "Dust", 1, 0, "currency:dust", "Z rozkladu lootu a obchodu. Platí vylepšování předmětů (+1, +2 …).", "From salvaging loot and the shop. Pays for item upgrades (+1, +2 …)."),
    ci("crystals", "Krystaly", "Crystals", 1, 0, "currency:crystals", "Z bossů a obchodu. Platí překování (reforging) affixů předmětů.", "From bosses and the shop. Pays for reforging item affixes."),
    ci("shards", "Střepy času", "Time shards", 1, 0, "currency:shards", "Z prestige běhů. Platí uzly souhvězdí; Rozbřesk je resetuje.", "From prestige runs. Pays for constellation nodes; Daybreak resets them."),
    ci("cores", "Sluneční jádra", "Solar cores", 1, 0, "currency:cores", "Ze Zatmění po 10 prestige. 5 jader odemkne Rozbřesk.", "From Eclipse after 10 prestiges. 5 cores unlock Daybreak."),
    ci("echoShards", "Střepy ozvěn", "Echo shards", 1, 0, "currency:echoShards", "Z bossů, věže, výzev, expedic a obchodu. Platí vylepšení ozvěn.", "From bosses, tower, challenges, expeditions and the shop. Pays for echo upgrades."),
    ci("dawnCrystals", "Úsvitné krystaly", "Dawn crystals", 1, 0, "currency:dawnCrystals", "Z Rozbřesku. Platí uzly stromu úsvitu, které zůstávají napořád.", "From Daybreak. Pays for Dawn Tree nodes, which stay forever."),
    ci("sparks", "Jiskry ozvěn", "Echo sparks", 1, 0, "currency:sparks", "Z aktivního klepání: 1 za každých 20 klepnutí a 5× nový level za povýšení comba. Platí uzly stromu klikání; přežijí prestige, Zatmění i Rozbřesk a mimo hru nevznikají.", "From active tapping: 1 per 20 taps and 5× the new level per combo level-up. Pays for Click Tree nodes; survives prestige, Eclipse and Daybreak and never accrues away from the game."),
    ci("essence", "Esence schopností", "Ability essence", 1, 0, "currency:echoShards", "Z elit (+2) a bossů (+6) při aktivním hraní. Platí tvorbu vlastních schopností v dílně; rozebrání vrátí 60 %. Mimo hru nevzniká.", "From elites (+2) and bosses (+6) during active play. Pays for creating custom abilities in the workshop; dismantling refunds 60%. Never accrues away from the game."),
    ...MATERIALS.map((m) => ci(m.id, m.nameCs, m.nameEn, 1, 0, m.iconKind,
      `${m.descCs} Pásmo: ${m.zonesCs}. Padá z nepřátel (35 % +1, elita 2, boss 5) a z rozebírání předmětů daného pásma.`,
      `${m.descEn} Band: ${m.zonesEn}. Drops from enemies (35% +1, elite 2, boss 5) and from salvaging items of the band.`)),
  ];

  cats.texts = [
    ci("gameTitle", "Ozvěny pixelového království", "Echoes of the Pixel Kingdom", 0, 0, "text"),
    ci("fight", "Boj", "Fight", 0, 0, "text"),
    ci("hero", "Hrdina", "Hero", 0, 0, "text"),
    ci("echoes", "Ozvěny", "Echoes", 0, 0, "text"),
    ci("bag", "Batoh", "Bag", 0, 0, "text"),
    ci("constellation", "Souhvězdí", "Constellation", 0, 0, "text"),
    ci("more", "Více", "More", 0, 0, "text"),
  ];

  // Každý útok a každá schopnost má vlastní FX efekt (fx-defs.ts).
  // Hodnota = počet částic, hodnota 2 = trvání v sekundách, seed = varianta assetu.
  cats.fx = FX_DEFS.map((fx) => {
    let nameCs = fx.nameCs;
    let nameEn = fx.nameEn;
    const abilityMatch = /^fx-(.+)-ab(\d)$/.exec(fx.id);
    const attackMatch = /^fx-(?:attack|ult)-(.+)$/.exec(fx.id);
    const bossMatch = /^fx-boss-z(\d+)$/.exec(fx.id);
    const towerMatch = /^fx-tower-boss-(\d+)$/.exec(fx.id);
    const petMatch = /^fx-(pet-z\d+)$/.exec(fx.id);
    const legMatch = /^fx-(leg-[a-z]+)$/.exec(fx.id);
    if (abilityMatch) {
      const names = ABILITY_NAMES[abilityMatch[1] ?? ""]?.[Number(abilityMatch[2])];
      if (names) { nameCs = "FX: " + names[0]; nameEn = "FX: " + names[1]; }
    } else if (attackMatch) {
      const cls = CLASS_DEFS.find((c) => c.id === attackMatch[1]);
      if (cls) {
        const ult = fx.id.startsWith("fx-ult-");
        nameCs = (ult ? "FX ultimátka: " : "FX útok: ") + cls.cs;
        nameEn = (ult ? "FX ultimate: " : "FX attack: ") + cls.en;
      }
    } else if (bossMatch) {
      const zi = Number(bossMatch[1]) - 1;
      nameCs = "FX boss: " + (BOSS_CS[zi] ?? fx.nameCs);
      nameEn = "FX boss: " + (BOSS_EN[zi] ?? fx.nameEn);
    } else if (petMatch) {
      const pet = PET_DEFS.find((x) => x.id === petMatch[1]);
      if (pet) { nameCs = "FX mazlíček: " + pet.cs; nameEn = "FX pet: " + pet.en; }
    } else if (legMatch) {
      const leg = LEGENDARY_WEAPONS.find((w) => w.id === legMatch[1]);
      if (leg) { nameCs = "FX legendární zbraň: " + leg.cs; nameEn = "FX legendary weapon: " + leg.en; }
    } else if (towerMatch) {
      const names = TOWER_BOSSES[Number(towerMatch[1])];
      if (names) { nameCs = "FX boss věže: " + names[0]; nameEn = "FX tower boss: " + names[1]; }
    }
    return {
      ...ci(fx.id, nameCs, nameEn, fx.particles, fx.duration, "fx:" + fx.id, fx.descCs, fx.descEn),
      fx: fxParamsOf(fx),
    };
  });

  cats.balance = [
    ci("enemyHpBase", "Základní životy nepřítele", "Enemy base HP", 300, 0, "balance", "Životy prvního nepřítele zóny 1.", "HP of the first zone-1 enemy."),
    ci("enemyHpGrowth", "Růst životů v zóně", "HP growth in zone", 1.12, 0, "balance", "Násobek životů za každé zabití v zóně.", "HP multiplier per kill inside a zone."),
    ci("enemyDmgBase", "Základní poškození nepřítele", "Enemy base damage", 13, 0, "balance", "Poškození jednoho zásahu v zóně 1.", "Damage per hit in zone 1."),
    ci("enemyDmgGrowth", "Růst poškození v zóně", "Damage growth in zone", 1.10, 0, "balance"),
    ci("eliteHpMult", "Elita: násobek životů", "Elite HP multiplier", 3.0, 0, "balance"),
    ci("eliteDmgMult", "Elita: násobek poškození", "Elite damage multiplier", 1.6, 0, "balance"),
    ci("bossDmgMult", "Boss: násobek poškození", "Boss damage multiplier", 1.9, 0, "balance", "Násobek životů bosse je v kategorii Bossové.", "Boss HP multiplier lives in the Bosses category."),
    ci("goldBase", "Základní zlato", "Base gold", 9, 0, "balance"),
    ci("xpBase", "Základní zkušenosti", "Base XP", 13, 0, "balance"),
    ci("lootChance", "Šance na loot", "Loot chance", 0.14, 0, "balance"),
    ci("healOnKill", "Léčení po zabití", "Heal on kill", 0.03, 0, "balance", "Podíl max. životů po zabití nepřítele.", "Fraction of max HP healed per kill."),
    ci("hardcoreHpMult", "Hardcore: životy nepřátel ×", "Hardcore enemy HP ×", 3.0, 0, "balance"),
    ci("hardcoreDmgMult", "Hardcore: poškození nepřátel ×", "Hardcore enemy damage ×", 2.1, 0, "balance"),
    ci("hardcoreBossHpMult", "Hardcore: životy bossů navíc ×", "Hardcore boss HP extra ×", 1.45, 0, "balance"),
    ci("hardcoreBossDmgMult", "Hardcore: poškození bossů navíc ×", "Hardcore boss damage extra ×", 1.3, 0, "balance"),
    ci("hardcoreRewardMult", "Hardcore: odměny ×", "Hardcore rewards ×", 1.5, 0, "balance", "Zlato, XP a další odměny na hardcore.", "Gold, XP and other rewards on hardcore."),
    ci("hardcoreDeathGoldLoss", "Hardcore: ztráta zlata při smrti", "Hardcore death gold loss", 0.30, 0, "balance", "Podíl zlata ztracený při smrti.", "Fraction of gold lost on death."),
    ci("activeProgressOnly", "Progres jen při aktivní hře", "Progress only while playing", 1, 0, "balance",
      "Žádný offline progres: boj, odměny, cooldowny i expedice běží jen při zapnuté hře v popředí. Po zavření nebo skrytí hry se čas zastaví a po návratu se nic nedopočítává; uložený postup zůstává přesně jak byl.",
      "No offline progress: combat, rewards, cooldowns and expeditions run only while the game is open in the foreground. Closing or hiding the game stops its clock and nothing is caught up on return; saved progress stays exactly as it was."),
    ci("prestigeZone", "Prestige od zóny", "Prestige from zone", 5, 0, "balance"),
    ci("eclipsePrestiges", "Zatmění po prestige", "Eclipse after prestiges", 10, 0, "balance"),
    ci("daybreakCoreReq", "Rozbřesk: potřebná sluneční jádra", "Daybreak: solar cores required", 5, 0, "balance", "Rozbřesk resetuje jádra, souhvězdí a střepy za úsvitné krystaly.", "Daybreak resets cores, constellation and shards for dawn crystals."),
    ci("expeditionRewardMult", "Expedice: násobek odměn", "Expeditions: reward multiplier", 1, 0, "balance"),
    ci("setDropChance", "Šance na kus setu (elita/boss)", "Set piece drop chance (elite/boss)", 0.16, 0, "balance", "Jen epický a lepší loot od zóny 4.", "Epic and better loot only, from zone 4."),
    ci("clickDamageFraction", "Clicker poškození (podíl zásahu)", "Clicker damage (hit fraction)", 0.012, 0, "balance",
      "Základní poškození jednoho klepnutí jako podíl zásahu hrdiny před combo násobičem a click bonusy. Na combo Lv 10 je to ×10.",
      "Base damage of one tap as a fraction of the hero hit, before the combo multiplier and click bonuses. Combo Lv 10 makes it ×10."),
    ci("ultCooldown", "Ultimátka: cooldown (s)", "Ultimate cooldown (s)", 50, 0, "balance",
      "Ultimátka běží jen na vlastním cooldownu jako ostatní schopnosti; klepání ji nenabíjí. Cooldown ubíhá jen aktivním hraním.",
      "The ultimate runs only on its own cooldown like other abilities; tapping does not charge it. The cooldown passes only while actively playing."),
    ci("comboChargeCap", "Combo: strop nabíjení za klepnutí", "Combo: charge cap per tap", 4, 0, "balance",
      "Nejvíce Combo Points za jedno klepnutí po všech bonusech a mutacích (základní klepnutí = 1 bod).",
      "Maximum Combo Points per tap after all bonuses and mutations (a base tap = 1 point)."),
    ci("bagCapacity", "Batoh: základní počet slotů", "Bag: base slots", 64, 0, "balance",
      "Základní kapacita batohu je 64 slotů (8×8). Budoucí upgrady přidají bonusové sloty. Když je batoh plný, nový běžný loot se rovnou rozebere na prach a úlomky a hra to řekne; legendární, ozvěnové a setové kusy se nikdy neztratí.",
      "Base bag capacity is 64 slots (8×8). Future upgrades add bonus slots. When the bag is full, new common loot is salvaged into dust and shards right away and the game says so; legendary, echo and set pieces are never lost."),
    ci("comboGraceSec", "Combo: klid před klesáním (s)", "Combo: idle grace before decay (s)", 4, 0, "balance",
      "Když hráč tolik sekund neklepne na nepřítele, Combo Points začnou klesat. Klesání běží jen aktivním hraním, nikdy offline.",
      "If the player does not tap the enemy for this many seconds, Combo Points start decaying. Decay runs only during active play, never offline."),
    ci("comboDecayPerSec", "Combo: klesání (bodů/s)", "Combo: decay (points/s)", 5, 0, "balance",
      "Základní rychlost klesání Combo Points po klidové době: 5 bodů za sekundu. Level i násobič kliku klesají s body; Combo Max je Lv 10 = 10 000 bodů.",
      "Base Combo Points decay rate after the grace period: 5 points per second. Level and tap multiplier fall with the points; Combo Max is Lv 10 = 10,000 points."),
    ci("staffComboCharge", "Hůl: bonus nabíjení comba", "Staff: combo charge bonus", 0.10, 0, "balance",
      "Hůl v ruce: aktivní klepání nabíjí combo o tento podíl rychleji.",
      "Staff in hand: active tapping charges combo faster by this fraction."),
    ci("hammerComboCharge", "Kladivo: bonus nabíjení comba", "Hammer: combo charge bonus", 0.20, 0, "balance",
      "Kladivo v ruce: aktivní klepání nabíjí combo o tento podíl rychleji.",
      "Hammer in hand: active tapping charges combo faster by this fraction."),
    ci("clickSparkEveryTaps", "Jiskry: klepnutí na 1 jiskru", "Sparks: taps per spark", 20, 0, "balance",
      "Strom klikání: každých tolik aktivních klepnutí na nepřítele dá 1 jiskru ozvěn.",
      "Click Tree: every this many active taps on the enemy grants 1 echo spark."),
    ci("clickSparkComboLevel", "Jiskry: za povýšení comba × level", "Sparks: per combo level-up × level", 5, 0, "balance",
      "Strom klikání: povýšení comba dá tolik jisker ozvěn násobeno novým combo levelem.",
      "Click Tree: a combo level-up grants this many echo sparks times the new combo level."),
    ci("nameplateScale", "Popisky nad postavou: velikost", "Nameplates: size scale", 1, 0, "balance",
      "Měřítko popisků HP a attack cooldownu nad hrdinou, ozvěnami a nepřítelem (0,7–1,6). Vypnout jdou v nastavení.",
      "Scale of the HP and attack-cooldown nameplates above hero, echoes and enemy (0.7–1.6). Can be turned off in settings."),
    ci("nameplateOpacity", "Popisky nad postavou: krytí pozadí", "Nameplates: background opacity", 0.72, 0, "balance",
      "Krytí tmavého pozadí popisků nad postavou (0–0,9), aby čísla šla přečíst proti aréně.",
      "Opacity of the dark nameplate background (0–0.9) so numbers stay readable against the arena."),
  ];

  cats.towerBosses = TOWER_BOSSES.map(([cs, en], i) =>
    ci("tower-boss-" + i, cs, en, 1 + i * 0.3, 4.2 + (i % 3) * 0.2, "boss:" + (i % 4),
      "Boss Věže ozvěn, mutace se střídá po patrech.", "Echo Tower boss; mutation rotates by floor."));
  cats.towerAffixes = TOWER_AFFIXES.map((a) =>
    ci(a.id, a.cs, a.en, a.hp, a.dmg, "icon:tower", a.descCs, a.descEn));
  cats.echoChallenges = ECHO_CHALLENGES.map((c) =>
    ci(c.id, c.cs, c.en, c.power, c.time, "icon:challenge",
      "Bojují jen ozvěny bez hrdiny. Odměna " + c.reward + " střepů ozvěn a titul.",
      "Echoes fight without the hero. Reward " + c.reward + " echo shards and a title."));
  cats.echoItems = ECHO_ITEM_EFFECTS.map((e) =>
    ci(e.id, e.cs, e.en, 1, 0, "item:ring", e.descCs, e.descEn));
  cats.titles = TITLES.map((tt) =>
    ci(tt.id, tt.cs, tt.en, 0, 0, "icon:title", "Titul do sbírky z výzev, věže a dalších milníků.", "A collectible title from challenges, the tower and other milestones."));

  // Postupné odemykání (0.5.0): hodnota = práh podmínky (úroveň/zóna/
  // prestige/zabití podle prvku), popis = text v detailu zámku i popupu.
  cats.unlocks = UNLOCK_DEFS.map((u) =>
    ci(u.id, u.nameCs, u.nameEn, u.threshold, 0, u.icon, u.descCs, u.descEn));
  // Kroky interaktivního tutoriálu: název a text karty, hodnota = pořadí.
  cats.tutorial = TUTORIAL_STEPS.map((step, i) =>
    ci("tut-" + step.id, step.titleCs, step.titleEn, i, step.goal ?? 0,
      step.icon, step.bodyCs, step.bodyEn));
  // Plán do verze 1.0: hodnota = stav (0 plánováno, 1 aktuální, 2 hotovo),
  // popis = položky verze, každá na vlastním řádku.
  cats.roadmap = ROADMAP.map((entry) =>
    ci("roadmap-" + entry.version, `${entry.version} – ${entry.titleCs}`,
      `${entry.version} – ${entry.titleEn}`,
      entry.status === "done" ? 2 : entry.status === "current" ? 1 : 0, 0,
      "icon:album",
      entry.itemsCs.map((item) => "• " + item).join("\n"),
      entry.itemsEn.map((item) => "• " + item).join("\n")));

  // Živý svět (0.6.0): události, frakce, frakční obchod, mazlíčci, vejce.
  // Události: hodnota = síla efektu, hodnota 2 = cíl bodů za týden.
  cats.events = [
    ...WEEKLY_EVENTS.map((e) =>
      ci(e.id, e.cs, e.en, e.strength, e.goal, "event:" + e.id, e.descCs, e.descEn)),
    ...SEASONAL_EVENTS.map((e) =>
      ci(e.id, e.cs, e.en, e.strength, 0, "event:" + e.id, e.descCs, e.descEn)),
  ];
  // Frakce: hodnota = reputace za zabití v zóně, hodnota 2 = bonus za hodnost.
  cats.factions = FACTION_DEFS.map((f) =>
    ci(f.id, f.cs, f.en, 1, 0.02, "faction:" + f.id,
      f.descCs + ` Frakce zóny ${f.zone}.`, f.descEn + ` Faction of zone ${f.zone}.`));
  // Frakční obchod: hodnota = základní cena, hodnota 2 = potřebná hodnost.
  cats.factionOffers = FACTION_OFFERS.map((o) =>
    ci(o.id, o.cs, o.en, o.basePrice, o.rank, o.kind, o.descCs, o.descEn));
  // Mazlíčci: hodnota = podíl poškození hrdiny, hodnota 2 = interval útoku.
  cats.pets = PET_DEFS.map((pet) =>
    ci(pet.id, pet.cs, pet.en, pet.dmgFrac, pet.interval, "pet:" + pet.id,
      pet.descCs + " Pasivka: " + pet.passiveCs + ". Vlastní FX efekt: fx-" + pet.id + ".",
      pet.descEn + " Passive: " + pet.passiveEn + ". Own FX effect: fx-" + pet.id + "."));
  // Vejce: hodnota = šance, že boss zóny vejce upustí.
  cats.eggs = PET_DEFS.map((pet) =>
    ci("egg-" + pet.id, "Vejce: " + pet.cs, "Egg: " + pet.en, pet.eggChance, pet.zone,
      "egg:" + pet.id,
      `Vejce mazlíčka zóny ${pet.zone}. Vylíhne se v panelu Mazlíčci.`,
      `Egg of the zone ${pet.zone} pet. Hatch it in the Pets panel.`));

  // Rozbřesk (0.7.0): strom úsvitu, expedice, sety, legendární zbraně.
  // Strom: hodnota = cena v úsvitných krystalech, hodnota 2 = velikost bonusu.
  cats.dawnTree = DAWN_NODES.map((n) =>
    ci(n.id, n.cs, n.en, n.cost, n.amount, "dawn:" + n.id,
      n.descCs + ` Větev stromu úsvitu.`, n.descEn + ` Dawn Tree branch.`));
  // Expedice: hodnota = trvání v sekundách, hodnota 2 = násobek odměn.
  cats.expeditions = EXPEDITIONS.map((e) =>
    ci(e.id, e.cs, e.en, e.durationSec, e.rewardMult, "expedition:" + e.id,
      e.descCs + ` Doporučená zóna ${e.zone}.`, e.descEn + ` Recommended zone ${e.zone}.`));
  // Sety: hodnota = bonus za 2 kusy, hodnota 2 = bonus za 4 kusy.
  cats.sets = ITEM_SETS.map((st) =>
    ci(st.id, st.cs, st.en, st.bonus2.amount, st.bonus4.amount, "set:" + st.id,
      `${st.descCs} 2 kusy: ${st.bonus2.cs}. 4 kusy: ${st.bonus4.cs}.`,
      `${st.descEn} 2 pieces: ${st.bonus2.en}. 4 pieces: ${st.bonus4.en}.`));
  // Kusy setů: hodnota = násobek síly kusu.
  cats.setPieces = ITEM_SETS.flatMap((st) =>
    st.pieces.map((piece) =>
      ci(piece.id, piece.cs, piece.en, 1.15, 0, "item:" + piece.slot,
        `${st.cs} · ${SLOT_LABELS[piece.slot].cs}. 2 kusy: ${st.bonus2.cs}. 4 kusy: ${st.bonus4.cs}.`,
        `${st.en} · ${SLOT_LABELS[piece.slot].en}. 2 pieces: ${st.bonus2.en}. 4 pieces: ${st.bonus4.en}.`)));
  // Legendární zbraně: hodnota = cíl mise, hodnota 2 = násobek síly.
  cats.legendaryWeapons = LEGENDARY_WEAPONS.map((w) =>
    ci(w.id, w.cs, w.en, w.target, w.powerMult, "legendary:" + w.id,
      `${w.descCs} Mise: ${w.missionCs} Efekt: ${w.effect.cs}. Vlastní FX efekt: fx-${w.id}.`,
      `${w.descEn} Mission: ${w.missionEn} Effect: ${w.effect.en}. Own FX effect: fx-${w.id}.`));


  // Nový grafický balík + hrdina z vrstev (0.8.0): gemy, generátor
  // postavy, vrstvy equipu a kombinace zbraň + gem určující třídu.
  cats.gems = GEM_DEFS.map((g, i) =>
    ci(g.id, g.cs, g.en, 1 + i * 0.05, i, "gem:" + g.id, g.descCs, g.descEn));
  cats.heroGenerator = [
    ...BODY_NAMES.cs.map((cs, i) => ci("body-" + i, "Tělo: " + cs, "Body: " + BODY_NAMES.en[i], i, 0, "icon:hero", "Stavba základní postavy z generátoru.", "Base character build from the generator.")),
    ...SKIN_TONES.map((c, i) => ci("skin-" + i, "Tón pleti " + (i + 1), "Skin tone " + (i + 1), i, 0, "icon:hero", "Barva pleti základní postavy: " + c, "Base character skin tone: " + c)),
    ...HAIR_NAMES.cs.map((cs, i) => ci("hair-" + i, "Vlasy: " + cs, "Hair: " + HAIR_NAMES.en[i], i, 0, "icon:hero", "Účes základní postavy (helma ho překryje).", "Base character hairstyle (a helm covers it).")),
    ...HAIR_COLORS.map((c, i) => ci("hairColor-" + i, "Barva vlasů " + (i + 1), "Hair color " + (i + 1), i, 0, "icon:hero", "Barva vlasů: " + c, "Hair color: " + c)),
    ...FACE_NAMES.cs.map((cs, i) => ci("face-" + i, "Obličej: " + cs, "Face: " + FACE_NAMES.en[i], i, 0, "icon:hero", "Oči a ústa základní postavy.", "Base character eyes and mouth.")),
    ...ACCENT_COLORS.map((c, i) => ci("accent-" + i, "Akcent oděvu " + (i + 1), "Outfit accent " + (i + 1), i, 0, "icon:hero", "Barva základního oděvu: " + c, "Base outfit color: " + c)),
  ];
  cats.equipLayers = SLOTS.map((slot, i) =>
    ci("layer-" + slot, "Vrstva: " + SLOT_LABELS[slot].cs, "Layer: " + SLOT_LABELS[slot].en,
      i, 0, "item:" + slot,
      "Nasazený předmět slotu " + SLOT_LABELS[slot].cs + " se kreslí jako vrstva na základní postavě (stejný asset jako v batohu a na zemi).",
      "The equipped " + SLOT_LABELS[slot].en + " item is drawn as a layer on the base character (same asset as in the bag and on the ground)."));
  cats.classCombos = CLASS_COMBOS.flatMap((row, w) =>
    row.map((classId, g) => {
      const cls = CLASS_DEFS.find((c) => c.id === classId);
      const gem = GEM_DEFS[g]!;
      const canonical = STARTER_COMBOS[classId]?.weaponBase === w && STARTER_COMBOS[classId]?.gemIdx === g;
      return ci(`combo-${w}-${g}`,
        `${WEAPON_TYPE_NAMES.cs[w]} + ${gem.cs} → ${cls?.cs ?? classId}`,
        `${WEAPON_TYPE_NAMES.en[w]} + ${gem.en} → ${cls?.en ?? classId}`,
        w, g, "gem:" + gem.id,
        (canonical ? "Kanonická kombinace třídy. " : "") +
          "Kombinace zbraně a gemu určuje třídu a sadu schopností.",
        (canonical ? "The class's canonical combo. " : "") +
          "The weapon + gem combo sets the class and ability set.");
    }));


  cats.weapons = WEAPON_ATTACKS.map((w, i) => ({
    ...ci("weapon-" + w.id, w.cs + " – " + w.kindCs, w.en + " – " + w.kindEn,
      w.eliteMult, w.critBonus, "item:weapon:" + i + ":epic",
      w.descCs + " Vlastní FX efekt: fx-weapon-" + w.id + ", kritický: fx-weapon-" + w.id + "-crit.",
      w.descEn + " Own FX effect: fx-weapon-" + w.id + ", crit: fx-weapon-" + w.id + "-crit."),
    attack: { secondHit: w.secondHit },
  }));
  cats.weaponProgression = [
    ...WEAPON_EVOLUTIONS.map((e) =>
      ci("evolution-" + e.stage, "Evoluce: " + e.cs, "Evolution: " + e.en, e.level, e.stage,
        "fx:fx-weapon-evolve",
        "Zbraň se evolvuje na úrovni " + e.level + " (XP za zabití v ruce). Evoluce přidává poškození a soket.",
        "The weapon evolves at level " + e.level + " (XP from kills while wielded). Evolution adds damage and a socket.")),
    ci("weapon-level", "Úroveň zbraně", "Weapon level", 40, 12, "icon:sword",
      "Max. úroveň 40; XP za zabití (2 / elita 8 / boss 25), +2 % poškození za úroveň.",
      "Max level 40; XP per kill (2 / elite 8 / boss 25), +2% damage per level."),
    ci("weapon-mastery", "Mistrovství druhu zbraně", "Weapon type mastery", 20, 20, "icon:trophy",
      "Každý druh zbraně má vlastní mistrovství (max 20): +1,5 % poškození a +0,2 % kritické šance za úroveň.",
      "Each weapon type has its own mastery (max 20): +1.5% damage and +0.2% crit chance per level."),
    ci("weapon-sockets", "Sokety zbraně", "Weapon sockets", 3, 1, "gem:opal",
      "1 soket pro gem, +1 od epické rarity, +1 od runové evoluce. Každý soket navíc zesiluje bonus gemu o polovinu.",
      "1 gem socket, +1 from epic rarity, +1 from runed evolution. Each extra socket strengthens the gem bonus by half."),
    ci("combo-abilities", "Schopnosti podle kombinace", "Abilities by combo", 48, 4, "icon:echoes",
      "48 kombinací zbraň + gem; každá určuje třídu a její sadu 4 schopností. Objevené kombinace se zapisují u hrdiny.",
      "48 weapon + gem combos; each sets the class and its set of 4 abilities. Discovered combos are recorded on the hero."),
  ];
  cats.gemProgression = [
    ci("gem-merge", "Slučování gemů", "Gem merging", 3, 5, "fx:fx-gem-socket",
      "3 gemy stejné rodiny a stupně se sloučí do stupně +1 (max 5). Sloučení v batohu tlačítkem gemu.",
      "3 gems of the same family and tier merge into tier +1 (max 5). Merge in the bag with the gem button."),
    ci("gem-tier", "Stupeň gemu", "Gem tier", 5, 1, "gem:ruby",
      "Každý stupeň gemu přidává +6 % poškození (zesílené sokety zbraně) a bonus rodiny gemu.",
      "Each gem tier adds +6% damage (amplified by weapon sockets) plus the gem family bonus."),
    ...GEM_DEFS.map((g) =>
      ci("gem-family-" + g.id, "Rodina: " + g.cs, "Family: " + g.en, 1, 0, "gem:" + g.id,
        g.descCs, g.descEn)),
  ];

  // Hudba a zvukové efekty (0.9.0): původní procedurální skladby a
  // efekty syntetizované přes WebAudio (audio-defs.ts + audio.ts).
  // Hudba: hodnota = tempo BPM, hodnota 2 = základní tón MIDI.
  // SFX: hodnota = základní frekvence Hz, hodnota 2 = trvání v sekundách.
  // Varianta assetu (seed) posouvá ladění; náhled je přímo v editoru.
  cats.music = MUSIC_DEFS.map((m) =>
    ci(m.id, m.cs, m.en, m.bpm, m.rootMidi, m.kind,
      m.descCs + " Tempo (hodnota) a základní tón MIDI (hodnota 2) jdou přepsat; náhled přehraje 8 s skladby.",
      m.descEn + " Tempo (value) and root MIDI note (value 2) are editable; preview plays 8 s of the track."));
  cats.sfx = SFX_DEFS.map((d) => ({
    ...ci(d.id, d.cs, d.en, d.freq, d.dur, d.kind,
      d.descCs + " Frekvence Hz (hodnota), trvání s (hodnota 2), vlna, skluz, šum, stereo, ozvěna i detune jdou přepsat; náhled efekt přehraje.",
      d.descEn + " Frequency Hz (value), duration s (value 2), wave, slide, noise, stereo, echo and detune are editable; preview plays the effect."),
    audio: audioParamsOf(d),
  }));

  // Web a wiki + rekordy (1.0.0): texty oficiální webové stránky hry
  // (přehled funkcí, návody) a definice rekordů hráče pro web.
  // Web: hodnota = pořadí zobrazení; druh prvku (kind) drží ikonu a typ
  // (feature/guide/hero) v id přes prefix popisu – typ je v hodnotě 2
  // (0 hero, 1 feature, 2 guide), ikona v kind.
  cats.web = WEB_DEFS.map((w, i) =>
    ci(w.id, w.cs, w.en, i, w.kind === "hero" ? 0 : w.kind === "feature" ? 1 : 2,
      w.icon,
      w.descCs + "\n• " + w.pointsCs.split("|").join("\n• "),
      w.descEn + "\n• " + w.pointsEn.split("|").join("\n• ")));
  // Rekordy: hodnota = pořadí zobrazení, hodnota 2 = 1 znamená žebříček.
  cats.records = RECORD_DEFS.map((r, i) =>
    ci("record-" + r.id, r.cs, r.en, i, r.leaderboard ? 1 : 0, r.icon,
      r.descCs, r.descEn));

  // Pravidla království (1.3.0): grafický manuál, pravidla schopností
  // a spawnování jako editorové kategorie. Definice žijí v
  // rules-defs.ts; editor je ukazuje s náhledem vzorového assetu a
  // spawn parametry i rozpočty schopností jdou upravit – změny se
  // projeví ve hře a validátoru okamžitě.
  cats.assetRules = ASSET_RULES.map((rule) => {
    const item = ci("asset-" + rule.id, rule.nameCs, rule.nameEn,
      rule.sizePx, rule.grid, rule.exampleKind,
      assetRuleText(rule, "cs") + "\nŠablona generování: " + assetPromptTemplate(rule, "cs"),
      assetRuleText(rule, "en") + "\nGeneration template: " + assetPromptTemplate(rule, "en"));
    item.seed = rule.exampleSeed;
    return item;
  });
  cats.abilityRules = [
    ...ABILITY_SLOT_RULES.map((rule) =>
      ci(rule.id, rule.nameCs, rule.nameEn, rule.dpsCap, rule.cdMax, "fx:fx-crit",
        `Rozpočet slotu: násobek ×${rule.multMin}–×${rule.multMax}, cooldown ${rule.cdMin}–${rule.cdMax} s, DPS strop ${rule.dpsCap} (hodnota = DPS strop, hodnota 2 = max. cooldown – validátor v editoru je čte). Role: ${rule.roleCs}. ${ABILITY_RULES_TEXT.templateCs} ${ABILITY_RULES_TEXT.synergyCs}`,
        `Slot budget: multiplier ×${rule.multMin}–×${rule.multMax}, cooldown ${rule.cdMin}–${rule.cdMax}s, DPS cap ${rule.dpsCap} (value = DPS cap, value 2 = max cooldown – the editor validator reads them). Role: ${rule.roleEn}. ${ABILITY_RULES_TEXT.templateEn} ${ABILITY_RULES_TEXT.synergyEn}`)),
    ci("ability-effect-caps", "Stropy vedlejších efektů", "Secondary effect caps",
      0, 0, "fx:fx-hit",
      Object.entries(ABILITY_EFFECT_CAPS).map(([effect, cap]) =>
        `${ABILITY_EFFECT_LABELS[effect as keyof typeof ABILITY_EFFECT_LABELS].cs}: velikost ≤ ${cap.amountMax}, trvání ≤ ${cap.durationMax} s – ${cap.noteCs}`).join("; ") + ".",
      Object.entries(ABILITY_EFFECT_CAPS).map(([effect, cap]) =>
        `${ABILITY_EFFECT_LABELS[effect as keyof typeof ABILITY_EFFECT_LABELS].en}: amount ≤ ${cap.amountMax}, duration ≤ ${cap.durationMax}s – ${cap.noteEn}`).join("; ") + "."),
  ];
  cats.spawnRules = ZONE_SPAWN_RULES.map((rule) => {
    const z = ZONE_DEFS[rule.zone - 1]!;
    const item = ci(`spawn-z${rule.zone}`,
      `Spawnování: ${z.cs}`, `Spawning: ${z.en}`,
      Math.round(rule.params.specialChance * 100), rule.params.eliteKill,
      "zone:" + z.id,
      `${rule.themeCs} ${zoneCompositionText(rule.zone, rule.params, "cs", archetypeNames)} ${SPAWN_RULES_TEXT.cycleCs} ${SPAWN_RULES_TEXT.specialCs} ${SPAWN_RULES_TEXT.scalingCs} ${SPAWN_RULES_TEXT.templateCs} Speciální typy: ${rule.specials.map((s) => SPECIAL_ENEMIES[s].descCs).join(" ")}`,
      `${rule.themeEn} ${zoneCompositionText(rule.zone, rule.params, "en", archetypeNames)} ${SPAWN_RULES_TEXT.cycleEn} ${SPAWN_RULES_TEXT.specialEn} ${SPAWN_RULES_TEXT.scalingEn} ${SPAWN_RULES_TEXT.templateEn} Special types: ${rule.specials.map((s) => SPECIAL_ENEMIES[s].descEn).join(" ")}`);
    item.spawn = { ...rule.params, weights: [...rule.params.weights] };
    return item;
  });

  // 1.4.0: akční tlačítka (ikona, tón, popisek) a čipy požadavků.
  cats.actionButtons = actionCatalogItems();
  cats.requirements = requirementCatalogItems();

  // Dílna schopností (1.6.0): 25 základních typů. Hodnota = násobič
  // zásahu, hodnota 2 = cooldown; úpravy se projeví v generování
  // vlastních schopností i ve wiki. Popis nese efekt, logiku i účel.
  cats.abilityCores = ABILITY_CORES.map((core) => {
    const item = ci("core-" + core.id, core.nameCs, core.nameEn,
      core.mult, core.cooldown, `core:${core.id}:physical`,
      `${core.descCs} Logika: ${core.logicCs} Cíl: ${core.targetCs}. Účel: ${core.purposeCs} Základ ×${core.mult} zásahu, cooldown ${core.cooldown} s, cena ${core.essenceCost} esence. ${unlockText(core.unlockZone, core.unlockPrestiges, "cs")}. Vizuální efekt fx-core-${core.id} (tvar ${core.fxShape}, pohyb ${core.fxMotion}); element kombinace paletu přebarví.`,
      `${core.descEn} Logic: ${core.logicEn} Target: ${core.targetEn}. Purpose: ${core.purposeEn} Base ×${core.mult} hit, cooldown ${core.cooldown}s, cost ${core.essenceCost} essence. ${unlockText(core.unlockZone, core.unlockPrestiges, "en")}. Visual effect fx-core-${core.id} (shape ${core.fxShape}, motion ${core.fxMotion}); the combination's element recolours the palette.`);
    item.ability = { ...core.params };
    return item;
  });
  // Komponenty: hodnota = síla komponenty (1 = výchozí; škáluje
  // odchylky od neutrálu), hodnota 2 = cena v esenci.
  cats.abilityMods = ALL_MODS.map((m) => {
    const kindLabel = m.kind === "element" ? ["Element", "Element"]
      : m.kind === "shape" ? ["Tvar/cíl", "Shape/target"]
      : m.kind === "trigger" ? ["Spouštěč", "Trigger"]
      : m.kind === "rider" ? ["Vedlejší efekt", "Rider"]
      : ["Cena/riziko", "Price/risk"];
    const item = ci(m.kind + "-" + m.id,
      `${kindLabel[0]}: ${m.nameCs}`, `${kindLabel[1]}: ${m.nameEn}`,
      1, m.essenceCost,
      m.kind === "element" ? `core:strike:${m.id}` : "action:workshop-create",
      `${m.descCs} Cena ${m.essenceCost} esence. ${unlockText(m.unlockZone, m.unlockPrestiges, "cs")}. Hodnota v editoru = síla komponenty (1 = výchozí).`,
      `${m.descEn} Cost ${m.essenceCost} essence. ${unlockText(m.unlockZone, m.unlockPrestiges, "en")}. Editor value = component strength (1 = default).`);
    if (m.rider) item.ability = { ...m.rider };
    return item;
  });
  // Recepty craftingu: jeden na slot a kvalitu ingrediencí.
  // Hodnota = násobek surovin, hodnota 2 = násobek zlata.
  cats.craftRecipes = SLOTS.flatMap((slot) =>
    CRAFT_QUALITIES.map((q) => {
      const example = craftCost(6, q.id);
      return ci(`craft-${slot}-${q.id}`,
        `Recept: ${SLOT_LABELS[slot].cs} (${q.nameCs.toLowerCase()})`,
        `Recipe: ${SLOT_LABELS[slot].en} (${q.nameEn.toLowerCase()})`,
        q.materialMult, q.goldMult, "action:craft",
        `${q.descCs} Šance vzácnosti: běžné ${Math.round(q.odds[0] * 100)} %, vzácné ${Math.round(q.odds[1] * 100)} %, epické ${Math.round(q.odds[2] * 100)} %, legendární ${Math.round(q.odds[3] * 100)} %, ozvěnové ${Math.round(q.odds[4] * 100)} %. Příklad zóna 6: ${example.materials} úlomků pásma, ${example.gold} zlata, ${example.dust} prachu. ${WORKSHOP_TEXT.craftCs}`,
        `${q.descEn} Rarity odds: common ${Math.round(q.odds[0] * 100)}%, rare ${Math.round(q.odds[1] * 100)}%, epic ${Math.round(q.odds[2] * 100)}%, legendary ${Math.round(q.odds[3] * 100)}%, echo ${Math.round(q.odds[4] * 100)}%. Example zone 6: ${example.materials} band shards, ${example.gold} gold, ${example.dust} dust. ${WORKSHOP_TEXT.craftEn}`);
    }));
  // Pravidla kovárny a dílny jako editovatelné záznamy.
  cats.forgeRules = [
    ci("forge-system", "Kovárna (vylepšování předmětů)", "Forge (item upgrading)",
      10, 0.12, "action:forge", WORKSHOP_TEXT.forgeCs, WORKSHOP_TEXT.forgeEn),
    ci("craft-system", "Crafting (výroba předmětů)", "Crafting (item making)",
      12, 0, "action:craft", WORKSHOP_TEXT.craftCs, WORKSHOP_TEXT.craftEn),
    ci("workshop-system", "Dílna schopností (procedurální tvorba)", "Ability Workshop (procedural creation)",
      combinationCount(), 25, "action:workshop-create",
      `${WORKSHOP_TEXT.workshopCs} Počet kombinací: ${combinationCount().toLocaleString("cs-CZ")}.`,
      `${WORKSHOP_TEXT.workshopEn} Combinations: ${combinationCount().toLocaleString("en-US")}.`),
    ...Array.from({ length: 10 }, (_, plus) =>
      ci(`forge-plus-${plus}`, `Kovárna +${plus} → +${plus + 1}`, `Forge +${plus} → +${plus + 1}`,
        forgeChance(plus), plus, "action:forge",
        `Šance na úspěch ${Math.round(forgeChance(plus) * 100)} %. ${plus >= 5 ? "Neúspěch bez ochrany krystaly sníží úroveň o 1." : "Neúspěch jen spotřebuje materiál."} Cena: prach podle úrovně předmětu${plus >= 3 ? " + úlomky pásma zóny původu" : ""}.`,
        `Success chance ${Math.round(forgeChance(plus) * 100)}%. ${plus >= 5 ? "Failure without crystal protection drops the level by 1." : "Failure only consumes the material."} Cost: dust by item level${plus >= 3 ? " + origin zone-band shards" : ""}.`)),
  ];

  // Forge overrides are applied only to existing canonical records.
  // Stable IDs, category membership and ordering remain owned by the game.
  for (const [category, rawItems] of Object.entries(FORGE_CATALOG_OVERRIDES)) {
    const baseItems = cats[category];
    if (!baseItems || !Array.isArray(rawItems)) continue;
    const overrides = new Map((rawItems as unknown as CatalogItem[]).map((item) => [item.id, item]));
    cats[category] = baseItems.map((base) => {
      const override = overrides.get(base.id);
      return override ? { ...base, ...override } : base;
    });
  }

  cachedCatalogs = cats;
  return cats;
}

export const ITEM_BASE_COUNTS: Record<Slot, number> = {
  weapon: ITEM_BASE_CS.weapon.length, gem: ITEM_BASE_CS.gem.length,
  cloak: ITEM_BASE_CS.cloak.length, offhand: ITEM_BASE_CS.offhand.length,
  helm: ITEM_BASE_CS.helm.length, armor: ITEM_BASE_CS.armor.length,
  gloves: ITEM_BASE_CS.gloves.length, boots: ITEM_BASE_CS.boots.length,
  ring: ITEM_BASE_CS.ring.length, amulet: ITEM_BASE_CS.amulet.length,
};

export function itemName(slot: Slot, baseIdx: number, suffixIdx: number, lang: Lang): string {
  const bases = lang === "cs" ? ITEM_BASE_CS[slot] : ITEM_BASE_EN[slot];
  const base = bases[baseIdx % bases.length] ?? slot;
  const suffixes = lang === "cs" ? ITEM_SUFFIX_CS : ITEM_SUFFIX_EN;
  const suffix = suffixes[suffixIdx % suffixes.length] ?? "";
  return `${base} ${suffix}`;
}

export function fmt(n: number): string {
  if (!isFinite(n)) return "∞";
  const abs = Math.abs(n);
  if (abs < 1000) return String(Math.floor(n));
  const units = ["K", "M", "B", "T", "Qa", "Qi", "Sx"];
  let v = n;
  let u = -1;
  while (Math.abs(v) >= 1000 && u < units.length - 1) {
    v /= 1000;
    u++;
  }
  return v.toFixed(v >= 100 ? 0 : v >= 10 ? 1 : 2) + (units[u] ?? "");
}
