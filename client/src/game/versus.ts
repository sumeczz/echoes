// „Proti komu je to vhodné“ (2.3.0): grafické štítky odvozené
// poctivě z efektu schopnosti / affixů předmětu podle enginu.
// Žádné ručně psané hodnocení u každého prvku – stejná pravidla
// pro tooltip, detail, dílnu, wiki náhled i dokument schopností.
import type { AbilityParams } from "./ability-defs";
import type { Lang, Slot } from "./data";

export type VersusId =
  | "boss" | "elite" | "farm" | "fast" | "tank" | "lowhp"
  | "survival" | "party" | "rotation" | "crit" | "tap" | "economy";

export interface VersusChip {
  id: VersusId;
  /** síla doporučení 1–3 (tečky v UI) */
  strength: 1 | 2 | 3;
}

export const VERSUS_DEFS: Record<VersusId, {
  cs: string; en: string; icon: string; color: string;
  whyCs: string; whyEn: string;
}> = {
  boss: {
    cs: "Bossové", en: "Bosses", icon: "boss:0", color: "#F2B84B",
    whyCs: "Dlouhý boj: efekt stihne pracovat naplno.",
    whyEn: "Long fight: the effect gets to work in full.",
  },
  elite: {
    cs: "Elity", en: "Elites", icon: "enemy:golem", color: "#EF7B91",
    whyCs: "Silný jednotlivý cíl s velkými životy.",
    whyEn: "A strong single target with a large health pool.",
  },
  farm: {
    cs: "Farmení", en: "Farming", icon: "enemy:slime", color: "#62D6A4",
    whyCs: "Časté použití urychlí cyklus slabých nepřátel.",
    whyEn: "Frequent use speeds up the weak-enemy cycle.",
  },
  fast: {
    cs: "Rychlí", en: "Fast attackers", icon: "icon:boot", color: "#75B9F2",
    whyCs: "Brzdí rychlé útoky nepřítele.",
    whyEn: "Slows down fast enemy attacks.",
  },
  tank: {
    cs: "Pancéřovaní", en: "Armored", icon: "icon:defense", color: "#B8C5D1",
    whyCs: "Trvalé poškození obchází velký bazén životů.",
    whyEn: "Sustained damage works through a huge health pool.",
  },
  lowhp: {
    cs: "Doražení", en: "Finishing", icon: "icon:heart", color: "#F06B78",
    whyCs: "Bonus proti cíli s nízkými životy.",
    whyEn: "Bonus against low-health targets.",
  },
  survival: {
    cs: "Přežití", en: "Survival", icon: "icon:shield", color: "#62D6A4",
    whyCs: "Drží hrdinu naživu v těžkém boji.",
    whyEn: "Keeps the hero alive in a hard fight.",
  },
  party: {
    cs: "Družina", en: "Party", icon: "icon:echoes", color: "#A98AF4",
    whyCs: "Zesiluje ozvěny a celou družinu.",
    whyEn: "Amplifies echoes and the whole party.",
  },
  rotation: {
    cs: "Rotace", en: "Rotation", icon: "icon:cooldown", color: "#43DCC2",
    whyCs: "Vrací schopnosti do hry dřív.",
    whyEn: "Brings abilities back into play sooner.",
  },
  crit: {
    cs: "Krit build", en: "Crit build", icon: "icon:crit", color: "#F2B84B",
    whyCs: "Těží z kritické šance a kritického poškození.",
    whyEn: "Feeds on crit chance and crit damage.",
  },
  tap: {
    cs: "Klepání", en: "Tapping", icon: "icon:hand", color: "#43DCC2",
    whyCs: "Zesiluje klepání a combo.",
    whyEn: "Amplifies tapping and combo.",
  },
  economy: {
    cs: "Ekonomika", en: "Economy", icon: "icon:gold", color: "#F6D488",
    whyCs: "Zlato, zkušenosti a lepší loot při farmení.",
    whyEn: "Gold, XP and better loot while farming.",
  },
};

export function versusLabel(id: VersusId, lang: Lang): string {
  return lang === "cs" ? VERSUS_DEFS[id].cs : VERSUS_DEFS[id].en;
}

function collect(pairs: [VersusId, 1 | 2 | 3][]): VersusChip[] {
  const best = new Map<VersusId, 1 | 2 | 3>();
  for (const [id, strength] of pairs) {
    if ((best.get(id) ?? 0) < strength) best.set(id, strength);
  }
  return [...best.entries()]
    .map(([id, strength]) => ({ id, strength }))
    .sort((a, b) => b.strength - a.strength)
    .slice(0, 4);
}

/** Proti komu je schopnost vhodná – z efektu, násobiče a cooldownu. */
export function abilityVersus(
  params: AbilityParams, mult: number, cooldown: number,
): VersusChip[] {
  const pairs: [VersusId, 1 | 2 | 3][] = [];
  switch (params.effect) {
    case "dot":
      pairs.push(["boss", 3], ["elite", 2], ["tank", 2]);
      break;
    case "execute":
      pairs.push(["lowhp", 3], ["boss", 2]);
      break;
    case "stun":
      pairs.push(["fast", 3], ["elite", 2], ["boss", 1]);
      break;
    case "slow":
      pairs.push(["fast", 3], ["survival", 2]);
      break;
    case "weaken":
      pairs.push(["survival", 3], ["boss", 2], ["elite", 2]);
      break;
    case "vuln":
      pairs.push(["boss", 3], ["party", 3]);
      break;
    case "shield":
    case "heal":
      pairs.push(["survival", 3], ["boss", 2]);
      break;
    case "buffDmg":
      pairs.push(["boss", 2], ["party", 2]);
      break;
    case "buffClick":
    case "comboCharge":
      pairs.push(["tap", 3], ["farm", 2]);
      break;
    case "echoBuff":
      pairs.push(["party", 3], ["boss", 2]);
      break;
    case "lifesteal":
      pairs.push(["survival", 3], ["elite", 2]);
      break;
    case "cdRefund":
      pairs.push(["rotation", 3], ["farm", 2]);
      break;
    case "sacrifice":
      pairs.push(["boss", 2], ["party", 1]);
      break;
    default:
      break;
  }
  if (params.critBonus >= 0.15) pairs.push(["crit", 3], ["boss", 2]);
  else if (params.critBonus > 0) pairs.push(["crit", 2]);
  if (params.hits >= 3) pairs.push(["crit", 2], ["farm", 2]);
  if (mult >= 3) pairs.push(["boss", 3], ["elite", 2]);
  else if (mult >= 2) pairs.push(["boss", 2]);
  if (cooldown > 0 && cooldown <= 20
    && params.effect !== "heal" && params.effect !== "shield") {
    pairs.push(["farm", 2]);
  }
  if (pairs.length === 0) pairs.push(["farm", 1], ["elite", 1]);
  return collect(pairs);
}

const AFFIX_VERSUS: Record<string, [VersusId, 1 | 2 | 3][]> = {
  dmg: [["boss", 2], ["elite", 1]],
  str: [["boss", 2]],
  int: [["boss", 2], ["rotation", 1]],
  crit: [["crit", 3], ["boss", 1]],
  critDmg: [["crit", 3], ["boss", 2]],
  dex: [["crit", 2], ["fast", 1]],
  spd: [["farm", 2], ["fast", 1]],
  click: [["tap", 3], ["farm", 1]],
  hp: [["survival", 2]],
  vit: [["survival", 2]],
  def: [["survival", 3], ["tank", 1]],
  res: [["survival", 2], ["elite", 2], ["boss", 1]],
  shield: [["survival", 2], ["boss", 1]],
  regen: [["survival", 2]],
  lifesteal: [["survival", 3], ["boss", 1]],
  cdr: [["rotation", 3]],
  gold: [["economy", 3], ["farm", 1]],
  xp: [["economy", 2], ["farm", 1]],
  luck: [["economy", 2], ["farm", 1]],
  loot: [["economy", 3], ["farm", 1]],
};

/** Proti komu je předmět vhodný – ze slotu a affixů. */
export function itemVersus(slot: Slot, affixIds: string[]): VersusChip[] {
  const pairs: [VersusId, 1 | 2 | 3][] = [];
  if (slot === "weapon") pairs.push(["boss", 2], ["farm", 1]);
  else if (slot === "gem") pairs.push(["rotation", 1], ["boss", 1]);
  else if (slot === "armor" || slot === "offhand" || slot === "helm") {
    pairs.push(["survival", 2]);
  } else if (slot === "boots" || slot === "gloves") {
    pairs.push(["farm", 1], ["fast", 1]);
  } else {
    pairs.push(["economy", 1]);
  }
  for (const id of affixIds) {
    for (const pair of AFFIX_VERSUS[id] ?? []) pairs.push(pair);
  }
  return collect(pairs);
}
