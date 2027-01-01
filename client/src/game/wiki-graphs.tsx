// Grafy ve wiki (2.8.0): všechny hodnoty se počítají funkcemi
// enginu z aktuálních dat (vč. úprav z editoru), žádné ručně
// psané řady. Sloupce jsou divy (žádné SVG), logaritmické měřítko
// tam, kde hodnoty rostou exponenciálně – popisek to vždy říká.
import { fmt, RARITIES, type Lang } from "./data";
import {
  abilityUpgradeCost, enemyStats, xpForLevel, type GameState,
} from "./logic";
import { COMBO_THRESHOLDS } from "./progression-defs";
import { CRAFT_QUALITIES } from "./workshop-defs";

interface Bar { label: string; value: number; color: string; text: string }

function BarChart({ title, note, bars, log }: {
  title: string; note: string; bars: Bar[]; log?: boolean;
}) {
  const max = Math.max(...bars.map((b) => b.value), 1);
  const height = (v: number) => log
    ? Math.max(3, (Math.log10(Math.max(1, v)) / Math.log10(Math.max(10, max))) * 100)
    : Math.max(2, (v / max) * 100);
  return (
    <section className="rounded-3xl border-2 border-[#1A2939] bg-[#131E2B] p-4"
      aria-label={title}>
      <h3 className="text-[14.5px] font-black leading-snug">{title}</h3>
      <p className="pt-0.5 text-[11.5px] leading-snug text-[#93A7BA]">{note}</p>
      <div className="flex h-[150px] items-end gap-1 pt-3" role="img"
        aria-label={bars.map((b) => `${b.label}: ${b.text}`).join(", ")}>
        {bars.map((b) => (
          <div key={b.label} className="flex min-w-0 flex-1 flex-col items-center justify-end gap-1 self-stretch">
            <span className="max-w-full truncate text-[9px] font-black tabular-nums text-[#B8C5D1]"
              title={`${b.label}: ${b.text}`}>{b.text}</span>
            <span className="w-full rounded-t-md" aria-hidden="true"
              style={{ height: `${height(b.value)}%`, background: b.color, minHeight: 3 }} />
            <span className="max-w-full truncate text-[9px] font-bold text-[#8496A8]"
              title={b.label}>{b.label}</span>
          </div>
        ))}
      </div>
    </section>
  );
}

const COLORS = ["#43DCC2", "#75B9F2", "#A98AF4", "#F2B84B", "#EF7B91", "#62D6A4"];

/** Grafy progrese a šancí pro wiki (2.8.0). */
export function WikiGraphs({ s, lang }: { s: GameState; lang: Lang }) {
  const cs = lang === "cs";
  const xpBars: Bar[] = Array.from({ length: 20 }, (_, i) => ({
    label: String(i + 1), value: xpForLevel(i + 1),
    color: COLORS[i % COLORS.length]!, text: fmt(xpForLevel(i + 1)),
  }));
  const zoneBars: Bar[] = Array.from({ length: 12 }, (_, i) => {
    const hp = enemyStats({ ...s, zone: i + 1, killsInZone: 0 }, false, false).hp;
    return {
      label: String(i + 1), value: hp,
      color: COLORS[i % COLORS.length]!, text: fmt(hp),
    };
  });
  const comboBars: Bar[] = COMBO_THRESHOLDS.map((pts, i) => ({
    label: `Lv${i + 1}`, value: Math.max(1, pts),
    color: i === 9 ? "#F2B84B" : "#43DCC2",
    text: fmt(pts),
  }));
  const costState = { ...s, highestZone: 1 };
  const costBars: Bar[] = Array.from({ length: 11 }, (_, lvl) => ({
    label: `+${lvl}`, value: abilityUpgradeCost(costState, lvl),
    color: COLORS[lvl % COLORS.length]!,
    text: fmt(abilityUpgradeCost(costState, lvl)),
  }));
  // Základní šance vzácnosti lootu z enginu (genItem): hod 0–1,
  // prahy 0,006 / 0,035 / 0,13 / 0,38; Štěstí hod posouvá k lepším.
  const lootOdds = [0.62, 0.25, 0.095, 0.029, 0.006];
  const lootBars: Bar[] = RARITIES.map((r, i) => ({
    label: cs ? r.cs : r.en, value: (lootOdds[i] ?? 0) * 100,
    color: r.color,
    text: `${((lootOdds[i] ?? 0) * 100).toFixed(1).replace(".", cs ? "," : ".")} %`,
  }));
  const craftBars: Bar[] = CRAFT_QUALITIES.flatMap((q) =>
    RARITIES.map((r, i) => ({
      label: `${cs ? q.nameCs.split(" ")[0] : q.nameEn.split(" ")[0]} ${cs ? r.cs : r.en}`,
      value: (q.odds[i] ?? 0) * 100, color: r.color,
      text: `${Math.round((q.odds[i] ?? 0) * 100)} %`,
    })).filter((b) => b.value > 0));

  return (
    <div className="pt-4">
      <h2 className="text-[20px] font-black">
        {cs ? "Grafy progrese a šancí" : "Progression and chance charts"}
      </h2>
      <p className="pt-1 text-[12.5px] leading-snug text-[#93A7BA]">
        {cs
          ? "Všechny grafy se počítají z dat hry a enginu, takže sedí i po úpravách v editoru. U exponenciálních řad je měřítko logaritmické."
          : "All charts are computed from game data and the engine, so they stay correct after editor changes. Exponential series use a logarithmic scale."}
      </p>
      <div className="grid gap-3 pt-3 lg:grid-cols-2">
        <BarChart log
          title={cs ? "Zkušenosti na další úroveň (Lv 1–20)" : "XP to next level (Lv 1–20)"}
          note={cs ? "Kolik XP potřebuješ na povýšení. Logaritmické měřítko."
            : "XP needed to level up. Logarithmic scale."}
          bars={xpBars} />
        <BarChart log
          title={cs ? "Životy běžného nepřítele podle zóny (1–12)" : "Normal enemy HP by zone (1–12)"}
          note={cs ? "První nepřítel zóny bez mutace. Logaritmické měřítko."
            : "First enemy of the zone, no mutation. Logarithmic scale."}
          bars={zoneBars} />
        <BarChart log
          title={cs ? "Combo Points na level (Lv 10 = 10 000)" : "Combo Points per level (Lv 10 = 10,000)"}
          note={cs
            ? "Prahy combo levelů. Po 4 s bez klepnutí body klesají 5 bodů/s. Logaritmické měřítko."
            : "Combo level thresholds. After 4s without tapping, points decay by 5/s. Logarithmic scale."}
          bars={comboBars} />
        <BarChart log
          title={cs ? "Cena vylepšení schopnosti (zóna 1)" : "Ability upgrade cost (zone 1)"}
          note={cs ? "Zlato za další úroveň schopnosti. Logaritmické měřítko."
            : "Gold for the next ability level. Logarithmic scale."}
          bars={costBars} />
        <BarChart
          title={cs ? "Šance vzácnosti lootu" : "Loot rarity chances"}
          note={cs
            ? "Základní hod vzácnosti. Štěstí ho posouvá k lepším kusům; elity a bossové mají loot častěji."
            : "Base rarity roll. Luck shifts it toward better pieces; elites and bosses drop loot more often."}
          bars={lootBars} />
        <BarChart
          title={cs ? "Šance vzácnosti při craftingu" : "Crafting rarity chances"}
          note={cs
            ? "Podle kvality ingrediencí (běžné / vzácné / epické). Barva = vzácnost výsledku."
            : "By ingredient quality (standard / rare / epic). Colour = result rarity."}
          bars={craftBars} />
      </div>
    </div>
  );
}
