// Combo klikání a trvalá vylepšení při level-upu (1.1.0, body 2.7.0).
//
// Combo je běhová progrese v Combo Points: začíná na Lv 1 (klik ×1,
// 0 bodů), aktivní klepání body přidává a prahy levelů zvyšují
// násobič kliku. Strop je Lv 10 = 10 000 Combo Points = klik ×10.
// Když hráč 4 sekundy neútočí klepnutím, body pak klesají základní
// rychlostí 5 bodů za sekundu (grace i rychlost jdou přepsat
// v editoru, kategorie Balance); level i násobič klesají s body.
// Klesání běží jen aktivním hraním v popředí, nikdy offline.
// Drží přes nepřátele i smrt, resetuje se při prestige / Zatmění /
// Rozbřesku a roste jen aktivním klepáním hráče.
//
// Trvalá vylepšení: každý level-up dá 1 bod, hráč si vybere malé
// vylepšení, které se stackuje a přežije všechny prestige vrstvy.
// Hodnoty obou systémů jdou přepsat v editoru (kategorie Combo levely
// a Trvalá vylepšení); chybějící/smaza­ná položka má bezpečný fallback,
// aby utracené body ani combo nikdy nezůstaly mrtvé.

export interface CatalogLike {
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

export const COMBO_MAX_LEVEL = 10;
/** Combo Max (2.7.0): Lv 10 = 10 000 Combo Points. */
export const COMBO_MAX_POINTS = 10000;
/** Základní rychlost klesání comba po grace době (body / sekunda). */
export const COMBO_DECAY_PER_SEC = 5;
/** Klid bez klepnutí, po kterém combo začne klesat (sekundy). */
export const COMBO_GRACE_SEC = 4;
/** Kumulativní prahy bodů pro Lv 1..10 (poslední = Combo Max). */
export const COMBO_THRESHOLDS = [
  0, 50, 150, 350, 750, 1500, 2750, 4500, 7000, COMBO_MAX_POINTS,
];

export interface ComboLevelDef {
  /** level, kterého se dosáhne dosažením prahu bodů */
  level: number;
  /** Combo Points potřebné z předchozího levelu */
  required: number;
  /** kumulativní práh bodů tohoto levelu */
  threshold: number;
  /** násobič clicker poškození na tomto levelu */
  multiplier: number;
  nameCs: string;
  nameEn: string;
  descCs: string;
  descEn: string;
  kind: string;
}

/** Prahy: Lv2 50, Lv3 150, Lv4 350, Lv5 750, Lv6 1 500, Lv7 2 750,
 * Lv8 4 500, Lv9 7 000, Lv10 10 000 bodů. Základní klepnutí dá
 * 1 bod (× bonusy nabíjení, strop z editoru). */
export const COMBO_LEVEL_DEFS: ComboLevelDef[] = Array.from(
  { length: COMBO_MAX_LEVEL - 1 },
  (_, i) => {
    const level = i + 2;
    const threshold = COMBO_THRESHOLDS[level - 1]!;
    const required = threshold - COMBO_THRESHOLDS[level - 2]!;
    return {
      level,
      required,
      threshold,
      multiplier: level,
      nameCs: `Combo Lv ${level}`,
      nameEn: `Combo Lv ${level}`,
      descCs: `Dosáhni ${threshold.toLocaleString("cs-CZ")} Combo Points a clicker poškození bude ×${level}. Combo Max je Lv 10 = 10 000 bodů. Když ${COMBO_GRACE_SEC} sekundy neklepneš, body klesají ${COMBO_DECAY_PER_SEC} bodů za sekundu.`,
      descEn: `Reach ${threshold.toLocaleString("en-US")} Combo Points and tap damage becomes ×${level}. Combo Max is Lv 10 = 10,000 points. If you do not tap for ${COMBO_GRACE_SEC} seconds, points decay by ${COMBO_DECAY_PER_SEC} per second.`,
      kind: "fx:fx-combo",
    };
  },
);

export function comboLevelItemId(level: number): string {
  return `combo-lv${level}`;
}

/** Kumulativní prahy bodů Lv 1..10; přírůstky jdou přepsat
 * v editoru (kategorie Combo levely, hodnota = body z předchozího
 * levelu). Výchozí součet přírůstků je přesně 10 000. */
export function comboThresholds(items?: CatalogLike[]): number[] {
  const out = [0];
  for (let level = 2; level <= COMBO_MAX_LEVEL; level++) {
    const item = items?.find((i) => i.id === comboLevelItemId(level));
    const def = COMBO_LEVEL_DEFS[level - 2]!;
    const inc = item && item.value > 0 ? Math.max(1, Math.round(item.value)) : def.required;
    out.push(out[out.length - 1]! + inc);
  }
  return out;
}

export function comboMaxPoints(items?: CatalogLike[]): number {
  return comboThresholds(items)[COMBO_MAX_LEVEL - 1]!;
}

/** Combo level pro daný počet bodů (1..10). */
export function comboLevelForPoints(points: number, items?: CatalogLike[]): number {
  const th = comboThresholds(items);
  let level = 1;
  for (let lv = 2; lv <= COMBO_MAX_LEVEL; lv++) {
    if (points >= th[lv - 1]!) level = lv;
  }
  return level;
}

/** Body potřebné k povýšení z daného levelu (editor → výchozí prahy). */
export function comboRequirement(
  fromLevel: number,
  items?: CatalogLike[],
): number {
  const level = Math.max(1, Math.min(COMBO_MAX_LEVEL, Math.floor(fromLevel) || 1));
  const target = Math.min(COMBO_MAX_LEVEL, level + 1);
  const item = items?.find((i) => i.id === comboLevelItemId(target));
  if (item && item.value > 0) return Math.max(1, Math.round(item.value));
  // Na Lv 10 bar zůstává plný: požadavek = cena dosažení Lv 10.
  const def = COMBO_LEVEL_DEFS.find((d) => d.level === target)
    ?? COMBO_LEVEL_DEFS[COMBO_LEVEL_DEFS.length - 1]!;
  return def.required;
}

/** Násobič clicker poškození pro combo level (editor → level samotný). */
export function comboMultiplier(
  level: number,
  items?: CatalogLike[],
): number {
  const lv = Math.max(1, Math.min(COMBO_MAX_LEVEL, Math.floor(level) || 1));
  if (lv <= 1) return 1;
  const item = items?.find((i) => i.id === comboLevelItemId(lv));
  if (item && item.value2 > 0) return item.value2;
  return lv;
}

export interface ComboInfo {
  level: number;
  multiplier: number;
  /** aktuální Combo Points celkem */
  points: number;
  /** Combo Max v bodech (výchozí 10 000) */
  maxPoints: number;
  /** body nasbírané v aktuálním levelu */
  progress: number;
  /** body potřebné z aktuálního levelu na další (přírůstek prahu) */
  required: number;
  /** práh bodů aktuálního / dalšího levelu */
  threshold: number;
  nextThreshold: number;
  percent: number;
  /** zbývající body na další level (zaokrouhleno nahoru) */
  remaining: number;
  max: boolean;
}

export function comboInfo(
  points: number,
  items?: CatalogLike[],
): ComboInfo {
  const th = comboThresholds(items);
  const maxPoints = th[COMBO_MAX_LEVEL - 1]!;
  const pts = Math.max(0, Math.min(maxPoints,
    Number.isFinite(points) ? points : 0));
  const level = comboLevelForPoints(pts, items);
  const threshold = th[level - 1]!;
  const max = level >= COMBO_MAX_LEVEL;
  const nextThreshold = max ? maxPoints : th[level]!;
  const required = Math.max(1, nextThreshold - threshold);
  const progress = max ? required : Math.max(0, pts - threshold);
  return {
    level,
    multiplier: comboMultiplier(level, items),
    points: pts,
    maxPoints,
    progress,
    required,
    threshold,
    nextThreshold,
    percent: max ? 100 : Math.floor((progress / required) * 100),
    remaining: max ? 0 : Math.max(0, Math.ceil(nextThreshold - pts)),
    max,
  };
}

export interface ComboStateLike {
  comboLevel: number;
  /** Combo Points celkem 0..10 000 (2.7.0; dřív postup v baru) */
  comboPoints: number;
  /** sekundy od posledního aktivního klepnutí (grace klesání) */
  comboIdleSec: number;
}

/** Přidá Combo Points za aktivní klepnutí a vynuluje idle čas.
 * Vrací počet povýšení levelu. */
export function addComboProgress(
  s: ComboStateLike,
  amount: number,
  items?: CatalogLike[],
): number {
  s.comboIdleSec = 0;
  if (!(amount > 0)) return 0;
  const before = comboLevelForPoints(s.comboPoints, items);
  s.comboPoints = Math.max(0, Math.min(comboMaxPoints(items),
    (Number.isFinite(s.comboPoints) ? s.comboPoints : 0) + amount));
  s.comboLevel = comboLevelForPoints(s.comboPoints, items);
  return Math.max(0, s.comboLevel - before);
}

/** Klesání comba (2.7.0): po grace době bez klepnutí ubývá
 * decayPerSec bodů za sekundu aktivního hraní. Vrací true,
 * když se body změnily (UI má překreslit / uložit). */
export function decayCombo(
  s: ComboStateLike,
  dtSec: number,
  items?: CatalogLike[],
  graceSec: number = COMBO_GRACE_SEC,
  decayPerSec: number = COMBO_DECAY_PER_SEC,
): boolean {
  if (!(dtSec > 0)) return false;
  const idleBefore = Math.max(0, Number.isFinite(s.comboIdleSec) ? s.comboIdleSec : 0);
  s.comboIdleSec = idleBefore + dtSec;
  if (s.comboPoints <= 0 || !(decayPerSec > 0)) return false;
  const decayTime = Math.max(0, s.comboIdleSec - Math.max(0, graceSec))
    - Math.max(0, idleBefore - Math.max(0, graceSec));
  if (decayTime <= 0) return false;
  const before = s.comboPoints;
  s.comboPoints = Math.max(0, before - decayPerSec * decayTime);
  s.comboLevel = comboLevelForPoints(s.comboPoints, items);
  return s.comboPoints !== before;
}

/** Reset comba při prestige / Zatmění / Rozbřesku (běhová progrese). */
export function resetCombo(s: ComboStateLike): void {
  s.comboLevel = 1;
  s.comboPoints = 0;
  s.comboIdleSec = 0;
}

// ---------------------------------------------------------------------------
// Trvalá vylepšení při level-upu
// ---------------------------------------------------------------------------

export type PermanentStat =
  | "damage" | "vitality" | "precision" | "ferocity" | "fortune" | "click";

export interface PermanentUpgradeDef {
  id: string;
  stat: PermanentStat;
  /** velikost bonusu za 1 bod (podíl; precision = procentní body šance) */
  value: number;
  /** sekundární bonus za 1 bod (click: nabíjení comba) */
  value2: number;
  nameCs: string;
  nameEn: string;
  descCs: string;
  descEn: string;
  kind: string;
}

/** Malé hodnoty, které se stackují. I po desítkách bodů jde o znatelný,
 * ale ne rozhodující bonus – hlavní síla dál pochází z lootu a vrstev. */
export const PERMANENT_UPGRADE_DEFS: PermanentUpgradeDef[] = [
  {
    id: "perm-damage", stat: "damage", value: 0.008, value2: 0,
    nameCs: "Síla ozvěn", nameEn: "Echo Strength",
    descCs: "+0,8 % poškození za každý bod. Trvalé – přežije prestige, Zatmění i Rozbřesk a stackuje se.",
    descEn: "+0.8% damage per point. Permanent – survives prestige, Eclipse and Daybreak and stacks.",
    kind: "icon:sword",
  },
  {
    id: "perm-vitality", stat: "vitality", value: 0.008, value2: 0,
    nameCs: "Vitalita", nameEn: "Vitality",
    descCs: "+0,8 % maximálních životů za každý bod. Trvalé – přežije prestige, Zatmění i Rozbřesk a stackuje se.",
    descEn: "+0.8% maximum health per point. Permanent – survives prestige, Eclipse and Daybreak and stacks.",
    kind: "icon:heart",
  },
  {
    id: "perm-precision", stat: "precision", value: 0.0015, value2: 0,
    nameCs: "Přesnost", nameEn: "Precision",
    descCs: "+0,15 procentního bodu šance na kritický zásah za každý bod. Trvalé a stackuje se (strop šance 85 %).",
    descEn: "+0.15 percentage points of critical chance per point. Permanent and stacks (chance cap 85%).",
    kind: "icon:crit",
  },
  {
    id: "perm-ferocity", stat: "ferocity", value: 0.015, value2: 0,
    nameCs: "Divokost", nameEn: "Ferocity",
    descCs: "+1,5 % kritického poškození za každý bod (kritický násobič +0,015). Trvalé a stackuje se.",
    descEn: "+1.5% critical damage per point (critical multiplier +0.015). Permanent and stacks.",
    kind: "icon:burst",
  },
  {
    id: "perm-fortune", stat: "fortune", value: 0.012, value2: 0,
    nameCs: "Štěstí", nameEn: "Fortune",
    descCs: "+1,2 % zlata za každý bod. Trvalé – přežije prestige, Zatmění i Rozbřesk a stackuje se.",
    descEn: "+1.2% gold per point. Permanent – survives prestige, Eclipse and Daybreak and stacks.",
    kind: "icon:gold",
  },
  {
    id: "perm-click", stat: "click", value: 0.02, value2: 0.005,
    nameCs: "Rychlé prsty", nameEn: "Quick Fingers",
    descCs: "+2 % clicker poškození a +0,5 % nabíjení comba za každý bod. Trvalé a stackuje se.",
    descEn: "+2% clicker damage and +0.5% combo charging per point. Permanent and stacks.",
    kind: "fx:fx-combo",
  },
];

export const PERMANENT_BY_ID = new Map(
  PERMANENT_UPGRADE_DEFS.map((d) => [d.id, d]),
);

const PERMANENT_STATS: PermanentStat[] = [
  "damage", "vitality", "precision", "ferocity", "fortune", "click",
];

/** Stat položky: z kind (perm:<stat> u duplikátů z editoru), jinak podle ID. */
export function permanentStatOf(item: CatalogLike): PermanentStat | null {
  if (item.kind.startsWith("perm:")) {
    const stat = item.kind.slice(5) as PermanentStat;
    if (PERMANENT_STATS.includes(stat)) return stat;
  }
  return PERMANENT_BY_ID.get(item.id)?.stat ?? null;
}

/** Položky vylepšení z katalogu; prázdný katalog → výchozí definice,
 * aby body šly vždy utratit. */
export function permanentUpgradeItems(
  items?: CatalogLike[],
): CatalogLike[] {
  const usable = (items ?? []).filter((i) => permanentStatOf(i) !== null);
  if (usable.length) return usable;
  return PERMANENT_UPGRADE_DEFS.map((d, i) => ({
    id: d.id, nameCs: d.nameCs, nameEn: d.nameEn,
    descCs: d.descCs, descEn: d.descEn,
    value: d.value, value2: d.value2, seed: 7100 + i * 13,
    kind: `perm:${d.stat}`,
  }));
}

export interface PermanentBonuses {
  damage: number;
  vitality: number;
  precision: number;
  ferocity: number;
  fortune: number;
  click: number;
  comboCharge: number;
  spentTotal: number;
}

/** Součet bonusů z utracených bodů. Hodnoty bere z editoru, u smazané
 * známé položky z výchozí definice – body nikdy nezůstanou mrtvé. */
export function permanentBonuses(
  spent: Record<string, number> | undefined,
  items?: CatalogLike[],
): PermanentBonuses {
  const out: PermanentBonuses = {
    damage: 0, vitality: 0, precision: 0, ferocity: 0,
    fortune: 0, click: 0, comboCharge: 0, spentTotal: 0,
  };
  if (!spent) return out;
  for (const [id, rawCount] of Object.entries(spent)) {
    const count = Math.max(0, Math.floor(Number(rawCount) || 0));
    if (!count) continue;
    const item = items?.find((i) => i.id === id);
    const def = PERMANENT_BY_ID.get(id);
    const stat = item ? permanentStatOf(item) : def?.stat ?? null;
    if (!stat) continue;
    const value = item && item.value !== 0 ? item.value : def?.value ?? 0;
    const value2 = item && item.value2 !== 0 ? item.value2 : def?.value2 ?? 0;
    out.spentTotal += count;
    if (stat === "click") {
      out.click += value * count;
      out.comboCharge += value2 * count;
    } else {
      out[stat] += value * count;
    }
  }
  return out;
}

export interface PermanentStateLike {
  permanent: {
    points: number;
    totalEarned: number;
    spent: Record<string, number>;
  };
}

/** Přizná body za level-upy (více levelů najednou = více bodů). */
export function grantPermanentPoints(
  s: PermanentStateLike,
  count: number,
): number {
  const n = Math.max(0, Math.floor(count) || 0);
  if (!n) return 0;
  s.permanent.points += n;
  s.permanent.totalEarned += n;
  return n;
}

/** Utratí 1 bod za zvolené vylepšení. Vrací false, když není bod
 * nebo položka neexistuje. */
export function spendPermanentPoint(
  s: PermanentStateLike,
  upgradeId: string,
  items?: CatalogLike[],
): boolean {
  if (s.permanent.points <= 0) return false;
  const known = permanentUpgradeItems(items).some((i) => i.id === upgradeId)
    || PERMANENT_BY_ID.has(upgradeId);
  if (!known) return false;
  s.permanent.points -= 1;
  s.permanent.spent[upgradeId] = (s.permanent.spent[upgradeId] ?? 0) + 1;
  return true;
}
