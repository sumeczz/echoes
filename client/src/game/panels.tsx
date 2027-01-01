// Popup herní okna – ikonové UI jako ve WoW: malé grafické ikony
// v kompaktních mřížkách, detaily po klepnutí (i long-press).
// Inventář: postava uprostřed s nasazeným lootem na těle, sloty kolem,
// batoh jako mřížka ikon, drag & drop dotykem i myší + klepnutí jako alternativa.
import { memo, useEffect, useRef, useState, type PointerEvent as RPointerEvent, type ReactNode } from "react";
import {
  AFFIX_DEFS, BRANCHES, CLASS_DEFS, ECHO_CHALLENGES, ECHO_ITEM_EFFECTS, MUTATIONS,
  RARITIES, SLOT_LABELS, SLOTS, TITLES, ZONE_DEFS, fmt, hashSeed, weeklyAffixes,
  type CatalogItem, type Lang, type Slot,
} from "./data";
import {
  abilityUpgradeCost, addEventPoints, albumEntry, canEclipse, catalogsOf,
  spendLevelUpPoint,
  claimLegendary, derived, doEclipse, echoDps,
  echoInterval, echoUpgradeCost, eclipseGain, eventClaimable, eventGoal, eventMults,
  eventReward, eventWeekKey, expeditionEchoIds, expeditionReady,
  factionOfferPrice, factionRank,
  factionRankName, factionRepOf, genItem, grantTitle, heroUpgradeCost,
  itemDisplayName, itemSpriteKind, legendaryOwned, legendaryProgress, legendaryTarget,
  masteryLevel, mergeGems, mergeOneGemGroup, petDamage, petInterval, petLevel,
  petUpgradeCost, prestigeGain, prestigeZoneReq, eclipsePrestigeReq, challengeTimeSec, weaponEvolution, weaponLevel,
  addItemToBag, bagCapacity, forgeAttempt, forgedCatalogItem,
  grantSalvageMaterials, recordLoot,
  reforgeCost, salvageMaterials, salvageValue, seasonalEvent, sellValue, setCounts,
  shopPrice, slotAbilities, isForgedId,
  SET_WEAPON_BASE, SHOP_OFFERS, towerMutation,
  weeklyEvent, weeklyEventAt, checkAchievements,
  type Difficulty, type GameState, type Item
} from "./logic";
import { ITEM_SETS, ITEM_SET_BY_ID, LEGENDARY_BY_ID, LEGENDARY_WEAPONS } from "./dawn-defs";
import {
  FACTION_DEFS, FACTION_OFFERS, FACTION_RANKS, PET_DEFS, PET_BY_ID,
} from "./living-defs";
import { PixelSprite } from "./sprites";
import { HeroSprite } from "./hero-sprite";
import { CharacterGenerator } from "./character-generator";
import {
  GEM_DEFS, WEAPON_ATTACKS
} from "./hero-defs";
import { t } from "./i18n";
import { GAME_VERSION } from "./version";
import { UNLOCK_BY_ID, isUnlocked, unlockConditionText } from "./unlocks";
import { playSfx } from "./audio";
import { permanentStatOf, permanentUpgradeItems } from "./progression-defs";
import { AbilityStatsView, abilityInfoBody, abilityTip, classAbilities } from "./ability-stats";
import { ActionButton, RequirementChip, TipWrap, missingLine, type ActionStatus, type TipContent } from "./action-ui";
import { ZoneDetailView } from "./world";
import {
  DetailHeader, DetailRows, DropZone, InfoButton, RingIcon, ShortDesc,
  VersusChips,
} from "./detail-format";
import { itemVersus } from "./versus";
import { shortLine } from "./text-rules";
import { actionUiConfig, type Requirement } from "./action-defs";
import { EquipCompare, HeroStatsMini, HeroStatsView, ItemStatList } from "./stats-ui";
import { statBreakdown, type ActiveBuffInfo } from "./stat-sources";
import { formatStatValue, type HeroStatId } from "./stats-defs";
import { affixBaseValue, pickAffixDefs } from "./logic";
import {
  MATERIALS, WORKSHOP_TEXT, forgeChance, forgeDustCost,
  forgeFailDrops, forgeMaterialCost, forgeProtectionCost, materialBand,
} from "./workshop-defs";

/** Navazující okno detailu předmětu (2.3.0). */
export type ItemDetailView = "main" | "forge" | "destroy" | "sell" | "reforge";

export interface PanelProps {
  s: GameState;
  lang: Lang;
  update: (fn: (st: GameState) => void) => void;
  toast: (msg: string) => void;
  openPanel: (p: string) => void;
  onTravel: (zone: number) => void;
  onPrestigePick: () => void;
  onDailyStart: (scored: boolean) => void;
  onTowerStart: () => void;
  onChallengeStart: (challengeId: string) => void;
  onTutorial: () => void;
  onReset: () => void;
  onDifficultyChange: (diff: Difficulty) => void;
  setItemDetail: (item: Item | null, view?: ItemDetailView) => void;
  /** klepnutí na zamčený prvek: detail s podmínkou odemčení */
  onLocked: (unlockId: string) => void;
  /** aktuální FPS pro nastavení (1.5.0: přesunuto z HUD) */
  fps?: number;
  /** aktivní dočasné buffy z arény pro rozpad zdrojů statistik (2.5.0) */
  activeBuffs?: ActiveBuffInfo[];
}

/** Zvuk akce v panelu (editor: kategorie Zvukové efekty). */
export function sfxOf(s: GameState, id: string, pitchMult = 1): void {
  playSfx(id, { cats: catalogsOf(s), pitchMult });
}

export function Bar({ value, max, color, h = 8 }: { value: number; max: number; color: string; h?: number }) {
  return (
    <div className="w-full overflow-hidden rounded-full bg-black/55" style={{ height: h }}>
      <div className="h-full rounded-full" style={{
        width: `${Math.max(0, Math.min(100, (value / Math.max(1, max)) * 100))}%`, background: color,
      }} />
    </div>
  );
}

function Pager({ page, pages, setPage, lang }: { page: number; pages: number; setPage: (p: number) => void; lang?: Lang }) {
  if (pages <= 1) return null;
  const l = lang ?? actionUiConfig().lang;
  return (
    <div className="flex items-center justify-center gap-3 pt-1.5">
      <ActionButton action="previous" lang={l} disabled={page <= 0}
        tooltipBody={l === "cs" ? `Strana ${page + 1} z ${pages}.` : `Page ${page + 1} of ${pages}.`}
        onClick={() => setPage(page - 1)} />
      <span className="min-w-[44px] text-center text-[11px] font-bold text-[#93A7BA]">{page + 1}/{pages}</span>
      <ActionButton action="next" lang={l} disabled={page >= pages - 1}
        tooltipBody={l === "cs" ? `Strana ${page + 1} z ${pages}.` : `Page ${page + 1} of ${pages}.`}
        onClick={() => setPage(page + 1)} />
    </div>
  );
}

export function rarityColor(rarity: string): string {
  return RARITIES.find((r) => r.id === rarity)?.color ?? "#9AA6B2";
}

/** Označení vzácnosti (2.7.0): rámeček dlaždice je vždy neutrální,
 * aby zlatá neznamenala „všechno je legendární“. Vzácnost ukazuje
 * malý drahokam v levém horním rohu a tečky dole (1 = běžné …
 * 5 = ozvěnové); barva drahokamu/teček = barva vzácnosti.
 * Záře kolem dlaždice mají jen legendární a ozvěnové kusy. */
export function RarityMark({ rarity }: { rarity: string }) {
  const idx = Math.max(0, RARITIES.findIndex((r) => r.id === rarity));
  const color = rarityColor(rarity);
  return (
    <>
      <span aria-hidden="true"
        className="pointer-events-none absolute left-[3px] top-[3px] z-10 block h-[7px] w-[7px] rotate-45 rounded-[1px] border border-black/60"
        style={{ background: color }} />
      <span aria-hidden="true"
        className="pointer-events-none absolute bottom-[2px] left-1/2 z-10 flex -translate-x-1/2 gap-[2px]">
        {Array.from({ length: idx + 1 }, (_, i) => (
          <span key={i} className="block h-[3px] w-[3px] rounded-full"
            style={{ background: color }} />
        ))}
      </span>
    </>
  );
}

/** Záře jen pro legendární/ozvěnové; jinak žádná (2.7.0). */
export function rarityGlow(rarity: string): string | undefined {
  if (rarity === "legendary") return "0 0 10px rgba(242,184,75,0.55)";
  if (rarity === "echo") return "0 0 10px rgba(67,220,194,0.55)";
  return undefined;
}

/** Legenda vzácností pod (i) / do wiki (2.7.0). */
export function rarityLegendText(lang: Lang): string {
  return lang === "cs"
    ? "Vzácnost poznáš podle drahokamu v rohu dlaždice a počtu teček dole:\n1 tečka = Běžné\n2 tečky = Vzácné\n3 tečky = Epické\n4 tečky = Legendární (zlatá záře)\n5 teček = Ozvěnové (tyrkysová záře)\nRámeček dlaždice je vždy neutrální."
    : "Rarity is shown by the corner gem and the dots at the bottom:\n1 dot = Common\n2 dots = Rare\n3 dots = Epic\n4 dots = Legendary (golden glow)\n5 dots = Echo (teal glow)\nThe tile frame is always neutral.";
}

/** Malá grafická ikona – základ celého UI: min. 44px dotykový cíl,
 * jen ikona + úroveň + stav (2.2.0, vzor Melvor/Idle Heroes).
 * Cena a požadavky jsou v tooltipu (hover/dlouhý stisk) a v detailu
 * po klepnutí, nikdy na dlaždici. */
export const IconBtn = memo(function IconBtn({
  kind, seed, label, badge, sub, size = 52, sprite = 38, border, dim, active, locked,
  onClick, ariaLabel, lang, tipBody, tip, reqs, rewards, status, statusLine, disabled, shape,
  editorId,
}: {
  /** Editor mód (2.5.0): "kategorie:id" prvku katalogu pro kliknutí */
  editorId?: string;
  kind: string; seed: number; label?: string; badge?: string; sub?: ReactNode;
  size?: number; sprite?: number; border?: string; dim?: boolean; active?: boolean;
  locked?: boolean;
  /** jednotný tooltip 2.3.0 (schopnost/předmět) místo prostého textu */
  tip?: TipContent;
  /** tvar ikony dle kap. 6.3: strom klikání = osmiúhelník */
  shape?: "octagon";
  onClick?: () => void; ariaLabel: string;
  lang?: Lang; tipBody?: string;
  reqs?: Requirement[]; rewards?: Requirement[];
  status?: ActionStatus; statusLine?: string; disabled?: boolean;
}) {
  const l = lang ?? actionUiConfig().lang;
  const target = Math.max(44, size);
  const allReqs = [...(reqs ?? []), ...(rewards ?? []).map((r) => ({ ...r, reward: true }))];
  const miss = reqs ? missingLine(reqs, l) : null;
  const effStatus = status ?? (locked ? "locked" : miss ? "unaffordable" : active ? "active" : undefined);
  const statusBadge = effStatus === "max" ? "MAX"
    : effStatus === "unaffordable" ? "!"
    : effStatus === "cooldown" ? "◷"
    : effStatus === "done" ? "✓" : null;
  return (
    <TipWrap lang={l} className="inline-flex" tip={tip ?? {
      title: ariaLabel,
      body: tipBody,
      reqs: allReqs,
      statusLine: statusLine ?? miss ?? (locked
        ? (l === "cs" ? "Zamčeno – podmínka je v detailu po klepnutí." : "Locked – tap for the unlock condition.")
        : effStatus === "max" ? "MAX" : undefined),
      statusTone: miss || locked ? "bad" : effStatus === "max" || effStatus === "done" ? "ok" : "info",
    }}>
      <button type="button" aria-pressed={active || undefined}
        data-editor={editorId}
        aria-label={ariaLabel + (allReqs.length > 0
          ? " – " + allReqs.map((r) => `${fmt(r.amount)}${r.suffix ?? ""}`).join(", ")
          : "")}
        disabled={disabled} onClick={onClick}
        className={`ui-btn relative flex flex-col items-center justify-center rounded-xl border-2 bg-[#1A2939] p-0.5 ${shape === "octagon" ? "click-node" : ""} ${active ? "ui-selected" : ""} ${disabled ? "opacity-55 saturate-50" : ""}`}
        style={{
          width: target, minWidth: target, minHeight: target, boxSizing: "border-box", flexShrink: 0, padding: 1,
          borderColor: border ?? (active ? "#43DCC2" : "#3B536A"),
          opacity: dim ? 0.45 : 1,
          boxShadow: active ? "inset 0 0 0 1px #43DCC2" : undefined,
        }}>
        <PixelSprite kind={kind} seed={seed} size={Math.min(sprite, target - 6)} alt="" />
        {label && (
          <span className="w-full px-0.5 text-center text-[8.5px] font-bold leading-[1.05] text-[#F3F6F8]">{label}</span>
        )}
        {sub && <span className="text-[9px] font-black leading-none tabular-nums text-[#43DCC2]">{sub}</span>}
        {allReqs.length > 0 && !badge && !statusBadge && !locked && !disabled && (
          <span aria-hidden="true" title={l === "cs" ? "Dostupné" : "Affordable"}
            className="absolute -right-0.5 -top-0.5 h-2 w-2 rounded-full bg-[#62D6A4]" />
        )}
        {badge && (
          <span className={`absolute rounded-full bg-[#F2B84B] px-1 text-[9px] font-black text-[#241A02] ${shape === "octagon" ? "right-1/2 top-0.5 translate-x-1/2" : "-right-1 -top-1"}`}>{badge}</span>
        )}
        {statusBadge && !badge && (
          <span aria-hidden="true" className="absolute -right-1 -top-1 rounded-full px-1 text-[9px] font-black leading-[14px]"
            style={{
              background: effStatus === "max" ? "#F2B84B" : effStatus === "unaffordable" ? "#F06B78" : "#62D6A4",
              color: effStatus === "max" ? "#241A02" : effStatus === "unaffordable" ? "#2b0a12" : "#0d2b1a",
            }}>{statusBadge}</span>
        )}
        {locked && (
          <span className="absolute -bottom-1 -right-1 rounded-full bg-[#080D14] px-0.5 text-[11px] leading-none" aria-hidden="true">🔒</span>
        )}
      </button>
    </TipWrap>
  );
});

/** Detail zamčeného prvku: co to je, podmínka odemčení a postup. */
export function LockedDetail({ s, lang, unlockId, close }: {
  s: GameState; lang: Lang; unlockId: string; close: () => void;
}) {
  const def = UNLOCK_BY_ID.get(unlockId);
  if (!def) return null;
  const cats = catalogsOf(s);
  const cat = cats.unlocks?.find((i) => i.id === def.id);
  const title = lang === "cs" ? (cat?.nameCs ?? def.nameCs) : (cat?.nameEn ?? def.nameEn);
  return (
    <DetailSheet lang={lang} kind={cat?.kind ?? def.icon} seed={cat?.seed ?? hashSeed(def.id)}
      title={`🔒 ${title}`} close={close}>
      <p>{shortLine(lang === "cs" ? (cat?.descCs ?? def.descCs) : (cat?.descEn ?? def.descEn))}</p>
      <p className="pt-2 font-bold text-[#F2B84B]">
        {t(lang, "unlockCondition")}: {unlockConditionText(s, def, lang, cats)}
      </p>
    </DetailSheet>
  );
}

/** Malý detailní panel po klepnutí na ikonu (2.3.0): nikdy přes
 * celou obrazovku – max 380 px, podrobnosti přes ikonku (i). */
export function DetailSheet({
  lang, kind, seed, title, children, close, border, info, ring,
}: {
  lang: Lang; kind: string; seed: number; title: string;
  children: ReactNode; close: () => void; border?: string;
  /** ikonka (i) s podrobným popisem vedle zavření */
  info?: ReactNode;
  /** schopnost: ikona v kruhu s prstencem (2.4.0) */
  ring?: boolean;
}) {
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 p-2 pb-safe sm:items-center"
      role="dialog" aria-label={title}>
      <div className="detail-in panel-scroll max-h-full w-full max-w-[380px] rounded-2xl border-2 bg-[#131E2B] p-3"
        style={{ borderColor: border ?? "#3B536A" }}>
        <div className="flex items-center gap-2.5">
          {ring
            ? <RingIcon kind={kind} seed={seed} size={52} alt={title} />
            : <PixelSprite kind={kind} seed={seed} size={52} alt={title} />}
          <h3 className="min-w-0 flex-1 text-[15px] font-black leading-tight">{title}</h3>
          {info}
          <ActionButton action="close" lang={lang} onClick={close} />
        </div>
        <div className="pt-2 text-[13px] leading-snug text-[#B8C5D1]">{children}</div>
      </div>
    </div>
  );
}

/** Postava kompletně viditelná: základní postava z generátoru a na ní
 * vrstvy aktuálně nasazeného equipu (zbraň s gemem, zbroj, plášť…). */
export function CharacterDoll({ s, lang, size = 150 }: { s: GameState; lang: Lang; size?: number }) {
  const cls = CLASS_DEFS.find((c) => c.id === s.classId);
  const abilityLevels = [0, 1, 2, 3].map((i) => s.abilityLevels[s.classId + "-ab" + i] ?? 0);
  return (
    <div className="relative mx-auto" style={{ width: size, height: size }}
      aria-label={lang === "cs" ? "Postava s nasazenou výbavou" : "Character with equipped gear"}>
      <HeroSprite
        look={{ appearance: s.appearance, equipped: s.equipped, classId: s.classId, abilityLevels }}
        size={size}
        alt={lang === "cs" ? cls?.cs ?? "" : cls?.en ?? ""} />
    </div>
  );
}

// ---------------- HRDINA ----------------
/** Velký badge dostupných bodů v hlavičce sekce (2.5.0): číslo,
 * které nejde přehlédnout, místo malinkého čipu vpravo. */
function PointsBadge({ value, label, kind, seed }: {
  value: number; label: string; kind: string; seed: number; lang?: Lang;
}) {
  const active = value > 0;
  return (
    <span role="status" aria-label={`${label}: ${value}`}
      className={`flex min-h-[44px] items-center gap-1.5 rounded-xl border-2 px-2.5 py-1 ${
        active
          ? "border-[#F2B84B] bg-[#3a2f10] shadow-[0_0_14px_rgba(242,184,75,0.35)]"
          : "border-[#26384A] bg-[#131E2B]"
      }`}>
      <PixelSprite kind={kind} seed={seed} size={24} alt="" />
      <span className="flex flex-col leading-none">
        <b className={`text-[20px] font-black leading-none tabular-nums ${
          active ? "text-[#F6D488]" : "text-[#5D6C7A]"}`}>{fmt(value)}</b>
        <span className={`text-[9px] font-black uppercase tracking-wide ${
          active ? "text-[#F2B84B]" : "text-[#5D6C7A]"}`}>{label}</span>
      </span>
    </span>
  );
}

/** Sekce panelu Hrdina ve stejném stylu (2.5.0): karta s hlavičkou
 * (název + (i) + velký badge bodů) a mřížkou prvků. */
function HeroSection({ title, info, badge, children }: {
  title: string; info?: ReactNode; badge?: ReactNode; children: ReactNode;
}) {
  return (
    <section aria-label={title}
      className="flex flex-col gap-1.5 rounded-2xl border border-[#26384A] bg-[#0D1420] p-2">
      <div className="flex min-h-[44px] items-center justify-between gap-2 px-0.5">
        <span className="flex items-center gap-1 text-[12px] font-black uppercase tracking-wide text-[#F3F6F8]">
          {title}{info}
        </span>
        {badge}
      </div>
      {children}
    </section>
  );
}

/** Formát hodnoty řádku zdroje statistiky (+16, +4 %, ×1,15…). */
function sourceAmountText(
  amount: number, display: string, lang: Lang,
): string {
  const dec = (n: number, digits: number) =>
    n.toFixed(digits).replace(".", lang === "cs" ? "," : ".");
  if (display === "mult") return "×" + dec(amount, 2).replace(/0$/, "");
  const sign = amount > 0 ? "+" : amount < 0 ? "−" : "";
  const abs = Math.abs(amount);
  if (display === "percent") {
    const pct = abs * 100;
    return `${sign}${dec(pct, pct < 10 && Math.abs(pct % 1) > 0.05 ? 1 : 0)} %`;
  }
  if (display === "points") return sign + dec(abs, Math.abs(abs % 1) > 0.05 ? 1 : 0);
  if (display === "perSec") return `${sign}${fmt(abs)}/s`;
  return sign + (abs > 0 && abs < 10 ? dec(abs, 1) : fmt(abs));
}

export function HeroPanel({ s, lang, update, toast, onLocked, openPanel, activeBuffs }: PanelProps) {
  const d = derived(s);
  const cls = CLASS_DEFS.find((c) => c.id === s.classId) ?? CLASS_DEFS[0]!;
  const cats = catalogsOf(s);
  type HeroDetail =
    | { type: "stat"; id: HeroStatId }
    | { type: "upgrade"; key: "dmg" | "hp" | "click" }
    | { type: "talent"; id: string }
    | { type: "permanent"; id: string }
    | { type: "ability"; id: string }
    | { type: "combo" }
    | { type: "appearance" };
  const [detail, setDetail] = useState<HeroDetail | null>(null);
  const talentPoints = Math.floor(s.level / 5) - Object.values(s.talents).reduce((a, b) => a + b, 0);
  const upgradeCostGold = (lvl: number) => heroUpgradeCost(s, lvl);
  const titleDef = TITLES.find((x) => x.id === s.activeTitle);
  const cs = lang === "cs";

  return (
    <div className="relative flex flex-1 flex-col gap-2">
      {/* hlavička: postava + třída + souhrn */}
      <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-[#26384A] bg-[#0D1420] p-2">
        <CharacterDoll s={s} lang={lang} size={96} />
        <div className="min-w-[180px] flex-1">
          <div className="text-[16px] font-black leading-tight">
            {cs ? cls.cs : cls.en} · {t(lang, "level")} {s.level}
          </div>
          {(() => {
            const w = s.equipped.weapon;
            const g = s.equipped.gem;
            const atk = w ? WEAPON_ATTACKS[w.baseIdx % 6] : undefined;
            const gemDef = g ? GEM_DEFS[g.baseIdx % GEM_DEFS.length] : undefined;
            return (
              <button type="button" className="flex min-h-[44px] items-center gap-1 text-left text-[12px] font-bold text-[#43DCC2]"
                aria-label={cs ? "Kombinace zbraně a gemu určující třídu" : "Weapon and gem combo setting your class"}
                onClick={() => setDetail({ type: "combo" })}>
                {w && <PixelSprite kind={itemSpriteKind(w)} seed={w.seed} size={22} alt="" />}
                {g && <PixelSprite kind={itemSpriteKind(g)} seed={g.seed} size={22} alt="" />}
                <span>
                  {atk ? (cs ? atk.cs : atk.en) : "—"}
                  {" + "}{gemDef ? (cs ? gemDef.cs : gemDef.en) : "—"}
                  {w ? ` · Lv ${weaponLevel(w)}` : ""}
                </span>
              </button>
            );
          })()}
          {titleDef && (
            <div className="flex items-center gap-1 text-[11px] font-bold text-[#F2B84B]">
              <PixelSprite kind="icon:title" seed={hashSeed(titleDef.id)} size={18} alt="" />
              {cs ? titleDef.cs : titleDef.en}
            </div>
          )}
          <div className="flex flex-wrap gap-1.5 pt-1">
            <button type="button" data-editor="heroStats:stat-damage"
              className="ui-btn flex min-h-[44px] items-center gap-1.5 rounded-xl border border-[#26384A] bg-[#131E2B] px-2 py-1"
              aria-label={`DPS: ${fmt(d.dps)}`}
              onClick={() => setDetail({ type: "stat", id: "damage" })}>
              <PixelSprite kind="icon:sword" seed={hashSeed("dps")} size={24} alt="" />
              <span className="flex flex-col items-start leading-none">
                <b className="text-[15px] font-black tabular-nums">{fmt(d.dps)}</b>
                <span className="text-[9px] font-black uppercase tracking-wide text-[#93A7BA]">DPS</span>
              </span>
            </button>
            <button type="button" data-editor="heroStats:stat-maxHp"
              className="ui-btn flex min-h-[44px] items-center gap-1.5 rounded-xl border border-[#26384A] bg-[#131E2B] px-2 py-1"
              aria-label={`${t(lang, "hp")}: ${fmt(d.maxHp)}`}
              onClick={() => setDetail({ type: "stat", id: "maxHp" })}>
              <PixelSprite kind="icon:heart" seed={hashSeed("hp")} size={24} alt="" />
              <span className="flex flex-col items-start leading-none">
                <b className="text-[15px] font-black tabular-nums">{fmt(d.maxHp)}</b>
                <span className="text-[9px] font-black uppercase tracking-wide text-[#93A7BA]">{t(lang, "hp")}</span>
              </span>
            </button>
            <IconBtn kind="action:open" seed={77} size={48} sprite={30} lang={lang}
              tipBody={cs ? "Generátor postavy: pleť, vlasy, obličej a barvy. Vybavení se kreslí přes zvolený vzhled." : "Character generator: skin, hair, face and colours. Gear is drawn over the chosen look."}
              ariaLabel={cs ? "Upravit vzhled postavy" : "Edit character look"}
              onClick={() => setDetail({ type: "appearance" })} />
          </div>
        </div>
        {/* dostupné body na první pohled */}
        <div className="flex flex-wrap gap-1.5">
          <PointsBadge value={Math.max(0, talentPoints)} lang={lang}
            label={t(lang, "talentPoints")} kind="node:power" seed={hashSeed("talents")} />
          <PointsBadge value={s.permanent.points} lang={lang}
            label={t(lang, "pointsAvailable")} kind="fx:fx-combo" seed={hashSeed("permanent")} />
        </div>
      </div>

      {/* všech 20 statistik ve sloupcích; klik = zdroje statistiky */}
      <HeroStatsView s={s} lang={lang}
        onStatSelect={(id) => setDetail({ type: "stat", id })} />

      {/* vylepšení / talenty / trvalá / schopnosti jako sloupce */}
      <div className="grid items-start gap-2 md:grid-cols-2 2xl:grid-cols-4">
        <HeroSection
          title={cs ? "Vylepšení za zlato" : "Gold upgrades"}
          badge={<PointsBadge value={s.gold} lang={lang}
            label={cs ? "zlato" : "gold"} kind="currency:gold" seed={hashSeed("gold")} />}>
          <div className="flex flex-wrap gap-1.5">
            {(["dmg", "hp", "click"] as const).map((key) => {
              const lvl = s.upgrades[key];
              const cost = upgradeCostGold(lvl);
              const label = key === "dmg" ? t(lang, "upgradeDmg") : key === "hp" ? t(lang, "upgradeHp") : t(lang, "upgradeClick");
              const icon = key === "dmg" ? "icon:sword" : key === "hp" ? "icon:heart" : "icon:hand";
              const locked = !isUnlocked(s, "heroUpgrades", cats);
              return (
                <IconBtn key={key} kind={icon} seed={hashSeed(key)} size={64} sprite={36} lang={lang}
                  badge={String(lvl)} dim={locked} locked={locked}
                  label={label}
                  reqs={[{ kind: "gold", amount: cost, owned: s.gold }]}
                  tipBody={cs
                    ? `Vylepšení o +1 úroveň: +${key === "dmg" ? 15 : key === "hp" ? 20 : 25} % za úroveň. Klepnutí otevře detail s nákupem.`
                    : `Upgrade by +1 level: +${key === "dmg" ? 15 : key === "hp" ? 20 : 25}% per level. Tap opens the detail with the buy action.`}
                  ariaLabel={locked ? `${label} – ${t(lang, "locked")}` : `${label} ${lvl}`}
                  onClick={() => locked ? onLocked("heroUpgrades") : setDetail({ type: "upgrade", key })} />
              );
            })}
          </div>
        </HeroSection>

        <HeroSection
          title={t(lang, "talents")}
          info={<InfoButton lang={lang} title={t(lang, "talents")} kind="node:power"
            body={cs
              ? "Talenty se kupují za talentové body (1 bod za každých 5 úrovní hrdiny), max 10 bodů do jednoho talentu.\n\nKaždý bod trvale posílí jednu oblast: poškození, rychlost, životy, štěstí, combo nebo ozvěny. Klepnutí na talent ukáže přesný účinek a nákup."
              : "Talents are bought with talent points (1 point per 5 hero levels), max 10 points per talent.\n\nEach point permanently boosts one area: damage, speed, health, luck, combo or echoes. Tap a talent for its exact effect and purchase."} />}
          badge={<PointsBadge value={Math.max(0, talentPoints)} lang={lang}
            label={t(lang, "talentPoints")} kind="node:power" seed={hashSeed("talents")} />}>
          <div className="flex flex-wrap gap-1.5">
            {(cats.talents ?? []).map((tal) => {
              const lvl = s.talents[tal.id] ?? 0;
              const max = Math.max(1, Math.floor(tal.value2) || 10);
              const name = cs ? tal.nameCs : tal.nameEn;
              const locked = !isUnlocked(s, "talents", cats);
              return (
                <IconBtn key={tal.id} kind="node:power" seed={tal.seed} size={56} sprite={32} lang={lang}
                  editorId={`talents:${tal.id}`}
                  badge={`${lvl}/${max}`} dim={locked} locked={locked}
                  status={lvl >= max ? "max" : undefined}
                  reqs={lvl >= max ? [] : [{ kind: "talentPoints", amount: 1, owned: talentPoints }]}
                  tipBody={cs ? tal.descCs : tal.descEn}
                  ariaLabel={locked ? `${t(lang, "talents")} – ${t(lang, "locked")}` : `${name} ${lvl}/${max}`}
                  active={lvl > 0}
                  onClick={() => locked ? onLocked("talents") : setDetail({ type: "talent", id: tal.id })} />
              );
            })}
          </div>
        </HeroSection>

        <HeroSection
          title={t(lang, "permanentUpgrades")}
          info={<InfoButton lang={lang} title={t(lang, "permanentUpgrades")} kind="fx:fx-combo"
            body={cs
              ? "Za každou úroveň hrdiny získáš 1 trvalý bod. Body se nikdy neztrácejí – zůstávají i po prestige, Zatmění a Rozbřesku.\n\nKlepnutí na vylepšení ukáže účinek jednoho bodu i celkový bonus."
              : "Every hero level grants 1 permanent point. Points are never lost – they survive prestige, Eclipse and Daybreak.\n\nTap an upgrade to see one point's effect and the total bonus."} />}
          badge={<PointsBadge value={s.permanent.points} lang={lang}
            label={t(lang, "pointsAvailable")} kind="fx:fx-combo" seed={hashSeed("permanent")} />}>
          <div className="flex flex-wrap gap-1.5">
            {permanentUpgradeItems(cats.levelUpgrades).map((choice) => {
              const owned = s.permanent.spent[choice.id] ?? 0;
              const stat = permanentStatOf(choice);
              const icon = stat === "damage" ? "icon:sword"
                : stat === "vitality" ? "icon:heart"
                : stat === "precision" ? "icon:crit"
                : stat === "ferocity" ? "icon:burst"
                : stat === "fortune" ? "icon:gold" : "fx:fx-combo";
              const total = owned * choice.value * 100;
              const name = cs ? choice.nameCs : choice.nameEn;
              return (
                <IconBtn key={choice.id} kind={icon} seed={choice.seed} size={56} sprite={32} lang={lang}
                  editorId={`levelUpgrades:${choice.id}`}
                  badge={owned > 0 ? String(owned) : undefined}
                  sub={owned > 0 ? `+${total.toFixed(total < 1 ? 2 : 1)}%` : undefined}
                  reqs={[{ kind: "permanentPoints", amount: 1, owned: s.permanent.points }]}
                  tipBody={cs ? choice.descCs : choice.descEn}
                  active={owned > 0 || s.permanent.points > 0}
                  ariaLabel={`${name}: ${owned}× · ${t(lang, "pointsAvailable")} ${s.permanent.points}`}
                  onClick={() => setDetail({ type: "permanent", id: choice.id })} />
              );
            })}
          </div>
        </HeroSection>

        <HeroSection
          title={t(lang, "abilities")}
          info={<InfoButton lang={lang} title={t(lang, "abilities")} kind="fx:fx-cast"
            body={cs
              ? "Čtyři schopnosti třídy a ultimátka. Poškození = násobič × zásah hrdiny (min bez kritu, max s kritem), cooldown běží jen při aktivní hře.\n\nVylepšení za zlato: +15 % násobiče i efektu za úroveň. Třídu určuje zbraň + gem; vlastní schopnost si složíš v dílně. Úplný seznam všech schopností je v dokumentu SEZNAM-SCHOPNOSTI.md v balíčku hry."
              : "Four class abilities and an ultimate. Damage = multiplier × hero hit (min without crit, max with crit); cooldowns run only during active play.\n\nGold upgrades: +15% multiplier and effect size per level. Weapon + gem set your class; build your own ability in the workshop. The full list of all abilities is in SEZNAM-SCHOPNOSTI.md in the game package."} />}
          badge={<PointsBadge value={s.clickTree.sparks} lang={lang}
            label={t(lang, "sparks")} kind="currency:sparks" seed={hashSeed("sparks")} />}>
          <div className="flex flex-wrap gap-1.5">
            {[...slotAbilities(s), ...classAbilities(s, s.classId).filter((a) => a.id.endsWith("-ult"))].map((ab, i) => {
              const lvl = s.abilityLevels[ab.id] ?? 0;
              const cost = abilityUpgradeCost(s, lvl);
              const name = cs ? ab.nameCs : ab.nameEn;
              const isUlt = ab.id.endsWith("-ult");
              const locked = isUlt ? !isUnlocked(s, "ult", cats)
                : !isUnlocked(s, "ability" + i, cats);
              return (
                <IconBtn key={ab.id} kind={ab.kind} seed={ab.seed} size={60} sprite={38} lang={lang}
                  editorId={isForgedId(s, ab.id) ? undefined : `abilities:${ab.id}`}
                  badge={"+" + lvl} dim={locked} locked={locked}
                  reqs={[{ kind: "gold", amount: cost, owned: s.gold }]}
                  tip={locked ? undefined : abilityTip(s, lang, ab)}
                  tipBody={cs ? ab.descCs : ab.descEn}
                  border={isUlt ? "#F2B84B" : undefined}
                  ariaLabel={locked ? `${name} – ${t(lang, "locked")}` : `${name} +${lvl}`}
                  onClick={() => locked
                    ? onLocked(isUlt ? "ult" : "ability" + i)
                    : setDetail({ type: "ability", id: ab.id })} />
              );
            })}
          </div>
          <div className="flex flex-wrap gap-1.5 pt-0.5">
            <ActionButton action="open" lang={lang} label={t(lang, "clickTree")}
              iconKind="icon:clickTree" iconSeed={hashSeed("clickTree")} iconSize={22}
              status={isUnlocked(s, "clickTree", cats) ? undefined : "locked"}
              tooltipTitle={t(lang, "clickTree")}
              tooltipBody={cs
                ? "Strom vylepšení klikání za Jiskry ozvěn z aktivního klepání a combo milníků."
                : "Click upgrade tree paid with Echo Sparks from active tapping and combo milestones."}
              onClick={() => isUnlocked(s, "clickTree", cats)
                ? openPanel("clickTree") : onLocked("clickTree")} />
            <ActionButton action="workshop-create" lang={lang}
              label={cs ? "Dílna" : "Workshop"}
              reqs={[{ kind: "essence", amount: s.workshop.essence, owned: s.workshop.essence }]}
              tooltipTitle={cs ? "Dílna schopností" : "Ability Workshop"}
              tooltipBody={cs ? WORKSHOP_TEXT.workshopCs : WORKSHOP_TEXT.workshopEn}
              onClick={() => openPanel("workshop")} />
          </div>
        </HeroSection>
      </div>

      {detail && (() => {
        // Detail se počítá z aktuálního stavu, aby cena/úroveň po
        // vylepšení nezůstala zastaralá.
        if (detail.type === "stat") {
          const def = d.statDefs.find((x) => x.id === detail.id);
          if (!def) return null;
          const breakdown = statBreakdown(s, detail.id, activeBuffs ?? []);
          const name = cs ? def.cs : def.en;
          return (
            <DetailSheet lang={lang} kind={def.icon} seed={hashSeed("stat-" + def.id)}
              title={`${name}: ${formatStatValue(def, breakdown.total, lang, fmt)}`}
              close={() => setDetail(null)}
              info={<InfoButton lang={lang} title={name} kind={def.icon}
                seed={hashSeed("stat-" + def.id)}
                body={cs ? def.descCs : def.descEn} />}>
              <p className="pb-1 text-[12px] font-bold text-[#93A7BA]">
                {cs ? def.shortCs : def.shortEn}
              </p>
              <div className="flex flex-col gap-1" role="list"
                aria-label={cs ? "Zdroje statistiky" : "Statistic sources"}>
                {breakdown.rows.map((row, i) => (
                  <div key={i} role="listitem"
                    className={`flex min-h-[44px] items-center gap-2 rounded-xl border px-2 py-1 ${
                      row.temporary
                        ? "border-[#F2B84B]/60 bg-[#3a2f10]"
                        : "border-[#1E2F42] bg-[#0D1420]"}`}>
                    <PixelSprite kind={row.kind} seed={row.seed} size={30} alt="" />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-[12.5px] font-bold leading-tight text-[#F3F6F8]">
                        {cs ? row.nameCs : row.nameEn}
                      </span>
                      {(cs ? row.noteCs : row.noteEn) && (
                        <span className="block truncate text-[10.5px] font-bold leading-tight text-[#8496A8]">
                          {cs ? row.noteCs : row.noteEn}
                        </span>
                      )}
                    </span>
                    <b className={`whitespace-nowrap text-[13.5px] font-black tabular-nums ${
                      row.amount < 0 ? "text-[#F06B78]"
                        : row.display === "mult" ? "text-[#75B9F2]" : "text-[#62D6A4]"}`}>
                      {sourceAmountText(row.amount, row.display, lang)}
                    </b>
                  </div>
                ))}
              </div>
              <div className="mt-1.5 flex items-center justify-between rounded-xl border-2 border-[#43DCC2] bg-[#173A3A] px-2.5 py-1.5">
                <span className="text-[12px] font-black uppercase tracking-wide text-[#8FF0DC]">
                  {cs ? "Celkem" : "Total"}
                </span>
                <b className="text-[16px] font-black tabular-nums">
                  {formatStatValue(def, breakdown.total, lang, fmt)}
                </b>
              </div>
              <p className="pt-1.5 text-[11px] font-bold text-[#8496A8]">
                {cs ? breakdown.formulaCs : breakdown.formulaEn}
              </p>
            </DetailSheet>
          );
        }
        if (detail.type === "upgrade") {
          const key = detail.key;
          const lvl = s.upgrades[key];
          const cost = upgradeCostGold(lvl);
          const label = key === "dmg" ? t(lang, "upgradeDmg") : key === "hp" ? t(lang, "upgradeHp") : t(lang, "upgradeClick");
          const icon = key === "dmg" ? "icon:sword" : key === "hp" ? "icon:heart" : "icon:hand";
          return (
            <DetailSheet lang={lang} kind={icon} seed={hashSeed(key)} title={label}
              close={() => setDetail(null)}>
              <p>{t(lang, "level")}: <b>{lvl}</b> · +{key === "dmg" ? 15 : key === "hp" ? 20 : 25} % {cs ? "za úroveň" : "per level"}</p>
              <div className="pt-2"><ActionButton action="upgrade" lang={lang} full label={t(lang, "upgrade")}
                reqs={[{ kind: "gold", amount: cost, owned: s.gold }]}
                tooltipTitle={label}
                tooltipBody={cs ? `+${key === "dmg" ? 15 : key === "hp" ? 20 : 25} % za úroveň, nyní úroveň ${lvl}.` : `+${key === "dmg" ? 15 : key === "hp" ? 20 : 25}% per level, currently level ${lvl}.`}
                disabled={s.gold < cost}
                onClick={() => update((st) => {
                  const c = upgradeCostGold(st.upgrades[key]);
                  if (st.gold < c) { toast(t(lang, "notEnough")); sfxOf(s, "sfx-ui-error"); return; }
                  st.gold -= c; st.upgrades[key]++; sfxOf(s, "sfx-ui-upgrade");
                })} /></div>
            </DetailSheet>
          );
        }
        if (detail.type === "talent") {
          const tal = (cats.talents ?? []).find((x) => x.id === detail.id);
          if (!tal) return null;
          const lvl = s.talents[tal.id] ?? 0;
          const max = Math.max(1, Math.floor(tal.value2) || 10);
          const name = cs ? tal.nameCs : tal.nameEn;
          return (
            <DetailSheet lang={lang} kind="node:power" seed={tal.seed} title={name}
              close={() => setDetail(null)}>
              <p>{shortLine(cs ? tal.descCs : tal.descEn)}</p>
              <p className="pt-1">{lvl}/{max} · {t(lang, "talentPoints")}: <b>{talentPoints}</b></p>
              <div className="pt-2"><ActionButton action="upgrade" lang={lang} full label="+1"
                status={lvl >= max ? "max" : undefined}
                reqs={lvl >= max ? [] : [{ kind: "talentPoints", amount: 1, owned: talentPoints }]}
                tooltipTitle={name} tooltipBody={cs ? tal.descCs : tal.descEn}
                disabled={talentPoints <= 0 || lvl >= max}
                onClick={() => update((st) => {
                  const spent = Object.values(st.talents).reduce((a, b) => a + b, 0);
                  if (Math.floor(st.level / 5) - spent <= 0) return;
                  if ((st.talents[tal.id] ?? 0) >= max) return;
                  st.talents[tal.id] = (st.talents[tal.id] ?? 0) + 1; sfxOf(s, "sfx-ui-upgrade", 0.94);
                })} /></div>
            </DetailSheet>
          );
        }
        if (detail.type === "permanent") {
          const choice = permanentUpgradeItems(cats.levelUpgrades)
            .find((x) => x.id === detail.id);
          if (!choice) return null;
          const owned = s.permanent.spent[choice.id] ?? 0;
          const stat = permanentStatOf(choice);
          const icon = stat === "damage" ? "icon:sword"
            : stat === "vitality" ? "icon:heart"
            : stat === "precision" ? "icon:crit"
            : stat === "ferocity" ? "icon:burst"
            : stat === "fortune" ? "icon:gold" : "fx:fx-combo";
          const name = cs ? choice.nameCs : choice.nameEn;
          const totalPct = owned * choice.value * 100;
          return (
            <DetailSheet lang={lang} kind={icon} seed={choice.seed} title={name}
              close={() => setDetail(null)}>
              <p>{shortLine(cs ? choice.descCs : choice.descEn)}</p>
              <p className="pt-1">
                {t(lang, "spentPoints")}: <b>{owned}</b>
                {" · "}{t(lang, "totalBonus")}: <b>+{totalPct.toFixed(totalPct < 1 ? 2 : 1)}%</b>
                {choice.value2 > 0 && <> · +{(owned * choice.value2 * 100).toFixed(1)}% {t(lang, "comboBar")}</>}
                <br />{t(lang, "pointsAvailable")}: <b>{s.permanent.points}</b>
                {" · "}{cs ? "celkem získáno" : "total earned"} {s.permanent.totalEarned}
              </p>
              <div className="pt-2"><ActionButton action="upgrade" lang={lang} full
                label={"+1 " + (cs ? "bod" : "point")}
                reqs={[{ kind: "permanentPoints", amount: 1, owned: s.permanent.points }]}
                tooltipTitle={name} tooltipBody={cs ? choice.descCs : choice.descEn}
                disabled={s.permanent.points <= 0}
                onClick={() => update((st) => {
                  if (spendLevelUpPoint(st, choice.id)) sfxOf(s, "sfx-ui-upgrade", 1.08);
                })} /></div>
            </DetailSheet>
          );
        }
        if (detail.type === "appearance") {
          return (
            <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 p-2 pb-safe sm:items-center"
              role="dialog" aria-label={cs ? "Generátor postavy" : "Character generator"}>
              <div className="max-h-full w-full max-w-[440px] overflow-y-auto rounded-2xl border-2 border-[#3B536A] bg-[#131E2B] p-3">
                <div className="flex items-center justify-between pb-2">
                  <h3 className="text-[15px] font-black">{cs ? "Generátor postavy" : "Character generator"}</h3>
                  <ActionButton action="close" lang={lang} onClick={() => setDetail(null)} />
                </div>
                <CharacterGenerator appearance={s.appearance} lang={lang}
                  onChange={(ap) => update((st) => { st.appearance = ap; })} />
              </div>
            </div>
          );
        }
        if (detail.type === "combo") {
          const w = s.equipped.weapon;
          const g = s.equipped.gem;
          const atk = w ? WEAPON_ATTACKS[w.baseIdx % 6] : undefined;
          const gemDef = g ? GEM_DEFS[g.baseIdx % GEM_DEFS.length] : undefined;
          const evo = weaponEvolution(w);
          return (
            <DetailSheet lang={lang} kind={g ? itemSpriteKind(g) : "gem:opal"} seed={g?.seed ?? 1}
              title={cs ? "Zbraň + gem = třída" : "Weapon + gem = class"}
              close={() => setDetail(null)}>
              <p>
                {atk ? (cs ? atk.cs + " – " + atk.kindCs : atk.en + " – " + atk.kindEn) : "—"}
                {" + "}{gemDef ? (cs ? gemDef.cs : gemDef.en) : "—"}
                {" → "}<b>{cs ? cls.cs : cls.en}</b>
              </p>
              {atk && <p className="pt-1 text-[12px]">{shortLine(cs ? atk.descCs : atk.descEn)}</p>}
              {gemDef && <p className="pt-1 text-[12px]">{shortLine(cs ? gemDef.descCs : gemDef.descEn)}</p>}
              <p className="pt-2 text-[12px] font-bold text-[#F2B84B]">
                {cs ? "Úroveň zbraně" : "Weapon level"} {weaponLevel(w)} · {cs ? evo.cs : evo.en}
                {" · "}{cs ? "mistrovství" : "mastery"} {w ? masteryLevel(s, w.baseIdx) : 0}/20
                {" · "}{cs ? "stupeň gemu" : "gem tier"} {g?.gemTier ?? 1}/5
                {" · "}{cs ? "objevené kombinace" : "combos found"} {(s.combosSeen ?? []).length}/48
              </p>
              <p className="pt-1 text-[12px] text-[#93A7BA]">
                {cs
                  ? "Změna zbraně nebo gemu změní třídu i sadu schopností. Gemy slučuj v batohu (3 stejné → vyšší stupeň), zbraň získává XP a evolvuje bojem."
                  : "Changing weapon or gem changes your class and ability set. Merge gems in the bag (3 alike → higher tier); your weapon gains XP and evolves through combat."}
              </p>
            </DetailSheet>
          );
        }
        const ab = (cats.abilities ?? []).find((x) => x.id === detail.id)
          ?? forgedCatalogItem(s, detail.id) ?? undefined;
        if (!ab) return null;
        const lvl = s.abilityLevels[ab.id] ?? 0;
        const cost = abilityUpgradeCost(s, lvl);
        const name = cs ? ab.nameCs : ab.nameEn;
        return (
          <DetailSheet lang={lang} kind={ab.kind} seed={ab.seed} title={name} ring
            close={() => setDetail(null)}
            info={<InfoButton lang={lang} title={name} kind={ab.kind} seed={ab.seed}
              body={abilityInfoBody(s, lang, ab)} />}>
            <AbilityStatsView s={s} lang={lang} item={ab} />
            <div className="pt-2"><ActionButton action="upgrade-ability" lang={lang} full label={t(lang, "upgrade")}
              reqs={[{ kind: "gold", amount: cost, owned: s.gold }]}
              tooltipTitle={name} tooltipBody={cs ? ab.descCs : ab.descEn}
              disabled={s.gold < cost}
              onClick={() => update((st) => {
                const c = abilityUpgradeCost(st, st.abilityLevels[ab.id] ?? 0);
                if (st.gold < c) { toast(t(lang, "notEnough")); sfxOf(s, "sfx-ui-error"); return; }
                st.gold -= c;
                st.abilityLevels[ab.id] = (st.abilityLevels[ab.id] ?? 0) + 1; sfxOf(s, "sfx-ui-upgrade", 1.12);
              })} /></div>
          </DetailSheet>
        );
      })()}
    </div>
  );
}

// ---------------- OZVĚNY ----------------
export function EchoesPanel({ s, lang, update, toast, openPanel }: PanelProps) {
  const [page, setPage] = useState(0);
  const [selId, setSelId] = useState<string | null>(null);
  const d = derived(s);
  const per = 12;
  const pages = Math.max(1, Math.ceil(s.echoes.length / per));
  const items = s.echoes.slice(page * per, page * per + per);
  const activeCount = s.echoes.filter((e) => e.active).length;
  const busyEchoes = expeditionEchoIds(s);
  const sel = s.echoes.find((e) => e.id === selId) ?? null;

  return (
    <div className="relative flex flex-1 flex-col">
      <div className="flex flex-wrap items-center justify-center gap-1.5 pb-2">
        <RequirementChip lang={lang} compact req={{ kind: "echo", amount: 4, owned: activeCount, label: t(lang, "active") }} />
        <RequirementChip lang={lang} compact req={{ kind: "echoShards", amount: s.echoShards, owned: s.echoShards }} />
      </div>
      {s.echoes.length === 0 ? (
        <div className="flex flex-1 flex-col items-center justify-center gap-3 text-center">
          <PixelSprite kind="icon:echoes" seed={42} size={72} alt="" />
          <p className="max-w-[300px] text-sm text-[#93A7BA]">{t(lang, "noEchoes")}</p>
          <ActionButton action="prestige" lang={lang} label={t(lang, "prestige")}
            onClick={() => openPanel("prestige")} />
        </div>
      ) : (
        <>
          <div className="grid flex-1 grid-cols-4 content-start justify-items-center gap-2">
            {items.map((echo) => {
              const cls = CLASS_DEFS.find((c) => c.id === echo.classId) ?? CLASS_DEFS[0]!;
              const name = lang === "cs" ? cls.cs : cls.en;
              return (
                <IconBtn key={echo.id} kind={"class:" + echo.classId} seed={echo.seed} size={72} sprite={52} lang={lang}
                  editorId={`classes:${echo.classId}`}
                  badge={busyEchoes.has(echo.id) ? "🧭" : echo.active ? "✓" : undefined} sub={"Lv " + echo.level}
                  active={echo.active} dim={!echo.active}
                  statusLine={busyEchoes.has(echo.id) ? t(lang, "expeditionRunning")
                    : echo.active ? (lang === "cs" ? "V aktivní družině" : "In the active party")
                    : (lang === "cs" ? "Mimo družinu" : "Benched")}
                  tipBody={lang === "cs"
                    ? `DPS ${fmt(echoDps(s, echo, d))}, úroveň ${echo.level}. Klepnutí: aktivovat, vylepšit nebo obětovat.`
                    : `DPS ${fmt(echoDps(s, echo, d))}, level ${echo.level}. Tap: activate, upgrade or sacrifice.`}
                  ariaLabel={`${name} · ${t(lang, "echoFrom")} ${echo.date}`}
                  onClick={() => setSelId(echo.id)} />
              );
            })}
          </div>
          <Pager page={page} pages={pages} setPage={setPage} />
        </>
      )}
      {sel && (() => {
        const cls = CLASS_DEFS.find((c) => c.id === sel.classId) ?? CLASS_DEFS[0]!;
        const name = lang === "cs" ? cls.cs : cls.en;
        const cost = echoUpgradeCost(sel.level);
        return (
          <DetailSheet lang={lang} kind={"class:" + sel.classId} seed={sel.seed}
            title={`${name} · ${t(lang, "echoFrom")} ${sel.date}`} close={() => setSelId(null)}>
            <p>
              {t(lang, cls.role === "tank" ? "tank" : cls.role === "healer" ? "healer" : cls.role === "support" ? "support" : "dpsRole")}
              {" · "}DPS {fmt(echoDps(s, sel, d))} · {t(lang, "attackInterval")} {echoInterval(sel).toFixed(1)} s · {t(lang, "level")} {sel.level}
            </p>
            {busyEchoes.has(sel.id)
              ? <p className="pt-1 text-[12px] font-bold text-[#F2B84B]">🧭 {t(lang, "expeditionRunning")}</p>
              : <p className="pt-1 text-[12px] text-[#93A7BA]">{t(lang, "sacrificeDesc")}</p>}
            <div className="pt-2">
              <p className="text-[11px] font-bold text-[#93A7BA]">
                {lang === "cs"
                  ? "Ozvěna sesílá jen základní útoky; schopnosti třídy patří hrdinovi:"
                  : "The echo only makes basic attacks; class abilities belong to the hero:"}
              </p>
              {classAbilities(s, sel.classId).map((a) => (
                <div key={a.id} className="mt-1.5 rounded-xl bg-[#0D1420] p-2">
                  <div className="flex items-center gap-2">
                    <PixelSprite kind={a.kind} seed={a.seed} size={30} alt="" />
                    <b className="text-[12px]">{lang === "cs" ? a.nameCs : a.nameEn}</b>
                  </div>
                  <AbilityStatsView s={s} lang={lang} item={a} compact />
                </div>
              ))}
            </div>
            <div className="grid grid-cols-3 gap-2 pt-2">
              <ActionButton action={sel.active ? "bench" : "set-active"} lang={lang} full
                label={sel.active ? t(lang, "bench") : t(lang, "active")}
                status={sel.active ? "active" : undefined}
                statusLine={busyEchoes.has(sel.id) ? t(lang, "expeditionRunning") : undefined}
                disabled={busyEchoes.has(sel.id)}
                onClick={() => update((st) => {
                  const e = st.echoes.find((x) => x.id === sel.id);
                  if (!e) return;
                  if (!e.active && st.echoes.filter((x) => x.active).length >= 4) { toast(t(lang, "partyFull")); sfxOf(s, "sfx-ui-error"); return; }
                  e.active = !e.active;
                })} />
              <ActionButton action="upgrade" lang={lang} full label={t(lang, "upgrade")}
                reqs={[{ kind: "echoShards", amount: cost, owned: s.echoShards }]}
                tooltipBody={lang === "cs" ? `Úroveň ozvěny ${sel.level} → ${sel.level + 1}: silnější základní útoky.` : `Echo level ${sel.level} → ${sel.level + 1}: stronger basic attacks.`}
                disabled={s.echoShards < cost}
                onClick={() => update((st) => {
                  if (st.echoShards < cost) { toast(t(lang, "notEnough")); sfxOf(s, "sfx-ui-error"); return; }
                  st.echoShards -= cost;
                  const e = st.echoes.find((x) => x.id === sel.id);
                  if (e) e.level++;
                })} />
              <ActionButton action="sacrifice" lang={lang} full label={t(lang, "sacrifice")}
                tooltipBody={t(lang, "sacrificeDesc")}
                statusLine={busyEchoes.has(sel.id) ? t(lang, "expeditionRunning") : undefined}
                disabled={busyEchoes.has(sel.id)}
                onClick={() => {
                  update((st) => {
                    const strongest = st.echoes.filter((x) => x.active && x.id !== sel.id)
                      .sort((a, b) => b.power - a.power)[0];
                    if (strongest) strongest.power += sel.power * 0.35;
                    st.echoes = st.echoes.filter((x) => x.id !== sel.id);
                    toast(t(lang, "sacrifice") + " ✓"); sfxOf(s, "sfx-prestige", 0.8);
                  });
                  setSelId(null);
                }} />
            </div>
          </DetailSheet>
        );
      })()}
    </div>
  );
}

// ---------------- INVENTÁŘ (WoW styl, drag & drop) ----------------
interface DragState {
  item: Item; from: "bag" | Slot; x: number; y: number; over: string | null;
}

export function BagPanel({ s, lang, update, toast, setItemDetail }: PanelProps) {
  const [page, setPage] = useState(0);
  // 2.1.0: kategorie batohu místo filtru podle slotu
  type BagCat = "all" | "weapons" | "armor" | "gems" | "materials" | "currencies" | "other";
  const [cat, setCat] = useState<BagCat>("all");
  const [drag, setDrag] = useState<DragState | null>(null);
  // potvrzení destruktivní drop akce (rozebrat/prodat) – 2.3.0
  const [pendingDrop, setPendingDrop] = useState<
    { type: "destroy" | "sell"; item: Item } | null>(null);
  const [stackInfo, setStackInfo] = useState<
    { id: string; kind: string; cs: string; en: string; amount: number; desc?: string } | null>(null);
  const candRef = useRef<{ item: Item; from: "bag" | Slot; sx: number; sy: number; dragging: boolean } | null>(null);
  const suppressClickRef = useRef(0);
  const longTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const catOf = (i: Item): BagCat =>
    i.slot === "weapon" ? "weapons" : i.slot === "gem" ? "gems" : "armor";
  const filtered = s.inventory.filter((i) => cat === "all" || catOf(i) === cat);
  // 2.8.0: 64 slotů v základu (8×8) + bonusové sloty z upgradů;
  // stránkování jen když předmětů přeteče nad kapacitu.
  const capacity = bagCapacity(s);
  const per = capacity;
  // Měny a materiály jako položky batohu (ikona + množství)
  const currencyRows: { id: string; kind: string; cs: string; en: string; amount: number; color: string; desc: string }[] = [
    { id: "gold", kind: "currency:gold", cs: "Zlato", en: "Gold", amount: s.gold, color: "#F2B84B",
      desc: lang === "cs" ? "Základní měna z nepřátel. Platí vylepšení hrdiny a schopností, obchod a crafting. Prodej předmětu dává zlato ve výši hodnoty rozebrání." : "Basic currency from enemies. Pays hero and ability upgrades, the shop and crafting. Selling an item grants gold equal to its salvage value." },
    { id: "dust", kind: "currency:dust", cs: "Prach", en: "Dust", amount: s.dust, color: "#C8B9A5",
      desc: lang === "cs" ? "Magický prach z rozebírání předmětů. Platí kovárnu, crafting a vylepšení mazlíčků." : "Magic dust from salvaging items. Pays the forge, crafting and pet upgrades." },
    { id: "crystals", kind: "currency:crystals", cs: "Krystaly", en: "Crystals", amount: s.crystals, color: "#83C8F4",
      desc: lang === "cs" ? "Platí překování statů a ochranu kovárny od +5. Padají z elit, bossů a frakcí." : "Pays stat reforging and forge protection from +5. Drops from elites, bosses and factions." },
    { id: "shards", kind: "currency:shards", cs: "Střepy času", en: "Time shards", amount: s.shards, color: "#43DCC2",
      desc: lang === "cs" ? "Měna prestige: kupuje uzly souhvězdí. Získáš je ukončením běhu prestige." : "Prestige currency: buys constellation nodes. Earned by ending a run with prestige." },
    { id: "cores", kind: "currency:cores", cs: "Sluneční jádra", en: "Solar cores", amount: s.cores, color: "#F08A45",
      desc: lang === "cs" ? "Měna Zatmění, druhé prestige vrstvy. Odemyká třídy Zatmění." : "Eclipse currency, the second prestige layer. Unlocks Eclipse classes." },
    { id: "echoShards", kind: "currency:echoShards", cs: "Střepy ozvěn", en: "Echo shards", amount: s.echoShards, color: "#A98AF4",
      desc: lang === "cs" ? "Platí vylepšení ozvěn družiny. Padají ve věži a z expedic." : "Pays echo party upgrades. Drops in the tower and from expeditions." },
    { id: "dawnCrystals", kind: "currency:dawnCrystals", cs: "Úsvitné krystaly", en: "Dawn crystals", amount: s.dawnCrystals, color: "#F3CB68",
      desc: lang === "cs" ? "Měna Rozbřesku, třetí prestige vrstvy. Odemyká třídy rozbřesku." : "Daybreak currency, the third prestige layer. Unlocks Daybreak classes." },
    { id: "sparks", kind: "currency:sparks", cs: "Jiskry ozvěn", en: "Echo sparks", amount: s.clickTree.sparks, color: "#43DCC2",
      desc: lang === "cs" ? "Platí strom klikání. Získáváš je aktivním klepáním a combo milníky." : "Pays the Click Tree. Earned by active tapping and combo milestones." },
    { id: "essence", kind: "currency:essence", cs: "Esence schopností", en: "Ability essence", amount: s.workshop.essence, color: "#A98AF4",
      desc: lang === "cs" ? "Platí tvorbu vlastní schopnosti v dílně. Padá z elit a bossů při aktivní hře." : "Pays creating custom abilities in the workshop. Drops from elites and bosses during active play." },
  ];
  const materialRows = MATERIALS.map((m, i) => ({
    id: m.id, kind: m.iconKind, cs: m.nameCs, en: m.nameEn,
    amount: s.workshop.materials[i] ?? 0, color: m.color,
    desc: lang === "cs" ? m.descCs : m.descEn,
  }));
  const eggGroups = new Map<string, number>();
  for (const id of s.eggs) eggGroups.set(id, (eggGroups.get(id) ?? 0) + 1);
  const eggRows = [...eggGroups.entries()].map(([id, amount]) => {
    const pet = PET_BY_ID.get(id);
    return {
      id, kind: "egg:" + id, amount, color: "#F3CB68",
      cs: "Vejce: " + (pet?.cs ?? id), en: "Egg: " + (pet?.en ?? id),
    };
  });
  const catCounts: Record<BagCat, number> = {
    all: s.inventory.length,
    weapons: s.inventory.filter((i) => catOf(i) === "weapons").length,
    armor: s.inventory.filter((i) => catOf(i) === "armor").length,
    gems: s.inventory.filter((i) => catOf(i) === "gems").length,
    materials: materialRows.reduce((a, r) => a + r.amount, 0),
    currencies: currencyRows.filter((r) => r.amount > 0).length,
    other: s.eggs.length,
  };
  const catDefs: { id: BagCat; cs: string; en: string; kind: string }[] = [
    { id: "all", cs: "Vše", en: "All", kind: "action:filter" },
    { id: "weapons", cs: "Zbraně", en: "Weapons", kind: "item:weapon" },
    { id: "armor", cs: "Zbroj a vybavení", en: "Armor & gear", kind: "item:armor" },
    { id: "gems", cs: "Gemy", en: "Gems", kind: "gem:opal" },
    { id: "materials", cs: "Materiály", en: "Materials", kind: "currency:dust" },
    { id: "currencies", cs: "Měny", en: "Currencies", kind: "currency:gold" },
    { id: "other", cs: "Ostatní", en: "Other", kind: "egg:pet-z1" },
  ];
  // Odhad výnosu rozebrání a největší skupina gemů pro čipy akcí (1.4.0).
  const salvageable = (it: Item) => !(it.locked || it.slot === "gem"
    || it.setPieceId || it.legendaryId
    || it.rarity === "legendary" || it.rarity === "echo");
  const salvageYield = s.inventory.reduce((sum, it) =>
    salvageable(it) ? sum + salvageValue(it, eventMults(s).dust) : sum, 0);
  const salvageMaterialYield = s.inventory.reduce((sum, it) =>
    salvageable(it) ? sum + salvageMaterials(it).amount : sum, 0);
  const gemGroups = new Map<string, number>();
  for (const it of s.inventory) {
    if (it.slot !== "gem") continue;
    const key = (it.baseIdx % GEM_DEFS.length) + ":" + (it.gemTier ?? 1);
    gemGroups.set(key, (gemGroups.get(key) ?? 0) + 1);
  }
  const bestGemGroup = Math.max(0, ...gemGroups.values());
  const pages = Math.max(1, Math.ceil(filtered.length / per));
  // po rozebrání/sloučení nesmí zůstat prázdná stránka za koncem (1.0.1)
  const safePage = Math.min(page, pages - 1);
  const items = filtered.slice(safePage * per, safePage * per + per);

  const doDrop = (item: Item, from: "bag" | Slot, dropKey: string) => {
    // Drop plochy v inventáři (2.3.0): kovárna / rozebrání / prodej /
    // spojování gemů přetažením místo hledání tlačítek.
    if (dropKey === "drop:forge") {
      setItemDetail(item, "forge");
      return;
    }
    if (dropKey === "drop:merge") {
      if (item.slot !== "gem") {
        toast(lang === "cs" ? "Sem patří jen gemy." : "Only gems belong here.");
        return;
      }
      update((st) => {
        const ok = mergeOneGemGroup(st,
          item.baseIdx % GEM_DEFS.length, item.gemTier ?? 1);
        sfxOf(s, ok ? "sfx-gem-merge" : "sfx-ui-error");
        toast(ok
          ? (lang === "cs" ? "Gemy sloučeny ✓" : "Gems merged ✓")
          : (lang === "cs" ? "Potřebuješ 3 gemy stejné rodiny a stupně"
            : "You need 3 gems of the same family and tier"));
      });
      return;
    }
    if (dropKey === "drop:destroy" || dropKey === "drop:sell") {
      if (from !== "bag") {
        toast(lang === "cs" ? "Nejdřív předmět sundej do batohu."
          : "Unequip the item into the bag first.");
        return;
      }
      if (item.locked || item.legendaryId) {
        toast(item.legendaryId
          ? (lang === "cs" ? "Unikátní legendární zbraň nelze zničit ani prodat."
            : "Unique legendary weapons cannot be destroyed or sold.")
          : (lang === "cs" ? "Předmět je zamčený – nejdřív ho odemkni."
            : "The item is locked – unlock it first."));
        sfxOf(s, "sfx-ui-error");
        return;
      }
      setPendingDrop({ type: dropKey === "drop:destroy" ? "destroy" : "sell", item });
      return;
    }
    if (dropKey.startsWith("slot:")) {
      const slot = dropKey.slice(5) as Slot;
      if (item.slot !== slot) {
        toast((lang === "cs" ? "Sem patří: " : "This slot takes: ") + SLOT_LABELS[item.slot][lang]);
        return;
      }
      if (from === slot) return;
      update((st) => {
        const it = st.inventory.find((i) => i.uid === item.uid);
        if (!it) return;
        const old = st.equipped[slot];
        st.inventory = st.inventory.filter((i) => i.uid !== it.uid);
        if (old) st.inventory.push(old);
        st.equipped[slot] = it;
      });
      toast(t(lang, "equip") + " ✓"); sfxOf(s, "sfx-ui-equip");
    } else if (dropKey === "bag" || dropKey.startsWith("bagitem:")) {
      if (from !== "bag") {
        update((st) => {
          const it = st.equipped[from];
          if (!it || it.uid !== item.uid) return;
          delete st.equipped[from];
          st.inventory.push(it);
        });
        toast(t(lang, "unequip") + " ✓"); sfxOf(s, "sfx-ui-equip", 0.8);
      } else if (dropKey.startsWith("bagitem:")) {
        const targetUid = dropKey.slice(8);
        if (targetUid === item.uid) return;
        // gem na gem stejné rodiny a stupně = spojení (2.3.0)
        const target = s.inventory.find((i) => i.uid === targetUid);
        if (item.slot === "gem" && target?.slot === "gem"
          && item.baseIdx % GEM_DEFS.length === target.baseIdx % GEM_DEFS.length
          && (item.gemTier ?? 1) === (target.gemTier ?? 1)) {
          update((st) => {
            const ok = mergeOneGemGroup(st,
              item.baseIdx % GEM_DEFS.length, item.gemTier ?? 1);
            sfxOf(s, ok ? "sfx-gem-merge" : "sfx-ui-error");
            toast(ok
              ? (lang === "cs" ? "Gemy sloučeny ✓" : "Gems merged ✓")
              : (lang === "cs" ? "Potřebuješ 3 gemy stejné rodiny a stupně"
                : "You need 3 gems of the same family and tier"));
          });
          return;
        }
        update((st) => {
          const a = st.inventory.findIndex((i) => i.uid === item.uid);
          const b = st.inventory.findIndex((i) => i.uid === targetUid);
          if (a < 0 || b < 0) return;
          const tmp = st.inventory[a]!;
          st.inventory[a] = st.inventory[b]!;
          st.inventory[b] = tmp;
        });
      }
    }
  };

  useEffect(() => {
    const move = (e: PointerEvent) => {
      const cand = candRef.current;
      if (!cand) return;
      const dx = e.clientX - cand.sx, dy = e.clientY - cand.sy;
      if (!cand.dragging && Math.hypot(dx, dy) > 14) {
        cand.dragging = true;
        if (longTimer.current) clearTimeout(longTimer.current);
      }
      if (cand.dragging) {
        const el = document.elementFromPoint(e.clientX, e.clientY)?.closest("[data-drop]") as HTMLElement | null;
        setDrag({ item: cand.item, from: cand.from, x: e.clientX, y: e.clientY, over: el?.dataset.drop ?? null });
      }
    };
    const up = (e: PointerEvent) => {
      const cand = candRef.current;
      if (longTimer.current) clearTimeout(longTimer.current);
      if (cand?.dragging) {
        suppressClickRef.current = Date.now();
        const el = document.elementFromPoint(e.clientX, e.clientY)?.closest("[data-drop]") as HTMLElement | null;
        const dropKey = el?.dataset.drop;
        // puštění na sebe = klepnutí -> detail
        if (dropKey === "bagitem:" + cand.item.uid || dropKey === "slot:" + cand.from) {
          setItemDetail(cand.item);
        } else if (dropKey) {
          doDrop(cand.item, cand.from, dropKey);
        }
      }
      candRef.current = null;
      setDrag(null);
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
    window.addEventListener("pointercancel", up);
    return () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", up);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [s, lang]);

  const dragProps = (item: Item, from: "bag" | Slot) => ({
    onPointerDown: (e: RPointerEvent) => {
      candRef.current = { item, from, sx: e.clientX, sy: e.clientY, dragging: false };
      if (longTimer.current) clearTimeout(longTimer.current);
      longTimer.current = setTimeout(() => {
        if (candRef.current && !candRef.current.dragging) {
          suppressClickRef.current = Date.now();
          candRef.current = null;
          setItemDetail(item);
        }
      }, 520);
    },
    onClick: () => {
      if (Date.now() - suppressClickRef.current < 350) return;
      setItemDetail(item);
    },
    onContextMenu: (e: React.MouseEvent) => e.preventDefault(),
  });

  const slotCell = (slot: Slot) => {
    const it = s.equipped[slot];
    const over = drag?.over === "slot:" + slot;
    const valid = drag && drag.item.slot === slot;
    return (
      <div key={slot} data-drop={"slot:" + slot}
        className={`item-tile relative flex items-center justify-center rounded-xl border bg-[#0D1420] ${it ? "rarity-" + it.rarity : ""}`}
        style={{
          width: 46, height: 46,
          borderColor: over ? (valid ? "#43DCC2" : "#F06B78") : "#26384A",
          borderStyle: it ? "solid" : "dashed",
          boxShadow: over && valid ? "0 0 12px rgba(67,220,194,0.8)"
            : it ? rarityGlow(it.rarity) : undefined,
        }}>
        {it ? (
          <button type="button" aria-label={`${SLOT_LABELS[slot][lang]}: ${itemDisplayName(it, lang)}`}
            title={`${SLOT_LABELS[slot][lang]}: ${itemDisplayName(it, lang)} · ${fmt(it.power)}${it.plus > 0 ? " +" + it.plus : ""}`}
            className="flex h-full w-full touch-none items-center justify-center" {...dragProps(it, slot)}>
            <PixelSprite kind={itemSpriteKind(it)} seed={it.seed} size={38} alt="" />
            <RarityMark rarity={it.rarity} />
            {it.plus > 0 && (
              <span className="absolute -right-1 -top-1 rounded-full bg-[#F2B84B] px-1 text-[9px] font-black text-[#241A02]">+{it.plus}</span>
            )}
          </button>
        ) : (
          <span className="opacity-40" aria-label={`${SLOT_LABELS[slot][lang]}: ${t(lang, "emptySlot")}`}>
            <PixelSprite kind={slot === "gem" ? "gem:ruby" : "item:" + slot} seed={hashSeed(slot)} size={32} alt="" />
          </span>
        )}
      </div>
    );
  };

  const autoEquip = () => update((st) => {
    // Skóre bere v potaz affixy, set, legendu, stupeň gemu i úroveň
    // zbraně; typ zbraně a rodina gemu se nemění, aby auto-equip
    // hráči bez varování nezměnil třídu a sadu schopností (1.0.1).
    const score = (i: Item) => i.power * (1 + i.plus * 0.12) *
      (1 + Math.min(0.6, i.affixes.reduce((a, x) => a + Math.max(0, x.value), 0))) *
      (i.setPieceId ? 1.15 : 1) * (i.legendaryId ? 1.25 : 1) *
      (i.slot === "gem" ? 1 + ((i.gemTier ?? 1) - 1) * 0.25 : 1) *
      (i.slot === "weapon" ? 1 + (weaponLevel(i) - 1) * 0.02 : 1);
    for (const slot of SLOTS) {
      const current = st.equipped[slot];
      const best = [...st.inventory, ...(current ? [current] : [])]
        .filter((i) => i.slot === slot &&
          (slot !== "weapon" || !current || i.baseIdx % 6 === current.baseIdx % 6) &&
          (slot !== "gem" || !current || i.baseIdx % GEM_DEFS.length === current.baseIdx % GEM_DEFS.length))
        .sort((a, b) => score(b) - score(a))[0];
      if (best && best.uid !== st.equipped[slot]?.uid) {
        const old = st.equipped[slot];
        st.inventory = st.inventory.filter((i) => i.uid !== best.uid);
        if (old) st.inventory.push(old);
        st.equipped[slot] = best;
      }
    }
    toast(t(lang, "autoEquip") + " ✓"); sfxOf(s, "sfx-ui-equip");
  });

  const salvageAll = () => update((st) => {
    const keep: Item[] = [];
    let dust = 0;
    let materials = 0;
    for (const it of st.inventory) {
      if (it.locked || it.slot === "gem" || it.setPieceId || it.legendaryId || it.rarity === "legendary" || it.rarity === "echo") keep.push(it);
      else {
        dust += salvageValue(it, eventMults(st).dust);
        materials += grantSalvageMaterials(st, it);
      }
    }
    st.inventory = keep;
    st.dust += dust;
    toast("+" + dust + " " + (lang === "cs" ? "prachu" : "dust")
      + " · +" + materials + " " + (lang === "cs" ? "úlomků" : "shards"));
    sfxOf(s, "sfx-ui-salvage");
  });

  const sortBag = () => update((st) => {
    st.inventory.sort((a, b) => b.power - a.power);
    toast(t(lang, "sortBag") + " ✓");
  });

  const stackTile = (row: { id: string; kind: string; cs: string; en: string; amount: number; color: string; desc?: string }) => (
    <button key={row.id} type="button"
      aria-label={`${lang === "cs" ? row.cs : row.en}: ${fmt(row.amount)}`}
      title={`${lang === "cs" ? row.cs : row.en}: ${fmt(row.amount)}${row.desc ? " – " + row.desc : ""}`}
      className="item-tile relative flex min-h-[64px] flex-col items-center justify-center gap-0.5 rounded-lg border bg-[#131E2B] px-1 py-1.5"
      style={{ borderColor: "#26384A", opacity: row.amount > 0 ? 1 : 0.45 }}
      onClick={() => setStackInfo(row)}>
      <PixelSprite kind={row.kind} seed={hashSeed(row.id)} size={36} alt="" />
      <span className="text-center text-[10px] font-bold leading-tight text-[#B8C5D1]">
        {lang === "cs" ? row.cs : row.en}
      </span>
      <span className="text-[12px] font-black leading-none" style={{ color: row.color }}>
        {fmt(row.amount)}
      </span>
    </button>
  );

  return (
    <div className="relative flex flex-1 flex-col">
      {/* kategorie batohu (2.1.0): vše / zbraně / zbroj / gemy /
          materiály / měny / ostatní, každá s počtem kusů */}
      <div className="flex flex-wrap items-center justify-center gap-1.5 pb-2" role="group"
        aria-label={lang === "cs" ? "Kategorie batohu" : "Bag categories"}>
        {catDefs.map((c) => (
          <button key={c.id} type="button" aria-pressed={cat === c.id}
            aria-label={`${lang === "cs" ? c.cs : c.en} (${fmt(catCounts[c.id])})`}
            title={lang === "cs" ? c.cs : c.en}
            className={`ui-btn flex min-h-[44px] items-center gap-1.5 rounded-full border px-2.5 py-1 ${cat === c.id ? "ui-selected border-[#43DCC2]" : "border-[#26384A] bg-[#131E2B]"}`}
            onClick={() => { setCat(c.id); setPage(0); }}>
            <PixelSprite kind={c.kind} seed={hashSeed("bagcat-" + c.id)} size={22} alt="" />
            <span className="text-[11px] font-black">{lang === "cs" ? c.cs : c.en}</span>
            <span className="rounded-full bg-black/45 px-1.5 text-[10px] font-black text-[#8FF0DC]">
              {fmt(catCounts[c.id])}
            </span>
          </button>
        ))}
      </div>

      <div className="flex min-h-0 flex-1 flex-row items-start justify-center gap-3">
        {/* vlevo: výbava hrdiny a pod ní všech 20 statistik mini (2.8.0) */}
        <div className="flex w-[302px] shrink-0 flex-col items-center">
          <div className="flex items-start justify-center gap-2">
            <div className="flex flex-col gap-1.5">
              {(["helm", "armor", "cloak", "gloves", "boots"] as Slot[]).map(slotCell)}
            </div>
            <div className="flex w-[170px] flex-col items-center rounded-2xl border border-[#1A2939] bg-[#0D1420]/70 px-1 pb-1 pt-1">
              <CharacterDoll s={s} lang={lang} size={164} />
              <span className="text-[10px] font-bold text-[#93A7BA]">
                {lang === "cs" ? CLASS_DEFS.find((c) => c.id === s.classId)?.cs : CLASS_DEFS.find((c) => c.id === s.classId)?.en}
                {" · "}{t(lang, "level")} {s.level}
              </span>
            </div>
            <div className="flex flex-col gap-1.5">
              {(["weapon", "gem", "offhand", "ring", "amulet"] as Slot[]).map(slotCell)}
            </div>
          </div>
          <div className="w-full pt-2">
            <HeroStatsMini s={s} lang={lang} />
          </div>
          <p className="py-1 text-center text-[10px] font-bold text-[#5D6C7A]">{t(lang, "dragHint")}</p>
        </div>

        {/* vpravo po celé velikosti: kolonky pro předměty (2.8.0) */}
        <div className="flex min-w-0 flex-1 flex-col items-center self-stretch">
          <div className="flex w-full max-w-[560px] items-center gap-2 pb-1.5"
            role="note"
            aria-label={lang === "cs"
              ? `Obsazenost batohu ${s.inventory.length} z ${capacity} slotů`
              : `Bag usage ${s.inventory.length} of ${capacity} slots`}>
            <span className={`text-[11px] font-black tabular-nums ${s.inventory.length > capacity ? "text-[#F06B78]" : "text-[#93A7BA]"}`}>
              {s.inventory.length}/{capacity}
            </span>
            <span className="block h-[6px] flex-1 overflow-hidden rounded-full bg-[#1A2939]" aria-hidden="true">
              <span className={`block h-full rounded-full ${s.inventory.length > capacity ? "bg-[#F06B78]" : s.inventory.length >= capacity ? "bg-[#F2B84B]" : "bg-[#43DCC2]"}`}
                style={{ width: `${Math.min(100, s.inventory.length / Math.max(1, capacity) * 100)}%` }} />
            </span>
            <span className="text-[10px] font-bold text-[#5D6C7A]">
              {s.inventory.length > capacity
                ? (lang === "cs" ? "nad kapacitu – vzácné kusy se neztratí" : "over capacity – precious pieces are kept")
                : s.inventory.length >= capacity
                  ? (lang === "cs" ? "plný – nový loot se rozebere na prach" : "full – new loot salvages to dust")
                  : (lang === "cs" ? "slotů" : "slots")}
            </span>
          </div>
          {(cat === "materials" || cat === "currencies" || cat === "other") ? (
            <>
              <div className="grid w-full max-w-[640px] gap-1.5" style={{ gridTemplateColumns: "repeat(auto-fill, minmax(118px, 1fr))" }}>
                {(cat === "materials" ? materialRows
                  : cat === "currencies" ? currencyRows : eggRows).map(stackTile)}
              </div>
              {cat === "other" && eggRows.length === 0 && (
                <p className="pt-2 text-center text-[11px] text-[#93A7BA]">
                  {lang === "cs"
                    ? "Žádná vejce mazlíčků. Vejce padají z bossů a expedic."
                    : "No pet eggs. Eggs drop from bosses and expeditions."}
                </p>
              )}
            </>
          ) : (
            <>
              <div data-drop="bag" data-tut="bag-grid"
                className="grid grid-cols-8 gap-1 rounded-2xl border p-1.5"
                style={{
                  borderColor: drag?.over === "bag" ? "#43DCC2" : "#1A2939",
                  background: drag?.over === "bag" ? "rgba(67,220,194,0.08)" : "rgba(13,20,32,0.7)",
                }}>
                {Array.from({ length: Math.max(per, items.length) }, (_, i) => {
                  const item = items[i];
                  if (!item) {
                    return <div key={"empty" + i} className="rounded-lg border border-[#131E2B] bg-[#0D1420]"
                      style={{ width: 54, height: 54 }} aria-hidden="true" />;
                  }
                  return (
                    <div key={item.uid} data-drop={"bagitem:" + item.uid} className="relative">
                      <button type="button" aria-label={itemDisplayName(item, lang)}
                        data-editor={`item:${item.uid}`}
                        title={`${itemDisplayName(item, lang)} · ${RARITIES.find((r) => r.id === item.rarity)?.[lang] ?? item.rarity} · ${fmt(item.power)}${item.plus > 0 ? " +" + item.plus : ""}`}
                        className={`item-tile rarity-${item.rarity} relative flex touch-none items-center justify-center rounded-lg border border-[#26384A] bg-[#131E2B]`}
                        style={{
                          width: 54, height: 54,
                          boxShadow: rarityGlow(item.rarity),
                          opacity: drag?.item.uid === item.uid ? 0.35 : 1,
                        }}
                        {...dragProps(item, "bag")}>
                        <PixelSprite kind={itemSpriteKind(item)} seed={item.seed} size={44} alt="" />
                        <RarityMark rarity={item.rarity} />
                        {item.plus > 0 && (
                          <span className="absolute -right-1 -top-1 rounded-full bg-[#F2B84B] px-0.5 text-[8px] font-black text-[#241A02]">+{item.plus}</span>
                        )}
                        {item.setPieceId && <span className="absolute bottom-1.5 left-0.5 text-[8px] font-black text-[#43DCC2]" aria-hidden="true">S</span>}
                        {item.slot === "gem" && (item.gemTier ?? 1) > 1 && (
                          <span className="absolute bottom-1.5 left-0.5 rounded bg-[#43DCC2] px-0.5 text-[8px] font-black text-[#08131B]">T{item.gemTier}</span>
                        )}
                        {item.locked && <span className="absolute bottom-0 right-0 text-[8px]" aria-hidden="true">🔒</span>}
                      </button>
                    </div>
                  );
                })}
              </div>
              {filtered.length === 0 && (
                <p className="pt-1 text-center text-[11px] text-[#93A7BA]">{t(lang, "emptyBag")}</p>
              )}
              <Pager page={safePage} pages={pages} setPage={setPage} />
            </>
          )}

          {/* Drop plochy (2.3.0): přetáhni předmět místo hledání
              tlačítka – kovárna, rozebrání, prodej, spojení gemů.
              Klepnutí na předmět otevře detail s týmiž akcemi. */}
          <div className="flex w-full max-w-[640px] gap-1.5 pt-2"
            aria-label={lang === "cs" ? "Drop plochy" : "Drop zones"}>
            <DropZone dropKey="drop:forge" icon="action:forge"
              seed={hashSeed("drop-forge")}
              label={lang === "cs" ? "Kovárna" : "Forge"}
              hint={lang === "cs" ? "přetáhni = vylepšit" : "drag = upgrade"}
              active={!!drag} valid={drag?.over === "drop:forge"} />
            <DropZone dropKey="drop:merge" icon="gem:opal"
              seed={hashSeed("drop-merge")}
              label={lang === "cs" ? "Spojit gemy" : "Merge gems"}
              hint={lang === "cs" ? "3 stejné → vyšší" : "3 alike → higher"}
              active={!!drag} valid={drag?.over === "drop:merge"} />
            <DropZone dropKey="drop:destroy" icon="action:salvage"
              seed={hashSeed("drop-destroy")} danger
              label={lang === "cs" ? "Rozebrat" : "Destroy"}
              hint={lang === "cs" ? "prach + úlomky" : "dust + shards"}
              active={!!drag} valid={drag?.over === "drop:destroy"} />
            <DropZone dropKey="drop:sell" icon="currency:gold"
              seed={hashSeed("drop-sell")}
              label={lang === "cs" ? "Prodat" : "Sell"}
              hint={lang === "cs" ? "za zlato" : "for gold"}
              active={!!drag} valid={drag?.over === "drop:sell"} />
          </div>

          <div className="mt-auto flex flex-wrap items-center justify-center gap-2 pt-2">
            <ActionButton action="auto-equip" lang={lang} onClick={autoEquip} />
            <ActionButton action="sort" lang={lang} onClick={sortBag} />
            <ActionButton action="salvage-all" lang={lang} onClick={salvageAll}
              rewards={salvageYield > 0 ? [{ kind: "dust", amount: salvageYield }, { kind: "material", amount: salvageMaterialYield }] : []}
              statusLine={salvageYield > 0 ? undefined
                : (lang === "cs" ? "Není co rozebrat (chráněné kusy zůstávají)." : "Nothing to salvage (protected pieces stay).")} />
            <ActionButton action="merge-gems" lang={lang} showPrice
              reqs={[{ kind: "item", amount: 3, owned: bestGemGroup, icon: "gem:opal",
                label: lang === "cs" ? "stejné gemy" : "matching gems" }]}
              onClick={() => update((st) => {
                const n = mergeGems(st);
                sfxOf(s, n > 0 ? "sfx-gem-merge" : "sfx-ui-error");
                toast(n > 0
                  ? (lang === "cs" ? `Sloučeno gemů: ${n} ✓` : `Gems merged: ${n} ✓`)
                  : (lang === "cs" ? "Potřebuješ 3 gemy stejné rodiny a stupně" : "You need 3 gems of the same family and tier"));
              })} />
            <RequirementChip lang={lang} compact
              req={{ kind: "item", amount: capacity, owned: s.inventory.length, label: t(lang, "bag") }} />
          </div>
        </div>
      </div>

      {/* potvrzení destruktivní drop akce (2.3.0) */}
      {pendingDrop && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 p-2 pb-safe sm:items-center"
          role="dialog"
          aria-label={pendingDrop.type === "destroy"
            ? (lang === "cs" ? "Rozebrat předmět" : "Destroy item")
            : (lang === "cs" ? "Prodat předmět" : "Sell item")}>
          <div className="detail-in w-full max-w-[340px] rounded-2xl border-2 border-[#3B536A] bg-[#131E2B] p-3">
            <DetailHeader kind={itemSpriteKind(pendingDrop.item)}
              seed={pendingDrop.item.seed}
              title={itemDisplayName(pendingDrop.item, lang)}
              titleColor={rarityColor(pendingDrop.item.rarity)}
              sub={pendingDrop.type === "destroy"
                ? (lang === "cs" ? "Rozebrat na suroviny? Nevratné." : "Destroy into materials? Irreversible.")
                : (lang === "cs" ? "Prodat za zlato? Nevratné." : "Sell for gold? Irreversible.")}
              dmgLabel={pendingDrop.type === "destroy"
                ? (lang === "cs" ? "Výnos" : "Yield")
                : (lang === "cs" ? "Cena" : "Price")}
              dmgValue={pendingDrop.type === "destroy"
                ? `+${fmt(salvageValue(pendingDrop.item, eventMults(s).dust))} ${lang === "cs" ? "prachu" : "dust"}`
                : `+${fmt(sellValue(pendingDrop.item))} ${lang === "cs" ? "zlata" : "gold"}`} />
            <div className="grid grid-cols-2 gap-2 pt-3">
              <ActionButton action="cancel" lang={lang} full
                label={lang === "cs" ? "Zrušit" : "Cancel"}
                onClick={() => setPendingDrop(null)} />
              <ActionButton
                action={pendingDrop.type === "destroy" ? "salvage" : "sell"}
                lang={lang} full
                label={pendingDrop.type === "destroy"
                  ? (lang === "cs" ? "Rozebrat" : "Destroy")
                  : (lang === "cs" ? "Prodat" : "Sell")}
                rewards={pendingDrop.type === "destroy"
                  ? [{ kind: "dust", amount: salvageValue(pendingDrop.item, eventMults(s).dust) },
                     { kind: "material", amount: salvageMaterials(pendingDrop.item).amount,
                       icon: MATERIALS[salvageMaterials(pendingDrop.item).band]!.iconKind,
                       label: lang === "cs" ? MATERIALS[salvageMaterials(pendingDrop.item).band]!.nameCs : MATERIALS[salvageMaterials(pendingDrop.item).band]!.nameEn }]
                  : [{ kind: "gold", amount: sellValue(pendingDrop.item) }]}
                onClick={() => {
                  const it = pendingDrop.item;
                  update((st) => {
                    if (!st.inventory.some((i) => i.uid === it.uid)) return;
                    st.inventory = st.inventory.filter((i) => i.uid !== it.uid);
                    if (pendingDrop.type === "destroy") {
                      const dustGain = salvageValue(it, eventMults(st).dust);
                      st.dust += dustGain;
                      const matGain = grantSalvageMaterials(st, it);
                      toast("+" + dustGain + " " + (lang === "cs" ? "prachu" : "dust")
                        + " · +" + matGain + " " + (lang === "cs" ? "úlomků" : "shards"));
                      sfxOf(s, "sfx-ui-salvage");
                    } else {
                      const goldGain = sellValue(it);
                      st.gold += goldGain;
                      toast("+" + fmt(goldGain) + " " + (lang === "cs" ? "zlata" : "gold"));
                      sfxOf(s, "sfx-ui-salvage", 1.2);
                    }
                  });
                  setPendingDrop(null);
                }} />
            </div>
          </div>
        </div>
      )}

      {/* info měny/materiálu/vejce po klepnutí (2.3.0) */}
      {stackInfo && (
        <DetailSheet lang={lang} kind={stackInfo.kind}
          seed={hashSeed(stackInfo.id)}
          title={lang === "cs" ? stackInfo.cs : stackInfo.en}
          close={() => setStackInfo(null)}>
          <DetailRows rows={[{
            icon: stackInfo.kind, iconSeed: hashSeed(stackInfo.id),
            label: lang === "cs" ? "Množství" : "Amount",
            value: fmt(stackInfo.amount),
          }]} />
          {stackInfo.desc && <p className="pt-2">{stackInfo.desc}</p>}
        </DetailSheet>
      )}

      {/* duch taženého předmětu */}
      {drag && (
        <div className="pointer-events-none fixed z-[60] flex items-center justify-center rounded-xl border border-[#26384A] bg-[#131E2B]/95 shadow-2xl"
          style={{
            left: drag.x - 28, top: drag.y - 28, width: 56, height: 56,
            boxShadow: rarityGlow(drag.item.rarity),
          }}>
          <PixelSprite kind={itemSpriteKind(drag.item)} seed={drag.item.seed} size={46} alt="" />
          <RarityMark rarity={drag.item.rarity} />
        </div>
      )}
    </div>
  );
}

// ---------------- SOUHVĚZDÍ ----------------
export function ConstellationPanel({ s, lang, update, toast }: PanelProps) {
  const [branch, setBranch] = useState<string>("power");
  const [sel, setSel] = useState<CatalogItem | null>(null);
  const cats = catalogsOf(s);
  const nodes = (cats.constellation ?? []).filter((n) => n.id.startsWith(branch + "-"));
  const ownedInBranch = nodes.filter((n) => s.constellation.includes(n.id)).length;
  const branchIcons: Record<string, string> = {
    power: "icon:sword", speed: "icon:boot", luck: "icon:clover", echoes: "icon:echoes",
  };
  const respecRefund = (cats.constellation ?? [])
    .filter((n) => s.constellation.includes(n.id))
    .reduce((a, n) => a + n.value2, 0);
  const respecCost = respecRefund > 0 ? Math.max(1, Math.floor(respecRefund * 0.1)) : 0;

  return (
    <div className="relative flex flex-1 flex-col">
      <div className="flex items-center justify-center gap-2 pb-2">
        {BRANCHES.map((b) => (
          <IconBtn key={b.id} kind={branchIcons[b.id] ?? "node:power"} seed={hashSeed(b.id)}
            size={52} sprite={36} active={branch === b.id} lang={lang}
            tipBody={lang === "cs" ? `Větev souhvězdí: ${b.cs}. Uzly se kupují postupně za střepy času.` : `Constellation branch: ${b.en}. Nodes are bought in order for time shards.`}
            ariaLabel={lang === "cs" ? b.cs : b.en} onClick={() => setBranch(b.id)} />
        ))}
        <RequirementChip lang={lang} req={{ kind: "shards", amount: s.shards, owned: s.shards }} />
      </div>
      <div className="grid flex-1 grid-cols-5 content-center justify-items-center gap-2">
        {nodes.map((node, i) => {
          const owned = s.constellation.includes(node.id);
          const available = !owned && i === ownedInBranch;
          return (
            <IconBtn key={node.id} kind={node.kind} seed={node.seed} size={56} sprite={36} lang={lang}
              editorId={`constellation:${node.id}`}
              badge={owned ? "✓" : undefined}
              reqs={owned ? [] : [{ kind: "shards", amount: node.value2, owned: s.shards }]}
              status={owned ? "done" : !available ? "locked" : undefined}
              tipBody={(lang === "cs" ? node.descCs : node.descEn) +
                (!owned && !available ? (lang === "cs" ? " Nejdřív kup předchozí uzel větve." : " Buy the previous branch node first.") : "")}
              active={owned} dim={!owned && !available}
              border={available ? "#F2B84B" : undefined}
              ariaLabel={`${lang === "cs" ? node.nameCs : node.nameEn} – ${node.value2}`}
              onClick={() => setSel(node)} />
          );
        })}
      </div>
      <div className="pt-2"><ActionButton action="respec" lang={lang} full
        label={t(lang, "respec") + " (10 %)"}
        reqs={respecCost > 0 ? [{ kind: "shards", amount: respecCost, owned: s.shards }] : []}
        rewards={respecRefund > 0 ? [{ kind: "shards", amount: respecRefund }] : []}
        tooltipBody={lang === "cs"
          ? "Vrátí všechny koupené uzly souhvězdí; poplatek je 10 % z vrácených střepů času."
          : "Refunds all bought constellation nodes; the fee is 10% of the refunded time shards."}
        disabled={respecRefund <= 0 || s.shards < respecCost}
        onClick={() => update((st) => {
          const refund = (catalogsOf(st).constellation ?? [])
            .filter((n) => st.constellation.includes(n.id))
            .reduce((a, n) => a + n.value2, 0);
          if (refund <= 0) { toast(t(lang, "respec") + " ✓"); return; }
          const cost = Math.max(1, Math.floor(refund * 0.1));
          if (st.shards < cost) { toast(t(lang, "notEnough")); sfxOf(s, "sfx-ui-error"); return; }
          st.shards = st.shards - cost + refund;
          st.constellation = [];
          toast(t(lang, "respec") + " ✓"); sfxOf(s, "sfx-ui-close");
        })} /></div>
      {sel && (() => {
        const owned = s.constellation.includes(sel.id);
        const idx = nodes.findIndex((n) => n.id === sel.id);
        const available = !owned && idx === ownedInBranch;
        return (
          <DetailSheet lang={lang} kind={sel.kind} seed={sel.seed}
            title={lang === "cs" ? sel.nameCs : sel.nameEn} close={() => setSel(null)}>
            <p>{shortLine(lang === "cs" ? sel.descCs : sel.descEn)}</p>
            <div className="flex flex-wrap items-center gap-1.5 pt-1.5">
              <span className="rounded-full bg-[#173A3A] px-2 py-0.5 text-[11px] font-black text-[#8FF0DC]">+{Math.round(sel.value * 100)} %</span>
              <RequirementChip lang={lang} req={{ kind: "shards", amount: sel.value2, owned: s.shards, reward: owned }} />
            </div>
            {!owned && (
              <div className="pt-2"><ActionButton action="buy" lang={lang} full
                label={available ? t(lang, "buy") : t(lang, "branchLocked")}
                status={!available ? "locked" : undefined}
                reqs={[{ kind: "shards", amount: sel.value2, owned: s.shards }]}
                tooltipTitle={lang === "cs" ? sel.nameCs : sel.nameEn}
                tooltipBody={(lang === "cs" ? sel.descCs : sel.descEn) +
                  (!available ? (lang === "cs" ? " Nejdřív kup předchozí uzel větve." : " Buy the previous branch node first.") : "")}
                disabled={!available || s.shards < sel.value2}
                onClick={() => update((st) => {
                  // znovu ověř uvnitř update (dvojklik nesmí koupit 2× – 1.0.1)
                  const branchNodes = (catalogsOf(st).constellation ?? [])
                    .filter((n) => n.id.startsWith(branch + "-"));
                  const ownedNow = branchNodes.filter((n) => st.constellation.includes(n.id)).length;
                  const idxNow = branchNodes.findIndex((n) => n.id === sel.id);
                  if (st.constellation.includes(sel.id) || idxNow !== ownedNow) {
                    toast(t(lang, "branchLocked")); sfxOf(s, "sfx-ui-error"); return;
                  }
                  if (st.shards < sel.value2) { toast(t(lang, "notEnough")); sfxOf(s, "sfx-ui-error"); return; }
                  st.shards -= sel.value2;
                  st.constellation.push(sel.id);
                })} /></div>
            )}
          </DetailSheet>
        );
      })()}
    </div>
  );
}

// ---------------- SÍNĚ OZVĚN (Fáze A) ----------------
export function TowerPanel({ s, lang, update, toast, onTowerStart, onChallengeStart, onLocked }: PanelProps) {
  const [detail, setDetail] = useState<{ kind: string; seed: number; title: string; body: ReactNode } | null>(null);
  const cats = catalogsOf(s);
  const weekly = weeklyAffixes();
  const nextMut = MUTATIONS.find((m) => m.id === towerMutation(s.tower.floor).id);
  const bossDef = cats.towerBosses?.[(s.tower.floor - 1) % 8];
  const busyEchoes = expeditionEchoIds(s);
  const activeEchoes = s.echoes.filter((e) => e.active && !busyEchoes.has(e.id)).length;

  return (
    <div className="relative flex flex-1 flex-col gap-2">
      <div className="flex items-center justify-center gap-2">
        <IconBtn kind="icon:tower" seed={11} size={84} sprite={64} active lang={lang}
          badge={String(s.tower.floor)} sub={t(lang, "floor")}
          tipBody={t(lang, "towerDesc")}
          ariaLabel={t(lang, "tower")}
          onClick={() => setDetail({
            kind: "icon:tower", seed: 11, title: t(lang, "tower"),
            body: <>
              <p>{t(lang, "towerDesc")}</p>
              <p className="pt-1">
                {t(lang, "floor")}: <b>{s.tower.floor}</b> · {t(lang, "bestFloor")}: <b>{s.tower.best}</b>
                <br />{t(lang, "checkpoint")}
                {bossDef && <><br />Boss: <b>{lang === "cs" ? bossDef.nameCs : bossDef.nameEn}</b></>}
                {nextMut && <><br />{t(lang, "mutation")}: <b>{lang === "cs" ? nextMut.cs : nextMut.en}</b> – {shortLine(lang === "cs" ? nextMut.descCs : nextMut.descEn)}</>}
              </p>
              <div className="pt-2"><ActionButton action="enter" lang={lang} full
                label={`${t(lang, "enterTower")} · ${t(lang, "floor")} ${s.tower.floor}`}
                onClick={() => { setDetail(null); onTowerStart(); }} /></div>
            </>,
          })} />
        <div className="flex flex-col gap-1.5">
          <span className="text-[10px] font-black text-[#93A7BA]">
            {t(lang, "weeklyAffixes")} · {t(lang, "week")} {weekly.week}
          </span>
          <div className="flex gap-1.5">
            {weekly.affixes.map((a) => {
              const cat = cats.towerAffixes?.find((x) => x.id === a.id);
              const name = lang === "cs" ? (cat?.nameCs ?? a.cs) : (cat?.nameEn ?? a.en);
              return (
                <IconBtn key={a.id} kind="icon:tower" seed={cat?.seed ?? hashSeed(a.id)} size={52} sprite={36} lang={lang}
                  tipBody={lang === "cs" ? (cat?.descCs ?? a.descCs) : (cat?.descEn ?? a.descEn)}
                  border="#F0A58F" ariaLabel={name}
                  onClick={() => setDetail({
                    kind: "icon:tower", seed: cat?.seed ?? hashSeed(a.id), title: name,
                    body: <p>{lang === "cs" ? (cat?.descCs ?? a.descCs) : (cat?.descEn ?? a.descEn)}</p>,
                  })} />
              );
            })}
          </div>
          <span className="flex flex-wrap items-center gap-1.5">
            <span className="text-[11px] font-bold text-[#43DCC2]">{t(lang, "bestFloor")}: {s.tower.best}</span>
            <RequirementChip lang={lang} compact req={{ kind: "echoShards", amount: s.echoShards, owned: s.echoShards }} />
          </span>
        </div>
      </div>

      <div>
        <div className="mb-1 text-[11px] font-bold text-[#93A7BA]">{t(lang, "echoChallenges")}</div>
        <div className="flex justify-center gap-1.5">
          {ECHO_CHALLENGES.map((ch) => {
            const cat = cats.echoChallenges?.find((x) => x.id === ch.id);
            const name = lang === "cs" ? (cat?.nameCs ?? ch.cs) : (cat?.nameEn ?? ch.en);
            const done = s.challengesDone.includes(ch.id);
            const titleDef = TITLES.find((x) => x.id === ch.title);
            const locked = !isUnlocked(s, "challenges", cats);
            return (
              <IconBtn key={ch.id} kind="icon:challenge" seed={cat?.seed ?? hashSeed(ch.id)}
                size={52} sprite={36} badge={done ? "✓" : undefined} active={done} lang={lang}
                dim={locked} locked={locked}
                rewards={[{ kind: "echoShards", amount: ch.reward }]}
                status={done ? "done" : undefined}
                tipBody={`${t(lang, "challengeDesc")} ${t(lang, "timeLimit")}: ${challengeTimeSec(s, ch.id)}s.`}
                ariaLabel={locked ? `${t(lang, "echoChallenges")} – ${t(lang, "locked")}` : name}
                onClick={() => locked ? onLocked("challenges") : setDetail({
                  kind: "icon:challenge", seed: cat?.seed ?? hashSeed(ch.id), title: name,
                  body: <>
                    <p>{t(lang, "challengeDesc")}</p>
                    <p className="pt-1">
                      {t(lang, "timeLimit")}: <b>{challengeTimeSec(s, ch.id)}s</b> · {t(lang, "reward")}:{" "}
                      <RequirementChip lang={lang} compact req={{ kind: "echoShards", amount: ch.reward, reward: true }} />
                      {titleDef && <><br />{t(lang, "titles")}: <b className="text-[#F2B84B]">{lang === "cs" ? titleDef.cs : titleDef.en}</b></>}
                      {done && <><br />✓ {t(lang, "done2")}</>}
                    </p>
                    {activeEchoes === 0
                      ? <p className="pt-1 font-bold text-[#F0A58F]">{t(lang, "needEcho")}</p>
                      : (
                        <div className="pt-2"><ActionButton action="start" lang={lang} full
                          label={t(lang, "startChallenge")}
                          reqs={[{ kind: "echo", amount: 1, owned: activeEchoes }]}
                          rewards={[{ kind: "echoShards", amount: ch.reward }]}
                          onClick={() => { setDetail(null); onChallengeStart(ch.id); }} /></div>
                      )}
                  </>,
                })} />
            );
          })}
        </div>
      </div>

      <div>
        <div className="mb-1 text-[11px] font-bold text-[#93A7BA]">{t(lang, "titles")}</div>
        <div className="flex flex-wrap justify-center gap-1.5">
          {TITLES.map((tt) => {
            const owned = s.titles.includes(tt.id);
            const name = lang === "cs" ? tt.cs : tt.en;
            return (
              <IconBtn key={tt.id} kind="icon:title" seed={hashSeed(tt.id)} size={46} sprite={32} lang={lang}
                tipBody={owned ? (s.activeTitle === tt.id
                  ? (lang === "cs" ? "Aktivní titul pod jménem hrdiny." : "Active title under the hero's name.")
                  : (lang === "cs" ? "Klepnutí: nasadit titul." : "Tap: equip the title."))
                  : t(lang, "locked")}
                status={s.activeTitle === tt.id ? "active" : !owned ? "locked" : undefined}
                dim={!owned} active={s.activeTitle === tt.id}
                badge={s.activeTitle === tt.id ? "✓" : undefined} ariaLabel={name}
                onClick={() => setDetail({
                  kind: "icon:title", seed: hashSeed(tt.id), title: name,
                  body: <>
                    <p>{owned ? "✓ " + t(lang, "owned") : t(lang, "locked")}</p>
                    {owned && s.activeTitle !== tt.id && (
                      <div className="pt-2"><ActionButton action="equip" lang={lang} full
                        label={t(lang, "equipTitle")}
                        onClick={() => { update((st) => { st.activeTitle = tt.id; }); toast(name + " ✓"); setDetail(null); }} /></div>
                    )}
                  </>,
                })} />
            );
          })}
        </div>
      </div>

      <div className="mt-auto rounded-2xl border border-[#1A2939] bg-[#0D1420] p-2">
        <div className="pb-1 text-[11px] font-bold text-[#93A7BA]">{t(lang, "leaderboard")}</div>
        <div className="flex items-center gap-2">
          <PixelSprite kind={"class:" + s.classId} seed={hashSeed(s.classId)} size={34} alt="" />
          <span className="flex-1 text-[13px] font-black">
            1. {t(lang, "you")}
            {s.activeTitle && (
              <span className="font-bold text-[#F2B84B]">
                {" · "}{lang === "cs" ? TITLES.find((x) => x.id === s.activeTitle)?.cs : TITLES.find((x) => x.id === s.activeTitle)?.en}
              </span>
            )}
          </span>
          <b className="text-[#43DCC2]">{t(lang, "floor")} {s.tower.best}</b>
        </div>
        <p className="pt-1 text-[10px] text-[#5D6C7A]">{t(lang, "leaderboardReal")}</p>
      </div>
      {detail && (
        <DetailSheet lang={lang} kind={detail.kind} seed={detail.seed} title={detail.title}
          close={() => setDetail(null)}>{detail.body}</DetailSheet>
      )}
    </div>
  );
}

// ---------------- VÍCE ----------------
export function MorePanel({ s, lang, openPanel, onLocked }: PanelProps) {
  const cats = catalogsOf(s);
  type Entry = { id: string; icon: string; label: string; badge?: string; unlockId?: string; descCs: string; descEn: string };
  const groups: { id: string; cs: string; en: string; entries: Entry[] }[] = [
    { id: "world", cs: "Svět a režimy", en: "World and modes", entries: [
      { id: "worldmap", icon: "map", label: lang === "cs" ? "Mapa světa" : "World map", badge: `${s.zone}/12`,
        descCs: "Grafická mapa: cesta 12 zón a lokace. Zvol další cestu – další zónu, tržiště, arénu věže, dílny nebo expedice.", descEn: "Graphic map: the path of 12 zones and locations. Choose your next path – next zone, marketplace, tower arena, workshops or expeditions." },
      { id: "currencies", icon: "currency:gold", label: lang === "cs" ? "Cennosti" : "Currencies",
        descCs: "Všechny měny a materiály: množství a po rozkliknutí kde je získat a kde utratit.", descEn: "All currencies and materials: amounts and, on tap, where to earn and spend them." },
      { id: "zones", icon: "zone", label: t(lang, "zones"), badge: `${s.highestZone}/12`,
        descCs: "12 zón království s bossy, mutacemi a frakcemi. Cestuj do odemčených zón.", descEn: "12 kingdom zones with bosses, mutations and factions. Travel to unlocked zones." },
      { id: "tower", icon: "tower", label: t(lang, "halls"), badge: s.tower.best ? String(s.tower.best) : undefined, unlockId: "tower",
        descCs: "Věž ozvěn, týdenní affixy, výzvy ozvěn a tituly.", descEn: "Echo Tower, weekly affixes, echo challenges and titles." },
      { id: "daily", icon: "daily", label: t(lang, "daily"), unlockId: "daily",
        descCs: "Denní výzva: 30 sekund, jeden bodovaný pokus denně.", descEn: "Daily challenge: 30 seconds, one scored attempt per day." },
      { id: "events", icon: "calendar", label: t(lang, "events"), unlockId: "events",
        descCs: "Týdenní a sezónní události s odměnami za body.", descEn: "Weekly and seasonal events with point rewards." },
      { id: "expeditions", icon: "expedition", label: t(lang, "expeditions"), badge: s.expeditions.some((r) => expeditionReady(r)) ? "✓" : s.expeditions.length ? String(s.expeditions.length) : undefined, unlockId: "expeditions",
        descCs: "Vysílej ozvěny na expedice pro zlato, prach a střepy. Běží jen při aktivní hře.", descEn: "Send echoes on expeditions for gold, dust and shards. Runs only while the game is active." },
    ] },
    { id: "progression", cs: "Progrese", en: "Progression", entries: [
      { id: "clickTree", icon: "clickTree", label: t(lang, "clickTree"), badge: s.clickTree.sparks ? String(s.clickTree.sparks) : undefined, unlockId: "clickTree",
        descCs: "Strom vylepšení klikání za Jiskry ozvěn.", descEn: "Click upgrade tree paid with Echo Sparks." },
      { id: "workshop", icon: "action:workshop-create", label: lang === "cs" ? "Dílna schopností" : "Ability Workshop", badge: s.workshop.essence ? String(s.workshop.essence) : undefined,
        descCs: "Procedurální tvorba vlastní schopnosti z 25 jader a komponent za esenci z elit a bossů.", descEn: "Procedural custom ability creation from 25 cores and components for essence from elites and bosses." },
      { id: "forge", icon: "action:forge", label: lang === "cs" ? "Kovárna" : "Forge", badge: s.workshop.forgeSuccess ? String(s.workshop.forgeSuccess) : undefined,
        descCs: "Vylepšování existujících předmětů +0 až +10 s rizikem poklesu a ochranou krystaly.", descEn: "Upgrade existing items +0 to +10 with drop risk and crystal protection." },
      { id: "craft", icon: "action:craft", label: "Crafting", badge: s.workshop.crafted ? String(s.workshop.crafted) : undefined,
        descCs: "Výroba nových předmětů podle slotu, cílové zóny a kvality ingrediencí. Nikdy neselže.", descEn: "Craft new items by slot, target zone and ingredient quality. Never fails." },
      { id: "shop", icon: "gold", label: t(lang, "shop"), unlockId: "shop",
        descCs: "Obchod: truhly, gemy, prach, krystaly a střepy ozvěn za zlato.", descEn: "Shop: chests, gems, dust, crystals and echo shards for gold." },
      { id: "factions", icon: "faction", label: t(lang, "factions"), unlockId: "factions",
        descCs: "Frakce zón: reputace, hodnosti a frakční obchod.", descEn: "Zone factions: reputation, ranks and the faction shop." },
      { id: "pets", icon: "pet", label: t(lang, "pets"), badge: s.eggs.length ? String(s.eggs.length) : undefined, unlockId: "pets",
        descCs: "Mazlíčci z vajec bossů: líhnutí, aktivní mazlíček a vylepšení.", descEn: "Pets from boss eggs: hatching, active pet and upgrades." },
      { id: "prestige", icon: "prestige", label: t(lang, "prestige"), badge: (s.runHighestZone ?? 1) >= prestigeZoneReq(s) ? `+${prestigeGain(s)}` : `${s.runHighestZone ?? 1}/${prestigeZoneReq(s)}`, unlockId: "prestige",
        descCs: "Prestige: střepy času a ozvěna hrdiny za nový běh.", descEn: "Prestige: time shards and a hero echo for a new run." },
      { id: "eclipse", icon: "eclipse", label: t(lang, "eclipse"), badge: `${Math.min(eclipsePrestigeReq(s), s.prestigesSinceEclipse ?? 0)}/${eclipsePrestigeReq(s)}`, unlockId: "eclipse",
        descCs: "Zatmění: druhá prestige vrstva za sluneční jádra.", descEn: "Eclipse: the second prestige layer for solar cores." },
      { id: "daybreak", icon: "dawn", label: t(lang, "daybreak"), badge: s.dawnCrystals ? String(s.dawnCrystals) : `${s.eclipses}/1`, unlockId: "daybreak",
        descCs: "Rozbřesk: třetí prestige vrstva a strom úsvitu.", descEn: "Daybreak: the third prestige layer and the Dawn Tree." },
    ] },
    { id: "collection", cs: "Sbírka a rekordy", en: "Collection and records", entries: [
      { id: "achievements", icon: "trophy", label: t(lang, "achievements"), badge: `${s.achievements.length}`,
        descCs: "Achievementy s cíli a odměnami ve střepích ozvěn.", descEn: "Achievements with goals and echo-shard rewards." },
      { id: "album", icon: "album", label: t(lang, "album"), badge: s.album.length ? String(s.album.length) : undefined, unlockId: "album",
        descCs: "Album legend, setů výbavy a legendárních zbraní.", descEn: "Album of legends, item sets and legendary weapons." },
      { id: "web", icon: "web", label: t(lang, "web"), badge: GAME_VERSION,
        descCs: "Web hry: přehled, Jak hrát, wiki každého prvku, online hráči a rekordy.", descEn: "Game website: overview, How to play, wiki of every element, online players and records." },
      { id: "roadmap", icon: "album", label: t(lang, "roadmap"), badge: GAME_VERSION,
        descCs: "Plán vývoje hry po verzích.", descEn: "The game's development plan by version." },
      { id: "stats", icon: "more", label: t(lang, "stats"),
        descCs: "Statistiky běhu i celkové statistiky hráče.", descEn: "Run statistics and lifetime player statistics." },
    ] },
    { id: "system", cs: "Systém", en: "System", entries: [
      { id: "settings", icon: "settings", label: t(lang, "settings"),
        descCs: "Zvuk, hudba, efekty, přístupnost, jazyk a obtížnost.", descEn: "Sound, music, effects, accessibility, language and difficulty." },
      { id: "editor", icon: "editor", label: t(lang, "editor"), unlockId: "editor",
        descCs: "Editor všech prvků hry včetně tlačítek, popisků a požadavků.", descEn: "Editor of every game element, buttons, tooltips and requirements included." },
    ] },
  ];
  return (
    <div className="flex flex-1 flex-col gap-2">
      {groups.map((g) => (
        <section key={g.id} aria-label={lang === "cs" ? g.cs : g.en}>
          <h3 className="pb-1 text-[11px] font-black uppercase tracking-wide text-[#93A7BA]">
            {lang === "cs" ? g.cs : g.en}
          </h3>
          <div className="flex flex-wrap justify-center gap-2">
            {g.entries.map((e) => {
              const locked = e.unlockId !== undefined && !isUnlocked(s, e.unlockId, cats);
              return (
                <IconBtn key={e.id} kind={e.icon.includes(":") ? e.icon : "icon:" + e.icon} seed={hashSeed(e.id)} size={70} sprite={40} lang={lang}
                  label={e.label} badge={e.badge} dim={locked} locked={locked}
                  tipBody={lang === "cs" ? e.descCs : e.descEn}
                  ariaLabel={locked ? `${e.label} – ${t(lang, "locked")}` : e.label}
                  onClick={() => locked && e.unlockId ? onLocked(e.unlockId) : openPanel(e.id)} />
              );
            })}
          </div>
        </section>
      ))}
    </div>
  );
}

// ---------------- ZÓNY ----------------
export function ZonesPanel({ s, lang, onTravel, openPanel, onLocked }: PanelProps) {
  const cats = catalogsOf(s);
  const [sel, setSel] = useState<number | null>(null);
  return (
    <div className="relative flex flex-1 flex-col">
      <div className="grid flex-1 grid-cols-4 content-center justify-items-center gap-2">
        {ZONE_DEFS.map((z, i) => {
          const zoneNum = i + 1;
          const unlocked = zoneNum <= s.highestZone;
          const cat = cats.zones?.find((c) => c.id === z.id);
          const name = lang === "cs" ? (cat?.nameCs ?? z.cs) : (cat?.nameEn ?? z.en);
          return (
            <IconBtn key={z.id} kind={"zone:" + z.id} seed={cat?.seed ?? hashSeed(z.id)} lang={lang}
              size={74} sprite={40} badge={String(zoneNum)} dim={!unlocked}
              status={s.zone === zoneNum ? "active" : !unlocked ? "locked" : undefined}
              tipBody={(lang === "cs" ? (cat?.descCs ?? "") : (cat?.descEn ?? "")) +
                (!unlocked ? (lang === "cs" ? ` Odemkne se poražením bosse zóny ${zoneNum - 1}.` : ` Unlocks by defeating the zone ${zoneNum - 1} boss.`) : "")}
              active={s.zone === zoneNum} ariaLabel={`${t(lang, "zone")} ${zoneNum}: ${name}`}
              onClick={() => setSel(zoneNum)} />
          );
        })}
      </div>
      {sel !== null && (
        <div className="absolute inset-0 z-30 flex items-end justify-center bg-black/65 p-2 sm:items-center"
          role="dialog" aria-label={`${t(lang, "zone")} ${sel}`}>
          <div className="detail-in panel-scroll max-h-full w-full max-w-[880px] rounded-2xl border-2 border-[#3B536A] bg-[#131E2B] p-3">
            <div className="flex items-center gap-2 pb-2">
              <h3 className="min-w-0 flex-1 truncate text-[16px] font-black">
                {t(lang, "zone")} {sel}
              </h3>
              <ActionButton action="close" lang={lang} onClick={() => setSel(null)} />
            </div>
            <ZoneDetailView s={s} lang={lang} zone={sel}
              onTravel={(zone) => { setSel(null); onTravel(zone); }}
              openPanel={(pp) => { setSel(null); openPanel(pp); }}
              onLocked={onLocked} />
          </div>
        </div>
      )}
    </div>
  );
}

// ---------------- DENNÍ VÝZVA ----------------
export function DailyPanel({ s, lang, onDailyStart }: PanelProps) {
  const now = new Date();
  const today = `${now.getFullYear()}-${now.getMonth() + 1}-${now.getDate()}`;
  const attempted = s.daily.date === today && s.daily.attempted;
  const seed = hashSeed(today);
  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-3 text-center">
      <PixelSprite kind="boss:1" seed={seed} size={96} alt={t(lang, "daily")} />
      <p className="max-w-[340px] text-sm text-[#B8C5D1]">{t(lang, "dailyDesc")}</p>
      {(() => {
        const ev = weeklyEvent();
        const ecat = catalogsOf(s).events?.find((e) => e.id === ev.id);
        return (
          <p className="flex items-center gap-1.5 rounded-full bg-[#131E2B] px-2 py-1 text-[11px] font-bold text-[#F6D488]">
            <PixelSprite kind={"event:" + ev.id} seed={ecat?.seed ?? hashSeed(ev.id)} size={20} alt="" />
            {t(lang, "weeklyEvent")}: {lang === "cs" ? (ecat?.nameCs ?? ev.cs) : (ecat?.nameEn ?? ev.en)}
          </p>
        );
      })()}
      <p className="text-[11px] text-[#93A7BA]">
        {t(lang, "seedInfo")}: {today} · #{seed} · {t(lang, "dailyBest")}: {fmt(s.daily.best)}
        {attempted && <> · {t(lang, "dailyScore")}: {fmt(s.daily.score)}</>}
      </p>
      <div className="flex flex-wrap justify-center gap-2">
        <ActionButton action="start" lang={lang}
          label={attempted ? t(lang, "dailyDone") : t(lang, "dailyStart")}
          status={attempted ? "done" : undefined}
          reqs={[{ kind: "time", amount: 30, suffix: " s", label: t(lang, "timeLimit") }]}
          tooltipBody={t(lang, "dailyDesc")}
          disabled={attempted} onClick={() => onDailyStart(true)} />
        <ActionButton action="practice" lang={lang} label={t(lang, "dailyPractice")}
          tooltipBody={lang === "cs" ? "Trénink bez bodování a odměny; bodovaný pokus zůstane." : "Practice without scoring or rewards; the scored attempt stays."}
          onClick={() => onDailyStart(false)} />
      </div>
      <p className="max-w-[340px] text-[11px] text-[#5D6C7A]">{t(lang, "leaderboardEmpty")}</p>
    </div>
  );
}

// ---------------- ACHIEVEMENTY ----------------
export function AchievementsPanel({ s, lang }: PanelProps) {
  const [page, setPage] = useState(0);
  const [sel, setSel] = useState<CatalogItem | null>(null);
  const cats = catalogsOf(s);
  const all = cats.achievements ?? [];
  const per = 24;
  const pages = Math.max(1, Math.ceil(all.length / per));
  const items = all.slice(page * per, page * per + per);
  return (
    <div className="relative flex flex-1 flex-col">
      <p className="pb-2 text-center text-[12px] font-bold text-[#93A7BA]">{s.achievements.length}/{all.length}</p>
      <div className="grid flex-1 grid-cols-6 content-start justify-items-center gap-1.5">
        {items.map((ach) => {
          const owned = s.achievements.includes(ach.id);
          const name = lang === "cs" ? ach.nameCs : ach.nameEn;
          return (
            <IconBtn key={ach.id} kind={ach.kind} seed={ach.seed} size={50} sprite={32} lang={lang}
              badge={owned ? "✓" : undefined} dim={!owned} active={owned}
              status={owned ? "done" : undefined}
              rewards={[{ kind: "echoShards", amount: ach.value2 }]}
              tipBody={lang === "cs" ? ach.descCs : ach.descEn}
              border={owned ? "#F2B84B" : undefined} ariaLabel={name} onClick={() => setSel(ach)} />
          );
        })}
      </div>
      <Pager page={page} pages={pages} setPage={setPage} />
      {sel && (
        <DetailSheet lang={lang} kind={sel.kind} seed={sel.seed}
          title={lang === "cs" ? sel.nameCs : sel.nameEn} close={() => setSel(null)}>
          <p>{shortLine(lang === "cs" ? sel.descCs : sel.descEn)}</p>
          <p className="pt-1">
            {s.achievements.includes(sel.id) ? "✓ " + t(lang, "done2") : `${lang === "cs" ? "cíl" : "goal"} ${fmt(sel.value)}`}
            {" · "}{t(lang, "reward")}:{" "}
            <RequirementChip lang={lang} compact req={{ kind: "echoShards", amount: sel.value2, reward: true }} />
          </p>
        </DetailSheet>
      )}
    </div>
  );
}

// ---------------- ALBUM (legendy + sety + legendární zbraně) ----------------
export function AlbumPanel({ s, lang, update, toast, setItemDetail, onLocked }: PanelProps) {
  const cats = catalogsOf(s);
  const [tab, setTab] = useState<"legends" | "sets" | "legendary">("legends");
  const [page, setPage] = useState(0);
  const [sel, setSel] = useState<string | null>(null);
  const [selSet, setSelSet] = useState<string | null>(null);
  const [selLeg, setSelLeg] = useState<string | null>(null);
  const per = 24;
  const pages = Math.max(1, Math.ceil(s.album.length / per));
  const safePage = Math.min(page, pages - 1);
  const items = s.album.slice(safePage * per, safePage * per + per);
  const counts = setCounts(s);
  const setsLocked = !isUnlocked(s, "sets", cats);
  const legLocked = !isUnlocked(s, "legendary", cats);

  const tabs: { id: typeof tab; icon: string; label: string; badge: string; locked: boolean; unlockId?: string }[] = [
    { id: "legends", icon: "icon:album", label: t(lang, "album"), badge: String(s.album.length), locked: false },
    { id: "sets", icon: "icon:set", label: t(lang, "sets"), badge: `${s.setAlbum.length}/24`, locked: setsLocked, unlockId: "sets" },
    { id: "legendary", icon: "icon:legendary", label: t(lang, "legendaryWeapons"), badge: `${s.legendaryClaimed.length}/6`, locked: legLocked, unlockId: "legendary" },
  ];

  return (
    <div className="relative flex flex-1 flex-col">
      <div className="flex justify-center gap-2 pb-2">
        {tabs.map((tb) => (
          <IconBtn key={tb.id} kind={tb.icon} seed={hashSeed(tb.id)} size={64} sprite={32} lang={lang}
            label={tb.label} badge={tb.badge} active={tab === tb.id}
            tipBody={tb.id === "legends"
              ? (lang === "cs" ? "Nalezené legendy z lootů a bossů." : "Legends found from loot and bosses.")
              : tb.id === "sets"
                ? (lang === "cs" ? "Sety výbavy: 4 kusy, bonus za 2 a 4 nasazené." : "Item sets: 4 pieces, bonuses for 2 and 4 equipped.")
                : (lang === "cs" ? "Legendární zbraně za splnění misí." : "Legendary weapons for completing missions.")}
            dim={tb.locked} locked={tb.locked}
            ariaLabel={tb.locked ? `${tb.label} – ${t(lang, "locked")}` : tb.label}
            onClick={() => tb.locked && tb.unlockId ? onLocked(tb.unlockId) : setTab(tb.id)} />
        ))}
      </div>

      {tab === "legends" && (
        <>
          <p className="pb-2 text-center text-[12px] text-[#93A7BA]">{t(lang, "albumDesc")}</p>
          {s.album.length === 0 ? (
            <p className="flex flex-1 items-center justify-center text-center text-sm text-[#93A7BA]">{t(lang, "albumEmpty")}</p>
          ) : (
            <div className="grid flex-1 grid-cols-6 content-start justify-items-center gap-1.5">
              {items.map((entry) => {
                const info = albumEntry(entry, lang);
                return (
                  <IconBtn key={entry} kind={info.kind} seed={info.seed} size={50} sprite={36} lang={lang}
                    tipBody={t(lang, "albumDesc")} status="done"
                    border="#F2B84B" ariaLabel={info.name} onClick={() => setSel(entry)} />
                );
              })}
            </div>
          )}
          <Pager page={safePage} pages={pages} setPage={setPage} />
        </>
      )}

      {tab === "sets" && (
        <div className="grid flex-1 grid-cols-3 content-center justify-items-center gap-2.5">
          {ITEM_SETS.map((set) => {
            const cat = cats.sets?.find((i) => i.id === set.id);
            const found = set.pieces.filter((piece) => s.setAlbum.includes(piece.id)).length;
            const name = lang === "cs" ? (cat?.nameCs ?? set.cs) : (cat?.nameEn ?? set.en);
            return (
              <IconBtn key={set.id} kind={"set:" + set.id} seed={cat?.seed ?? hashSeed(set.id)} lang={lang}
                size={96} sprite={48} label={name} badge={`${found}/4`}
                tipBody={lang === "cs" ? set.descCs : set.descEn}
                status={found >= 4 ? "done" : undefined}
                sub={`${t(lang, "setEquipped")}: ${counts[set.id] ?? 0}/4`}
                border={set.color} dim={found === 0}
                ariaLabel={`${name} – ${found}/4`}
                onClick={() => setSelSet(set.id)} />
            );
          })}
        </div>
      )}

      {tab === "legendary" && (
        <div className="grid flex-1 grid-cols-3 content-center justify-items-center gap-2.5">
          {LEGENDARY_WEAPONS.map((leg) => {
            const cat = cats.legendaryWeapons?.find((i) => i.id === leg.id);
            const name = lang === "cs" ? (cat?.nameCs ?? leg.cs) : (cat?.nameEn ?? leg.en);
            const progress = Math.min(legendaryTarget(s, leg), legendaryProgress(s, leg));
            const claimed = s.legendaryClaimed.includes(leg.id);
            const ready = !claimed && progress >= legendaryTarget(s, leg);
            return (
              <IconBtn key={leg.id} kind={"legendary:" + leg.id} seed={cat?.seed ?? hashSeed(leg.id)} lang={lang}
                size={96} sprite={48} label={name}
                tipBody={`${lang === "cs" ? leg.missionCs : leg.missionEn} – ${lang === "cs" ? leg.effect.cs : leg.effect.en}`}
                status={claimed ? "done" : ready ? "ready" : undefined}
                badge={claimed ? "✓" : ready ? "!" : `${fmt(progress)}/${fmt(legendaryTarget(s, leg))}`}
                border={ready ? "#43DCC2" : "#F2B84B"} dim={!claimed && !ready}
                ariaLabel={`${name} – ${fmt(progress)}/${fmt(legendaryTarget(s, leg))}`}
                onClick={() => setSelLeg(leg.id)} />
            );
          })}
        </div>
      )}

      {sel && (() => {
        const info = albumEntry(sel, lang);
        return (
          <DetailSheet lang={lang} kind={info.kind} seed={info.seed} title={info.name}
            border="#F2B84B" close={() => setSel(null)}>
            <p>{t(lang, "albumDesc")}</p>
          </DetailSheet>
        );
      })()}

      {selSet && (() => {
        const set = ITEM_SETS.find((x) => x.id === selSet);
        if (!set) return null;
        const cat = cats.sets?.find((i) => i.id === set.id);
        const found = set.pieces.filter((piece) => s.setAlbum.includes(piece.id)).length;
        return (
          <DetailSheet lang={lang} kind={"set:" + set.id} seed={cat?.seed ?? hashSeed(set.id)}
            title={lang === "cs" ? (cat?.nameCs ?? set.cs) : (cat?.nameEn ?? set.en)}
            border={set.color} close={() => setSelSet(null)}>
            <p>{shortLine(lang === "cs" ? set.descCs : set.descEn)}</p>
            <p className="pt-1">
              {t(lang, "setBonus2")}: <b style={{ color: (counts[set.id] ?? 0) >= 2 ? "#62D6A4" : undefined }}>
                {lang === "cs" ? set.bonus2.cs : set.bonus2.en}</b>
              <br />{t(lang, "setBonus4")}: <b style={{ color: (counts[set.id] ?? 0) >= 4 ? "#62D6A4" : undefined }}>
                {lang === "cs" ? set.bonus4.cs : set.bonus4.en}</b>
              <br />{t(lang, "setEquipped")}: {counts[set.id] ?? 0}/4 · {t(lang, "album")}: {found}/4
            </p>
            <div className="grid grid-cols-4 gap-1.5 pt-2">
              {set.pieces.map((piece) => {
                const ownedPiece = s.setAlbum.includes(piece.id);
                const equippedPiece = Object.values(s.equipped)
                  .some((i) => i?.setPieceId === piece.id);
                const pcat = cats.setPieces?.find((i) => i.id === piece.id);
                const pname = lang === "cs" ? (pcat?.nameCs ?? piece.cs) : (pcat?.nameEn ?? piece.en);
                return (
                  <span key={piece.id}
                    className="flex flex-col items-center rounded-xl border-2 bg-[#131E2B] p-1"
                    style={{ borderColor: equippedPiece ? "#62D6A4" : set.color, opacity: ownedPiece ? 1 : 0.4 }}
                    aria-label={`${pname} – ${SLOT_LABELS[piece.slot][lang]}${ownedPiece ? "" : ` – ${t(lang, "locked")}`}`}>
                    <PixelSprite
                      kind={piece.slot === "weapon"
                        ? `item:weapon:${SET_WEAPON_BASE[piece.id] ?? 0}:epic`
                        : "item:" + piece.slot}
                      seed={hashSeed(piece.id)} size={40} alt="" />
                    <span className="w-full text-center text-[8.5px] font-bold leading-[1.05]">{pname}</span>
                    <span className="text-[9px] font-black text-[#43DCC2]">
                      {equippedPiece ? `✓ ${t(lang, "equipped")}` : SLOT_LABELS[piece.slot][lang]}
                    </span>
                  </span>
                );
              })}
            </div>
          </DetailSheet>
        );
      })()}

      {selLeg && (() => {
        const leg = LEGENDARY_WEAPONS.find((x) => x.id === selLeg);
        if (!leg) return null;
        const cat = cats.legendaryWeapons?.find((i) => i.id === leg.id);
        const target = legendaryTarget(s, leg);
        const progress = Math.min(target, legendaryProgress(s, leg));
        const claimed = s.legendaryClaimed.includes(leg.id);
        const ready = !claimed && progress >= target;
        return (
          <DetailSheet lang={lang} kind={"legendary:" + leg.id} seed={cat?.seed ?? hashSeed(leg.id)}
            title={lang === "cs" ? (cat?.nameCs ?? leg.cs) : (cat?.nameEn ?? leg.en)}
            border="#F2B84B" close={() => setSelLeg(null)}>
            <p>{shortLine(lang === "cs" ? leg.descCs : leg.descEn)}</p>
            <p className="pt-1">
              {t(lang, "legendaryMission")}: <b>{lang === "cs" ? leg.missionCs : leg.missionEn}</b>
              <br />{t(lang, "legendaryEffect")}: <b className="text-[#F2B84B]">
                {lang === "cs" ? leg.effect.cs : leg.effect.en}</b>
            </p>
            <div className="pt-2">
              <Bar value={progress} max={target} color={ready || claimed ? "#62D6A4" : "#F2B84B"} h={9} />
              <p className="pt-1 text-center text-[12px] font-black">{fmt(progress)} / {fmt(target)}</p>
            </div>
            {claimed ? (
              <p className="pt-1 text-center font-black text-[#62D6A4]">
                ✓ {legendaryOwned(s, leg.id) ? t(lang, "legendaryOwned") : t(lang, "done2")}
              </p>
            ) : (
              <div className="pt-1"><ActionButton action="claim" lang={lang} full
                label={t(lang, "legendaryClaim")}
                reqs={[{ kind: "item", amount: target, owned: progress, icon: "legendary:" + leg.id,
                  label: lang === "cs" ? leg.missionCs : leg.missionEn }]}
                tooltipTitle={lang === "cs" ? (cat?.nameCs ?? leg.cs) : (cat?.nameEn ?? leg.en)}
                tooltipBody={lang === "cs" ? leg.effect.cs : leg.effect.en}
                disabled={!ready}
                onClick={() => {
                  let item: Item | null = null;
                  update((st) => { item = claimLegendary(st, leg.id); });
                  if (item) {
                    toast(t(lang, "legendaryClaim") + " ✓"); sfxOf(s, "sfx-loot-legendary");
                    setSelLeg(null);
                    setItemDetail(item);
                  }
                }} /></div>
            )}
          </DetailSheet>
        );
      })()}
    </div>
  );
}

// ---------------- OBCHOD ----------------
export function ShopPanel({ s, lang, update, toast, setItemDetail }: PanelProps) {
  const [selId, setSelId] = useState<string | null>(null);
  const sel = SHOP_OFFERS.find((o) => o.id === selId) ?? null;
  const buy = (offerId: string) => {
    const offer = SHOP_OFFERS.find((o) => o.id === offerId);
    if (!offer) return;
    let boughtItem: Item | null = null;
    update((st) => {
      const price = shopPrice(st, offer);
      if (st.gold < price) { toast(t(lang, "notEnough")); sfxOf(s, "sfx-ui-error"); return; }
      st.gold -= price;
      addEventPoints(st, 5);
      if (offer.id === "chest") {
        // truhla dává loot síly nejvyšší zóny, i když hráč farmí níž
        const item = genItem({ ...st, zone: st.highestZone });
        const res = addItemToBag(st, item);
        st.stats.lootFound++;
        recordLoot(st, item);
        if (res.added) boughtItem = item;
        else toast(lang === "cs"
          ? `Batoh je plný (${bagCapacity(st)} slotů) – loot rozebrán na +${res.salvagedDust} prachu.`
          : `Bag is full (${bagCapacity(st)} slots) – loot salvaged for +${res.salvagedDust} dust.`);
      } else if (offer.id === "gem") {
        const item = genItem({ ...st, zone: st.highestZone }, undefined, { slot: "gem" });
        const res = addItemToBag(st, item);
        st.stats.lootFound++;
        recordLoot(st, item);
        if (res.added) boughtItem = item;
        else toast(lang === "cs"
          ? `Batoh je plný (${bagCapacity(st)} slotů) – loot rozebrán na +${res.salvagedDust} prachu.`
          : `Bag is full (${bagCapacity(st)} slots) – loot salvaged for +${res.salvagedDust} dust.`);
      } else if (offer.id === "dust") st.dust += offer.amount(st);
      else if (offer.id === "crystal") st.crystals += offer.amount(st);
      else if (offer.id === "echoShard") st.echoShards += offer.amount(st);
      toast(t(lang, "bought")); sfxOf(s, "sfx-ui-buy");
    });
    if (boughtItem) setItemDetail(boughtItem);
  };
  return (
    <div className="relative flex flex-1 flex-col">
      <div className="flex flex-wrap items-center justify-center gap-1.5 pb-2">
        <span className="text-[12px] font-bold text-[#93A7BA]">{t(lang, "shopDesc")}</span>
        <RequirementChip lang={lang} req={{ kind: "gold", amount: s.gold, owned: s.gold }} />
      </div>
      <div className="grid flex-1 grid-cols-2 content-center justify-items-center gap-3">
        {SHOP_OFFERS.map((offer) => {
          const price = shopPrice(s, offer);
          const amount = offer.amount(s);
          const name = lang === "cs" ? offer.nameCs : offer.nameEn;
          return (
            <IconBtn key={offer.id} kind={offer.kind} seed={hashSeed("shop-" + offer.id)} lang={lang}
              size={104} sprite={48} label={name}
              reqs={[{ kind: "gold", amount: price, owned: s.gold }]}
              badge={amount > 1 ? "×" + amount : undefined}
              tipBody={lang === "cs" ? offer.descCs : offer.descEn}
              dim={s.gold < price} ariaLabel={`${name} – ${fmt(price)}`}
              onClick={() => setSelId(offer.id)} />
          );
        })}
      </div>
      {sel && (
        <DetailSheet lang={lang} kind={sel.kind} seed={hashSeed("shop-" + sel.id)}
          title={lang === "cs" ? sel.nameCs : sel.nameEn} close={() => setSelId(null)}>
          <p>{shortLine(lang === "cs" ? sel.descCs : sel.descEn)}</p>
          <div className="flex flex-wrap items-center gap-1.5 pt-1.5">
            <span className="text-[12px] font-bold text-[#93A7BA]">{t(lang, "cost")}:</span>
            <RequirementChip lang={lang} req={{ kind: "gold", amount: shopPrice(s, sel), owned: s.gold }} showOwned />
            {eventMults(s).shopPrice < 1 && <span className="text-[11px] font-black text-[#43DCC2]">{t(lang, "weeklyEvent")}: {lang === "cs" ? "sleva" : "discount"}</span>}
            {sel.amount(s) > 1 && <span className="rounded-full bg-[#3a2a10] px-2 py-0.5 text-[11px] font-black text-[#F6D488]">×{sel.amount(s)}</span>}
          </div>
          <div className="pt-2"><ActionButton action="buy" lang={lang} full label={t(lang, "buy")}
            reqs={[{ kind: "gold", amount: shopPrice(s, sel), owned: s.gold }]}
            tooltipTitle={lang === "cs" ? sel.nameCs : sel.nameEn}
            tooltipBody={lang === "cs" ? sel.descCs : sel.descEn}
            disabled={s.gold < shopPrice(s, sel)} onClick={() => buy(sel.id)} /></div>
        </DetailSheet>
      )}
    </div>
  );
}

// ---------------- NASTAVENÍ ----------------
export function SettingsPanel({ s, lang, update, onTutorial, onReset, openPanel, onDifficultyChange, fps }: PanelProps) {
  const [showAppearance, setShowAppearance] = useState(false);
  const toggles: { key: "music" | "sound" | "haptics" | "fx" | "fxReduced" | "numbers" | "contrast" | "screenShake" | "hitstop" | "reducedMotion" | "ambient" | "nameplates"; icon: string; label: string; aria: string }[] = [
    { key: "music", icon: "icon:music", label: t(lang, "music"), aria: t(lang, "music") },
    { key: "sound", icon: "icon:sound", label: lang === "cs" ? "Zvuky" : "Sounds", aria: t(lang, "sound") },
    { key: "haptics", icon: "icon:hand", label: t(lang, "haptics"), aria: t(lang, "haptics") },
    { key: "fx", icon: "fx:crit", label: t(lang, "fx"), aria: t(lang, "fx") },
    { key: "fxReduced", icon: "fx:fx-tap", label: lang === "cs" ? "Tlumené" : "Reduced", aria: t(lang, "fxReduced") },
    { key: "numbers", icon: "icon:target", label: lang === "cs" ? "Čísla" : "Numbers", aria: t(lang, "numbers") },
    { key: "contrast", icon: "icon:target", label: lang === "cs" ? "Kontrast" : "Contrast", aria: t(lang, "contrast") },
    { key: "screenShake", icon: "fx:fx-telegraph", label: lang === "cs" ? "Otřes" : "Shake", aria: t(lang, "screenShake") },
    { key: "hitstop", icon: "fx:fx-hit", label: "Hitstop", aria: t(lang, "hitstop") },
    { key: "reducedMotion", icon: "fx:fx-tap", label: lang === "cs" ? "Klid" : "Calm", aria: t(lang, "reducedMotion") },
    { key: "ambient", icon: "icon:music", label: "Ambient", aria: t(lang, "ambient") },
    { key: "nameplates", icon: "icon:hero", label: lang === "cs" ? "Popisky" : "Plates", aria: t(lang, "nameplates") },
  ];
  const volumes: { key: "musicVolume" | "sfxVolume"; icon: string; label: string }[] = [
    { key: "musicVolume", icon: "icon:music", label: t(lang, "musicVolume") },
    { key: "sfxVolume", icon: "icon:sound", label: t(lang, "sfxVolume") },
  ];
  return (
    <div className="relative flex flex-1 flex-col gap-1.5">
      <div>
        <div className="pb-0.5 text-center text-[11px] font-bold text-[#93A7BA]">{t(lang, "difficulty")}</div>
        <div className="flex justify-center gap-2">
          {(["normal", "hardcore"] as Difficulty[]).map((diff) => (
            <TipWrap key={diff} lang={lang} className="flex flex-1" tip={{
              title: `${t(lang, "difficulty")}: ${t(lang, diff)}`,
              body: t(lang, diff === "hardcore" ? "hardcoreDesc" : "normalDesc"),
              statusLine: s.difficulty === diff ? (lang === "cs" ? "Aktivní obtížnost" : "Active difficulty") : undefined,
              statusTone: "ok",
            }}>
            <button type="button" aria-pressed={s.difficulty === diff}
              aria-label={`${t(lang, "difficulty")}: ${t(lang, diff)}`}
              className={`flex flex-1 items-center gap-2 rounded-2xl border-2 p-1.5 text-left ${
                s.difficulty === diff
                  ? diff === "hardcore" ? "border-[#F06B78] bg-[#3a1626]" : "border-[#43DCC2] bg-[#173A3A]"
                  : "border-[#3B536A] bg-[#131E2B]"
              }`}
              onClick={() => { if (s.difficulty !== diff) onDifficultyChange(diff); }}>
              <PixelSprite kind={diff === "hardcore" ? "boss:0" : "icon:sword"} seed={hashSeed(diff)} size={30} alt="" />
              <span className="min-w-0">
                <span className="block text-[13px] font-black leading-tight">{t(lang, diff)}</span>
                <span className="block text-[9px] leading-tight text-[#B8C5D1]">
                  {t(lang, diff === "hardcore" ? "hardcoreDesc" : "normalDesc")}
                </span>
              </span>
            </button>
            </TipWrap>
          ))}
        </div>
      </div>
      <p className="text-center text-[10px] font-bold leading-tight text-[#8FF0DC]">
        {t(lang, "activeProgressNote")}
      </p>
      <div className="grid grid-cols-6 justify-items-center gap-1">
        {toggles.map((tg) => (
          <IconBtn key={tg.key} kind={tg.icon} seed={hashSeed(tg.key)} size={46} sprite={23} lang={lang}
            label={tg.label} sub={s.settings[tg.key] ? "ON" : "OFF"}
            tipBody={lang === "cs"
              ? `${tg.aria}: nyní ${s.settings[tg.key] ? "zapnuto" : "vypnuto"}. Klepnutí přepne.`
              : `${tg.aria}: currently ${s.settings[tg.key] ? "on" : "off"}. Tap to toggle.`}
            status={s.settings[tg.key] ? "active" : undefined}
            active={s.settings[tg.key]} dim={!s.settings[tg.key]} ariaLabel={tg.aria}
            onClick={() => update((st) => { st.settings[tg.key] = !st.settings[tg.key]; })} />
        ))}
      </div>
      <div className="grid grid-cols-2 gap-2 px-1">
        {volumes.map((vol) => (
          <label key={vol.key} className="flex items-center gap-1.5 rounded-xl border-2 border-[#3B536A] bg-[#131E2B] px-2 py-1">
            <PixelSprite kind={vol.icon} seed={hashSeed(vol.key)} size={24} alt="" />
            <span className="sr-only">{vol.label}</span>
            <input type="range" min={0} max={100} step={5}
              aria-label={vol.label}
              value={Math.round(s.settings[vol.key] * 100)}
              className="min-w-0 flex-1 accent-[#43DCC2]"
              onChange={(e) => update((st) => {
                st.settings[vol.key] = Number(e.target.value) / 100;
              })} />
            <span className="w-9 text-right text-[11px] font-black text-[#43DCC2]">
              {Math.round(s.settings[vol.key] * 100)}%
            </span>
          </label>
        ))}
      </div>
      <label className="flex items-center gap-1.5 rounded-xl border-2 border-[#3B536A] bg-[#131E2B] px-2 py-1">
        <PixelSprite kind="fx:fx-crit" seed={hashSeed("fxIntensity")} size={24} alt="" />
        <span className="text-[11px] font-black text-[#B8C5D1]">{t(lang, "fxIntensity")}</span>
        <input type="range" min={25} max={150} step={5}
          aria-label={t(lang, "fxIntensity")}
          value={Math.round(s.settings.fxIntensity * 100)}
          className="min-w-0 flex-1 accent-[#43DCC2]"
          onChange={(e) => update((st) => {
            st.settings.fxIntensity = Number(e.target.value) / 100;
          })} />
        <span className="w-10 text-right text-[11px] font-black text-[#43DCC2]">
          {Math.round(s.settings.fxIntensity * 100)}%
        </span>
      </label>
      <div>
        <div className="pb-0.5 text-center text-[11px] font-bold text-[#93A7BA]">{t(lang, "abilityMode")}</div>
        <div className="flex justify-center gap-2">
          {(["auto", "boss", "manual"] as const).map((mode) => {
            const label = mode === "auto" ? t(lang, "auto") : mode === "boss" ? t(lang, "bossOnly") : t(lang, "manual");
            return (
              <IconBtn key={mode} kind={mode === "boss" ? "boss:0" : mode === "auto" ? "icon:fight" : "icon:hand"}
                seed={hashSeed(mode)} size={48} sprite={27} label={label} lang={lang}
                tipBody={mode === "auto"
                  ? (lang === "cs" ? "Schopnosti se sesílají samy, jakmile jsou připravené." : "Abilities cast themselves as soon as they are ready.")
                  : mode === "boss"
                    ? (lang === "cs" ? "Schopnosti se šetří jen na bosse a elity." : "Abilities are saved for bosses and elites only.")
                    : (lang === "cs" ? "Schopnosti sesíláš jen ručně klepnutím." : "You cast abilities manually by tapping.")}
                active={s.settings.abilityMode === mode} ariaLabel={label}
                onClick={() => update((st) => { st.settings.abilityMode = mode; })} />
            );
          })}
        </div>
      </div>
      <div className="flex justify-center gap-2">
        <IconBtn kind="action:open" seed={78} size={48} sprite={27} lang={lang}
          tipBody={lang === "cs" ? "Generátor postavy: pleť, vlasy, obličej a barvy." : "Character generator: skin, hair, face and colours."}
          label={lang === "cs" ? "Vzhled" : "Look"}
          ariaLabel={lang === "cs" ? "Generátor postavy" : "Character generator"}
          onClick={() => setShowAppearance(true)} />
        <IconBtn kind="icon:album" seed={21} size={48} sprite={27} label={t(lang, "tutorial")} lang={lang}
          tipBody={lang === "cs" ? "Znovu spustí interaktivní tutoriál v aréně." : "Restarts the interactive tutorial in the arena."}
          ariaLabel={t(lang, "tutorial")} onClick={onTutorial} />
        {(["cs", "en"] as Lang[]).map((l) => (
          <IconBtn key={l} kind="icon:zone" seed={hashSeed(l)} size={48} sprite={27} lang={lang}
            tipBody={l === "cs" ? "Jazyk hry: čeština." : "Game language: English."}
            label={l.toUpperCase()} active={lang === l} ariaLabel={l.toUpperCase()}
            onClick={() => update((st) => { st.lang = l; })} />
        ))}
      </div>
      <div className="flex items-center justify-center gap-2">
        <IconBtn kind="icon:album" seed={31} size={48} sprite={27} label={lang === "cs" ? "Novinky" : "News"} lang={lang}
          tipBody={lang === "cs" ? "Changelog všech verzí hry." : "Changelog of every game version."}
          sub={"v" + GAME_VERSION} ariaLabel={`${t(lang, "changelog")} v${GAME_VERSION}`}
          onClick={() => openPanel("changelog")} />
        <IconBtn kind="action:download" seed={32} size={48} sprite={27} label={t(lang, "release")} lang={lang}
          tipBody={lang === "cs" ? "Balíček pro itch.io, web hry a texty stránky." : "itch.io package, game website and page texts."}
          sub="itch.io" ariaLabel={`${t(lang, "release")} v${GAME_VERSION}`}
          onClick={() => openPanel("release")} />
        <span className="flex flex-col items-center px-1 text-center">
          <span className="text-[10px] font-bold text-[#93A7BA]">{t(lang, "version")}</span>
          <span className="text-[15px] font-black text-[#43DCC2]">{GAME_VERSION}</span>
          {fps !== undefined && (
            <span className="text-[10px] font-black text-[#75B9F2]"
              aria-label="FPS" title={lang === "cs" ? "Snímky za sekundu" : "Frames per second"}>
              {fps} FPS
            </span>
          )}
        </span>
      </div>
      {showAppearance && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 p-2 pb-safe sm:items-center"
          role="dialog" aria-label={lang === "cs" ? "Generátor postavy" : "Character generator"}>
          <div className="max-h-full w-full max-w-[440px] overflow-y-auto rounded-2xl border-2 border-[#3B536A] bg-[#131E2B] p-3">
            <div className="flex items-center justify-between pb-2">
              <h3 className="text-[15px] font-black">{lang === "cs" ? "Generátor postavy" : "Character generator"}</h3>
              <ActionButton action="close" lang={lang} onClick={() => setShowAppearance(false)} />
            </div>
            <CharacterGenerator appearance={s.appearance} lang={lang}
              onChange={(ap) => update((st) => { st.appearance = ap; })} />
          </div>
        </div>
      )}
      <div className="mt-auto pt-1"><ActionButton action="reset" lang={lang} full
        label={t(lang, "resetGame")} onClick={onReset} /></div>
    </div>
  );
}

// ---------------- STATISTIKY ----------------
export function StatsPanel({ s, lang }: PanelProps) {
  const rows: { icon: string; label: string; value: string }[] = [
    { icon: "icon:fight", label: t(lang, "kills"), value: fmt(s.stats.kills) },
    { icon: "boss:0", label: t(lang, "boss"), value: fmt(s.stats.bossKills) },
    { icon: "icon:tower", label: t(lang, "bestFloor"), value: String(s.tower.best) },
    { icon: "icon:challenge", label: t(lang, "echoChallenges"), value: String(s.stats.challengeWins ?? 0) },
    { icon: "icon:heart", label: t(lang, "deaths"), value: fmt(s.stats.deaths) },
    { icon: "icon:hero", label: t(lang, "level"), value: String(s.level) },
    { icon: "icon:zone", label: t(lang, "zone"), value: `${s.zone} (max ${s.highestZone})` },
    { icon: "currency:gold", label: t(lang, "goldTotal"), value: fmt(s.stats.goldTotal) },
    { icon: "icon:prestige", label: t(lang, "prestiges"), value: String(s.prestiges) },
    { icon: "icon:eclipse", label: t(lang, "eclipses"), value: String(s.eclipses) },
    { icon: "icon:echoes", label: t(lang, "echoes"), value: String(s.echoes.length) },
    { icon: "icon:trophy", label: t(lang, "achievements"), value: `${s.achievements.length}` },
    { icon: "icon:pet", label: t(lang, "pets"), value: `${Object.keys(s.pets ?? {}).length}/12` },
    { icon: "icon:faction", label: t(lang, "reputation"), value: fmt(Object.values(s.factionRep ?? {}).reduce((a, b) => a + b, 0)) },
    { icon: "icon:calendar", label: t(lang, "events"), value: String(s.stats.eventClaims ?? 0) },
    { icon: "icon:expedition", label: t(lang, "expeditions"), value: String(s.stats.expeditionsDone ?? 0) },
    { icon: "icon:dawn", label: t(lang, "daybreak"), value: String(s.dawnbreaks ?? 0) },
    { icon: "icon:set", label: t(lang, "sets"), value: `${(s.setAlbum ?? []).length}/24` },
    { icon: "icon:legendary", label: t(lang, "legendaryWeapons"), value: `${(s.legendaryClaimed ?? []).length}/6` },
    { icon: "icon:hand", label: lang === "cs" ? "Klepnutí" : "Taps", value: fmt(s.stats.clicks) },
    { icon: "fx:fx-combo", label: t(lang, "comboLevel"), value: `${s.comboLevel} (max ${s.records.bestCombo})` },
    { icon: "fx:fx-combo", label: t(lang, "comboLevelUps"), value: fmt(s.stats.comboLevelUps) },
    { icon: "icon:hero", label: t(lang, "permanentUpgrades"), value: `${s.permanent.points} / ${Object.values(s.permanent.spent).reduce((a, b) => a + b, 0)}` },
    { icon: "currency:sparks", label: t(lang, "sparks"), value: `${fmt(s.clickTree.sparks)} / ${fmt(s.clickTree.totalSparks)}` },
    { icon: "icon:clickTree", label: t(lang, "clickTree"), value: `${derived(s).clickTree.totalLevels}` },
    { icon: "icon:crit", label: t(lang, "tapCrit"), value: `${Math.round(derived(s).tapCrit * 100)} %` },
    { icon: "icon:hand", label: t(lang, "clickDmg"), value: fmt(derived(s).clickDmg) },
  ];
  const [sel, setSel] = useState<(typeof rows)[number] | null>(null);
  return (
    <div className="relative flex flex-1 flex-col">
      <div className="grid flex-1 grid-cols-4 content-center justify-items-center gap-1.5">
        {rows.map((r) => (
          <IconBtn key={r.label} kind={r.icon} seed={hashSeed(r.label)} size={64} sprite={32} lang={lang}
            tipBody={lang === "cs" ? "Klepnutí otevře detail statistiky." : "Tap opens the statistic detail."}
            sub={r.value} ariaLabel={`${r.label}: ${r.value}`} onClick={() => setSel(r)} />
        ))}
      </div>
      {sel && (
        <DetailSheet lang={lang} kind={sel.icon} seed={hashSeed(sel.label)} title={sel.label}
          close={() => setSel(null)}>
          <p className="text-[20px] font-black">{sel.value}</p>
          <p className="pt-1 text-[12px] text-[#93A7BA]">
            {t(lang, "playTime")}: {Math.floor(s.stats.playSec / 3600)} h {Math.floor((s.stats.playSec % 3600) / 60)} min
            {" · "}{t(lang, "dailyBest")}: {fmt(s.daily.best)}
          </p>
        </DetailSheet>
      )}
    </div>
  );
}

// ---------------- PRESTIGE ----------------
export function PrestigePanel({ s, lang, onPrestigePick }: PanelProps) {
  const gain = prestigeGain(s);
  const zoneReq = prestigeZoneReq(s);
  const cls = CLASS_DEFS.find((c) => c.id === s.classId) ?? CLASS_DEFS[0]!;
  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-3 text-center">
      <CharacterDoll s={s} lang={lang} size={104} />
      <p className="max-w-[340px] text-sm text-[#B8C5D1]">{t(lang, "prestigeDesc")}</p>
      <div className="flex flex-wrap items-center justify-center gap-1.5">
        <RequirementChip lang={lang} req={{ kind: "zone", amount: zoneReq, owned: s.runHighestZone ?? 1,
          label: lang === "cs" ? "zóna běhu" : "run zone" }} />
        <RequirementChip lang={lang} req={{ kind: "shards", amount: gain, reward: true }} />
        <RequirementChip lang={lang} req={{ kind: "echo", amount: 1, reward: true,
          label: lang === "cs" ? `ozvěna (${cls.cs})` : `echo (${cls.en})` }} />
      </div>
      {(s.runHighestZone ?? 1) < zoneReq ? (
        <p className="font-bold text-[#F0A58F]">{t(lang, "prestigeLocked")} ({s.runHighestZone ?? 1}/{zoneReq})</p>
      ) : (
        <ActionButton action="prestige" lang={lang} showPrice label={t(lang, "doPrestige")}
          reqs={[{ kind: "zone", amount: zoneReq, owned: s.runHighestZone ?? 1 }]}
          rewards={[{ kind: "shards", amount: gain }, { kind: "echo", amount: 1 }]}
          onClick={onPrestigePick} />
      )}
      <p className="text-[11px] text-[#93A7BA]">{t(lang, "prestiges")}: {s.prestiges}</p>
    </div>
  );
}

// ---------------- ZATMĚNÍ ----------------
export function EclipsePanel({ s, lang, update, toast }: PanelProps) {
  const ready = canEclipse(s);
  const prestigeReq = eclipsePrestigeReq(s);
  const gain = eclipseGain(s);
  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-3 text-center">
      <PixelSprite kind="icon:eclipse" seed={99} size={88} alt={t(lang, "eclipse")} />
      <p className="max-w-[340px] text-sm text-[#B8C5D1]">{t(lang, "eclipseDesc")}</p>
      <div className="flex flex-wrap items-center justify-center gap-1.5">
        <RequirementChip lang={lang} req={{ kind: "prestige", amount: prestigeReq, owned: s.prestigesSinceEclipse ?? 0 }} />
        <RequirementChip lang={lang} req={{ kind: "cores", amount: gain, reward: true }} />
        <RequirementChip lang={lang} req={{ kind: "cores", amount: s.cores, owned: s.cores }} />
      </div>
      {!ready ? (
        <p className="font-bold text-[#F0A58F]">{t(lang, "eclipseLocked")} ({Math.min(prestigeReq, s.prestigesSinceEclipse ?? 0)}/{prestigeReq})</p>
      ) : (
        <ActionButton action="eclipse" lang={lang} showPrice label={t(lang, "doEclipse")}
          reqs={[{ kind: "prestige", amount: prestigeReq, owned: s.prestigesSinceEclipse ?? 0 }]}
          rewards={[{ kind: "cores", amount: gain }]}
          onClick={() => update((st) => {
            const got = doEclipse(st);
            if (got <= 0) { toast(t(lang, "eclipseLocked")); sfxOf(s, "sfx-ui-error"); return; }
            toast(t(lang, "eclipse") + " +" + got); sfxOf(s, "sfx-eclipse");
          })} />
      )}
      <p className="text-[11px] text-[#93A7BA]">{t(lang, "eclipses")}: {s.eclipses}</p>
    </div>
  );
}

// ---------------- DETAIL PŘEDMĚTU ----------------
export function ItemDetail({ s, lang, update, toast, item, close, initialView }: PanelProps & {
  item: Item; close: () => void; initialView?: ItemDetailView;
}) {
  // Malý detail předmětu (2.3.0): jednotný formát jako schopnost,
  // malá tlačítka Upgrade / Destroy / Sell a navazující okno akce
  // s cenou a potvrzením. Podrobnosti přes ikonku (i).
  const cs = lang === "cs";
  const [view, setView] = useState<ItemDetailView>(initialView ?? "main");
  const [protect, setProtect] = useState(false);
  const equippedItem = s.equipped[item.slot];
  const isEquipped = equippedItem?.uid === item.uid;
  const rar = RARITIES.find((r) => r.id === item.rarity);
  const power = item.power * (1 + item.plus * 0.12);
  const comparePower = equippedItem && !isEquipped
    ? equippedItem.power * (1 + equippedItem.plus * 0.12) : null;
  const cost = forgeDustCost(item.plus, item.level);
  const forgeBand = materialBand(item.level);
  const forgeMat = MATERIALS[forgeBand]!;
  const forgeMatCost = forgeMaterialCost(item.plus);
  const forgeProtCost = protect ? forgeProtectionCost(item.plus) : 0;
  const reforge = reforgeCost(item);
  const chance = forgeChance(item.plus);
  const effectDef = ECHO_ITEM_EFFECTS.find((e) => e.id === item.effect);
  const name = itemDisplayName(item, lang);
  const destroyYield = salvageValue(item, eventMults(s).dust);
  const destroyMat = salvageMaterials(item);
  const price = sellValue(item);
  const canDestroySell = !isEquipped && !item.locked && !item.legendaryId;
  const destroySellReason = isEquipped
    ? (cs ? "Nejdřív předmět sundej do batohu." : "Unequip the item into the bag first.")
    : item.legendaryId
      ? (cs ? "Unikátní legendární zbraň nelze zničit ani prodat."
        : "Unique legendary weapons cannot be destroyed or sold.")
      : item.locked
        ? (cs ? "Předmět je zamčený – nejdřív ho odemkni."
          : "The item is locked – unlock it first.")
        : undefined;

  const findItem = (st: GameState): Item | undefined =>
    st.inventory.find((i) => i.uid === item.uid) ??
    Object.values(st.equipped).find((i) => i?.uid === item.uid);

  const w = item.slot === "weapon" ? item : s.equipped.weapon;
  const g = item.slot === "gem" ? item : s.equipped.gem;
  const atk = w ? WEAPON_ATTACKS[w.baseIdx % 6] : undefined;
  const gemDef = g ? GEM_DEFS[g.baseIdx % GEM_DEFS.length] : undefined;
  const setDef = item.setId ? ITEM_SET_BY_ID.get(item.setId) : undefined;
  const legDef = item.legendaryId ? LEGENDARY_BY_ID.get(item.legendaryId) : undefined;
  const shortDesc = item.slot === "weapon" && atk
    ? (cs ? atk.descCs : atk.descEn)
    : item.slot === "gem" && gemDef
      ? (cs ? gemDef.descCs : gemDef.descEn)
      : effectDef
        ? (cs ? effectDef.descCs : effectDef.descEn)
        : legDef
          ? (cs ? legDef.descCs : legDef.descEn)
          : setDef
            ? `${cs ? setDef.cs : setDef.en} · ${setCounts(s)[setDef.id] ?? 0}/4`
            : `${SLOT_LABELS[item.slot][lang]} · ${cs ? rar?.cs : rar?.en}`;

  const infoBody = [
    (item.slot === "weapon" || item.slot === "gem")
      ? `${atk ? (cs ? atk.cs : atk.en) : "—"} + ${gemDef ? (cs ? gemDef.cs : gemDef.en) : "—"}`
        + (atk ? `\n${cs ? atk.descCs : atk.descEn}` : "")
        + (gemDef ? `\n${cs ? gemDef.descCs : gemDef.descEn}` : "")
        + (item.slot === "weapon"
          ? `\n${cs ? "Úroveň zbraně" : "Weapon level"} ${weaponLevel(item)} · ${cs ? weaponEvolution(item).cs : weaponEvolution(item).en} · ${cs ? "mistrovství" : "mastery"} ${masteryLevel(s, item.baseIdx)}/20`
          : `\n${cs ? "Stupeň gemu" : "Gem tier"} ${item.gemTier ?? 1}/5`)
      : "",
    effectDef
      ? `${t(lang, "echoItemEffect")}: ${cs ? effectDef.cs : effectDef.en} – ${cs ? effectDef.descCs : effectDef.descEn}`
      : "",
    setDef
      ? `${cs ? setDef.cs : setDef.en} (${setCounts(s)[setDef.id] ?? 0}/4)\n${t(lang, "setBonus2")}: ${cs ? setDef.bonus2.cs : setDef.bonus2.en}\n${t(lang, "setBonus4")}: ${cs ? setDef.bonus4.cs : setDef.bonus4.en}`
      : "",
    legDef
      ? `${t(lang, "legendaryEffect")}: ${cs ? legDef.effect.cs : legDef.effect.en}\n${cs ? legDef.descCs : legDef.descEn}`
      : "",
    cs
      ? "Síla roste kovárnou +12 % za úroveň (max +10). Rozebrání dává prach a úlomky, prodej zlato ve výši hodnoty rozebrání. Zamčený předmět nejde zničit ani prodat."
      : "Power grows in the forge by +12% per level (max +10). Destroying grants dust and shards; selling grants gold equal to the salvage value. A locked item cannot be destroyed or sold.",
    rarityLegendText(lang),
  ].filter(Boolean).join("\n\n");

  const header = (sub: string) => (
    <DetailHeader kind={itemSpriteKind(item)} seed={item.seed} title={name}
      titleColor={item.rarity === "common" ? "#F3F6F8" : rarityColor(item.rarity)}
      sub={<>
        {sub}
        {comparePower !== null && view === "main" && (
          <span className={power >= comparePower ? "text-[#62D6A4]" : "text-[#F06B78]"}>
            {" "}({power >= comparePower ? "+" : "−"}{fmt(Math.abs(power - comparePower))})
          </span>
        )}
      </>}
      dmgLabel={t(lang, "power")} dmgValue={fmt(power)}
      info={<>
        <InfoButton lang={lang} title={name} kind={itemSpriteKind(item)}
          seed={item.seed} body={infoBody}
          extra={<EquipCompare s={s} lang={lang} item={item} />} />
        <ActionButton action="close" lang={lang} onClick={close} />
      </>} />
  );

  const backRow = (title: string) => (
    <div className="flex items-center gap-2 pt-2">
      <ActionButton action="previous" lang={lang}
        ariaLabel={cs ? "Zpět na detail" : "Back to detail"}
        tooltipTitle={cs ? "Zpět" : "Back"}
        tooltipBody={cs ? "Zpět na detail předmětu." : "Back to the item detail."}
        onClick={() => setView("main")} />
      <b className="text-[13px] font-black">{title}</b>
    </div>
  );

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 p-2 pb-safe sm:items-center"
      role="dialog" aria-label={name}>
      <div className="detail-in panel-scroll max-h-full w-full max-w-[380px] rounded-2xl border bg-[#131E2B] p-3"
        style={{
          borderColor: setDef?.color ?? "#3B536A",
          boxShadow: rarityGlow(item.rarity),
        }}>
        {header(`${SLOT_LABELS[item.slot][lang]} · ${cs ? rar?.cs : rar?.en} · ${t(lang, "zone")} ${item.level}${item.plus > 0 ? ` · +${item.plus}` : ""}${isEquipped ? ` · ✓ ${t(lang, "equipped")}` : ""}`)}

        {view === "main" && (
          <>
            <div className="flex items-center gap-1.5 pt-1.5"
              aria-label={`${cs ? "Vzácnost" : "Rarity"}: ${cs ? rar?.cs : rar?.en}`}>
              <span aria-hidden="true" className="block h-[9px] w-[9px] rotate-45 rounded-[1px] border border-black/60"
                style={{ background: rarityColor(item.rarity) }} />
              <b className="text-[11px] font-black uppercase tracking-wide"
                style={{ color: item.rarity === "common" ? "#B8C5D1" : rarityColor(item.rarity) }}>
                {cs ? rar?.cs : rar?.en}
              </b>
              <span aria-hidden="true" className="flex gap-[3px]">
                {Array.from({ length: Math.max(0, RARITIES.findIndex((r) => r.id === item.rarity)) + 1 }, (_, i) => (
                  <span key={i} className="block h-[5px] w-[5px] rounded-full"
                    style={{ background: rarityColor(item.rarity) }} />
                ))}
              </span>
            </div>
            <ShortDesc text={shortDesc} />
            <VersusChips lang={lang}
              chips={itemVersus(item.slot, item.affixes.map((a) => a.id))} />
            <ItemStatList s={s} lang={lang} item={item} />
            {item.affixes.length > 0 && (
              <div className="mt-2 grid gap-1">
                {item.affixes.map((a, i) => {
                  const def = AFFIX_DEFS.find((x) => x.id === a.id);
                  const statDef = derived(s).statDefs.find((x) => x.id === def?.stat);
                  const pointsAffix = ["str", "dex", "int", "vit", "def", "res"].includes(a.id);
                  const valueText = a.id === "luck"
                    ? "+" + Math.round(a.value / 0.004)
                    : pointsAffix ? "+" + Math.round(a.value * 100)
                    : a.id === "regen" ? "+" + (a.value * 2).toFixed(2).replace(".", cs ? "," : ".") + " %/s"
                    : "+" + (a.value * 100).toFixed(a.value < 0.1 ? 1 : 0).replace(".", cs ? "," : ".") + " %";
                  return (
                    <div key={i} className="flex items-center justify-between gap-2 rounded-lg bg-[#0D1420] px-2 py-1 text-[12px]">
                      <span className="flex min-w-0 items-center gap-1.5">
                        {statDef && <PixelSprite kind={statDef.icon} seed={hashSeed("stat-" + statDef.id)} size={20} alt="" />}
                        <span className="truncate">{cs ? def?.cs : def?.en}: <b className="text-[#62D6A4]">{valueText}</b></span>
                      </span>
                      <ActionButton action={item.lockedAffix === i ? "unlock" : "lock"} lang={lang}
                        iconSize={18}
                        status={item.lockedAffix === i ? "active" : undefined}
                        ariaLabel={`${t(lang, "lockAffix")} ${i + 1}`}
                        tooltipTitle={t(lang, "lockAffix")}
                        tooltipBody={item.lockedAffix === i
                          ? (cs ? "Tento stat při překování zůstane. Klepnutí odemkne." : "This stat survives reforging. Tap to unlock.")
                          : (cs ? "Zamkni stat, aby při překování zůstal. Zamknout jde jeden stat." : "Lock the stat so it survives reforging. One stat can be locked.")}
                        onClick={() => update((st) => {
                          const it = findItem(st);
                          if (it) it.lockedAffix = it.lockedAffix === i ? -1 : i;
                        })} />
                    </div>
                  );
                })}
              </div>
            )}

            {/* malá tlačítka akcí; každé otevře navazující okno */}
            <div className="mt-3 flex flex-wrap items-center gap-1.5">
              {!isEquipped ? (
                <ActionButton action="equip" lang={lang} label={t(lang, "equip")}
                  tooltipBody={cs
                    ? `Nasadi do slotu ${SLOT_LABELS[item.slot][lang]}. Síla ${fmt(power)}.`
                    : `Equips into the ${SLOT_LABELS[item.slot][lang]} slot. Power ${fmt(power)}.`}
                  onClick={() => { update((st) => {
                    const it = st.inventory.find((i) => i.uid === item.uid);
                    if (!it) return;
                    const old = st.equipped[it.slot];
                    st.inventory = st.inventory.filter((i) => i.uid !== it.uid);
                    if (old) st.inventory.push(old);
                    st.equipped[it.slot] = it;
                  }); close(); }} />
              ) : (
                <ActionButton action="unequip" lang={lang} label={t(lang, "unequip")}
                  status="active"
                  onClick={() => { update((st) => {
                    const it = st.equipped[item.slot];
                    if (!it) return;
                    delete st.equipped[item.slot];
                    st.inventory.push(it);
                  }); close(); }} />
              )}
              <ActionButton action="forge" lang={lang}
                label={cs ? "Upgrade" : "Upgrade"}
                status={item.plus >= 10 ? "max" : undefined}
                tooltipTitle={cs ? "Kovárna" : "Forge"}
                tooltipBody={cs ? WORKSHOP_TEXT.forgeCs : WORKSHOP_TEXT.forgeEn}
                onClick={() => setView("forge")} />
              <ActionButton action="salvage" lang={lang}
                label={cs ? "Destroy" : "Destroy"}
                status={!canDestroySell ? "locked" : undefined}
                statusLine={destroySellReason}
                rewards={canDestroySell
                  ? [{ kind: "dust", amount: destroyYield }] : []}
                tooltipTitle={cs ? "Rozebrat" : "Destroy"}
                tooltipBody={cs
                  ? "Rozebere předmět na prach a úlomky. Potvrzení v dalším okně."
                  : "Destroys the item into dust and shards. Confirm in the next window."}
                onClick={() => setView("destroy")} />
              <ActionButton action="sell" lang={lang}
                label={cs ? "Sell" : "Sell"}
                status={!canDestroySell ? "locked" : undefined}
                statusLine={destroySellReason}
                rewards={canDestroySell ? [{ kind: "gold", amount: price }] : []}
                tooltipBody={cs
                  ? "Prodá předmět za zlato ve výši hodnoty rozebrání. Potvrzení v dalším okně."
                  : "Sells the item for gold equal to its salvage value. Confirm in the next window."}
                onClick={() => setView("sell")} />
              <ActionButton action="reforge" lang={lang} label={t(lang, "reforge")}
                statusLine={item.affixes.length === 0
                  ? (cs ? "Předmět nemá bonusové staty k překování." : "The item has no bonus stats to reforge.")
                  : undefined}
                onClick={() => setView("reforge")} />
              <ActionButton action={item.locked ? "unlock" : "lock"} lang={lang}
                label={item.locked ? t(lang, "unlock") : t(lang, "lock")}
                status={item.locked ? "active" : undefined}
                onClick={() => update((st) => {
                  const it = findItem(st);
                  if (it) it.locked = !it.locked;
                })} />
            </div>
          </>
        )}

        {view === "forge" && (
          <>
            {backRow(cs ? `Kovárna +${item.plus}→+${Math.min(10, item.plus + 1)}` : `Forge +${item.plus}→+${Math.min(10, item.plus + 1)}`)}
            <DetailRows rows={[
              { icon: "icon:sword", iconSeed: hashSeed("power"),
                label: t(lang, "power"),
                value: item.plus >= 10 ? fmt(power)
                  : `${fmt(power)} → ${fmt(item.power * (1 + (item.plus + 1) * 0.12))}` },
              { icon: "fx:fx-crit", iconSeed: hashSeed("chance"),
                label: t(lang, "successChance"),
                value: `${Math.round(chance * 100)} %`,
                valueColor: chance >= 0.5 ? "#62D6A4" : "#F0A58F" },
              { icon: "currency:dust", iconSeed: hashSeed("dust"),
                label: cs ? "Prach" : "Dust",
                value: `${fmt(cost)} / ${fmt(s.dust)}`,
                valueColor: s.dust >= cost ? "#62D6A4" : "#F06B78" },
              ...(forgeMatCost > 0 ? [{
                icon: forgeMat.iconKind, iconSeed: hashSeed(forgeMat.id),
                label: cs ? forgeMat.nameCs : forgeMat.nameEn,
                value: `${fmt(forgeMatCost)} / ${fmt(s.workshop.materials[forgeBand] ?? 0)}`,
                valueColor: (s.workshop.materials[forgeBand] ?? 0) >= forgeMatCost
                  ? "#62D6A4" : "#F06B78",
              }] : []),
            ]} />
            {item.plus >= 5 && item.plus < 10 && (
              <div className="pt-2">
                <ActionButton action="forge-protect" lang={lang} full
                  label={protect
                    ? (cs ? "Ochrana krystaly: ZAPNUTA" : "Crystal protection: ON")
                    : (cs ? "Ochrana krystaly: vypnuta" : "Crystal protection: off")}
                  status={protect ? "active" : undefined}
                  pressed={protect}
                  reqs={protect ? [{ kind: "crystals", amount: forgeProtectionCost(item.plus), owned: s.crystals }] : []}
                  tooltipBody={cs
                    ? "Ochrana zabrání poklesu úrovně při neúspěchu kovárny."
                    : "Protection prevents the forge level drop on failure."}
                  onClick={() => setProtect(!protect)} />
              </div>
            )}
            <p className="pt-2 text-[11.5px] font-bold text-[#93A7BA]">
              {item.plus >= 10
                ? (cs ? "Předmět je na maximu +10." : "The item is at the +10 maximum.")
                : forgeFailDrops(item.plus) && !protect
                  ? (cs ? "Riziko: neúspěch sníží úroveň o 1." : "Risk: failure drops the level by 1.")
                  : (cs ? "Neúspěch úroveň nesníží, suroviny propadnou." : "Failure keeps the level; materials are lost.")}
            </p>
            <div className="pt-2">
              <ActionButton action="forge" lang={lang} full
                label={cs ? `Kovat +${item.plus}→+${Math.min(10, item.plus + 1)}` : `Forge +${item.plus}→+${Math.min(10, item.plus + 1)}`}
                status={item.plus >= 10 ? "max" : undefined}
                reqs={[
                  { kind: "dust", amount: cost, owned: s.dust },
                  ...(forgeMatCost > 0 ? [{
                    kind: "material" as const, amount: forgeMatCost,
                    owned: s.workshop.materials[forgeBand] ?? 0,
                    icon: forgeMat.iconKind,
                    label: cs ? forgeMat.nameCs : forgeMat.nameEn,
                  }] : []),
                  ...(forgeProtCost > 0 ? [{
                    kind: "crystals" as const, amount: forgeProtCost,
                    owned: s.crystals,
                  }] : []),
                  { kind: "chance", amount: Math.round(chance * 100), suffix: " %",
                    label: t(lang, "successChance") },
                ]}
                tooltipTitle={cs ? "Kovárna" : "Forge"}
                tooltipBody={cs ? WORKSHOP_TEXT.forgeCs : WORKSHOP_TEXT.forgeEn}
                disabled={item.plus >= 10 || s.dust < cost
                  || (s.workshop.materials[forgeBand] ?? 0) < forgeMatCost
                  || s.crystals < forgeProtCost}
                onClick={() => update((st) => {
                  const it = findItem(st);
                  if (!it) return;
                  const result = forgeAttempt(st, it, protect);
                  if (!result.ok) {
                    toast(cs ? "Nedostatek surovin." : "Not enough materials.");
                    sfxOf(s, "sfx-ui-error");
                  } else if (result.success) {
                    toast(t(lang, "upgraded") + " +" + it.plus);
                    sfxOf(s, "sfx-ui-upgrade");
                  } else if (result.dropped) {
                    toast(cs
                      ? `Neúspěch – úroveň klesla na +${it.plus}.`
                      : `Failure – level dropped to +${it.plus}.`);
                    sfxOf(s, "sfx-ui-error");
                  } else {
                    toast(t(lang, "upgradeFailed"));
                    sfxOf(s, "sfx-ui-error");
                  }
                })} />
            </div>
          </>
        )}

        {view === "destroy" && (
          <>
            {backRow(cs ? "Rozebrat předmět" : "Destroy item")}
            <DetailRows rows={[
              { icon: "currency:dust", iconSeed: hashSeed("dust"),
                label: cs ? "Prach" : "Dust", value: `+${fmt(destroyYield)}`,
                valueColor: "#62D6A4" },
              { icon: MATERIALS[destroyMat.band]!.iconKind,
                iconSeed: hashSeed(MATERIALS[destroyMat.band]!.id),
                label: cs ? MATERIALS[destroyMat.band]!.nameCs : MATERIALS[destroyMat.band]!.nameEn,
                value: `+${fmt(destroyMat.amount)}`, valueColor: "#62D6A4" },
            ]} />
            <p className="pt-2 text-[11.5px] font-bold text-[#F0A58F]">
              {destroySellReason ?? (cs ? "Nevratné. Předmět zmizí." : "Irreversible. The item is gone.")}
            </p>
            <div className="pt-2">
              <ActionButton action="salvage" lang={lang} full
                label={cs ? "Rozebrat" : "Destroy"}
                rewards={[
                  { kind: "dust", amount: destroyYield },
                  { kind: "material", amount: destroyMat.amount,
                    icon: MATERIALS[destroyMat.band]!.iconKind,
                    label: cs ? MATERIALS[destroyMat.band]!.nameCs : MATERIALS[destroyMat.band]!.nameEn },
                ]}
                disabled={!canDestroySell}
                onClick={() => { update((st) => {
                  if (!st.inventory.some((i) => i.uid === item.uid)) return;
                  st.inventory = st.inventory.filter((i) => i.uid !== item.uid);
                  const dustGain = salvageValue(item, eventMults(st).dust);
                  st.dust += dustGain;
                  const matGain = grantSalvageMaterials(st, item);
                  toast("+" + dustGain + " " + (cs ? "prachu" : "dust")
                    + " · +" + matGain + " " + (cs ? "úlomků" : "shards"));
                  sfxOf(s, "sfx-ui-salvage");
                }); close(); }} />
            </div>
          </>
        )}

        {view === "sell" && (
          <>
            {backRow(cs ? "Prodat předmět" : "Sell item")}
            <DetailRows rows={[
              { icon: "currency:gold", iconSeed: hashSeed("gold"),
                label: cs ? "Prodejní cena" : "Sell price",
                value: `+${fmt(price)}`, valueColor: "#F2B84B" },
            ]} />
            <p className="pt-2 text-[11.5px] font-bold text-[#93A7BA]">
              {destroySellReason ?? (cs
                ? "Cena se rovná hodnotě rozebrání v prachu. Nevratné."
                : "The price equals the salvage value in dust. Irreversible.")}
            </p>
            <div className="pt-2">
              <ActionButton action="sell" lang={lang} full
                label={cs ? "Prodat" : "Sell"}
                rewards={[{ kind: "gold", amount: price }]}
                disabled={!canDestroySell}
                onClick={() => { update((st) => {
                  if (!st.inventory.some((i) => i.uid === item.uid)) return;
                  st.inventory = st.inventory.filter((i) => i.uid !== item.uid);
                  st.gold += sellValue(item);
                  toast("+" + fmt(sellValue(item)) + " " + (cs ? "zlata" : "gold"));
                  sfxOf(s, "sfx-ui-salvage", 1.2);
                }); close(); }} />
            </div>
          </>
        )}

        {view === "reforge" && (
          <>
            {backRow(t(lang, "reforge"))}
            <DetailRows rows={[
              { icon: "currency:crystals", iconSeed: hashSeed("crystals"),
                label: cs ? "Krystaly" : "Crystals",
                value: `${fmt(reforge)} / ${fmt(s.crystals)}`,
                valueColor: s.crystals >= reforge ? "#62D6A4" : "#F06B78" },
            ]} />
            <p className="pt-2 text-[11.5px] font-bold text-[#93A7BA]">
              {item.affixes.length === 0
                ? (cs ? "Předmět nemá bonusové staty k překování." : "The item has no bonus stats to reforge.")
                : item.lockedAffix >= 0
                  ? (cs ? "Zamčený stat zůstane, ostatní se hodí znovu." : "The locked stat stays, the rest reroll.")
                  : (cs ? "Všechny bonusové staty se hodí znovu." : "All bonus stats reroll.")}
            </p>
            <div className="pt-2">
              <ActionButton action="reforge" lang={lang} full
                label={t(lang, "reforge")}
                reqs={[{ kind: "crystals", amount: reforge, owned: s.crystals }]}
                disabled={item.affixes.length === 0 || s.crystals < reforge}
                onClick={() => update((st) => {
                  const it = findItem(st);
                  if (!it || st.crystals < reforge) return;
                  st.crystals -= reforge;
                  const catsNow = catalogsOf(st);
                  const used = new Set<string>();
                  const lockedAffix = it.affixes[it.lockedAffix];
                  if (lockedAffix) used.add(lockedAffix.id);
                  it.affixes = it.affixes.map((a, i) => {
                    if (i === it.lockedAffix) return a;
                    const def = pickAffixDefs(it.slot, 1, [...used])[0] ?? AFFIX_DEFS[0]!;
                    used.add(def.id);
                    const base = affixBaseValue(catsNow, def);
                    return { id: def.id, value: base * (0.7 + Math.random()) * (1 + it.level * 0.06) };
                  });
                  toast(t(lang, "reforged")); sfxOf(s, "sfx-ui-upgrade", 1.12);
                })} />
            </div>
          </>
        )}
      </div>
    </div>
  );
}

// ---------------- KALENDÁŘ UDÁLOSTÍ (0.6.0) ----------------
export function EventsPanel({ s, lang, update, toast, openPanel, onLocked }: PanelProps) {
  const cats = catalogsOf(s);
  const weekly = weeklyEvent();
  const seasonal = seasonalEvent();
  const goal = eventGoal(s);
  const points = s.eventState.weekKey === eventWeekKey() ? s.eventState.points : 0;
  const claimed = s.eventState.claimedWeek === eventWeekKey();
  const claimable = eventClaimable(s);
  const [selId, setSelId] = useState<string | null>(null);
  const selDef = [weekly, seasonal, ...[1, 2, 3].map((o) => weeklyEventAt(o))]
    .find((e) => e.id === selId) ?? null;
  const selCat = selDef ? cats.events?.find((e) => e.id === selDef.id) : undefined;

  const claim = () => {
    update((st) => {
      if (!eventClaimable(st)) return;
      const reward = eventReward(st);
      st.gold += reward.gold;
      st.stats.goldTotal += reward.gold;
      st.dust += reward.dust;
      st.crystals += reward.crystals;
      st.eggs.push(reward.eggPetId);
      st.eventState = { ...st.eventState, claimedWeek: eventWeekKey() };
      st.stats.eventClaims = (st.stats.eventClaims ?? 0) + 1;
      checkAchievements(st);
      toast(t(lang, "eventClaim") + " ✓ · " + t(lang, "eggFound")); sfxOf(s, "sfx-achievement");
    });
  };

  const eventBtn = (def: { id: string; cs: string; en: string }, size: number, sprite: number, sub?: string) => {
    const cat = cats.events?.find((e) => e.id === def.id);
    const name = lang === "cs" ? (cat?.nameCs ?? def.cs) : (cat?.nameEn ?? def.en);
    return (
      <IconBtn key={def.id + size} kind={"event:" + def.id} seed={cat?.seed ?? hashSeed(def.id)} lang={lang}
        size={size} sprite={Math.min(sprite, size - 28)} label={name} sub={sub}
        tipBody={lang === "cs" ? (cat?.descCs ?? "") : (cat?.descEn ?? "")}
        status={def.id === weekly.id || def.id === seasonal.id ? "active" : undefined}
        active={def.id === weekly.id || def.id === seasonal.id}
        ariaLabel={name} onClick={() => setSelId(def.id)} />
    );
  };

  return (
    <div className="relative flex flex-1 flex-col">
      <p className="pb-1 text-center text-[12px] text-[#93A7BA]">{t(lang, "eventsDesc")}</p>
      <div className="flex items-start justify-center gap-3 pt-1">
        <div className="flex flex-col items-center gap-1">
          <span className="text-[10px] font-black uppercase text-[#43DCC2]">{t(lang, "weeklyEvent")}</span>
          {eventBtn(weekly, 92, 54, `${Math.min(points, goal)}/${goal}`)}
        </div>
        <div className="flex flex-col items-center gap-1">
          <span className="text-[10px] font-black uppercase text-[#F2B84B]">{t(lang, "seasonalEvent")}</span>
          {eventBtn(seasonal, 92, 54)}
        </div>
      </div>
      <div className="mx-auto w-full max-w-[380px] pt-2">
        <Bar value={Math.min(points, goal)} max={goal} color="#43DCC2" h={10} />
        <p className="pt-1 text-center text-[11px] font-bold text-[#93A7BA]">
          {t(lang, "eventGoal")}: {Math.min(points, goal)}/{goal} · {t(lang, "eventRewardText")}
        </p>
        <div className="pt-1.5"><ActionButton action="claim" lang={lang} full
          label={claimed ? t(lang, "eventClaimed") : t(lang, "eventClaim")}
          status={claimed ? "done" : undefined}
          reqs={[{ kind: "item", amount: goal, owned: points, icon: "icon:calendar",
            label: t(lang, "eventGoal") }]}
          rewards={(() => { const r = eventReward(s); return [
            { kind: "gold" as const, amount: r.gold },
            { kind: "dust" as const, amount: r.dust },
            { kind: "crystals" as const, amount: r.crystals },
          ]; })()}
          tooltipBody={t(lang, "eventRewardText")}
          disabled={!claimable} onClick={claim} /></div>
      </div>
      <div className="pt-2.5">
        <p className="pb-1 text-center text-[10px] font-black uppercase text-[#93A7BA]">{t(lang, "nextWeeks")}</p>
        <div className="flex justify-center gap-2">
          {[1, 2, 3].map((offset) => eventBtn(weeklyEventAt(offset), 64, 38, "+" + offset + (lang === "cs" ? " týden" : " wk")))}
        </div>
      </div>
      <div className="mt-auto flex justify-center gap-2 pt-2">
        <IconBtn kind="icon:daily" seed={hashSeed("daily")} size={56} sprite={30} lang={lang}
          tipBody={lang === "cs" ? "Denní výzva: 30 sekund, jeden bodovaný pokus." : "Daily challenge: 30 seconds, one scored attempt."}
          label={t(lang, "daily")} locked={!isUnlocked(s, "daily", cats)}
          ariaLabel={t(lang, "daily")}
          onClick={() => isUnlocked(s, "daily", cats) ? openPanel("daily") : onLocked("daily")} />
        <IconBtn kind="icon:tower" seed={11} size={56} sprite={30} lang={lang}
          tipBody={t(lang, "towerDesc")}
          label={t(lang, "tower")} locked={!isUnlocked(s, "tower", cats)}
          ariaLabel={t(lang, "tower")}
          onClick={() => isUnlocked(s, "tower", cats) ? openPanel("tower") : onLocked("tower")} />
        <IconBtn kind="action:buy" seed={hashSeed("gold")} size={56} sprite={30} lang={lang}
          tipBody={t(lang, "shopDesc")}
          label={t(lang, "shop")} locked={!isUnlocked(s, "shop", cats)}
          ariaLabel={t(lang, "shop")}
          onClick={() => isUnlocked(s, "shop", cats) ? openPanel("shop") : onLocked("shop")} />
      </div>
      {selDef && (
        <DetailSheet lang={lang} kind={"event:" + selDef.id} seed={selCat?.seed ?? hashSeed(selDef.id)}
          title={lang === "cs" ? (selCat?.nameCs ?? selDef.cs) : (selCat?.nameEn ?? selDef.en)}
          close={() => setSelId(null)}>
          <p>{shortLine(lang === "cs" ? (selCat?.descCs ?? selDef.descCs) : (selCat?.descEn ?? selDef.descEn))}</p>
          {selDef.id === weekly.id && (
            <p className="pt-1 font-bold text-[#43DCC2]">
              {t(lang, "eventGoal")}: {Math.min(points, goal)}/{goal}
              {claimed ? " · ✓" : ""}
            </p>
          )}
          {selDef.id === seasonal.id && (
            <p className="pt-1 font-bold text-[#F2B84B]">{t(lang, "seasonalEvent")} ✓</p>
          )}
        </DetailSheet>
      )}
    </div>
  );
}

// ---------------- FRAKCE ZÓN (0.6.0) ----------------
export function FactionsPanel({ s, lang, update, toast, setItemDetail }: PanelProps) {
  const cats = catalogsOf(s);
  const [selZone, setSelZone] = useState<number | null>(null);
  const [offerSel, setOfferSel] = useState<string | null>(null);
  const faction = FACTION_DEFS.find((f) => f.zone === selZone) ?? null;
  const fcat = faction ? cats.factions?.find((f) => f.id === faction.id) : undefined;
  const rep = faction ? factionRepOf(s, faction.id) : 0;
  const rank = factionRank(rep);
  const nextRank = FACTION_RANKS[rank + 1];

  const buyOffer = (offerId: string) => {
    if (!faction) return;
    const offer = FACTION_OFFERS.find((o) => o.id === offerId);
    if (!offer) return;
    let boughtItem: Item | null = null;
    update((st) => {
      // hodnost znovu ověř uvnitř update (1.0.1)
      const ocat = catalogsOf(st).factionOffers?.find((o) => o.id === offer.id);
      const needRank = ocat && ocat.value2 > 0 ? ocat.value2 : offer.rank;
      if (factionRank(factionRepOf(st, faction.id)) < needRank) {
        toast(t(lang, "rankRequired")); sfxOf(s, "sfx-ui-error"); return;
      }
      const price = factionOfferPrice(st, offer.id, offer.basePrice);
      if (st.gold < price) { toast(t(lang, "notEnough")); sfxOf(s, "sfx-ui-error"); return; }
      st.gold -= price;
      addEventPoints(st, 5);
      if (offer.id === "faction-dust") {
        st.dust += Math.floor(15 * st.highestZone * eventMults(st).dust);
      } else if (offer.id === "faction-crystal") {
        st.crystals += 1;
      } else if (offer.id === "faction-egg") {
        const pet = PET_DEFS.find((p) => p.zone === faction.zone);
        if (pet) st.eggs.push(pet.id);
      } else if (offer.id === "faction-chest") {
        const item = genItem({ ...st, zone: st.highestZone }, "legendary");
        addItemToBag(st, item); // legendární se nikdy neztratí
        st.stats.lootFound++;
        recordLoot(st, item);
        boughtItem = item;
      }
      toast(t(lang, "bought")); sfxOf(s, "sfx-ui-buy");
    });
    if (boughtItem) setItemDetail(boughtItem);
  };

  return (
    <div className="relative flex flex-1 flex-col">
      <p className="pb-1.5 text-center text-[12px] text-[#93A7BA]">{t(lang, "factionsDesc")}</p>
      <div className="grid flex-1 grid-cols-4 content-center justify-items-center gap-2">
        {FACTION_DEFS.map((f) => {
          const cat = cats.factions?.find((x) => x.id === f.id);
          const frep = factionRepOf(s, f.id);
          const frank = factionRank(frep);
          const name = lang === "cs" ? (cat?.nameCs ?? f.cs) : (cat?.nameEn ?? f.en);
          return (
            <IconBtn key={f.id} kind={"faction:" + f.id} seed={cat?.seed ?? hashSeed(f.id)} lang={lang}
              size={72} sprite={36} label={name}
              tipBody={(lang === "cs" ? (cat?.descCs ?? f.descCs) : (cat?.descEn ?? f.descEn)) +
                ` ${t(lang, "reputation")}: ${fmt(frep)} (${factionRankName(frank, lang)}).`}
              status={s.zone === f.zone ? "active" : f.zone > s.highestZone ? "locked" : undefined}
              badge={String(f.zone)} sub={frank > 0 ? "★".repeat(frank) : undefined}
              active={s.zone === f.zone} dim={f.zone > s.highestZone}
              ariaLabel={`${name} – ${t(lang, "zone")} ${f.zone}, ${factionRankName(frank, lang)}, ${t(lang, "reputation")} ${fmt(frep)}`}
              onClick={() => setSelZone(f.zone)} />
          );
        })}
      </div>
      {faction && (
        <DetailSheet lang={lang} kind={"faction:" + faction.id} seed={fcat?.seed ?? hashSeed(faction.id)}
          title={lang === "cs" ? (fcat?.nameCs ?? faction.cs) : (fcat?.nameEn ?? faction.en)}
          close={() => setSelZone(null)}>
          <p>{shortLine(lang === "cs" ? (fcat?.descCs ?? faction.descCs) : (fcat?.descEn ?? faction.descEn))}</p>
          <div className="flex flex-wrap items-center gap-1.5 pt-1.5">
            <RequirementChip lang={lang} compact req={{ kind: "zone", amount: faction.zone, owned: s.highestZone }} />
            <RequirementChip lang={lang} compact req={{ kind: "reputation", amount: nextRank ? nextRank.need : rep, owned: rep,
              label: `${t(lang, "rank")}: ${factionRankName(rank, lang)}` }} />
          </div>
          <div className="pt-1">
            <Bar value={rep - (FACTION_RANKS[rank]?.need ?? 0)}
              max={nextRank ? nextRank.need - (FACTION_RANKS[rank]?.need ?? 0) : 1}
              color="#F2B84B" h={8} />
          </div>
          <p className="pt-1 text-[12px] text-[#43DCC2]">
            {t(lang, "factionBonus")}: +{Math.round(rank * (fcat?.value2 ?? 0.02) * 100)} %
            {" "}({lang === "cs" ? "poškození a zlato v této zóně" : "damage and gold in this zone"})
          </p>
          <div className="flex flex-wrap items-center gap-1.5 pt-2">
            <span className="text-[11px] font-black uppercase text-[#93A7BA]">{t(lang, "factionShop")}</span>
            <RequirementChip lang={lang} compact req={{ kind: "gold", amount: s.gold, owned: s.gold }} />
          </div>
          <div className="flex flex-wrap gap-1.5 pt-1">
            {FACTION_OFFERS.map((offer) => {
              const ocat = cats.factionOffers?.find((o) => o.id === offer.id);
              const needRank = ocat && ocat.value2 > 0 ? ocat.value2 : offer.rank;
              const price = factionOfferPrice(s, offer.id, offer.basePrice);
              const lockedOffer = rank < needRank;
              const name = lang === "cs" ? (ocat?.nameCs ?? offer.cs) : (ocat?.nameEn ?? offer.en);
              const kind = offer.id === "faction-egg"
                ? "egg:" + (PET_DEFS.find((p) => p.zone === faction.zone)?.id ?? "pet-z1")
                : offer.kind;
              return (
                <IconBtn key={offer.id} kind={kind} lang={lang}
                  seed={ocat?.seed ?? hashSeed(offer.id + faction.zone)}
                  size={76} sprite={34} label={name}
                  reqs={[
                    { kind: "gold", amount: price, owned: s.gold },
                    ...(lockedOffer ? [{ kind: "reputation" as const, amount: needRank, owned: rank,
                      label: `${t(lang, "rank")} ${factionRankName(needRank, lang)}` }] : []),
                  ]}
                  tipBody={lang === "cs" ? (ocat?.descCs ?? offer.descCs) : (ocat?.descEn ?? offer.descEn)}
                  dim={lockedOffer || s.gold < price} locked={lockedOffer}
                  active={offerSel === offer.id}
                  ariaLabel={lockedOffer
                    ? `${name} – ${t(lang, "rankRequired")}: ${factionRankName(needRank, lang)}`
                    : `${name} – ${fmt(price)}`}
                  onClick={() => {
                    if (lockedOffer) { toast(t(lang, "rankRequired")); sfxOf(s, "sfx-ui-error"); return; }
                    setOfferSel(offer.id);
                  }} />
              );
            })}
          </div>
          {offerSel && (() => {
            const offer = FACTION_OFFERS.find((o) => o.id === offerSel);
            if (!offer) return null;
            const ocat = cats.factionOffers?.find((o) => o.id === offer.id);
            const price = factionOfferPrice(s, offer.id, offer.basePrice);
            const name = lang === "cs" ? (ocat?.nameCs ?? offer.cs) : (ocat?.nameEn ?? offer.en);
            return (
              <div className="pt-2">
                <p className="pb-1 text-[12px] text-[#B8C5D1]">
                  {shortLine(lang === "cs" ? (ocat?.descCs ?? offer.descCs) : (ocat?.descEn ?? offer.descEn))}
                </p>
                <ActionButton action="buy" lang={lang} full label={`${t(lang, "buy")}: ${name}`}
                  reqs={[{ kind: "gold", amount: price, owned: s.gold }]}
                  disabled={s.gold < price}
                  onClick={() => buyOffer(offer.id)} />
              </div>
            );
          })()}
        </DetailSheet>
      )}
    </div>
  );
}

// ---------------- MAZLÍČCI Z VAJEC (0.6.0) ----------------
export function PetsPanel({ s, lang, update, toast }: PanelProps) {
  const cats = catalogsOf(s);
  const [selId, setSelId] = useState<string | null>(null);
  const sel = selId ? PET_BY_ID.get(selId) ?? null : null;
  const selCat = sel ? cats.pets?.find((p) => p.id === sel.id) : undefined;
  const d = derived(s);
  const owned = PET_DEFS.filter((p) => s.pets[p.id]);

  const hatch = (petId: string) => {
    update((st) => {
      const idx = st.eggs.indexOf(petId);
      if (idx < 0) return;
      st.eggs.splice(idx, 1);
      st.stats.eggsHatched = (st.stats.eggsHatched ?? 0) + 1;
      const existing = st.pets[petId];
      if (existing) {
        existing.level++;
        toast(t(lang, "duplicateEgg")); sfxOf(s, "sfx-egg");
      } else {
        st.pets[petId] = { level: 1 };
        if (!st.activePet) st.activePet = petId;
        toast(t(lang, "hatched")); sfxOf(s, "sfx-egg");
        if (Object.keys(st.pets).length >= 6 && grantTitle(st, "title-pet-keeper")) {
          toast(t(lang, "titleGained") + " " + (lang === "cs" ? "Strážce mazlíčků" : "Pet Keeper"));
        }
      }
      checkAchievements(st);
    });
  };

  return (
    <div className="relative flex flex-1 flex-col">
      <p className="pb-1 text-center text-[12px] text-[#93A7BA]">{t(lang, "petsDesc")}</p>
      <p className="pb-1 text-center text-[11px] font-black uppercase text-[#F2B84B]">
        {t(lang, "eggs")} ({s.eggs.length})
      </p>
      {s.eggs.length === 0 ? (
        <p className="pb-1 text-center text-[12px] text-[#5D6C7A]">{t(lang, "noEggs")}</p>
      ) : (
        <div className="flex flex-wrap justify-center gap-1.5 pb-1">
          {s.eggs.map((petId, i) => {
            const pet = PET_BY_ID.get(petId);
            if (!pet) return null;
            const ecat = cats.eggs?.find((e) => e.id === "egg-" + petId);
            const name = lang === "cs" ? (ecat?.nameCs ?? pet.cs) : (ecat?.nameEn ?? pet.en);
            return (
              <IconBtn key={petId + "-" + i} kind={"egg:" + petId} lang={lang}
                seed={ecat?.seed ?? hashSeed("egg-" + petId)}
                size={62} sprite={36} label={t(lang, "hatch")}
                tipBody={lang === "cs"
                  ? `Vylíhne mazlíčka ${name}. Duplicitní vejce zvýší jeho úroveň.`
                  : `Hatches the pet ${name}. A duplicate egg raises its level.`}
                ariaLabel={`${name} – ${t(lang, "hatch")}`}
                onClick={() => hatch(petId)} />
            );
          })}
        </div>
      )}
      <div className="grid flex-1 grid-cols-4 content-center justify-items-center gap-2">
        {PET_DEFS.map((pet) => {
          const cat = cats.pets?.find((p) => p.id === pet.id);
          const lvl = petLevel(s, pet.id);
          const name = lang === "cs" ? (cat?.nameCs ?? pet.cs) : (cat?.nameEn ?? pet.en);
          return (
            <IconBtn key={pet.id} kind={"pet:" + pet.id} seed={cat?.seed ?? hashSeed(pet.id)} lang={lang}
              size={70} sprite={38} label={name}
              tipBody={`${lang === "cs" ? pet.passiveCs : pet.passiveEn} (${t(lang, "zone")} ${pet.zone})`}
              status={s.activePet === pet.id ? "active" : lvl === 0 ? "locked" : undefined}
              badge={String(pet.zone)} sub={lvl > 0 ? t(lang, "level") + " " + lvl : undefined}
              active={s.activePet === pet.id} dim={lvl === 0}
              ariaLabel={lvl > 0 ? `${name} – ${t(lang, "level")} ${lvl}` : `${name} – ${t(lang, "zone")} ${pet.zone}`}
              onClick={() => setSelId(pet.id)} />
          );
        })}
      </div>
      {owned.length === 0 && (
        <p className="pt-1 text-center text-[12px] text-[#5D6C7A]">{t(lang, "noPets")}</p>
      )}
      {sel && (() => {
        const lvl = petLevel(s, sel.id);
        const name = lang === "cs" ? (selCat?.nameCs ?? sel.cs) : (selCat?.nameEn ?? sel.en);
        const cost = petUpgradeCost(Math.max(1, lvl));
        return (
          <DetailSheet lang={lang} kind={"pet:" + sel.id} seed={selCat?.seed ?? hashSeed(sel.id)}
            title={name} close={() => setSelId(null)}>
            <p>{shortLine(lang === "cs" ? (selCat?.descCs ?? sel.descCs) : (selCat?.descEn ?? sel.descEn))}</p>
            <p className="pt-1">
              {t(lang, "zone")} {sel.zone}
              {lvl > 0 && <> · {t(lang, "level")} <b>{lvl}</b></>}
              {s.activePet === sel.id && <> · <b className="text-[#43DCC2]">{t(lang, "activePet")} ✓</b></>}
            </p>
            <p className="pt-0.5">
              {t(lang, "petAttack")}: <b>{fmt(petDamage(s, sel, d.dmg))}</b> {t(lang, "perHit")}
              {" · "}{petInterval(s, sel).toFixed(1)} s
            </p>
            <p className="pt-0.5 text-[#43DCC2]">
              {t(lang, "petPassive")}: {lang === "cs" ? sel.passiveCs : sel.passiveEn}
            </p>
            {lvl > 0 ? (
              <div className="grid grid-cols-2 gap-2 pt-2">
                <ActionButton action="set-active" lang={lang} full
                  label={s.activePet === sel.id ? t(lang, "activePet") : t(lang, "setActivePet")}
                  status={s.activePet === sel.id ? "active" : undefined}
                  disabled={s.activePet === sel.id}
                  onClick={() => update((st) => { st.activePet = sel.id; })} />
                <ActionButton action="upgrade" lang={lang} full label={t(lang, "upgrade")}
                  reqs={[{ kind: "dust", amount: cost, owned: s.dust }]}
                  tooltipBody={lang === "cs" ? `Úroveň mazlíčka ${lvl} → ${lvl + 1}: silnější útok i pasivní bonus.` : `Pet level ${lvl} → ${lvl + 1}: stronger attack and passive bonus.`}
                  disabled={s.dust < cost}
                  onClick={() => update((st) => {
                    const c = petUpgradeCost(petLevel(st, sel.id));
                    if (st.dust < c) { toast(t(lang, "notEnough")); sfxOf(s, "sfx-ui-error"); return; }
                    st.dust -= c;
                    const rec = st.pets[sel.id];
                    if (rec) rec.level++;
                    toast(t(lang, "upgraded")); sfxOf(s, "sfx-ui-upgrade");
                  })} />
              </div>
            ) : (
              <p className="pt-2 text-[12px] text-[#93A7BA]">{t(lang, "noEggs")}</p>
            )}
          </DetailSheet>
        );
      })()}
    </div>
  );
}
