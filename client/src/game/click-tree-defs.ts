// Strom vylepšení klikání (1.2.0): samostatný dlouhodobý strom jen
// pro aktivní klepání. Měna jsou jiskry ozvěn získávané výhradně
// aktivním hraním (klepnutí a povýšení comba) – žádný offline progres.
// Strom i jiskry přežijí prestige, Zatmění i Rozbřesk; respec vrací
// jiskry za poplatek 10 %. Uzly, ceny i efekty jdou přepsat v editoru
// (kategorie Strom klikání: hodnota = efekt za úroveň, hodnota 2 =
// základní cena v jiskrách); chybějící/smaza­ná položka má fallback
// z těchto definic, aby utracené jiskry nikdy nezůstaly mrtvé.

export type ClickBranchId =
  | "power" | "combo" | "crit" | "splash" | "boss" | "rhythm" | "synergy";

export interface ClickBranchDef {
  id: ClickBranchId;
  nameCs: string;
  nameEn: string;
  icon: string;
  descCs: string;
  descEn: string;
}

export const CLICK_BRANCHES: ClickBranchDef[] = [
  { id: "power", nameCs: "Síla klepnutí", nameEn: "Tap Power", icon: "icon:hand",
    descCs: "Základní poškození každého klepnutí.", descEn: "Base damage of every tap." },
  { id: "combo", nameCs: "Combo", nameEn: "Combo", icon: "fx:fx-combo",
    descCs: "Rychlejší plnění comba a silnější vysoké combo.", descEn: "Faster combo filling and a stronger high combo." },
  { id: "crit", nameCs: "Kritické klepnutí", nameEn: "Critical Taps", icon: "icon:crit",
    descCs: "Šance a síla kritických klepnutí.", descEn: "Chance and power of critical taps." },
  { id: "splash", nameCs: "Ozvěnový odraz", nameEn: "Echo Splash", icon: "icon:burst",
    descCs: "Klepnutí se odrazí jako druhý zásah a přebytek přejde na dalšího nepřítele.", descEn: "Taps echo as a second hit and overkill carries to the next enemy." },
  { id: "boss", nameCs: "Lovec bossů", nameEn: "Boss Hunter", icon: "boss:0",
    descCs: "Bonus klepnutí proti elitám a bossům.", descEn: "Tap bonuses against elites and bosses." },
  { id: "rhythm", nameCs: "Rytmus", nameEn: "Rhythm", icon: "icon:target",
    descCs: "Souvislé klepání bez pauzy buduje rytmus a sílu.", descEn: "Steady tapping without pauses builds rhythm and power." },
  { id: "synergy", nameCs: "Synergie", nameEn: "Synergy", icon: "icon:echoes",
    descCs: "Klepání posiluje schopnosti a ultimátku, schopnosti combo.", descEn: "Tapping empowers abilities and the ultimate; abilities feed combo." },
];

export type ClickStat =
  | "clickDmg" | "comboCharge" | "comboCarry" | "comboLevelDmg" | "comboMultBonus"
  | "tapCrit" | "tapCritDmg" | "critCombo" | "critEvery"
  | "echoHit" | "overkill" | "echoHitCrit"
  | "bossDmg" | "eliteDmg" | "bossCharge" | "executeTap"
  | "rhythmPerStack" | "rhythmWindow" | "rhythmCharge" | "rhythmCrit"
  | "cdRefundTap" | "abilityCombo" | "ultCd" | "ultRefundCombo";

export interface ClickNodeDef {
  id: string;
  branch: ClickBranchId;
  stat: ClickStat;
  /** efekt za 1 úroveň (editor: hodnota) */
  value: number;
  /** základní cena 1. úrovně v jiskrách (editor: hodnota 2) */
  baseCost: number;
  maxLevel: number;
  nameCs: string;
  nameEn: string;
  icon: string;
}

const node = (
  id: string, branch: ClickBranchId, stat: ClickStat, value: number,
  baseCost: number, maxLevel: number, nameCs: string, nameEn: string,
  icon: string,
): ClickNodeDef => ({ id, branch, stat, value, baseCost, maxLevel, nameCs, nameEn, icon });

/** 7 větví × 4 uzly. Další uzel větve se odemkne po 1. úrovni
 * předchozího. První uzly stojí pár jisker (dosažitelné během první
 * minuty klepání), celý strom je dlouhodobý cíl přes prestige vrstvy. */
export const CLICK_NODE_DEFS: ClickNodeDef[] = [
  // Síla klepnutí
  node("click-power-1", "power", "clickDmg", 0.02, 3, 5, "Silný prst", "Strong Finger", "icon:hand"),
  node("click-power-2", "power", "clickDmg", 0.03, 12, 5, "Těžké klepnutí", "Heavy Tap", "icon:hand"),
  node("click-power-3", "power", "clickDmg", 0.04, 40, 3, "Ozvěnový úder", "Echo Strike", "icon:burst"),
  node("click-power-4", "power", "clickDmg", 0.1, 150, 1, "Kladivo ozvěn", "Hammer of Echoes", "icon:burst"),
  // Combo
  node("click-combo-1", "combo", "comboCharge", 0.06, 3, 5, "Rychlé nabíjení", "Fast Charging", "fx:fx-combo"),
  node("click-combo-2", "combo", "comboCarry", 0.15, 14, 3, "Druhý dech", "Second Wind", "fx:fx-combo"),
  node("click-combo-3", "combo", "comboLevelDmg", 0.005, 45, 3, "Vysoké combo", "High Combo", "fx:fx-combo"),
  node("click-combo-4", "combo", "comboMultBonus", 0.1, 160, 1, "Nekonečné combo", "Endless Combo", "fx:fx-combo"),
  // Kritické klepnutí
  node("click-crit-1", "crit", "tapCrit", 0.01, 4, 5, "Ostrý nehet", "Sharp Nail", "icon:crit"),
  node("click-crit-2", "crit", "tapCritDmg", 0.08, 14, 5, "Drtič", "Crusher", "icon:crit"),
  node("click-crit-3", "crit", "critCombo", 2, 45, 3, "Kritická vlna", "Critical Wave", "icon:crit"),
  node("click-crit-4", "crit", "critEvery", 25, 160, 1, "Jistá rána", "Sure Strike", "icon:crit"),
  // Ozvěnový odraz (splash)
  node("click-splash-1", "splash", "echoHit", 0.03, 5, 5, "Odraz", "Echo Hit", "icon:burst"),
  node("click-splash-2", "splash", "overkill", 0.2, 16, 3, "Přenos síly", "Power Carry", "icon:burst"),
  node("click-splash-3", "splash", "echoHitCrit", 1, 50, 1, "Kritický odraz", "Critical Echo", "icon:burst"),
  node("click-splash-4", "splash", "echoHit", 0.15, 170, 1, "Dvojitá ozvěna", "Double Echo", "icon:echoes"),
  // Lovec bossů
  node("click-boss-1", "boss", "eliteDmg", 0.06, 4, 5, "Lov elit", "Elite Hunter", "boss:0"),
  node("click-boss-2", "boss", "bossDmg", 0.08, 15, 3, "Zabiják bossů", "Boss Slayer", "boss:0"),
  node("click-boss-3", "boss", "bossCharge", 0.2, 48, 3, "Tlak na bosse", "Boss Pressure", "boss:0"),
  node("click-boss-4", "boss", "executeTap", 0.5, 170, 1, "Poslední klepnutí", "Final Tap", "boss:0"),
  // Rytmus
  node("click-rhythm-1", "rhythm", "rhythmPerStack", 0.0016, 4, 5, "Drž rytmus", "Keep the Beat", "icon:target"),
  node("click-rhythm-2", "rhythm", "rhythmWindow", 0.3, 14, 3, "Dlouhý dech", "Long Breath", "icon:target"),
  node("click-rhythm-3", "rhythm", "rhythmCharge", 0.3, 48, 3, "Horečka", "Fever", "icon:target"),
  node("click-rhythm-4", "rhythm", "rhythmCrit", 0.05, 170, 1, "Trans", "Trance", "icon:target"),
  // Synergie
  node("click-synergy-1", "synergy", "cdRefundTap", 0.03, 5, 5, "Pobídka", "Nudge", "icon:echoes"),
  node("click-synergy-2", "synergy", "abilityCombo", 2, 16, 3, "Odezva schopností", "Ability Echo", "icon:echoes"),
  node("click-synergy-3", "synergy", "ultCd", 0.015, 50, 5, "Rychlá ultimátka", "Swift Ultimate", "fx:fx-combo"),
  node("click-synergy-4", "synergy", "ultRefundCombo", 5, 180, 1, "Vrchol comba", "Combo Peak", "fx:fx-combo"),
];

export const CLICK_NODE_BY_ID = new Map(CLICK_NODE_DEFS.map((d) => [d.id, d]));

/** Jiskry ozvěn: 1 za každých N klepnutí (editor: Balance). */
export const SPARK_EVERY_TAPS = 20;
/** Jiskry za povýšení comba: násobek nového combo levelu (editor: Balance). */
export const SPARK_PER_COMBO_LEVEL = 5;
/** Maximální počet stacků rytmu. */
export const RHYTHM_MAX_STACKS = 25;
/** Základní okno rytmu v sekundách mezi klepnutími. */
export const RHYTHM_BASE_WINDOW = 1.5;

export interface ClickCatalogLike {
  id: string;
  nameCs: string;
  nameEn: string;
  descCs: string;
  descEn: string;
  value: number;
  value2: number;
  seed: number;
  kind: string;
}

export interface ClickNode extends ClickNodeDef {
  /** pořadí ve větvi (0 = kořen) */
  tier: number;
  /** id předchozího uzlu větve (podmínka odemčení) */
  requires: string | null;
  seed: number;
  fromCatalog: boolean;
}

const BRANCH_IDS = new Set<string>(CLICK_BRANCHES.map((b) => b.id));

/** Uzly stromu z katalogu editoru + výchozí definice. Duplikáty
 * z editoru (kind click:<větev>:<stat>) se přidají na konec větve. */
export function clickTreeNodes(items?: ClickCatalogLike[]): ClickNode[] {
  const byId = new Map((items ?? []).map((i) => [i.id, i]));
  const nodes: ClickNode[] = [];
  const tierOf = new Map<ClickBranchId, number>();
  const lastOf = new Map<ClickBranchId, string>();
  const push = (def: ClickNodeDef, seed: number, fromCatalog: boolean) => {
    const tier = tierOf.get(def.branch) ?? 0;
    nodes.push({
      ...def, tier, requires: lastOf.get(def.branch) ?? null, seed, fromCatalog,
    });
    tierOf.set(def.branch, tier + 1);
    lastOf.set(def.branch, def.id);
  };
  for (const def of CLICK_NODE_DEFS) {
    const item = byId.get(def.id);
    push(item ? {
      ...def,
      nameCs: item.nameCs || def.nameCs,
      nameEn: item.nameEn || def.nameEn,
      value: item.value !== 0 ? item.value : def.value,
      baseCost: item.value2 > 0 ? item.value2 : def.baseCost,
    } : def, item?.seed ?? 0, !!item);
  }
  for (const item of items ?? []) {
    if (CLICK_NODE_BY_ID.has(item.id)) continue;
    const m = /^click:([a-z]+):([a-zA-Z]+)$/.exec(item.kind);
    if (!m || !BRANCH_IDS.has(m[1] ?? "")) continue;
    push({
      id: item.id,
      branch: m[1] as ClickBranchId,
      stat: m[2] as ClickStat,
      value: item.value,
      baseCost: item.value2 > 0 ? item.value2 : 10,
      maxLevel: 5,
      nameCs: item.nameCs, nameEn: item.nameEn,
      icon: CLICK_BRANCHES.find((b) => b.id === m[1])?.icon ?? "icon:hand",
    }, item.seed, true);
  }
  return nodes;
}

/** Cena další úrovně uzlu v jiskrách (roste ×1,65 za úroveň). */
export function clickNodeCost(nodeDef: { baseCost: number }, level: number): number {
  return Math.max(1, Math.ceil(nodeDef.baseCost * Math.pow(1.65, Math.max(0, level))));
}

/** Celkem jisker vložených do uzlu na dané úrovni. */
export function clickNodeSpent(nodeDef: { baseCost: number }, level: number): number {
  let total = 0;
  for (let i = 0; i < level; i++) total += clickNodeCost(nodeDef, i);
  return total;
}

export interface ClickTreeStateLike {
  clickTree: {
    sparks: number;
    totalSparks: number;
    tapCounter: number;
    nodes: Record<string, number>;
    respecs: number;
  };
}

export function defaultClickTree(): ClickTreeStateLike["clickTree"] {
  return { sparks: 0, totalSparks: 0, tapCounter: 0, nodes: {}, respecs: 0 };
}

export function clickNodeLevel(
  s: ClickTreeStateLike, nodeId: string,
): number {
  return Math.max(0, Math.floor(s.clickTree?.nodes?.[nodeId] ?? 0));
}

/** Je uzel odemčený (předchozí uzel větve má aspoň 1 úroveň)? */
export function clickNodeUnlocked(
  s: ClickTreeStateLike, nodeDef: ClickNode,
): boolean {
  return !nodeDef.requires || clickNodeLevel(s, nodeDef.requires) >= 1;
}

/** Koupí 1 úroveň uzlu. Vrací cenu, nebo 0 při neúspěchu
 * (zamčeno / max / málo jisker) – stav se pak nemění. */
export function buyClickNode(
  s: ClickTreeStateLike, nodeDef: ClickNode,
): number {
  const level = clickNodeLevel(s, nodeDef.id);
  if (level >= nodeDef.maxLevel) return 0;
  if (!clickNodeUnlocked(s, nodeDef)) return 0;
  const cost = clickNodeCost(nodeDef, level);
  if (s.clickTree.sparks < cost) return 0;
  s.clickTree.sparks -= cost;
  s.clickTree.nodes[nodeDef.id] = level + 1;
  return cost;
}

/** Respec: vrátí všechny jiskry z uzlů minus poplatek 10 %.
 * Vrací {refund, fee}, nebo null když není co resetovat / na
 * poplatek nejsou jiskry (poplatek se strhává z vrácených jisker,
 * takže vždy projde, když je co vracet). */
export function respecClickTree(
  s: ClickTreeStateLike, nodes: ClickNode[],
): { refund: number; fee: number } | null {
  let spent = 0;
  for (const n of nodes) spent += clickNodeSpent(n, clickNodeLevel(s, n.id));
  // uzly smazané z editoru: jiskry se vrací podle výchozí definice
  for (const [id, level] of Object.entries(s.clickTree.nodes)) {
    if (level > 0 && !nodes.some((n) => n.id === id)) {
      const def = CLICK_NODE_BY_ID.get(id);
      if (def) spent += clickNodeSpent(def, level);
    }
  }
  if (spent <= 0) return null;
  const fee = Math.max(1, Math.ceil(spent * 0.1));
  const refund = spent - fee;
  s.clickTree.sparks += refund;
  s.clickTree.nodes = {};
  s.clickTree.respecs += 1;
  return { refund, fee };
}

/** Přizná jiskry za aktivní klepání (počítadlo klepnutí v savu). */
export function grantTapSparks(
  s: ClickTreeStateLike, everyTaps: number,
): number {
  const every = Math.max(1, Math.floor(everyTaps) || SPARK_EVERY_TAPS);
  s.clickTree.tapCounter += 1;
  if (s.clickTree.tapCounter < every) return 0;
  const gained = Math.floor(s.clickTree.tapCounter / every);
  s.clickTree.tapCounter -= gained * every;
  s.clickTree.sparks += gained;
  s.clickTree.totalSparks += gained;
  return gained;
}

/** Přizná jiskry za povýšení comba na nový level. */
export function grantComboSparks(
  s: ClickTreeStateLike, newLevel: number, perLevel: number,
): number {
  const gained = Math.max(0, Math.round(newLevel * perLevel));
  if (gained > 0) {
    s.clickTree.sparks += gained;
    s.clickTree.totalSparks += gained;
  }
  return gained;
}

export interface ClickBonuses {
  clickDmg: number;
  comboCharge: number;
  comboCarry: number;
  comboLevelDmg: number;
  comboMultBonus: number;
  tapCrit: number;
  tapCritDmg: number;
  critCombo: number;
  /** každé N-té klepnutí je jistý krit (0 = vypnuto) */
  critEvery: number;
  echoHit: number;
  overkill: number;
  echoHitCrit: boolean;
  bossDmg: number;
  eliteDmg: number;
  bossCharge: number;
  executeTap: number;
  rhythmPerStack: number;
  rhythmWindow: number;
  rhythmCharge: number;
  rhythmCrit: number;
  cdRefundTap: number;
  abilityCombo: number;
  ultCd: number;
  ultRefundCombo: number;
  /** součet úrovní všech uzlů */
  totalLevels: number;
  /** počet uzlů s aspoň 1 úrovní */
  ownedNodes: number;
}

export function emptyClickBonuses(): ClickBonuses {
  return {
    clickDmg: 0, comboCharge: 0, comboCarry: 0, comboLevelDmg: 0,
    comboMultBonus: 0, tapCrit: 0, tapCritDmg: 0, critCombo: 0,
    critEvery: 0, echoHit: 0, overkill: 0, echoHitCrit: false,
    bossDmg: 0, eliteDmg: 0, bossCharge: 0, executeTap: 0,
    rhythmPerStack: 0, rhythmWindow: RHYTHM_BASE_WINDOW,
    rhythmCharge: 0, rhythmCrit: 0, cdRefundTap: 0, abilityCombo: 0,
    ultCd: 0, ultRefundCombo: 0, totalLevels: 0, ownedNodes: 0,
  };
}

/** Součet bonusů stromu z koupených úrovní. Hodnoty z editoru,
 * u smazaného známého uzlu z výchozí definice. */
export function clickBonuses(
  s: ClickTreeStateLike, items?: ClickCatalogLike[],
): ClickBonuses {
  const out = emptyClickBonuses();
  const nodes = clickTreeNodes(items);
  const seen = new Set<string>();
  const apply = (stat: ClickStat, value: number, level: number) => {
    if (level <= 0) return;
    out.totalLevels += level;
    out.ownedNodes += 1;
    if (stat === "critEvery") {
      const every = Math.max(2, Math.round(value));
      out.critEvery = out.critEvery === 0 ? every : Math.min(out.critEvery, every);
    } else if (stat === "echoHitCrit") {
      out.echoHitCrit = true;
    } else if (stat === "rhythmWindow") {
      out.rhythmWindow += value * level;
    } else {
      out[stat] += value * level;
    }
  };
  for (const n of nodes) {
    seen.add(n.id);
    apply(n.stat, n.value, Math.min(n.maxLevel, clickNodeLevel(s, n.id)));
  }
  for (const [id, level] of Object.entries(s.clickTree?.nodes ?? {})) {
    if (seen.has(id) || level <= 0) continue;
    const def = CLICK_NODE_BY_ID.get(id);
    if (def) apply(def.stat, def.value, Math.min(def.maxLevel, level));
  }
  return out;
}

/** Popis efektu uzlu konkrétním číslem (za úroveň / celkem). */
export function clickNodeEffectText(
  nodeDef: ClickNodeDef, lang: "cs" | "en", level = 1,
): string {
  const cs = lang === "cs";
  const v = nodeDef.value * Math.max(1, level);
  const pct = (frac: number) => {
    const x = Math.round(frac * 1000) / 10;
    const s = Number.isInteger(x) ? String(x) : x.toFixed(1);
    return "+" + (cs ? s.replace(".", ",") : s) + " %";
  };
  switch (nodeDef.stat) {
    case "clickDmg": return cs ? `${pct(v)} clicker poškození` : `${pct(v)} clicker damage`;
    case "comboCharge": return cs ? `${pct(v)} nabíjení comba` : `${pct(v)} combo charging`;
    case "comboCarry": return cs ? `po povýšení comba začne další bar na ${pct(v).slice(1)}` : `after combo level-up the next bar starts at ${pct(v).slice(1)}`;
    case "comboLevelDmg": return cs ? `${pct(v)} clicker poškození za každý combo level nad Lv 1` : `${pct(v)} clicker damage per combo level above Lv 1`;
    case "comboMultBonus": return cs ? `combo násobič je o ${pct(v).slice(1)} silnější (Lv 10 = ×12,5)` : `combo multiplier is ${pct(v).slice(1)} stronger (Lv 10 = ×12.5)`;
    case "tapCrit": return cs ? `${pct(v)} šance na kritické klepnutí` : `${pct(v)} critical tap chance`;
    case "tapCritDmg": return cs ? `${pct(v)} kritického poškození klepnutí` : `${pct(v)} critical tap damage`;
    case "critCombo": return cs ? `kritické klepnutí přidá +${Math.round(v)} postupu comba` : `critical taps add +${Math.round(v)} combo progress`;
    case "critEvery": return cs ? `každé ${Math.round(nodeDef.value)}. klepnutí je jistý krit` : `every ${Math.round(nodeDef.value)}th tap is a guaranteed crit`;
    case "echoHit": return cs ? `klepnutí se odrazí jako druhý zásah za ${pct(v).slice(1)} jeho poškození` : `taps echo as a second hit for ${pct(v).slice(1)} of their damage`;
    case "overkill": return cs ? `${pct(v).slice(1)} přebytečného poškození přejde na dalšího nepřítele` : `${pct(v).slice(1)} of overkill damage carries to the next enemy`;
    case "echoHitCrit": return cs ? "ozvěnový odraz může kritovat" : "the echo hit can crit";
    case "bossDmg": return cs ? `${pct(v)} poškození klepnutí proti bossům` : `${pct(v)} tap damage against bosses`;
    case "eliteDmg": return cs ? `${pct(v)} poškození klepnutí proti elitám a bossům` : `${pct(v)} tap damage against elites and bosses`;
    case "bossCharge": return cs ? `${pct(v)} nabíjení comba při klepání na bosse` : `${pct(v)} combo charging while tapping a boss`;
    case "executeTap": return cs ? `klepnutí proti nepříteli pod 20 % životů dává ${pct(v)} poškození` : `taps against enemies below 20% health deal ${pct(v)} damage`;
    case "rhythmPerStack": return cs ? `${pct(v)} poškození klepnutí za každý stack rytmu (max ${RHYTHM_MAX_STACKS})` : `${pct(v)} tap damage per rhythm stack (max ${RHYTHM_MAX_STACKS})`;
    case "rhythmWindow": return cs ? `okno rytmu +${(Math.round(v * 10) / 10).toString().replace(".", cs ? "," : ".")} s` : `rhythm window +${Math.round(v * 10) / 10}s`;
    case "rhythmCharge": return cs ? `při plném rytmu ${pct(v)} nabíjení comba` : `${pct(v)} combo charging at full rhythm`;
    case "rhythmCrit": return cs ? `při rytmu 20+ ${pct(v)} šance na kritické klepnutí` : `${pct(v)} critical tap chance at rhythm 20+`;
    case "cdRefundTap": return cs ? `každé klepnutí zkrátí cooldowny schopností o ${(Math.round(v * 100) / 100).toString().replace(".", cs ? "," : ".")} s` : `each tap refunds ${Math.round(v * 100) / 100}s of ability cooldowns`;
    case "abilityCombo": return cs ? `seslání schopnosti přidá +${Math.round(v)} postupu comba` : `casting an ability adds +${Math.round(v)} combo progress`;
    case "ultCd": return cs ? `cooldown ultimátky −${pct(v).slice(1)}` : `ultimate cooldown −${pct(v).slice(1)}`;
    case "ultRefundCombo": return cs ? `povýšení comba zkrátí cooldown ultimátky o ${Math.round(v)} s` : `combo level-up refunds ${Math.round(v)}s of ultimate cooldown`;
    default: return "";
  }
}
