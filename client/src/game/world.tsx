// Svět hry (2.6.0): detail cenností (kde získat / kde utratit),
// bohatý panel zóny (nepřátelé, efekty, loot, materiály, boss,
// frakce, odměny) a grafická mapa světa s volbou další cesty.
// Vše z dat enginu – žádná smyšlená geografie ani zdroje.
import { useState } from "react";
import {
  MUTATIONS, ZONE_DEFS, fmt, hashSeed, type Lang,
} from "./data";
import {
  catalogsOf, derived, enemyStats, factionRank, factionRankName,
  factionRepOf, killRewards, mutationForZone, spawnParamsOf,
  type GameState,
} from "./logic";
import { ENEMY_ARCHETYPES, SPECIAL_ENEMIES, ZONE_SPAWN_RULES } from "./rules-defs";
import { FACTION_BY_ZONE } from "./living-defs";
import { MATERIALS } from "./workshop-defs";
import { isUnlocked } from "./unlocks";
import { PixelSprite } from "./sprites";
import { ActionButton, TipWrap } from "./action-ui";
import { t } from "./i18n";

type Row = { icon: string; cs: string; en: string; valueCs?: string; valueEn?: string };

/** Skutečné zdroje a utrácení měn podle enginu (2.6.0). */
const CURRENCY_SOURCES: Record<string, { gain: Row[]; spend: Row[] }> = {
  gold: {
    gain: [
      { icon: "icon:sword", cs: "Nepřátelé v zónách", en: "Enemies in zones", valueCs: "roste se zónou", valueEn: "scales with zone" },
      { icon: "icon:boss", cs: "Boss a elita", en: "Boss and elite", valueCs: "násobná odměna", valueEn: "multiplied reward" },
      { icon: "icon:expedition", cs: "Expedice ozvěn", en: "Echo expeditions" },
      { icon: "icon:bag", cs: "Prodej předmětů", en: "Selling items" },
    ],
    spend: [
      { icon: "icon:hero", cs: "Vylepšení hrdiny", en: "Hero upgrades" },
      { icon: "icon:ability", cs: "Vylepšení schopností", en: "Ability upgrades" },
      { icon: "icon:gold", cs: "Tržiště (obchod)", en: "Marketplace (shop)" },
      { icon: "action:craft", cs: "Crafting", en: "Crafting" },
    ],
  },
  dust: {
    gain: [
      { icon: "action:salvage", cs: "Rozebrání lootu", en: "Salvaging loot" },
      { icon: "icon:gold", cs: "Tržiště za zlato", en: "Marketplace for gold" },
      { icon: "icon:expedition", cs: "Expedice ozvěn", en: "Echo expeditions" },
    ],
    spend: [
      { icon: "action:forge", cs: "Kovárna (+1…+10)", en: "Forge (+1…+10)" },
      { icon: "action:craft", cs: "Crafting", en: "Crafting" },
    ],
  },
  crystals: {
    gain: [
      { icon: "icon:boss", cs: "Bossové zón", en: "Zone bosses" },
      { icon: "icon:gold", cs: "Tržiště za zlato", en: "Marketplace for gold" },
    ],
    spend: [
      { icon: "action:reforge", cs: "Překování affixů", en: "Reforging affixes" },
      { icon: "action:forge", cs: "Ochrana kovárny od +5", en: "Forge protection from +5" },
    ],
  },
  shards: {
    gain: [
      { icon: "icon:prestige", cs: "Prestige běhu", en: "Run prestige", valueCs: "od zóny 5", valueEn: "from zone 5" },
      { icon: "icon:trophy", cs: "Achievementy", en: "Achievements" },
    ],
    spend: [
      { icon: "icon:constellation", cs: "Uzly souhvězdí", en: "Constellation nodes" },
    ],
  },
  cores: {
    gain: [
      { icon: "icon:eclipse", cs: "Zatmění", en: "Eclipse", valueCs: "po 10 prestige", valueEn: "after 10 prestiges" },
    ],
    spend: [
      { icon: "icon:dawn", cs: "Rozbřesk", en: "Daybreak", valueCs: "5 jader", valueEn: "5 cores" },
    ],
  },
  echoShards: {
    gain: [
      { icon: "icon:boss", cs: "Bossové a speciální nepřátelé", en: "Bosses and special enemies" },
      { icon: "icon:tower", cs: "Věž ozvěn a výzvy", en: "Echo Tower and challenges" },
      { icon: "icon:expedition", cs: "Expedice ozvěn", en: "Echo expeditions" },
      { icon: "icon:gold", cs: "Tržiště za zlato", en: "Marketplace for gold" },
    ],
    spend: [
      { icon: "icon:echoes", cs: "Vylepšení ozvěn", en: "Echo upgrades" },
    ],
  },
  dawnCrystals: {
    gain: [
      { icon: "icon:dawn", cs: "Rozbřesk", en: "Daybreak" },
    ],
    spend: [
      { icon: "icon:dawn", cs: "Strom úsvitu (navždy)", en: "Dawn Tree (forever)" },
    ],
  },
  sparks: {
    gain: [
      { icon: "icon:hand", cs: "Aktivní klepání", en: "Active tapping", valueCs: "1 / 20 klepnutí", valueEn: "1 / 20 taps" },
      { icon: "icon:combo", cs: "Povýšení comba", en: "Combo level-up", valueCs: "5× nový level", valueEn: "5× new level" },
    ],
    spend: [
      { icon: "icon:clickTree", cs: "Strom klikání", en: "Click Tree" },
    ],
  },
  essence: {
    gain: [
      { icon: "icon:elite", cs: "Elita", en: "Elite", valueCs: "+2", valueEn: "+2" },
      { icon: "icon:boss", cs: "Boss", en: "Boss", valueCs: "+6", valueEn: "+6" },
      { icon: "action:salvage", cs: "Rozebrání vlastní schopnosti", en: "Dismantling a custom ability", valueCs: "zpět 60 %", valueEn: "60% back" },
    ],
    spend: [
      { icon: "action:workshop-create", cs: "Tvorba vlastní schopnosti", en: "Creating a custom ability" },
    ],
  },
};

export function currencyAmount(s: GameState, id: string): number {
  switch (id) {
    case "gold": return s.gold;
    case "dust": return s.dust;
    case "crystals": return s.crystals;
    case "shards": return s.shards;
    case "cores": return s.cores;
    case "echoShards": return s.echoShards;
    case "dawnCrystals": return s.dawnCrystals;
    case "sparks": return s.clickTree.sparks;
    case "essence": return s.workshop.essence;
    default: {
      const idx = MATERIALS.findIndex((m) => m.id === id);
      return idx >= 0 ? (s.workshop.materials[idx] ?? 0) : 0;
    }
  }
}

function SourceRows({ title, rows, lang }: { title: string; rows: Row[]; lang: Lang }) {
  const cs = lang === "cs";
  return (
    <div>
      <h4 className="pb-1 text-[11px] font-black uppercase tracking-wide text-[#93A7BA]">{title}</h4>
      <div className="flex flex-col gap-1">
        {rows.map((r, i) => (
          <div key={i} className="flex min-h-[40px] items-center gap-2 rounded-lg bg-[#0D1420] px-2 py-1">
            <PixelSprite kind={r.icon} seed={hashSeed(r.icon)} size={26} alt="" />
            <span className="flex-1 text-[12.5px] font-bold leading-tight">{cs ? r.cs : r.en}</span>
            {(cs ? r.valueCs : r.valueEn) && (
              <span className="text-[11.5px] font-black text-[#F6D488]">{cs ? r.valueCs : r.valueEn}</span>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

/** Panel cenností: vlevo seznam ikona+název+množství, vpravo
 * detail se zdroji a utrácením (2.6.0). */
export function CurrenciesPanel({ s, lang, initialId }: {
  s: GameState; lang: Lang; initialId?: string;
}) {
  const cs = lang === "cs";
  const cats = catalogsOf(s);
  const list = cats.currencies ?? [];
  const [selId, setSelId] = useState<string>(
    initialId && list.some((c) => c.id === initialId) ? initialId : (list[0]?.id ?? "gold"));
  const sel = list.find((c) => c.id === selId) ?? list[0];
  const material = MATERIALS.find((m) => m.id === sel?.id);
  const sources = sel ? (CURRENCY_SOURCES[sel.id] ?? (material ? {
    gain: [
      { icon: "icon:sword", cs: `Nepřátelé ${material.zonesCs.toLowerCase()}`, en: `Enemies, ${material.zonesEn.toLowerCase()}`, valueCs: "35 % +1", valueEn: "35% +1" },
      { icon: "icon:elite", cs: "Elita / boss", en: "Elite / boss", valueCs: "+2 / +5", valueEn: "+2 / +5" },
      { icon: "action:salvage", cs: "Rozebrání předmětů pásma", en: "Salvaging band items" },
    ],
    spend: [
      { icon: "action:craft", cs: "Crafting", en: "Crafting" },
      { icon: "action:forge", cs: "Kovárna", en: "Forge" },
    ],
  } : { gain: [], spend: [] })) : { gain: [], spend: [] };

  return (
    <div className="flex min-h-0 flex-1 gap-2">
      <div className="panel-scroll flex w-[42%] max-w-[230px] shrink-0 flex-col gap-1 overflow-y-auto pr-0.5"
        role="listbox" aria-label={cs ? "Cennosti" : "Currencies"}>
        {list.map((c) => {
          const active = c.id === sel?.id;
          return (
            <button key={c.id} type="button" role="option" aria-selected={active}
              data-editor={`currencies:${c.id}`}
              aria-label={`${cs ? c.nameCs : c.nameEn}: ${fmt(currencyAmount(s, c.id))}`}
              className={`ui-btn flex min-h-[48px] items-center gap-2 rounded-xl border-2 px-2 py-1 text-left ${active ? "border-[#43DCC2] bg-[#173A3A]" : "border-[#26384A] bg-[#0D1420]"}`}
              onClick={() => setSelId(c.id)}>
              <PixelSprite kind={c.kind} seed={c.seed} size={32} alt="" />
              <span className="min-w-0 flex-1">
                <span className="block truncate text-[12px] font-black leading-tight">
                  {cs ? c.nameCs : c.nameEn}
                </span>
                <span className="block text-[12px] font-black tabular-nums text-[#F6D488]">
                  {fmt(currencyAmount(s, c.id))}
                </span>
              </span>
              <span aria-hidden="true" className="text-[#5D6C7A]">›</span>
            </button>
          );
        })}
      </div>
      {sel && (
        <div className="panel-scroll min-w-0 flex-1 overflow-y-auto">
          <div className="flex items-center gap-2.5 pb-2">
            <PixelSprite kind={sel.kind} seed={sel.seed} size={52} alt="" />
            <div className="min-w-0">
              <div className="truncate text-[16px] font-black">{cs ? sel.nameCs : sel.nameEn}</div>
              <div className="text-[14px] font-black tabular-nums text-[#F6D488]">
                {fmt(currencyAmount(s, sel.id))}
              </div>
            </div>
          </div>
          <div className="flex flex-col gap-2.5">
            <SourceRows title={cs ? "Kde získat" : "Where to get"} rows={sources.gain} lang={lang} />
            <SourceRows title={cs ? "Kde utratit" : "Where to spend"} rows={sources.spend} lang={lang} />
          </div>
        </div>
      )}
    </div>
  );
}

const ARCH_NAMES: Record<string, [string, string]> = {
  slime: ["Slizoun", "Slime"], beast: ["Šelma", "Beast"],
  skeleton: ["Kostlivec", "Skeleton"], imp: ["Skřet", "Imp"],
  golem: ["Golem", "Golem"], spider: ["Pavouk", "Spider"],
  ghost: ["Duch", "Ghost"], mushroom: ["Houbák", "Shroom"],
};

/** Bohatý detail zóny (2.6.0): nepřátelé s podíly, efekty lokace,
 * unikátní loot a materiály, boss, frakce, odměny, doporučená síla. */
export function ZoneDetailView({ s, lang, zone, onTravel, openPanel, onLocked }: {
  s: GameState; lang: Lang; zone: number;
  onTravel?: (zone: number) => void;
  openPanel?: (panel: string) => void;
  onLocked?: (unlockId: string) => void;
}) {
  const cs = lang === "cs";
  const cats = catalogsOf(s);
  const def = ZONE_DEFS[zone - 1] ?? ZONE_DEFS[0]!;
  const cat = cats.zones?.find((c) => c.id === def.id);
  const boss = cats.bosses?.find((c) => c.id === def.id + "-boss");
  const rule = ZONE_SPAWN_RULES[zone - 1];
  const spawn = spawnParamsOf(s, zone);
  const totalWeight = spawn.weights.reduce((a, b) => a + b, 0) || 1;
  const mut = MUTATIONS.find((m) => m.id === mutationForZone(zone)?.id);
  const faction = FACTION_BY_ZONE.get(zone);
  const fcat = faction ? cats.factions?.find((c) => c.id === faction.id) : undefined;
  const band = Math.min(3, Math.floor((zone - 1) / 3));
  const material = MATERIALS[band];
  const unlocked = zone <= s.highestZone;
  const current = zone === s.zone;
  const probe: GameState = { ...s, zone, killsInZone: 0 };
  const normal = enemyStats(probe, false, false);
  const bossStats = enemyStats(probe, true, false, boss);
  const rewards = killRewards(probe, false, false);
  const bossRewards = killRewards(probe, true, false);
  const d = derived(s);
  const partyDps = Math.max(1, d.dps);
  const killSec = normal.hp / partyDps;
  const bossSec = bossStats.hp / partyDps;
  const verdict = killSec <= 4
    ? { cs: "Snadná", en: "Easy", color: "#62D6A4" }
    : killSec <= 10
      ? { cs: "Vyrovnaná", en: "Even", color: "#F2B84B" }
      : { cs: "Těžká", en: "Hard", color: "#F06B78" };

  const tile = (icon: string, label: string, value: string, color = "#F3F6F8") => (
    <div className="flex min-h-[52px] items-center gap-2 rounded-xl bg-[#0D1420] px-2 py-1.5">
      <PixelSprite kind={icon} seed={hashSeed(icon + zone)} size={30} alt="" />
      <span className="min-w-0">
        <span className="block text-[10px] font-black uppercase tracking-wide text-[#93A7BA]">{label}</span>
        <span className="block truncate text-[13px] font-black tabular-nums" style={{ color }}>{value}</span>
      </span>
    </div>
  );

  return (
    <div className="flex flex-col gap-2.5">
      <div className="flex items-center gap-2.5">
        <PixelSprite kind={"zone:" + def.id} seed={cat?.seed ?? hashSeed(def.id)} size={54} alt="" />
        <div className="min-w-0 flex-1">
          <div className="truncate text-[16px] font-black">
            {t(lang, "zone")} {zone}: {cs ? (cat?.nameCs ?? def.cs) : (cat?.nameEn ?? def.en)}
          </div>
          <div className="text-[12px] font-bold" style={{ color: verdict.color }}>
            {cs ? verdict.cs : verdict.en}
            {" · "}{cs ? "nepřítel" : "enemy"} ~{killSec < 10 ? killSec.toFixed(1) : Math.round(killSec)} s
            {" · "}boss ~{bossSec < 10 ? bossSec.toFixed(1) : Math.round(bossSec)} s
          </div>
        </div>
        {current && (
          <span className="rounded-full border border-[#2E6E63] bg-[#173A3A] px-2 py-1 text-[11px] font-black text-[#8FF0DC]">
            {cs ? "Jsi tady" : "You are here"}
          </span>
        )}
      </div>

      <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-3">
        {tile("icon:sword", cs ? "Postup k bossovi" : "Boss progress",
          current ? `${s.killsInZone}/10` : "10 " + (cs ? "zabití" : "kills"))}
        {tile(boss?.kind ?? "icon:boss", "Boss",
          cs ? (boss?.nameCs ?? "—") : (boss?.nameEn ?? "—"), "#F0A58F")}
        {tile("icon:elite", cs ? "Elita" : "Elite",
          cs ? `po ${spawn.eliteKill} zabitích` : `after ${spawn.eliteKill} kills`)}
        {tile("currency:gold", cs ? "Zlato / nepřítel" : "Gold / enemy",
          `~${fmt(rewards.gold)}`, "#F6D488")}
        {tile("icon:xp", cs ? "XP / nepřítel" : "XP / enemy", `~${fmt(rewards.xp)}`, "#8FF0DC")}
        {tile("icon:bag", cs ? "Šance na loot" : "Loot chance",
          `${Math.round(Math.min(1, rewards.lootChance) * 100)} %`)}
      </div>

      <div>
        <h4 className="pb-1 text-[11px] font-black uppercase tracking-wide text-[#93A7BA]">
          {cs ? "Nepřátelé v lokaci" : "Enemies in this location"}
        </h4>
        <div className="grid grid-cols-2 gap-1 sm:grid-cols-4">
          {ENEMY_ARCHETYPES.map((arch, i) => {
            const pct = Math.round((spawn.weights[i] ?? 0) / totalWeight * 100);
            const enemyCat = cats.enemies?.find((c) => c.id === `${def.id}-e${i}`);
            return (
              <TipWrap key={arch} lang={lang} className="block" tip={{
                title: cs ? (enemyCat?.nameCs ?? ARCH_NAMES[arch]?.[0] ?? arch)
                  : (enemyCat?.nameEn ?? ARCH_NAMES[arch]?.[1] ?? arch),
                body: cs ? `Podíl spawnů ${pct} %.` : `Spawn share ${pct}%.`,
              }}>
                <div data-editor={`enemies:${def.id}-e${i}`}
                  className="rounded-xl bg-[#0D1420] px-2 py-1.5">
                  <div className="flex items-center gap-1.5">
                    <PixelSprite kind={"enemy:" + arch} seed={enemyCat?.seed ?? hashSeed(arch)} size={34} alt="" />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-[11.5px] font-black leading-tight">
                        {cs ? ARCH_NAMES[arch]?.[0] : ARCH_NAMES[arch]?.[1]}
                      </span>
                      <span className="block text-[11px] font-black tabular-nums text-[#8FF0DC]">{pct} %</span>
                    </span>
                  </div>
                  <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-[#1A2939]">
                    <div className="h-full rounded-full" style={{
                      width: `${Math.max(3, pct)}%`, background: def.accent,
                    }} />
                  </div>
                </div>
              </TipWrap>
            );
          })}
        </div>
      </div>

      <div className="grid gap-2.5 sm:grid-cols-2">
        <div>
          <h4 className="pb-1 text-[11px] font-black uppercase tracking-wide text-[#93A7BA]">
            {cs ? "Efekty lokace" : "Location effects"}
          </h4>
          <div className="flex flex-col gap-1">
            {mut ? (
              <div className="flex min-h-[40px] items-center gap-2 rounded-lg border border-[#7A4A21] bg-[#2B1E0E] px-2 py-1">
                <PixelSprite kind="icon:mutation" seed={hashSeed(mut.id)} size={26} alt="" />
                <span className="flex-1 text-[12.5px] font-bold leading-tight">
                  {cs ? mut.cs : mut.en}
                  <span className="block text-[11px] font-semibold text-[#B8C5D1]">
                    {cs ? mut.descCs : mut.descEn}
                  </span>
                </span>
              </div>
            ) : (
              <div className="flex min-h-[40px] items-center gap-2 rounded-lg bg-[#0D1420] px-2 py-1">
                <PixelSprite kind="icon:zone" seed={hashSeed("nomut")} size={26} alt="" />
                <span className="text-[12.5px] font-bold">
                  {cs ? "Bez mutace (každá 5. zóna)" : "No mutation (every 5th zone)"}
                </span>
              </div>
            )}
            {(rule?.specials ?? []).map((sp) => (
              <div key={sp} className="flex min-h-[40px] items-center gap-2 rounded-lg bg-[#0D1420] px-2 py-1">
                <PixelSprite kind="icon:elite" seed={hashSeed(sp)} size={26} alt="" />
                <span className="flex-1 text-[12.5px] font-bold leading-tight">
                  {cs ? SPECIAL_ENEMIES[sp].nameCs : SPECIAL_ENEMIES[sp].nameEn}
                  <span className="block text-[11px] font-semibold text-[#B8C5D1]">
                    {cs ? SPECIAL_ENEMIES[sp].descCs : SPECIAL_ENEMIES[sp].descEn}
                  </span>
                </span>
                <span className="text-[11.5px] font-black text-[#F6D488]">
                  {Math.round(spawn.specialChance * 1000) / 10} %
                </span>
              </div>
            ))}
            <div className="flex min-h-[40px] items-center gap-2 rounded-lg bg-[#0D1420] px-2 py-1">
              <PixelSprite kind="icon:heart" seed={hashSeed("hp")} size={26} alt="" />
              <span className="flex-1 text-[12.5px] font-bold">
                {cs ? "Životy / poškození nepřítele" : "Enemy HP / damage"}
              </span>
              <span className="text-[11.5px] font-black tabular-nums">
                {fmt(normal.hp)} / {fmt(normal.dmg)}
              </span>
            </div>
          </div>
        </div>
        <div>
          <h4 className="pb-1 text-[11px] font-black uppercase tracking-wide text-[#93A7BA]">
            {cs ? "Loot a materiály" : "Loot and materials"}
          </h4>
          <div className="flex flex-col gap-1">
            {material && (
              <div className="flex min-h-[40px] items-center gap-2 rounded-lg bg-[#0D1420] px-2 py-1">
                <PixelSprite kind={material.iconKind} seed={hashSeed(material.id)} size={26} alt="" />
                <span className="flex-1 text-[12.5px] font-bold leading-tight">
                  {cs ? material.nameCs : material.nameEn}
                  <span className="block text-[11px] font-semibold text-[#B8C5D1]">
                    {cs ? material.zonesCs : material.zonesEn}
                  </span>
                </span>
                <span className="text-[11.5px] font-black tabular-nums text-[#F6D488]">
                  {fmt(s.workshop.materials[band] ?? 0)}
                </span>
              </div>
            )}
            <div className="flex min-h-[40px] items-center gap-2 rounded-lg bg-[#0D1420] px-2 py-1">
              <PixelSprite kind="icon:boss" seed={hashSeed("bossloot")} size={26} alt="" />
              <span className="flex-1 text-[12.5px] font-bold leading-tight">
                {cs ? "Boss: loot jistý" : "Boss: guaranteed loot"}
                <span className="block text-[11px] font-semibold text-[#B8C5D1]">
                  {cs ? "krystaly, esence +6, šance na vejce" : "crystals, essence +6, egg chance"}
                </span>
              </span>
              <span className="text-[11.5px] font-black tabular-nums text-[#F6D488]">
                ~{fmt(bossRewards.gold)}
              </span>
            </div>
            <div className="flex min-h-[40px] items-center gap-2 rounded-lg bg-[#0D1420] px-2 py-1">
              <PixelSprite kind="icon:bag" seed={hashSeed("lootlvl")} size={26} alt="" />
              <span className="flex-1 text-[12.5px] font-bold">
                {cs ? "Úroveň lootu" : "Loot level"}
              </span>
              <span className="text-[11.5px] font-black tabular-nums">
                {cs ? "zóna" : "zone"} {zone}
              </span>
            </div>
          </div>
        </div>
      </div>

      {faction && (
        <button type="button"
          className="ui-btn flex min-h-[48px] w-full items-center gap-2 rounded-xl border border-[#26384A] bg-[#0D1420] px-2 py-1.5 text-left"
          aria-label={`${t(lang, "factions")}: ${cs ? (fcat?.nameCs ?? faction.cs) : (fcat?.nameEn ?? faction.en)}`}
          onClick={() => {
            if (!openPanel) return;
            if (isUnlocked(s, "factions", cats)) openPanel("factions");
            else onLocked?.("factions");
          }}>
          <PixelSprite kind="icon:faction" seed={fcat?.seed ?? hashSeed(faction.id)} size={32} alt="" />
          <span className="min-w-0 flex-1">
            <span className="block truncate text-[13px] font-black">
              {cs ? (fcat?.nameCs ?? faction.cs) : (fcat?.nameEn ?? faction.en)}
            </span>
            <span className="block text-[11px] font-bold text-[#93A7BA]">
              {factionRankName(factionRank(factionRepOf(s, faction.id)), lang)}
              {" · "}{fmt(factionRepOf(s, faction.id))} {cs ? "reputace" : "reputation"}
            </span>
          </span>
          <span aria-hidden="true" className="text-[#5D6C7A]">›</span>
        </button>
      )}

      {onTravel && (
        unlocked ? (
          <ActionButton action="travel" lang={lang} full disabled={current}
            label={current
              ? (cs ? "Jsi v této zóně" : "You are in this zone")
              : `${cs ? "Cestovat do zóny" : "Travel to zone"} ${zone}`}
            ariaLabel={`${cs ? "Cestovat do zóny" : "Travel to zone"} ${zone}: ${cs ? def.cs : def.en}`}
            onClick={() => onTravel(zone)} />
        ) : (
          <p role="status" className="rounded-xl border border-[#7A4A21] bg-[#2B1E0E] px-3 py-2 text-center text-[12.5px] font-black text-[#F6D488]">
            {cs
              ? `Zamčeno – poraz bosse zóny ${zone - 1}.`
              : `Locked – defeat the zone ${zone - 1} boss.`}
          </p>
        )
      )}
    </div>
  );
}

/** Pozice uzlů mapy v % plochy (vlnící se cesta 12 zón). */
const MAP_POS: [number, number][] = [
  [7, 72], [15, 48], [24, 68], [32, 40], [41, 62], [49, 34],
  [58, 58], [66, 30], [74, 54], [82, 26], [90, 48], [96, 22],
];

const MAP_LOCATIONS: {
  id: string; panel: string; icon: string; cs: string; en: string;
  unlockId?: string;
}[] = [
  { id: "shop", panel: "shop", icon: "icon:gold", cs: "Tržiště", en: "Marketplace", unlockId: "shop" },
  { id: "tower", panel: "tower", icon: "icon:tower", cs: "Aréna věže", en: "Tower arena", unlockId: "tower" },
  { id: "forge", panel: "forge", icon: "action:forge", cs: "Kovárna", en: "Forge" },
  { id: "workshop", panel: "workshop", icon: "action:workshop-create", cs: "Dílna schopností", en: "Ability workshop" },
  { id: "craft", panel: "craft", icon: "action:craft", cs: "Crafting", en: "Crafting" },
  { id: "expeditions", panel: "expeditions", icon: "icon:expedition", cs: "Expedice", en: "Expeditions", unlockId: "expeditions" },
  { id: "factions", panel: "factions", icon: "icon:faction", cs: "Síně frakcí", en: "Faction halls", unlockId: "factions" },
  { id: "constellation", panel: "constellation", icon: "icon:constellation", cs: "Souhvězdí", en: "Constellation", unlockId: "constellation" },
  { id: "currencies", panel: "currencies", icon: "currency:gold", cs: "Cennosti", en: "Currencies" },
];

/** Grafická mapa světa (2.6.0): cesta 12 zón + lokace systémů.
 * Hráč volí další cestu – pokračování do další zóny, přesun do
 * odemčené zóny nebo do jiné lokace. Zamčené cesty s podmínkou. */
export function WorldMapPanel({ s, lang, onTravel, openPanel, onLocked }: {
  s: GameState; lang: Lang;
  onTravel: (zone: number) => void;
  openPanel: (panel: string) => void;
  onLocked: (unlockId: string) => void;
}) {
  const cs = lang === "cs";
  const cats = catalogsOf(s);
  const [sel, setSel] = useState<number>(s.zone);
  const nextZone = Math.min(12, s.zone + 1);
  const canContinue = nextZone > s.zone && nextZone <= s.highestZone;
  const path = MAP_POS.map(([x, y], i) => `${i === 0 ? "M" : "L"}${x},${y}`).join(" ");

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-2">
      <div className="relative min-h-[240px] flex-1 overflow-hidden rounded-2xl border border-[#26384A]"
        style={{
          background: "linear-gradient(180deg,#0B1322 0%,#101D30 55%,#0D1A16 100%)",
        }}
        role="group" aria-label={cs ? "Mapa světa – 12 zón" : "World map – 12 zones"}>
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"
          className="absolute inset-0 h-full w-full">
          <path d={path} fill="none" stroke="#3B536A" strokeWidth="1.6"
            strokeDasharray="3 2.4" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
          <path d={MAP_POS.slice(0, s.highestZone)
            .map(([x, y], i) => `${i === 0 ? "M" : "L"}${x},${y}`).join(" ")}
            fill="none" stroke="#43DCC2" strokeWidth="1.6"
            strokeDasharray="3 2.4" strokeLinecap="round" opacity="0.75"
            vectorEffect="non-scaling-stroke" />
        </svg>
        {ZONE_DEFS.map((z, i) => {
          const zoneNum = i + 1;
          const [x, y] = MAP_POS[i] ?? [50, 50];
          const unlocked = zoneNum <= s.highestZone;
          const current = zoneNum === s.zone;
          const cat = cats.zones?.find((c) => c.id === z.id);
          const name = cs ? (cat?.nameCs ?? z.cs) : (cat?.nameEn ?? z.en);
          return (
            <button key={z.id} type="button"
              data-editor={`zones:${z.id}`}
              aria-label={`${t(lang, "zone")} ${zoneNum}: ${name}${current ? (cs ? " – jsi tady" : " – you are here") : ""}${!unlocked ? (cs ? ` – zamčeno, poraz bosse zóny ${zoneNum - 1}` : ` – locked, defeat the zone ${zoneNum - 1} boss`) : ""}`}
              aria-pressed={sel === zoneNum}
              className="ui-btn absolute flex min-h-[52px] w-[64px] -translate-x-1/2 -translate-y-1/2 flex-col items-center justify-center rounded-xl border-2 px-0.5 py-1"
              style={{
                left: `${x}%`, top: `${y}%`,
                borderColor: current ? "#F2B84B" : sel === zoneNum ? "#43DCC2" : "#3B536A",
                background: current ? "#2B1E0E" : "#131E2BE8",
                opacity: unlocked ? 1 : 0.55,
                boxShadow: current ? "0 0 14px #F2B84B66" : undefined,
              }}
              onClick={() => setSel(zoneNum)}>
              <PixelSprite kind={"zone:" + z.id} seed={cat?.seed ?? hashSeed(z.id)} size={30} alt="" />
              <span className="w-full truncate text-center text-[9px] font-black leading-tight">
                {zoneNum}. {name}
              </span>
              {!unlocked && <span aria-hidden="true" className="text-[10px] leading-none">🔒</span>}
              {current && (
                <span className="rounded-full bg-[#F2B84B] px-1.5 text-[8.5px] font-black text-[#241A02]">
                  {cs ? "JSI TADY" : "YOU"}
                </span>
              )}
            </button>
          );
        })}
      </div>

      <div className="flex flex-wrap items-center gap-1.5">
        <ActionButton action="travel" lang={lang} disabled={!canContinue}
          label={canContinue
            ? `${cs ? "Pokračovat: zóna" : "Continue: zone"} ${nextZone}`
            : nextZone > 12 || s.zone >= 12
              ? (cs ? "Poslední zóna" : "Final zone")
              : `${cs ? "Další zóna: poraz bosse" : "Next zone: defeat the boss"} ${s.zone}`}
          ariaLabel={cs ? "Pokračovat do další zóny" : "Continue to the next zone"}
          onClick={() => canContinue && onTravel(nextZone)} />
        {MAP_LOCATIONS.map((loc) => {
          const locked = loc.unlockId !== undefined && !isUnlocked(s, loc.unlockId, cats);
          return (
            <button key={loc.id} type="button"
              aria-label={`${cs ? loc.cs : loc.en}${locked ? (cs ? " – zamčeno" : " – locked") : ""}`}
              className={`ui-btn flex min-h-[44px] items-center gap-1.5 rounded-xl border-2 px-2.5 text-[12px] font-black ${locked ? "border-[#26384A] bg-[#0D1420] text-[#5D6C7A]" : "border-[#3B536A] bg-[#131E2B]"}`}
              onClick={() => locked && loc.unlockId ? onLocked(loc.unlockId) : openPanel(loc.panel)}>
              <PixelSprite kind={loc.icon} seed={hashSeed(loc.id)} size={24} alt="" />
              {cs ? loc.cs : loc.en}
              {locked && <span aria-hidden="true">🔒</span>}
            </button>
          );
        })}
      </div>

      <div className="panel-scroll min-h-0 overflow-y-auto rounded-2xl border border-[#26384A] bg-[#101A28] p-2.5"
        style={{ maxHeight: "46%" }}>
        <ZoneDetailView s={s} lang={lang} zone={sel}
          onTravel={onTravel} openPanel={openPanel} onLocked={onLocked} />
      </div>
    </div>
  );
}
