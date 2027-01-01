// Zobrazení statistik hrdiny (1.5.0): všech 20 statistik seskupených
// v charakteru i inventáři, každá s ikonou podle manuálu, aktuální
// hodnotou a hover/dlouhý stisk popiskem; klepnutí otevře popis
// statistiky (co dělá, co ovlivňuje, jak se počítá). Detail předmětu
// ukazuje přesné příspěvky předmětu a porovnání před/po nasazení.
import { useState } from "react";
import { fmt, hashSeed, type Lang } from "./data";
import {
  derived, itemStatContributions,
  type GameState, type HeroStatDef, type HeroStatId, type Item,
} from "./logic";
import {
  HERO_STAT_GROUPS, formatStatDelta, formatStatValue,
} from "./stats-defs";
import { PixelSprite } from "./sprites";
import { TipWrap } from "./action-ui";
import { InfoButton } from "./detail-format";

export function statName(def: HeroStatDef, lang: Lang): string {
  return lang === "cs" ? def.cs : def.en;
}
/** Krátký účel statistiky do UI (2.2.0): 3–5 slov. Plný popis
 * (descCs/descEn) patří jen do wiki a editoru. */
export function statDesc(def: HeroStatDef, lang: Lang): string {
  return lang === "cs" ? def.shortCs : def.shortEn;
}

/** Jedna statistika: ikona + název + hodnota, hover popisek, klepnutí
 * vybere statistiku pro popis pod mřížkou. */
function StatCell({
  def, value, lang, selected, onSelect, delta,
}: {
  def: HeroStatDef; value: number; lang: Lang;
  selected: boolean; onSelect: () => void;
  delta?: number;
}) {
  const name = statName(def, lang);
  const valueText = formatStatValue(def, value, lang, fmt);
  const deltaText = delta !== undefined && Math.abs(delta) > 1e-9
    ? formatStatDelta(def, delta, lang, fmt) : null;
  return (
    <TipWrap lang={lang} className="flex" tip={{
      title: `${name}: ${valueText}`,
      body: statDesc(def, lang),
      statusLine: deltaText
        ? (lang === "cs" ? `Po nasazení: ${deltaText}` : `After equipping: ${deltaText}`)
        : undefined,
      statusTone: delta !== undefined && delta < 0 ? "bad" : "ok",
    }}>
      <button type="button" aria-pressed={selected}
        data-editor={`heroStats:stat-${def.id}`}
        aria-label={`${name}: ${valueText}${deltaText ? ` (${deltaText})` : ""}`}
        title={`${name}: ${valueText}`}
        onClick={onSelect}
        className={`ui-btn flex min-h-[44px] w-full items-center gap-1.5 rounded-xl border-2 px-1.5 py-1 text-left ${
          selected ? "ui-selected border-[#43DCC2] bg-[#173A3A]" : "border-[#26384A] bg-[#131E2B]"
        }`}>
        <PixelSprite kind={def.icon} seed={hashSeed("stat-" + def.id)} size={26} alt="" />
        <span className="min-w-0 flex-1">
          <span className="block truncate text-[10px] font-bold leading-tight text-[#93A7BA]">
            {name}
          </span>
          <span className="block text-[12px] font-black leading-tight text-[#F3F6F8]">
            {valueText}
            {deltaText && (
              <span className={delta !== undefined && delta < 0
                ? "text-[#F06B78]" : "text-[#62D6A4]"}>
                {" "}{deltaText}
              </span>
            )}
          </span>
        </span>
        <span aria-hidden="true" className="shrink-0 text-[13px] font-black text-[#5D6C7A]">›</span>
      </button>
    </TipWrap>
  );
}

/** Všech 20 statistik hrdiny ve sloupcích podle skupin (2.5.0):
 * Atributy / Útok / Obrana a přežití / Ekonomika jako sloupce,
 * jednotné řádky ikona + název + hodnota. Klepnutí otevře zdroje
 * statistiky (onStatSelect), bez něj krátký účel pod sloupci. */
export function HeroStatsView({ s, lang, onStatSelect }: {
  s: GameState; lang: Lang;
  onStatSelect?: (id: HeroStatId) => void;
}) {
  const d = derived(s);
  const [selected, setSelected] = useState<HeroStatId | null>(null);
  const selDef = d.statDefs.find((x) => x.id === selected);
  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex items-center justify-between px-0.5">
        <span className="flex items-center gap-1 text-[11px] font-black uppercase tracking-wide text-[#93A7BA]">
          {lang === "cs" ? "Statistiky hrdiny" : "Hero statistics"}
          <InfoButton lang={lang}
            title={lang === "cs" ? "Statistiky hrdiny" : "Hero statistics"}
            kind="icon:sword"
            body={lang === "cs"
              ? "20 statistik ve 4 sloupcích: atributy, útok, obrana a přežití, ekonomika. Všechny jsou reálně zapojené do enginu.\n\nKlepnutí na statistiku ukáže všechny předměty, buffy, talenty a další zdroje, které ji mění, včetně hodnot. Ikonka (i) u statistiky otevře plný popis se vzorcem."
              : "20 statistics in 4 columns: attributes, attack, defense & survival, economy. All are really wired into the engine.\n\nTap a statistic to see every item, buff, talent and other source that changes it, with values. The (i) icon on a statistic opens the full description with the formula."} />
        </span>
        <span className="text-[10px] font-bold text-[#5D6C7A]">
          DPS {fmt(d.dps)} · {lang === "cs" ? "interval" : "interval"} {d.interval.toFixed(1)} s
        </span>
      </div>
      <div className="grid grid-cols-2 items-start gap-1.5 lg:grid-cols-4">
        {HERO_STAT_GROUPS.map((group) => (
          <section key={group.id} aria-label={lang === "cs" ? group.cs : group.en}
            className="rounded-2xl border border-[#26384A] bg-[#0D1420] p-1.5">
            <h3 className="px-1 pb-1 text-[11px] font-black uppercase tracking-wide text-[#43DCC2]">
              {lang === "cs" ? group.cs : group.en}
            </h3>
            <div className="flex flex-col gap-1">
              {d.statDefs.filter((def) => def.group === group.id).map((def) => (
                <StatCell key={def.id} def={def} value={d.stats[def.id]} lang={lang}
                  selected={selected === def.id}
                  onSelect={() => onStatSelect
                    ? onStatSelect(def.id)
                    : setSelected(selected === def.id ? null : def.id)} />
              ))}
            </div>
          </section>
        ))}
      </div>
      {!onStatSelect && selDef && (
        <div className="detail-in flex items-center gap-2 rounded-xl border-2 border-[#43DCC2] bg-[#173A3A] px-2.5 py-2"
          role="note" aria-label={statName(selDef, lang)}>
          <PixelSprite kind={selDef.icon} seed={hashSeed("stat-" + selDef.id)} size={28} alt="" />
          <span className="min-w-0 flex-1 text-[12px] font-bold leading-tight text-[#B8C5D1]">
            {statName(selDef, lang)} · {statDesc(selDef, lang)}
          </span>
          <b className="whitespace-nowrap text-right text-[14px] font-black tabular-nums">
            {formatStatValue(selDef, d.stats[selDef.id], lang, fmt)}
          </b>
          <InfoButton lang={lang} title={statName(selDef, lang)}
            kind={selDef.icon} seed={hashSeed("stat-" + selDef.id)}
            body={lang === "cs" ? selDef.descCs : selDef.descEn} />
        </div>
      )}
    </div>
  );
}

/** Mini přehled všech 20 statistik do batohu (2.8.0): jen ikona +
 * hodnota v minimální velikosti pro rychlé zobrazení; název a účel
 * v tooltipu/aria, plný detail na panelu Hrdina. */
export function HeroStatsMini({ s, lang }: { s: GameState; lang: Lang }) {
  const d = derived(s);
  return (
    <div className="w-full" role="group"
      aria-label={lang === "cs" ? "Všech 20 statistik" : "All 20 statistics"}>
      <div className="flex items-center justify-between px-0.5 pb-1">
        <span className="text-[10px] font-black uppercase tracking-wide text-[#93A7BA]">
          {lang === "cs" ? "Statistiky" : "Statistics"}
        </span>
        <span className="text-[10px] font-bold text-[#5D6C7A]">
          DPS {fmt(d.dps)}
        </span>
      </div>
      <div className="grid grid-cols-4 gap-1">
        {d.statDefs.map((def) => {
          const name = statName(def, lang);
          const valueText = formatStatValue(def, d.stats[def.id], lang, fmt);
          return (
            <TipWrap key={def.id} lang={lang} className="flex" tip={{
              title: `${name}: ${valueText}`,
              body: statDesc(def, lang),
            }}>
              <span data-editor={`heroStats:stat-${def.id}`}
                role="note" aria-label={`${name}: ${valueText}`}
                title={`${name}: ${valueText}`}
                className="flex w-full flex-col items-center gap-0 rounded-lg border border-[#1E2F42] bg-[#0D1420] px-0.5 py-1">
                <PixelSprite kind={def.icon} seed={hashSeed("stat-" + def.id)} size={20} alt="" />
                <b className="max-w-full truncate text-[10.5px] font-black leading-tight tabular-nums text-[#F3F6F8]">
                  {valueText}
                </b>
              </span>
            </TipWrap>
          );
        })}
      </div>
    </div>
  );
}

const SOURCE_LABELS: Record<string, { cs: string; en: string }> = {
  base: { cs: "základ slotu", en: "slot base" },
  affix: { cs: "affix", en: "affix" },
  gem: { cs: "gem", en: "gem" },
  effect: { cs: "unikátní efekt", en: "unique effect" },
  rarity: { cs: "ozvěnová vzácnost", en: "echo rarity" },
};

/** Přesné statistiky, které předmět ovlivňuje a o kolik (1.5.0):
 * základ slotu, affixy, gem i unikátní efekt. Klepnutí/hover na řádek
 * ukáže popis statistiky. */
export function ItemStatList({ s, lang, item }: {
  s: GameState; lang: Lang; item: Item;
}) {
  const d = derived(s);
  const contributions = itemStatContributions(item);
  const [selected, setSelected] = useState<HeroStatId | null>(null);
  const selDef = d.statDefs.find((x) => x.id === selected);
  return (
    <div className="mt-2">
      <div className="px-0.5 pb-1 text-[11px] font-black uppercase tracking-wide text-[#93A7BA]">
        {lang === "cs" ? "Ovlivněné statistiky" : "Affected statistics"}
      </div>
      <div className="grid gap-1"
        style={{ gridTemplateColumns: "repeat(auto-fit, minmax(148px, 1fr))" }}>
        {contributions.map((c, i) => {
          const def = d.statDefs.find((x) => x.id === c.stat)!;
          const name = statName(def, lang);
          const amountText = c.display === "percent"
            ? formatStatDelta({ ...def, format: "percent" }, c.amount, lang, fmt)
            : formatStatDelta(def, c.amount, lang, fmt);
          const sources = c.sources
            .map((src) => SOURCE_LABELS[src]?.[lang] ?? src).join(" + ");
          return (
            <TipWrap key={c.stat + c.display + i} lang={lang} className="flex" tip={{
              title: `${name} ${amountText}`,
              body: statDesc(def, lang),
              statusLine: sources,
            }}>
              <button type="button"
                aria-label={`${name} ${amountText} (${sources})`}
                title={`${name} ${amountText}`}
                aria-pressed={selected === c.stat}
                onClick={() => setSelected(selected === c.stat ? null : c.stat)}
                className={`ui-btn flex min-h-[44px] w-full items-center gap-2 rounded-lg border px-2 py-1 text-left ${
                  selected === c.stat
                    ? "ui-selected border-[#43DCC2] bg-[#173A3A]"
                    : "border-[#1E2F42] bg-[#0D1420]"
                }`}>
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-[#131E2B]">
                  <PixelSprite kind={def.icon} seed={hashSeed("stat-" + def.id)} size={22} alt="" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[9.5px] font-black uppercase tracking-wide text-[#8496A8]">{name}</span>
                  <b className="block whitespace-nowrap text-[12.5px] font-black leading-tight tabular-nums text-[#62D6A4]">{amountText}</b>
                  <span className="block truncate text-[9px] font-bold leading-tight text-[#5D6C7A]">
                    {sources}
                  </span>
                </span>
              </button>
            </TipWrap>
          );
        })}
      </div>
      {selDef && (
        <div className="detail-in mt-1 flex items-center gap-2 rounded-lg bg-[#0D1420] px-2 py-1.5 text-[11.5px] leading-snug text-[#B8C5D1]">
          <span className="min-w-0 flex-1">
            <b>{statName(selDef, lang)}:</b> {statDesc(selDef, lang)}
          </span>
          <InfoButton lang={lang} title={statName(selDef, lang)}
            kind={selDef.icon} seed={hashSeed("stat-" + selDef.id)}
            body={lang === "cs" ? selDef.descCs : selDef.descEn} />
        </div>
      )}
    </div>
  );
}

/** Porovnání celkových statistik před/po nasazení předmětu:
 * jen statistiky, které se změní, s rozdílem +/− barevně. */
export function EquipCompare({ s, lang, item }: {
  s: GameState; lang: Lang; item: Item;
}) {
  const equippedItem = s.equipped[item.slot];
  if (equippedItem?.uid === item.uid) return null;
  const before = derived(s);
  const after = derived({
    ...s,
    equipped: { ...s.equipped, [item.slot]: item },
  });
  const rows = before.statDefs
    .map((def) => ({
      def,
      from: before.stats[def.id],
      to: after.stats[def.id],
      delta: after.stats[def.id] - before.stats[def.id],
    }))
    .filter((r) => Math.abs(r.delta) > Math.max(1e-9, Math.abs(r.from) * 0.0005));
  if (!rows.length) return null;
  return (
    <div className="mt-2 rounded-xl border border-[#26384A] bg-[#0D1420] px-2 py-1.5">
      <div className="pb-1 text-[11px] font-black uppercase tracking-wide text-[#93A7BA]">
        {lang === "cs"
          ? "Celkové statistiky po nasazení"
          : "Total statistics after equipping"}
        {equippedItem && (
          <span className="normal-case text-[#5D6C7A]">
            {" "}({lang === "cs" ? "proti nasazenému kusu" : "vs equipped piece"})
          </span>
        )}
      </div>
      <div className="grid gap-0.5">
        {rows.map(({ def, from, to, delta }) => {
          const name = statName(def, lang);
          const deltaText = formatStatDelta(def, delta, lang, fmt);
          return (
            <TipWrap key={def.id} lang={lang} className="flex" tip={{
              title: `${name}: ${formatStatValue(def, from, lang, fmt)} → ${formatStatValue(def, to, lang, fmt)}`,
              body: statDesc(def, lang),
              statusLine: deltaText,
              statusTone: delta < 0 ? "bad" : "ok",
            }}>
              <div className="flex min-h-[30px] w-full items-center gap-2 rounded-lg bg-[#131E2B] px-2 py-0.5"
                aria-label={`${name}: ${formatStatValue(def, from, lang, fmt)} → ${formatStatValue(def, to, lang, fmt)} (${deltaText})`}>
                <PixelSprite kind={def.icon} seed={hashSeed("stat-" + def.id)} size={20} alt="" />
                <span className="min-w-0 flex-1 truncate text-[11.5px] font-bold">{name}</span>
                <span className="whitespace-nowrap text-[11.5px] font-bold text-[#93A7BA]">
                  {formatStatValue(def, from, lang, fmt)} →{" "}
                  <b className="text-[#F3F6F8]">{formatStatValue(def, to, lang, fmt)}</b>
                </span>
                <b className={`min-w-[52px] whitespace-nowrap text-right text-[12px] font-black ${
                  delta < 0 ? "text-[#F06B78]" : "text-[#62D6A4]"}`}>
                  {deltaText}
                </b>
              </div>
            </TipWrap>
          );
        })}
      </div>
    </div>
  );
}
