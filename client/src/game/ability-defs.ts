// Schopnosti a ultimátky všech tříd (1.2.0): jeden zdroj pravdy pro
// engine, popisky, editor i wiki. Každá schopnost má vlastní násobič
// poškození, cooldown a vedlejší efekt odpovídající jejímu názvu
// (past zpomaluje, jed otravuje, požehnání posiluje…). Čísla jdou
// přepsat v editoru (kategorie Schopnosti: hodnota = násobič,
// hodnota 2 = cooldown v sekundách, parametry efektu v detailu prvku);
// statistiky v UI se vždy počítají z aktuálních hodnot katalogu a
// aktuálních statů hrdiny, nikdy z ručně psaných textů.

export type AbilityEffect =
  | "none" | "dot" | "slow" | "stun" | "vuln" | "weaken"
  | "shield" | "heal" | "buffDmg" | "buffClick" | "echoBuff"
  | "lifesteal" | "execute" | "comboCharge" | "cdRefund" | "sacrifice";

export const ABILITY_EFFECTS: AbilityEffect[] = [
  "none", "dot", "slow", "stun", "vuln", "weaken", "shield", "heal",
  "buffDmg", "buffClick", "echoBuff", "lifesteal", "execute",
  "comboCharge", "cdRefund", "sacrifice",
];

export const ABILITY_EFFECT_LABELS: Record<AbilityEffect, { cs: string; en: string }> = {
  none: { cs: "Bez vedlejšího efektu", en: "No secondary effect" },
  dot: { cs: "Poškození v čase (DoT)", en: "Damage over time (DoT)" },
  slow: { cs: "Zpomalení útoku nepřítele", en: "Enemy attack slow" },
  stun: { cs: "Omráčení nepřítele", en: "Enemy stun" },
  vuln: { cs: "Zranitelnost nepřítele", en: "Enemy vulnerability" },
  weaken: { cs: "Oslabení poškození nepřítele", en: "Enemy damage weakened" },
  shield: { cs: "Štít hrdiny", en: "Hero shield" },
  heal: { cs: "Léčení hrdiny", en: "Hero healing" },
  buffDmg: { cs: "Posílení poškození hrdiny", en: "Hero damage buff" },
  buffClick: { cs: "Posílení klikání a comba", en: "Click and combo buff" },
  echoBuff: { cs: "Posílení ozvěn", en: "Echo damage buff" },
  lifesteal: { cs: "Vysátí života", en: "Life steal" },
  execute: { cs: "Poprava (bonus proti slabým)", en: "Execute (bonus vs low HP)" },
  comboCharge: { cs: "Okamžité nabití combo baru", en: "Instant combo charge" },
  cdRefund: { cs: "Zkrácení cooldownů schopností", en: "Ability cooldown refund" },
  sacrifice: { cs: "Oběť životů za sílu", en: "Sacrifice health for power" },
};

/** Parametry efektu schopnosti (editor: detail prvku kategorie
 * Schopnosti). Význam amount podle efektu:
 * dot = podíl zásahu hrdiny za sekundu; slow/vuln/weaken/buffy =
 * podíl (0,2 = 20 %); shield/heal = podíl max. životů; lifesteal =
 * podíl způsobeného poškození; execute = bonusový podíl poškození
 * (amount2 = práh životů nepřítele); comboCharge = body combo baru;
 * cdRefund = podíl zbývajících cooldownů; sacrifice = bonus
 * poškození (amount2 = cena v podílu aktuálních životů).
 * Úroveň vylepšení škáluje násobič i amount o +15 % za úroveň;
 * duration, hits a critBonus se úrovní nemění. */
export interface AbilityParams {
  effect: AbilityEffect;
  amount: number;
  amount2: number;
  /** trvání efektu v sekundách aktivního hraní (0 = okamžitý) */
  duration: number;
  /** počet zásahů (celkový násobič se dělí mezi zásahy) */
  hits: number;
  /** bonus šance na kritický zásah této schopnosti (0,25 = +25 p. b.) */
  critBonus: number;
}

export interface AbilityDef {
  /** násobič zásahu hrdiny (editor: hodnota) */
  mult: number;
  /** cooldown v sekundách aktivního hraní (editor: hodnota 2);
   * u ultimátky se nepoužije – platí Balance/ultCooldown */
  cooldown: number;
  params: AbilityParams;
}

const p = (
  effect: AbilityEffect, amount = 0, duration = 0,
  extra: Partial<AbilityParams> = {},
): AbilityParams => ({
  effect, amount, amount2: 0, duration, hits: 1, critBonus: 0, ...extra,
});
const ab = (mult: number, cooldown: number, params: AbilityParams): AbilityDef =>
  ({ mult, cooldown, params });

/** 4 schopnosti každé třídy v pořadí ABILITY_NAMES (data.ts). */
export const ABILITY_DEFS: Record<string, AbilityDef[]> = {
  knight: [
    ab(1.2, 18, p("stun", 0, 0.8)),
    ab(0.7, 28, p("weaken", 0.2, 6)),
    ab(0.8, 35, p("heal", 0.1)),
    ab(2.6, 80, p("shield", 0.25, 8)),
  ],
  hunter: [
    ab(1.3, 16, p("none", 0, 0, { critBonus: 0.25 })),
    ab(1.2, 30, p("none", 0, 0, { hits: 3 })),
    ab(0.8, 32, p("slow", 0.35, 5)),
    ab(3.4, 85, p("none", 0, 0, { hits: 5 })),
  ],
  mage: [
    ab(1.4, 20, p("dot", 0.3, 4)),
    ab(1.0, 24, p("slow", 0.3, 4)),
    ab(1.6, 45, p("vuln", 0.2, 6)),
    ab(4.2, 95, p("none", 0, 0, { critBonus: 0.15 })),
  ],
  cleric: [
    ab(0.9, 18, p("heal", 0.06)),
    ab(0.6, 30, p("buffDmg", 0.15, 8)),
    ab(0.7, 40, p("heal", 0.18)),
    ab(2.4, 85, p("heal", 0.3)),
  ],
  rogue: [
    ab(1.2, 15, p("none", 0, 0, { critBonus: 0.3 })),
    ab(0.8, 28, p("dot", 0.28, 6)),
    ab(1.1, 35, p("cdRefund", 0.3)),
    ab(3.2, 80, p("none", 0, 0, { hits: 8 })),
  ],
  necromancer: [
    ab(0.9, 22, p("vuln", 0.25, 8)),
    ab(1.1, 26, p("lifesteal", 0.6)),
    ab(1.7, 40, p("none", 0, 0, { critBonus: 0.2 })),
    ab(2.8, 90, p("echoBuff", 0.4, 10)),
  ],
  paladin: [
    ab(1.3, 20, p("execute", 0.8, 0, { amount2: 0.3 })),
    ab(0.7, 30, p("shield", 0.15, 8)),
    ab(1.6, 42, p("stun", 0, 1.2)),
    ab(3.0, 90, p("heal", 0.2)),
  ],
  warlock: [
    ab(1.3, 18, p("dot", 0.35, 5)),
    ab(0.7, 32, p("sacrifice", 0.25, 8, { amount2: 0.1 })),
    ab(1.9, 45, p("none", 0, 0, { critBonus: 0.2 })),
    ab(4.5, 100, p("dot", 0.6, 6)),
  ],
  bard: [
    ab(0.9, 16, p("comboCharge", 6)),
    ab(0.6, 30, p("buffClick", 0.4, 8)),
    ab(1.2, 40, p("weaken", 0.2, 6)),
    ab(2.6, 85, p("echoBuff", 0.5, 10)),
  ],
  dawnwarden: [
    ab(1.1, 18, p("shield", 0.12, 6)),
    ab(0.8, 30, p("buffDmg", 0.12, 8)),
    ab(0.8, 38, p("heal", 0.15)),
    ab(2.8, 90, p("heal", 0.25)),
  ],
  sunseer: [
    ab(1.0, 16, p("none", 0, 0, { critBonus: 0.2 })),
    ab(0.7, 30, p("buffClick", 0.3, 8)),
    ab(1.4, 42, p("vuln", 0.2, 6)),
    ab(3.0, 90, p("comboCharge", 25)),
  ],
};

export interface UltimateDef {
  nameCs: string;
  nameEn: string;
  def: AbilityDef;
}

/** Ultimátka každé třídy: vlastní jméno, násobič a efekt. Cooldown
 * řídí Balance/ultCooldown (výchozích 50 s), ne hodnota 2 prvku. */
export const ULTIMATE_DEFS: Record<string, UltimateDef> = {
  knight: { nameCs: "Hradba ozvěn", nameEn: "Echo Rampart", def: ab(5.5, 50, p("shield", 0.3, 8)) },
  hunter: { nameCs: "Poslední šíp", nameEn: "Final Arrow", def: ab(7.5, 50, p("none", 0, 0, { critBonus: 0.3 })) },
  mage: { nameCs: "Srdce bouře", nameEn: "Heart of the Storm", def: ab(8.0, 50, p("dot", 0.5, 6)) },
  cleric: { nameCs: "Rozsudek světla", nameEn: "Judgement of Light", def: ab(6.0, 50, p("heal", 0.25)) },
  rogue: { nameCs: "Stín smrti", nameEn: "Death's Shadow", def: ab(7.0, 50, p("execute", 1.0, 0, { amount2: 0.3 })) },
  necromancer: { nameCs: "Král mrtvých", nameEn: "King of the Dead", def: ab(6.5, 50, p("echoBuff", 0.6, 10)) },
  paladin: { nameCs: "Soud úsvitu", nameEn: "Dawn Judgement", def: ab(7.0, 50, p("shield", 0.25, 8)) },
  warlock: { nameCs: "Pekelná brána", nameEn: "Hellgate", def: ab(8.5, 50, p("vuln", 0.3, 8)) },
  bard: { nameCs: "Poslední refrén", nameEn: "Final Refrain", def: ab(6.0, 50, p("comboCharge", 30)) },
  dawnwarden: { nameCs: "První světlo", nameEn: "First Light", def: ab(6.5, 50, p("heal", 0.3)) },
  sunseer: { nameCs: "Východ slunce", nameEn: "Sunrise", def: ab(7.0, 50, p("buffDmg", 0.3, 10)) },
};

export function abilityItemId(classId: string, idx: number): string {
  return `${classId}-ab${idx}`;
}
export function ultimateItemId(classId: string): string {
  return `${classId}-ult`;
}
export function isUltimateId(id: string): boolean {
  return id.endsWith("-ult");
}
/** Rozloží id schopnosti na třídu a index (ult = -1). */
export function parseAbilityId(id: string): { classId: string; idx: number } | null {
  const m = /^(.+)-(ab(\d+)|ult)$/.exec(id);
  if (!m) return null;
  return { classId: m[1] ?? "", idx: m[3] !== undefined ? Number(m[3]) : -1 };
}

export function abilityDefOf(id: string): AbilityDef | null {
  const parsed = parseAbilityId(id);
  if (!parsed) return null;
  if (parsed.idx < 0) return ULTIMATE_DEFS[parsed.classId]?.def ?? null;
  return ABILITY_DEFS[parsed.classId]?.[parsed.idx] ?? null;
}

const clamp = (v: unknown, min: number, max: number, dflt: number): number =>
  typeof v === "number" && Number.isFinite(v)
    ? Math.min(max, Math.max(min, v)) : dflt;

/** Sanitizace parametrů z editoru/importu savu. */
export function cleanAbilityParams(raw: unknown): AbilityParams | undefined {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return undefined;
  const e = raw as Record<string, unknown>;
  return {
    effect: ABILITY_EFFECTS.includes(e.effect as AbilityEffect)
      ? e.effect as AbilityEffect : "none",
    amount: clamp(e.amount, 0, 10000, 0),
    amount2: clamp(e.amount2, 0, 10000, 0),
    duration: clamp(e.duration, 0, 120, 0),
    hits: Math.floor(clamp(e.hits, 1, 20, 1)),
    critBonus: clamp(e.critBonus, 0, 1, 0),
  };
}

export interface AbilityItemLike {
  id: string;
  value: number;
  value2: number;
  ability?: AbilityParams;
}

/** Efektivní parametry prvku: editorové, jinak výchozí definice. */
export function abilityParamsOf(item: AbilityItemLike): AbilityParams {
  return item.ability ?? abilityDefOf(item.id)?.params
    ?? { effect: "none", amount: 0, amount2: 0, duration: 0, hits: 1, critBonus: 0 };
}

/** Násobič poškození vč. úrovně vylepšení (+15 % za úroveň). */
export function abilityMultAt(item: AbilityItemLike, level: number): number {
  return Math.max(0, item.value) * (1 + Math.max(0, level) * 0.15);
}
/** Velikost efektu vč. úrovně vylepšení (+15 % za úroveň). */
export function abilityAmountAt(params: AbilityParams, level: number): number {
  return params.amount * (1 + Math.max(0, level) * 0.15);
}

// ---------------------------------------------------------------------------
// Popis efektu a statistiky – generované z čísel, CS/EN
// ---------------------------------------------------------------------------

export type AbilityLang = "cs" | "en";

const pct = (frac: number, lang: AbilityLang): string => {
  const v = Math.round(frac * 1000) / 10;
  const s = Number.isInteger(v) ? String(v) : v.toFixed(1);
  return (lang === "cs" ? s.replace(".", ",") : s) + " %";
};
const secs = (n: number, lang: AbilityLang): string => {
  const v = Math.round(n * 10) / 10;
  const s = Number.isInteger(v) ? String(v) : v.toFixed(1);
  return (lang === "cs" ? s.replace(".", ",") : s) + " s";
};
const multFmt = (n: number, lang: AbilityLang): string => {
  const v = Math.round(n * 100) / 100;
  const s = Number.isInteger(v) ? String(v) : String(v);
  return "×" + (lang === "cs" ? s.replace(".", ",") : s);
};

/** Věta popisující vedlejší efekt konkrétními čísly (aktuální úroveň).
 * Prázdný řetězec = schopnost nemá vedlejší efekt. */
export function abilityEffectText(
  params: AbilityParams, level: number, lang: AbilityLang,
): string {
  const amount = abilityAmountAt(params, level);
  const dur = secs(params.duration, lang);
  switch (params.effect) {
    case "dot":
      return lang === "cs"
        ? `Jed/oheň: ${pct(amount, lang)} zásahu/s · ${dur}`
        : `Burn/poison: ${pct(amount, lang)} hit/s · ${dur}`;
    case "slow":
      return lang === "cs"
        ? `Zpomalení −${pct(amount, lang)} · ${dur}`
        : `Slow −${pct(amount, lang)} · ${dur}`;
    case "stun":
      return lang === "cs"
        ? `Omráčení · ${dur}`
        : `Stun · ${dur}`;
    case "vuln":
      return lang === "cs"
        ? `Zranitelnost +${pct(amount, lang)} · ${dur}`
        : `Vulnerable +${pct(amount, lang)} · ${dur}`;
    case "weaken":
      return lang === "cs"
        ? `Oslabení −${pct(amount, lang)} · ${dur}`
        : `Weaken −${pct(amount, lang)} · ${dur}`;
    case "shield":
      return lang === "cs"
        ? `Štít ${pct(amount, lang)} HP · ${dur}`
        : `Shield ${pct(amount, lang)} HP · ${dur}`;
    case "heal":
      return lang === "cs"
        ? `Léčení ${pct(amount, lang)} HP`
        : `Heal ${pct(amount, lang)} HP`;
    case "buffDmg":
      return lang === "cs"
        ? `Poškození +${pct(amount, lang)} · ${dur}`
        : `Damage +${pct(amount, lang)} · ${dur}`;
    case "buffClick":
      return lang === "cs"
        ? `Klepnutí +${pct(amount, lang)} · ${dur}`
        : `Tap +${pct(amount, lang)} · ${dur}`;
    case "echoBuff":
      return lang === "cs"
        ? `Ozvěny +${pct(amount, lang)} · ${dur}`
        : `Echoes +${pct(amount, lang)} · ${dur}`;
    case "lifesteal":
      return lang === "cs"
        ? `Vysátí ${pct(amount, lang)} poškození`
        : `Lifesteal ${pct(amount, lang)}`;
    case "execute":
      return lang === "cs"
        ? `Poprava +${pct(amount, lang)} pod ${pct(params.amount2, lang)} HP`
        : `Execute +${pct(amount, lang)} below ${pct(params.amount2, lang)} HP`;
    case "comboCharge":
      return lang === "cs"
        ? `Combo +${Math.round(amount)}`
        : `Combo +${Math.round(amount)}`;
    case "cdRefund":
      return lang === "cs"
        ? `Cooldowny −${pct(amount, lang)}`
        : `Cooldowns −${pct(amount, lang)}`;
    case "sacrifice":
      return lang === "cs"
        ? `Oběť ${pct(params.amount2, lang)} HP · poškození +${pct(amount, lang)}`
        : `Sacrifice ${pct(params.amount2, lang)} HP · damage +${pct(amount, lang)}`;
    default:
      return "";
  }
}

export interface AbilityStatRow {
  label: string;
  value: string;
  /** id statistiky hrdiny pro ikonu a popisek (1.6.0) */
  stat?: string;
}

export interface AbilityStatInput {
  item: AbilityItemLike;
  /** úroveň vylepšení schopnosti (+0, +1…) */
  level: number;
  /** aktuální zásah hrdiny (derived.dmg) */
  heroDmg: number;
  maxHp: number;
  /** aktuální šance na krit hrdiny 0..1 */
  crit: number;
  critMult: number;
  /** cooldown v sekundách (u ultimátky z Balance) */
  cooldown: number;
  /** doba do dopadu efektu (nápřah + let z FX parametrů) */
  castSec: number;
  /** násobek ultimátky z bonusů (1 u běžných schopností) */
  ultMult?: number;
  lang: AbilityLang;
  /** formátovač velkých čísel hry (fmt z data.ts) */
  fmt: (n: number) => string;
}

export interface AbilityStats {
  rows: AbilityStatRow[];
  /** celkové aktuální poškození bez kritu */
  damage: number;
  /** průměrné poškození vč. kritu */
  avgDamage: number;
  /** odhad DPS příspěvku (průměr / cooldown, vč. DoT) */
  dps: number;
  critChance: number;
  effectText: string;
}

/** Statistiky schopnosti z aktuálních hodnot: základ → aktuální,
 * krit, cooldown, doba sesílání, počet zásahů/cílů, efekt a DPS. */
export function abilityStats(input: AbilityStatInput): AbilityStats {
  const { item, level, heroDmg, maxHp, crit, critMult, cooldown, castSec, lang, fmt } = input;
  const params = abilityParamsOf(item);
  const ultMult = input.ultMult ?? 1;
  const mult = abilityMultAt(item, level) * ultMult;
  const damage = heroDmg * mult;
  const critChance = Math.min(1, Math.max(0, crit + params.critBonus));
  const avgDamage = damage * (1 - critChance + critChance * critMult);
  const amount = abilityAmountAt(params, level);
  const dotTotal = params.effect === "dot"
    ? heroDmg * amount * params.duration : 0;
  const dps = cooldown > 0 ? (avgDamage + dotTotal) / cooldown : 0;
  const cs = lang === "cs";
  // 2.7.0: každá dlaždice nese právě jednu hodnotu. Žádné řady
  // čísel v jedné dlaždici a žádná položka „Škálování“ – vysvětlení
  // síly schopnosti je srozumitelně pod ikonkou (i).
  const rows: AbilityStatRow[] = [
    {
      label: cs ? "Poškození" : "Damage", stat: "damage",
      value: fmt(damage),
    },
  ];
  if (params.hits > 1) {
    rows.push({
      label: cs ? "Zásahy" : "Hits", stat: "attackSpeed",
      value: `${params.hits}×`,
    });
  }
  rows.push(
    {
      label: cs ? "Kritická šance" : "Crit chance", stat: "critChance",
      value: pct(critChance, lang),
    },
    {
      label: "Cooldown", stat: "cooldownReduction",
      value: secs(cooldown, lang),
    },
    {
      label: cs ? "Doba sesílání" : "Cast time", stat: "attackSpeed",
      value: secs(castSec, lang),
    },
    {
      label: cs ? "Cíl" : "Target", stat: "intellect",
      value: cs ? "1 nepřítel" : "1 enemy",
    },
  );
  if (params.effect === "dot") {
    rows.push({
      label: "DoT", stat: "damage",
      value: `${fmt(heroDmg * amount)}/s`,
    });
  }
  if (params.effect === "heal" || params.effect === "shield") {
    rows.push({
      label: params.effect === "heal" ? (cs ? "Léčení" : "Healing") : (cs ? "Štít" : "Shield"),
      stat: params.effect === "heal" ? "maxHp" : "shield",
      value: fmt(maxHp * amount),
    });
  }
  if (params.effect === "lifesteal") {
    rows.push({
      label: cs ? "Vysátí" : "Life steal", stat: "lifesteal",
      value: `≈${fmt(avgDamage * amount)} HP`,
    });
  }
  rows.push({
    label: cs ? "Odhad DPS" : "Estimated DPS", stat: "damage",
    value: `${fmt(dps)}/s`,
  });
  if (level >= 0) {
    const nextDamage = heroDmg * abilityMultAt(item, level + 1) * ultMult;
    rows.push({
      label: cs ? `Další úroveň +${level + 1}` : `Next level +${level + 1}`,
      stat: "intellect",
      value: fmt(nextDamage),
    });
  }
  return {
    rows, damage, avgDamage, dps, critChance,
    effectText: abilityEffectText(params, level, lang),
  };
}

/** Krátký souhrn do katalogového popisu (základní hodnoty bez úrovně). */
export function abilitySummaryText(
  item: AbilityItemLike, cooldown: number, lang: AbilityLang,
): string {
  const params = abilityParamsOf(item);
  const cs = lang === "cs";
  const parts = [
    `${multFmt(Math.max(0, item.value), lang)} ${cs ? "zásahu hrdiny" : "hero hit"}`,
    `CD ${secs(cooldown, lang)}`,
  ];
  if (params.hits > 1) parts.push(cs ? `${params.hits} zásahů` : `${params.hits} hits`);
  if (params.critBonus > 0) {
    parts.push(cs ? `+${pct(params.critBonus, lang)} kritu` : `+${pct(params.critBonus, lang)} crit`);
  }
  const effect = abilityEffectText(params, 0, lang);
  return parts.join(" · ") + (effect ? ". " + effect : ".");
}
