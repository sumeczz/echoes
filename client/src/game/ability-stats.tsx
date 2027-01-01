// Zobrazení schopnosti v pevném formátu (2.7.0 „Jednoduše a
// jasně“), všude ve stejném pořadí a na stejném místě:
//   1. ikona v kruhu + název
//   2. meta řádek: jen cooldown
//   3. jedna věta, co schopnost dělá
//   4. efekt jako barevný čip (pokud ho schopnost má)
//   5. přesně 4 dlaždice: Poškození (min–max), Cooldown,
//      Kritická šance (jen výsledné %), Efekt nebo Cíl
// Další úroveň a cena vylepšení jsou jen v detailu (ne v hoveru),
// štítky „Proti“ jen v detailu. Rozpad kritu a vysvětlení, co
// určuje sílu schopnosti, je pod ikonkou (i) – každá informace
// na vlastním řádku. Interní kódy se hráči nikdy nezobrazují.
import { fmt, hashSeed, type CatalogItem, type Lang } from "./data";
import {
  abilityCastSec, abilityCooldownSec, abilityUpgradeCost, catalogsOf,
  derived, type GameState,
} from "./logic";
import {
  abilityParamsOf, abilityStats, isUltimateId, parseAbilityId,
} from "./ability-defs";
import type { TipContent } from "./action-ui";
import {
  CardMeta, EffectChip, RingIcon, ShortDesc, StatTiles, VersusChips,
  type DetailRow,
} from "./detail-format";
import { abilityVersus } from "./versus";
import { statDesc, statName } from "./stats-ui";

const EFFECT_STAT: Record<string, string> = {
  dot: "damage", slow: "attackSpeed", stun: "attackSpeed",
  vuln: "damage", weaken: "defense", shield: "shield",
  heal: "maxHp", buffDmg: "damage", buffClick: "tapPower",
  echoBuff: "damage", lifesteal: "lifesteal", execute: "critDamage",
  comboCharge: "tapPower", cdRefund: "cooldownReduction",
  sacrifice: "maxHp", none: "intellect",
};

function computeStats(s: GameState, lang: Lang, item: CatalogItem, level?: number) {
  const d = derived(s);
  const ult = isUltimateId(item.id);
  const lvl = level ?? (s.abilityLevels[item.id] ?? 0);
  const cooldown = ult ? d.ultCooldown : abilityCooldownSec(s, item);
  const stats = abilityStats({
    item, level: lvl, heroDmg: d.dmg * d.abilityMult, maxHp: d.maxHp,
    crit: d.crit, critMult: d.critMult,
    cooldown,
    castSec: abilityCastSec(s, item),
    ultMult: ult ? d.ultMult : 1,
    lang, fmt,
  });
  return { d, ult, lvl, cooldown, stats };
}


const EFFECT_COLOR: Record<string, string> = {
  dot: "#8ACB69", slow: "#75B9F2", stun: "#F2B84B", vuln: "#EF7B91",
  weaken: "#B8C5D1", shield: "#75B9F2", heal: "#62D6A4",
  buffDmg: "#F08A45", buffClick: "#43DCC2", echoBuff: "#A98AF4",
  lifesteal: "#F06B78", execute: "#F06B78", comboCharge: "#43DCC2",
  cdRefund: "#43DCC2", sacrifice: "#EF7B91", none: "#93A7BA",
};

function num(v: number, cs: boolean): string {
  const t = (Math.round(v * 100) / 100).toString();
  return cs ? t.replace(".", ",") : t;
}

/** Meta řádek pod názvem (2.7.0): jen cooldown, žádná řada čísel. */
export function abilityMeta(
  s: GameState, lang: Lang, item: CatalogItem, level?: number,
): string {
  const cs = lang === "cs";
  const { cooldown, ult } = computeStats(s, lang, item, level);
  return `${ult ? (cs ? "Ultimátka · " : "Ultimate · ") : ""}Cooldown ${num(cooldown, cs)} s`;
}

/** Podrobnosti pod ikonkou (i): každá informace samostatně na
 * vlastním řádku, srozumitelně a bez řad čísel (2.7.0). */
export function abilityInfoBody(
  s: GameState, lang: Lang, item: CatalogItem, level?: number,
): string {
  const cs = lang === "cs";
  const { d, cooldown, stats } = computeStats(s, lang, item, level);
  const params = abilityParamsOf(item);
  const pctOf = (v: number) => num(Math.round(v * 1000) / 10, cs) + " %";
  const lines = [
    shortDescOf(lang, item),
    cs
      ? `Poškození: ${fmt(stats.damage)}.`
      : `Damage: ${fmt(stats.damage)}.`,
    cs
      ? `Kritický zásah: ${fmt(stats.damage * d.critMult)}.`
      : `Critical hit: ${fmt(stats.damage * d.critMult)}.`,
    cs
      ? `Šanci na kritický zásah máš ${pctOf(d.crit)}.`
      : `Your critical chance is ${pctOf(d.crit)}.`,
  ];
  if (params.critBonus > 0) {
    lines.push(cs
      ? `Tato schopnost k ní přidává ${pctOf(params.critBonus)}.`
      : `This ability adds ${pctOf(params.critBonus)} to it.`);
    lines.push(cs
      ? `Celkem tedy ${pctOf(stats.critChance)}.`
      : `That makes ${pctOf(stats.critChance)} in total.`);
  }
  lines.push(cs
    ? "Sílu schopnosti určuje tvůj zásah."
    : "Your own hit determines the ability's strength.");
  lines.push(cs
    ? "Inteligence ji dál zvyšuje."
    : "Intellect increases it further.");
  lines.push(cs
    ? `Cooldown ${num(cooldown, cs)} s běží jen při aktivní hře.`
    : `The ${num(cooldown, cs)}s cooldown runs only during active play.`);
  return lines.join("\n");
}

/** Pevné 4 dlaždice běžné schopnosti (2.7.0), vždy stejné
 * pořadí: Poškození, Cooldown, Kritická šance, Efekt/Cíl.
 * Každá dlaždice = ikona + název + právě jedna hodnota. */
function tilesOf(
  s: GameState, lang: Lang, item: CatalogItem,
  level: number | undefined,
): DetailRow[] {
  const cs = lang === "cs";
  const { d, cooldown, stats } = computeStats(s, lang, item, level);
  const pctOf = (v: number) => num(Math.round(v * 1000) / 10, cs) + " %";
  const tiles: DetailRow[] = [
    {
      icon: "icon:sword", iconSeed: hashSeed("dmg"),
      label: cs ? "Poškození" : "Damage",
      value: `${fmt(stats.damage)}–${fmt(stats.damage * d.critMult)}`,
      valueColor: "#F2B84B",
      title: cs
        ? "Menší číslo = zásah bez kritu. Větší číslo = kritický zásah."
        : "Smaller number = non-crit hit. Larger number = critical hit.",
    },
    {
      icon: "icon:cooldown", iconSeed: hashSeed("stat-cooldownReduction"),
      label: "Cooldown",
      value: `${num(cooldown, cs)} s`,
      title: cs
        ? "Jak dlouho po použití schopnost odpočívá."
        : "How long the ability rests after use.",
    },
    {
      icon: "icon:crit", iconSeed: hashSeed("stat-critChance"),
      label: cs ? "Kritická šance" : "Crit chance",
      value: pctOf(stats.critChance),
      title: cs
        ? "Šance, že zásah bude kritický. Rozpad najdeš pod (i)."
        : "Chance the hit is critical. Breakdown is under (i).",
    },
  ];
  // Čtvrtá dlaždice: efekt schopnosti, jinak její cíl.
  const effectRow = stats.rows.find((r) =>
    ["DoT", "Léčení", "Healing", "Štít", "Shield", "Vysátí", "Life steal", "Zásahy", "Hits"].includes(r.label));
  const targetRow = stats.rows.find((r) => r.label === "Cíl" || r.label === "Target");
  const fourth = effectRow ?? targetRow;
  if (fourth) {
    const def = d.statDefs.find((x) => x.id === fourth.stat);
    tiles.push({
      icon: def?.icon, iconSeed: def ? hashSeed("stat-" + def.id) : undefined,
      label: fourth.label, value: fourth.value,
      title: def ? `${statName(def, lang)} – ${statDesc(def, lang)}` : undefined,
    });
  }
  return tiles;
}

/** Dlaždice vylepšení – jen v detailu, nikdy v hoveru (2.7.0). */
function upgradeTilesOf(
  s: GameState, lang: Lang, item: CatalogItem,
  level: number | undefined,
): DetailRow[] {
  const cs = lang === "cs";
  if (!parseAbilityId(item.id)) return [];
  const { lvl, stats } = computeStats(s, lang, item, level);
  const next = stats.rows.find((r) =>
    r.label.startsWith("Další úroveň") || r.label.startsWith("Next level"));
  const tiles: DetailRow[] = [];
  if (next) {
    tiles.push({
      icon: "action:upgrade", iconSeed: hashSeed("stat-intellect"),
      label: next.label, value: next.value,
    });
  }
  tiles.push({
    icon: "currency:gold", iconSeed: hashSeed("gold"),
    label: cs ? "Cena vylepšení" : "Upgrade cost",
    value: fmt(abilityUpgradeCost(s, lvl)),
    valueColor: "#F2B84B",
  });
  return tiles;
}

/** Min–max poškození: min = zásah bez kritu, max = kritický zásah. */
export function abilityDmgRange(
  s: GameState, item: CatalogItem, level?: number,
): { min: number; max: number; cooldown: number; lvl: number } {
  const { d, cooldown, lvl, stats } = computeStats(s, "cs", item, level);
  return {
    min: stats.damage, max: stats.damage * d.critMult, cooldown, lvl,
  };
}


/** Krátká věta popisu podle efektu (2.4.0): katalogový popis
 * schopnosti je číselný souhrn, který už ukazuje meta řádek,
 * čip a dlaždice — věta říká, k čemu schopnost je. */
const EFFECT_SENTENCE: Record<string, [string, string]> = {
  dot: ["Nepřítel krvácí/hoří i po zásahu.", "The enemy keeps burning/bleeding after the hit."],
  slow: ["Zpomalí nepřítele a získá čas.", "Slows the enemy and buys time."],
  stun: ["Omráčí nepřítele a přeruší jeho útok.", "Stuns the enemy and interrupts its attack."],
  vuln: ["Nepřítel pak dostává větší poškození.", "The enemy then takes more damage."],
  weaken: ["Oslabí útok nepřítele.", "Weakens the enemy attack."],
  shield: ["Štít pohltí další poškození.", "A shield absorbs incoming damage."],
  heal: ["Vyléčí hrdinu a menší zásah na nepřítele.", "Heals the hero with a smaller hit on the enemy."],
  buffDmg: ["Na chvíli zvýší poškození hrdiny.", "Briefly raises hero damage."],
  buffClick: ["Na chvíli posílí klepání.", "Briefly empowers tapping."],
  echoBuff: ["Posílí ozvěny družiny.", "Empowers the party echoes."],
  lifesteal: ["Část poškození se vrátí jako životy.", "Part of the damage returns as health."],
  execute: ["Doražení oslabeného nepřítele.", "Finishes a weakened enemy."],
  comboCharge: ["Nabije combo bar klepání.", "Charges the tap combo bar."],
  cdRefund: ["Vrátí část cooldownů schopností.", "Refunds part of ability cooldowns."],
  sacrifice: ["Obětuje životy za velký zásah.", "Sacrifices health for a huge hit."],
  none: ["Přímý těžký zásah na nepřítele.", "A direct heavy hit on the enemy."],
};

function shortDescOf(lang: Lang, item: CatalogItem): string {
  const cs = lang === "cs";
  const desc = cs ? item.descCs : item.descEn;
  if (desc && !desc.startsWith("×")) return desc;
  const params = abilityParamsOf(item);
  const pair = EFFECT_SENTENCE[params.effect] ?? EFFECT_SENTENCE.none!;
  return cs ? pair[0] : pair[1];
}

/** Hover tooltip schopnosti v jednotném vizuálním formátu (2.4.0):
 * ikona v kruhu + název, meta řádek, krátká věta, čip efektu,
 * dlaždice statistik a štítky „proti komu vhodné“. */
export function abilityTip(
  s: GameState, lang: Lang, item: CatalogItem, level?: number,
): TipContent {
  const cs = lang === "cs";
  const { d, lvl, stats } = computeStats(s, lang, item, level);
  const params = abilityParamsOf(item);
  const effectStat = d.statDefs.find(
    (x) => x.id === EFFECT_STAT[params.effect]);
  return {
    title: (cs ? item.nameCs : item.nameEn) + (lvl > 0 ? ` +${lvl}` : ""),
    iconKind: item.kind, iconSeed: item.seed, ring: true,
    meta: abilityMeta(s, lang, item, level),
    body: shortDescOf(lang, item),
    chip: stats.effectText ? {
      icon: effectStat?.icon,
      seed: effectStat ? hashSeed("stat-" + effectStat.id) : item.seed,
      text: stats.effectText,
      color: EFFECT_COLOR[params.effect] ?? "#62D6A4",
    } : undefined,
    tiles: tilesOf(s, lang, item, level),
  };
}

export function AbilityStatsView({ s, lang, item, level, compact, header }: {
  s: GameState;
  lang: Lang;
  item: CatalogItem;
  /** úroveň vylepšení; výchozí z savu */
  level?: number;
  compact?: boolean;
  /** vykresli i hlavičku ikona v kruhu + název (dílna) */
  header?: boolean;
}) {
  const cs = lang === "cs";
  const { d, lvl, cooldown, stats } = computeStats(s, lang, item, level);
  const params = abilityParamsOf(item);
  const effectStat = d.statDefs.find(
    (x) => x.id === EFFECT_STAT[params.effect]);
  const name = (cs ? item.nameCs : item.nameEn) + (lvl > 0 ? ` +${lvl}` : "");

  return (
    <div>
      {header ? (
        <div className="flex items-center gap-2.5">
          <RingIcon kind={item.kind} seed={item.seed} size={48} alt={name} />
          <div className="min-w-0 flex-1">
            <b className="block text-[14px] font-black leading-tight">{name}</b>
            <CardMeta text={abilityMeta(s, lang, item, level)} />
          </div>
        </div>
      ) : (
        <CardMeta text={abilityMeta(s, lang, item, level)} />
      )}
      <ShortDesc text={shortDescOf(lang, item)} />
      {stats.effectText && (
        <EffectChip
          icon={effectStat?.icon}
          seed={effectStat ? hashSeed("stat-" + effectStat.id) : item.seed}
          text={stats.effectText}
          color={EFFECT_COLOR[params.effect] ?? "#62D6A4"} />
      )}
      <StatTiles tiles={tilesOf(s, lang, item, level)} />
      {!compact && (
        <StatTiles tiles={upgradeTilesOf(s, lang, item, level)}
          heading={cs ? "Vylepšení" : "Upgrade"} />
      )}
      {!compact && (
        <VersusChips chips={abilityVersus(params, item.value, cooldown)}
          lang={lang} />
      )}
    </div>
  );
}

/** Schopnosti + ultimátka třídy z katalogu (pořadí ab0–ab3, ult). */
export function classAbilities(s: GameState, classId: string): CatalogItem[] {
  const all = catalogsOf(s).abilities ?? [];
  const ordered: CatalogItem[] = [];
  for (let i = 0; i < 4; i++) {
    const item = all.find((a) => a.id === `${classId}-ab${i}`);
    if (item) ordered.push(item);
  }
  const ult = all.find((a) => a.id === `${classId}-ult`);
  if (ult) ordered.push(ult);
  return ordered;
}
