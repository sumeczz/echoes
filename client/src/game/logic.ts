// Herní stav, odvozené statistiky, generování lootu, achievementy.
// 1.0.3: žádný offline progres – čas hry běží jen při aktivní hře
// v popředí (viz activeTickDt a advanceExpeditions).
// 1.1.0: combo klikání (Lv 1–10) a trvalá vylepšení z level-upů;
// rezonance a kruh kolem nepřítele jsou pryč, ultimátka má cooldown.
import {
  AFFIX_DEFS, CATEGORIES, CLASS_DEFS, ECHO_CHALLENGES, ECHO_ITEM_EFFECTS, ITEM_BASE_COUNTS, RARITIES, SLOTS,
  defaultCatalogs, hashSeed, itemName, weaponIntervalFactor, weeklyAffixes,
  type CatalogItem, type Catalogs, type Difficulty, type Lang, type Slot,
} from "./data";
import { unlockedIds } from "./unlocks";
import { FX_MOTIONS, FX_SHAPES, type FxParams } from "./fx-defs";
import type { AudioParams } from "./audio-defs";
import {
  FACTION_BY_ZONE, FACTION_DEFS, FACTION_RANKS, PET_BY_ID, PET_DEFS,
  SEASONAL_EVENTS, WEEKLY_EVENTS,
  type PetDef, type SeasonalEventDef, type WeeklyEventDef,
} from "./living-defs";
import {
  DEFAULT_APPEARANCE, GEM_DEFS, STARTER_COMBOS, WEAPON_ATTACKS,
  WEAPON_EVOLUTIONS, WEAPON_FALLBACK_CLASS, weaponSockets,
  classLocked, comboClassId, normalizeAppearance, type Appearance,
} from "./hero-defs";
import {
  addComboProgress, comboInfo as comboInfoOf, comboLevelForPoints,
  comboMaxPoints, comboMultiplier, decayCombo,
  COMBO_DECAY_PER_SEC, COMBO_GRACE_SEC, COMBO_THRESHOLDS,
  grantPermanentPoints, permanentBonuses, resetCombo,
  spendPermanentPoint, COMBO_MAX_LEVEL,
  type ComboInfo, type PermanentBonuses,
} from "./progression-defs";
import {
  DAWN_NODES, EXPEDITION_BY_ID, ITEM_SETS, ITEM_SET_BY_ID,
  LEGENDARY_BY_ID, SET_PIECE_BY_ID,
  type DawnStat, type ExpeditionDef, type LegendaryDef,
} from "./dawn-defs";
import {
  abilityDefOf, cleanAbilityParams,
} from "./ability-defs";
import {
  SPARK_EVERY_TAPS, SPARK_PER_COMBO_LEVEL, clickBonuses,
  defaultClickTree, type ClickBonuses,
} from "./click-tree-defs";
import {
  SPECIAL_ENEMIES, ZONE_SPAWN_RULES, cleanSpawnParams, spawnPlan,
  type SpawnParams, type SpecialEnemyType,
} from "./rules-defs";
import {
  HERO_STAT_BY_ID, heroStatCoef, resolvedHeroStats,
  type HeroStatDef, type HeroStatId,
} from "./stats-defs";
import {
  sanitizeUiLayout, type UiLayout,
} from "./ui-layout-defs";
import {
  CORE_BY_ID, DEFAULT_RECIPE, craftCost, dismantleRefund, essenceForKill,
  forgeChance, forgeDustCost, forgeFailDrops, forgeMaterialCost,
  forgeProtectionCost, generateForged, materialBand, modById,
  rollCraftRarity, type CraftQuality, type ForgedAbility,
  type ForgedRecipe, type WorkshopOverrides,
} from "./workshop-defs";

export type { CraftQuality, ForgedAbility, ForgedRecipe };
export type { UiLayout, UiLayoutEntry } from "./ui-layout-defs";

export type { HeroStatDef, HeroStatId };

export type { Difficulty };
export type { Appearance };

export interface Item {
  uid: string;
  slot: Slot;
  baseIdx: number;
  suffixIdx: number;
  rarity: string;
  level: number; // zóna původu
  power: number;
  plus: number; // +0..+10
  affixes: { id: string; value: number }[];
  locked: boolean;
  seed: number;
  lockedAffix: number; // index zamknutého affixu, -1 = žádný
  effect?: string; // unikátní efekt ozvěnového předmětu (Fáze A)
  setId?: string; // set výbavy (Rozbřesk 0.7.0)
  setPieceId?: string; // konkrétní kus setu
  legendaryId?: string; // legendární zbraň s misí
  /** zkušenosti zbraně z boje (progrese zbraní 0.8.0) */
  xp?: number;
  /** stupeň gemu po slučování 1–5 (progrese gemů 0.8.0) */
  gemTier?: number;
}

/** Rozjetá expedice ozvěn (1.0.3): čas ubíhá jen aktivním hraním
 * v popředí, ne reálným časem mimo hru. startedAt je jen informativní
 * čas vyslání; rozhoduje elapsedSec z durationSec. */
export interface ExpeditionRun {
  id: string;
  defId: string;
  echoIds: string[];
  startedAt: number;
  /** celkové trvání v sekundách aktivního hraní */
  durationSec: number;
  /** odehrané sekundy aktivního hraní (mimo hru neroste) */
  elapsedSec: number;
  zone: number; // nejvyšší zóna při vyslání (škálování odměny)
  factor: number; // síla družiny vůči cíli (0,35–1,5)
  compBonus: number; // bonus za složení rolí
}

export interface Echo {
  id: string;
  classId: string;
  name: string;
  date: string;
  power: number; // snapshot síly běhu
  level: number; // vylepšení střepy ozvěn
  active: boolean;
  seed: number;
}

export interface GameState {
  v: number;
  lang: Lang;
  started: boolean;
  difficulty: Difficulty;
  classId: string;
  /** vzhled základní postavy z generátoru (0.8.0) */
  appearance: Appearance;
  /** mistrovství druhů zbraní: XP podle typu zbraně 0–5 */
  weaponMastery: Record<string, number>;
  /** objevené kombinace zbraň + gem (odemykají schopnosti sady) */
  combosSeen: string[];
  level: number;
  xp: number;
  gold: number;
  dust: number;
  crystals: number;
  shards: number;
  cores: number;
  echoShards: number;
  dawnCrystals: number;
  zone: number; // aktuální 1..12
  highestZone: number;
  /** nejvyšší zóna dosažená poražením bosse v aktuálním běhu (1.0.1);
   * prestige se počítá z běhu, ne z celoživotního maxima */
  runHighestZone: number;
  /** bossové poražení v aktuálním běhu (1.0.1) */
  runBossKills: number;
  killsInZone: number; // 0..10 (10 = boss)
  heroHp: number; // -1 = plné
  /** combo level běhu 1..10 (klik ×level); drží přes smrt, resetuje
   * se při prestige / Zatmění / Rozbřesku (1.1.0) */
  comboLevel: number;
  /** Combo Points celkem 0..10 000 (2.7.0); level se odvozuje z prahů */
  comboPoints: number;
  /** sekundy od posledního klepnutí; po grace době combo klesá */
  comboIdleSec: number;
  /** bonusové sloty batohu z budoucích upgradů (2.8.0);
   * kapacita = základ z editoru (64) + tento bonus */
  bagBonusSlots: number;
  /** trvalá vylepšení z level-upů: body, celkem získané a utracené
   * podle id vylepšení; přežijí všechny prestige vrstvy (1.1.0) */
  permanent: {
    points: number;
    totalEarned: number;
    spent: Record<string, number>;
  };
  /** strom vylepšení klikání (1.2.0): jiskry ozvěn z aktivního
   * klepání a koupené úrovně uzlů; přežije všechny prestige vrstvy */
  clickTree: {
    sparks: number;
    totalSparks: number;
    tapCounter: number;
    nodes: Record<string, number>;
    respecs: number;
  };
  echoes: Echo[];
  inventory: Item[];
  equipped: Partial<Record<Slot, Item>>;
  constellation: string[];
  talents: Record<string, number>;
  abilityLevels: Record<string, number>;
  upgrades: { dmg: number; hp: number; click: number };
  achievements: string[];
  album: string[];
  prestiges: number;
  /** prestige od posledního Zatmění (1.0.1); Zatmění vyžaduje 10 */
  prestigesSinceEclipse: number;
  eclipses: number;
  dawnbreaks: number;
  /** koupené uzly stromu úsvitu */
  dawnTree: string[];
  /** rozjeté expedice ozvěn (max 2) */
  expeditions: ExpeditionRun[];
  /** nalezené kusy setů (album setů) */
  setAlbum: string[];
  /** vyzvednuté legendární zbraně */
  legendaryClaimed: string[];
  daily: { date: string; attempted: boolean; score: number; best: number };
  settings: { sound: boolean; music: boolean; musicVolume: number; sfxVolume: number; contrast: boolean; haptics: boolean; fx: boolean; fxReduced: boolean; fxIntensity: number; screenShake: boolean; hitstop: boolean; reducedMotion: boolean; ambient: boolean; numbers: boolean; abilityMode: "auto" | "boss" | "manual"; nameplates: boolean };
  stats: {
    kills: number; bossKills: number; clicks: number; comboLevelUps: number;
    lootFound: number; goldTotal: number; playSec: number; deaths: number;
    towerKills: number; challengeWins: number; abilityCasts: number;
    eventClaims: number; eggsHatched: number; petKills: number;
    expeditionsDone: number;
  };
  tower: { floor: number; best: number; cleared: number };
  titles: string[];
  activeTitle: string;
  challengesDone: string[];
  /** reputace frakcí podle id frakce (Živý svět 0.6.0) */
  factionRep: Record<string, number>;
  /** vylíhnutí mazlíčci: id -> úroveň */
  pets: Record<string, { level: number }>;
  /** nevylíhnutá vejce (id mazlíčků) */
  eggs: string[];
  activePet: string;
  /** kalendář událostí: týdenní cíl a vyzvednutí odměny */
  eventState: { weekKey: string; points: number; claimedWeek: string };
  /** rekordy hráče pro web hry (1.0.0): identita, jméno a nejlepší výkony */
  records: {
    playerId: string;
    heroName: string;
    bestLevel: number;
    bestCombo: number;
    firstPlayedAt: number;
  };
  /** Dílna schopností, kovárna a crafting (1.6.0): esence z elit a
   * bossů, úlomky pásem zón, vlastní schopnosti a jejich nasazení
   * do slotů 1–4 (null = třídní schopnost). Přežije prestige vrstvy. */
  workshop: {
    essence: number;
    materials: number[]; // 4 pásma zón
    abilities: { id: string; recipe: ForgedRecipe; createdAt: number }[];
    equipped: (string | null)[];
    crafted: number;
    forged: number;
    forgeAttempts: number;
    forgeSuccess: number;
  };
  tutorialDone: boolean;
  /** rozjetý krok interaktivního tutoriálu; -1 = neběží */
  tutorialStep: number;
  /** odemčení, jejichž popup už hráč viděl (nebo zpětně odvozená ze savu) */
  unlocksSeen: string[];
  lastSeen: number;
  catalogs: Catalogs | null; // editorové úpravy; null = výchozí
  /** vlastní grafické assety z editoru (2.5.0): kind -> data URL
   * obrázku; nahradí pixel asset všude, kde se kind kreslí */
  assetOverrides: Record<string, string>;
  /** editovatelná UI/HUD vrstva (2.9.0): posun/velikost/popisky
   * prvků rozhraní; prázdné = výchozí rozložení. Ukládá se až po
   * dvojím potvrzení v UI editoru. */
  uiLayout: UiLayout;
}

export function defaultState(): GameState {
  return {
    v: 22, lang: "cs", started: false, difficulty: "normal", classId: "knight",
    appearance: { ...DEFAULT_APPEARANCE }, weaponMastery: {}, combosSeen: [],
    level: 1, xp: 0, gold: 0, dust: 0, crystals: 0, shards: 0, cores: 0, echoShards: 0,
    dawnCrystals: 0, dawnbreaks: 0, dawnTree: [], expeditions: [],
    setAlbum: [], legendaryClaimed: [],
    zone: 1, highestZone: 1, runHighestZone: 1, runBossKills: 0,
    killsInZone: 0, heroHp: -1, comboLevel: 1, comboPoints: 0, comboIdleSec: 0, bagBonusSlots: 0,
    permanent: { points: 0, totalEarned: 0, spent: {} },
    clickTree: defaultClickTree(),
    echoes: [], inventory: [], equipped: {}, constellation: [], talents: {},
    abilityLevels: {}, upgrades: { dmg: 0, hp: 0, click: 0 },
    achievements: [], album: [], prestiges: 0, prestigesSinceEclipse: 0, eclipses: 0,
    daily: { date: "", attempted: false, score: 0, best: 0 },
    settings: { sound: true, music: true, musicVolume: 0.7, sfxVolume: 0.9, contrast: false, haptics: true, fx: true, fxReduced: false, fxIntensity: 1, screenShake: true, hitstop: true, reducedMotion: false, ambient: true, numbers: true, abilityMode: "manual", nameplates: true },
    stats: { kills: 0, bossKills: 0, clicks: 0, comboLevelUps: 0, lootFound: 0, goldTotal: 0, playSec: 0, deaths: 0, towerKills: 0, challengeWins: 0, abilityCasts: 0, eventClaims: 0, eggsHatched: 0, petKills: 0, expeditionsDone: 0 },
    factionRep: {}, pets: {}, eggs: [], activePet: "",
    eventState: { weekKey: "", points: 0, claimedWeek: "" },
    tower: { floor: 1, best: 0, cleared: 0 }, titles: [], activeTitle: "", challengesDone: [],
    records: {
      playerId: "p-" + Date.now().toString(36) + "-" + Math.floor(Math.random() * 1e9).toString(36),
      heroName: "", bestLevel: 1, bestCombo: 1, firstPlayedAt: Date.now(),
    },
    workshop: {
      essence: 0, materials: [0, 0, 0, 0], abilities: [],
      equipped: [null, null, null, null],
      crafted: 0, forged: 0, forgeAttempts: 0, forgeSuccess: 0,
    },
    tutorialDone: false, tutorialStep: -1, unlocksSeen: ["ability0"],
    lastSeen: Date.now(), catalogs: null, assetOverrides: {}, uiLayout: {},
  };
}

const clampNum = (v: unknown, min: number, max: number, dflt: number): number =>
  typeof v === "number" && Number.isFinite(v) ? Math.min(max, Math.max(min, v)) : dflt;
const clampInt = (v: unknown, min: number, max: number, dflt: number): number =>
  Math.floor(clampNum(v, min, max, dflt));
const cleanStr = (v: unknown, max = 200): string =>
  typeof v === "string" ? v.slice(0, max) : "";
const cleanStrList = (v: unknown, maxItems = 2000): string[] =>
  Array.isArray(v)
    ? Array.from(new Set(v.filter((x): x is string => typeof x === "string" && x.length > 0)
        .map((x) => x.slice(0, 300)))).slice(0, maxItems)
    : [];

const cleanColor = (v: unknown, fallback: string): string =>
  typeof v === "string" && /^#[0-9a-f]{6}$/i.test(v) ? v : fallback;

function cleanFxParams(raw: unknown): FxParams | undefined {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return undefined;
  const e = raw as Record<string, unknown>;
  const paletteRaw = Array.isArray(e.palette) ? e.palette : [];
  return {
    // 1.1.0: tvar resonance se přejmenoval na combo (editorové FX parametry)
    shape: e.shape === "resonance" ? "combo"
      : typeof e.shape === "string" && FX_SHAPES.includes(e.shape) ? e.shape : "bolt",
    motion: FX_MOTIONS.includes(e.motion as FxParams["motion"])
      ? e.motion as FxParams["motion"] : "burst",
    palette: [
      cleanColor(paletteRaw[0], "#43DCC2"),
      cleanColor(paletteRaw[1], "#1F7A68"),
      cleanColor(paletteRaw[2], "#8FF0DC"),
    ],
    anchor: e.anchor === "caster" ? "caster" : "target",
    windup: clampNum(e.windup, 0, 1.5, 0.08),
    travel: clampNum(e.travel, 0, 2, 0.2),
    scale: clampNum(e.scale, 0.25, 3, 1),
    shake: clampNum(e.shake, 0, 1, 0.2),
    hitstop: clampNum(e.hitstop, 0, 0.2, 0),
  };
}

function cleanAudioParams(raw: unknown): AudioParams | undefined {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return undefined;
  const e = raw as Record<string, unknown>;
  const waves: OscillatorType[] = ["sine", "square", "sawtooth", "triangle"];
  const notes = Array.isArray(e.notes)
    ? e.notes.filter((n): n is number => typeof n === "number" && Number.isFinite(n))
        .slice(0, 8).map((n) => clampNum(n, -24, 36, 0))
    : [0];
  return {
    wave: waves.includes(e.wave as OscillatorType) ? e.wave as OscillatorType : "triangle",
    slide: clampNum(e.slide, 0.1, 4, 1),
    gain: clampNum(e.gain, 0, 0.5, 0.12),
    noise: clampNum(e.noise, 0, 1, 0.1),
    notes: notes.length ? notes : [0],
    pan: clampNum(e.pan, -1, 1, 0),
    echo: clampNum(e.echo, 0, 1, 0),
    detune: clampNum(e.detune, 0, 200, 28),
  };
}

/** Sanitizace editorových katalogů (import JSON i poškozený save, 1.0.1):
 * jen známé kategorie, platné prvky s řetězci a konečnými čísly,
 * bez duplicitních id. Neplatný vstup vrací null. */
export function sanitizeCatalogs(raw: unknown): Catalogs | null {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return null;
  const out: Catalogs = {};
  const defaults = defaultCatalogs();
  // 1.1.0: rezonance je pryč. Známá stará ID se převedou na combo
  // ekvivalenty a texty slibující rezonanci se obnoví na nové znění;
  // hráčovy číselné hodnoty, varianty assetů a FX/audio parametry
  // zůstávají, aby žádný bonus nezůstal mrtvý.
  const legacyId = (cat: string, id: string): string => {
    if (cat === "achievements") return id.replace(/^resonant-/, "combo-");
    if (cat === "towerAffixes" && id === "resonantField") return "comboField";
    if (cat === "echoItems" && id === "resonanceSurge") return "comboSurge";
    if (cat === "tutorial" && id === "tut-resonance") return "tut-combo";
    if (cat === "fx" && id === "fx-resonance") return "fx-combo";
    if (cat === "sfx" && id === "sfx-tap-resonant") return "sfx-combo-up";
    return id;
  };
  const resonanceText = /rezonanc|resonan/i;
  for (const cat of CATEGORIES) {
    const list = (raw as Record<string, unknown>)[cat];
    if (!Array.isArray(list)) continue;
    const seen = new Set<string>();
    const items: CatalogItem[] = [];
    for (const entry of list.slice(0, 2000)) {
      if (!entry || typeof entry !== "object" || Array.isArray(entry)) continue;
      const e = entry as Record<string, unknown>;
      const rawId = cleanStr(e.id, 80);
      const id = legacyId(cat, rawId);
      if (!id || seen.has(id)) continue;
      // 1.0.3: offline strop už neexistuje – starý parametr z editoru
      // ani z importovaného JSON se do hry nevrátí.
      if (cat === "balance" && id === "offlineHours") continue;
      if (typeof e.nameCs !== "string" || typeof e.nameEn !== "string" ||
          typeof e.descCs !== "string" || typeof e.descEn !== "string" ||
          typeof e.kind !== "string" || !e.kind ||
          typeof e.value !== "number" || !Number.isFinite(e.value) ||
          typeof e.value2 !== "number" || !Number.isFinite(e.value2)) continue;
      seen.add(id);
      let nameCs = e.nameCs.slice(0, 200);
      let nameEn = e.nameEn.slice(0, 200);
      let descCs = e.descCs.slice(0, 4000);
      let descEn = e.descEn.slice(0, 4000);
      let kind = e.kind.slice(0, 80);
      if (kind === "fx:resonance" || kind === "fx:fx-resonance") kind = "fx:fx-combo";
      if (kind === "achievement:resonant") kind = "achievement:comboLevel";
      let value = clampNum(e.value, -1e9, 1e9, 0);
      let value2 = clampNum(e.value2, -1e9, 1e9, 0);
      const def = (defaults[cat] ?? []).find((d) => d.id === id);
      if (def && (id !== rawId ||
          resonanceText.test(`${nameCs} ${nameEn} ${descCs} ${descEn}`))) {
        nameCs = def.nameCs; nameEn = def.nameEn;
        descCs = def.descCs; descEn = def.descEn;
        kind = def.kind;
        // Význam čísel se u převedených prvků změnil: achievementy teď
        // míří na combo level, tutoriálový krok chce 5 klepnutí a mise
        // Kladiva comba 100 povýšení comba místo 500 zásahů.
        if (cat === "achievements" && id.startsWith("combo-")) value = def.value;
        if (cat === "tutorial" && id === "tut-combo") {
          value = def.value; value2 = def.value2;
        }
        if (cat === "legendaryWeapons" && id === "leg-stormhammer" && value === 500) {
          value = def.value;
        }
      }
      items.push({
        id, nameCs, nameEn, descCs, descEn, value, value2, kind,
        seed: clampInt(e.seed, -1e9, 1e9, hashSeed(id)),
        ...(cat === "fx" && cleanFxParams(e.fx) ? { fx: cleanFxParams(e.fx) } : {}),
        ...(cat === "sfx" && cleanAudioParams(e.audio) ? { audio: cleanAudioParams(e.audio) } : {}),
        ...((cat === "abilities" || cat === "abilityCores" || cat === "abilityMods")
          && cleanAbilityParams(e.ability)
          ? { ability: cleanAbilityParams(e.ability) } : {}),
        ...(cat === "spawnRules" && cleanSpawnParams(e.spawn)
          ? { spawn: cleanSpawnParams(e.spawn) } : {}),
      });
    }
    out[cat] = items;
  }
  return out;
}

const mergedCache = new WeakMap<object, Catalogs>();
export function catalogsOf(s: GameState): Catalogs {
  if (!s.catalogs) return defaultCatalogs();
  const hit = mergedCache.get(s.catalogs);
  if (hit) return hit;
  // starší uložené katalogy doplní nové kategorie (Fáze A), úpravy hráče zůstanou
  const defaults = defaultCatalogs();
  const merged: Catalogs = { ...defaults };
  // Přítomná kategorie platí i prázdná (hráč v editoru smazal vše);
  // chybějící kategorie ze staršího savu se doplní z výchozích.
  const clean = sanitizeCatalogs(s.catalogs);
  if (clean) for (const [k, v] of Object.entries(clean)) merged[k] = v;
  mergedCache.set(s.catalogs, merged);
  return merged;
}

/** Sanitizace vlastních assetů z editoru: jen data URL obrázků,
 * omezený počet a velikost, aby save nerostl bez mezí (2.5.0). */
export function sanitizeAssetOverrides(
  raw: unknown,
): Record<string, string> {
  const out: Record<string, string> = {};
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return out;
  for (const [kind, value] of Object.entries(raw as Record<string, unknown>)) {
    if (Object.keys(out).length >= 40) break;
    if (typeof value !== "string") continue;
    if (!/^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(value)) continue;
    if (value.length > 400_000) continue;
    out[kind.slice(0, 80)] = value;
  }
  return out;
}

export function normalizeState(raw: Partial<GameState>): GameState {
  const base = defaultState();
  const merged = { ...base, ...raw } as GameState;
  // Pole odstraněná v 1.1.0 (rezonance, staré combo, rezonanční zásahy)
  // se čtou jen pro migraci savu v12 -> v13.
  const legacy = raw as unknown as Record<string, unknown>;
  const legacyStats = (legacy.stats ?? {}) as Record<string, unknown>;
  merged.tower = { ...base.tower, ...(raw.tower ?? {}) };
  merged.stats = { ...base.stats, ...(raw.stats ?? {}) };
  merged.settings = { ...base.settings, ...(raw.settings ?? {}) };
  merged.daily = { ...base.daily, ...(raw.daily ?? {}) };
  merged.upgrades = { ...base.upgrades, ...(raw.upgrades ?? {}) };
  merged.permanent = {
    ...base.permanent, ...(raw.permanent ?? {}),
    spent: { ...(raw.permanent?.spent ?? {}) },
  };
  merged.clickTree = {
    ...base.clickTree, ...(raw.clickTree ?? {}),
    nodes: { ...(raw.clickTree?.nodes ?? {}) },
  };
  merged.workshop = {
    ...base.workshop, ...(raw.workshop ?? {}),
    materials: Array.isArray(raw.workshop?.materials)
      ? [...raw.workshop.materials] : [...base.workshop.materials],
    abilities: Array.isArray(raw.workshop?.abilities)
      ? [...raw.workshop.abilities] : [],
    equipped: Array.isArray(raw.workshop?.equipped)
      ? [...raw.workshop.equipped] : [null, null, null, null],
  };
  merged.dawnCrystals = raw.dawnCrystals ?? 0;
  merged.dawnbreaks = raw.dawnbreaks ?? 0;
  merged.dawnTree = raw.dawnTree ?? [];
  merged.expeditions = raw.expeditions ?? [];
  merged.setAlbum = raw.setAlbum ?? [];
  merged.legendaryClaimed = raw.legendaryClaimed ?? [];
  merged.factionRep = raw.factionRep ?? {};
  merged.pets = raw.pets ?? {};
  merged.eggs = raw.eggs ?? [];
  merged.activePet = raw.activePet ?? "";
  merged.eventState = { ...base.eventState, ...(raw.eventState ?? {}) };
  merged.titles = raw.titles ?? [];
  merged.challengesDone = raw.challengesDone ?? [];
  merged.activeTitle = raw.activeTitle ?? "";
  merged.difficulty = raw.difficulty === "hardcore" ? "hardcore" : "normal";
  // Základní tvarová sanitizace před migracemi (poškozený/ručně upravený save).
  if (!Array.isArray(merged.inventory)) merged.inventory = [];
  if (!merged.equipped || typeof merged.equipped !== "object" || Array.isArray(merged.equipped)) merged.equipped = {};
  if (!Array.isArray(merged.echoes)) merged.echoes = [];
  if (!Array.isArray(merged.unlocksSeen)) merged.unlocksSeen = ["ability0"];
  merged.catalogs = sanitizeCatalogs(merged.catalogs);
  merged.assetOverrides = sanitizeAssetOverrides(raw.assetOverrides);
  merged.uiLayout = sanitizeUiLayout(raw.uiLayout);
  if ((raw.v ?? 1) < 2) {
    // Migrace na 0.3.0 (pomalé těžké útoky + hardcore): postup, loot,
    // ozvěny i nastavení zůstávají. Jen se přepočítá síla ozvěn na nový
    // interval (aby si držely DPS) a v editorových katalozích se obnoví
    // čísla kategorií, jejichž význam se změnil (value2 tříd/bossů je
    // teď interval útoku v sekundách, ne rychlost).
    merged.echoes = (merged.echoes ?? []).map((e) => {
      const cls = CLASS_DEFS.find((c) => c.id === e.classId) ?? CLASS_DEFS[0]!;
      return { ...e, power: e.power * cls.interval };
    });
    if (merged.catalogs) {
      const cats = JSON.parse(JSON.stringify(merged.catalogs)) as Catalogs;
      const defaults = defaultCatalogs();
      for (const cat of ["classes", "abilities", "zones", "enemies", "bosses", "towerBosses", "balance"]) {
        const defById = new Map((defaults[cat] ?? []).map((d) => [d.id, d]));
        const items = cats[cat];
        if (!items) continue;
        for (const item of items) {
          const def = defById.get(item.id);
          if (def) { item.value = def.value; item.value2 = def.value2; }
        }
        for (const def of defaults[cat] ?? []) {
          if (!items.some((i) => i.id === def.id)) items.push({ ...def });
        }
      }
      merged.catalogs = cats;
    }
    merged.v = 2;
  }
  if ((raw.v ?? 1) < 3) {
    // Migrace na 0.4.0 (těžká obtížnostní křivka, přepočítaná ekonomika,
    // vlastní FX efekt pro každý útok/schopnost): postup, loot, ozvěny,
    // měny i nastavení zůstávají. V editorových katalozích se obnoví
    // čísla kategorií, jejichž význam se změnil (obtížnost, ceny, odměny),
    // a kategorie FX se doplní o všechny nové efekty – uživatelovy úpravy
    // existujících efektů (částice, trvání, varianta) zůstanou.
    if (merged.catalogs) {
      const cats = JSON.parse(JSON.stringify(merged.catalogs)) as Catalogs;
      const defaults = defaultCatalogs();
      for (const cat of ["classes", "abilities", "zones", "bosses", "rarities",
        "loot", "constellation", "achievements", "balance", "echoChallenges"]) {
        const defById = new Map((defaults[cat] ?? []).map((d) => [d.id, d]));
        const items = cats[cat];
        if (!items) continue;
        for (const item of items) {
          const def = defById.get(item.id);
          if (def) {
            item.value = def.value;
            item.value2 = def.value2;
            if (cat === "abilities") item.kind = def.kind;
          }
        }
        for (const def of defaults[cat] ?? []) {
          if (!items.some((i) => i.id === def.id)) items.push({ ...def });
        }
      }
      // FX: doplnit nové efekty, existující úpravy zachovat
      const fxItems = cats.fx ?? [];
      for (const def of defaults.fx ?? []) {
        if (!fxItems.some((i) => i.id === def.id)) fxItems.push({ ...def });
      }
      cats.fx = fxItems;
      merged.catalogs = cats;
    }
    merged.v = 3;
  }
  if ((raw.v ?? 1) < 4) {
    // Migrace na 0.5.0 (interaktivní tutoriál + postupné odemykání):
    // existující hráči nejsou do tutoriálu nuceni a odemčení se jim
    // zpětně odvodí ze savu bez popupů. Postup, loot i nastavení zůstávají.
    if (merged.started) {
      merged.tutorialDone = true;
      merged.tutorialStep = -1;
    }
    merged.unlocksSeen = unlockedIds(merged, catalogsOf(merged));
    merged.v = 4;
  }
  if ((raw.v ?? 1) < 5) {
    // Migrace na 0.6.0 (Živý svět: kalendář událostí, frakce, mazlíčci):
    // postup, loot, ozvěny, měny i nastavení zůstávají. Reputace frakcí
    // se zpětně odvodí z dosažené zóny (zóny za tebou tě znají), nová
    // odemčení se neoznamují popupem a editorové katalogy se doplní
    // o nové prvky (události, frakce, mazlíčci, vejce, FX mazlíčků).
    if (merged.started) {
      for (const f of FACTION_DEFS) {
        if (f.zone < merged.highestZone) merged.factionRep[f.id] = Math.max(merged.factionRep[f.id] ?? 0, 150);
        else if (f.zone === merged.highestZone) merged.factionRep[f.id] = Math.max(merged.factionRep[f.id] ?? 0, 50);
      }
    }
    merged.unlocksSeen = Array.from(new Set([
      ...merged.unlocksSeen, ...unlockedIds(merged, catalogsOf(merged)),
    ]));
    if (merged.catalogs) {
      const cats = JSON.parse(JSON.stringify(merged.catalogs)) as Catalogs;
      const defaults = defaultCatalogs();
      for (const cat of ["fx", "unlocks", "titles", "achievements"]) {
        const items = cats[cat] ?? [];
        for (const def of defaults[cat] ?? []) {
          if (!items.some((i) => i.id === def.id)) items.push({ ...def });
        }
        cats[cat] = items;
      }
      // plán do 1.0: stav verzí se posunul (0.5 hotovo, 0.6 aktuální)
      const roadmapItems = cats.roadmap ?? [];
      for (const def of defaults.roadmap ?? []) {
        const item = roadmapItems.find((i) => i.id === def.id);
        if (item) { item.value = def.value; item.descCs = def.descCs; item.descEn = def.descEn; }
        else roadmapItems.push({ ...def });
      }
      cats.roadmap = roadmapItems;
      merged.catalogs = cats;
    }
    merged.v = 5;
  }
  if ((raw.v ?? 1) < 6) {
    // Migrace na 0.7.0 (Rozbřesk: třetí prestige vrstva, strom úsvitu,
    // expedice, sety, legendární zbraně, 2 nové třídy): postup, loot,
    // ozvěny, měny i nastavení zůstávají. Nová odemčení se neoznamují
    // popupem, kusy setů v inventáři se zapíšou do alba a editorové
    // katalogy se doplní o nové prvky (třídy, schopnosti, FX, kategorie
    // Rozbřesku) – úpravy hráče zůstanou.
    for (const it of [...merged.inventory, ...Object.values(merged.equipped)]) {
      if (it?.setPieceId && !merged.setAlbum.includes(it.setPieceId)) {
        merged.setAlbum.push(it.setPieceId);
      }
      if (it?.legendaryId && !merged.legendaryClaimed.includes(it.legendaryId)) {
        merged.legendaryClaimed.push(it.legendaryId);
      }
    }
    merged.unlocksSeen = Array.from(new Set([
      ...merged.unlocksSeen, ...unlockedIds(merged, catalogsOf(merged)),
    ]));
    if (merged.catalogs) {
      const cats = JSON.parse(JSON.stringify(merged.catalogs)) as Catalogs;
      const defaults = defaultCatalogs();
      for (const cat of ["classes", "abilities", "fx", "unlocks", "titles",
        "achievements", "currencies", "balance"]) {
        const items = cats[cat] ?? [];
        for (const def of defaults[cat] ?? []) {
          if (!items.some((i) => i.id === def.id)) items.push({ ...def });
        }
        cats[cat] = items;
      }
      const roadmapItems = cats.roadmap ?? [];
      for (const def of defaults.roadmap ?? []) {
        const item = roadmapItems.find((i) => i.id === def.id);
        if (item) { item.value = def.value; item.descCs = def.descCs; item.descEn = def.descEn; }
        else roadmapItems.push({ ...def });
      }
      cats.roadmap = roadmapItems;
      merged.catalogs = cats;
    }
    merged.v = 6;
  }
  merged.appearance = normalizeAppearance(raw.appearance);
  merged.weaponMastery = raw.weaponMastery ?? {};
  merged.combosSeen = raw.combosSeen ?? [];
  if ((raw.v ?? 1) < 7) {
    // Migrace na 0.8.0 (nový grafický balík, základní postava z generátoru,
    // equip ve vrstvách, třída určená zbraní + gemem): postup, loot,
    // ozvěny, měny i nastavení zůstávají. Existující hráč dostane výchozí
    // vzhled (jde změnit v nastavení) a kanonický gem své třídy – nasazený,
    // když je slot volný – a chybějící zbraň kanonického typu, aby mu
    // třída i sada schopností zůstaly přesně jako před migrací.
    if (merged.started) {
      const combo = STARTER_COMBOS[merged.classId] ?? STARTER_COMBOS.knight!;
      if (!merged.equipped.weapon) {
        merged.equipped.weapon = starterItem("weapon", combo.weaponBase, merged.zone);
      }
      if (!merged.equipped.gem) {
        merged.equipped.gem = starterItem("gem", combo.gemIdx, merged.zone);
      }
    }
    merged.unlocksSeen = Array.from(new Set([
      ...merged.unlocksSeen, ...unlockedIds(merged, catalogsOf(merged)),
    ]));
    if (merged.catalogs) {
      const cats = JSON.parse(JSON.stringify(merged.catalogs)) as Catalogs;
      const defaults = defaultCatalogs();
      for (const cat of ["items", "classes", "abilities", "fx", "unlocks",
        "achievements", "titles"]) {
        const items = cats[cat] ?? [];
        for (const def of defaults[cat] ?? []) {
          if (!items.some((i) => i.id === def.id)) items.push({ ...def });
        }
        cats[cat] = items;
      }
      const roadmapItems = cats.roadmap ?? [];
      for (const def of defaults.roadmap ?? []) {
        const item = roadmapItems.find((i) => i.id === def.id);
        if (item) { item.value = def.value; item.descCs = def.descCs; item.descEn = def.descEn; }
        else roadmapItems.push({ ...def });
      }
      cats.roadmap = roadmapItems;
      merged.catalogs = cats;
    }
    merged.v = 7;
  }
  if ((raw.v ?? 1) < 8) {
    // Migrace na 0.9.0 (Playtest a zvuk: původní hudba a SFX, editor
    // zvuku, balanční ladění podle simulace): postup, loot, ozvěny,
    // měny i nastavení zůstávají. Nová nastavení zvuku dostanou
    // výchozí hodnoty (hudba zapnutá, hlasitosti), editorové katalogy
    // se doplní o kategorie Hudba a Zvukové efekty a balanční hodnoty,
    // které hráč sám nepřepsal, se posunou na nové playtestové.
    merged.settings = { ...base.settings, ...merged.settings };
    merged.unlocksSeen = Array.from(new Set([
      ...merged.unlocksSeen, ...unlockedIds(merged, catalogsOf(merged)),
    ]));
    if (merged.catalogs) {
      const cats = JSON.parse(JSON.stringify(merged.catalogs)) as Catalogs;
      const defaults = defaultCatalogs();
      for (const cat of ["music", "sfx", "fx", "achievements", "titles"]) {
        const items = cats[cat] ?? [];
        for (const def of defaults[cat] ?? []) {
          if (!items.some((i) => i.id === def.id)) items.push({ ...def });
        }
        cats[cat] = items;
      }
      // balanc: posunout jen hodnoty, které zůstaly na starém výchozím
      const oldBalance: Record<string, number> = {
        enemyHpGrowth: 1.14, eliteHpMult: 3.4,
        hardcoreHpMult: 2.8, hardcoreDmgMult: 2.0, hardcoreRewardMult: 1.6,
      };
      for (const item of cats.balance ?? []) {
        const def = (defaults.balance ?? []).find((d) => d.id === item.id);
        if (def && oldBalance[item.id] !== undefined && item.value === oldBalance[item.id]) {
          item.value = def.value;
        }
      }
      for (const item of cats.bosses ?? []) {
        if (item.value === 7.0) item.value = 6.2;
      }
      const roadmapItems = cats.roadmap ?? [];
      for (const def of defaults.roadmap ?? []) {
        const item = roadmapItems.find((i) => i.id === def.id);
        if (item) { item.value = def.value; item.descCs = def.descCs; item.descEn = def.descEn; }
        else roadmapItems.push({ ...def });
      }
      cats.roadmap = roadmapItems;
      merged.catalogs = cats;
    }
    merged.v = 8;
  }
  if ((raw.v ?? 1) < 9) {
    // Migrace na 1.0.0 (vydání: web hry s wiki, online hráči a rekordy,
    // finální balance): postup, loot, ozvěny, měny, editor i nastavení
    // zůstávají. Rekordy se zpětně odvodí ze savu (nejvyšší úroveň,
    // kombo), editorové katalogy se doplní o kategorie Web a wiki a
    // Rekordy a online a balanční hodnoty, které hráč sám nepřepsal,
    // se posunou na finální vydávací.
    merged.records = {
      playerId: raw.records?.playerId
        ?? "p-" + Date.now().toString(36) + "-" + Math.floor(Math.random() * 1e9).toString(36),
      heroName: raw.records?.heroName ?? "",
      bestLevel: Math.max(raw.records?.bestLevel ?? 0, merged.level),
      bestCombo: Math.max(raw.records?.bestCombo ?? 0,
        typeof legacy.combo === "number" ? legacy.combo : 0),
      firstPlayedAt: raw.records?.firstPlayedAt ?? merged.lastSeen ?? Date.now(),
    };
    merged.unlocksSeen = Array.from(new Set([
      ...merged.unlocksSeen, ...unlockedIds(merged, catalogsOf(merged)),
    ]));
    if (merged.catalogs) {
      const cats = JSON.parse(JSON.stringify(merged.catalogs)) as Catalogs;
      const defaults = defaultCatalogs();
      for (const cat of ["web", "records", "fx", "achievements", "titles"]) {
        const items = cats[cat] ?? [];
        for (const def of defaults[cat] ?? []) {
          if (!items.some((i) => i.id === def.id)) items.push({ ...def });
        }
        cats[cat] = items;
      }
      // finální balance: posunout jen hodnoty na starém výchozím
      const oldBalance: Record<string, number> = {
        eliteDmgMult: 1.7, healOnKill: 0.025,
      };
      for (const item of cats.balance ?? []) {
        const def = (defaults.balance ?? []).find((d) => d.id === item.id);
        if (def && oldBalance[item.id] !== undefined && item.value === oldBalance[item.id]) {
          item.value = def.value;
        }
      }
      const roadmapItems = cats.roadmap ?? [];
      for (const def of defaults.roadmap ?? []) {
        const item = roadmapItems.find((i) => i.id === def.id);
        if (item) { item.value = def.value; item.descCs = def.descCs; item.descEn = def.descEn; }
        else roadmapItems.push({ ...def });
      }
      cats.roadmap = roadmapItems;
      merged.catalogs = cats;
    }
    merged.v = 9;
  }
  if ((raw.v ?? 1) < 10) {
    // Migrace na 1.0.1 (oprava exploitů prestige/Zatmění): postup, loot,
    // ozvěny, měny, editor i nastavení zůstávají. Prestige se nově počítá
    // z aktuálního běhu: hráč před prvním prestige si běh drží celý,
    // po prestige se běh odvodí konzervativně z aktuální zóny.
    // Zatmění vyžaduje 10 prestige od posledního; bez záznamu se odvodí
    // z celkových prestige (před prvním Zatmění platí všechny).
    const prestiges = clampInt(merged.prestiges, 0, 100000, 0);
    const eclipses = clampInt(merged.eclipses, 0, 100000, 0);
    merged.runHighestZone = prestiges === 0
      ? clampInt(merged.highestZone, 1, 12, 1)
      : clampInt(merged.zone, 1, 12, 1);
    merged.runBossKills = prestiges === 0
      ? clampInt(merged.stats?.bossKills, 0, 1000000, 0)
      : 0;
    merged.prestigesSinceEclipse = eclipses === 0 ? prestiges : prestiges % 10;
    merged.v = 10;
  }
  if ((raw.v ?? 1) < 11) {
    // Migrace na 1.0.2 Dopad a ozvěna: postup, loot, ozvěny, měny,
    // editor i nastavení zůstávají. Nová nastavení dostanou výchozí
    // hodnoty v sanitizaci; editorové katalogy se doplní o nové FX
    // a zvukové podpisy a známé prvky dostanou parametry časové osy /
    // stereo podpisu, aniž by se přepsaly hráčovy hodnoty a varianty.
    merged.settings = { ...base.settings, ...merged.settings };
    if (merged.catalogs) {
      const cats = JSON.parse(JSON.stringify(merged.catalogs)) as Catalogs;
      const defaults = defaultCatalogs();
      for (const cat of ["fx", "sfx", "music", "roadmap"]) {
        const items = cats[cat] ?? [];
        for (const def of defaults[cat] ?? []) {
          const item = items.find((i) => i.id === def.id);
          if (!item) items.push(JSON.parse(JSON.stringify(def)) as CatalogItem);
          else if (cat === "fx" && !item.fx && def.fx) item.fx = { ...def.fx, palette: [...def.fx.palette] };
          else if (cat === "sfx" && !item.audio && def.audio) item.audio = { ...def.audio, notes: [...def.audio.notes] };
          else if (cat === "roadmap") {
            item.value = def.value;
            item.descCs = def.descCs;
            item.descEn = def.descEn;
          }
        }
        cats[cat] = items;
      }
      merged.catalogs = cats;
    }
    merged.v = 11;
  }
  if ((raw.v ?? 1) < 12) {
    // Migrace na 1.0.3 (konec offline progresu): postup, loot, ozvěny,
    // měny, editor i nastavení zůstávají přesně jak byly, nic se nemaže
    // a za dobu mimo hru se nic nepřipisuje. Rozjeté expedice se převedou
    // z reálného času na aktivní čas: započítá se jen doba do lastSeen
    // (poslední uložení při zapnuté hře), takže expedice hotová už před
    // zavřením zůstane k vyzvednutí a rozjetá pokračuje od stejného místa;
    // absence po zavření jí nic nepřidá. Editorový parametr offlineHours
    // mizí (sanitizeCatalogs) a texty slibující offline progres se obnoví
    // na nové znění; ostatní úpravy hráče zůstávají.
    const lastSeen = typeof merged.lastSeen === "number" && Number.isFinite(merged.lastSeen)
      ? merged.lastSeen : 0;
    merged.expeditions = (Array.isArray(merged.expeditions) ? merged.expeditions : [])
      .map((r) => {
        const old = r as unknown as Record<string, unknown>;
        const startedAt = clampNum(old.startedAt, 0, 4102444800000, lastSeen);
        const def = EXPEDITION_BY_ID.get(r.defId);
        const legacyDuration = typeof old.endsAt === "number" && Number.isFinite(old.endsAt)
          ? (old.endsAt - startedAt) / 1000 : 0;
        const durationSec = Math.max(60,
          clampNum(old.durationSec, 60, 7 * 24 * 3600, 0) ||
          (legacyDuration > 0 ? legacyDuration : def?.durationSec ?? 300));
        const earnedUntil = Math.min(
          lastSeen > 0 ? lastSeen : startedAt,
          startedAt + durationSec * 1000,
        );
        const elapsedSec = typeof old.elapsedSec === "number" && Number.isFinite(old.elapsedSec)
          ? clampNum(old.elapsedSec, 0, durationSec, 0)
          : clampNum((earnedUntil - startedAt) / 1000, 0, durationSec, 0);
        return { ...r, startedAt, durationSec, elapsedSec };
      });
    if (merged.catalogs) {
      const cats = JSON.parse(JSON.stringify(merged.catalogs)) as Catalogs;
      const defaults = defaultCatalogs();
      const offlinePromise =
        /offline (progres|progress|zisk|gains|strop|cap|až|up to)|návrat i offline|returns? (even )?offline|returning even offline/i;
      for (const [cat, items] of Object.entries(cats)) {
        const defById = new Map((defaults[cat] ?? []).map((d) => [d.id, d]));
        for (const item of items ?? []) {
          const def = defById.get(item.id);
          if (!def) continue;
          if (cat === "roadmap" || offlinePromise.test(
            `${item.nameCs} ${item.nameEn} ${item.descCs} ${item.descEn}`)) {
            item.nameCs = def.nameCs; item.nameEn = def.nameEn;
            item.descCs = def.descCs; item.descEn = def.descEn;
            if (cat === "roadmap") item.value = def.value;
          }
        }
      }
      // poznámka o aktivním progresu v editoru (kategorie Balance)
      const balance = cats.balance ?? [];
      const note = (defaults.balance ?? []).find((d) => d.id === "activeProgressOnly");
      if (note && !balance.some((i) => i.id === note.id)) balance.push({ ...note });
      cats.balance = balance.filter((i) => i.id !== "offlineHours");
      const roadmapItems = cats.roadmap ?? [];
      for (const def of defaults.roadmap ?? []) {
        if (!roadmapItems.some((i) => i.id === def.id)) roadmapItems.push({ ...def });
      }
      cats.roadmap = roadmapItems;
      merged.catalogs = cats;
    }
    merged.v = 12;
  }
  if ((raw.v ?? 1) < 13) {
    // Migrace na 1.1.0 (combo klikání + trvalá vylepšení, konec
    // rezonance): postup, loot, ozvěny, měny, editor i nastavení
    // zůstávají. Combo začíná na Lv 1, existující hráč dostane body
    // trvalého vylepšení zpětně za už dosažené levely (level - 1),
    // rezonanční achievementy a efekty výbavy se převedou na combo
    // ekvivalenty a rekord bestCombo nově znamená nejlepší combo
    // level (starý streak se nepřenáší). Web/wiki a plán se obnoví
    // na úplný průvodce a detail každého prvku.
    const level = clampInt(merged.level, 1, 200, 1);
    merged.comboLevel = 1;
    merged.comboPoints = 0;
    merged.comboIdleSec = 0;
    const retroPoints = Math.max(0, level - 1);
    merged.permanent = {
      points: retroPoints, totalEarned: retroPoints, spent: {},
    };
    const legacyResonant = typeof legacyStats.resonant === "number"
      ? legacyStats.resonant : 0;
    merged.stats = {
      ...merged.stats,
      comboLevelUps: Math.min(100, Math.floor(legacyResonant / 5)),
    };
    if (Array.isArray(merged.achievements)) {
      merged.achievements = Array.from(new Set(merged.achievements.map(
        (id) => typeof id === "string" ? id.replace(/^resonant-/, "combo-") : id,
      )));
    }
    for (const it of [...(merged.inventory ?? []),
      ...Object.values(merged.equipped ?? {})]) {
      if (it && it.effect === "resonanceSurge") it.effect = "comboSurge";
    }
    if (merged.records && typeof merged.records === "object") {
      merged.records = {
        ...merged.records,
        bestLevel: Math.max(merged.records.bestLevel ?? 1, level),
        bestCombo: 1,
      };
    }
    if (merged.catalogs) {
      const cats = JSON.parse(JSON.stringify(merged.catalogs)) as Catalogs;
      const defaults = defaultCatalogs();
      // Úplný web/průvodce/wiki a plán: známé položky se obnoví na
      // nové znění (vč. nových kroků průvodce), vlastní položky a
      // varianty assetů hráče zůstávají.
      for (const cat of ["web", "roadmap"]) {
        const items = cats[cat] ?? [];
        for (const def of defaults[cat] ?? []) {
          const item = items.find((i) => i.id === def.id);
          if (!item) items.push({ ...def });
          else {
            item.nameCs = def.nameCs; item.nameEn = def.nameEn;
            item.descCs = def.descCs; item.descEn = def.descEn;
            item.value = def.value; item.value2 = def.value2;
            item.kind = def.kind;
          }
        }
        cats[cat] = items;
      }
      // Nové balanční parametry comba a ultimátky doplnit, hráčovy
      // hodnoty ostatních parametrů neměnit.
      const balance = cats.balance ?? [];
      for (const def of defaults.balance ?? []) {
        if (!balance.some((i) => i.id === def.id)) balance.push({ ...def });
      }
      cats.balance = balance;
      // Nekromantova nová pasivka (+15 % clicker poškození) do katalogu.
      const necro = (cats.classes ?? []).find((i) => i.id === "necromancer");
      const necroDef = (defaults.classes ?? []).find((i) => i.id === "necromancer");
      if (necro && necroDef && !/clicker/i.test(necro.descCs + necro.descEn)) {
        necro.descCs = necroDef.descCs;
        necro.descEn = necroDef.descEn;
      }
      merged.catalogs = cats;
    }
    const mergedRecord = merged as unknown as Record<string, unknown>;
    delete mergedRecord.resonance;
    delete mergedRecord.combo;
    delete (merged.stats as unknown as Record<string, unknown>).resonant;
    merged.v = 13;
  }
  if ((raw.v ?? 1) < 14) {
    // Migrace na 1.2.0 (statistiky a efekty všech schopností, strom
    // klikání, popisky nad postavou): postup, loot, ozvěny, měny,
    // editor i nastavení zůstávají. Existující hráč dostane jiskry
    // ozvěn zpětně za dosavadní klepnutí (1 za 20, strop 300),
    // schopnosti dostanou vlastní efekty a ultimátky jména; hráčovy
    // vlastní úpravy čísel v editoru se nemění, obnoví se jen
    // výchozí hodnoty a popisy ze staré verze.
    const retroSparks = Math.min(300,
      Math.floor((merged.stats?.clicks ?? 0) / SPARK_EVERY_TAPS));
    if (!raw.clickTree) {
      merged.clickTree = {
        sparks: retroSparks, totalSparks: retroSparks,
        tapCounter: 0, nodes: {}, respecs: 0,
      };
    }
    if (merged.settings && typeof merged.settings.nameplates !== "boolean") {
      merged.settings.nameplates = true;
    }
    // Strom klikání se odemyká na úrovni 2 běhu; kdo už ji má, popup
    // nedostane (novinku oznamuje changelog), ostatní ho uvidí při
    // odemčení.
    if (merged.started && merged.level >= 2 &&
      !merged.unlocksSeen.includes("clickTree")) {
      merged.unlocksSeen = [...merged.unlocksSeen, "clickTree"];
    }
    if (merged.catalogs) {
      const cats = JSON.parse(JSON.stringify(merged.catalogs)) as Catalogs;
      const defaults = defaultCatalogs();
      // Schopnosti: doplnit ultimátky a parametry efektů; výchozí
      // čísla/popisy staré verze obnovit na nové, vlastní úpravy nechat.
      const oldMult = [1.1, 0.9, 1.7, 3.6];
      const oldCd = [20, 30, 45, 90];
      const abilities = cats.abilities ?? [];
      for (const def of defaults.abilities ?? []) {
        const item = abilities.find((i) => i.id === def.id);
        if (!item) { abilities.push(JSON.parse(JSON.stringify(def))); continue; }
        const m = /-ab(\d)$/.exec(def.id);
        const idx = m ? Number(m[1]) : -1;
        const wasDefault = idx >= 0 &&
          item.value === oldMult[idx] && item.value2 === oldCd[idx];
        if (wasDefault) {
          item.value = def.value;
          item.value2 = def.value2;
          item.nameCs = def.nameCs; item.nameEn = def.nameEn;
          item.descCs = def.descCs; item.descEn = def.descEn;
          item.kind = def.kind;
        }
        if (!item.ability && def.ability) {
          item.ability = JSON.parse(JSON.stringify(def.ability));
        }
      }
      cats.abilities = abilities;
      // Nové prvky ostatních kategorií doplnit, úpravy hráče nechat.
      for (const cat of ["clickTree", "currencies", "achievements",
        "unlocks", "balance"]) {
        const items = cats[cat] ?? [];
        for (const def of defaults[cat] ?? []) {
          if (!items.some((i) => i.id === def.id)) {
            items.push(JSON.parse(JSON.stringify(def)));
          }
        }
        cats[cat] = items;
      }
      // Web/wiki a plán: známé položky obnovit na nové znění 1.2.0.
      for (const cat of ["web", "roadmap"]) {
        const items = cats[cat] ?? [];
        for (const def of defaults[cat] ?? []) {
          const item = items.find((i) => i.id === def.id);
          if (!item) items.push(JSON.parse(JSON.stringify(def)));
          else {
            item.nameCs = def.nameCs; item.nameEn = def.nameEn;
            item.descCs = def.descCs; item.descEn = def.descEn;
            item.value = def.value; item.value2 = def.value2;
            item.kind = def.kind;
          }
        }
        cats[cat] = items;
      }
      merged.catalogs = cats;
    }
    merged.v = 14;
  }
  if ((raw.v ?? 1) < 15) {
    // Migrace na 1.3.0 Pravidla království: postup, loot, ozvěny,
    // měny, editor i nastavení zůstávají. Editorové katalogy se
    // doplní o kategorie Pravidla assetů / schopností / spawnování
    // a popisy zón, nepřátel a bossů se obnoví na znění s pravidly
    // (číselné hodnoty a varianty assetů hráče zůstávají); web/wiki
    // a plán se obnoví na 1.3.0.
    if (merged.catalogs) {
      const cats = JSON.parse(JSON.stringify(merged.catalogs)) as Catalogs;
      const defaults = defaultCatalogs();
      for (const cat of ["assetRules", "abilityRules", "spawnRules"]) {
        const items = cats[cat] ?? [];
        for (const def of defaults[cat] ?? []) {
          if (!items.some((i) => i.id === def.id)) {
            items.push(JSON.parse(JSON.stringify(def)));
          }
        }
        cats[cat] = items;
      }
      for (const cat of ["zones", "enemies", "bosses"]) {
        for (const item of cats[cat] ?? []) {
          const def = (defaults[cat] ?? []).find((d) => d.id === item.id);
          if (def) { item.descCs = def.descCs; item.descEn = def.descEn; }
        }
      }
      for (const cat of ["web", "roadmap"]) {
        const items = cats[cat] ?? [];
        for (const def of defaults[cat] ?? []) {
          const item = items.find((i) => i.id === def.id);
          if (!item) items.push(JSON.parse(JSON.stringify(def)));
          else {
            item.nameCs = def.nameCs; item.nameEn = def.nameEn;
            item.descCs = def.descCs; item.descEn = def.descEn;
            item.value = def.value; item.value2 = def.value2;
            item.kind = def.kind;
          }
        }
        cats[cat] = items;
      }
      merged.catalogs = cats;
    }
    merged.v = 15;
  }
  if ((raw.v ?? 1) < 16) {
    // Migrace na 1.4.0 Tlačítka, která mluví: postup, loot, ozvěny,
    // měny, editor i nastavení zůstávají. Editor se doplní o kategorie
    // Akční tlačítka a popisky + Požadavky a ceny a o nová pravidla
    // assetů tlačítek/čipů/popisků; web/wiki a plán se obnoví na 1.4.0.
    if (merged.catalogs) {
      const cats = JSON.parse(JSON.stringify(merged.catalogs)) as Catalogs;
      const defaults = defaultCatalogs();
      for (const cat of ["actionButtons", "requirements", "assetRules"]) {
        const items = cats[cat] ?? [];
        for (const def of defaults[cat] ?? []) {
          if (!items.some((i) => i.id === def.id)) {
            items.push(JSON.parse(JSON.stringify(def)));
          }
        }
        cats[cat] = items;
      }
      for (const cat of ["web", "roadmap"]) {
        const items = cats[cat] ?? [];
        for (const def of defaults[cat] ?? []) {
          const item = items.find((i) => i.id === def.id);
          if (!item) items.push(JSON.parse(JSON.stringify(def)));
          else {
            item.nameCs = def.nameCs; item.nameEn = def.nameEn;
            item.descCs = def.descCs; item.descEn = def.descEn;
            item.value = def.value; item.value2 = def.value2;
            item.kind = def.kind;
          }
        }
        cats[cat] = items;
      }
      merged.catalogs = cats;
    }
    merged.v = 16;
  }
  if ((raw.v ?? 1) < 17) {
    // Migrace na 1.5.0 Statistiky na očích: postup, loot (vč. hodnot
    // affixů), ozvěny, měny, editor i nastavení zůstávají beze změny
    // hodnoty. Editor se doplní o kategorii Statistiky hrdiny a nové
    // typy affixů; existující předměty dostanou nové statistiky ze
    // svého slotu/síly, takže žádný kus neztrácí hodnotu. Web/wiki
    // a plán se obnoví na 1.5.0.
    if (merged.catalogs) {
      const cats = JSON.parse(JSON.stringify(merged.catalogs)) as Catalogs;
      const defaults = defaultCatalogs();
      for (const cat of ["heroStats", "affixes", "assetRules"]) {
        const items = cats[cat] ?? [];
        for (const def of defaults[cat] ?? []) {
          if (!items.some((i) => i.id === def.id)) {
            items.push(JSON.parse(JSON.stringify(def)));
          }
        }
        cats[cat] = items;
      }
      for (const cat of ["web", "roadmap"]) {
        const items = cats[cat] ?? [];
        for (const def of defaults[cat] ?? []) {
          const item = items.find((i) => i.id === def.id);
          if (!item) items.push(JSON.parse(JSON.stringify(def)));
          else {
            item.nameCs = def.nameCs; item.nameEn = def.nameEn;
            item.descCs = def.descCs; item.descEn = def.descEn;
            item.value = def.value; item.value2 = def.value2;
            item.kind = def.kind;
          }
        }
        cats[cat] = items;
      }
      merged.catalogs = cats;
    }
    merged.v = 17;
  }
  if ((raw.v ?? 1) < 18) {
    // Migrace na 1.6.0 Dílna schopností: postup, loot, ozvěny, měny,
    // editor i nastavení zůstávají. Dílna začíná prázdná, existující
    // hráč dostane zpětně esenci za poražené bosse (2 za bosse, max
    // 60) a startovní úlomky pásem, které už prošel, aby mohl hned
    // tvořit. Editor se doplní o jádra, komponenty, recepty a
    // pravidla kovárny; web/wiki a plán se obnoví na 1.6.0.
    const bossKills = clampNum(
      (raw.stats as { bossKills?: unknown } | undefined)?.bossKills, 0, 1e9, 0);
    merged.workshop.essence = Math.max(
      merged.workshop.essence || 0, Math.min(60, Math.floor(bossKills) * 2));
    const highest = clampInt(merged.highestZone, 1, 12, 1);
    for (let band = 0; band < 4; band++) {
      if (highest > band * 3) {
        merged.workshop.materials[band] = Math.max(
          merged.workshop.materials[band] ?? 0, 12);
      }
    }
    if (merged.catalogs) {
      const cats = JSON.parse(JSON.stringify(merged.catalogs)) as Catalogs;
      const defaults = defaultCatalogs();
      for (const cat of ["abilityCores", "abilityMods", "craftRecipes",
        "forgeRules", "assetRules", "actionButtons", "requirements",
        "currencies", "fx"]) {
        const items = cats[cat] ?? [];
        for (const def of defaults[cat] ?? []) {
          if (!items.some((i) => i.id === def.id)) {
            items.push(JSON.parse(JSON.stringify(def)));
          }
        }
        cats[cat] = items;
      }
      for (const cat of ["web", "roadmap"]) {
        const items = cats[cat] ?? [];
        for (const def of defaults[cat] ?? []) {
          const item = items.find((i) => i.id === def.id);
          if (!item) items.push(JSON.parse(JSON.stringify(def)));
          else {
            item.nameCs = def.nameCs; item.nameEn = def.nameEn;
            item.descCs = def.descCs; item.descEn = def.descEn;
            item.value = def.value; item.value2 = def.value2;
            item.kind = def.kind;
          }
        }
        cats[cat] = items;
      }
      merged.catalogs = cats;
    }
    merged.v = 18;
  }
  if ((raw.v ?? 1) < 19) {
    // Migrace na 1.7.0 Kniha království: dokumentace všech systémů
    // (docs/) a doplněné kapitoly wiki. Postup, loot, ozvěny, měny,
    // editor i nastavení zůstávají beze změny; web/wiki a plán se
    // obnoví na 1.7.0, vlastní úpravy ostatních kategorií zůstávají.
    if (merged.catalogs) {
      const cats = JSON.parse(JSON.stringify(merged.catalogs)) as Catalogs;
      const defaults = defaultCatalogs();
      for (const cat of ["web", "roadmap"]) {
        const items = cats[cat] ?? [];
        for (const def of defaults[cat] ?? []) {
          const item = items.find((i) => i.id === def.id);
          if (!item) items.push(JSON.parse(JSON.stringify(def)));
          else {
            item.nameCs = def.nameCs; item.nameEn = def.nameEn;
            item.descCs = def.descCs; item.descEn = def.descEn;
            item.value = def.value; item.value2 = def.value2;
            item.kind = def.kind;
          }
        }
        cats[cat] = items;
      }
      merged.catalogs = cats;
    }
    merged.v = 19;
  }
  if ((raw.v ?? 1) < 20) {
    // Migrace na 2.7.0 Combo Points: starý combo level + postup
    // v baru se převede poměrně na body nových prahů (Lv 10 =
    // 10 000 bodů), aby hráč o dosažený level nepřišel. Katalog
    // combo levelů se obnoví na bodové prahy a do Balance přibudou
    // parametry klesání; ostatní postup i editor zůstávají.
    const oldLevel = clampInt(merged.comboLevel, 1, COMBO_MAX_LEVEL, 1);
    const oldReq = [12, 24, 48, 96, 192, 384, 768, 1536, 3072];
    const oldProg = clampNum(
      (raw as Record<string, unknown>).comboProgress, 0, 1e9, 0);
    if (oldLevel >= COMBO_MAX_LEVEL) {
      merged.comboPoints = COMBO_THRESHOLDS[COMBO_MAX_LEVEL - 1]!;
    } else {
      const frac = Math.max(0, Math.min(1, oldProg / (oldReq[oldLevel - 1] ?? 12)));
      const from = COMBO_THRESHOLDS[oldLevel - 1]!;
      const to = COMBO_THRESHOLDS[oldLevel]!;
      merged.comboPoints = Math.round(from + frac * (to - from));
    }
    merged.comboIdleSec = 0;
    merged.comboLevel = comboLevelForPoints(merged.comboPoints);
    delete (merged as unknown as Record<string, unknown>).comboProgress;
    if (merged.catalogs) {
      const cats = JSON.parse(JSON.stringify(merged.catalogs)) as Catalogs;
      const defaults = defaultCatalogs();
      for (const cat of ["comboLevels", "web", "roadmap"]) {
        const items = cats[cat] ?? [];
        for (const def of defaults[cat] ?? []) {
          const item = items.find((i) => i.id === def.id);
          if (!item) items.push(JSON.parse(JSON.stringify(def)));
          else {
            item.nameCs = def.nameCs; item.nameEn = def.nameEn;
            item.descCs = def.descCs; item.descEn = def.descEn;
            if (cat === "comboLevels" || cat === "web" || cat === "roadmap") {
              item.value = def.value; item.value2 = def.value2;
            }
            item.kind = def.kind;
          }
        }
        cats[cat] = items;
      }
      const balance = cats.balance ?? [];
      for (const def of defaults.balance ?? []) {
        if (!balance.some((i) => i.id === def.id)) balance.push({ ...def });
      }
      cats.balance = balance;
      merged.catalogs = cats;
    }
    merged.v = 20;
  }
  if ((raw.v ?? 1) < 21) {
    // Migrace na 2.8.0 Batoh 64 slotů: kapacita batohu je základ
    // z editoru (64) + bonusové sloty z budoucích upgradů. Stávající
    // předměty se nikdy nemažou – i když jich je víc než kapacita,
    // zůstanou a batoh ukáže přetečení. Do Balance přibude
    // parametr kapacity, web/wiki a plán se obnoví.
    merged.bagBonusSlots = clampInt(merged.bagBonusSlots, 0, 100000, 0);
    if (merged.catalogs) {
      const cats = JSON.parse(JSON.stringify(merged.catalogs)) as Catalogs;
      const defaults = defaultCatalogs();
      const balance = cats.balance ?? [];
      for (const def of defaults.balance ?? []) {
        if (!balance.some((i) => i.id === def.id)) balance.push({ ...def });
      }
      cats.balance = balance;
      for (const cat of ["web", "roadmap"]) {
        const items = cats[cat] ?? [];
        for (const def of defaults[cat] ?? []) {
          const item = items.find((i) => i.id === def.id);
          if (!item) items.push(JSON.parse(JSON.stringify(def)));
          else {
            item.nameCs = def.nameCs; item.nameEn = def.nameEn;
            item.descCs = def.descCs; item.descEn = def.descEn;
            item.value = def.value; item.value2 = def.value2;
            item.kind = def.kind;
          }
        }
        cats[cat] = items;
      }
      merged.catalogs = cats;
    }
    merged.v = 21;
  }
  if ((raw.v ?? 1) < 22) {
    // Migrace na 2.9.0 UI/HUD vrstva: přibude editovatelné rozložení
    // rozhraní (posun/velikost/popisky prvků, ukládané po dvojím
    // potvrzení). Starý save začíná na výchozím rozložení; postup,
    // loot, měny, editor i assety zůstávají beze změny.
    merged.uiLayout = sanitizeUiLayout(raw.uiLayout);
    merged.v = 22;
  }
  if (!merged.records || typeof merged.records.playerId !== "string") {
    merged.records = {
      playerId: "p-" + Date.now().toString(36) + "-" + Math.floor(Math.random() * 1e9).toString(36),
      heroName: "", bestLevel: merged.level, bestCombo: merged.comboLevel ?? 1,
      firstPlayedAt: Date.now(),
    };
  }
  sanitizeState(merged);
  syncHeroClass(merged);
  return merged;
}

/** Důkladná sanitizace savu (1.0.1): poškozené hodnoty se oříznou na
 * platné rozsahy, neplatné předměty/ozvěny/expedice se zahodí, platný
 * postup hráče se nikdy nesníží. */
function sanitizeState(s: GameState): void {
  const raw = s as unknown as Record<string, unknown>;
  s.lang = s.lang === "en" ? "en" : "cs";
  s.started = s.started === true;
  if (!CLASS_DEFS.some((c) => c.id === s.classId)) s.classId = "knight";
  s.level = clampInt(s.level, 1, 200, 1);
  s.xp = clampNum(s.xp, 0, 1e15, 0);
  for (const k of ["gold", "dust", "crystals", "shards", "cores", "echoShards", "dawnCrystals"] as const) {
    s[k] = clampNum(s[k], 0, 1e15, 0);
  }
  s.zone = clampInt(s.zone, 1, 12, 1);
  s.highestZone = Math.max(s.zone, clampInt(s.highestZone, 1, 12, s.zone));
  s.runHighestZone = clampInt(s.runHighestZone, 1, 12, 1);
  s.runBossKills = clampInt(s.runBossKills, 0, 1000000, 0);
  s.killsInZone = clampInt(s.killsInZone, 0, 10, 0);
  s.heroHp = typeof s.heroHp === "number" && Number.isFinite(s.heroHp) && s.heroHp >= 0
    ? s.heroHp : -1;
  // Combo Points (2.7.0): body 0..Combo Max, level se vždy
  // odvozuje z prahů (editor), idle čas se po načtení nuluje –
  // klesání nikdy neběží offline.
  {
    const comboItems = catalogsOf(s).comboLevels;
    s.comboPoints = clampNum(s.comboPoints, 0, comboMaxPoints(comboItems), 0);
    s.comboLevel = comboLevelForPoints(s.comboPoints, comboItems);
    s.comboIdleSec = 0;
    delete raw.comboProgress;
  }
  s.bagBonusSlots = clampInt(s.bagBonusSlots, 0, 100000, 0);
  s.prestiges = clampInt(s.prestiges, 0, 100000, 0);
  s.prestigesSinceEclipse = clampInt(s.prestigesSinceEclipse, 0, 100000, 0);
  s.eclipses = clampInt(s.eclipses, 0, 100000, 0);
  s.dawnbreaks = clampInt(s.dawnbreaks, 0, 100000, 0);

  const rarityIds = new Set<string>(RARITIES.map((r) => r.id));
  const affixIds = new Set<string>(AFFIX_DEFS.map((a) => a.id));
  const usedUids = new Set<string>();
  const cleanItem = (entry: unknown, expectSlot?: Slot): Item | null => {
    if (!entry || typeof entry !== "object" || Array.isArray(entry)) return null;
    const e = entry as Record<string, unknown>;
    const slot = SLOTS.includes(e.slot as Slot) ? (e.slot as Slot) : null;
    if (!slot || (expectSlot && slot !== expectSlot)) return null;
    let uid = cleanStr(e.uid, 80);
    if (!uid || usedUids.has(uid)) uid = "fix-" + Math.random().toString(36).slice(2, 10);
    usedUids.add(uid);
    const affixes = (Array.isArray(e.affixes) ? e.affixes : [])
      .filter((a): a is { id: string; value: number } =>
        !!a && typeof a === "object" &&
        affixIds.has((a as { id?: string }).id ?? "") &&
        typeof (a as { value?: unknown }).value === "number" &&
        Number.isFinite((a as { value: number }).value))
      .slice(0, 6)
      .map((a) => ({ id: a.id, value: clampNum(a.value, -1, 2, 0) }));
    const item: Item = {
      uid, slot,
      baseIdx: clampInt(e.baseIdx, 0, 63, 0),
      suffixIdx: clampInt(e.suffixIdx, 0, 63, 0),
      rarity: rarityIds.has(e.rarity as string) ? (e.rarity as string) : "common",
      level: clampInt(e.level, 1, 12, 1),
      power: clampNum(e.power, 0, 1e15, 1),
      plus: clampInt(e.plus, 0, 10, 0),
      affixes,
      locked: e.locked === true,
      seed: clampInt(e.seed, -1e9, 1e9, hashSeed(uid)),
      lockedAffix: clampInt(e.lockedAffix, -1, Math.max(-1, affixes.length - 1), -1),
    };
    // 1.1.0: starý efekt Vlna rezonance se převádí na Vlnu comba.
    const effectId = e.effect === "resonanceSurge" ? "comboSurge" : e.effect;
    if (typeof effectId === "string" && ECHO_ITEM_EFFECTS.some((x) => x.id === effectId)) item.effect = effectId;
    if (typeof e.setPieceId === "string" && SET_PIECE_BY_ID.has(e.setPieceId)) {
      item.setPieceId = e.setPieceId;
      item.setId = SET_PIECE_BY_ID.get(e.setPieceId)?.setId;
    }
    if (typeof e.legendaryId === "string" && LEGENDARY_BY_ID.has(e.legendaryId)) item.legendaryId = e.legendaryId;
    // 1.0.1: i dříve získané setové/legendární zbraně mají typ podle názvu.
    if (slot === "weapon" && item.legendaryId) {
      item.baseIdx = LEGENDARY_WEAPON_BASE[item.legendaryId] ?? item.baseIdx;
    } else if (slot === "weapon" && item.setPieceId) {
      item.baseIdx = SET_WEAPON_BASE[item.setPieceId] ?? item.baseIdx;
    }
    if (typeof e.xp === "number" && Number.isFinite(e.xp)) item.xp = clampNum(e.xp, 0, 1e9, 0);
    if (slot === "gem") item.gemTier = clampInt(e.gemTier, 1, 5, 1);
    return item;
  };
  s.inventory = (Array.isArray(s.inventory) ? s.inventory : [])
    .map((i) => cleanItem(i)).filter((i): i is Item => i !== null).slice(0, 5000);
  const equipped: Partial<Record<Slot, Item>> = {};
  for (const slot of SLOTS) {
    const it = cleanItem((s.equipped as Record<string, unknown>)?.[slot], slot);
    if (it) equipped[slot] = it;
  }
  s.equipped = equipped;

  const echoIds = new Set<string>();
  s.echoes = (Array.isArray(s.echoes) ? s.echoes : [])
    .filter((e) => e && typeof e === "object")
    .map((e) => {
      const r = e as unknown as Record<string, unknown>;
      let id = cleanStr(r.id, 80);
      if (!id || echoIds.has(id)) id = "echo-fix-" + Math.random().toString(36).slice(2, 10);
      echoIds.add(id);
      return {
        id,
        classId: CLASS_DEFS.some((c) => c.id === r.classId) ? (r.classId as string) : "knight",
        name: cleanStr(r.name, 80), date: cleanStr(r.date, 40),
        power: clampNum(r.power, 0, 1e15, 20),
        level: clampInt(r.level, 0, 10000, 0),
        active: r.active === true,
        seed: clampInt(r.seed, -1e9, 1e9, hashSeed(id)),
      };
    }).slice(0, 500);
  s.expeditions = (Array.isArray(s.expeditions) ? s.expeditions : [])
    .filter((r) => r && typeof r === "object" && EXPEDITION_BY_ID.has((r as ExpeditionRun).defId))
    .map((r) => {
      const def = EXPEDITION_BY_ID.get(r.defId);
      const durationSec = clampNum(r.durationSec, 60, 7 * 24 * 3600, def?.durationSec ?? 300);
      return {
        id: cleanStr(r.id, 80) || "exp-fix-" + Math.random().toString(36).slice(2, 10),
        defId: r.defId,
        echoIds: cleanStrList(r.echoIds, 4).filter((id) => echoIds.has(id)),
        startedAt: clampNum(r.startedAt, 0, 4102444800000, Date.now()),
        durationSec,
        // Starý formát bez elapsedSec (endsAt v minulosti) nic nepřidá:
        // bez záznamu odehraného času expedice začíná od nuly aktivního
        // času, nikdy se nedopočítá z reálného času (1.0.3).
        elapsedSec: clampNum(r.elapsedSec, 0, durationSec, 0),
        zone: clampInt(r.zone, 1, 12, 1),
        factor: clampNum(r.factor, 0, 2, 0.35),
        compBonus: clampNum(r.compBonus, 0, 1, 0),
      };
    })
    .filter((r) => r.echoIds.length > 0)
    .slice(0, MAX_EXPEDITIONS);

  const cleanRecord = (v: unknown, max: number): Record<string, number> => {
    const out: Record<string, number> = {};
    if (v && typeof v === "object" && !Array.isArray(v)) {
      for (const [k, val] of Object.entries(v as Record<string, unknown>)) {
        if (typeof val === "number" && Number.isFinite(val)) {
          out[k.slice(0, 80)] = clampNum(val, 0, max, 0);
        }
      }
    }
    return out;
  };
  // Trvalá vylepšení (1.1.0): nezáporné celé body; neznámá ID
  // utracených bodů se drží (po importu katalogu můžou znovu platit),
  // odvozené bonusy je do té doby ignorují.
  {
    const spentRaw = cleanRecord(s.permanent?.spent, 100000);
    const spent: Record<string, number> = {};
    for (const [id, n] of Object.entries(spentRaw).slice(0, 200)) {
      const count = Math.floor(n);
      if (count > 0) spent[id] = count;
    }
    const points = clampInt(s.permanent?.points, 0, 1000000, 0);
    const spentTotal = Object.values(spent).reduce((a, b) => a + b, 0);
    s.permanent = {
      points,
      totalEarned: Math.max(
        clampInt(s.permanent?.totalEarned, 0, 1000000, 0),
        points + spentTotal,
      ),
      spent,
    };
  }
  // Strom klikání (1.2.0): nezáporné jiskry a úrovně uzlů; neznámá
  // ID uzlů se drží (po importu katalogu můžou znovu platit).
  {
    const nodesRaw = cleanRecord(s.clickTree?.nodes, 1000);
    const nodes: Record<string, number> = {};
    for (const [id, n] of Object.entries(nodesRaw).slice(0, 200)) {
      const lvl = Math.floor(n);
      if (lvl > 0) nodes[id] = lvl;
    }
    const sparks = clampInt(s.clickTree?.sparks, 0, 100000000, 0);
    s.clickTree = {
      sparks,
      totalSparks: Math.max(
        clampInt(s.clickTree?.totalSparks, 0, 100000000, 0), sparks),
      tapCounter: clampInt(s.clickTree?.tapCounter, 0, 100000, 0),
      nodes,
      respecs: clampInt(s.clickTree?.respecs, 0, 100000, 0),
    };
  }
  // Dílna schopností (1.6.0): esence a úlomky nezáporné, recepty
  // vlastních schopností jen se známými komponentami, nasazení jen
  // na existující vlastní schopnosti.
  {
    const cleanRecipe = (rawRecipe: unknown): ForgedRecipe | null => {
      const r = (rawRecipe && typeof rawRecipe === "object"
        ? rawRecipe : {}) as Record<string, unknown>;
      if (typeof r.coreId !== "string" || !CORE_BY_ID.has(r.coreId)) {
        return null;
      }
      const pick = (kind: "element" | "shape" | "trigger" | "rider" | "risk",
        value: unknown, fallback: string) =>
        typeof value === "string" && modById(kind, value).id === value
          ? value : fallback;
      return {
        coreId: r.coreId,
        elementId: pick("element", r.elementId, DEFAULT_RECIPE.elementId),
        shapeId: pick("shape", r.shapeId, DEFAULT_RECIPE.shapeId),
        triggerId: pick("trigger", r.triggerId, DEFAULT_RECIPE.triggerId),
        riderId: pick("rider", r.riderId, DEFAULT_RECIPE.riderId),
        riskId: pick("risk", r.riskId, DEFAULT_RECIPE.riskId),
        empower: clampInt(r.empower, 0, 3, 0),
      };
    };
    const seenIds = new Set<string>();
    const abilities = (Array.isArray(s.workshop?.abilities)
      ? s.workshop.abilities : [])
      .filter((a) => a && typeof a === "object")
      .map((a) => {
        const r = a as unknown as Record<string, unknown>;
        let id = cleanStr(r.id, 80);
        if (!id || seenIds.has(id)) {
          id = "forged-fix-" + Math.random().toString(36).slice(2, 10);
        }
        const recipe = cleanRecipe(r.recipe);
        if (!recipe) return null;
        seenIds.add(id);
        return {
          id,
          recipe,
          createdAt: clampNum(r.createdAt, 0, 4102444800000, Date.now()),
        };
      })
      .filter((a): a is NonNullable<typeof a> => a !== null)
      .slice(0, 200);
    const equippedRaw = Array.isArray(s.workshop?.equipped)
      ? s.workshop.equipped : [];
    s.workshop = {
      essence: clampInt(s.workshop?.essence, 0, 100000000, 0),
      materials: [0, 1, 2, 3].map((i) =>
        clampInt(s.workshop?.materials?.[i], 0, 100000000, 0)),
      abilities,
      equipped: [0, 1, 2, 3].map((i) => {
        const id = equippedRaw[i];
        return typeof id === "string" && seenIds.has(id) ? id : null;
      }),
      crafted: clampInt(s.workshop?.crafted, 0, 100000000, 0),
      forged: clampInt(s.workshop?.forged, 0, 100000000, 0),
      forgeAttempts: clampInt(s.workshop?.forgeAttempts, 0, 100000000, 0),
      forgeSuccess: clampInt(s.workshop?.forgeSuccess, 0, 100000000, 0),
    };
  }
  s.talents = cleanRecord(s.talents, 1000);
  s.abilityLevels = cleanRecord(s.abilityLevels, 1000);
  s.weaponMastery = cleanRecord(s.weaponMastery, 1e9);
  s.factionRep = cleanRecord(s.factionRep, 1e9);
  s.upgrades = {
    dmg: clampInt(s.upgrades?.dmg, 0, 10000, 0),
    hp: clampInt(s.upgrades?.hp, 0, 10000, 0),
    click: clampInt(s.upgrades?.click, 0, 10000, 0),
  };
  s.constellation = cleanStrList(s.constellation);
  s.dawnTree = cleanStrList(s.dawnTree);
  s.achievements = Array.from(new Set(cleanStrList(s.achievements)
    .map((id) => id.replace(/^resonant-/, "combo-"))));
  s.album = cleanStrList(s.album);
  s.setAlbum = cleanStrList(s.setAlbum).filter((id) => SET_PIECE_BY_ID.has(id));
  s.legendaryClaimed = cleanStrList(s.legendaryClaimed).filter((id) => LEGENDARY_BY_ID.has(id));
  s.titles = cleanStrList(s.titles);
  s.activeTitle = typeof s.activeTitle === "string" && s.titles.includes(s.activeTitle) ? s.activeTitle : "";
  s.challengesDone = cleanStrList(s.challengesDone);
  s.combosSeen = cleanStrList(s.combosSeen);
  s.unlocksSeen = cleanStrList(s.unlocksSeen);
  if (s.unlocksSeen.length === 0) s.unlocksSeen = ["ability0"];

  const pets: Record<string, { level: number }> = {};
  if (s.pets && typeof s.pets === "object" && !Array.isArray(s.pets)) {
    for (const [id, val] of Object.entries(s.pets)) {
      if (PET_BY_ID.has(id)) pets[id] = { level: clampInt((val as { level?: unknown })?.level, 1, 10000, 1) };
    }
  }
  s.pets = pets;
  s.eggs = cleanStrList(s.eggs, 500).filter((id) => PET_BY_ID.has(id));
  s.activePet = typeof s.activePet === "string" && pets[s.activePet] ? s.activePet : "";

  const stats = (s.stats ?? {}) as unknown as Record<string, unknown>;
  s.stats = {
    kills: clampNum(stats.kills, 0, 1e12, 0),
    bossKills: clampNum(stats.bossKills, 0, 1e12, 0),
    clicks: clampNum(stats.clicks, 0, 1e12, 0),
    comboLevelUps: clampNum(stats.comboLevelUps, 0, 1e12, 0),
    lootFound: clampNum(stats.lootFound, 0, 1e12, 0),
    goldTotal: clampNum(stats.goldTotal, 0, 1e15, 0),
    playSec: clampNum(stats.playSec, 0, 1e12, 0),
    deaths: clampNum(stats.deaths, 0, 1e12, 0),
    towerKills: clampNum(stats.towerKills, 0, 1e12, 0),
    challengeWins: clampNum(stats.challengeWins, 0, 1e12, 0),
    abilityCasts: clampNum(stats.abilityCasts, 0, 1e12, 0),
    eventClaims: clampNum(stats.eventClaims, 0, 1e12, 0),
    eggsHatched: clampNum(stats.eggsHatched, 0, 1e12, 0),
    petKills: clampNum(stats.petKills, 0, 1e12, 0),
    expeditionsDone: clampNum(stats.expeditionsDone, 0, 1e12, 0),
  };
  s.tower = {
    floor: clampInt(s.tower?.floor, 1, 100000, 1),
    best: clampInt(s.tower?.best, 0, 100000, 0),
    cleared: clampInt(s.tower?.cleared, 0, 1000000, 0),
  };
  s.daily = {
    date: cleanStr(s.daily?.date, 20),
    attempted: s.daily?.attempted === true,
    score: clampNum(s.daily?.score, 0, 1e15, 0),
    best: clampNum(s.daily?.best, 0, 1e15, 0),
  };
  s.eventState = {
    weekKey: cleanStr(s.eventState?.weekKey, 20),
    points: clampNum(s.eventState?.points, 0, 1e9, 0),
    claimedWeek: cleanStr(s.eventState?.claimedWeek, 20),
  };
  const set = (s.settings ?? {}) as unknown as Record<string, unknown>;
  s.settings = {
    sound: set.sound !== false, music: set.music !== false,
    musicVolume: clampNum(set.musicVolume, 0, 1, 0.7),
    sfxVolume: clampNum(set.sfxVolume, 0, 1, 0.9),
    contrast: set.contrast === true, haptics: set.haptics !== false,
    fx: set.fx !== false, fxReduced: set.fxReduced === true,
    fxIntensity: clampNum(set.fxIntensity, 0.25, 1.5, 1),
    screenShake: set.screenShake !== false,
    hitstop: set.hitstop !== false,
    reducedMotion: set.reducedMotion === true,
    ambient: set.ambient !== false,
    numbers: set.numbers !== false,
    abilityMode: set.abilityMode === "auto" || set.abilityMode === "boss" ? set.abilityMode : "manual",
    nameplates: set.nameplates !== false,
  };
  s.records = {
    playerId: cleanStr(s.records?.playerId, 80) ||
      "p-" + Date.now().toString(36) + "-" + Math.floor(Math.random() * 1e9).toString(36),
    heroName: cleanStr(s.records?.heroName, 40),
    bestLevel: Math.max(s.level, clampInt(s.records?.bestLevel, 1, 200, s.level)),
    // bestCombo = nejlepší combo level 1..10 (1.1.0), ne starý streak.
    bestCombo: Math.max(s.comboLevel,
      clampInt(s.records?.bestCombo, 1, COMBO_MAX_LEVEL, s.comboLevel)),
    firstPlayedAt: clampNum(s.records?.firstPlayedAt, 0, Date.now(), Date.now()),
  };
  s.tutorialDone = s.tutorialDone === true;
  s.tutorialStep = clampInt(s.tutorialStep, -1, 8, -1);
  s.appearance = normalizeAppearance(s.appearance);
  s.catalogs = sanitizeCatalogs(raw.catalogs);
  s.assetOverrides = sanitizeAssetOverrides(raw.assetOverrides);
  s.uiLayout = sanitizeUiLayout(raw.uiLayout);
  s.lastSeen = clampNum(s.lastSeen, 0, Date.now(), Date.now());
  delete raw.resonance;
  delete raw.combo;
  // Verze savu se nikdy nesnižuje (dřív tu bylo natvrdo 19, takže
  // migrace v20/v21 běžely při každém načtení znovu).
  s.v = 22;
}


/** Startovní předmět kanonické kombinace (zbraň / gem třídy). */
export function starterItem(slot: Slot, baseIdx: number, zone = 1): Item {
  uidCounter++;
  return {
    uid: "start-" + slot + "-" + Date.now().toString(36) + uidCounter,
    slot, baseIdx, suffixIdx: 0, rarity: "rare", level: Math.max(1, zone),
    power: (5 + Math.max(1, zone) * 4) * Math.pow(2.42, Math.max(1, zone) - 1) * 1.5,
    plus: 0, affixes: [], locked: false,
    seed: hashSeed("starter-" + slot + "-" + baseIdx), lockedAffix: -1,
  };
}

const previewCache = new Map<string, Item>();
/** Stabilní náhledový předmět pro render (výběr třídy, ozvěny v aréně):
 * nevytváří při každém překreslení nový předmět ani neposouvá čítač UID. */
export function previewStarterItem(slot: Slot, baseIdx: number): Item {
  const key = slot + ":" + baseIdx;
  const hit = previewCache.get(key);
  if (hit) return hit;
  const item: Item = {
    uid: "preview-" + key, slot, baseIdx, suffixIdx: 0, rarity: "rare", level: 1,
    power: 10, plus: 0, affixes: [], locked: false,
    seed: hashSeed("starter-" + slot + "-" + baseIdx), lockedAffix: -1,
  };
  previewCache.set(key, item);
  return item;
}

/** Nasadí kanonickou zbraň + gem třídy (start hry a prestige).
 * Původní zbraň/gem jdou do batohu, nic se neztrácí. */
export function grantStarterCombo(s: GameState, classId: string): void {
  const combo = STARTER_COMBOS[classId] ?? STARTER_COMBOS.knight!;
  for (const [slot, baseIdx] of [["weapon", combo.weaponBase], ["gem", combo.gemIdx]] as [Slot, number][]) {
    const old = s.equipped[slot];
    if (old && old.baseIdx === baseIdx) continue;
    if (old) s.inventory.push(old);
    s.equipped[slot] = starterItem(slot, baseIdx, s.highestZone);
  }
  s.classId = classId;
}

/**
 * Efektivní třída hrdiny: určuje ji nasazená zbraň + gem v ní.
 * Kombinace mířící na zamčenou třídu (Zatmění/Rozbřesk) dá do odemčení
 * základní třídu zbraně; bez zbraně nebo gemu zůstává poslední třída.
 */
export function effectiveClassId(s: GameState): string {
  const weapon = s.equipped.weapon;
  const gem = s.equipped.gem;
  const combo = comboClassId(weapon?.baseIdx, gem?.baseIdx);
  if (!combo) return s.classId;
  if (classLocked(combo, s.eclipses, s.dawnbreaks)) {
    // zamčená kombinace: základní třída podle zbraně, dokud se neodemkne
    // (i když je uložená třída také zamčená – 1.0.1)
    return WEAPON_FALLBACK_CLASS[((weapon?.baseIdx ?? 0) % 6 + 6) % 6] ?? "knight";
  }
  return combo;
}

/** Přepíše uloženou třídu na efektivní (zbraň + gem) – sada schopností
 * v UI i boji pak vždy odpovídá aktuálnímu equipu. */
export function syncHeroClass(s: GameState): string {
  const eff = effectiveClassId(s);
  if (eff && CLASS_DEFS.some((c) => c.id === eff)) s.classId = eff;
  return s.classId;
}


/** Úroveň zbraně z jejích XP (získává je za zabití v ruce). */
export function weaponLevel(it: Item | undefined): number {
  if (!it || it.slot !== "weapon") return 0;
  return Math.min(40, 1 + Math.floor(Math.sqrt((it.xp ?? 0) / 12)));
}
export function weaponEvolution(it: Item | undefined) {
  const lvl = weaponLevel(it);
  let cur: (typeof WEAPON_EVOLUTIONS)[number] = WEAPON_EVOLUTIONS[0];
  for (const e of WEAPON_EVOLUTIONS) if (lvl >= e.level) cur = e;
  return cur;
}
/** Sokety aktuální zbraně (gem + bonusy rarity/evoluce). */
export function equippedSockets(s: GameState): number {
  const w = s.equipped.weapon;
  if (!w) return 1;
  return weaponSockets(w.rarity, weaponEvolution(w).stage);
}
/** Úroveň mistrovství druhu zbraně (0–20) z XP. */
export function masteryLevel(s: GameState, weaponBase: number): number {
  return Math.min(20, Math.floor(Math.sqrt((s.weaponMastery?.[String(weaponBase % 6)] ?? 0) / 20)));
}
/** Zabití v boji: XP zbrani v ruce i mistrovství jejího druhu,
 * záznam objevené kombinace zbraň + gem. Vrací novou kombinaci. */
export function recordWeaponKill(s: GameState, isBoss: boolean, isElite: boolean): string | null {
  const w = s.equipped.weapon;
  if (!w) return null;
  const gain = isBoss ? 25 : isElite ? 8 : 2;
  w.xp = (w.xp ?? 0) + gain;
  const key = String(w.baseIdx % 6);
  s.weaponMastery[key] = (s.weaponMastery[key] ?? 0) + gain;
  const gem = s.equipped.gem;
  if (gem) {
    const comboKey = (w.baseIdx % 6) + "-" + (gem.baseIdx % GEM_DEFS.length);
    if (!s.combosSeen.includes(comboKey)) {
      s.combosSeen.push(comboKey);
      return comboKey;
    }
  }
  return null;
}
/** Sloučení gemů: 3 stejné rodiny a stupně -> stupeň +1 (max 5).
 * Vrací počet provedených sloučení. */
export function mergeGems(s: GameState): number {
  let merges = 0;
  let changed = true;
  while (changed) {
    changed = false;
    const groups = new Map<string, Item[]>();
    for (const it of s.inventory) {
      // zamčený gem se nikdy neslučuje ani nespotřebovává (1.0.1)
      if (it.slot !== "gem" || it.locked || (it.gemTier ?? 1) >= 5) continue;
      const key = (it.baseIdx % GEM_DEFS.length) + ":" + (it.gemTier ?? 1);
      groups.set(key, [...(groups.get(key) ?? []), it]);
    }
    for (const group of groups.values()) {
      if (group.length < 3) continue;
      const [keep, ...rest] = group;
      if (!keep) continue;
      const consumed = rest.slice(0, 2);
      keep.gemTier = (keep.gemTier ?? 1) + 1;
      keep.power *= 1.9;
      keep.rarity = keep.gemTier >= 4 ? "legendary" : keep.gemTier >= 3 ? "epic" : "rare";
      s.inventory = s.inventory.filter((i) => !consumed.includes(i));
      merges++;
      changed = true;
      break;
    }
  }
  return merges;
}

/** Sloučení jedné skupiny gemů (2.3.0, drag & drop gem na gem):
 * 3 gemy stejné rodiny a stupně z batohu -> jeden stupeň +1.
 * Zamčené gemy se nikdy neslučují ani nespotřebovávají.
 * Vrací true, když ke sloučení došlo. */
export function mergeOneGemGroup(
  s: GameState, family: number, tier: number,
): boolean {
  if (tier >= 5) return false;
  const group = s.inventory.filter((it) =>
    it.slot === "gem" && !it.locked
    && it.baseIdx % GEM_DEFS.length === family
    && (it.gemTier ?? 1) === tier);
  if (group.length < 3) return false;
  const [keep, ...rest] = group;
  if (!keep) return false;
  const consumed = rest.slice(0, 2);
  keep.gemTier = tier + 1;
  keep.power *= 1.9;
  keep.rarity = keep.gemTier >= 4 ? "legendary"
    : keep.gemTier >= 3 ? "epic" : "rare";
  s.inventory = s.inventory.filter((i) => !consumed.includes(i));
  return true;
}

/** Násobky obtížnosti (editor: kategorie Balance). Normální = 1. */
export function difficultyMults(s: GameState) {
  const cats = catalogsOf(s);
  if (s.difficulty !== "hardcore") {
    return { hp: 1, dmg: 1, bossHp: 1, bossDmg: 1, reward: 1, deathGoldLoss: 0 };
  }
  return {
    hp: catValue(cats, "balance", "hardcoreHpMult", 3.0),
    dmg: catValue(cats, "balance", "hardcoreDmgMult", 2.1),
    bossHp: catValue(cats, "balance", "hardcoreBossHpMult", 1.45),
    bossDmg: catValue(cats, "balance", "hardcoreBossDmgMult", 1.3),
    reward: catValue(cats, "balance", "hardcoreRewardMult", 1.5),
    deathGoldLoss: catValue(cats, "balance", "hardcoreDeathGoldLoss", 0.30),
  };
}

export function catValue(cats: Catalogs, cat: string, id: string, fallback: number): number {
  return cats[cat]?.find((c) => c.id === id)?.value ?? fallback;
}


// ---------- Statistiky hrdiny (1.5.0) ----------
/** Příspěvek předmětu k jedné statistice hrdiny – přesně to, co
 * detail předmětu ukazuje (např. meč: Síla +16, Šance na krit +1 %).
 * derived() sčítá tytéž příspěvky, takže zobrazení sedí s enginem. */
export interface ItemStatContribution {
  stat: HeroStatId;
  amount: number;
  /** jak se amount zobrazuje: body / plochá hodnota / procenta */
  display: "points" | "flat" | "percent";
  /** zdroje příspěvku: base, affix, gem, effect, rarity */
  sources: string[];
}

/** Body atributu ze síly předmětu: roste logaritmicky, aby atributy
 * v pozdních zónách (síla lootu roste ×2,42/zónu) neutekly balanci.
 * Meč se silou ~18 dá Sílu +16, kus se silou 1 000 asi +68. */
export function attributePoints(power: number): number {
  return 13.6 * Math.log(1 + Math.max(0, power) / 8);
}

const WEAPON_ATTRIBUTE: HeroStatId[] = [
  "strength", "strength", "intellect", "dexterity", "dexterity", "strength",
];

/** Všechny statistiky, které předmět ovlivňuje, a o kolik: základ
 * slotu (síla × vylepšení +N), affixy, rodina gemu, unikátní efekt
 * ozvěnového předmětu a bonus ozvěnové vzácnosti. Setové a legendární
 * bonusy závisí na celé výbavě – detail je ukazuje zvlášť a přesný
 * dopad nasazení počítá porovnání derived() před/po. */
export function itemStatContributions(it: Item): ItemStatContribution[] {
  const out = new Map<HeroStatId, ItemStatContribution>();
  const add = (stat: HeroStatId, amount: number,
    display: ItemStatContribution["display"], source: string) => {
    if (!Number.isFinite(amount) || amount === 0) return;
    const hit = out.get(stat);
    if (hit) {
      // plochá a procentní část téže statistiky se nesčítají do jednoho
      // čísla – procentní se převede na vlastní řádek přes klíč navíc
      if (hit.display !== display) {
        const key = (stat + ":" + display) as HeroStatId;
        const hit2 = out.get(key);
        if (hit2) { hit2.amount += amount; if (!hit2.sources.includes(source)) hit2.sources.push(source); }
        else out.set(key, { stat, amount, display, sources: [source] });
        return;
      }
      hit.amount += amount;
      if (!hit.sources.includes(source)) hit.sources.push(source);
    } else {
      out.set(stat, { stat, amount, display, sources: [source] });
    }
  };
  const p = it.power * (1 + it.plus * 0.12);
  const attr = attributePoints(p);
  // základ slotu – stejné vzorce jako gearDmg/gearHp v derived()
  if (it.slot === "weapon") {
    add("damage", p * weaponIntervalFactor(it.baseIdx), "flat", "base");
    add(WEAPON_ATTRIBUTE[((it.baseIdx % 6) + 6) % 6]!, attr, "points", "base");
  } else if (it.slot === "gem" || it.slot === "ring" || it.slot === "amulet" || it.slot === "gloves") {
    add("damage", p, "flat", "base");
    if (it.slot === "ring") add("intellect", attr * 0.7, "points", "base");
    if (it.slot === "amulet") add("luck", attr * 0.5, "points", "base");
    if (it.slot === "gloves") add("dexterity", attr * 0.7, "points", "base");
  } else {
    add("maxHp", p * 6.5, "flat", "base");
    if (it.slot === "offhand") { add("defense", attr * 0.45, "points", "base"); add("shield", 0.03, "percent", "base"); }
    if (it.slot === "helm") { add("intellect", attr * 0.6, "points", "base"); add("vitality", attr * 0.5, "points", "base"); }
    if (it.slot === "armor") { add("defense", attr * 0.45, "points", "base"); add("vitality", attr * 0.6, "points", "base"); }
    if (it.slot === "cloak") { add("resistance", attr * 0.6, "points", "base"); add("luck", attr * 0.4, "points", "base"); }
    if (it.slot === "boots") { add("dexterity", attr * 0.7, "points", "base"); add("defense", attr * 0.2, "points", "base"); }
  }
  if (it.rarity === "echo") add("damage", p * 0.25, "flat", "rarity");
  // rodina gemu – stejné bonusy jako v derived()
  if (it.slot === "gem") {
    const gemDef = GEM_DEFS[((it.baseIdx % GEM_DEFS.length) + GEM_DEFS.length) % GEM_DEFS.length];
    if (gemDef?.stat === "hp") add("maxHp", p * 4, "flat", "gem");
    else if (gemDef?.stat === "luck") add("luck", 10, "points", "gem");
    else if (gemDef?.stat === "crit") add("critChance", 0.03, "percent", "gem");
    else if (gemDef?.stat === "regen") add("regeneration", 0.004, "percent", "gem");
    else if (gemDef?.stat === "spd") add("attackSpeed", 0.04, "percent", "gem");
    else if (gemDef?.stat === "gold") add("goldBonus", 0.06, "percent", "gem");
    else if (gemDef?.stat === "echo") add("intellect", attr * 0.7, "points", "gem");
    else if (gemDef?.stat === "combo") add("dexterity", attr * 0.7, "points", "gem");
  }
  // unikátní efekt ozvěnového předmětu: vedle svého hlavního účinku
  // (ozvěny/věž/combo…) nese i body souvisejícího atributu
  const effectAttr: Record<string, HeroStatId> = {
    echoAmp: "intellect", towerWard: "resistance", shardFinder: "luck",
    comboSurge: "dexterity", echoVitality: "vitality", towerBane: "strength",
  };
  if (it.effect && effectAttr[it.effect]) {
    add(effectAttr[it.effect]!, 8, "points", "effect");
  }
  // affixy
  for (const a of it.affixes) {
    const def = AFFIX_DEFS.find((d) => d.id === a.id);
    if (!def) continue;
    const stat = def.stat as HeroStatId;
    switch (a.id) {
      case "dmg": add(stat, p * a.value, "flat", "affix"); break;
      case "hp": add(stat, p * a.value * 8, "flat", "affix"); break;
      case "luck": add(stat, a.value / 0.004, "points", "affix"); break;
      case "regen": add(stat, a.value * 0.02, "percent", "affix"); break;
      case "str": case "dex": case "int": case "vit":
      case "def": case "res":
        add(stat, a.value * 100, "points", "affix"); break;
      default: add(stat, a.value, "percent", "affix"); break;
    }
  }
  const order = [...HERO_STAT_BY_ID.keys()];
  return [...out.values()].sort((x, y) =>
    order.indexOf(x.stat) - order.indexOf(y.stat));
}

/** Základní atributy třídy (1.5.0) + růst s úrovní. */
export const CLASS_ATTRIBUTES: Record<string, Record<string, number>> = {
  knight: { strength: 18, dexterity: 8, intellect: 6, vitality: 20, luck: 10 },
  hunter: { strength: 12, dexterity: 20, intellect: 8, vitality: 10, luck: 14 },
  mage: { strength: 6, dexterity: 10, intellect: 24, vitality: 8, luck: 10 },
  cleric: { strength: 10, dexterity: 8, intellect: 18, vitality: 14, luck: 12 },
  rogue: { strength: 12, dexterity: 24, intellect: 8, vitality: 10, luck: 25 },
  necromancer: { strength: 8, dexterity: 10, intellect: 22, vitality: 10, luck: 12 },
  paladin: { strength: 20, dexterity: 8, intellect: 14, vitality: 22, luck: 12 },
  warlock: { strength: 8, dexterity: 12, intellect: 26, vitality: 10, luck: 12 },
  bard: { strength: 10, dexterity: 16, intellect: 14, vitality: 12, luck: 18 },
  dawnwarden: { strength: 20, dexterity: 10, intellect: 16, vitality: 24, luck: 14 },
  sunseer: { strength: 10, dexterity: 14, intellect: 22, vitality: 12, luck: 18 },
};

/** Základní hodnota affixu z editoru (kategorie Affixy). */
export function affixBaseValue(
  cats: Catalogs, def: (typeof AFFIX_DEFS)[number],
): number {
  return catValue(cats, "affixes", def.id, def.base);
}

/** Výběr typů affixů pro loot/překování: bez duplicit, váženě podle
 * slotu (affixy patřící ke slotu padají 3× častěji než cizí). */
export function pickAffixDefs(
  slot: Slot, count: number, exclude: string[] = [],
): (typeof AFFIX_DEFS)[number][] {
  const pool = AFFIX_DEFS.filter((d) => !exclude.includes(d.id));
  const picked: (typeof AFFIX_DEFS)[number][] = [];
  while (picked.length < count && pool.length) {
    const weights = pool.map((d) =>
      (d.slots as readonly string[]).includes(slot) ? 3 : 1);
    const total = weights.reduce((a, b) => a + b, 0);
    let roll = Math.random() * total;
    let idx = 0;
    while (idx < pool.length - 1 && roll > (weights[idx] ?? 1)) {
      roll -= weights[idx] ?? 1;
      idx++;
    }
    picked.push(pool.splice(idx, 1)[0]!);
  }
  return picked;
}

export interface Derived {
  /** poškození jednoho zásahu */
  dmg: number;
  /** sekundy mezi útoky (po bonusech, min 2,2 s) */
  interval: number;
  /** základní interval třídy a zbraně (2,5–4,0 s) */
  baseInterval: number;
  dps: number; spd: number; crit: number; critMult: number;
  maxHp: number;
  /** clicker poškození jednoho klepnutí vč. combo násobiče */
  clickDmg: number;
  /** clicker poškození před combo násobičem (combo Lv 1) */
  clickDmgBase: number;
  comboLevel: number;
  comboMultiplier: number;
  /** postup combo baru za jedno klepnutí před mutací/affixem věže */
  comboChargeMult: number;
  /** strop celkového postupu comba za klepnutí (editor: Balance) */
  comboChargeCap: number;
  /** cooldown ultimátky v sekundách aktivního hraní (editor: Balance) */
  ultCooldown: number;
  /** součet trvalých vylepšení z level-upů */
  permanent: PermanentBonuses;
  goldMult: number; luck: number;
  regen: number; echoMult: number; xpMult: number;
  towerWard: number; shardBonus: number;
  echoHpMult: number; towerBane: number;
  /** násobek poškození ultimátky (strom úsvitu, set úsvitu, legendární zbraň) */
  ultMult: number;
  /** násobek odměn expedic (strom úsvitu, legendární zbraň) */
  expeditionMult: number;
  /** součet bonusů stromu klikání (1.2.0) */
  clickTree: ClickBonuses;
  /** šance na kritické klepnutí vč. stromu klikání */
  tapCrit: number;
  /** násobič kritického klepnutí vč. stromu klikání */
  tapCritMult: number;
  // --- 20 statistik hrdiny (1.5.0) ---
  /** definice statistik s přepisy z editoru (název/popis/ikona/koef.) */
  statDefs: HeroStatDef[];
  /** aktuální hodnoty všech 20 statistik pro UI a porovnání */
  stats: Record<HeroStatId, number>;
  strength: number; dexterity: number; intellect: number;
  vitality: number; luckPoints: number;
  defense: number; resistance: number;
  /** snížení utrženého poškození z Obrany (0–0,45) */
  defenseReduction: number;
  /** snížení poškození od elit/bossů/speciálních z Odolnosti */
  resistanceReduction: number;
  /** podíl poškození hrdiny vrácený jako léčení (0–0,12) */
  lifesteal: number;
  /** bonus síly štítů ze schopností (0–0,6) */
  shieldBonus: number;
  /** redukce cooldownů schopností i ultimátky (0–0,4) */
  cooldownReduction: number;
  /** násobek poškození schopností a ultimátky z Inteligence */
  abilityMult: number;
  /** šance na loot z běžného nepřítele v aktuální zóně */
  lootChance: number;
}

/** Počet nasazených kusů jednotlivých setů (unikátní kusy). */
export function setCounts(s: GameState): Record<string, number> {
  const counts: Record<string, number> = {};
  const seen = new Set<string>();
  for (const slot of SLOTS) {
    const it = s.equipped[slot];
    if (!it?.setId || !it.setPieceId || seen.has(it.setPieceId)) continue;
    seen.add(it.setPieceId);
    counts[it.setId] = (counts[it.setId] ?? 0) + 1;
  }
  return counts;
}

/** Součet bonusů Rozbřesku: strom úsvitu + sety (2/4 kusy) +
 * unikátní efekt nasazené legendární zbraně. Velikosti jdou přepsat
 * v editoru (kategorie Strom úsvitu / Sety výbavy, hodnota 2). */
export function dawnBonuses(s: GameState): Record<DawnStat, number> {
  const cats = catalogsOf(s);
  const bonus: Record<DawnStat, number> = {
    dmg: 0, hp: 0, gold: 0, xp: 0, luck: 0, crit: 0, echo: 0,
    combo: 0, click: 0, expedition: 0, set: 0, ult: 0,
  };
  for (const node of DAWN_NODES) {
    if (!(s.dawnTree ?? []).includes(node.id)) continue;
    const amount = cats.dawnTree?.find((i) => i.id === node.id)?.value2 ?? node.amount;
    bonus[node.stat] += amount;
    // vedlejší bonusy složených uzlů
    if (node.id === "dawn-light-3") bonus.xp += 0.15;
    if (node.id === "dawn-light-4") bonus.crit += 0.04;
    if (node.id === "dawn-echo-3") bonus.click += 0.25;
    if (node.id === "dawn-voyage-4") bonus.xp += 0.20;
  }
  const setScale = 1 + bonus.set;
  const counts = setCounts(s);
  for (const set of ITEM_SETS) {
    const count = counts[set.id] ?? 0;
    if (count < 2) continue;
    const cat = cats.sets?.find((i) => i.id === set.id);
    bonus[set.bonus2.stat] += (cat?.value ?? set.bonus2.amount) * setScale;
    if (count >= 4) bonus[set.bonus4.stat] += (cat?.value2 ?? set.bonus4.amount) * setScale;
  }
  const weapon = s.equipped.weapon;
  if (weapon?.legendaryId) {
    const leg = LEGENDARY_BY_ID.get(weapon.legendaryId);
    if (leg) bonus[leg.effect.stat] += leg.effect.amount;
  }
  return bonus;
}

export function derived(s: GameState): Derived {
  const cats = catalogsOf(s);
  const cls = CLASS_DEFS.find((c) => c.id === effectiveClassId(s)) ?? CLASS_DEFS[0]!;
  const classDmg = catValue(cats, "classes", cls.id, cls.dmg);
  const classInterval = cats.classes?.find((c) => c.id === cls.id)?.value2 ?? cls.interval;

  const statDefs = resolvedHeroStats(cats.heroStats);
  const coef = (id: HeroStatId) => heroStatCoef(statDefs, id);
  let gearDmg = 0, gearHp = 0, crit = cls.crit, spdBonus = 0, goldMult = 1, clickBonus = 0, regen = 0;
  // Nové statistiky z affixů (1.5.0); atributy a obranné body se
  // sčítají z příspěvků předmětů níže, ať detail = engine.
  let critDmgBonus = 0, lifestealRaw = 0, cdrRaw = 0, xpBonusRaw = 0,
    lootBonusRaw = 0;
  for (const slot of SLOTS) {
    const it = s.equipped[slot];
    if (!it) continue;
    const p = it.power * (1 + it.plus * 0.12);
    // pomalejší zbraň bije tvrději, rychlejší slaběji – DPS drží, pocit se mění
    if (slot === "weapon") gearDmg += p * weaponIntervalFactor(it.baseIdx);
    else if (slot === "gem" || slot === "ring" || slot === "amulet" || slot === "gloves") gearDmg += p;
    else gearHp += p * 6.5;
    for (const a of it.affixes) {
      if (a.id === "dmg") gearDmg += p * a.value;
      else if (a.id === "crit") crit += a.value;
      else if (a.id === "spd") spdBonus += a.value;
      else if (a.id === "hp") gearHp += p * a.value * 8;
      else if (a.id === "gold") goldMult += a.value;
      else if (a.id === "click") clickBonus += a.value;
      else if (a.id === "regen") regen += a.value * 0.02; // podíl max. životů za sekundu
      else if (a.id === "critDmg") critDmgBonus += a.value;
      else if (a.id === "lifesteal") lifestealRaw += a.value;
      else if (a.id === "cdr") cdrRaw += a.value;
      else if (a.id === "xp") xpBonusRaw += a.value;
      else if (a.id === "loot") lootBonusRaw += a.value;
      // luck/str/dex/int/vit/def/res/shield řeší příspěvky předmětů
    }
    if (it.rarity === "echo") gearDmg += p * 0.25; // unikátní efekt ozvěnových
  }
  let echoAmp = 0, towerWard = 0, shardBonus = 0, comboChargeBonus = 0, echoHpMult = 1, towerBane = 0;
  for (const slot of SLOTS) {
    const eff = s.equipped[slot]?.effect;
    if (eff === "echoAmp") echoAmp += 0.15;
    else if (eff === "towerWard") towerWard += 0.12;
    else if (eff === "shardFinder") shardBonus += 1;
    else if (eff === "comboSurge") comboChargeBonus += 0.4;
    else if (eff === "echoVitality") echoHpMult += 0.3;
    else if (eff === "towerBane") towerBane += 0.18;
  }

  // rodina nasazeného gemu: malý bonus podle typu (editor: Gemy)
  const gemDef = s.equipped.gem ? GEM_DEFS[s.equipped.gem.baseIdx % GEM_DEFS.length] : undefined;
  const gemPower = s.equipped.gem ? s.equipped.gem.power * (1 + s.equipped.gem.plus * 0.12) : 0;
  if (gemDef?.stat === "hp") gearHp += gemPower * 4;
  else if (gemDef?.stat === "crit") crit += 0.03;
  else if (gemDef?.stat === "regen") regen += 0.004;
  else if (gemDef?.stat === "spd") spdBonus += 0.04;
  else if (gemDef?.stat === "gold") goldMult += 0.06;

  // souhvězdí
  let nodeDmg = 0, nodeSpd = 0, nodeLuck = 0, nodeEcho = 0;
  for (const id of s.constellation) {
    const node = cats.constellation?.find((n) => n.id === id);
    if (!node) continue;
    if (id.startsWith("power")) nodeDmg += node.value;
    else if (id.startsWith("speed")) nodeSpd += node.value;
    else if (id.startsWith("luck")) nodeLuck += node.value;
    else if (id.startsWith("echoes")) nodeEcho += node.value;
  }

  // Efekt talentu za bod řídí editor (kategorie Talenty, hodnota;
  // výchozí 0,04 = +4 % za bod) – 2.5.0, aby šel talent reálně měnit.
  const talent = (i: number) => (s.talents["talent" + i] ?? 0) *
    (cats.talents?.find((t) => t.id === "talent" + i)?.value ?? 0.04);

  // Živý svět: pasivka aktivního mazlíčka, bonus hodnosti frakce
  // aktuální zóny a sezónní událost.
  const petBonus = activePetPassive(s);
  const petStat = (stat: string) => (petBonus?.stat === stat ? petBonus.amount : 0);
  const factionBonus = factionZoneBonus(s);
  const seasonal = seasonalEvent();
  const seasonalStrength = catValue(cats, "events", seasonal.id, seasonal.strength);
  const seasonalStat = (stat: string) => (seasonal.stat === stat ? seasonalStrength : 0);
  const dawn = dawnBonuses(s);
  const eclipseMult = 1 + s.cores * 0.12;
  const levelMult = 1 + (s.level - 1) * 0.08;
  const upgradeMult = 1 + s.upgrades.dmg * 0.15;

  const weaponItem = s.equipped.weapon;
  const wLevel = weaponLevel(weaponItem);
  const wEvo = weaponEvolution(weaponItem).stage;
  const mastery = weaponItem ? masteryLevel(s, weaponItem.baseIdx) : 0;
  const baseAttackDef = weaponItem ? WEAPON_ATTACKS[weaponItem.baseIdx % 6] : undefined;
  const attackCatalog = baseAttackDef ? cats.weapons?.find((entry) => entry.id === "weapon-" + baseAttackDef.id) : undefined;
  const attackDef = baseAttackDef ? {
    ...baseAttackDef,
    eliteMult: attackCatalog?.value ?? baseAttackDef.eliteMult,
    critBonus: attackCatalog?.value2 ?? baseAttackDef.critBonus,
    secondHit: attackCatalog?.attack?.secondHit ?? baseAttackDef.secondHit,
    comboCharge: attackCatalog?.attack?.comboCharge ?? baseAttackDef.comboCharge,
  } : undefined;
  const gemTier = s.equipped.gem?.gemTier ?? 1;
  const socketMult = 1 + (equippedSockets(s) - 1) * 0.5;
  const progressionMult = (1 + Math.max(0, wLevel - 1) * 0.02 + wEvo * 0.08 + mastery * 0.015) *
    (1 + (gemTier - 1) * 0.06 * socketMult);
  // Trvalá vylepšení z level-upů (1.1.0): malé stackující se bonusy,
  // které přežijí prestige / Zatmění / Rozbřesk.
  const permanent = permanentBonuses(s.permanent?.spent, cats.levelUpgrades);

  // Atributy a obranné statistiky (1.5.0): základ třídy + úroveň +
  // talenty + příspěvky nasazených předmětů (stejná čísla jako
  // v detailu předmětu) + ostatní zdroje Štěstí převedené na body
  // (25 bodů = +0,1 štěstí na loot jako před 1.5.0).
  const classAttr = CLASS_ATTRIBUTES[cls.id] ?? CLASS_ATTRIBUTES.knight!;
  const attrLevel = (s.level - 1) * 0.25;
  const attributes: Record<string, number> = {
    strength: (classAttr.strength ?? 10) + attrLevel + (s.talents.talent0 ?? 0) * 3,
    dexterity: (classAttr.dexterity ?? 10) + attrLevel + (s.talents.talent1 ?? 0) * 3,
    intellect: (classAttr.intellect ?? 10) + attrLevel + (s.talents.talent5 ?? 0) * 3,
    vitality: (classAttr.vitality ?? 10) + attrLevel + (s.talents.talent2 ?? 0) * 3,
    luck: (classAttr.luck ?? 10) + attrLevel + (s.talents.talent3 ?? 0) * 10 +
      (nodeLuck + petStat("luck") + seasonalStat("luck") + dawn.luck) / 0.004,
    defense: 0, resistance: 0, shield: 0,
  };
  for (const slot of SLOTS) {
    const it = s.equipped[slot];
    if (!it) continue;
    for (const c of itemStatContributions(it)) {
      if (c.stat in attributes && c.display !== "flat") {
        attributes[c.stat] = (attributes[c.stat] ?? 0) + c.amount;
      }
    }
  }
  const strength = attributes.strength ?? 0;
  const dexterity = attributes.dexterity ?? 0;
  const intellect = attributes.intellect ?? 0;
  const vitality = attributes.vitality ?? 0;
  const luckPoints = attributes.luck ?? 0;
  const defense = attributes.defense ?? 0;
  const resistance = attributes.resistance ?? 0;
  const luck = luckPoints * coef("luck").coef;
  const defenseReduction = Math.min(coef("defense").cap || 0.45,
    defense / (defense + Math.max(1, coef("defense").coef)));
  const resistanceReduction = Math.min(coef("resistance").cap || 0.4,
    resistance / (resistance + Math.max(1, coef("resistance").coef)));
  const lifesteal = Math.min(coef("lifesteal").cap || 0.12, Math.max(0, lifestealRaw));
  const shieldBonus = Math.min(coef("shield").cap || 0.6,
    Math.max(0, attributes.shield ?? 0));
  const cooldownReduction = Math.min(
    coef("cooldownReduction").cap || 0.4, Math.max(0, cdrRaw));
  const abilityMult = 1 + intellect * coef("intellect").coef;

  const dmg = (classDmg + gearDmg) * levelMult * upgradeMult * progressionMult *
    (1 + nodeDmg) * (1 + talent(0)) * eclipseMult *
    (1 + petStat("dmg")) * (1 + factionBonus) * (1 + dawn.dmg) *
    (1 + permanent.damage) * (1 + strength * coef("strength").coef);
  const maxHp = (cls.hp + gearHp) * (1 + (s.level - 1) * 0.08) *
    (1 + s.upgrades.hp * 0.20) * (1 + talent(2)) * eclipseMult *
    (1 + petStat("hp")) * (1 + dawn.hp) * (1 + permanent.vitality) *
    (1 + vitality * coef("vitality").coef);
  const weapon = s.equipped.weapon;
  const baseInterval = Math.min(4.0, Math.max(2.5,
    classInterval * (weapon ? weaponIntervalFactor(weapon.baseIdx) : 1)));
  const interval = Math.min(4.2, Math.max(2.2,
    baseInterval / (1 + spdBonus + nodeSpd + talent(1) +
      dexterity * 0.0004)));

  // Combo klikání (1.1.0): klepnutí dává malý podíl zásahu hrdiny
  // (editor: clickDamageFraction), combo level ho násobí ×1..×10.
  // Nabíjení comba roste jen aktivním klepáním; bonusy převedené
  // z rezonance (talent, gem, mazlíček, sezóna, strom úsvitu, sety,
  // legendárka, ozvěnový efekt) ho zrychlují, strop drží editor.
  const talent4Points = s.talents["talent4"] ?? 0;
  const talent4Value = cats.talents?.find((t) => t.id === "talent4")?.value ?? 0.04;
  const classClickBonus = cls.id === "bard" || cls.id === "necromancer" ? 0.15 : 0;
  const clickFraction = Math.max(0,
    catValue(cats, "balance", "clickDamageFraction", 0.012));
  // Strom klikání (1.2.0): síla klepnutí, vysoké combo a násobič
  // comba; ostatní větve řeší tapEnemy (krit, odraz, bossové, rytmus).
  const tree = clickBonuses(s, cats.clickTree);
  const clickDmgBase = dmg * clickFraction *
    (1 + clickBonus * 1.5 + talent4Points * talent4Value * 2 +
      classClickBonus + permanent.click) *
    (1 + s.upgrades.click * 0.25) * (1 + petStat("click")) * (1 + dawn.click) *
    (1 + tree.clickDmg) *
    (1 + tree.comboLevelDmg * Math.max(0, s.comboLevel - 1));
  const comboMult = comboMultiplier(s.comboLevel, cats.comboLevels) *
    (1 + tree.comboMultBonus);
  const clickDmg = clickDmgBase * comboMult;

  const busyEchoes = expeditionEchoIds(s);
  const supportEchoes = s.echoes.filter((e) => e.active && !busyEchoes.has(e.id) &&
    CLASS_DEFS.find((c) => c.id === e.classId)?.role === "support").length;
  const weaponComboCharge = attackDef?.id === "staff"
    ? (attackCatalog?.attack?.comboCharge ?? catValue(cats, "balance", "staffComboCharge", attackDef.comboCharge))
    : attackDef?.id === "hammer"
      ? (attackCatalog?.attack?.comboCharge ?? catValue(cats, "balance", "hammerComboCharge", attackDef.comboCharge))
      : (attackCatalog?.attack?.comboCharge ?? 0);
  const classComboCharge = cls.id === "bard" ? 0.25 : cls.id === "sunseer" ? 0.20 : 0;
  const comboChargeCap = Math.min(100, Math.max(0.1,
    catValue(cats, "balance", "comboChargeCap", 4)));
  const comboChargeMult = Math.min(3, comboChargeCap,
    (1 + comboChargeBonus + talent4Points * talent4Value / 2 +
      permanent.comboCharge + classComboCharge + supportEchoes * 0.08 +
      weaponComboCharge + dawn.combo + tree.comboCharge) *
    (1 + petStat("combo")) * (1 + seasonalStat("combo")) *
    (gemDef?.stat === "combo" ? 1.15 : 1));
  const ultCooldown = Math.min(600, Math.max(1,
    catValue(cats, "balance", "ultCooldown", 50) *
    (1 - Math.min(0.5, tree.ultCd + cooldownReduction))));

  const critCap = coef("critChance").cap || 0.85;
  const critFinal = Math.min(critCap, crit + petStat("crit") + dawn.crit +
    (attackDef?.critBonus ?? 0) + mastery * 0.002 + permanent.precision +
    dexterity * coef("dexterity").coef);
  const critMultFinal = 2.2 + permanent.ferocity + critDmgBonus;
  const goldMultFinal = goldMult * (1 + nodeLuck * 0.5) * eclipseMult *
    (1 + petStat("gold")) * (1 + factionBonus) * (1 + seasonalStat("gold")) *
    (1 + dawn.gold) * (1 + permanent.fortune);
  const xpMultFinal = eclipseMult * (1 + petStat("xp")) *
    (1 + seasonalStat("xp")) * (1 + dawn.xp) * (1 + xpBonusRaw);
  const regenFinal = maxHp * (0.0025 + regen + petStat("regen"));
  const lootTable = cats.loot?.find((l) => l.id === "z" + s.zone + "-loot");
  const lootChance = Math.max(0, (lootTable?.value ?? 0.14) + luck * 0.1 +
    lootBonusRaw + (s.difficulty === "hardcore" ? 0.12 : 0));
  const stats: Record<HeroStatId, number> = {
    strength, dexterity, intellect, vitality, luck: luckPoints,
    damage: dmg, critChance: critFinal, critDamage: critMultFinal,
    attackSpeed: 1 / interval, tapPower: clickDmg,
    maxHp, defense, resistance, lifesteal,
    regeneration: regenFinal, shield: shieldBonus,
    cooldownReduction, goldBonus: goldMultFinal - 1,
    xpBonus: xpMultFinal - 1, lootChance,
  };
  return {
    dmg, interval, baseInterval, dps: dmg / interval, spd: 1 / interval,
    crit: critFinal,
    critMult: critMultFinal,
    clickTree: tree,
    tapCrit: Math.min(0.95, critFinal + tree.tapCrit),
    tapCritMult: critMultFinal * (1 + tree.tapCritDmg),
    maxHp, clickDmg, clickDmgBase,
    comboLevel: s.comboLevel, comboMultiplier: comboMult,
    comboChargeMult, comboChargeCap, ultCooldown, permanent,
    goldMult: goldMultFinal,
    luck,
    regen: regenFinal,
    echoMult: (1 + nodeEcho) * (1 + talent(5)) * eclipseMult * (1 + echoAmp) *
      (1 + petStat("echo")) * (1 + dawn.echo) * (gemDef?.stat === "echo" ? 1.08 : 1),
    towerWard: Math.min(0.6, towerWard), shardBonus,
    echoHpMult, towerBane,
    ultMult: 1 + dawn.ult,
    expeditionMult: 1 + dawn.expedition,
    xpMult: xpMultFinal,
    statDefs, stats,
    strength, dexterity, intellect, vitality, luckPoints,
    defense, resistance, defenseReduction, resistanceReduction,
    lifesteal, shieldBonus, cooldownReduction, abilityMult, lootChance,
  };
}

export type { ComboInfo };

/** Stav comba pro HUD: level, násobič, body, prahy a procenta. */
export function comboInfo(s: GameState): ComboInfo {
  return comboInfoOf(s.comboPoints, catalogsOf(s).comboLevels);
}

/** Parametry klesání comba z editoru (Balance): grace doba bez
 * klepnutí a rychlost klesání v bodech za sekundu (základ 5/s). */
export function comboDecayParams(s: GameState): { graceSec: number; decayPerSec: number } {
  const cats = catalogsOf(s);
  return {
    graceSec: Math.max(0, catValue(cats, "balance", "comboGraceSec", COMBO_GRACE_SEC)),
    decayPerSec: Math.max(0, catValue(cats, "balance", "comboDecayPerSec", COMBO_DECAY_PER_SEC)),
  };
}

/** Klesání comba aktivním časem (2.7.0): volá hlavní smyčka jen
 * když hra běží v popředí. Vrací true při změně bodů. */
export function tickComboDecay(s: GameState, dtSec: number): boolean {
  const { graceSec, decayPerSec } = comboDecayParams(s);
  return decayCombo(s, dtSec, catalogsOf(s).comboLevels, graceSec, decayPerSec);
}

/** Aktivní klepnutí hráče: posune combo bar o charge (vč. bonusů
 * nabíjení a mutace). Automatické útoky, schopnosti, ozvěny ani
 * mazlíček combo nikdy nenabíjejí. Vrací počet povýšení levelu. */
export function addComboTap(s: GameState, charge: number): number {
  const gained = addComboProgress(s, charge, catalogsOf(s).comboLevels);
  if (gained > 0) {
    s.stats.comboLevelUps += gained;
    touchRecords(s);
  }
  return gained;
}

/** Reset comba při prestige / Zatmění / Rozbřesku (běhová progrese).
 * Smrt hrdiny ani změna nepřítele combo neresetují. */
export function resetComboRun(s: GameState): void {
  resetCombo(s);
}

/** Parametry jisker stromu klikání z editoru (kategorie Balance). */
export function sparkParams(s: GameState): { everyTaps: number; perComboLevel: number } {
  const cats = catalogsOf(s);
  return {
    everyTaps: Math.max(1, Math.round(
      catValue(cats, "balance", "clickSparkEveryTaps", SPARK_EVERY_TAPS))),
    perComboLevel: Math.max(0,
      catValue(cats, "balance", "clickSparkComboLevel", SPARK_PER_COMBO_LEVEL)),
  };
}

/** Doba sesílání schopnosti do dopadu v sekundách: nápřah + let
 * z FX parametrů jejího efektu (editor: kategorie FX efekty). */
export function abilityCastSec(s: GameState, ability: CatalogItem): number {
  const fxId = ability.kind.startsWith("fx:") ? ability.kind.slice(3) : "";
  const fx = catalogsOf(s).fx?.find((i) => i.id === fxId);
  if (fx?.fx) return fx.fx.windup + fx.fx.travel;
  return 0.28;
}

/** Cooldown schopnosti po Redukci cooldownů (1.5.0). */
export function abilityCooldownSec(s: GameState, ability: CatalogItem): number {
  return Math.max(0.5, ability.value2 * (1 - derived(s).cooldownReduction));
}

/** Prvek ultimátky třídy z katalogu (fallback na definici). */
export function ultimateItem(s: GameState, classId: string): CatalogItem | null {
  const item = (catalogsOf(s).abilities ?? [])
    .find((a) => a.id === classId + "-ult");
  if (item) return item;
  const def = abilityDefOf(classId + "-ult");
  if (!def) return null;
  return {
    id: classId + "-ult", nameCs: "Ultimátka", nameEn: "Ultimate",
    descCs: "", descEn: "", value: def.mult, value2: def.cooldown,
    kind: "fx:fx-ult-" + classId, seed: hashSeed(classId + "-ult"),
    ability: { ...def.params },
  };
}

// ---------- Dílna schopností, kovárna a crafting (1.6.0) ----------

/** Editorové přepsání jader a komponent z katalogů. */
export function workshopOverrides(s: GameState): WorkshopOverrides {
  const cats = catalogsOf(s);
  const coreMult: Record<string, number> = {};
  const coreCd: Record<string, number> = {};
  for (const item of cats.abilityCores ?? []) {
    const coreId = item.id.replace(/^core-/, "");
    if (CORE_BY_ID.has(coreId)) {
      if (item.value > 0) coreMult[coreId] = item.value;
      if (item.value2 > 0) coreCd[coreId] = item.value2;
    }
  }
  const modPower: Record<string, number> = {};
  for (const item of cats.abilityMods ?? []) {
    if (item.value > 0) modPower[item.id] = item.value;
  }
  return { coreMult, coreCd, modPower };
}

export function forgedOf(s: GameState, recipe: ForgedRecipe): ForgedAbility {
  return generateForged(recipe, workshopOverrides(s));
}

export function storedForged(
  s: GameState, id: string | null | undefined,
): { stored: GameState["workshop"]["abilities"][number]; forged: ForgedAbility } | null {
  if (!id) return null;
  const stored = s.workshop.abilities.find((a) => a.id === id);
  if (!stored) return null;
  return { stored, forged: forgedOf(s, stored.recipe) };
}

/** Vlastní schopnost jako prvek katalogu: stejný tvar jako třídní
 * schopnost, takže popisky, statistiky, vylepšování za zlato i
 * cooldowny fungují beze změny. kind nese ikonu jádro+element. */
export function forgedCatalogItem(
  s: GameState, id: string,
): CatalogItem | null {
  const found = storedForged(s, id);
  if (!found) return null;
  const { forged } = found;
  return {
    id,
    nameCs: forged.nameCs, nameEn: forged.nameEn,
    descCs: forged.descCs, descEn: forged.descEn,
    value: forged.mult, value2: forged.cooldown,
    kind: forged.iconKind, seed: forged.seed,
    ability: { ...forged.params },
  };
}

/** Schopnosti slotů 1–4: vlastní nasazená nahrazuje třídní. */
export function slotAbilities(s: GameState): CatalogItem[] {
  const cats = catalogsOf(s);
  const out: CatalogItem[] = [];
  for (let i = 0; i < 4; i++) {
    const customId = s.workshop.equipped[i];
    const custom = customId ? forgedCatalogItem(s, customId) : null;
    if (custom) { out.push(custom); continue; }
    const cls = (cats.abilities ?? []).find((a) => a.id === `${s.classId}-ab${i}`);
    if (cls) out.push(cls);
  }
  return out;
}

export function isForgedId(s: GameState, id: string): boolean {
  return s.workshop.abilities.some((a) => a.id === id);
}

/** Vytvoří vlastní schopnost: zaplatí esenci a zlato, uloží recept.
 * Vrací id nové schopnosti, nebo null při nedostatku prostředků. */
export function createForgedAbility(
  s: GameState, recipe: ForgedRecipe,
): string | null {
  const forged = forgedOf(s, recipe);
  if (s.workshop.essence < forged.essenceCost || s.gold < forged.goldCost) {
    return null;
  }
  s.workshop.essence -= forged.essenceCost;
  s.gold -= forged.goldCost;
  const id = "forged-" + Date.now().toString(36) + "-"
    + Math.floor(Math.random() * 1e9).toString(36);
  s.workshop.abilities.push({ id, recipe: forged.recipe, createdAt: Date.now() });
  s.workshop.forged++;
  return id;
}

/** Přepracování: nahradí recept existující schopnosti za rozdíl ceny
 * (min. 2 esence); úroveň vylepšení a nasazení zůstávají. */
export function reworkForgedAbility(
  s: GameState, id: string, recipe: ForgedRecipe,
): boolean {
  const stored = s.workshop.abilities.find((a) => a.id === id);
  if (!stored) return false;
  const before = forgedOf(s, stored.recipe);
  const after = forgedOf(s, recipe);
  const essenceCost = Math.max(2, after.essenceCost - Math.floor(before.essenceCost * 0.6));
  const goldCost = Math.round(after.goldCost * 0.5);
  if (s.workshop.essence < essenceCost || s.gold < goldCost) return false;
  s.workshop.essence -= essenceCost;
  s.gold -= goldCost;
  stored.recipe = after.recipe;
  return true;
}

export function dismantleForgedAbility(s: GameState, id: string): number {
  const found = storedForged(s, id);
  if (!found) return 0;
  const refund = dismantleRefund(found.forged.essenceCost);
  s.workshop.abilities = s.workshop.abilities.filter((a) => a.id !== id);
  s.workshop.equipped = s.workshop.equipped.map((x) => x === id ? null : x);
  delete s.abilityLevels[id];
  s.workshop.essence += refund;
  return refund;
}

/** Odměny dílny a craftingu za zabití: esence z elit/bossů a úlomky
 * pásma aktuální zóny. Jen aktivní hraní (volá se ze zabití). */
export function grantWorkshopKillRewards(
  s: GameState, isBoss: boolean, isElite: boolean,
): { essence: number; materials: number; band: number } {
  const essence = essenceForKill(isBoss, isElite);
  s.workshop.essence += essence;
  const band = materialBand(s.zone);
  let materials = 0;
  if (isBoss) materials = 5;
  else if (isElite) materials = 2;
  else if (Math.random() < 0.35) materials = 1;
  if (materials > 0) {
    s.workshop.materials[band] = (s.workshop.materials[band] ?? 0) + materials;
  }
  return { essence, materials, band };
}

/** Crafting: vyrobí předmět slotu a cílové zóny podle kvality
 * ingrediencí. Nikdy neselže; vrací předmět nebo null bez surovin. */
export function craftItem(
  s: GameState, slot: Slot, zone: number, quality: CraftQuality,
): Item | null {
  const z = Math.max(1, Math.min(12, Math.min(zone, s.highestZone)));
  const cost = craftCost(z, quality);
  const have = s.workshop.materials[cost.materialBand] ?? 0;
  if (have < cost.materials || s.gold < cost.gold || s.dust < cost.dust) {
    return null;
  }
  s.workshop.materials[cost.materialBand] = have - cost.materials;
  s.gold -= cost.gold;
  s.dust -= cost.dust;
  const rarity = rollCraftRarity(quality, Math.random());
  const item = genItem(s, rarity, { slot, zone: z, crafted: true });
  addItemToBag(s, item);
  s.stats.lootFound++;
  s.workshop.crafted++;
  recordLoot(s, item);
  return item;
}

export interface ForgeResult {
  ok: boolean;
  success: boolean;
  dropped: boolean;
  dustCost: number;
  materialCost: number;
  band: number;
  protectionCost: number;
  chance: number;
}

/** Kovárna: jeden pokus o +1. Platí prach + úlomky pásma původu,
 * volitelně ochranu krystaly. Neúspěch od +5 bez ochrany sníží
 * úroveň o 1; předmět nikdy nezmizí. */
export function forgeAttempt(
  s: GameState, item: Item, protect: boolean, roll = Math.random(),
): ForgeResult {
  const band = materialBand(item.level);
  const dustCost = forgeDustCost(item.plus, item.level);
  const materialCost = forgeMaterialCost(item.plus);
  const protectionCost = protect ? forgeProtectionCost(item.plus) : 0;
  const chance = forgeChance(item.plus);
  const base: ForgeResult = {
    ok: false, success: false, dropped: false,
    dustCost, materialCost, band, protectionCost, chance,
  };
  if (item.plus >= 10) return base;
  if (s.dust < dustCost
    || (s.workshop.materials[band] ?? 0) < materialCost
    || s.crystals < protectionCost) return base;
  s.dust -= dustCost;
  s.workshop.materials[band] = (s.workshop.materials[band] ?? 0) - materialCost;
  s.crystals -= protectionCost;
  s.workshop.forgeAttempts++;
  if (roll < chance) {
    item.plus = Math.min(10, item.plus + 1);
    s.workshop.forgeSuccess++;
    return { ...base, ok: true, success: true };
  }
  let dropped = false;
  if (!protect && forgeFailDrops(item.plus)) {
    item.plus = Math.max(0, item.plus - 1);
    dropped = true;
  }
  return { ...base, ok: true, success: false, dropped };
}

/** Body trvalého vylepšení za level-upy (1 bod za level). */
export function grantLevelUpPoints(s: GameState, levels: number): number {
  return grantPermanentPoints(s, levels);
}

/** Utratí 1 bod trvalého vylepšení; false = žádný bod / neznámá volba. */
export function spendLevelUpPoint(s: GameState, upgradeId: string): boolean {
  return spendPermanentPoint(s, upgradeId, catalogsOf(s).levelUpgrades);
}

/** Interval útoku ozvěny podle její třídy (sekundy). */
export function echoInterval(e: Echo): number {
  const cls = CLASS_DEFS.find((c) => c.id === e.classId) ?? CLASS_DEFS[0]!;
  return cls.interval;
}

export function echoDps(_s: GameState, e: Echo, d: Derived): number {
  return (e.power * (1 + e.level * 0.16) * d.echoMult) / echoInterval(e);
}

export function xpForLevel(level: number): number {
  return Math.floor(55 * Math.pow(1.40, level - 1));
}

/** Spawn parametry aktuální zóny z editoru (kategorie Pravidla
 * spawnování); chybějící prvek = výchozí pravidlo zóny (1.3.0). */
export function spawnParamsOf(s: GameState, zone = s.zone): SpawnParams {
  const item = catalogsOf(s).spawnRules?.find((i) => i.id === "spawn-z" + zone);
  const cleaned = item?.spawn ? cleanSpawnParams(item.spawn) : undefined;
  if (cleaned) return cleaned;
  const rule = ZONE_SPAWN_RULES[Math.min(11, Math.max(0, zone - 1))]!;
  return { ...rule.params, weights: [...rule.params.weights] };
}

/** Plán dalšího spawnu v zóně podle pravidel 1.3.0: vážený archetyp
 * podle složení zóny, elita a boss podle cyklu, speciální nepřítel
 * podle šance a povolených typů. Deterministický pro slot cyklu a
 * prestige vrstvu – přepínání zón výsledek nepřelosuje. */
export function spawnPlanFor(s: GameState) {
  const rule = ZONE_SPAWN_RULES[Math.min(11, Math.max(0, s.zone - 1))]!;
  return spawnPlan(s.zone, s.killsInZone, spawnParamsOf(s), {
    eliteHunt: eventMults(s).weeklyId === "eliteHunt",
    runSeed: s.prestiges * 3 + s.eclipses * 101 + s.dawnbreaks * 10007,
    specials: rule.specials,
  });
}

export function enemyStats(
  s: GameState, isBoss: boolean, isElite: boolean, def?: CatalogItem,
  special?: SpecialEnemyType | null,
) {
  const cats = catalogsOf(s);
  const zoneMult = catValue(cats, "zones", "z" + s.zone, Math.pow(3.85, s.zone - 1));
  const hpBase = catValue(cats, "balance", "enemyHpBase", 300);
  const growth = catValue(cats, "balance", "enemyHpGrowth", 1.12);
  const dmgBase = catValue(cats, "balance", "enemyDmgBase", 13);
  const dmgGrowth = catValue(cats, "balance", "enemyDmgGrowth", 1.10);
  const mutation = mutationForZone(s.zone);
  const hc = difficultyMults(s);
  let hp = hpBase * zoneMult * Math.pow(growth, s.killsInZone);
  let dmg = dmgBase * Math.pow(BAL.enemyDmgZoneGrowth, s.zone - 1) * Math.pow(dmgGrowth, s.killsInZone);
  let interval = 3.4;
  if (isBoss) {
    hp *= def?.value ?? 6.2;
    dmg *= catValue(cats, "balance", "bossDmgMult", 1.9);
    interval = def?.value2 ?? 4.4;
  } else {
    if (def) {
      hp *= def.value;
      dmg *= 0.9 + (def.value - 1) * 0.5;
      interval = def.value2 || interval;
    }
    if (isElite) {
      hp *= catValue(cats, "balance", "eliteHpMult", 3.0);
      dmg *= catValue(cats, "balance", "eliteDmgMult", 1.6);
      interval = Math.max(2.6, interval - 0.3);
    }
  }
  hp *= hc.hp;
  dmg *= hc.dmg;
  if (isBoss) { hp *= hc.bossHp; dmg *= hc.bossDmg; }
  if (s.difficulty === "hardcore") interval = Math.max(2.4, interval * 0.92);
  if (mutation?.id === "shield") hp *= 1.4;
  if (mutation?.id === "swift") interval = Math.max(2.4, interval / 1.3);
  if (mutation?.id === "greedy") { hp *= 1.3; dmg *= 1.3; }
  // Pravidla spawnování 1.3.0: škálování charakteru zóny (editor)
  // a násobky speciálního nepřítele. Boss škálování zóny nedostává,
  // jeho sílu drží kategorie Bossové a Balance.
  if (!isBoss) {
    const spawn = spawnParamsOf(s);
    hp *= spawn.hpScale;
    dmg *= spawn.dmgScale;
    interval = Math.max(2.2, interval * spawn.intervalScale);
  }
  if (special && !isBoss && !isElite) {
    const def2 = SPECIAL_ENEMIES[special];
    hp *= def2.hpMult;
    dmg *= def2.dmgMult;
    interval = Math.max(2.0, interval * def2.intervalMult);
  }
  return { hp, dmg, interval, spd: 1 / interval };
}

export function mutationForZone(zone: number) {
  if (zone % 5 !== 0) return null;
  const idx = (zone / 5 - 1) % 4;
  return [
    { id: "shield" }, { id: "swift" }, { id: "greedy" }, { id: "echoing" },
  ][idx] ?? null;
}

let uidCounter = 0;

/** Typ zbraně setového kusu podle názvu (1.0.1): čepel=meč, luk=luk,
 * kladivo=kladivo, hůl=hůl. Bez toho název, sprite i útok neseděly. */
export const SET_WEAPON_BASE: Record<string, number> = {
  "set-dawn-weapon": 0, "set-storm-weapon": 3,
  "set-ash-weapon": 5, "set-stars-weapon": 2,
};
/** Typ legendární zbraně podle názvu (1.0.1). */
export const LEGENDARY_WEAPON_BASE: Record<string, number> = {
  "leg-dawnblade": 0, "leg-echobow": 3, "leg-stormhammer": 5,
  "leg-factionblade": 0, "leg-voyagestaff": 2, "leg-eclipsedagger": 4,
};

export function genItem(
  s: GameState, forceRarity?: string,
  opts?: { setPiece?: boolean; slot?: Slot; zone?: number; crafted?: boolean },
): Item {
  const itemZone = Math.max(1, Math.min(12, opts?.zone ?? s.zone));
  const cats = catalogsOf(s);
  // vážené sloty: gem a plášť padají o něco vzácněji než zbytek equipu
  const slotPool: Slot[] = [...SLOTS, "weapon", "armor", "offhand", "helm"];
  const slot = opts?.slot ?? slotPool[Math.floor(Math.random() * slotPool.length)] ?? "weapon";
  const luck = derived(s).luck;
  const roll = Math.random() - luck * 0.15 - (s.difficulty === "hardcore" ? 0.05 : 0);
  let rarity = forceRarity ?? "common";
  if (!forceRarity) {
    if (roll < 0.006) rarity = "echo";
    else if (roll < 0.035) rarity = "legendary";
    else if (roll < 0.13) rarity = "epic";
    else if (roll < 0.38) rarity = "rare";
  }
  const rar = RARITIES.find((r) => r.id === rarity) ?? RARITIES[0]!;
  const rarMult = catValue(cats, "rarities", rarity, rar.mult);
  const affixCount = cats.rarities?.find((r) => r.id === rarity)?.value2 ?? rar.affixes;
  const baseIdx = Math.floor(Math.random() * ITEM_BASE_COUNTS[slot]);
  const suffixIdx = Math.floor(Math.random() * 10);
  const power = (5 + itemZone * 4) * Math.pow(BAL.gearGrowth, itemZone - 1) * rarMult * (0.85 + Math.random() * 0.4);
  const affixes: Item["affixes"] = pickAffixDefs(slot, affixCount).map((def) => ({
    id: def.id,
    value: affixBaseValue(cats, def) * (0.7 + Math.random() * 0.9) *
      (1 + itemZone * 0.06),
  }));
  uidCounter++;
  const item: Item = {
    uid: "it" + Date.now().toString(36) + uidCounter + Math.floor(Math.random() * 9999),
    slot, baseIdx, suffixIdx, rarity, level: itemZone, power,
    plus: 0, affixes, locked: false, seed: hashSeed(slot + Date.now() + uidCounter),
    lockedAffix: -1,
    effect: rarity === "echo"
      ? ECHO_ITEM_EFFECTS[Math.floor(Math.random() * ECHO_ITEM_EFFECTS.length)]?.id
      : undefined,
  };
  // Kus setu (Rozbřesk): epický a lepší loot od zóny 4, nebo vynucený
  // (expedice). Stejný asset v batohu, na zemi i na postavě (seed kusu).
  const setChance = catValue(cats, "balance", "setDropChance", 0.16);
  const wantSet = !opts?.crafted && (opts?.setPiece ||
    (itemZone >= 4 && (rarity === "epic" || rarity === "legendary" || rarity === "echo") &&
      Math.random() < setChance));
  if (wantSet) {
    const candidates = ITEM_SETS.flatMap((set) =>
      set.pieces.filter((piece) => piece.slot === slot));
    const piece = candidates[Math.floor(Math.random() * candidates.length)];
    if (piece) {
      item.setId = piece.setId;
      item.setPieceId = piece.id;
      if (piece.slot === "weapon") item.baseIdx = SET_WEAPON_BASE[piece.id] ?? item.baseIdx;
      item.seed = hashSeed(piece.id);
      item.power *= cats.setPieces?.find((i) => i.id === piece.id)?.value ?? 1.15;
      if (item.rarity === "common" || item.rarity === "rare") item.rarity = "epic";
    }
  }
  return item;
}

/** Zaručený kus setu (expedice, věž): náhodný set a slot. */
export function genSetItem(s: GameState): Item {
  const set = ITEM_SETS[Math.floor(Math.random() * ITEM_SETS.length)]!;
  const piece = set.pieces[Math.floor(Math.random() * set.pieces.length)]!;
  const item = genItem(s, Math.random() < 0.3 ? "legendary" : "epic",
    { setPiece: true, slot: piece.slot });
  item.setId = set.id;
  item.setPieceId = piece.id;
  if (piece.slot === "weapon") item.baseIdx = SET_WEAPON_BASE[piece.id] ?? item.baseIdx;
  item.seed = hashSeed(piece.id);
  return item;
}

/** Legendární zbraň z mise: pojmenovaná, zamknutá, vlastní efekt a FX. */
export function genLegendaryWeapon(s: GameState, legendaryId: string): Item {
  const cats = catalogsOf(s);
  const leg = LEGENDARY_BY_ID.get(legendaryId);
  const zone = Math.max(1, s.highestZone);
  const rarMult = catValue(cats, "rarities", "legendary", 3.2);
  const powerMult = cats.legendaryWeapons?.find((i) => i.id === legendaryId)?.value2 ??
    leg?.powerMult ?? 1.6;
  const power = (5 + zone * 4) * Math.pow(BAL.gearGrowth, zone - 1) * rarMult * powerMult;
  const affixes: Item["affixes"] = pickAffixDefs("weapon", 3).map((def) => ({
    id: def.id,
    value: affixBaseValue(cats, def) * (0.9 + Math.random() * 0.7) *
      (1 + zone * 0.06),
  }));
  uidCounter++;
  return {
    uid: "leg" + Date.now().toString(36) + uidCounter,
    slot: "weapon", baseIdx: LEGENDARY_WEAPON_BASE[legendaryId] ?? 0,
    suffixIdx: 0, rarity: "legendary",
    level: zone, power, plus: 0, affixes, locked: true,
    seed: hashSeed(legendaryId), lockedAffix: -1, legendaryId,
  };
}

/** Pixel asset předmětu: legendární zbraň má vlastní, ostatní podle slotu. */
export function itemSpriteKind(it: Item): string {
  if (it.legendaryId) return "legendary:" + it.legendaryId;
  if (it.slot === "gem") return "gem:" + (GEM_DEFS[it.baseIdx % GEM_DEFS.length]?.id ?? "ruby");
  return "item:" + it.slot + ":" + it.baseIdx + ":" + it.rarity;
}

export function itemDisplayName(it: Item, lang: Lang): string {
  const plus = it.plus > 0 ? ` +${it.plus}` : "";
  if (it.legendaryId) {
    const leg = LEGENDARY_BY_ID.get(it.legendaryId);
    if (leg) return (lang === "cs" ? leg.cs : leg.en) + plus;
  }
  if (it.setPieceId) {
    const piece = SET_PIECE_BY_ID.get(it.setPieceId);
    if (piece) return (lang === "cs" ? piece.cs : piece.en) + plus;
  }
  return itemName(it.slot, it.baseIdx, it.suffixIdx, lang) + plus;
}

export function salvageValue(it: Item, dustMult = 1): number {
  const rar = RARITIES.find((r) => r.id === it.rarity) ?? RARITIES[0]!;
  return Math.max(1, Math.floor((3 + it.level * 2.2) * Math.pow(rar.mult, 1.4) * (1 + it.plus * 0.6) * dustMult));
}

/** Prodejní cena předmětu ve zlatě (2.3.0): rovná se hodnotě
 * rozebrání v prachu, aby prodej nerozbil ekonomiku – hráč si
 * volí mezi prachem + úlomky (rozebrání) a zlatem (prodej). */
export function sellValue(it: Item): number {
  return salvageValue(it);
}

/** Úlomky z rozebrání předmětu (1.6.0): pásmo podle zóny původu,
 * množství roste se vzácností a úrovní kovárny. */
export function salvageMaterials(it: Item): { band: number; amount: number } {
  const rarityBonus = it.rarity === "echo" ? 4
    : it.rarity === "legendary" ? 3
    : it.rarity === "epic" ? 2
    : it.rarity === "rare" ? 1 : 0;
  return {
    band: materialBand(it.level),
    amount: 1 + rarityBonus + Math.floor(it.plus / 3),
  };
}

export function grantSalvageMaterials(s: GameState, it: Item): number {
  const gain = salvageMaterials(it);
  s.workshop.materials[gain.band] =
    (s.workshop.materials[gain.band] ?? 0) + gain.amount;
  return gain.amount;
}

/** Kapacita batohu (2.8.0): základ z editoru (Balance, výchozí
 * 64 slotů) + bonusové sloty z budoucích upgradů v savu. */
export function bagCapacity(s: GameState): number {
  const base = Math.max(1, Math.round(
    catValue(catalogsOf(s), "balance", "bagCapacity", 64)));
  return base + Math.max(0, Math.floor(s.bagBonusSlots || 0));
}

export interface BagAddResult {
  added: boolean;
  /** plný batoh: předmět rozebrán na prach + úlomky (poctivě, ne tiše) */
  salvagedDust: number;
  salvagedMaterials: number;
  /** legendární/ozvěnový/setový kus se nikdy nerozebírá – přeteče */
  overflow: boolean;
}

/** Přidá nový předmět do batohu s ohledem na kapacitu (2.8.0).
 * Když je batoh plný, běžný loot se rovnou rozebere na prach
 * a úlomky (volající to hráči řekne toastem); legendární,
 * ozvěnové a setové kusy se nikdy neztratí – přetečou nad
 * kapacitu a batoh přetečení ukáže. Nasazení/sundání výbavy
 * kapacitu neřeší (počet kusů se nemění). */
export function addItemToBag(s: GameState, item: Item): BagAddResult {
  if (s.inventory.length < bagCapacity(s)) {
    s.inventory.push(item);
    return { added: true, salvagedDust: 0, salvagedMaterials: 0, overflow: false };
  }
  const precious = item.rarity === "legendary" || item.rarity === "echo"
    || !!item.setPieceId || !!item.legendaryId;
  if (precious) {
    s.inventory.push(item);
    return { added: true, salvagedDust: 0, salvagedMaterials: 0, overflow: true };
  }
  const dust = salvageValue(item, eventMults(s).dust);
  const materials = grantSalvageMaterials(s, item);
  s.dust += dust;
  return { added: false, salvagedDust: dust, salvagedMaterials: materials, overflow: false };
}

export function upgradeChance(plus: number): number {
  return Math.max(0.2, 0.92 - plus * 0.075);
}
export function upgradeCost(it: Item): number {
  return Math.floor(4 * Math.pow(1.62, it.plus) * (1 + it.level * 0.22));
}

/** Zóna běhu potřebná pro prestige (editor: Balance/prestigeZone,
 * výchozí 5). Dřív byla hodnota v editoru mrtvá – engine měl 5
 * natvrdo; od 2.9.0 ji čte odsud i panel Prestige. */
export function prestigeZoneReq(s: GameState): number {
  return Math.max(2, Math.min(12, Math.floor(
    catValue(catalogsOf(s), "balance", "prestigeZone", 5)) || 5));
}

/** Prestige potřebných pro Zatmění (editor: Balance/eclipsePrestiges,
 * výchozí 10). */
export function eclipsePrestigeReq(s: GameState): number {
  return Math.max(1, Math.min(100, Math.floor(
    catValue(catalogsOf(s), "balance", "eclipsePrestiges", 10)) || 10));
}

/** Časový limit výzvy ozvěn v sekundách (editor: Výzvy ozvěn,
 * hodnota 2; výchozí z definice výzvy). */
export function challengeTimeSec(s: GameState, challengeId: string): number {
  const def = ECHO_CHALLENGES.find((c) => c.id === challengeId);
  const cat = catalogsOf(s).echoChallenges?.find((x) => x.id === challengeId);
  const time = cat && cat.value2 > 0 ? cat.value2 : def?.time ?? 60;
  return Math.max(10, Math.min(600, Math.round(time)));
}

/** Střepy času z prestige: počítá se aktuální běh (1.0.1), ne
 * celoživotní nejvyšší zóna – jinak šlo prestige opakovat donekonečna
 * bez hraní nového běhu. */
export function prestigeGain(s: GameState): number {
  const runZone = s.runHighestZone ?? 1;
  if (runZone < prestigeZoneReq(s)) return 0;
  const base = Math.pow(runZone - 3, 1.8) * 3.5 + s.level * 0.5 + (s.runBossKills ?? 0) * 0.25;
  return Math.floor(base * (s.difficulty === "hardcore" ? 1.5 : 1));
}

// ---------- Ekonomika: všechny ceny a odměny na jednom místě ----------
// Hra i balanční simulace (scripts/sim-balance.ts) používají tytéž vzorce.
// Základní hodnoty jdou přepsat v editoru (kategorie Balance), exponenty
// růstu drží BAL, aby křivka zůstala konzistentní napříč měnami.
export const BAL = {
  goldGrowth: 2.95, // růst zlata za zónu
  xpGrowth: 2.9, // růst XP za zónu
  enemyDmgZoneGrowth: 3.0, // růst poškození nepřátel za zónu
  gearGrowth: 2.42, // růst síly lootu za zónu
  costZoneGrowth: 2.5, // růst cen za nejvyšší dosaženou zónu
  heroUpgradeBase: 45,
  heroUpgradeGrowth: 1.82,
  abilityUpgradeBase: 120,
  abilityUpgradeGrowth: 2.02,
  eliteGoldMult: 5,
  bossGoldMult: 18,
  eliteXpMult: 4,
  bossXpMult: 10,
};

/** Očekávané odměny za zabití v zóně (bez náhodného rozptylu zlata). */
export function killRewards(
  s: GameState, isBoss: boolean, isElite: boolean,
  special?: SpecialEnemyType | null,
) {
  const cats = catalogsOf(s);
  const d = derived(s);
  const goldBase = catValue(cats, "balance", "goldBase", 9);
  const xpBase = catValue(cats, "balance", "xpBase", 13);
  const reward = difficultyMults(s).reward;
  const mut = mutationForZone(s.zone);
  let gold = goldBase * Math.pow(BAL.goldGrowth, s.zone - 1) * d.goldMult * reward * 1.05;
  if (isElite) gold *= BAL.eliteGoldMult;
  if (isBoss) gold *= BAL.bossGoldMult;
  if (mut?.id === "greedy") gold *= 2;
  // Speciální nepřítel (1.3.0): násobky odměn podle typu z pravidel.
  const specialDef = special && !isBoss && !isElite
    ? SPECIAL_ENEMIES[special] : null;
  if (specialDef) gold *= specialDef.goldMult;
  const xp = xpBase * Math.pow(BAL.xpGrowth, s.zone - 1) * d.xpMult * reward *
    (isBoss ? BAL.bossXpMult : isElite ? BAL.eliteXpMult : 1) *
    (specialDef?.xpMult ?? 1);
  const lootChance = d.lootChance + (isBoss ? 1 : isElite ? 0.5 : 0) +
    (specialDef?.lootBonus ?? 0);
  return { gold, xp, lootChance, echoShards: specialDef?.echoShards ?? 0 };
}

/** Měny z bosse zóny navíc ke zlatu/XP/lootu. */
export function bossRewards(s: GameState) {
  return {
    crystals: 1 + Math.floor((s.zone - 1) / 4) + (s.difficulty === "hardcore" ? 1 : 0),
    echoShards: 1 + Math.ceil(s.zone / 4) + (s.difficulty === "hardcore" ? 2 : 0),
  };
}

/** Odměny za dobyté patro Věže ozvěn. */
export function towerRewards(s: GameState, floor: number, rewardMult: number) {
  const d = derived(s);
  const ev = eventMults(s);
  return {
    echoShards: Math.max(1, Math.round((3 + floor * 0.8) * rewardMult * ev.tournament)) + d.shardBonus,
    dust: Math.floor((4 + floor * 2) * (1 + s.highestZone * 0.35) * rewardMult * ev.dust),
    crystals: floor % 5 === 0 ? 1 + Math.floor(floor / 10) : 0,
    gold: 26 * Math.pow(BAL.goldGrowth, s.highestZone - 1) * (1 + floor * 0.2) * rewardMult,
    xp: 18 * Math.pow(BAL.xpGrowth, s.highestZone - 1) * rewardMult,
    echoItemChance: floor % 5 === 0 ? 1 : 0.3,
  };
}

/** Odměna výzvy ozvěn (první splnění plná, opakování třetinová). */
export function challengeReward(s: GameState, baseReward: number, first: boolean): number {
  return Math.ceil((first ? baseReward : Math.max(1, Math.ceil(baseReward / 4))) *
    (s.difficulty === "hardcore" ? 1.5 : 1) * eventMults(s).tournament) + derived(s).shardBonus;
}

/** Cena vylepšení hrdiny za zlato. Škáluje s nejvyšší zónou, ne aktuální,
 * aby nešlo nakupovat levně v první zóně za zlato z pozdních zón. */
export function heroUpgradeCost(s: GameState, lvl: number): number {
  return Math.floor(BAL.heroUpgradeBase * Math.pow(BAL.heroUpgradeGrowth, lvl) *
    Math.pow(BAL.costZoneGrowth, s.highestZone - 1));
}

export function abilityUpgradeCost(s: GameState, lvl: number): number {
  return Math.floor(BAL.abilityUpgradeBase * Math.pow(BAL.abilityUpgradeGrowth, lvl) *
    Math.pow(BAL.costZoneGrowth, s.highestZone - 1));
}

/** Cena vylepšení ozvěny ve střepech ozvěn. */
export function echoUpgradeCost(lvl: number): number {
  return 3 + lvl * 2 + Math.floor((lvl * lvl) / 10);
}

/** Cena překování affixů v krystalech podle rarity a zamknutého affixu. */
export function reforgeCost(it: Item): number {
  const byRarity: Record<string, number> = { common: 1, rare: 2, epic: 3, legendary: 5, echo: 7 };
  return (byRarity[it.rarity] ?? 1) + (it.lockedAffix >= 0 ? 1 : 0);
}

/** Sluneční jádra ze Zatmění (z prestige od posledního Zatmění). */
export function eclipseGain(s: GameState): number {
  return 1 + Math.floor(s.shards / 350) +
    Math.floor((s.prestigesSinceEclipse ?? 0) / 10);
}

/** Zatmění vyžaduje prestige od posledního Zatmění (výchozí 10,
 * editor: Balance/eclipsePrestiges). */
export function canEclipse(s: GameState): boolean {
  return (s.prestigesSinceEclipse ?? 0) >= eclipsePrestigeReq(s);
}

/** Provede Zatmění: reset souhvězdí a střepů za sluneční jádra.
 * Vrací zisk, nebo 0 když podmínky nejsou splněné. */
export function doEclipse(s: GameState): number {
  if (!canEclipse(s)) return 0;
  const gain = eclipseGain(s);
  s.cores += gain;
  s.eclipses++;
  s.prestigesSinceEclipse = 0;
  s.constellation = [];
  s.shards = 0;
  resetComboRun(s); // combo je běhová progrese; trvalá vylepšení zůstávají
  checkAchievements(s);
  return gain;
}

/** Odměna za bodovaný denní pokus podle počtu zabití strážce dne. */
export function dailyReward(s: GameState, kills: number) {
  const reward = difficultyMults(s).reward;
  const ev = eventMults(s);
  return {
    gold: Math.floor(40 * Math.pow(BAL.goldGrowth, s.highestZone - 1) * (1 + kills * 0.15) * reward *
      (ev.weeklyId === "market" ? 1.5 : 1)),
    dust: Math.floor((3 + kills) * (1 + Math.floor(s.highestZone / 4)) * ev.dust),
    crystals: kills >= 8 ? 1 : 0,
    echoShards: kills >= 12 ? 2 : 0,
  };
}

// ---------- Obchod ----------
export interface ShopOffer {
  id: string;
  nameCs: string;
  nameEn: string;
  descCs: string;
  descEn: string;
  kind: string; // pixel asset ikony
  price: (s: GameState) => number; // cena ve zlatě
  amount: (s: GameState) => number; // kolik kusů měny (u truhly 1 předmět)
}

const shopScale = (s: GameState) => Math.pow(BAL.costZoneGrowth, s.highestZone - 1);

export const SHOP_OFFERS: ShopOffer[] = [
  {
    id: "chest", nameCs: "Truhla lootu", nameEn: "Loot chest",
    descCs: "Náhodný předmět síly tvé nejvyšší zóny.", descEn: "A random item at your highest zone's power.",
    kind: "item:weapon",
    price: (s) => Math.floor(160 * shopScale(s)),
    amount: () => 1,
  },
  {
    id: "dust", nameCs: "Váček prachu", nameEn: "Pouch of dust",
    descCs: "Prach na vylepšování předmětů (+1 až +10).", descEn: "Dust for upgrading items (+1 to +10).",
    kind: "currency:dust",
    price: (s) => Math.floor(60 * shopScale(s)),
    amount: (s) => Math.floor(10 * s.highestZone * eventMults(s).dust),
  },
  {
    id: "crystal", nameCs: "Krystal", nameEn: "Crystal",
    descCs: "Krystal na překování affixů.", descEn: "A crystal for reforging affixes.",
    kind: "currency:crystals",
    price: (s) => Math.floor(220 * shopScale(s)),
    amount: () => 1,
  },
  {
    id: "gem", nameCs: "Gem do zbraně", nameEn: "Weapon gem",
    descCs: "Náhodný gem. Se zbraní určuje tvou třídu a sadu schopností.",
    descEn: "A random gem. With your weapon it sets your class and ability set.",
    kind: "gem:opal",
    price: (s) => Math.floor(300 * shopScale(s)),
    amount: () => 1,
  },
  {
    id: "echoShard", nameCs: "Střep ozvěn", nameEn: "Echo shard",
    descCs: "Střep ozvěn na vylepšení ozvěny. Drahá zkratka.", descEn: "An echo shard to upgrade an echo. An expensive shortcut.",
    kind: "currency:echoShards",
    price: (s) => Math.floor(550 * shopScale(s)),
    amount: () => 1,
  },
];

/** Cena v obchodě po slevě události Trh ozvěn. */
export function shopPrice(s: GameState, offer: ShopOffer): number {
  return Math.max(1, Math.floor(offer.price(s) * eventMults(s).shopPrice));
}

export function checkAchievements(s: GameState): string[] {
  const cats = catalogsOf(s);
  const metrics: Record<string, number> = {
    kills: s.stats.kills, bossKills: s.stats.bossKills, highestZone: s.highestZone,
    level: s.level, clicks: s.stats.clicks,
    comboLevel: Math.max(s.records.bestCombo, s.comboLevel),
    comboLevelUps: s.stats.comboLevelUps,
    lootFound: s.stats.lootFound, prestiges: s.prestiges, echoCount: s.echoes.length,
    goldTotal: s.stats.goldTotal, towerBest: s.tower?.best ?? 0,
    challengeWins: s.stats.challengeWins ?? 0,
    petCount: Object.keys(s.pets ?? {}).length,
    factionRep: Object.values(s.factionRep ?? {}).reduce((a, b) => a + b, 0),
    eventClaims: s.stats.eventClaims ?? 0,
    expeditions: s.stats.expeditionsDone ?? 0,
    dawnbreaks: s.dawnbreaks ?? 0,
    setPieces: (s.setAlbum ?? []).length,
    legendary: (s.legendaryClaimed ?? []).length,
    clickTree: clickBonuses(s, cats.clickTree).totalLevels,
    sparks: s.clickTree?.totalSparks ?? 0,
  };
  const fresh: string[] = [];
  for (const ach of cats.achievements ?? []) {
    const metric = ach.kind.split(":")[1] ?? "";
    if ((metrics[metric] ?? 0) >= ach.value && !s.achievements.includes(ach.id)) {
      s.achievements.push(ach.id);
      fresh.push(ach.id);
      s.shards += ach.value2; // odměna: střepy
    }
  }
  return fresh;
}

/**
 * Aktivní herní čas (1.0.3): progres vzniká jen při zapnuté a aktivní
 * hře v popředí. Herní smyčka volá tento převod na každý krok:
 * - běžný krok (interval 100 ms) projde celý, strop 0,5 s;
 * - velký skok (uspání zařízení, skrytá karta, změna systémového času,
 *   zadrhnutý prohlížeč) se celý zahodí – po probuzení se nic
 *   nedopočítává a čas hry pokračuje od místa zastavení.
 */
export function activeTickDt(elapsedMs: number): number {
  if (!Number.isFinite(elapsedMs) || elapsedMs <= 0) return 0;
  if (elapsedMs > 1000) return 0;
  return Math.min(0.5, elapsedMs / 1000);
}

// ---------- Fáze A: Věž ozvěn a výzvy ----------
export function towerMutation(floor: number) {
  return [{ id: "shield" }, { id: "swift" }, { id: "greedy" }, { id: "echoing" }][(floor - 1) % 4] ?? { id: "shield" };
}

export function towerStats(s: GameState, floor: number) {
  const cats = catalogsOf(s);
  const bossIdx = (floor - 1) % 8;
  const bossDef = cats.towerBosses?.[bossIdx];
  const weekly = weeklyAffixes();
  let hpMult = 1, dmgMult = 1, rewardMult = 1;
  for (const a of weekly.affixes) {
    const cat = cats.towerAffixes?.find((x) => x.id === a.id);
    hpMult *= cat?.value ?? a.hp;
    dmgMult *= cat?.value2 ?? a.dmg;
    rewardMult *= a.reward;
  }
  const mut = towerMutation(floor);
  if (mut.id === "shield") hpMult *= 1.4;
  if (mut.id === "greedy") { hpMult *= 1.3; dmgMult *= 1.3; rewardMult *= 1.5; }
  const hc = difficultyMults(s);
  rewardMult *= hc.reward;
  const zoneBase = Math.pow(3.85, Math.max(0, Math.min(11, s.highestZone - 1)));
  const floorScale = Math.pow(1.10, floor - 1);
  const hp = 300 * zoneBase * 2.4 * floorScale * hpMult * (bossDef?.value ?? 1) * hc.hp * hc.bossHp;
  const dmg = 13 * Math.pow(BAL.enemyDmgZoneGrowth, Math.max(0, s.highestZone - 1)) * 2.2 *
    Math.pow(1.085, floor - 1) * dmgMult * hc.dmg * hc.bossDmg;
  let interval = bossDef?.value2 ?? 4.2;
  if (mut.id === "swift") interval = Math.max(2.6, interval / 1.3);
  if (weekly.affixes.some((a) => a.id === "swiftWarden")) interval = Math.max(2.6, interval / 1.3);
  if (s.difficulty === "hardcore") interval = Math.max(2.6, interval * 0.92);
  return { hp, dmg, interval, spd: 1 / interval, bossIdx, rewardMult, mutation: mut, weekly };
}

export function towerAffixMults() {
  const weekly = weeklyAffixes();
  return {
    hero: weekly.affixes.reduce((a, x) => a * x.hero, 1),
    echo: weekly.affixes.reduce((a, x) => a * x.echo, 1),
    combo: weekly.affixes.some((a) => a.id === "comboField") ? 2 : 1,
  };
}

export function challengeStats(s: GameState, power: number) {
  const zoneBase = Math.pow(3.85, Math.max(0, Math.min(11, s.highestZone - 1)));
  const hc = difficultyMults(s);
  const interval = s.difficulty === "hardcore" ? 3.4 : 3.7;
  return {
    hp: 300 * zoneBase * 1.15 * power * hc.hp,
    dmg: 13 * Math.pow(BAL.enemyDmgZoneGrowth, Math.max(0, s.highestZone - 1)) * 3.2 * Math.sqrt(power) * hc.dmg,
    interval,
    spd: 1 / interval,
  };
}

export function genEchoItem(s: GameState): Item {
  const item = genItem(s, "echo");
  item.level = Math.max(item.level, s.highestZone);
  item.power *= 1 + s.tower.floor * 0.08;
  if (!item.effect) item.effect = ECHO_ITEM_EFFECTS[Math.floor(Math.random() * ECHO_ITEM_EFFECTS.length)]?.id;
  return item;
}

export function grantTitle(s: GameState, titleId: string): boolean {
  if (!titleId || s.titles.includes(titleId)) return false;
  s.titles.push(titleId);
  if (!s.activeTitle) s.activeTitle = titleId;
  return true;
}

// ---------- Fáze B: Živý svět – kalendář, frakce, mazlíčci ----------

/** ISO týden a rok (stejný výpočet jako týdenní affixy věže). */
export function isoWeek(date = new Date()): { week: number; year: number } {
  const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
  const day = d.getUTCDay() || 7;
  d.setUTCDate(d.getUTCDate() + 4 - day);
  const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
  const week = Math.ceil((((d.getTime() - yearStart.getTime()) / 86400000) + 1) / 7);
  return { week, year: d.getUTCFullYear() };
}

export function eventWeekKey(date = new Date()): string {
  const { week, year } = isoWeek(date);
  return year + "-w" + week;
}

/** Aktivní týdenní událost: rotace trh → lov elit → prach → turnaj.
 * Rotuje v pondělí stejně jako ISO týden cíle a odměny (1.0.1) –
 * dřív se měnila uprostřed týdne (ve čtvrtek od epochy). Index
 * z absolutního počtu pondělků, aby se na přelomu roku neopakovala. */
export function weeklyEvent(date = new Date()): WeeklyEventDef {
  const utc = Date.UTC(date.getFullYear(), date.getMonth(), date.getDate());
  const day = new Date(utc).getUTCDay() || 7; // Po=1 … Ne=7
  const monday = utc - (day - 1) * 86400000;
  const epochMonday = Date.UTC(1970, 0, 5); // první pondělí po epoše
  const absoluteWeek = Math.floor((monday - epochMonday) / (7 * 86400000));
  const idx = ((absoluteWeek % WEEKLY_EVENTS.length) + WEEKLY_EVENTS.length) % WEEKLY_EVENTS.length;
  return WEEKLY_EVENTS[idx] ?? WEEKLY_EVENTS[0]!;
}

/** Událost pro týden vzdálený o `offset` týdnů (kalendář dopředu). */
export function weeklyEventAt(offset: number, date = new Date()): WeeklyEventDef {
  const later = new Date(date.getTime() + offset * 7 * 86400000);
  return weeklyEvent(later);
}

export function seasonalEvent(date = new Date()): SeasonalEventDef {
  const month = date.getMonth() + 1;
  return SEASONAL_EVENTS.find((e) => e.months.includes(month)) ?? SEASONAL_EVENTS[0]!;
}

export interface EventMults {
  weeklyId: string;
  /** násobek cen v obchodě (trh: 0,75) */
  shopPrice: number;
  /** násobek prachu (dvojnásobný prach: 2) */
  dust: number;
  /** násobek střepů ozvěn z věže a výzev (turnaj: 1,5) */
  tournament: number;
  /** násobek poškození ozvěn ve věži a výzvách (turnaj: 1,2) */
  tournamentEcho: number;
  /** násobek reputace a šance na vejce z elit (lov elit: 2) */
  eliteBonus: number;
}

/** Násobky aktivní týdenní události; síla jde přepsat v editoru. */
export function eventMults(s: GameState, date = new Date()): EventMults {
  const ev = weeklyEvent(date);
  const cats = catalogsOf(s);
  const strength = catValue(cats, "events", ev.id, ev.strength);
  return {
    weeklyId: ev.id,
    shopPrice: ev.id === "market" ? Math.max(0.1, 1 - strength) : 1,
    dust: ev.id === "doubleDust" ? strength : 1,
    tournament: ev.id === "echoTournament" ? strength : 1,
    tournamentEcho: ev.id === "echoTournament" ? 1.2 : 1,
    eliteBonus: ev.id === "eliteHunt" ? strength : 1,
  };
}

/** Cíl bodů aktivní týdenní události (editor: hodnota 2). */
export function eventGoal(s: GameState, date = new Date()): number {
  const ev = weeklyEvent(date);
  const item = catalogsOf(s).events?.find((i) => i.id === ev.id);
  return item && item.value2 > 0 ? item.value2 : ev.goal;
}

/** Přičte body události; nový týden body i vyzvednutí resetuje. */
export function addEventPoints(s: GameState, points: number): void {
  const key = eventWeekKey();
  if (s.eventState.weekKey !== key) {
    s.eventState = { weekKey: key, points: 0, claimedWeek: s.eventState.claimedWeek };
  }
  s.eventState.points += points;
}

export function eventClaimable(s: GameState): boolean {
  const key = eventWeekKey();
  const points = s.eventState.weekKey === key ? s.eventState.points : 0;
  return s.eventState.claimedWeek !== key && points >= eventGoal(s);
}

/** Odměna za splněný týdenní cíl (škáluje s nejvyšší zónou) + vejce. */
export function eventReward(s: GameState) {
  const scale = Math.pow(BAL.costZoneGrowth, s.highestZone - 1);
  const eggPool = PET_DEFS.filter((p) => p.zone <= s.highestZone);
  const egg = eggPool[Math.floor(Math.random() * eggPool.length)] ?? PET_DEFS[0]!;
  return {
    gold: Math.floor(300 * scale),
    dust: Math.floor(15 * s.highestZone * eventMults(s).dust),
    crystals: 1 + Math.floor(s.highestZone / 4),
    eggPetId: egg.id,
  };
}

// ---------- Frakce ----------
export function factionRepOf(s: GameState, factionId: string): number {
  return s.factionRep?.[factionId] ?? 0;
}

/** Hodnost 0–4 podle reputace. */
export function factionRank(rep: number): number {
  let rank = 0;
  for (let i = 0; i < FACTION_RANKS.length; i++) {
    if (rep >= (FACTION_RANKS[i]?.need ?? Infinity)) rank = i;
  }
  return rank;
}

export function factionRankName(rank: number, lang: Lang): string {
  const def = FACTION_RANKS[Math.min(rank, FACTION_RANKS.length - 1)] ?? FACTION_RANKS[0]!;
  return lang === "cs" ? def.cs : def.en;
}

/** Bonus hodnosti frakce aktuální zóny (+2 % za hodnost, editor hodnota 2). */
export function factionZoneBonus(s: GameState): number {
  const faction = FACTION_BY_ZONE.get(s.zone);
  if (!faction) return 0;
  const perRank = catalogsOf(s).factions?.find((f) => f.id === faction.id)?.value2 ?? 0.02;
  return factionRank(factionRepOf(s, faction.id)) * perRank;
}

/** Přičte reputaci frakci zóny; vrací novou hodnost, pokud se zvýšila. */
export function addFactionRep(s: GameState, zone: number, amount: number): number {
  const faction = FACTION_BY_ZONE.get(zone);
  if (!faction || amount <= 0) return -1;
  const perKill = catalogsOf(s).factions?.find((f) => f.id === faction.id)?.value ?? 1;
  const before = factionRank(factionRepOf(s, faction.id));
  s.factionRep[faction.id] = factionRepOf(s, faction.id) + Math.round(amount * perKill);
  const after = factionRank(factionRepOf(s, faction.id));
  return after > before ? after : -1;
}

/** Cena nabídky frakčního obchodu (sleva trhu platí i tady). */
export function factionOfferPrice(s: GameState, offerId: string, basePrice: number): number {
  const cat = catalogsOf(s).factionOffers?.find((o) => o.id === offerId);
  const base = cat?.value ?? basePrice;
  return Math.max(1, Math.floor(base * Math.pow(BAL.costZoneGrowth, s.highestZone - 1) *
    eventMults(s).shopPrice));
}

// ---------- Mazlíčci ----------
export function activePetDef(s: GameState): PetDef | null {
  if (!s.activePet || !s.pets?.[s.activePet]) return null;
  return PET_BY_ID.get(s.activePet) ?? null;
}

export function petLevel(s: GameState, petId: string): number {
  return s.pets?.[petId]?.level ?? 0;
}

/** Pasivka aktivního mazlíčka (stat + velikost podle úrovně). */
export function activePetPassive(s: GameState): { stat: string; amount: number } | null {
  const def = activePetDef(s);
  if (!def) return null;
  return { stat: def.passive, amount: def.passivePerLevel * petLevel(s, def.id) };
}

/** Interval útoku mazlíčka (editor: kategorie Mazlíčci, hodnota 2). */
export function petInterval(s: GameState, def: PetDef): number {
  const item = catalogsOf(s).pets?.find((p) => p.id === def.id);
  return Math.min(4.5, Math.max(2.2, item && item.value2 > 0 ? item.value2 : def.interval));
}

/** Poškození jednoho zásahu mazlíčka (podíl poškození hrdiny, editor hodnota). */
export function petDamage(s: GameState, def: PetDef, heroDmg: number): number {
  const item = catalogsOf(s).pets?.find((p) => p.id === def.id);
  const frac = item && item.value > 0 ? item.value : def.dmgFrac;
  return heroDmg * frac * (1 + (petLevel(s, def.id) - 1) * 0.12);
}

export function petDps(s: GameState, heroDmg: number): number {
  const def = activePetDef(s);
  if (!def) return 0;
  return petDamage(s, def, heroDmg) / petInterval(s, def);
}

/** Cena vylepšení mazlíčka v prachu. */
export function petUpgradeCost(level: number): number {
  return Math.floor(20 * Math.pow(1.55, level - 1));
}

/** Šance, že boss/elita zóny upustí vejce (editor: kategorie Vejce). */
export function eggDropChance(s: GameState, zone: number, isBoss: boolean): number {
  const def = PET_DEFS.find((p) => p.zone === zone);
  if (!def) return 0;
  const item = catalogsOf(s).eggs?.find((e) => e.id === "egg-" + def.id);
  const base = item && item.value > 0 ? item.value : def.eggChance;
  const eliteBonus = isBoss ? 1 : eventMults(s).eliteBonus;
  return (isBoss ? base : base * 0.4) * eliteBonus;
}

// ---------- Fáze C: Rozbřesk – prestige, strom úsvitu, expedice,
// sety a legendární zbraně ----------

/** Jazykově nezávislý klíč záznamu alba (1.0.1): dřív se ukládal název
 * v aktuálním jazyce a po přepnutí CS/EN vznikla duplicita. */
export function albumKey(item: Item): string {
  return ["album", item.slot, item.baseIdx, item.suffixIdx, item.rarity,
    item.setPieceId ?? "", item.legendaryId ?? "", item.seed].join("|");
}

/** Název a sprite záznamu alba; staré záznamy (jen název) se zobrazí jak jsou. */
export function albumEntry(entry: string, lang: Lang): { name: string; kind: string; seed: number } {
  const parts = entry.split("|");
  if (parts[0] !== "album" || parts.length < 8) {
    return { name: entry, kind: "item:weapon", seed: hashSeed(entry) };
  }
  const [, slot, baseIdx, suffixIdx, rarity, setPieceId, legendaryId, seed] = parts;
  const fake = {
    uid: entry, slot: slot as Slot, baseIdx: Number(baseIdx) || 0,
    suffixIdx: Number(suffixIdx) || 0, rarity: rarity ?? "legendary", level: 1,
    power: 1, plus: 0, affixes: [], locked: false,
    seed: Number(seed) || hashSeed(entry), lockedAffix: -1,
    setPieceId: setPieceId || undefined, legendaryId: legendaryId || undefined,
  } as Item;
  return { name: itemDisplayName(fake, lang), kind: itemSpriteKind(fake), seed: fake.seed };
}

/** Zápis lootu do alba (legendární/ozvěnové kusy + kusy setů). */
export function recordLoot(s: GameState, item: Item): void {
  if (item.setPieceId && !s.setAlbum.includes(item.setPieceId)) {
    s.setAlbum.push(item.setPieceId);
    if (s.setAlbum.length >= 12) grantTitle(s, "title-set-collector");
  }
  if (item.rarity === "legendary" || item.rarity === "echo" || item.setPieceId) {
    const key = albumKey(item);
    if (!s.album.includes(key)) s.album.push(key);
  }
}

/** Potřebná sluneční jádra pro Rozbřesk (editor: Balance). */
export function daybreakCoreReq(s: GameState): number {
  return Math.max(1, Math.floor(catValue(catalogsOf(s), "balance", "daybreakCoreReq", 5)));
}

/** Úsvitné krystaly z Rozbřesku: podle jader, zatmění a dosažené zóny. */
export function daybreakGain(s: GameState): number {
  return 2 + Math.floor(s.cores / 3) + s.eclipses + Math.floor(s.highestZone / 6) +
    (s.difficulty === "hardcore" ? 1 : 0);
}

export function canDaybreak(s: GameState): boolean {
  return s.eclipses >= 1 && s.cores >= daybreakCoreReq(s);
}

/** Provede Rozbřesk: reset jader, souhvězdí a střepů za úsvitné krystaly.
 * Vrací zisk, nebo 0 když podmínky nejsou splněné. */
export function doDaybreak(s: GameState): number {
  if (!canDaybreak(s)) return 0;
  const gain = daybreakGain(s);
  s.dawnCrystals += gain;
  s.dawnbreaks++;
  s.cores = 0;
  s.constellation = [];
  s.shards = 0;
  resetComboRun(s); // combo je běhová progrese; trvalá vylepšení zůstávají
  grantTitle(s, "title-dawnbreaker");
  checkAchievements(s);
  return gain;
}

/** Cena uzlu stromu úsvitu v krystalech (editor: hodnota). */
export function dawnNodeCost(s: GameState, nodeId: string): number {
  const cat = catalogsOf(s).dawnTree?.find((i) => i.id === nodeId);
  const def = DAWN_NODES.find((n) => n.id === nodeId);
  return Math.max(1, Math.floor(cat?.value ?? def?.cost ?? 1));
}

/** Předchozí uzel větve musí být koupený (strom roste po větvích). */
export function dawnNodeAvailable(s: GameState, nodeId: string): boolean {
  const idx = DAWN_NODES.findIndex((n) => n.id === nodeId);
  if (idx < 0 || (s.dawnTree ?? []).includes(nodeId)) return false;
  const node = DAWN_NODES[idx]!;
  const branchNodes = DAWN_NODES.filter((n) => n.branch === node.branch);
  const pos = branchNodes.findIndex((n) => n.id === nodeId);
  if (pos <= 0) return true;
  const prev = branchNodes[pos - 1];
  return prev ? (s.dawnTree ?? []).includes(prev.id) : true;
}

export function buyDawnNode(s: GameState, nodeId: string): boolean {
  if (!dawnNodeAvailable(s, nodeId)) return false;
  const cost = dawnNodeCost(s, nodeId);
  if (s.dawnCrystals < cost) return false;
  s.dawnCrystals -= cost;
  s.dawnTree.push(nodeId);
  return true;
}

// ---------- Expedice ozvěn ----------
export const MAX_EXPEDITIONS = 2;

/** ID ozvěn, které jsou právě na expedici (nebojují v aréně). */
export function expeditionEchoIds(s: GameState): Set<string> {
  return new Set((s.expeditions ?? []).flatMap((r) => r.echoIds));
}

export function expeditionDuration(s: GameState, def: ExpeditionDef): number {
  const cat = catalogsOf(s).expeditions?.find((i) => i.id === def.id);
  return Math.max(60, cat && cat.value > 0 ? cat.value : def.durationSec);
}

export function expeditionRewardMult(s: GameState, def: ExpeditionDef): number {
  const cat = catalogsOf(s).expeditions?.find((i) => i.id === def.id);
  return (cat && cat.value2 > 0 ? cat.value2 : def.rewardMult) *
    catValue(catalogsOf(s), "balance", "expeditionRewardMult", 1);
}

/** Síla vyslané družiny vůči cíli a bonus za složení rolí.
 * Každá jiná role (tank/DPS/léčitel/podpora) +12 %, plná čtveřice +10 %. */
export function expeditionTeamFactor(
  s: GameState, def: ExpeditionDef, echoIds: string[],
): { factor: number; compBonus: number; roles: string[] } {
  const d = derived(s);
  const echoes = s.echoes.filter((e) => echoIds.includes(e.id));
  const teamDps = echoes.reduce((a, e) => a + echoDps(s, e, d), 0);
  // doporučená DPS cíle škáluje se zónou expedice jako životy nepřátel
  const required = 26 * Math.pow(3.1, Math.max(0, def.zone - 1));
  const ratio = teamDps / Math.max(1, required);
  const factor = Math.max(0.35, Math.min(1.5, 0.35 + 0.65 * ratio));
  const roles = Array.from(new Set(echoes.map((e) =>
    CLASS_DEFS.find((c) => c.id === e.classId)?.role ?? "dps")));
  const compBonus = roles.length * 0.12 + (echoes.length >= 4 ? 0.10 : 0);
  return { factor, compBonus, roles };
}

export interface ExpeditionReward {
  gold: number; dust: number; crystals: number; echoShards: number;
  dawnCrystals: number; setItem: Item | null; eggPetId: string;
  fraction: number;
}

/** Odměna expedice (náhled i vyzvednutí; bonusové hody jen při claimu). */
export function expeditionReward(
  s: GameState, def: ExpeditionDef, run: ExpeditionRun,
  fraction: number, rollBonus: boolean,
): ExpeditionReward {
  const d = derived(s);
  const frac = Math.max(0, Math.min(1, fraction));
  const scale = Math.pow(BAL.costZoneGrowth, Math.max(0, run.zone - 1));
  const fullMult = expeditionRewardMult(s, def) * run.factor * (1 + run.compBonus) *
    d.expeditionMult;
  // Předčasný návrat je kvadraticky penalizovaný (1.0.1): okamžité
  // stažení nedá nic a farmení vyslání/stažení se nevyplatí; plná
  // odměna po návratu zůstává stejná.
  const rewardFrac = frac >= 1 ? 1 : frac * frac;
  const mult = fullMult * rewardFrac;
  const reward: ExpeditionReward = {
    gold: Math.floor(120 * scale * mult),
    dust: Math.floor((6 + run.zone * 2) * Math.pow(fullMult, 0.75) * rewardFrac),
    crystals: Math.floor(mult / 5),
    echoShards: Math.floor((2 + fullMult * 0.9) * rewardFrac),
    dawnCrystals: 0,
    setItem: null,
    eggPetId: "",
    fraction: frac,
  };
  if (rollBonus && frac >= 1) {
    if (Math.random() < def.dawnChance) reward.dawnCrystals = 1;
    if (Math.random() < def.setChance) {
      reward.setItem = genSetItem({ ...s, zone: Math.max(s.zone, run.zone) });
    }
    if (Math.random() < def.eggChance) {
      const pool = PET_DEFS.filter((pet) => pet.zone <= run.zone);
      reward.eggPetId = pool[Math.floor(Math.random() * pool.length)]?.id ?? "";
    }
  }
  return reward;
}

/** Vyšle expedici. Vrací běh, nebo null (plno / ozvěny nedostupné). */
export function dispatchExpedition(
  s: GameState, defId: string, echoIds: string[], now = Date.now(),
): ExpeditionRun | null {
  const def = EXPEDITION_BY_ID.get(defId);
  if (!def) return null;
  // zónová brána platí i v logice, ne jen v UI (1.0.1)
  if (s.highestZone < def.zone) return null;
  if ((s.expeditions ?? []).length >= MAX_EXPEDITIONS) return null;
  const busy = expeditionEchoIds(s);
  const ids = Array.from(new Set(echoIds)).slice(0, 4)
    .filter((id) => !busy.has(id) && s.echoes.some((e) => e.id === id));
  if (ids.length === 0) return null;
  const { factor, compBonus } = expeditionTeamFactor(s, def, ids);
  const run: ExpeditionRun = {
    id: "exp-" + now.toString(36) + Math.floor(Math.random() * 9999),
    defId, echoIds: ids, startedAt: now,
    durationSec: expeditionDuration(s, def), elapsedSec: 0,
    zone: s.highestZone, factor, compBonus,
  };
  s.expeditions.push(run);
  return run;
}

/** Vyzvedne odměnu expedice (po návratu plnou, předčasně poměrnou).
 * Ozvěny se vracejí do družiny. Vrací odměnu, nebo null. */
export function claimExpedition(
  s: GameState, runId: string, now = Date.now(),
): ExpeditionReward | null {
  const run = (s.expeditions ?? []).find((r) => r.id === runId);
  if (!run) return null;
  const def = EXPEDITION_BY_ID.get(run.defId);
  if (!def) {
    // neznámá definice (editor/save): ozvěny se uvolní, odměna žádná (1.0.1)
    s.expeditions = s.expeditions.filter((r) => r.id !== runId);
    return {
      gold: 0, dust: 0, crystals: 0, echoShards: 0, dawnCrystals: 0,
      setItem: null, eggPetId: "", fraction: 0,
    };
  }
  void now; // 1.0.3: reálný čas odměnu neurčuje, jen odehraný aktivní čas
  const fraction = expeditionFraction(run);
  const reward = expeditionReward(s, def, run, fraction, true);
  s.expeditions = s.expeditions.filter((r) => r.id !== runId);
  s.gold += reward.gold;
  s.stats.goldTotal += reward.gold;
  s.dust += reward.dust;
  s.crystals += reward.crystals;
  s.echoShards += reward.echoShards;
  s.dawnCrystals += reward.dawnCrystals;
  if (reward.setItem) {
    addItemToBag(s, reward.setItem);
    s.stats.lootFound++;
    recordLoot(s, reward.setItem);
  }
  if (reward.eggPetId) s.eggs.push(reward.eggPetId);
  if (fraction >= 1) {
    s.stats.expeditionsDone = (s.stats.expeditionsDone ?? 0) + 1;
    addEventPoints(s, 5);
    if (s.stats.expeditionsDone >= 10) grantTitle(s, "title-expedition-leader");
  }
  checkAchievements(s);
  return reward;
}

/** Podíl odehraného aktivního času expedice 0–1 (1.0.3). */
export function expeditionFraction(run: ExpeditionRun): number {
  const total = Math.max(1, run.durationSec || 1);
  return Math.max(0, Math.min(1, (run.elapsedSec || 0) / total));
}

/** Zbývající aktivní čas expedice v sekundách. */
export function expeditionRemainingSec(run: ExpeditionRun): number {
  return Math.max(0, (run.durationSec || 0) - (run.elapsedSec || 0));
}

export function expeditionReady(run: ExpeditionRun): boolean {
  return expeditionFraction(run) >= 1;
}

/**
 * Posune expedice o odehraný aktivní čas (volá herní smyčka jen při
 * hře v popředí). Vrací expedice, které právě doběhly. Mimo hru se
 * nevolá, takže expedice na pozadí ani po zavření nepostupují.
 */
export function advanceExpeditions(s: GameState, dtSec: number): ExpeditionRun[] {
  if (!(dtSec > 0)) return [];
  const done: ExpeditionRun[] = [];
  for (const run of s.expeditions ?? []) {
    const wasReady = expeditionReady(run);
    run.elapsedSec = Math.min(run.durationSec, (run.elapsedSec || 0) + dtSec);
    if (!wasReady && expeditionReady(run)) done.push(run);
  }
  return done;
}

// ---------- Legendární zbraně: mise a vyzvednutí ----------
export function legendaryProgress(s: GameState, def: LegendaryDef): number {
  switch (def.metric) {
    case "bossKills": return s.stats.bossKills;
    case "towerBest": return s.tower.best;
    case "comboLevelUps": return s.stats.comboLevelUps;
    case "factionRep":
      return Object.values(s.factionRep ?? {}).reduce((a, b) => a + b, 0);
    case "expeditions": return s.stats.expeditionsDone ?? 0;
    case "eclipses": return s.eclipses;
  }
}

export function legendaryTarget(s: GameState, def: LegendaryDef): number {
  const cat = catalogsOf(s).legendaryWeapons?.find((i) => i.id === def.id);
  return Math.max(1, Math.floor(cat?.value ?? def.target));
}

export function legendaryOwned(s: GameState, legendaryId: string): boolean {
  return s.inventory.some((i) => i.legendaryId === legendaryId) ||
    Object.values(s.equipped).some((i) => i?.legendaryId === legendaryId);
}

/** Vyzvedne legendární zbraň po splnění mise. Vrací předmět, nebo null. */
export function claimLegendary(s: GameState, legendaryId: string): Item | null {
  const def = LEGENDARY_BY_ID.get(legendaryId);
  if (!def) return null;
  if ((s.legendaryClaimed ?? []).includes(legendaryId)) return null;
  if (legendaryProgress(s, def) < legendaryTarget(s, def)) return null;
  const item = genLegendaryWeapon(s, legendaryId);
  addItemToBag(s, item);
  s.stats.lootFound++;
  s.legendaryClaimed.push(legendaryId);
  recordLoot(s, item);
  grantTitle(s, "title-legend-bearer");
  checkAchievements(s);
  return item;
}

export { ITEM_SET_BY_ID };

/** Rekordy hráče pro web hry (1.0.0): jeden zdroj pravdy pro záložku
 * Rekordy, odeslání na server i žebříčky. Hodnoty se odvozují ze stavu,
 * nejlepší úroveň a kombo drží state.records (přežijí prestige). */
export interface PlayerRecords {
  playerId: string;
  heroName: string;
  classId: string;
  difficulty: Difficulty;
  towerBest: number;
  highestZone: number;
  bestLevel: number;
  prestiges: number;
  eclipses: number;
  dawnbreaks: number;
  kills: number;
  bossKills: number;
  playSec: number;
  dailyBest: number;
  bestCombo: number;
  challengeWins: number;
  expeditionsDone: number;
  echoes: number;
  firstPlayedAt: number;
}

export function playerRecords(s: GameState): PlayerRecords {
  return {
    playerId: s.records.playerId,
    heroName: s.records.heroName,
    classId: s.classId,
    difficulty: s.difficulty,
    towerBest: s.tower.best,
    highestZone: s.highestZone,
    bestLevel: Math.max(s.records.bestLevel, s.level),
    prestiges: s.prestiges,
    eclipses: s.eclipses,
    dawnbreaks: s.dawnbreaks,
    kills: s.stats.kills,
    bossKills: s.stats.bossKills,
    playSec: Math.floor(s.stats.playSec),
    dailyBest: Math.floor(s.daily.best),
    bestCombo: Math.min(COMBO_MAX_LEVEL,
      Math.max(1, s.records.bestCombo, s.comboLevel)),
    challengeWins: s.stats.challengeWins ?? 0,
    expeditionsDone: s.stats.expeditionsDone ?? 0,
    echoes: s.echoes.length,
    firstPlayedAt: s.records.firstPlayedAt,
  };
}

/** Průběžně zapisuje nejlepší úroveň a combo level (volá herní smyčka). */
export function touchRecords(s: GameState): void {
  if (s.level > s.records.bestLevel) s.records.bestLevel = s.level;
  if (s.comboLevel > s.records.bestCombo) s.records.bestCombo = s.comboLevel;
}
