// Postupné odemykání prvků hry (0.5.0).
// Každý prvek má podmínku podle postupu (úroveň / zóna / prestige / zabití).
// Zamčené prvky zůstávají viditelné jako ikona se zámkem; klepnutí ukáže
// podmínku a aktuální postup. Práh jde přepsat v editoru (kategorie
// Odemykání, hodnota = práh). Odemčení se oznamuje popupem právě jednou;
// existujícím hráčům se odemčení zpětně odvodí ze savu bez popupů.

export type UnlockLang = "cs" | "en";
export type UnlockMetric =
  | "runLevel" | "level" | "highestZone" | "prestiges" | "kills" | "editor" | "album" | "eclipses";

export interface UnlockState {
  level: number;
  highestZone: number;
  prestiges: number;
  eclipses: number;
  stats: { kills: number; lootFound: number };
  album: string[];
}

export interface UnlockDef {
  id: string;
  icon: string;
  nameCs: string;
  nameEn: string;
  descCs: string;
  descEn: string;
  metric: UnlockMetric;
  threshold: number;
  /** panel, který popup odemčení nabídne otevřít */
  panel?: string;
}

export const UNLOCK_DEFS: UnlockDef[] = [
  {
    id: "ability0", icon: "fx:fx-knight-ab0",
    nameCs: "První schopnost", nameEn: "First ability",
    descCs: "První schopnost tvé třídy. Spouštěj ji ručně, když je připravená – vlastní efekt, vlastní cooldown.",
    descEn: "Your class's first ability. Cast it manually when ready – its own effect, its own cooldown.",
    metric: "runLevel", threshold: 1, panel: "hero",
  },
  {
    id: "ability1", icon: "fx:fx-knight-ab1",
    nameCs: "Druhá schopnost", nameEn: "Second ability",
    descCs: "Další schopnost třídy do rotace. V každém běhu se schopnosti odemykají znovu, po prestige rychleji.",
    descEn: "Another class ability for your rotation. Abilities re-unlock each run, faster after prestige.",
    metric: "runLevel", threshold: 3, panel: "hero",
  },
  {
    id: "ability2", icon: "fx:fx-knight-ab2",
    nameCs: "Třetí schopnost", nameEn: "Third ability",
    descCs: "Silnější schopnost s delším cooldownem. Šetři si ji na elity a bossy.",
    descEn: "A stronger ability with a longer cooldown. Save it for elites and bosses.",
    metric: "runLevel", threshold: 5, panel: "hero",
  },
  {
    id: "ability3", icon: "fx:fx-knight-ab3",
    nameCs: "Čtvrtá schopnost", nameEn: "Fourth ability",
    descCs: "Nejsilnější schopnost třídy. Dlouhý cooldown, drtivý zásah.",
    descEn: "Your class's strongest ability. Long cooldown, crushing hit.",
    metric: "runLevel", threshold: 8, panel: "hero",
  },
  {
    id: "ult", icon: "fx:fx-combo",
    nameCs: "Ultimátka a combo", nameEn: "Ultimate and combo",
    descCs: "Ultimátka tvé třídy na vlastním cooldownu. Klepání na nepřítele mezitím nabíjí combo bar a zvyšuje clicker poškození až na ×10.",
    descEn: "Your class ultimate on its own cooldown. Tapping the enemy meanwhile charges the combo bar and raises clicker damage up to ×10.",
    metric: "runLevel", threshold: 4,
  },
  {
    id: "clickTree", icon: "icon:clickTree",
    nameCs: "Strom vylepšení klikání", nameEn: "Click Upgrade Tree",
    descCs: "Aktivním klepáním získáváš jiskry ozvěn a utrácíš je ve stromu klikání: síla klepnutí, combo, kritické klepnutí, ozvěnový odraz, lov bossů, rytmus a synergie se schopnostmi. Strom přežije prestige a jiskry vznikají jen aktivním hraním.",
    descEn: "Active tapping earns echo sparks to spend in the Click Tree: tap power, combo, critical taps, echo splash, boss hunting, rhythm and ability synergy. The tree survives prestige and sparks come only from active play.",
    metric: "runLevel", threshold: 2, panel: "clickTree",
  },
  {
    id: "heroUpgrades", icon: "icon:sword",
    nameCs: "Vylepšení hrdiny", nameEn: "Hero upgrades",
    descCs: "Za zlato vylepšuj poškození, životy a sílu kliku. Bez vylepšování bossové nepadnou.",
    descEn: "Spend gold on damage, health and click power. Bosses will not fall without upgrades.",
    metric: "runLevel", threshold: 2, panel: "hero",
  },
  {
    id: "talents", icon: "node:power",
    nameCs: "Talenty", nameEn: "Talents",
    descCs: "Každých 5 úrovní získáš bod talentu. Talenty se resetují při prestige.",
    descEn: "Every 5 levels you gain a talent point. Talents reset at prestige.",
    metric: "level", threshold: 5, panel: "hero",
  },
  {
    id: "bag", icon: "icon:bag",
    nameCs: "Batoh a inventář", nameEn: "Bag and inventory",
    descCs: "Loot z nepřátel nasazuj na postavu (drag & drop), slabší rozebírej na prach.",
    descEn: "Equip loot from enemies onto your character (drag & drop), salvage weak pieces for dust.",
    metric: "kills", threshold: 1, panel: "bag",
  },
  {
    id: "shop", icon: "icon:gold",
    nameCs: "Obchod", nameEn: "Shop",
    descCs: "Zlato za truhlu lootu, prach, krystaly a střepy ozvěn. Ceny rostou s nejvyšší zónou.",
    descEn: "Gold for a loot chest, dust, crystals and echo shards. Prices grow with your highest zone.",
    metric: "highestZone", threshold: 2, panel: "shop",
  },
  {
    id: "daily", icon: "icon:daily",
    nameCs: "Denní výzva", nameEn: "Daily challenge",
    descCs: "30 sekund proti strážci dne. Jeden bodovaný pokus denně, odměna podle zabití.",
    descEn: "30 seconds against today's guardian. One scored attempt per day, reward by kills.",
    metric: "highestZone", threshold: 2, panel: "daily",
  },
  {
    id: "editor", icon: "icon:editor",
    nameCs: "Editor", nameEn: "Editor",
    descCs: "Uprav si každý prvek hry: třídy, zóny, nepřátele, loot, efekty, odemykání i balanc. Export a import JSON.",
    descEn: "Tweak every game element: classes, zones, enemies, loot, effects, unlocks and balance. JSON export and import.",
    metric: "editor", threshold: 25, panel: "editor",
  },
  {
    id: "tower", icon: "icon:tower",
    nameCs: "Síně ozvěn – Věž ozvěn", nameEn: "Halls of Echoes – Echo Tower",
    descCs: "Nekonečná věž: každé patro boss s mutací, checkpoint každých 5 pater, týdenní affixy, ozvěnové předměty a tituly.",
    descEn: "The endless tower: every floor a boss with a mutation, checkpoint every 5 floors, weekly affixes, echo items and titles.",
    metric: "highestZone", threshold: 3, panel: "tower",
  },
  {
    id: "album", icon: "icon:album",
    nameCs: "Album legend", nameEn: "Legend album",
    descCs: "Sbírka legendárních a ozvěnových předmětů, které jsi našel.",
    descEn: "The collection of legendary and echo items you have found.",
    metric: "album", threshold: 3, panel: "album",
  },
  {
    id: "prestige", icon: "icon:prestige",
    nameCs: "Prestige", nameEn: "Prestige",
    descCs: "Reset úrovní a zlata. Získáš střepy času a novou ozvěnu z tohoto běhu, která bude bojovat po tvém boku.",
    descEn: "Reset levels and gold. Gain time shards and a new echo of this run to fight beside you.",
    metric: "highestZone", threshold: 5, panel: "prestige",
  },
  {
    id: "echoes", icon: "icon:echoes",
    nameCs: "Ozvěny", nameEn: "Echoes",
    descCs: "Družina až 4 ozvěn z tvých minulých prestige běhů. Každá útočí na vlastním timeru.",
    descEn: "A party of up to 4 echoes from your past prestige runs. Each attacks on its own timer.",
    metric: "prestiges", threshold: 1, panel: "echoes",
  },
  {
    id: "constellation", icon: "icon:constellation",
    nameCs: "Souhvězdí", nameEn: "Constellation",
    descCs: "60 uzlů ve 4 větvích za střepy času z prestige. Trvalé bonusy napříč běhy.",
    descEn: "60 nodes in 4 branches for time shards from prestige. Permanent bonuses across runs.",
    metric: "prestiges", threshold: 1, panel: "constellation",
  },
  {
    id: "challenges", icon: "icon:challenge",
    nameCs: "Výzvy ozvěn", nameEn: "Echo challenges",
    descCs: "Bojují jen tvoje ozvěny, hrdina přihlíží. Odměnou střepy ozvěn a tituly. Najdeš je v Síních ozvěn.",
    descEn: "Only your echoes fight while the hero watches. Rewards: echo shards and titles. Find them in the Halls of Echoes.",
    metric: "prestiges", threshold: 1, panel: "tower",
  },
  {
    id: "events", icon: "icon:calendar",
    nameCs: "Kalendář událostí", nameEn: "Event calendar",
    descCs: "Týdenní rotace událostí (trh, lov elit, dvojnásobný prach, turnaj ozvěn) a sezónní bonus. Splň týdenní cíl a vyzvedni odměnu včetně vejce mazlíčka.",
    descEn: "A weekly rotation of events (market, elite hunt, double dust, echo tournament) plus a seasonal bonus. Complete the weekly goal and claim a reward including a pet egg.",
    metric: "highestZone", threshold: 2, panel: "events",
  },
  {
    id: "factions", icon: "icon:faction",
    nameCs: "Frakce zón", nameEn: "Zone factions",
    descCs: "Každá zóna má frakci. Zabíjením v zóně získáváš reputaci, hodnosti dávají bonus v zóně a odemykají frakční obchod.",
    descEn: "Every zone has a faction. Kills in a zone earn reputation; ranks grant a bonus in that zone and unlock the faction shop.",
    metric: "highestZone", threshold: 2, panel: "factions",
  },
  {
    id: "pets", icon: "icon:pet",
    nameCs: "Mazlíčci z vajec", nameEn: "Pets from eggs",
    descCs: "Bossové a elity upouštějí vejce, další koupíš u frakcí a získáš z událostí. Mazlíček bojuje po tvém boku na vlastním timeru a dává pasivní bonus.",
    descEn: "Bosses and elites drop eggs; more come from factions and events. Your pet fights beside you on its own timer and grants a passive bonus.",
    metric: "highestZone", threshold: 3, panel: "pets",
  },
  {
    id: "expeditions", icon: "icon:expedition",
    nameCs: "Expedice ozvěn", nameEn: "Echo expeditions",
    descCs: "Pošli 1–4 ozvěny na časovanou výpravu mimo hlavní boj. Odměna podle síly a složení družiny (role tank/DPS/léčitel/podpora). Čas výpravy ubíhá jen aktivním hraním, mimo hru stojí.",
    descEn: "Send 1–4 echoes on a timed venture outside the main fight. Rewards by party power and composition (tank/DPS/healer/support roles). Venture time passes only while you play and pauses away from the game.",
    metric: "prestiges", threshold: 1, panel: "expeditions",
  },
  {
    id: "sets", icon: "icon:set",
    nameCs: "Sety výbavy", nameEn: "Item sets",
    descCs: "6 setů po 4 kusech. Kusy padají z elit, bossů, věže a expedic; bonus za 2 a za 4 nasazené kusy. Sbírku najdeš v albu.",
    descEn: "6 sets of 4 pieces. Pieces drop from elites, bosses, the tower and expeditions; bonuses at 2 and 4 equipped pieces. Find the collection in the album.",
    metric: "highestZone", threshold: 4, panel: "album",
  },
  {
    id: "legendary", icon: "icon:legendary",
    nameCs: "Legendární zbraně", nameEn: "Legendary weapons",
    descCs: "6 pojmenovaných zbraní, každá s vlastní misí a unikátním efektem. Mise a vyzvednutí najdeš v albu.",
    descEn: "6 named weapons, each with its own mission and unique effect. Missions and claiming live in the album.",
    metric: "highestZone", threshold: 6, panel: "album",
  },
  {
    id: "eclipse", icon: "icon:eclipse",
    nameCs: "Zatmění", nameEn: "Eclipse",
    descCs: "Druhá prestige vrstva: reset souhvězdí a střepů za sluneční jádra (+12 % všeho za jádro) a 3 nové třídy.",
    descEn: "The second prestige layer: reset constellation and shards for solar cores (+12% everything per core) and 3 new classes.",
    metric: "prestiges", threshold: 10, panel: "eclipse",
  },
  {
    id: "daybreak", icon: "icon:dawn",
    nameCs: "Rozbřesk", nameEn: "Daybreak",
    descCs: "Třetí prestige vrstva nad Zatměním: reset slunečních jader, souhvězdí a střepů za úsvitné krystaly. Krystaly utrať ve stromu úsvitu a odemkni 2 nové třídy.",
    descEn: "The third prestige layer above Eclipse: reset solar cores, constellation and shards for dawn crystals. Spend crystals in the Dawn Tree and unlock 2 new classes.",
    metric: "eclipses", threshold: 1, panel: "daybreak",
  },
];

export const UNLOCK_BY_ID = new Map(UNLOCK_DEFS.map((d) => [d.id, d]));

/** Práh z editorových katalogů (kategorie unlocks), jinak výchozí. */
export function unlockThreshold(
  def: UnlockDef,
  cats?: Record<string, { id: string; value: number }[]> | null,
): number {
  const item = cats?.unlocks?.find((i) => i.id === def.id);
  return item && item.value > 0 ? item.value : def.threshold;
}

export function unlockMetricValue(s: UnlockState, metric: UnlockMetric): number {
  switch (metric) {
    case "runLevel":
      // Schopnosti a vylepšení se v novém běhu odemykají znovu,
      // po každém prestige o úroveň dřív (max +5).
      return s.level + Math.min(5, s.prestiges);
    case "level":
      return s.level;
    case "highestZone":
      return s.highestZone;
    case "prestiges":
      return s.prestiges;
    case "kills":
      return Math.max(s.stats.kills, s.stats.lootFound);
    case "editor":
      return Math.max(s.stats.kills, (s.highestZone - 1) * 25);
    case "album":
      return s.album.length > 0 ? 3 : s.highestZone;
    case "eclipses":
      return s.eclipses;
  }
}

export function isUnlocked(
  s: UnlockState,
  id: string,
  cats?: Record<string, { id: string; value: number }[]> | null,
): boolean {
  const def = UNLOCK_BY_ID.get(id);
  if (!def) return true;
  return unlockMetricValue(s, def.metric) >= unlockThreshold(def, cats);
}

export function unlockedIds(
  s: UnlockState,
  cats?: Record<string, { id: string; value: number }[]> | null,
): string[] {
  return UNLOCK_DEFS.filter((d) => isUnlocked(s, d.id, cats)).map((d) => d.id);
}

/** Podmínka odemčení lidsky, včetně aktuálního postupu. */
export function unlockConditionText(
  s: UnlockState,
  def: UnlockDef,
  lang: UnlockLang,
  cats?: Record<string, { id: string; value: number }[]> | null,
): string {
  const need = unlockThreshold(def, cats);
  const have = Math.min(need, unlockMetricValue(s, def.metric));
  const cs = lang === "cs";
  switch (def.metric) {
    case "runLevel":
      return cs
        ? `Odemkne se na úrovni ${need} tohoto běhu (po prestige dřív). Postup: ${have}/${need}`
        : `Unlocks at level ${need} of this run (earlier after prestige). Progress: ${have}/${need}`;
    case "level":
      return cs
        ? `Odemkne se na úrovni ${need}. Postup: ${have}/${need}`
        : `Unlocks at level ${need}. Progress: ${have}/${need}`;
    case "highestZone":
      return cs
        ? `Odemkne se dosažením zóny ${need} (poraz bosse předchozí zóny). Postup: zóna ${have}/${need}`
        : `Unlocks by reaching zone ${need} (defeat the previous zone's boss). Progress: zone ${have}/${need}`;
    case "prestiges":
      return cs
        ? need === 1
          ? `Odemkne se prvním prestige (od zóny 5). Postup: ${have}/${need}`
          : `Odemkne se po ${need} prestige. Postup: ${have}/${need}`
        : need === 1
          ? `Unlocks at your first prestige (from zone 5). Progress: ${have}/${need}`
          : `Unlocks after ${need} prestiges. Progress: ${have}/${need}`;
    case "kills":
      return cs
        ? `Odemkne se poražením prvního nepřítele. Postup: ${have}/${need}`
        : `Unlocks by defeating your first enemy. Progress: ${have}/${need}`;
    case "editor":
      return cs
        ? `Odemkne se po 25 zabitích nebo dosažením zóny 2. Postup: ${have}/${need}`
        : `Unlocks after 25 kills or by reaching zone 2. Progress: ${have}/${need}`;
    case "album":
      return cs
        ? `Odemkne se dosažením zóny 3 nebo nalezením legendárního předmětu. Postup: ${have}/${need}`
        : `Unlocks by reaching zone 3 or finding a legendary item. Progress: ${have}/${need}`;
    case "eclipses":
      return cs
        ? `Odemkne se prvním Zatměním (po 10 prestige). Postup: ${have}/${need}`
        : `Unlocks at your first Eclipse (after 10 prestiges). Progress: ${have}/${need}`;
  }
}
