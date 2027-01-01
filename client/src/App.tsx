// Ozvěny pixelového království – idle RPG clicker.
// Jedna obrazovka: tenký HUD, dominantní aréna, schopnosti, navigace dole,
// vše ostatní v popup herních oknech. Nezávislé útočné timery, nikdy tahy.
import { useCallback, useEffect, useRef, useState } from "react";
import type { SaveBackend } from "./game/backend";
import { GAME_VERSION } from "./game/version";
import { shortLine } from "./game/text-rules";
import { ChangelogPanel, ReleasePanel, RoadmapPanel } from "./game/release";
import { WebsitePanel } from "./game/website";
import { UNLOCK_BY_ID, isUnlocked, unlockedIds } from "./game/unlocks";
import { TUTORIAL_STEPS } from "./game/tutorial-defs";
import { TutorialOverlay } from "./game/tutorial";
import {
  CLASS_DEFS, ECHO_CHALLENGES, MUTATIONS, TITLES, ZONE_DEFS, fmt, hashSeed, weeklyAffixes,
  type CatalogItem, type Lang,
} from "./game/data";
import {
  activePetDef, activeTickDt, addComboTap, addEventPoints, addFactionRep,
  addItemToBag, bagCapacity,
  advanceExpeditions, comboDecayParams, comboInfo, grantLevelUpPoints,
  resetComboRun, tickComboDecay,
  spendLevelUpPoint,
  bossRewards, catalogsOf, challengeReward,
  challengeStats, checkAchievements, dailyReward, defaultState, derived, difficultyMults,
  echoDps, echoInterval, eggDropChance, enemyStats, eventMults, expeditionEchoIds,
  expeditionReady, factionRank, factionRankName,
  factionRepOf, genEchoItem, genItem, grantTitle, itemDisplayName, itemSpriteKind, killRewards,
  grantStarterCombo, playerRecords, previewStarterItem, recordLoot, recordWeaponKill, syncHeroClass, touchRecords,
  mutationForZone, normalizeState, petDamage, petDps, petInterval, spawnPlanFor,
  abilityCooldownSec, catValue, grantWorkshopKillRewards, slotAbilities,
  sparkParams, storedForged, ultimateItem,
  petLevel, prestigeGain, challengeTimeSec, towerAffixMults, towerMutation, towerRewards, towerStats,
  weeklyEvent, xpForLevel, type Difficulty, type Echo, type GameState, type Item,
} from "./game/logic";
import { FACTION_BY_ZONE, PET_DEFS } from "./game/living-defs";
import {
  AchievementsPanel, AlbumPanel, BagPanel, CharacterDoll, ConstellationPanel, DailyPanel,
  EclipsePanel, EchoesPanel, EventsPanel, FactionsPanel, HeroPanel, ItemDetail,
  LockedDetail, MorePanel, PetsPanel, PrestigePanel, SettingsPanel, ShopPanel, StatsPanel,
  TowerPanel, ZonesPanel, type ItemDetailView, type PanelProps,
} from "./game/panels";
import { PixelSprite, ZoneBackground, setAssetOverrides } from "./game/sprites";
import { ArenaShaderFx } from "./game/arena-shader";
import { FxLayer, fxTimeline, type FxHandle } from "./game/fx";
import { WEAPON_CRIT_FX_IDS, WEAPON_FX_IDS } from "./game/fx-defs";
import { CharacterGenerator } from "./game/character-generator";
import { HeroSprite } from "./game/hero-sprite";
import {
  GEM_DEFS, STARTER_COMBOS, WEAPON_ATTACKS, appearanceFromSeed,
} from "./game/hero-defs";
import { EditorPanel, EditorSheet, type EditorTarget } from "./game/editor";
import {
  UiEditorPanel, UiLayoutContext, UiResizeHandle, uiStyle, useUiLayout,
} from "./game/ui-layout";
import {
  sanitizeUiLayout, uiDesc, uiEntry, uiLabel,
  type UiLayout, type UiLayoutEntry,
} from "./game/ui-layout-defs";
import { ChatPanel, useChat } from "./game/chat";
import { CurrenciesPanel, WorldMapPanel, ZoneDetailView } from "./game/world";
import type { ActiveBuffInfo } from "./game/stat-sources";
import { DaybreakPanel, ExpeditionsPanel } from "./game/dawn-panels";
import { t } from "./game/i18n";
import { playSfx, recentSfxPlayed, setAmbient, setMusic, syncAudioSettings, unlockAudio, type SfxOpts } from "./game/audio";
import { WEAPON_SFX_IDS } from "./game/audio-defs";
import { permanentStatOf, permanentUpgradeItems } from "./game/progression-defs";
import {
  abilityAmountAt, abilityMultAt, abilityParamsOf, type AbilityParams,
} from "./game/ability-defs";
import {
  RHYTHM_MAX_STACKS, grantComboSparks, grantTapSparks,
} from "./game/click-tree-defs";
import { AbilityStatsView, abilityInfoBody, abilityTip, classAbilities } from "./game/ability-stats";
import { InfoButton, RingIcon } from "./game/detail-format";
import { ClickTreePanel } from "./game/click-tree-panel";
import { CraftPanel, ForgePanel, WorkshopPanel } from "./game/workshop-panel";
import { SPECIAL_ENEMIES, type SpecialEnemyType } from "./game/rules-defs";
import { ActionButton, RequirementChip, RequirementList, TipWrap } from "./game/action-ui";
import { actionUiConfig, configureActionUi, type RequirementKind } from "./game/action-defs";

type Panel =
  | null | "hero" | "echoes" | "bag" | "constellation" | "more" | "zones"
  | "daily" | "achievements" | "album" | "settings" | "stats" | "editor"
  | "prestige" | "eclipse" | "tower" | "release" | "changelog" | "shop" | "roadmap"
  | "events" | "factions" | "pets" | "daybreak" | "expeditions" | "web"
  | "clickTree" | "workshop" | "forge" | "craft" | "currencies" | "worldmap";

/** Panel -> prvek postupného odemykání; neuvedené panely jsou vždy dostupné. */
const PANEL_UNLOCK: Partial<Record<Exclude<Panel, null>, string>> = {
  echoes: "echoes", bag: "bag", constellation: "constellation", tower: "tower",
  daily: "daily", shop: "shop", album: "album", prestige: "prestige",
  eclipse: "eclipse", editor: "editor",
  events: "events", factions: "factions", pets: "pets",
  daybreak: "daybreak", expeditions: "expeditions", clickTree: "clickTree",
};

interface Floater { id: number; x: number; y: number; text: string; color: string; size: number; until: number }
interface EnemyRt {
  id: number; spawnedAt: number; cycle: number;
  hp: number; maxHp: number; kind: string; seed: number;
  nameCs: string; nameEn: string; isBoss: boolean; isElite: boolean;
  /** vlastní grafický efekt útoku (fx-defs.ts) */
  fxId: string;
  /** poškození jednoho zásahu a interval útoku v sekundách */
  dmg: number; interval: number;
  mutId?: string;
  /** speciální nepřítel podle pravidel spawnování (1.3.0) */
  special?: SpecialEnemyType | null;
  /** prvek editoru pro Editor mód (2.6.0): "kategorie:id" */
  editorId?: string;
}

const LS_KEY = "ozveny-pixeloveho-kralovstvi-save";

/** Zvukový efekt podle id (audio-defs.ts); parametry z editoru. */
function sfx(st: GameState, id: string, pitchMult = 1, opts: SfxOpts = {}) {
  playSfx(id, { cats: catalogsOf(st), pitchMult, ...opts });
}

const panOf = (x: number) => Math.max(-0.75, Math.min(0.75, (x / 100) * 1.5 - 0.75));


// Stabilní komponenty mimo App: definice uvnitř renderu by při každém
// překreslení remountovala celý panel a překreslila všechny canvas ikony.
function Bar({ value, max, color, h = 8, ghost = false, low = false }: {
  value: number; max: number; color: string; h?: number; ghost?: boolean; low?: boolean;
}) {
  const pct = Math.max(0, Math.min(100, (value / Math.max(1, max)) * 100));
  const [ghostPct, setGhostPct] = useState(pct);
  useEffect(() => {
    if (!ghost || pct >= ghostPct) {
      setGhostPct(pct);
      return;
    }
    const id = setTimeout(() => setGhostPct(pct), 420);
    return () => clearTimeout(id);
    // ghostPct je záměrně mimo deps: drží starou hodnotu do doběhnutí
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pct, ghost]);
  return (
    <div className={`relative w-full overflow-hidden rounded-full bg-black/55 ${low ? "low-hp-bar" : ""}`}
      style={{ height: h }}>
      {ghost && ghostPct > pct && (
        <div className="absolute inset-y-0 left-0 rounded-full bg-[#F6D488]/85 transition-[width] duration-500"
          style={{ width: `${ghostPct}%` }} />
      )}
      <div
        className="absolute inset-y-0 left-0 rounded-full transition-[width] duration-150"
        style={{ width: `${pct}%`, background: low ? "#F06B78" : color }}
      />
    </div>
  );
}

/** Proužek nabíjení útoku: žlutá zóna vpravo = nápřah před zásahem. */
function ChargeBar({ phase, color, h = 6 }: { phase: number; color: string; h?: number }) {
  const ready = phase >= 0.78;
  return (
    <div className="relative w-full overflow-hidden rounded-full bg-black/55" style={{ height: h }}>
      <div className="absolute inset-y-0 right-0 bg-[#F2B84B]/35" style={{ width: "22%" }} />
      <div
        className="absolute inset-y-0 left-0 rounded-full"
        style={{
          width: `${Math.max(0, Math.min(100, phase * 100))}%`,
          background: ready ? "#F2B84B" : color,
          boxShadow: ready ? "0 0 8px #F2B84B" : undefined,
          transition: "width 100ms linear",
        }}
      />
    </div>
  );
}

/** Popisek nad postavou (1.2.0): jméno, HP aktuální/maximum a
 * zbývající attack cooldown v sekundách s plnícími se bary.
 * Velikost a průhlednost pozadí řídí editor (Balance). */
function Nameplate({ name, hp, maxHp, phase, interval, color, lang,
  scale = 1, opacity = 0.55, show = true, nameColor }: {
  name: string; hp: number; maxHp: number; phase: number;
  interval: number; color: string; lang: Lang;
  scale?: number; opacity?: number; show?: boolean; nameColor?: string;
}) {
  const cdLeft = Math.max(0, (1 - Math.min(1, phase)) * interval);
  const cdText = cdLeft.toFixed(1).replace(".", lang === "cs" ? "," : ".");
  return (
    <div className="nameplate rounded-lg px-1 py-0.5"
      style={{
        background: `rgba(5,9,16,${show ? opacity : 0})`,
        fontSize: Math.round(10 * scale),
      }}>
      <div className="truncate text-center font-black leading-tight"
        style={{ color: nameColor ?? "#fff", textShadow: "0 1px 0 #000" }}>
        {name}
      </div>
      <Bar value={hp} max={maxHp} color={color} h={Math.max(4, Math.round(6 * scale))}
        ghost low={hp / Math.max(1, maxHp) < 0.3} />
      {show && (
        <div className="flex items-center justify-between gap-1 font-bold leading-tight"
          style={{ textShadow: "0 1px 0 #000" }}>
          <span className="whitespace-nowrap text-[#F3F6F8]">
            {fmt(Math.max(0, hp))}/{fmt(maxHp)}
          </span>
          <span className={`whitespace-nowrap ${phase >= 0.78 ? "text-[#F2B84B]" : "text-[#8FF0DC]"}`}>
            ⚔ {cdText} s
          </span>
        </div>
      )}
      <ChargeBar phase={phase} color="#F2B84B" h={Math.max(3, Math.round(5 * scale))} />
    </div>
  );
}

const CURRENCY_COLORS: Record<string, string> = {
  gold: "#F2B84B", dust: "#C8B9A5", crystals: "#83C8F4", shards: "#43DCC2",
  echoShards: "#A98AF4", sparks: "#43DCC2", essence: "#A98AF4", cores: "#F08A45",
  dawnCrystals: "#F3CB68",
};

function Currency({ kind, value, label, body, lang, onClick }: {
  kind: string; value: number; label: string; body?: string; lang: Lang; onClick: () => void;
}) {
  const ui = useUiLayout();
  const uiId = "currency-" + kind;
  const shownLabel = uiLabel(ui.layout, uiId, lang, label);
  return (
    <TipWrap lang={lang} className="inline-flex" tip={{
      title: shownLabel, body: uiDesc(ui.layout, uiId, lang, body),
      reqs: [{ kind: kind as RequirementKind, amount: value, owned: value }],
      statusLine: lang === "cs" ? "Klepnutí otevře detail měny." : "Tap opens the currency detail.",
    }}>
      <button type="button" aria-label={`${shownLabel}: ${fmt(value)}`}
        data-ui-id={uiId}
        style={uiStyle(ui.layout, uiId, ui.editMode, ui.selectedId)}
        data-editor={`asset:currency:${kind}`}
        className="ui-btn flex min-h-[44px] items-center px-0.5"
        onClick={onClick}>
        <span className="flex items-center gap-1 rounded-full py-px pl-px pr-1.5">
          <span className="flex h-6 w-6 items-center justify-center rounded-full border border-[#26384A] bg-[#1A2939]">
            <PixelSprite kind={"currency:" + kind} seed={hashSeed(kind)} size={16} alt="" />
          </span>
          <span className="text-[12px] font-black leading-none" style={{ color: CURRENCY_COLORS[kind] ?? "#F3F6F8" }}>{fmt(value)}</span>
        </span>
      </button>
    </TipWrap>
  );
}

/** Portrait rotate overlay (v2.1 kap. 4.1): hra je landscape-first,
 * na výšku se aréna nepřeskupuje do vertikálního dashboardu. Hráč může
 * vědomě pokračovat na výšku (volba platí pro relaci). */
function RotateOverlay({ lang }: { lang: Lang }) {
  const [dismissed, setDismissed] = useState(() => {
    try { return sessionStorage.getItem("ozveny-portrait-ok") === "1"; } catch { return false; }
  });
  if (dismissed) return null;
  return (
    <div className="rotate-overlay" role="dialog" aria-modal="true"
      aria-label={lang === "cs" ? "Otoč zařízení na šířku" : "Rotate your device to landscape"}>
      <div className="rotate-phone-icon flex h-24 w-14 items-center justify-center rounded-xl border-2 border-[#43DCC2] bg-[#131E2B]" aria-hidden="true">
        <span className="block h-2 w-2 rounded-full bg-[#43DCC2]" />
      </div>
      <h2 className="text-[20px] font-bold text-[#F3F6F8]">
        {lang === "cs" ? "Otoč zařízení na šířku" : "Rotate your device to landscape"}
      </h2>
      <p className="max-w-[340px] text-[13px] leading-relaxed text-[#B8C5D1]">
        {lang === "cs"
          ? "Hra je navržená na šířku."
          : "The game is designed for landscape."}
      </p>
      <button type="button" className="game-btn game-btn-primary"
        onClick={() => {
          try { sessionStorage.setItem("ozveny-portrait-ok", "1"); } catch { /* ignore */ }
          setDismissed(true);
        }}>
        {lang === "cs" ? "Hrát i tak na výšku" : "Play in portrait anyway"}
      </button>
    </div>
  );
}

/** Velikost viewportu pro škálování postav v aréně (2.1.0). */
function useViewport() {
  const [vp, setVp] = useState(() => ({
    w: typeof window !== "undefined" ? window.innerWidth : 1280,
    h: typeof window !== "undefined" ? window.innerHeight : 720,
  }));
  useEffect(() => {
    const on = () => setVp({ w: window.innerWidth, h: window.innerHeight });
    window.addEventListener("resize", on);
    window.addEventListener("orientationchange", on);
    return () => {
      window.removeEventListener("resize", on);
      window.removeEventListener("orientationchange", on);
    };
  }, []);
  return vp;
}

/** Podrobný popis panelu pro ikonku (i) v hlavičce (2.3.0). */
function panelInfoText(panel: Panel, lang: Lang): string | undefined {
  const cs = lang === "cs";
  const map: Partial<Record<Exclude<Panel, null>, [string, string]>> = {
    hero: ["Všech 20 statistik hrdiny, vylepšení za zlato, talenty, trvalá vylepšení a schopnosti třídy. Klepnutí na prvek otevře malý detail, ikonka (i) plný popis.",
      "All 20 hero statistics, gold upgrades, talents, permanent upgrades and class abilities. Tap an element for a small detail, the (i) icon for the full description."],
    bag: ["Postava se sloty kolem a batoh v kategoriích. Předměty přetahuj myší i dotykem: na slot = nasadit, do batohu = sundat, gem na gem = spojit, na drop plochy dole = kovárna, rozebrání, prodej. Klepnutí otevře malý detail s tlačítky Upgrade / Destroy / Sell.",
      "Character with slots around and the bag in categories. Drag items by mouse or touch: onto a slot = equip, into the bag = unequip, gem onto gem = merge, onto the drop zones below = forge, destroy, sell. Tap opens a small detail with Upgrade / Destroy / Sell buttons."],
    echoes: ["Družina ozvěn z prestige: aktivace do party, vylepšení za střepy ozvěn a obětování. Ozvěny útočí vlastním timerem, schopnosti nesesílají.",
      "Echo party from prestige: activation, upgrades for echo shards and sacrifice. Echoes attack on their own timer and never cast abilities."],
    constellation: ["Uzly souhvězdí za střepy času z prestige, kupují se postupně po větvích. Respec vrátí uzly za poplatek 10 %.",
      "Constellation nodes for time shards from prestige, bought in order per branch. Respec refunds nodes for a 10% fee."],
    clickTree: ["Strom vylepšení klikání za Jiskry ozvěn z aktivního klepání a combo milníků. Combo roste jen klepáním při aktivní hře.",
      "Click upgrade tree paid with Echo Sparks from active tapping and combo milestones. Combo grows only by tapping during active play."],
    workshop: ["Slož si vlastní schopnost z 25 základních typů + element, tvar, spouštěč, vedlejší efekt a riziko. Náhled ukazuje min–max poškození, cooldown a proti komu je vhodná. Platí se esencí z elit a bossů.",
      "Build your own ability from 25 base types + element, shape, trigger, rider and risk. The preview shows min–max damage, cooldown and what it is good against. Paid with essence from elites and bosses."],
    forge: ["Kovárna vylepšuje předměty +0 až +10 (+12 % síly za úroveň). Šance klesá, od +5 neúspěch bez ochrany sníží úroveň o 1. Přetáhni předmět na kovadlinu, nebo klepni pro detail.",
      "The forge upgrades items +0 to +10 (+12% power per level). Chance falls; from +5 failure without protection drops a level. Drag an item onto the anvil, or tap for details."],
    craft: ["Crafting vyrábí nový předmět: slot + cílová zóna + kvalita ingrediencí. Přetáhni slot nebo kvalitu na recept, nebo klepni. Nikdy neselže.",
      "Crafting makes a new item: slot + target zone + ingredient quality. Drag a slot or quality onto the recipe, or tap. It never fails."],
    shop: ["Obchod s nabídkami za zlato. Cena a potvrzení jsou v detailu nabídky.",
      "Shop offers for gold. Price and confirmation live in the offer detail."],
    zones: ["12 zón od Louk úsvitu po Srdce ozvěn. Deset zabití otevře bosse, porážka bosse další zónu. Cestuj do odemčených zón a farmi, kde to dává smysl.",
      "12 zones from Dawn Meadows to the Echo Heart. Ten kills open the boss; beating it unlocks the next zone. Travel to unlocked zones and farm where it makes sense."],
    tower: ["Věž ozvěn: nekonečná patra s mutacemi a výzvami. Rekordy se ukládají na web hry.",
      "Echo Tower: endless floors with mutations and challenges. Records are saved to the game website."],
    prestige: ["Prestige ukončí běh: získáš střepy času a ozvěnu hrdiny, úroveň i zlato začínají znovu. Trvalá vylepšení zůstávají.",
      "Prestige ends the run: gain time shards and a hero echo; level and gold restart. Permanent upgrades stay."],
    eclipse: ["Zatmění je druhá prestige vrstva za sluneční jádra. Resetuje i střepy času a souhvězdí, odemyká třídy Zatmění.",
      "Eclipse is the second prestige layer for solar cores. It also resets time shards and the constellation, and unlocks Eclipse classes."],
    daybreak: ["Rozbřesk je třetí prestige vrstva za úsvitné krystaly. Odemyká třídy rozbřesku.",
      "Daybreak is the third prestige layer for dawn crystals. It unlocks Daybreak classes."],
    expeditions: ["Pošli 1–4 ozvěny na časovanou výpravu. Čas běží jen při aktivní hře v popředí, žádný offline progres.",
      "Send 1–4 echoes on a timed venture. Time passes only while the game is active in the foreground; no offline progress."],
    pets: ["Mazlíčci z vajec od bossů a expedic. Aktivní mazlíček bojuje vlastním timerem a dává pasivní bonus.",
      "Pets from eggs dropped by bosses and expeditions. The active pet fights on its own timer and grants a passive bonus."],
    factions: ["Frakce zón: zabíjením roste reputace, hodnosti dávají bonus v zóně a odemykají frakční obchod.",
      "Zone factions: kills raise reputation; ranks grant a zone bonus and unlock the faction shop."],
    events: ["Týdenní událost mění, co se vyplatí: slevy, lov elit, dvojnásobný prach nebo turnaj.",
      "The weekly event changes what pays off: discounts, elite hunts, double dust or a tournament."],
    daily: ["Denní výzva s bodovaným pokusem. Body se započítají hned při startu.",
      "Daily challenge with a scored attempt. Points count from the moment you start."],
    achievements: ["Achievementy a tituly za milníky hry. Titul si můžeš nasadit na hrdinu.",
      "Achievements and titles for game milestones. You can wear a title on your hero."],
    album: ["Album sbírky: sety, legendární zbraně a objevené kombinace zbraně a gemu.",
      "Collection album: sets, legendary weapons and discovered weapon + gem combos."],
    stats: ["Statistiky běhu a celoživotní rekordy hrdiny.",
      "Run statistics and lifetime hero records."],
    settings: ["Jazyk, obtížnost, zvuk, hudba, vibrace, efekty a přístupnost. Postup se ukládá automaticky.",
      "Language, difficulty, sound, music, haptics, effects and accessibility. Progress saves automatically."],
    more: ["Další režimy, progrese, sbírka a systém. Každý prvek má detail po klepnutí a podrobnosti přes ikonku (i).",
      "More modes, progression, collection and system. Every element has a tap detail and full info via the (i) icon."],
    currencies: ["Všechny cennosti a materiály: vlevo seznam s množstvím, po rozkliknutí všechny možnosti, kde cennost získat a kde ji utratit.",
      "All currencies and materials: list with amounts on the left; tap one for every way to earn and spend it."],
    worldmap: ["Grafická mapa světa: cesta 12 zón a lokace (tržiště, aréna věže, kovárna, dílna, expedice, síně frakcí). Zvol další cestu – pokračování do další zóny nebo přesun do jiné lokace. Zamčené cesty ukazují podmínku.",
      "Graphic world map: the path of 12 zones plus locations (marketplace, tower arena, forge, workshop, expeditions, faction halls). Choose your next path – continue to the next zone or travel to another location. Locked paths show their condition."],
  };
  const entry = panel ? map[panel] : undefined;
  return entry ? (cs ? entry[0] : entry[1]) : undefined;
}

function PanelShell({ title, closeLabel, onClose, children, info, wide }: {
  title: string; closeLabel: string; onClose: () => void; children: React.ReactNode;
  info?: string;
  /** široký panel pro sloupcové rozložení v landscape (2.6.0) */
  wide?: boolean;
}) {
  const ui = useUiLayout();
  const uiId = ui.panelId ? `panel-${ui.panelId}` : undefined;
  const shownTitle = uiId ? uiLabel(ui.layout, uiId, ui.lang, title) : title;
  const shownInfo = uiId ? uiDesc(ui.layout, uiId, ui.lang, info) : info;
  return (
    <div className="pointer-events-none absolute inset-0 z-40 flex items-end justify-center bg-[#050910]/85 p-2 pb-safe sm:items-center">
      <div data-ui-id={uiId}
        className={`panel-in pointer-events-auto flex max-h-full w-full flex-col rounded-2xl border-2 border-[#3B536A] bg-[#131E2B]/97 shadow-2xl ${wide ? "max-w-[1120px]" : "max-w-[560px] lg:max-w-[720px]"}`}
        style={{ height: "min(94%, 900px)",
          ...(uiId ? uiStyle(ui.layout, uiId, ui.editMode, ui.selectedId) : {}) }}>
        <div className="flex items-center justify-between border-b border-[#26384A] px-3 py-2">
          <h2 className="text-[20px] font-bold leading-tight text-[#F3F6F8]">{shownTitle}</h2>
          <span className="flex items-center gap-1.5" data-ui-passthrough="">
            {shownInfo && (
              <InfoButton lang={actionUiConfig().lang} title={shownTitle} body={shownInfo} />
            )}
          <ActionButton action="close" lang={actionUiConfig().lang}
            ariaLabel={closeLabel} dataTut="panel-close" onClick={onClose} />
          </span>
        </div>
        <div className="panel-scroll min-h-0 flex-1">
          <div className="flex min-h-full flex-col p-3">{children}</div>
        </div>
      </div>
    </div>
  );
}

export function App({ backend }: { backend: SaveBackend }) {
  const stateRef = useRef<GameState>(defaultState());
  const [, setVersion] = useState(0);
  const [loaded, setLoaded] = useState(false);
  const [panel, setPanel] = useState<Panel>(null);
  const [webTab, setWebTab] = useState<"overview" | "wiki">("overview");
  const panelRef = useRef<Panel>(null);
  panelRef.current = panel;
  const tickRef = useRef(0);
  const [toast, setToast] = useState("");
  const [fps, setFps] = useState(60);
  const [lockedDetail, setLockedDetail] = useState<string | null>(null);
  const [unlockPopup, setUnlockPopup] = useState<string | null>(null);
  const tutBaseRef = useRef({ step: -2, clicks: 0, kills: 0, equipped: "", abilityCasts: 0 });
  const [itemDetail, setItemDetail] = useState<{ item: Item; view: ItemDetailView } | null>(null);
  const [abilityDetail, setAbilityDetail] = useState<CatalogItem | null>(null);
  const [classDetailId, setClassDetailId] = useState<string | null>(null);
  const [enemyDetail, setEnemyDetail] = useState(false);
  const [prestigeClassPick, setPrestigeClassPick] = useState(false);
  const [dailyResult, setDailyResult] = useState<{ score: number; gold: number; dust: number; crystals: number; echoShards: number } | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);
  const [currencyDetail, setCurrencyDetail] = useState<string | null>(null);
  const [editorMode, setEditorMode] = useState(false);
  const [editorTarget, setEditorTarget] = useState<EditorTarget | null>(null);
  // UI/HUD editor vrstva (2.9.0): náhled (draft) vs. uložené rozložení
  // v savu; uložení jen po dvojím potvrzení v UiEditorPanel.
  const [uiEditMode, setUiEditMode] = useState(false);
  const [uiDraft, setUiDraft] = useState<UiLayout | null>(null);
  const [uiSelected, setUiSelected] = useState<string | null>(null);
  const [uiRect, setUiRect] = useState<{ left: number; top: number; width: number; height: number } | null>(null);
  const gameRootRef = useRef<HTMLDivElement>(null);
  const uiDragRef = useRef<{
    id: string; startX: number; startY: number;
    dx: number; dy: number; scale: number; width: number; resize: boolean;
  } | null>(null);
  const [chatOpen, setChatOpen] = useState(false);
  const [zoneDetail, setZoneDetail] = useState(false);
  const [modeUi, setModeUi] = useState<"zone" | "tower" | "challenge">("zone");
  const [pickDifficulty, setPickDifficulty] = useState<Difficulty>("normal");
  const [genStep, setGenStep] = useState(false);
  const [levelUpPopup, setLevelUpPopup] = useState(false);
  const vp = useViewport();

  const enemyRef = useRef<EnemyRt | null>(null);
  const timersRef = useRef({ hero: 0, enemy: 0, pet: 0, ult: 0, echoes: {} as Record<string, number>, abilities: {} as Record<string, number> });
  const echoHpRef = useRef<Record<string, number>>({});
  const floatersRef = useRef<Floater[]>([]);
  const animRef = useRef({
    heroAt: 0, enemyAt: 0, hitAt: 0, heroHitAt: 0, petAt: 0,
    heroCastUntil: 0, enemyCastUntil: 0, petCastUntil: 0,
    echoes: {} as Record<string, number>,
    echoCastUntil: {} as Record<string, number>,
  });
  // 1.0.2: fronta dopadů, otřes/hitstop, death ghost, boss intro,
  // telegraf cue, low-HP cue a letící loot/zlato do HUD.
  const combatEpochRef = useRef(0);
  const enemySeqRef = useRef(1);
  const shakeRef = useRef({ until: 0, amount: 0, key: 0 });
  const hitstopUntilRef = useRef(0);
  const deathGhostRef = useRef<{ kind: string; seed: number; isBoss: boolean; until: number } | null>(null);
  const bossIntroRef = useRef<{ nameCs: string; nameEn: string; until: number; key: number } | null>(null);
  const flyersRef = useRef<{
    id: number; kind: string; seed: number;
    from: { x: number; y: number }; to: { x: number; y: number };
    until: number; dur: number;
  }[]>([]);
  const telegraphCueRef = useRef("");
  const lowHpCueAtRef = useRef(0);
  const groundLootRef = useRef<{ item: Item; until: number } | null>(null);
  // Časovače běží jen aktivním časem v popředí (1.0.3): zbývající
  // sekundy se odečítají v herní smyčce, ne podle reálného času.
  const dailyRef = useRef<{ active: boolean; scored: boolean; remainSec: number; damage: number; kills: number }>(
    { active: false, scored: false, remainSec: 0, damage: 0, kills: 0 });
  const modeRef = useRef<"zone" | "tower" | "challenge">("zone");
  const challengeRef = useRef<{ id: string; remainSec: number }>({ id: "", remainSec: 0 });
  const idRef = useRef(1);
  const dirtyRef = useRef(false);
  const lastSaveRef = useRef(0);
  const lastLocalSaveRef = useRef(0);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const longPressRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const longPressFiredRef = useRef(0);
  /** zbývající aktivní sekundy, po které je tank ozvěna mimo boj */
  const tankDownRef = useRef<Record<string, number>>({});
  // Efekty schopností (1.2.0): DoT/slow/stun/zranitelnost/oslabení
  // na nepříteli a štít/buffy na hrdinovi. Časy jsou v aktivním
  // herním čase (gameTimeRef), takže na pozadí nic neběží (1.0.3).
  const gameTimeRef = useRef(0);
  const statusRef = useRef({
    enemyId: -1,
    dotDps: 0, dotUntil: 0, dotAcc: 0, dotShow: 0,
    dotKind: "", dotStacks: 0, dotBaseDps: 0, dotFrontUntil: 0,
    slowPct: 0, slowUntil: 0, stunUntil: 0,
    vulnPct: 0, vulnUntil: 0, weakenPct: 0, weakenUntil: 0,
    shield: 0, shieldUntil: 0,
    buffDmgPct: 0, buffDmgUntil: 0,
    buffClickPct: 0, buffClickUntil: 0,
    echoBuffPct: 0, echoBuffUntil: 0,
  });
  // Rytmus klepání a počítadlo jistého kritu (strom klikání 1.2.0)
  const rhythmRef = useRef({ stacks: 0, lastTapAt: -99 });
  const tapCountRef = useRef(0);
  /** hra je v popředí a má fokus – jen tehdy běží její čas (1.0.3) */
  const activeRef = useRef(true);
  const fxRef = useRef<FxHandle>(null);
  const expeditionNotifiedRef = useRef<Set<string>>(new Set());
  // Web hry (1.0.0): relace pro ukazatel online hráčů a počet online.
  const sessionIdRef = useRef(
    "s-" + Date.now().toString(36) + "-" + Math.floor(Math.random() * 1e9).toString(36));
  const [onlineCount, setOnlineCount] = useState<number | null>(null);

  // Pozice bojovníků v aréně (procenta) pro FX efekty.
  const HERO_POS = { x: 11, y: 56 };
  const ENEMY_POS = { x: 85, y: 56 };
  const echoPos = (i: number) => ({ x: 28 + i * 10.5, y: 58 });
  const PET_POS = { x: 20, y: 74 };
  const spawnFx = (fxId: string, from: { x: number; y: number }, to: { x: number; y: number },
    opts?: { crit?: boolean; scale?: number; ghost?: boolean; impactDelay?: number;
      tint?: [string, string, string] }) => {
    fxRef.current?.spawn(fxId, from, to, opts);
  };

  /** Naplánuje dopad útoku. Interval/DPS se nemění: timer běží dál,
   * jen poškození, číslo, hit-flash, částice a zvuk patří do dopadu. */
  const scheduleImpact = (delaySec: number, fn: () => void) => {
    const epoch = combatEpochRef.current;
    const run = () => {
      if (epoch !== combatEpochRef.current) return;
      if (!activeRef.current ||
        (typeof document !== "undefined" && document.hidden)) {
        // Dopad počká na návrat do popředí; na pozadí nic neběží.
        setTimeout(run, 250);
        return;
      }
      fn();
      dirtyRef.current = true;
      persist();
      setVersion((v) => v + 1);
    };
    setTimeout(run, Math.max(0, delaySec * 1000));
  };

  const impactFeedback = (st: GameState, shake: number, hitstop: number, crit = false) => {
    const calm = st.settings.reducedMotion || st.settings.fxReduced;
    if (!calm && st.settings.screenShake && shake > 0.08) {
      shakeRef.current = {
        until: Date.now() + 240,
        amount: Math.min(9, shake * 9 * st.settings.fxIntensity * (crit ? 1.35 : 1)),
        key: shakeRef.current.key + 1,
      };
    }
    if (!calm && st.settings.hitstop && (hitstop > 0 || crit)) {
      hitstopUntilRef.current = Date.now() +
        Math.round(Math.max(hitstop, crit ? 0.045 : 0) * 1000);
    }
  };

  /** Spustí FX + cast/travel zvuk a vrátí časovou osu dopadu. */
  const beginAttackFx = (
    st: GameState, fxId: string,
    from: { x: number; y: number }, to: { x: number; y: number },
    opts: { crit?: boolean; scale?: number; ghost?: boolean; signature?: string;
      tint?: [string, string, string] } = {},
  ) => {
    const timeline = fxTimeline(catalogsOf(st), fxId);
    spawnFx(fxId, from, to, { crit: opts.crit, scale: opts.scale, ghost: opts.ghost, tint: opts.tint });
    sfx(st, "sfx-cast", opts.crit ? 1.18 : 1, {
      pan: panOf(from.x), signature: opts.signature, gainMult: 0.8,
    });
    if (timeline.motion === "projectile" || timeline.motion === "wave" ||
      timeline.motion === "beam" || timeline.motion === "rain" ||
      timeline.motion === "smash") {
      const windup = Math.max(0, timeline.impactDelay * 0.35);
      sfx(st, "sfx-travel", opts.crit ? 1.12 : 1, {
        pan: panOf((from.x + to.x) / 2), delaySec: windup,
        signature: opts.signature, gainMult: 0.75,
      });
    }
    return timeline;
  };

  const addFlyer = (
    kind: string, seed: number,
    from: { x: number; y: number }, to: { x: number; y: number }, dur = 0.85,
  ) => {
    flyersRef.current = [
      ...flyersRef.current.slice(-7),
      { id: idRef.current++, kind, seed, from, to, until: Date.now() + dur * 1000, dur },
    ];
  };

  const s = stateRef.current;
  const lang: Lang = s.lang;
  const cats = catalogsOf(s);
  // Editorové úpravy akčních tlačítek, požadavků a popisků platí hned (1.4.0).
  configureActionUi(cats, lang);
  const d = derived(s);
  // Vlastní grafické assety z editoru platí hned všude (2.6.0).
  useEffect(() => { setAssetOverrides(s.assetOverrides ?? {}); }, [s.assetOverrides]);
  const chat = useChat(backend, loaded ? s : null, chatOpen);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(""), 2600);
  }, []);

  // Interaktivní tutoriál: krok žije v savu, takže přežije přerušení.
  const tutStep = s.tutorialStep;
  const setTutStep = useCallback((step: number) => {
    stateRef.current.tutorialStep = step;
    dirtyRef.current = true;
    setVersion((v) => v + 1);
  }, []);
  const finishTutorial = useCallback(() => {
    const st = stateRef.current;
    st.tutorialDone = true;
    st.tutorialStep = -1;
    // Prvky odemčené během tutoriálu už hráč poznal – žádný opožděný popup.
    st.unlocksSeen = Array.from(new Set([...st.unlocksSeen, ...unlockedIds(st, catalogsOf(st))]));
    dirtyRef.current = true;
    setVersion((v) => v + 1);
  }, []);
  const advanceTutorial = useCallback(() => {
    const cur = stateRef.current.tutorialStep;
    if (cur < 0) return;
    if (cur >= TUTORIAL_STEPS.length - 1) finishTutorial();
    else setTutStep(cur + 1);
  }, [finishTutorial, setTutStep]);
  const startTutorial = useCallback(() => {
    const st = stateRef.current;
    st.tutorialDone = false;
    tutBaseRef.current = { step: -2, clicks: 0, kills: 0, equipped: "", abilityCasts: 0 };
    setPanel(null);
    setTutStep(0);
  }, [setTutStep]);

  /** Otevře panel, nebo ukáže detail zámku, když prvek ještě není odemčený. */
  const openPanelGuard = useCallback((p: Panel) => {
    const st = stateRef.current;
    const unlockId = p ? PANEL_UNLOCK[p] : undefined;
    if (unlockId && !isUnlocked(st, unlockId, catalogsOf(st))) {
      sfx(st, "sfx-ui-locked");
      setLockedDetail(unlockId);
      return;
    }
    setPanel(p);
  }, []);

  const persist = useCallback((forceServer = false) => {
    const st = stateRef.current;
    const now = Date.now();
    const serverDue = !backend.standalone &&
      (forceServer || (dirtyRef.current && now - lastSaveRef.current > 8000));
    // Lokální zálohu piš nejvýš každé 2 s: serializace celého stavu
    // (včetně editorových katalogů) jinak blokuje hlavní vlákno 10×/s.
    // V samostatné verzi (itch.io) je localStorage jediné úložiště.
    if (!forceServer && !serverDue && now - lastLocalSaveRef.current < 2000) return;
    st.lastSeen = now;
    lastLocalSaveRef.current = now;
    const json = JSON.stringify(st);
    try { localStorage.setItem(LS_KEY, json); } catch { /* plný storage */ }
    if (serverDue) {
      lastSaveRef.current = now;
      dirtyRef.current = false;
      backend.save(json).catch(() => { /* lokální záloha drží postup */ });
    }
  }, [backend]);

  const update = useCallback((fn: (st: GameState) => void) => {
    fn(stateRef.current);
    // třídu určuje zbraň + gem: po každé změně equipu přepočítej
    syncHeroClass(stateRef.current);
    dirtyRef.current = true;
    // volby v generátoru postavy (vzhled, jazyk) ulož hned (1.0.1)
    if (!stateRef.current.started) persist(true);
    setVersion((v) => v + 1);
  }, [persist]);

  // ===== UI/HUD editor vrstva (2.9.0) =====
  const uiLayout: UiLayout = uiDraft ?? s.uiLayout ?? {};
  const patchUiDraft = useCallback((id: string, patch: Partial<UiLayoutEntry>) => {
    setUiDraft((prev) => {
      const base = prev ?? stateRef.current.uiLayout ?? {};
      const entry = { ...uiEntry(base, id), ...patch };
      entry.dx = Math.round(Math.max(-400, Math.min(400, entry.dx)));
      entry.dy = Math.round(Math.max(-400, Math.min(400, entry.dy)));
      entry.scale = Math.round(Math.max(0.5, Math.min(1.6, entry.scale)) * 100) / 100;
      return sanitizeUiLayout({ ...base, [id]: entry });
    });
  }, []);
  const startUiEdit = useCallback(() => {
    setEditorMode(true);
    setEditorTarget(null);
    setUiDraft(sanitizeUiLayout(stateRef.current.uiLayout ?? {}));
    setUiSelected((prev) => prev ?? "hud-abilities");
    setUiEditMode(true);
  }, []);
  const discardUiEdit = useCallback(() => {
    setUiDraft(null);
    setUiEditMode(false);
    setUiSelected(null);
    setUiRect(null);
  }, []);
  const commitUiEdit = useCallback(() => {
    const layout = sanitizeUiLayout(uiDraft ?? {});
    update((st) => { st.uiLayout = layout; });
    persist(true);
    setUiDraft(null);
    showToast(stateRef.current.lang === "cs"
      ? "Rozložení UI vrstvy uloženo."
      : "UI layer layout saved.");
  }, [uiDraft, persist, showToast]);
  // Tažení prvku a změna velikosti úchytem běží na window, aby prst
  // mohl vyjet mimo prvek; mění jen náhled, nikdy rovnou save.
  useEffect(() => {
    if (!uiEditMode) return;
    const onMove = (e: PointerEvent) => {
      const drag = uiDragRef.current;
      if (!drag) return;
      const ddx = e.clientX - drag.startX;
      const ddy = e.clientY - drag.startY;
      if (drag.resize) {
        const scale = drag.scale + ((ddx + ddy) / 2) / Math.max(60, drag.width);
        patchUiDraft(drag.id, { scale });
      } else {
        patchUiDraft(drag.id, { dx: drag.dx + ddx, dy: drag.dy + ddy });
      }
    };
    const onUp = () => { uiDragRef.current = null; };
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onUp);
    return () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
    };
  }, [uiEditMode, patchUiDraft]);
  // Klávesy: šipky posouvají vybraný prvek (Shift = 10 px), +/− velikost.
  useEffect(() => {
    if (!uiEditMode || !uiSelected) return;
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === "INPUT" || target.tagName === "TEXTAREA" ||
        target.tagName === "SELECT")) return;
      const entry = uiEntry(uiDraft ?? stateRef.current.uiLayout ?? {}, uiSelected);
      const step = e.shiftKey ? 10 : 1;
      if (e.key === "ArrowLeft") patchUiDraft(uiSelected, { dx: entry.dx - step });
      else if (e.key === "ArrowRight") patchUiDraft(uiSelected, { dx: entry.dx + step });
      else if (e.key === "ArrowUp") patchUiDraft(uiSelected, { dy: entry.dy - step });
      else if (e.key === "ArrowDown") patchUiDraft(uiSelected, { dy: entry.dy + step });
      else if (e.key === "+" || e.key === "=") patchUiDraft(uiSelected, { scale: entry.scale + 0.05 });
      else if (e.key === "-") patchUiDraft(uiSelected, { scale: entry.scale - 0.05 });
      else return;
      e.preventDefault();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [uiEditMode, uiSelected, uiDraft, patchUiDraft]);
  // Poloha úchytu velikosti podle skutečného obdélníku vybraného prvku.
  useEffect(() => {
    if (!uiEditMode || !uiSelected) { setUiRect(null); return; }
    const measure = () => {
      const root = gameRootRef.current;
      const el = root?.querySelector<HTMLElement>(`[data-ui-id="${uiSelected}"]`);
      if (!root || !el) { setUiRect(null); return; }
      const r = el.getBoundingClientRect();
      const rr = root.getBoundingClientRect();
      setUiRect({
        left: r.left - rr.left, top: r.top - rr.top,
        width: r.width, height: r.height,
      });
    };
    const raf = requestAnimationFrame(measure);
    window.addEventListener("resize", measure);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", measure);
    };
  }, [uiEditMode, uiSelected, uiDraft, panel, vp.w, vp.h]);


  // ---------- načtení uložené hry (pokračování po přerušení) ----------
  // V Muse prostoru se porovná serverový a lokální save, vyhraje novější.
  // V samostatné verzi (itch.io) backend.load() vrací null a hraje se
  // čistě z localStorage – žádný server se nevolá.
  useEffect(() => {
    let cancelled = false;
    backend.load().catch(() => null).then((serverJson) => {
      if (cancelled) return;
      let best: GameState | null = null;
      const candidates: (string | null)[] = [
        serverJson,
        (() => { try { return localStorage.getItem(LS_KEY); } catch { return null; } })(),
      ];
      for (const raw of candidates) {
        if (!raw) continue;
        try {
          const parsed = normalizeState(JSON.parse(raw) as Partial<GameState>);
          if (!best || parsed.lastSeen > best.lastSeen) best = parsed;
        } catch { /* poškozený save ignoruj */ }
      }
      if (best) {
        // 1.0.3: žádný offline progres – uložený postup se načte přesně
        // jak byl, bez dopočtu bojů či odměn za dobu mimo hru.
        stateRef.current = best;
      }
      spawnEnemy(stateRef.current);
      setLoaded(true);
      setVersion((v) => v + 1);
    });
    return () => { cancelled = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [backend]);

  function spawnEnemy(st: GameState) {
    const c = catalogsOf(st);
    if (modeRef.current === "tower") {
      const ts = towerStats(st, st.tower.floor);
      const def = c.towerBosses?.[ts.bossIdx];
      enemyRef.current = {
        id: enemySeqRef.current++, spawnedAt: Date.now(), cycle: 0,
        hp: ts.hp, maxHp: ts.hp, kind: def?.kind ?? "boss:0", seed: def?.seed ?? 1,
        nameCs: def?.nameCs ?? "Strážce věže", nameEn: def?.nameEn ?? "Tower Warden",
        isBoss: true, isElite: false, dmg: ts.dmg, interval: ts.interval, mutId: ts.mutation.id,
        fxId: "fx-tower-boss-" + ts.bossIdx,
        editorId: def ? "towerBosses:" + def.id : undefined,
      };
      timersRef.current.enemy = 0;
      announceBoss(st);
      return;
    }
    if (modeRef.current === "challenge") {
      const ch = ECHO_CHALLENGES.find((x) => x.id === challengeRef.current.id) ?? ECHO_CHALLENGES[0]!;
      const cat = c.echoChallenges?.find((x) => x.id === ch.id);
      const cs = challengeStats(st, cat?.value ?? ch.power);
      enemyRef.current = {
        id: enemySeqRef.current++, spawnedAt: Date.now(), cycle: 0,
        hp: cs.hp, maxHp: cs.hp, kind: "boss:1", seed: cat?.seed ?? hashSeed(ch.id),
        nameCs: cat?.nameCs ?? ch.cs, nameEn: cat?.nameEn ?? ch.en,
        isBoss: true, isElite: false, dmg: cs.dmg, interval: cs.interval,
        fxId: "fx-challenge",
        editorId: "echoChallenges:" + ch.id,
      };
      timersRef.current.enemy = 0;
      announceBoss(st);
      return;
    }
    // Spawn podle pravidel 1.3.0 (rules-defs.ts + editor kategorie
    // Pravidla spawnování): vážené složení zóny, elita/boss podle
    // cyklu, speciální nepřítel podle šance a povolených typů zóny.
    const plan = spawnPlanFor(st);
    const isBoss = plan.isBoss;
    const isElite = plan.isElite;
    const special = plan.special;
    let def: CatalogItem | undefined;
    if (isBoss) def = c.bosses?.find((b) => b.id === "z" + st.zone + "-boss") ?? c.bosses?.[st.zone - 1];
    else {
      def = (c.enemies ?? []).find((e) => e.id === `z${st.zone}-e${plan.archetypeIdx}`)
        ?? (c.enemies ?? []).filter((e) => e.id.startsWith("z" + st.zone + "-"))[0];
    }
    const stats = enemyStats(st, isBoss, isElite, def, special);
    const daily = dailyRef.current.active;
    const scale = daily ? Math.pow(1.5, dailyRef.current.kills) : 1;
    const specialDef = special && !daily ? SPECIAL_ENEMIES[special] : null;
    enemyRef.current = {
      id: enemySeqRef.current++, spawnedAt: Date.now(), cycle: 0,
      hp: stats.hp * scale, maxHp: stats.hp * scale,
      kind: def?.kind ?? "enemy:slime", seed: def?.seed ?? 1,
      nameCs: daily ? "Strážce dne"
        : specialDef ? `${specialDef.prefixCs} ${(def?.nameCs ?? "nepřítel").toLowerCase()}`
        : (def?.nameCs ?? "Nepřítel"),
      nameEn: daily ? "Guardian of the Day"
        : specialDef ? `${specialDef.prefixEn} ${def?.nameEn ?? "enemy"}`
        : (def?.nameEn ?? "Enemy"),
      isBoss: daily ? false : isBoss, isElite: daily ? false : isElite,
      special: daily ? null : special,
      dmg: stats.dmg * scale, interval: stats.interval,
      fxId: daily ? "fx-daily" : isBoss ? "fx-boss-z" + st.zone
        : "fx-enemy-" + (def?.kind.split(":")[1] ?? "slime"),
      editorId: def ? (isBoss ? "bosses:" : "enemies:") + def.id : undefined,
    };
    timersRef.current.enemy = 0;
    announceBoss(st);
  }

  function announceBoss(st: GameState) {
    const enemy = enemyRef.current;
    if (!enemy?.isBoss || !st.started) return;
    bossIntroRef.current = {
      nameCs: enemy.nameCs, nameEn: enemy.nameEn,
      until: Date.now() + 1700, key: enemy.id,
    };
    spawnFx("fx-boss-intro", ENEMY_POS, ENEMY_POS, { scale: 1.15 });
    spawnFx("fx-spawn", ENEMY_POS, ENEMY_POS, { scale: 1.1 });
    sfx(st, "sfx-boss-intro", 1, { pan: panOf(ENEMY_POS.x), duck: true });
    if (st.settings.haptics) navigator.userActivation?.hasBeenActive && navigator.vibrate?.(35);
  }

  const addFloater = (x: number, y: number, text: string, color = "#fff", size = 15) => {
    if (!stateRef.current.settings.numbers && color !== "#43DCC2") return;
    const yy = x > 50 ? Math.max(y, 58) : Math.max(y, 48);
    floatersRef.current = [
      ...floatersRef.current.slice(-14),
      { id: idRef.current++, x, y: yy, text, color, size, until: Date.now() + 900 },
    ];
  };

  const gainXp = (st: GameState, amount: number) => {
    st.xp += amount;
    let need = xpForLevel(st.level);
    let levels = 0;
    while (st.xp >= need && st.level < 200) {
      st.xp -= need;
      st.level++;
      levels++;
      need = xpForLevel(st.level);
      const ddL = derived(st);
      if (st.heroHp >= 0) st.heroHp = Math.min(ddL.maxHp, st.heroHp + ddL.maxHp * 0.15);
      sfx(st, "sfx-level-up");
      spawnFx("fx-level", HERO_POS, HERO_POS);
    }
    if (levels > 0) {
      // Každý level-up = 1 bod trvalého vylepšení (1.1.0). Popup jde
      // odložit a body utratit později v panelu Hrdiny; s otevřeným
      // panelem/tutoriálem se popup nevnucuje, bod čeká na badge.
      grantLevelUpPoints(st, levels);
      showToast(t(st.lang, "levelUp") + " " + st.level + " · +" + levels + " " +
        t(st.lang, "permanentPoints"));
      if (!panelRef.current && st.tutorialStep < 0) setLevelUpPopup(true);
    }
  };

  const killEnemy = (st: GameState) => {
    const enemy = enemyRef.current;
    if (!enemy) return;
    const dd = derived(st);
    const c = catalogsOf(st);
    deathGhostRef.current = {
      kind: enemy.kind, seed: enemy.seed, isBoss: enemy.isBoss,
      until: Date.now() + 560,
    };
    spawnFx("fx-death", ENEMY_POS, ENEMY_POS, { scale: enemy.isBoss ? 1.4 : 1 });
    const newCombo = recordWeaponKill(st, enemy.isBoss, enemy.isElite);
    if (newCombo) {
      spawnFx("fx-gem-socket", HERO_POS, HERO_POS);
      sfx(st, "sfx-gem-socket");
      showToast(st.lang === "cs"
        ? "Nová kombinace zbraň + gem objevena ✓"
        : "New weapon + gem combo discovered ✓");
    }
    sfx(st, enemy.isBoss ? "sfx-boss-death" : "sfx-enemy-death", enemy.isElite ? 0.85 : 1,
      { pan: panOf(ENEMY_POS.x), duck: enemy.isBoss, signature: enemy.fxId });
    if (st.settings.haptics) navigator.userActivation?.hasBeenActive && navigator.vibrate?.(25);

    if (dailyRef.current.active) {
      dailyRef.current.kills++;
      addEventPoints(st, 1);
      spawnEnemy(st);
      return;
    }

    if (modeRef.current === "tower") {
      const floor = st.tower.floor;
      const ts = towerStats(st, floor);
      const tr = towerRewards(st, floor, ts.rewardMult);
      const shardsGain = tr.echoShards;
      st.echoShards += shardsGain;
      st.dust += tr.dust;
      st.crystals += tr.crystals;
      st.gold += tr.gold;
      st.stats.goldTotal += tr.gold;
      gainXp(st, tr.xp);
      st.stats.towerKills = (st.stats.towerKills ?? 0) + 1;
      addEventPoints(st, 3);
      st.stats.bossKills++;
      st.tower.cleared++;
      st.tower.best = Math.max(st.tower.best, floor);
      st.tower.floor = floor + 1;
      if (Math.random() < tr.echoItemChance) {
        const item = genEchoItem(st);
        const bagRes = addItemToBag(st, item);
        st.stats.lootFound++;
        groundLootRef.current = { item, until: Date.now() + 1700 };
        spawnFx("fx-loot-beam", { x: 62, y: 72 }, { x: 62, y: 72 });
        addFlyer(itemSpriteKind(item), item.seed, { x: 62, y: 72 }, { x: 58, y: 98 }, 1.05);
        sfx(st, "sfx-loot-fly", 1.1, { pan: 0.2, delaySec: 0.35 });
        const nm = itemDisplayName(item, st.lang);
        recordLoot(st, item);
        showToast(bagRes.added
          ? t(st.lang, "lootFound") + " " + nm
          : (st.lang === "cs"
            ? `Batoh je plný (${bagCapacity(st)} slotů) – ${nm} rozebrán na +${bagRes.salvagedDust} prachu.`
            : `Bag is full (${bagCapacity(st)} slots) – ${nm} salvaged for +${bagRes.salvagedDust} dust.`));
      } else {
        showToast(t(st.lang, "towerCleared") + " " + floor + " · +" + shardsGain + " " + (st.lang === "cs" ? "střepů ozvěn" : "echo shards"));
        sfx(st, "sfx-challenge-win");
      }
      for (const [need, titleId] of [[5, "title-tower-5"], [10, "title-tower-10"], [25, "title-tower-25"], [50, "title-tower-50"]] as const) {
        if (st.tower.best >= need && grantTitle(st, titleId)) {
          const td = TITLES.find((x) => x.id === titleId);
          showToast(t(st.lang, "titleGained") + " " + (st.lang === "cs" ? td?.cs : td?.en));
        }
      }
      checkAchievements(st);
      spawnEnemy(st);
      persist(true);
      return;
    }

    if (modeRef.current === "challenge") {
      const ch = ECHO_CHALLENGES.find((x) => x.id === challengeRef.current.id) ?? ECHO_CHALLENGES[0]!;
      const first = !st.challengesDone.includes(ch.id);
      const reward = challengeReward(st, ch.reward, first);
      st.echoShards += reward;
      if (first) st.challengesDone.push(ch.id);
      st.stats.challengeWins = (st.stats.challengeWins ?? 0) + 1;
      addEventPoints(st, 5);
      const gotTitle = grantTitle(st, ch.title);
      const td = TITLES.find((x) => x.id === ch.title);
      sfx(st, "sfx-challenge-win");
      showToast(t(st.lang, "challengeWon") + " +" + reward + " " + (st.lang === "cs" ? "střepů ozvěn" : "echo shards") +
        (gotTitle ? " · " + t(st.lang, "titleGained") + " " + (st.lang === "cs" ? td?.cs : td?.en) : ""));
      modeRef.current = "zone";
      setModeUi("zone");
      checkAchievements(st);
      spawnEnemy(st);
      persist(true);
      return;
    }

    st.stats.kills++;
    // Dílna/crafting (1.6.0): esence z elit a bossů, úlomky pásma zóny.
    const workshopGain = grantWorkshopKillRewards(st, enemy.isBoss, enemy.isElite);
    if (workshopGain.essence > 0) {
      addFloater(66, 20, "+" + workshopGain.essence + " ✦", "#A98AF4", 14);
    }
    if (workshopGain.materials > 0 && (enemy.isBoss || enemy.isElite)) {
      addFloater(66, 26, "+" + workshopGain.materials + " ◆", "#d98a4d", 13);
    }
    addEventPoints(st, enemy.isBoss ? 5 : enemy.isElite ? 3 : 1);
    const repGain = enemy.isBoss ? 15 : enemy.isElite ? 5 * eventMults(st).eliteBonus : 1;
    const newRank = addFactionRep(st, st.zone, repGain);
    if (newRank > 0) {
      const faction = FACTION_BY_ZONE.get(st.zone);
      showToast(t(st.lang, "rankUp") + " " +
        (st.lang === "cs" ? faction?.cs : faction?.en) + ": " + factionRankName(newRank, st.lang));
      spawnFx("fx-faction", HERO_POS, HERO_POS);
      if (newRank >= 4 && grantTitle(st, "title-faction-legend")) {
        showToast(t(st.lang, "titleGained") + " " +
          (st.lang === "cs" ? "Legenda frakce" : "Faction Legend"));
      }
    }
    // vejce mazlíčka zóny z bosse a elity
    if ((enemy.isBoss || enemy.isElite) &&
      Math.random() < eggDropChance(st, st.zone, enemy.isBoss)) {
      const pet = PET_DEFS.find((x) => x.zone === st.zone);
      if (pet) {
        st.eggs.push(pet.id);
        showToast(t(st.lang, "eggFound") + " " + (st.lang === "cs" ? pet.cs : pet.en));
        sfx(st, "sfx-egg");
        spawnFx("fx-egg-hatch", ENEMY_POS, { x: 62, y: 72 });
      }
    }
    const kr = killRewards(st, enemy.isBoss, enemy.isElite, enemy.special);
    if (kr.echoShards > 0) {
      st.echoShards += kr.echoShards;
      addFloater(74, 24, "+" + kr.echoShards, "#9B79D8", 14);
    }
    const gold = kr.gold * (0.76 + Math.random() * 0.48) / 1.05;
    st.gold += gold;
    st.stats.goldTotal += gold;
    addFloater(74, 30, "+" + fmt(gold), "#F2B84B", 14);
    addFlyer("currency:gold", hashSeed("gold"), ENEMY_POS, { x: 7, y: 4 }, 0.8);
    gainXp(st, kr.xp);
    // léčení po zabití: trash drží tempo, elita/boss jsou brány na životy
    const healFrac = enemy.isBoss ? 1 : enemy.isElite ? 0.10
      : (c.balance?.find((b) => b.id === "healOnKill")?.value ?? 0.03);
    if (st.heroHp >= 0 && healFrac > 0) {
      const healed = Math.min(dd.maxHp, st.heroHp + dd.maxHp * healFrac) - st.heroHp;
      st.heroHp += healed;
      if (enemy.isElite && healed > 0) addFloater(20, 34, "+" + fmt(healed), "#62D6A4", 14);
    }

    // Loot chance: per-enemy override wins; undefined keeps the existing zone/global balance.
    const enemyCatalogId = enemy.editorId?.startsWith("enemies:") ? enemy.editorId.slice("enemies:".length) : "";
    const enemyCatalogDef = enemyCatalogId ? c.enemies?.find((entry) => entry.id === enemyCatalogId) : undefined;
    const lootChance = typeof enemyCatalogDef?.dropChance === "number"
      ? Math.max(0, Math.min(1, enemyCatalogDef.dropChance)) : kr.lootChance;
    if (Math.random() < lootChance) {
      const factionRankHere = (() => {
        const f = FACTION_BY_ZONE.get(st.zone);
        return f ? factionRank(factionRepOf(st, f.id)) : 0;
      })();
      const item = genItem(st, enemy.isBoss &&
        Math.random() < (factionRankHere >= 3 ? 0.5 : 0.25) ? "legendary" : undefined);
      const bagRes = addItemToBag(st, item);
      st.stats.lootFound++;
      groundLootRef.current = { item, until: Date.now() + 1700 };
      recordLoot(st, item);
      showToast(bagRes.added
        ? t(st.lang, "lootFound") + " " + itemDisplayName(item, st.lang)
        : (st.lang === "cs"
          ? `Batoh je plný (${bagCapacity(st)} slotů) – ${itemDisplayName(item, st.lang)} rozebrán na +${bagRes.salvagedDust} prachu.`
          : `Bag is full (${bagCapacity(st)} slots) – ${itemDisplayName(item, st.lang)} salvaged for +${bagRes.salvagedDust} dust.`));
      spawnFx("fx-loot", ENEMY_POS, { x: 62, y: 72 });
      spawnFx("fx-loot-beam", { x: 62, y: 72 }, { x: 62, y: 72 },
        { scale: item.rarity === "legendary" || item.rarity === "echo" ? 1.35 : 1 });
      addFlyer(itemSpriteKind(item), item.seed, { x: 62, y: 72 }, { x: 58, y: 98 }, 1.05);
      sfx(st, item.rarity === "legendary" || item.rarity === "echo" ? "sfx-loot-legendary" : "sfx-loot",
        item.rarity === "epic" ? 1.19 : item.rarity === "rare" ? 1.06 : 1,
        { pan: panOf(62), duck: item.rarity === "legendary" || item.rarity === "echo" });
      sfx(st, "sfx-loot-fly", 1, { pan: 0.1, delaySec: 0.4 });
    }

    if (enemy.isBoss) {
      st.stats.bossKills++;
      st.runBossKills = (st.runBossKills ?? 0) + 1;
      // běh pro prestige: dosažená zóna po poražení bosse (1.0.1)
      st.runHighestZone = Math.max(st.runHighestZone ?? 1, Math.min(12, st.zone + 1));
      const br = bossRewards(st);
      st.crystals += br.crystals;
      st.echoShards += br.echoShards;
      st.killsInZone = 0;
      if (st.zone >= st.highestZone && st.zone < 12) {
        st.highestZone = st.zone + 1;
        st.zone = st.zone + 1;
        showToast(t(st.lang, "bossDefeated"));
      }
    } else {
      st.killsInZone = Math.min(10, st.killsInZone + 1);
    }

    const fresh = checkAchievements(st);
    if (fresh.length) {
      const ach = c.achievements?.find((a) => a.id === fresh[0]);
      showToast(t(st.lang, "achievementUnlocked") + " " + (st.lang === "cs" ? ach?.nameCs : ach?.nameEn));
      sfx(st, "sfx-achievement");
    }
    spawnEnemy(st);
  };

  // --- efekty schopností (1.2.0) ---
  const statusNow = () => gameTimeRef.current;
  const enemyStatusOn = (until: number) =>
    statusRef.current.enemyId === enemyRef.current?.id && until > statusNow();
  const vulnMult = () => enemyStatusOn(statusRef.current.vulnUntil)
    ? 1 + statusRef.current.vulnPct : 1;
  const weakenMult = () => enemyStatusOn(statusRef.current.weakenUntil)
    ? 1 - Math.min(0.8, statusRef.current.weakenPct) : 1;
  const heroBuffMult = () => statusRef.current.buffDmgUntil > statusNow()
    ? 1 + statusRef.current.buffDmgPct : 1;
  const clickBuffMult = () => statusRef.current.buffClickUntil > statusNow()
    ? 1 + statusRef.current.buffClickPct : 1;
  const echoBuffMult = () => statusRef.current.echoBuffUntil > statusNow()
    ? 1 + statusRef.current.echoBuffPct : 1;
  const clearStatuses = () => {
    const stt = statusRef.current;
    stt.enemyId = -1; stt.dotDps = 0; stt.dotUntil = 0; stt.dotAcc = 0;
    stt.dotKind = ""; stt.dotStacks = 0; stt.dotBaseDps = 0; stt.dotFrontUntil = 0;
    stt.slowPct = 0; stt.slowUntil = 0; stt.stunUntil = 0;
    stt.vulnPct = 0; stt.vulnUntil = 0; stt.weakenPct = 0; stt.weakenUntil = 0;
    stt.shield = 0; stt.shieldUntil = 0;
    stt.buffDmgPct = 0; stt.buffDmgUntil = 0;
    stt.buffClickPct = 0; stt.buffClickUntil = 0;
    stt.echoBuffPct = 0; stt.echoBuffUntil = 0;
  };

  /** Povýšení comba: jiskry stromu klikání, přenos postupu a refund
   * ultimátky podle uzlů; toast/fx/zvuk jako dosud. */
  const handleComboGain = (st: GameState, gained: number, crit: boolean) => {
    if (gained <= 0) return;
    const dd = derived(st);
    const sparks = grantComboSparks(st, st.comboLevel, sparkParams(st).perComboLevel);
    if (dd.clickTree.ultRefundCombo > 0) {
      timersRef.current.ult = Math.max(0,
        timersRef.current.ult - dd.clickTree.ultRefundCombo * gained);
    }
    const info = comboInfo(st);
    showToast(t(st.lang, "comboLevelUp") + " " + t(st.lang, "comboLevel") +
      " " + info.level + " · " + t(st.lang, "clickMultiplier") +
      " ×" + (Math.round(dd.comboMultiplier * 10) / 10) +
      (sparks > 0 ? ` · +${sparks} ${st.lang === "cs" ? "jisker" : "sparks"}` : ""));
    addFloater(74, 30, "Combo Lv " + info.level + " ×" +
      (Math.round(dd.comboMultiplier * 10) / 10), "#43DCC2", 20);
    spawnFx("fx-combo", ENEMY_POS, ENEMY_POS, { crit, scale: 1.1 });
    sfx(st, "sfx-combo-up", 1 + st.comboLevel * 0.04, {
      pan: panOf(ENEMY_POS.x), echo: 0.62, duck: crit,
    });
    // Druhý dech (strom klikání): část postupu do dalšího baru hned.
    if (dd.clickTree.comboCarry > 0 && !info.max) {
      const carry = comboInfo(st).required * Math.min(0.9, dd.clickTree.comboCarry);
      const more = addComboTap(st, carry);
      if (more > 0) handleComboGain(st, more, crit);
    }
  };

  const damageEnemy = (st: GameState, amount: number, opts: { crit?: boolean; combo?: boolean; hero?: boolean; x?: number; y?: number } = {}): boolean => {
    const enemy = enemyRef.current;
    if (!enemy || enemy.hp <= 0) return false;
    amount *= vulnMult();
    // Vysátí života (1.5.0): podíl poškození hrdiny se vrací jako
    // léčení; ozvěny a mazlíček neléčí.
    if (opts.hero) {
      const dd = derived(st);
      if (dd.lifesteal > 0 && st.heroHp >= 0 && st.heroHp < dd.maxHp) {
        const heal = Math.min(dd.maxHp - st.heroHp, amount * dd.lifesteal);
        if (heal > 0) {
          st.heroHp += heal;
          if (heal > dd.maxHp * 0.01) {
            addFloater(16, 34, "+" + fmt(heal), "#ff9db0", 12);
          }
        }
      }
    }
    if (modeRef.current === "tower") amount *= 1 + derived(st).towerBane;
    enemy.hp -= amount;
    if (dailyRef.current.active) dailyRef.current.damage += amount;
    animRef.current.hitAt = Date.now();
    addFloater(
      opts.x ?? 74 + Math.random() * 8, opts.y ?? 60 + Math.random() * 8,
      fmt(amount) + (opts.crit ? "!" : ""),
      opts.combo ? "#43DCC2" : opts.crit ? "#F2B84B" : "#ffffff",
      opts.crit || opts.combo ? 22 : 17,
    );
    // Krit má jednu dominantní vrstvu (efekt útoku/schopnosti);
    // běžný zásah doplní malý fx-hit přesně v dopadu.
    if (!opts.crit) spawnFx("fx-hit", ENEMY_POS, ENEMY_POS,
      { scale: opts.combo ? 1 : 0.72 });
    if (enemy.hp <= 0) { killEnemy(st); return true; }
    return false;
  };

  const heroTakeDamage = (st: GameState, amount: number) => {
    const dd = derived(st);
    // Obrana a Odolnost (1.5.0): Obrana proti všem zásahům,
    // Odolnost navíc proti elitám, bossům a speciálním nepřátelům.
    amount *= 1 - dd.defenseReduction;
    const attacker = enemyRef.current;
    if (attacker && (attacker.isElite || attacker.isBoss || attacker.special)) {
      amount *= 1 - dd.resistanceReduction;
    }
    if (modeRef.current === "tower") amount *= 1 - dd.towerWard;
    // Štít ze schopnosti pohltí poškození před životy (1.2.0).
    const status = statusRef.current;
    if (status.shield > 0 && status.shieldUntil > statusNow()) {
      const absorbed = Math.min(status.shield, amount);
      status.shield -= absorbed;
      amount -= absorbed;
      if (absorbed > 0) {
        addFloater(20, 36, "🛡 " + fmt(absorbed), "#75B9F2", 13);
        spawnFx("fx-heal", HERO_POS, HERO_POS, { scale: 0.7 });
      }
      if (amount <= 0) return;
    }
    if (st.heroHp < 0) st.heroHp = dd.maxHp;
    st.heroHp -= amount;
    animRef.current.heroHitAt = Date.now();
    addFloater(20, 40, "-" + fmt(amount), "#F06B78", 14);
    if (st.heroHp > 0) sfx(st, "sfx-hero-hurt", 1, { pan: panOf(HERO_POS.x) });
    if (st.heroHp <= 0) {
      st.stats.deaths++;
      clearStatuses();
      rhythmRef.current.stacks = 0;
      st.heroHp = dd.maxHp;
      // Combo level smrt přežije (1.1.0) – resetuje se jen při
      // prestige / Zatmění / Rozbřesku.
      const hc = difficultyMults(st);
      const goldLost = Math.floor(st.gold * hc.deathGoldLoss);
      if (goldLost > 0) st.gold -= goldLost;
      if (modeRef.current === "tower") {
        st.tower.floor = Math.max(1, st.tower.floor - ((st.tower.floor - 1) % 5));
        modeRef.current = "zone";
        setModeUi("zone");
        showToast(t(st.lang, "towerFell") + (goldLost > 0 ? ` −${fmt(goldLost)} ${st.lang === "cs" ? "zlata" : "gold"}` : ""));
        sfx(st, "sfx-hero-death");
        spawnEnemy(st);
        persist(true);
        return;
      }
      if (st.difficulty === "hardcore") {
        // hardcore smrt má cenu: část zlata pryč a návrat o zónu níž
        if (st.zone > 1) st.zone -= 1;
        st.killsInZone = 0;
        showToast(t(st.lang, "heroDiedHardcore") + (goldLost > 0 ? ` −${fmt(goldLost)} ${st.lang === "cs" ? "zlata" : "gold"}` : ""));
      } else {
        st.killsInZone = 0;
        showToast(t(st.lang, "heroDied"));
      }
      sfx(st, "sfx-hero-death");
      spawnEnemy(st);
      persist(true);
    }
  };

  /** Aplikuje vedlejší efekt schopnosti/ultimátky při dopadu (1.2.0).
   * Čísla berou z parametrů prvku katalogu (editor) a úrovně
   * vylepšení; popisek generuje stejná data (ability-defs). */
  const applyAbilityEffect = (
    st: GameState, ability: CatalogItem, lvl: number,
    damageDealt: number, targetId: number | undefined,
    override?: { params: AbilityParams; special?: string; effectScale?: number },
  ) => {
    const params = override?.params ?? abilityParamsOf(ability);
    const amount = abilityAmountAt(params, lvl) * (override?.effectScale ?? 1);
    const dd = derived(st);
    const status = statusRef.current;
    const now = statusNow();
    const enemy = enemyRef.current;
    const onTarget = enemy && enemy.id === targetId && enemy.hp > 0;
    const healBy = (frac: number) => {
      const heal = dd.maxHp * frac;
      st.heroHp = Math.min(dd.maxHp, (st.heroHp < 0 ? dd.maxHp : st.heroHp) + heal);
      addFloater(20, 32, "+" + fmt(heal), "#62D6A4", 14);
      spawnFx("fx-heal", HERO_POS, HERO_POS);
    };
    switch (params.effect) {
      case "dot":
        if (onTarget) {
          const special = override?.special ?? "";
          const sameDot = status.enemyId === enemy.id
            && status.dotUntil > now && status.dotKind === special;
          status.enemyId = enemy.id;
          status.dotKind = special;
          if (special === "poisonStack") {
            status.dotStacks = sameDot
              ? Math.min(4, status.dotStacks + 1) : 1;
            status.dotBaseDps = dd.dmg * amount;
            status.dotDps = status.dotBaseDps
              * (1 + 0.25 * (status.dotStacks - 1));
          } else {
            status.dotStacks = 1;
            status.dotBaseDps = dd.dmg * amount;
            status.dotDps = status.dotBaseDps + (special === "bleed"
              ? enemy.maxHp * 0.0015 * (enemy.isBoss ? 0.5 : 1)
                * (override?.effectScale ?? 1) : 0);
          }
          status.dotFrontUntil = special === "burnFront" ? now + 1 : 0;
          status.dotUntil = now + params.duration;
          status.dotAcc = 0; status.dotShow = 0;
          addFloater(78, 34, "☠ " + fmt(status.dotDps) + "/s"
            + (status.dotStacks > 1 ? " ×" + status.dotStacks : ""), "#8ACB69", 13);
        }
        break;
      case "slow":
        if (onTarget) {
          status.enemyId = enemy.id;
          status.slowPct = Math.max(enemyStatusOn(status.slowUntil) ? status.slowPct : 0, amount);
          status.slowUntil = now + params.duration;
          if (override?.special === "knockback") {
            timersRef.current.enemy *= enemy.isBoss ? 0.82 : 0.65;
            addFloater(78, 28, "↩", "#E4ECF2", 16);
          }
          addFloater(78, 34, "❄ −" + Math.round(amount * 100) + " %", "#75B9F2", 13);
        }
        break;
      case "stun":
        if (onTarget) {
          const dur = amount * (enemy.isBoss || enemy.isElite ? 0.5 : 1);
          status.enemyId = enemy.id;
          status.stunUntil = Math.max(status.stunUntil, now + dur);
          addFloater(78, 34, "💫 " + dur.toFixed(1).replace(".", st.lang === "cs" ? "," : ".") + " s", "#F2B84B", 14);
        }
        break;
      case "vuln":
        if (onTarget) {
          status.enemyId = enemy.id;
          status.vulnPct = Math.max(enemyStatusOn(status.vulnUntil) ? status.vulnPct : 0, amount);
          status.vulnUntil = now + params.duration;
          if (override?.special === "curse") {
            const weakenAmount = Math.min(0.25, amount * (0.15 / 0.18));
            status.weakenPct = Math.max(
              enemyStatusOn(status.weakenUntil) ? status.weakenPct : 0,
              weakenAmount);
            status.weakenUntil = now + params.duration;
          }
          addFloater(78, 34, "🎯 +" + Math.round(amount * 100) + " %", "#F0A58F", 13);
        }
        break;
      case "weaken":
        if (onTarget) {
          status.enemyId = enemy.id;
          status.weakenPct = Math.max(enemyStatusOn(status.weakenUntil) ? status.weakenPct : 0, amount);
          status.weakenUntil = now + params.duration;
          addFloater(78, 34, "🛡 −" + Math.round(amount * 100) + " %", "#8FF0DC", 13);
        }
        break;
      case "shield": {
        const shield = dd.maxHp * amount * (1 + dd.shieldBonus);
        status.shield = Math.max(status.shieldUntil > now ? status.shield : 0, shield);
        status.shieldUntil = now + params.duration;
        addFloater(20, 32, "🛡 " + fmt(shield), "#75B9F2", 14);
        spawnFx("fx-heal", HERO_POS, HERO_POS, { scale: 1.1 });
        break;
      }
      case "heal":
        healBy(amount);
        break;
      case "lifesteal":
        if (damageDealt > 0) {
          const heal = damageDealt * amount;
          st.heroHp = Math.min(dd.maxHp, (st.heroHp < 0 ? dd.maxHp : st.heroHp) + heal);
          addFloater(20, 32, "+" + fmt(heal), "#62D6A4", 14);
          spawnFx("fx-heal", HERO_POS, HERO_POS, { scale: 0.85 });
        }
        break;
      case "buffDmg":
        status.buffDmgPct = Math.max(status.buffDmgUntil > now ? status.buffDmgPct : 0, amount);
        status.buffDmgUntil = now + params.duration;
        addFloater(20, 32, "⚔ +" + Math.round(amount * 100) + " %", "#F2B84B", 14);
        break;
      case "buffClick":
        status.buffClickPct = Math.max(status.buffClickUntil > now ? status.buffClickPct : 0, amount);
        status.buffClickUntil = now + params.duration;
        addFloater(20, 32, "👆 +" + Math.round(amount * 100) + " %", "#8FF0DC", 14);
        break;
      case "echoBuff":
        if (override?.special === "summon" && onTarget) {
          const echoHit = dd.dmg * dd.abilityMult * heroBuffMult() * 0.5
            * (override?.effectScale ?? 1);
          spawnFx("fx-core-summon", echoPos(0), ENEMY_POS, { ghost: true });
          damageEnemy(st, echoHit, { x: 68, y: 36 });
        }
        status.echoBuffPct = Math.max(status.echoBuffUntil > now ? status.echoBuffPct : 0, amount);
        status.echoBuffUntil = now + params.duration;
        addFloater(34, 34, "👻 +" + Math.round(amount * 100) + " %", "#B8C5D1", 14);
        break;
      case "comboCharge": {
        const gained = addComboTap(st, amount);
        if (gained > 0) handleComboGain(st, gained, false);
        break;
      }
      case "cdRefund":
        for (const id of Object.keys(timersRef.current.abilities)) {
          if (id !== ability.id) {
            timersRef.current.abilities[id] =
              (timersRef.current.abilities[id] ?? 0) * (1 - Math.min(0.9, amount));
          }
        }
        addFloater(20, 32, "⏱ −" + Math.round(amount * 100) + " %", "#8FF0DC", 13);
        break;
      case "sacrifice": {
        const curHp = st.heroHp < 0 ? dd.maxHp : st.heroHp;
        st.heroHp = Math.max(1, curHp - curHp * params.amount2);
        status.buffDmgPct = Math.max(status.buffDmgUntil > now ? status.buffDmgPct : 0, amount);
        status.buffDmgUntil = now + params.duration;
        addFloater(20, 32, "🩸 ⚔ +" + Math.round(amount * 100) + " %", "#F0A58F", 14);
        break;
      }
      default:
        break;
    }
  };

  const castAbilityInternal = (
    st: GameState, ability: CatalogItem,
    scale = 1, isRepeat = false,
  ) => {
    if (!isRepeat) {
      st.stats.abilityCasts = (st.stats.abilityCasts ?? 0) + 1;
    }
    const dd = derived(st);
    const lvl = st.abilityLevels[ability.id] ?? 0;
    const params = abilityParamsOf(ability);
    const forged = storedForged(st, ability.id)?.forged;
    const enemy = enemyRef.current;
    const targetId = enemy?.id;
    // Spouštěče vlastní schopnosti (1.6.0): podmínka se hodnotí
    // při seslání, základ už je v generátoru zaplacený.
    let triggerMult = 1;
    let effectScale = scale;
    if (forged && !isRepeat) {
      const heroFrac = (st.heroHp < 0 ? dd.maxHp : st.heroHp)
        / Math.max(1, dd.maxHp);
      const enemyFrac = enemy ? enemy.hp / Math.max(1, enemy.maxHp) : 1;
      switch (forged.recipe.triggerId) {
        case "comboScale":
          triggerMult = 1 + Math.min(0.36, Math.max(0, st.comboLevel - 1) * 0.04);
          break;
        case "bossHunter":
          triggerMult = enemy && (enemy.isBoss || enemy.isElite) ? 1.45 : 0.85;
          break;
        case "guardian":
          if (heroFrac < 0.4) { triggerMult = 1.5; effectScale *= 1.5; }
          break;
        case "opener":
          triggerMult = enemyFrac > 0.7 ? 1.4 : 0.88;
          break;
        default:
          break;
      }
      // Cena/riziko: krvavá cena nikdy nezabije, skleněné dělo
      // jde přes štít a obranu jako běžné poškození.
      if (forged.recipe.riskId === "bloodPrice") {
        const curHp = st.heroHp < 0 ? dd.maxHp : st.heroHp;
        st.heroHp = Math.max(1, curHp - curHp * 0.06);
        addFloater(20, 38, "🩸 −" + fmt(curHp * 0.06), "#F0A58F", 13);
      } else if (forged.recipe.riskId === "glassCannon") {
        heroTakeDamage(st, dd.maxHp * 0.04);
      }
    }
    const mult = abilityMultAt(ability, lvl) * heroBuffMult()
      * dd.abilityMult * triggerMult * scale;
    const critChance = Math.min(1, dd.crit + params.critBonus);
    const executeMult = params.effect === "execute" && enemy &&
      enemy.hp / Math.max(1, enemy.maxHp) < params.amount2
      ? 1 + abilityAmountAt(params, lvl) * effectScale : 1;
    const hits = Math.max(1, Math.round(params.hits));
    const weights = forged?.special === "chain"
      ? [1, 0.6, 0.35] : Array.from({ length: hits }, () => 1 / hits);
    if (!isRepeat && dd.clickTree.abilityCombo > 0) {
      const gained = addComboTap(st, dd.clickTree.abilityCombo);
      if (gained > 0) handleComboGain(st, gained, false);
    }
    const fxId = forged ? forged.fxId : "fx-" + ability.id;
    const timeline = beginAttackFx(st, fxId, HERO_POS, ENEMY_POS, {
      scale: forged && (forged.recipe.shapeId === "wide"
        || forged.recipe.shapeId === "barrage") ? 1.18 : 1,
      signature: "ability:" + ability.id,
      tint: forged?.palette,
    });
    animRef.current.heroCastUntil = Date.now() + timeline.impactDelay * 1000;
    let carryUsed = false;
    for (let hit = 0; hit < weights.length; hit++) {
      const crit = Math.random() < critChance;
      const amount = dd.dmg * mult * (weights[hit] ?? 0) * executeMult *
        (crit ? dd.critMult : 1) *
        (modeRef.current === "tower" ? towerAffixMults().hero : 1);
      scheduleImpact(timeline.impactDelay + hit * 0.12, () => {
        const target = enemyRef.current;
        if (!target || target.id !== targetId) return;
        animRef.current.heroAt = Date.now();
        impactFeedback(st, timeline.shake, timeline.hitstop, crit);
        const hpBefore = target.hp;
        const killed = damageEnemy(st, amount, { crit, hero: true, x: 70, y: 30 });
        // AoE/odraz/plošný tvar: část přebytku přejde jednou na
        // dalšího nepřítele; odměny za něj jdou normálně přes kill.
        if (killed && forged && forged.carryFrac > 0 && !carryUsed) {
          carryUsed = true;
          const overkill = Math.max(0, amount * vulnMult() - hpBefore);
          const next = enemyRef.current;
          if (overkill > 0 && next && next.id !== targetId && next.hp > 0) {
            addFloater(78, 30, "↪ " + fmt(overkill * forged.carryFrac),
              forged.palette[0], 14);
            damageEnemy(st, overkill * forged.carryFrac,
              { hero: true, x: 76, y: 38 });
          }
        }
        if (hit === 0) {
          applyAbilityEffect(st, ability, lvl, amount, targetId, {
            params, special: forged?.special, effectScale,
          });
          if (forged?.riderParams) {
            applyAbilityEffect(st, ability, lvl, amount, targetId, {
              params: forged.riderParams, effectScale,
            });
          }
        } else {
          if (params.effect === "lifesteal") {
            applyAbilityEffect(st, ability, lvl, amount, targetId, {
              params, special: forged?.special, effectScale,
            });
          }
          if (forged?.riderParams?.effect === "lifesteal") {
            applyAbilityEffect(st, ability, lvl, amount, targetId, {
              params: forged.riderParams, effectScale,
            });
          }
        }
        const healFx = params.effect === "heal" || params.effect === "shield" ||
          params.effect === "lifesteal";
        sfx(st, healFx ? "sfx-ability-heal" : "sfx-ability-" + ability.id,
          crit ? 1.22 : 1 + hit * 0.05, {
            pan: panOf(ENEMY_POS.x), signature: "ability:" + ability.id,
            duck: crit, echo: crit ? 0.35 : undefined,
            gainMult: weights.length > 1 ? 0.7 : 1,
          });
        sfx(st, "sfx-impact", crit ? 0.82 : 1, {
          pan: panOf(ENEMY_POS.x), gainMult: crit ? 1.25 : 0.8, duck: crit,
        });
        if (crit) sfx(st, "sfx-crit", 1, { pan: panOf(ENEMY_POS.x), gainMult: 0.65 });
      });
    }
    // Ozvěnové opakování: po 1 s aktivního času na 40 % síly.
    if (forged && !isRepeat && forged.recipe.triggerId === "echoRepeat") {
      scheduleImpact(1, () => {
        castAbilityInternal(st, ability, 0.4, true);
      });
    }
  };

  const castAbility = (st: GameState, ability: CatalogItem) => {
    castAbilityInternal(st, ability);
  };

  // Ultimátka (1.1.0): jen vlastní cooldown jako ostatní schopnosti,
  // klepání ji nenabíjí. Od 1.2.0 má každá třída vlastní násobek,
  // efekt i jméno a krit se skutečně hází.
  const castUltInternal = (st: GameState): boolean => {
    if (modeRef.current === "challenge") return false;
    if (!isUnlocked(st, "ult", catalogsOf(st))) return false;
    if (timersRef.current.ult > 0) return false;
    const dd = derived(st);
    timersRef.current.ult = dd.ultCooldown;
    const ult = ultimateItem(st, st.classId);
    const lvl = ult ? (st.abilityLevels[ult.id] ?? 0) : 0;
    const params = ult ? abilityParamsOf(ult) : null;
    const crit = Math.random() < Math.min(1, dd.crit + (params?.critBonus ?? 0));
    const enemy = enemyRef.current;
    const targetId = enemy?.id;
    const executeMult = params?.effect === "execute" && enemy &&
      enemy.hp / Math.max(1, enemy.maxHp) < params.amount2
      ? 1 + abilityAmountAt(params, lvl) : 1;
    const amount = dd.dmg * (ult ? abilityMultAt(ult, lvl) : 6.5) *
      dd.ultMult * dd.abilityMult * heroBuffMult() * executeMult * (crit ? dd.critMult : 1) *
      (modeRef.current === "tower" ? towerAffixMults().hero : 1);
    const timeline = beginAttackFx(st, "fx-ult-" + st.classId, HERO_POS, ENEMY_POS,
      { crit, scale: 1.15, signature: "ult:" + st.classId });
    animRef.current.heroCastUntil = Date.now() + timeline.impactDelay * 1000;
    sfx(st, "sfx-ult", 1, {
      pan: panOf(HERO_POS.x), echo: 0.72, duck: true,
      signature: "ult:" + st.classId,
    });
    if (st.settings.haptics) navigator.userActivation?.hasBeenActive && navigator.vibrate?.(60);
    if (ult) {
      addFloater(50, 24, st.lang === "cs" ? ult.nameCs : ult.nameEn, "#F2B84B", 18);
    }
    scheduleImpact(timeline.impactDelay, () => {
      if (enemyRef.current?.id !== targetId) return;
      animRef.current.heroAt = Date.now();
      impactFeedback(st, Math.max(0.65, timeline.shake), Math.max(0.065, timeline.hitstop), crit);
      damageEnemy(st, amount, { crit, combo: true, hero: true, x: 72, y: 26 });
      if (ult) applyAbilityEffect(st, ult, lvl, amount, targetId);
      sfx(st, "sfx-impact", 0.68, {
        pan: panOf(ENEMY_POS.x), gainMult: 1.45, duck: true, echo: 0.45,
      });
      if (crit) sfx(st, "sfx-crit", 0.9, { pan: panOf(ENEMY_POS.x), gainMult: 0.8 });
    });
    return true;
  };

  // ---------- hlavní herní smyčka (nezávislé timery) ----------
  useEffect(() => {
    if (!loaded) return;
    let last = performance.now();
    const iv = setInterval(() => {
      const now = performance.now();
      const elapsedMs = now - last;
      last = now;
      const st = stateRef.current;
      if (!st.started) return;
      // 1.0.3: žádný offline progres. Skrytá stránka / ztráta fokusu =
      // herní čas stojí: žádné útoky, cooldowny, časovače ani odměny
      // na pozadí. Velký delta krok po probuzení (uspání zařízení,
      // změna systémového času) se celý zahodí, nic se nedopočítává.
      if (!activeRef.current ||
        (typeof document !== "undefined" && document.hidden)) return;
      const dt = activeTickDt(elapsedMs);
      if (dt <= 0) return;
      gameTimeRef.current += dt;
      st.stats.playSec += dt;
      // Combo Points klesají po grace době bez klepnutí (2.7.0),
      // jen aktivním časem v popředí – nikdy offline.
      tickComboDecay(st, dt);
      touchRecords(st);
      const dd = derived(st);
      const timers = timersRef.current;
      const enemy = enemyRef.current;
      if (!enemy) spawnEnemy(st);

      // DoT ze schopností (1.2.0): tiká jen aktivním časem, číslo
      // souhrnně 2× za sekundu; smrt z DoT jde přes damageEnemy.
      const status = statusRef.current;
      if (status.shield > 0 && status.shieldUntil <= statusNow()) status.shield = 0;
      const dotTarget = enemyRef.current;
      if (dotTarget && dotTarget.hp > 0 && status.enemyId === dotTarget.id &&
        status.dotUntil > statusNow() && status.dotDps > 0) {
        status.dotAcc += status.dotDps * (statusNow() < status.dotFrontUntil ? 2 : 1) * dt;
        status.dotShow += dt;
        if (status.dotShow >= 0.5) {
          const dotAmount = status.dotAcc;
          status.dotAcc = 0;
          status.dotShow = 0;
          damageEnemy(st, dotAmount, { x: 76, y: 40 });
        }
      }

      // denní výzva – čas ubíhá jen aktivním hraním (1.0.3)
      if (dailyRef.current.active) dailyRef.current.remainSec -= dt;
      if (dailyRef.current.active && dailyRef.current.remainSec <= 0) {
        const score = Math.floor(dailyRef.current.damage);
        const reward = dailyRef.current.scored
          ? dailyReward(st, dailyRef.current.kills)
          : { gold: 0, dust: 0, crystals: 0, echoShards: 0 };
        if (dailyRef.current.scored) {
          st.daily = { date: todayKey(), attempted: true, score, best: Math.max(st.daily.best, score) };
          st.gold += reward.gold;
          st.stats.goldTotal += reward.gold;
          st.dust += reward.dust;
          st.crystals += reward.crystals;
          st.echoShards += reward.echoShards;
        }
        dailyRef.current.active = false;
        setDailyResult({ score, ...reward });
        st.killsInZone = Math.min(10, st.killsInZone);
        spawnEnemy(st);
        persist(true);
      }

      // výzva ozvěn – časový limit jen aktivním hraním (1.0.3)
      if (modeRef.current === "challenge") challengeRef.current.remainSec -= dt;
      if (modeRef.current === "challenge" && challengeRef.current.remainSec <= 0) {
        modeRef.current = "zone";
        setModeUi("zone");
        showToast(t(st.lang, "challengeLost"));
        spawnEnemy(st);
        persist(true);
      }

      // hrdina (ve výzvě ozvěn jen přihlíží; timer se tam neakumuluje,
      // jinak po návratu útočil každých 100 ms – 1.0.1)
      if (modeRef.current !== "challenge") {
        timers.hero = Math.min(1, timers.hero + dt / dd.interval);
      } else {
        timers.hero = Math.min(timers.hero, 0.99);
      }
      if (modeRef.current !== "challenge" && timers.hero >= 1) {
        timers.hero -= 1;
        const crit = Math.random() < dd.crit;
        const weapon = st.equipped.weapon;
        const baseAtkDef = weapon ? WEAPON_ATTACKS[weapon.baseIdx % 6] : undefined;
        const atkCatalog = baseAtkDef ? catalogsOf(st).weapons?.find((entry) => entry.id === "weapon-" + baseAtkDef.id) : undefined;
        const atkDef = baseAtkDef ? {
          ...baseAtkDef,
          eliteMult: atkCatalog?.value ?? baseAtkDef.eliteMult,
          critBonus: atkCatalog?.value2 ?? baseAtkDef.critBonus,
          secondHit: atkCatalog?.attack?.secondHit ?? baseAtkDef.secondHit,
          comboCharge: atkCatalog?.attack?.comboCharge ?? baseAtkDef.comboCharge,
        } : undefined;
        const fxId = weapon?.legendaryId ? "fx-" + weapon.legendaryId
          : weapon ? ((crit ? WEAPON_CRIT_FX_IDS : WEAPON_FX_IDS)[weapon.baseIdx % 6] ?? "fx-attack-" + st.classId)
          : "fx-attack-" + st.classId;
        const enemyNow = enemyRef.current;
        const targetId = enemyNow?.id;
        const eliteMult = atkDef && enemyNow && (enemyNow.isElite || enemyNow.isBoss) ? atkDef.eliteMult : 1;
        const hitDmg = dd.dmg * heroBuffMult() *
          (modeRef.current === "tower" ? towerAffixMults().hero : 1) *
          (crit ? dd.critMult : 1) * eliteMult * (0.9 + Math.random() * 0.2);
        const signature = weapon?.legendaryId
          ? "legendary:" + weapon.legendaryId
          : "weapon:" + (weapon?.baseIdx ?? 0) + ":" + st.classId;
        const timeline = beginAttackFx(st, fxId, HERO_POS, ENEMY_POS,
          { crit, signature });
        animRef.current.heroCastUntil = Date.now() + timeline.impactDelay * 1000;
        if (atkDef?.secondHit) {
          spawnFx("fx-weapon-dagger", HERO_POS, ENEMY_POS,
            { scale: 0.8, impactDelay: timeline.impactDelay + 0.15 });
        }
        scheduleImpact(timeline.impactDelay, () => {
          if (enemyRef.current?.id !== targetId) return;
          animRef.current.heroAt = Date.now();
          impactFeedback(st, timeline.shake, timeline.hitstop, crit);
          damageEnemy(st, hitDmg, { crit, hero: true });
          if (enemyRef.current?.id === targetId && atkDef?.secondHit && atkDef.secondHit > 0) {
            damageEnemy(st, hitDmg * Math.max(0, Math.min(3, atkDef.secondHit)), { crit, hero: true });
          }
          const impactSfx = weapon?.legendaryId
            ? "sfx-" + weapon.legendaryId
            : weapon ? (WEAPON_SFX_IDS[weapon.baseIdx % 6] ?? "sfx-weapon-sword") : "sfx-weapon-sword";
          sfx(st, impactSfx, crit ? 1.25 : 1, {
            pan: panOf(ENEMY_POS.x), signature, duck: crit || timeline.shake > 0.55,
            echo: weapon?.legendaryId ? 0.46 : undefined,
          });
          sfx(st, "sfx-impact", crit ? 0.8 : 1, {
            pan: panOf(ENEMY_POS.x), gainMult: crit ? 1.3 : 0.85, duck: crit,
          });
          if (crit) sfx(st, "sfx-crit", 1, { pan: panOf(ENEMY_POS.x), gainMult: 0.7 });
          const cls = CLASS_DEFS.find((c) => c.id === st.classId);
          if (cls?.role === "healer" || cls?.id === "paladin" || cls?.id === "dawnwarden") {
            st.heroHp = Math.min(dd.maxHp, (st.heroHp < 0 ? dd.maxHp : st.heroHp) +
              dd.maxHp * (cls.role === "healer" ? 0.02 : 0.01));
          }
        });
        if (atkDef?.secondHit) {
          scheduleImpact(timeline.impactDelay + 0.15, () => {
            const target = enemyRef.current;
            if (!target || target.id !== targetId || target.hp <= 0) return;
            damageEnemy(st, hitDmg * atkDef.secondHit,
              { crit: false, hero: true, x: 72 + Math.random() * 10, y: 50 });
            sfx(st, "sfx-weapon-dagger", 1.12,
              { pan: panOf(ENEMY_POS.x), signature, gainMult: 0.75 });
            sfx(st, "sfx-impact", 1.15, { pan: panOf(ENEMY_POS.x), gainMult: 0.55 });
          });
        }
      }

      // ozvěny – každá vlastní timer (na expedici nebojují)
      const busyEchoes = expeditionEchoIds(st);
      for (const echo of st.echoes.filter((e) => e.active && !busyEchoes.has(e.id))) {
        const cls = CLASS_DEFS.find((c) => c.id === echo.classId) ?? CLASS_DEFS[0]!;
        timers.echoes[echo.id] = (timers.echoes[echo.id] ?? 0) + dt / echoInterval(echo);
        if ((timers.echoes[echo.id] ?? 0) >= 1) {
          timers.echoes[echo.id] = (timers.echoes[echo.id] ?? 0) - 1;
          const crit = Math.random() < cls.crit;
          const echoIdx = st.echoes.filter((e) => e.active && !busyEchoes.has(e.id)).findIndex((e) => e.id === echo.id);
          const from = echoPos(Math.max(0, echoIdx));
          const targetId = enemyRef.current?.id;
          const amount = echo.power * (1 + echo.level * 0.16) * dd.echoMult * echoBuffMult() *
            (modeRef.current === "tower" ? towerAffixMults().echo : 1) *
            (modeRef.current !== "zone" ? eventMults(st).tournamentEcho : 1) * (crit ? 2.2 : 1);
          const timeline = beginAttackFx(st, "fx-attack-" + echo.classId, from, ENEMY_POS,
            { crit, ghost: true, scale: 0.85, signature: "echo:" + echo.classId });
          animRef.current.echoCastUntil[echo.id] = Date.now() + timeline.impactDelay * 1000;
          scheduleImpact(timeline.impactDelay, () => {
            if (enemyRef.current?.id !== targetId) return;
            animRef.current.echoes[echo.id] = Date.now();
            impactFeedback(st, timeline.shake * 0.55, timeline.hitstop * 0.6, crit);
            damageEnemy(st, amount,
              { crit, x: 66 + Math.random() * 12, y: 44 + Math.random() * 10 });
            sfx(st, "sfx-echo-attack", crit ? 1.2 : 1, {
              pan: panOf(ENEMY_POS.x), signature: "echo:" + echo.classId,
              echo: 0.62, gainMult: 0.9,
            });
            sfx(st, "sfx-impact", 1.08, { pan: panOf(ENEMY_POS.x), gainMult: 0.45 });
            if (cls.role === "healer" || cls.id === "dawnwarden") {
              st.heroHp = Math.min(dd.maxHp, (st.heroHp < 0 ? dd.maxHp : st.heroHp) + dd.maxHp * 0.015);
            }
            // Podporné ozvěny dávají auru nabíjení comba v derived(),
            // samy combo nenabíjejí (1.1.0).
          });
        }
      }

      // mazlíček – vlastní útočný timer (ne ve výzvě ozvěn)
      const petDef = activePetDef(st);
      if (petDef && modeRef.current !== "challenge") {
        timers.pet += dt / petInterval(st, petDef);
        if (timers.pet >= 1) {
          timers.pet -= 1;
          const crit = Math.random() < dd.crit;
          const targetId = enemyRef.current?.id;
          const amount = petDamage(st, petDef, dd.dmg) * (crit ? dd.critMult : 1);
          const timeline = beginAttackFx(st, "fx-" + petDef.id, PET_POS, ENEMY_POS,
            { crit, scale: 0.9, signature: "pet:" + petDef.id });
          animRef.current.petCastUntil = Date.now() + timeline.impactDelay * 1000;
          scheduleImpact(timeline.impactDelay, () => {
            if (enemyRef.current?.id !== targetId) return;
            animRef.current.petAt = Date.now();
            impactFeedback(st, timeline.shake * 0.5, timeline.hitstop * 0.5, crit);
            const killed = damageEnemy(st, amount,
              { crit, x: 68 + Math.random() * 10, y: 52 + Math.random() * 8 });
            if (killed) st.stats.petKills = (st.stats.petKills ?? 0) + 1;
            sfx(st, "sfx-" + petDef.id, crit ? 1.2 : 1, {
              pan: panOf(ENEMY_POS.x), signature: "pet:" + petDef.id,
            });
            sfx(st, "sfx-impact", 1.12, { pan: panOf(ENEMY_POS.x), gainMult: 0.5 });
          });
        }
      }

      // nepřítel útočí na tanka, jinak na hrdinu; těžký útok má
      // telegraf v nápřahové zóně a zvukové cue před dopadem.
      const cur = enemyRef.current;
      if (cur && cur.hp > 0) {
        // Slow/stun ze schopností (1.2.0) zpomalí/zastaví timer útoku.
        const stunned = enemyStatusOn(statusRef.current.stunUntil);
        const slowPct = enemyStatusOn(statusRef.current.slowUntil)
          ? statusRef.current.slowPct : 0;
        if (!stunned) timers.enemy += dt / (cur.interval * (1 + slowPct));
        const heavy = cur.isBoss || cur.isElite || dailyRef.current.active ||
          modeRef.current !== "zone";
        const cueKey = cur.id + ":" + cur.cycle;
        if (heavy && timers.enemy >= 0.78 && timers.enemy < 1 &&
          telegraphCueRef.current !== cueKey) {
          telegraphCueRef.current = cueKey;
          spawnFx("fx-telegraph", ENEMY_POS,
            modeRef.current === "challenge" ? echoPos(0) : HERO_POS,
            { scale: cur.isBoss ? 1.2 : 1 });
          sfx(st, "sfx-telegraph", cur.isBoss ? 0.82 : 1, {
            pan: panOf(ENEMY_POS.x), signature: cur.fxId, duck: cur.isBoss,
          });
        }
        if (timers.enemy >= 1) {
          timers.enemy -= 1;
          cur.cycle++;
          const attackerId = cur.id;
          const attacker = cur;
          const modeAtCast = modeRef.current;
          const targetPos = modeAtCast === "challenge" ? echoPos(0) : HERO_POS;
          const timeline = beginAttackFx(st, cur.fxId, ENEMY_POS, targetPos, {
            scale: cur.isBoss ? 1.25 : cur.isElite ? 1.15 : 1,
            signature: cur.fxId,
          });
          animRef.current.enemyCastUntil = Date.now() + timeline.impactDelay * 1000;
          scheduleImpact(timeline.impactDelay, () => {
            // Zabitý nepřítel už nedopadne; telegraf tak jde férově přerušit.
            if (enemyRef.current?.id !== attackerId || enemyRef.current.hp <= 0) return;
            if (modeRef.current !== modeAtCast) return;
            animRef.current.enemyAt = Date.now();
            impactFeedback(st, timeline.shake, timeline.hitstop, attacker.isBoss);
            const busyNow = expeditionEchoIds(st);
            const tank = st.echoes.find((e) => e.active && !busyNow.has(e.id) &&
              (CLASS_DEFS.find((c) => c.id === e.classId)?.role === "tank") &&
              (tankDownRef.current[e.id] ?? 0) <= 0);
            const enemySfx = attacker.fxId.startsWith("fx-boss-") ||
              attacker.fxId.startsWith("fx-tower-boss-") ||
              attacker.fxId.startsWith("fx-enemy-")
              ? "sfx-" + attacker.fxId.slice(3)
              : "sfx-enemy-attack";
            sfx(st, enemySfx, attacker.isBoss ? 0.72 : attacker.isElite ? 0.85 : 1, {
              pan: panOf(targetPos.x), signature: attacker.fxId,
              duck: attacker.isBoss,
            });
            sfx(st, "sfx-impact", attacker.isBoss ? 0.72 : 0.9, {
              pan: panOf(targetPos.x), gainMult: attacker.isBoss ? 1.25 : 0.8,
              duck: attacker.isBoss,
            });
            if (modeAtCast === "challenge") {
              const alive = st.echoes.filter((e) => e.active && !busyNow.has(e.id) && (echoHpRef.current[e.id] ?? 1) > 0);
              const target = alive.find((e) => CLASS_DEFS.find((c) => c.id === e.classId)?.role === "tank") ?? alive[0];
              if (target) {
                const dealt = attacker.dmg * weakenMult();
                echoHpRef.current[target.id] = (echoHpRef.current[target.id] ?? 0) - dealt;
                animRef.current.hitAt = Date.now();
                addFloater(30, 52, "-" + fmt(dealt), "#F0A58F", 12);
                spawnFx("fx-hit", echoPos(0), echoPos(0), { scale: 0.8, ghost: true });
                if (st.echoes.filter((e) => e.active && !busyNow.has(e.id)).every((e) => (echoHpRef.current[e.id] ?? 0) <= 0)) {
                  modeRef.current = "zone";
                  setModeUi("zone");
                  showToast(t(st.lang, "challengeLost"));
                  spawnEnemy(st);
                  persist(true);
                }
              }
            } else if (tank && !dailyRef.current.active) {
              const maxEchoHp = tank.power * 10 * (1 + tank.level * 0.2) * dd.echoHpMult;
              const curHp = echoHpRef.current[tank.id];
              const dealtTank = attacker.dmg * weakenMult();
              echoHpRef.current[tank.id] = (curHp === undefined || curHp <= 0 ? maxEchoHp : curHp) - dealtTank;
              addFloater(30, 52, "-" + fmt(dealtTank), "#F0A58F", 12);
              spawnFx("fx-hit", echoPos(0), echoPos(0), { scale: 0.85, ghost: true });
              if ((echoHpRef.current[tank.id] ?? 0) <= 0) {
                echoHpRef.current[tank.id] = 0;
                tankDownRef.current[tank.id] = 12;
                addFloater(30, 44, "↻ 12s", "#43DCC2", 14);
              }
            } else {
              heroTakeDamage(st, attacker.dmg * weakenMult() * (0.85 + Math.random() * 0.3));
              spawnFx("fx-hit", HERO_POS, HERO_POS, { scale: attacker.isBoss ? 1.15 : 0.85 });
            }
          });
        }
      }

      // nízké životy: vignette v renderu + tepové cue max 1× za 12 s
      const heroHpNow = st.heroHp < 0 ? dd.maxHp : st.heroHp;
      if (modeRef.current !== "challenge" && heroHpNow > 0 &&
        heroHpNow / Math.max(1, dd.maxHp) < 0.3 &&
        Date.now() - lowHpCueAtRef.current > 12000) {
        lowHpCueAtRef.current = Date.now();
        spawnFx("fx-low-hp", HERO_POS, HERO_POS);
        sfx(st, "sfx-low-hp", 1, { pan: panOf(HERO_POS.x), duck: true });
      }

      // schopnosti
      const c = catalogsOf(st);
      const abilities = slotAbilities(st);
      for (let abIdx = 0; abIdx < abilities.length; abIdx++) {
        const ab = abilities[abIdx]!;
        if (modeRef.current === "challenge") break;
        if (!isUnlocked(st, "ability" + abIdx, c)) continue;
        timers.abilities[ab.id] = Math.max(0, (timers.abilities[ab.id] ?? 0) - dt);
        if ((timers.abilities[ab.id] ?? 0) <= 0 && st.settings.abilityMode !== "manual") {
          const bossOnly = st.settings.abilityMode === "boss";
          if (!bossOnly || enemyRef.current?.isBoss || dailyRef.current.active) {
            timers.abilities[ab.id] = abilityCooldownSec(st, ab);
            castAbility(st, ab);
          }
        }
      }

      // ultimátka: cooldown jen aktivním časem; režim spouštění
      // (ručně / vždy / jen boss) platí stejně jako u schopností
      timers.ult = Math.max(0, timers.ult - dt);
      if (modeRef.current !== "challenge" && timers.ult <= 0 &&
        st.settings.abilityMode !== "manual" &&
        isUnlocked(st, "ult", c)) {
        const bossOnly = st.settings.abilityMode === "boss";
        if (!bossOnly || enemyRef.current?.isBoss || dailyRef.current.active) {
          castUltInternal(st);
        }
      }

      // tank ozvěna mimo boj: 12 s jen aktivního času (1.0.3)
      for (const id of Object.keys(tankDownRef.current)) {
        tankDownRef.current[id] = Math.max(0, (tankDownRef.current[id] ?? 0) - dt);
      }

      // regenerace; combo samo neklesá ani neroste – nabíjí ho jen
      // aktivní klepání hráče (1.1.0), žádný offline/pozadí progres
      if (st.heroHp >= 0 && st.heroHp < dd.maxHp) {
        st.heroHp = Math.min(dd.maxHp, st.heroHp + dd.regen * dt);
      }

      // expedice postupují jen aktivním časem (1.0.3); návrat oznámit
      // jednou, odměna čeká v panelu
      advanceExpeditions(st, dt);
      for (const run of st.expeditions ?? []) {
        if (expeditionReady(run) && !expeditionNotifiedRef.current.has(run.id)) {
          expeditionNotifiedRef.current.add(run.id);
          showToast("🧭 " + t(st.lang, "expeditionReady"));
          spawnFx("fx-expedition", HERO_POS, HERO_POS);
          sfx(st, "sfx-expedition");
        }
      }

      floatersRef.current = floatersRef.current.filter((f) => f.until > Date.now());
      flyersRef.current = flyersRef.current.filter((f) => f.until > Date.now());
      if (deathGhostRef.current && deathGhostRef.current.until < Date.now()) deathGhostRef.current = null;
      if (bossIntroRef.current && bossIntroRef.current.until < Date.now()) bossIntroRef.current = null;
      if (groundLootRef.current && groundLootRef.current.until < Date.now()) groundLootRef.current = null;

      dirtyRef.current = true;
      persist();
      tickRef.current++;
      // s otevřeným panelem překresluj pomaleji – hra běží dál, UI drží FPS
      if (!panelRef.current || tickRef.current % 3 === 0) setVersion((v) => v + 1);
    }, 100);
    return () => clearInterval(iv);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loaded]);

  // Web hry (1.0.0): heartbeat přítomnosti (ukazatel online hráčů)
  // a pravidelné odesílání rekordů. V samostatné verzi bez serveru
  // backend vrací null / no-op, hra běží dál čistě lokálně.
  useEffect(() => {
    if (!loaded || backend.standalone) return;
    let cancelled = false;
    const beat = () => {
      // online jen při aktivní hře v popředí (1.0.3)
      if (!activeRef.current || document.hidden) return;
      const st = stateRef.current;
      backend.heartbeat({
        sessionId: sessionIdRef.current,
        heroName: st.records.heroName,
        classId: st.classId,
        zone: st.zone,
        towerBest: st.tower.best,
      }).then((online) => { if (!cancelled && online !== null) setOnlineCount(online); })
        .catch(() => {});
    };
    const submit = () => {
      const st = stateRef.current;
      if (st.started) backend.submitRecord(playerRecords(st)).catch(() => {});
    };
    beat();
    submit();
    const beatIv = setInterval(beat, 30000);
    const submitIv = setInterval(submit, 60000);
    const onHide = () => { if (document.hidden) submit(); };
    document.addEventListener("visibilitychange", onHide);
    return () => {
      cancelled = true;
      clearInterval(beatIv);
      clearInterval(submitIv);
      document.removeEventListener("visibilitychange", onHide);
    };
  }, [loaded, backend]);

  // FPS indikátor
  useEffect(() => {
    let frames = 0;
    let last = performance.now();
    let raf = 0;
    const loop = () => {
      frames++;
      const now = performance.now();
      if (now - last >= 1000) {
        setFps(Math.round((frames * 1000) / (now - last)));
        frames = 0;
        last = now;
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, []);

  // Hudba podle herního stavu (0.9.0): menu -> zóna -> boss -> věž ->
  // prestige panely. Stejná skladba běží dál, panel hudbu ztlumí.
  useEffect(() => {
    if (!loaded) return;
    syncAudioSettings(stateRef.current.settings);
    const st = stateRef.current;
    const track = !st.started || prestigeClassPick ? "music-menu"
      : panel === "prestige" || panel === "eclipse" || panel === "daybreak" ? "music-dawn"
      : modeUi === "tower" || modeUi === "challenge" ? "music-tower"
      : enemyRef.current?.isBoss || dailyRef.current.active ? "music-boss"
      : "music-zone";
    const heroHpNow = st.heroHp < 0 ? derived(st).maxHp : st.heroHp;
    const intensity = !st.started ? 0
      : enemyRef.current?.isBoss || dailyRef.current.active ||
        heroHpNow / Math.max(1, derived(st).maxHp) < 0.3 || st.comboLevel >= 8 ? 2
      : modeUi !== "zone" || st.comboLevel >= 4 ? 1 : 0;
    setMusic(track, {
      cats: catalogsOf(st), zone: st.zone, duck: panel !== null, intensity,
    });
    setAmbient({
      zone: st.zone,
      boss: !!enemyRef.current?.isBoss || dailyRef.current.active,
      active: st.started && panel === null,
    });
  });

  // První gesto odemkne WebAudio; tlačítka mají vlastní UI zvuk
  // (navigace = otevření, zavření panelu, ostatní = klepnutí).
  // Nepřítel a schopnosti mají vlastní bojové zvuky, ne UI klik.
  useEffect(() => {
    const unlock = () => unlockAudio();
    const onClick = (e: MouseEvent) => {
      unlockAudio();
      const btn = (e.target as HTMLElement | null)?.closest?.("button");
      if (!btn || btn.disabled) return;
      const tut = btn.getAttribute("data-tut") ?? "";
      if (tut === "enemy" || tut.startsWith("ability")) return;
      const st = stateRef.current;
      // Akce s vlastním zvukem (nákup, equip, chyba…) nedostane ještě
      // generický UI klik navrch.
      if (tut !== "panel-close" && !tut.startsWith("nav-") && recentSfxPlayed()) return;
      if (tut === "panel-close") sfx(st, "sfx-ui-close");
      else if (tut.startsWith("nav-")) sfx(st, "sfx-ui-open");
      else sfx(st, "sfx-ui-click");
    };
    window.addEventListener("pointerdown", unlock);
    window.addEventListener("keydown", unlock);
    document.addEventListener("click", onClick);
    return () => {
      window.removeEventListener("pointerdown", unlock);
      window.removeEventListener("keydown", unlock);
      document.removeEventListener("click", onClick);
    };
  }, []);

  // Aktivní hra (1.0.3): čas běží jen v popředí s fokusem. Skrytí
  // karty / aplikace nebo ztráta fokusu okna herní čas zastaví a stav
  // uloží; návrat nic nedopočítává, jen pokračuje od stejného místa.
  useEffect(() => {
    const pause = () => {
      if (activeRef.current) persist(true);
      activeRef.current = false;
    };
    const resume = () => {
      if (typeof document !== "undefined" && document.hidden) return;
      activeRef.current = true;
      stateRef.current.lastSeen = Date.now();
    };
    const onVis = () => { if (document.hidden) pause(); else resume(); };
    const onHide = () => { activeRef.current = false; persist(true); };
    document.addEventListener("visibilitychange", onVis);
    window.addEventListener("pagehide", onHide);
    window.addEventListener("blur", pause);
    window.addEventListener("focus", resume);
    return () => {
      document.removeEventListener("visibilitychange", onVis);
      window.removeEventListener("pagehide", onHide);
      window.removeEventListener("blur", pause);
      window.removeEventListener("focus", resume);
    };
  }, [persist]);

  function todayKey(): string {
    const now = new Date();
    return `${now.getFullYear()}-${now.getMonth() + 1}-${now.getDate()}`;
  }

  // ---------- interaktivní tutoriál: splnění úkolu posune krok ----------
  useEffect(() => {
    if (!loaded || !s.started || tutStep < 0) return;
    const st = stateRef.current;
    if (tutBaseRef.current.step !== tutStep) {
      tutBaseRef.current = {
        step: tutStep,
        clicks: st.stats.clicks,
        kills: st.stats.kills,
        equipped: Object.values(st.equipped).map((i) => i?.uid ?? "-").join(","),
        abilityCasts: st.stats.abilityCasts ?? 0,
      };
      return;
    }
    const base = tutBaseRef.current;
    const equippedSig = Object.values(st.equipped).map((i) => i?.uid ?? "-").join(",");
    const done =
      (tutStep === 0 && st.stats.clicks - base.clicks >= 3) ||
      (tutStep === 1 && st.stats.clicks - base.clicks >= 5) ||
      (tutStep === 2 && (st.stats.abilityCasts ?? 0) - base.abilityCasts >= 1) ||
      (tutStep === 3 && panel === "hero") ||
      (tutStep === 4 && panel === null) ||
      (tutStep === 5 && st.stats.kills - base.kills >= 1) ||
      (tutStep === 6 && panel === "bag" &&
        (st.inventory.length === 0 || equippedSig !== base.equipped)) ||
      (tutStep === 7 && panel === "more");
    if (done) {
      sfx(st, "sfx-unlock", 1.12);
      advanceTutorial();
    }
  });

  // ---------- popup nového odemčení (mimo tutoriál a jiné modaly) ----------
  useEffect(() => {
    if (!loaded || !s.started || tutStep >= 0 || unlockPopup || lockedDetail ||
      dailyResult || prestigeClassPick || levelUpPopup) return;
    const st = stateRef.current;
    const fresh = unlockedIds(st, catalogsOf(st)).find((id) => !st.unlocksSeen.includes(id));
    if (fresh) {
      setUnlockPopup(fresh);
      sfx(st, "sfx-unlock");
      spawnFx("fx-level", HERO_POS, HERO_POS);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  });

  // ---------- combo klikání (1.1.0) ----------
  // Klepnutí na nepřítele dá malé clicker poškození (podíl zásahu
  // hrdiny × combo level) a naplní kousek combo baru. Při 100 % baru
  // combo level stoupne (×2, ×3 … ×10) a bar se načítá znovu
  // s dvojnásobnou náročností. Žádný kruh, žádný rytmus.
  const tapEnemy = () => {
    if (!s.started) return;
    // Ve výzvě ozvěn hrdina jen přihlíží – klepání nefarmí combo
    // ani statistiky (1.0.1).
    if (modeRef.current === "challenge") return;
    if (Date.now() - longPressFiredRef.current < 700) return;
    update((st) => {
      const dd = derived(st);
      const tree = dd.clickTree;
      st.stats.clicks++;
      tapCountRef.current++;
      // Rytmus (strom klikání): souvislé klepání v okně sbírá stacky.
      const rhythm = rhythmRef.current;
      if (statusNow() - rhythm.lastTapAt <= tree.rhythmWindow) {
        rhythm.stacks = Math.min(RHYTHM_MAX_STACKS, rhythm.stacks + 1);
      } else {
        rhythm.stacks = 1;
      }
      rhythm.lastTapAt = statusNow();
      const enemy = enemyRef.current;
      const critChance = dd.tapCrit +
        (rhythm.stacks >= 20 ? tree.rhythmCrit : 0);
      const guaranteed = tree.critEvery > 0 &&
        tapCountRef.current % tree.critEvery === 0;
      const crit = guaranteed || Math.random() < critChance;
      const bossMult = 1 + (enemy?.isBoss ? tree.bossDmg + tree.eliteDmg
        : enemy?.isElite ? tree.eliteDmg : 0);
      const executeMult = enemy && enemy.hp / Math.max(1, enemy.maxHp) < 0.2
        ? 1 + tree.executeTap : 1;
      const rhythmMult = 1 + rhythm.stacks * tree.rhythmPerStack;
      const amount = dd.clickDmg * clickBuffMult() * bossMult * executeMult *
        rhythmMult * (crit ? dd.tapCritMult : 1) *
        (modeRef.current === "tower" ? towerAffixMults().hero : 1);
      const hpBefore = enemy?.hp ?? 0;
      const targetId = enemy?.id;
      const killed = damageEnemy(st, amount, { crit, hero: true, x: 74, y: 34 });
      // Ozvěnový odraz: druhá ozvěnová rána za podíl klepnutí.
      if (!killed && tree.echoHit > 0 && enemyRef.current?.id === targetId) {
        const echoCrit = tree.echoHitCrit && Math.random() < critChance;
        const echoAmount = amount * tree.echoHit * (echoCrit ? dd.tapCritMult : 1);
        spawnFx("fx-tap", ENEMY_POS, ENEMY_POS, { ghost: true, scale: 0.75 });
        scheduleImpact(0.16, () => {
          if (enemyRef.current?.id !== targetId) return;
          damageEnemy(st, echoAmount, { crit: echoCrit, x: 70, y: 42 });
        });
      }
      // Přenos přebytku: část overkillu zraní dalšího nepřítele.
      if (killed && tree.overkill > 0 && hpBefore > 0) {
        const carry = Math.max(0, amount * vulnMult() - hpBefore) *
          Math.min(0.95, tree.overkill);
        if (carry > 0 && enemyRef.current && enemyRef.current.id !== targetId) {
          addFloater(78, 40, "↪ " + fmt(carry), "#8FF0DC", 13);
          damageEnemy(st, carry, { x: 78, y: 44 });
        }
      }
      // Synergie: klepnutí zkracuje cooldowny schopností.
      if (tree.cdRefundTap > 0) {
        for (const id of Object.keys(timersRef.current.abilities)) {
          timersRef.current.abilities[id] = Math.max(0,
            (timersRef.current.abilities[id] ?? 0) - tree.cdRefundTap);
        }
      }
      // Jiskry ozvěn za aktivní klepání (měna stromu klikání).
      if (grantTapSparks(st, sparkParams(st).everyTaps)) {
        addFloater(60, 28, "+1", "#F2B84B", 14);
        sfx(st, "sfx-ui-upgrade", 1.3, { gainMult: 0.35 });
      }
      const mut = modeRef.current === "tower"
        ? towerMutation(st.tower.floor) : mutationForZone(st.zone);
      const contextMult = (mut?.id === "echoing" ? 2 : 1) *
        (modeRef.current === "tower" ? towerAffixMults().combo : 1);
      let charge = dd.comboChargeMult * contextMult * clickBuffMult();
      if (enemy?.isBoss) charge *= 1 + tree.bossCharge;
      if (rhythm.stacks >= RHYTHM_MAX_STACKS) charge *= 1 + tree.rhythmCharge;
      charge = Math.min(dd.comboChargeCap, charge);
      if (crit) charge += tree.critCombo;
      const gained = addComboTap(st, charge);
      const leveled = gained > 0;
      spawnFx(leveled ? "fx-combo" : crit ? "fx-crit" : "fx-tap",
        ENEMY_POS, ENEMY_POS,
        { crit, scale: leveled ? 1.1 : crit ? 1.05 : 0.8 });
      impactFeedback(st, leveled ? 0.24 : 0.1, crit ? 0.04 : 0, crit);
      if (leveled) {
        handleComboGain(st, gained, crit);
      } else {
        sfx(st, "sfx-tap", crit ? 1.2 : 1, { pan: panOf(ENEMY_POS.x) });
      }
      sfx(st, "sfx-impact", crit ? 0.85 : 1.08, {
        pan: panOf(ENEMY_POS.x), gainMult: leveled ? 0.9 : 0.55,
      });
      if (crit) sfx(st, "sfx-crit", 1, { pan: panOf(ENEMY_POS.x), gainMult: 0.65 });
      if (st.settings.haptics) navigator.userActivation?.hasBeenActive &&
        navigator.vibrate?.(leveled ? 22 : 8);
      checkAchievements(st);
    });
  };

  const castUlt = () => {
    const st = stateRef.current;
    if (!isUnlocked(st, "ult", catalogsOf(st))) {
      setLockedDetail("ult");
      return;
    }
    if (timersRef.current.ult > 0) {
      showToast(t(st.lang, "ult") + ": " + t(st.lang, "ultCooldown") + " " +
        Math.ceil(timersRef.current.ult) + " s");
      return;
    }
    update((state) => { castUltInternal(state); });
  };

  const longPressProps = (fn: () => void) => ({
    onPointerDown: () => {
      longPressRef.current = setTimeout(() => {
        // po puštění se nesmí ještě provést click (útok/seslání) – 1.0.1
        longPressFiredRef.current = Date.now();
        fn();
      }, 480);
    },
    onPointerUp: () => { if (longPressRef.current) clearTimeout(longPressRef.current); },
    onPointerLeave: () => { if (longPressRef.current) clearTimeout(longPressRef.current); },
    // PC: pravé tlačítko myši otevře detail stejně jako podržení prstem.
    onContextMenu: (e: React.MouseEvent) => {
      e.preventDefault();
      longPressFiredRef.current = Date.now();
      fn();
    },
  });

  // ---------- ovládání klávesnicí (PC) ----------
  const keyActionsRef = useRef({
    tap: () => {},
    ult: () => {},
    ability: (_index: number) => {},
  });
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === "INPUT" || target.tagName === "TEXTAREA" ||
        target.tagName === "SELECT" || target.isContentEditable)) return;
      const key = e.key.toLowerCase();
      if (key === "escape") {
        setPanel(null);
        setLockedDetail(null);
        setItemDetail(null);
        setAbilityDetail(null);
        setEnemyDetail(false);
        setCurrencyDetail(null);
        setZoneDetail(false);
        setLevelUpPopup(false);
        return;
      }
      if (key === "n" || key === "v") {
        const st = stateRef.current;
        if (key === "n") st.settings.music = !st.settings.music;
        else st.settings.sound = !st.settings.sound;
        syncAudioSettings(st.settings);
        dirtyRef.current = true;
        showToast(key === "n"
          ? t(st.lang, "music") + ": " + (st.settings.music ? "ON" : "OFF")
          : t(st.lang, "sound") + ": " + (st.settings.sound ? "ON" : "OFF"));
        setVersion((v) => v + 1);
        return;
      }
      if (!stateRef.current.started) return;
      // Panely jdou přepínat i při otevřeném panelu; F zavírá (1.0.1).
      if (key === "f") { setPanel(null); return; }
      if (!panelRef.current && key === " ") {
        e.preventDefault();
        if (!e.repeat) keyActionsRef.current.tap();
      } else if (!panelRef.current && ["1", "2", "3", "4"].includes(key)) {
        keyActionsRef.current.ability(Number(key) - 1);
      } else if (!panelRef.current && key === "q") {
        keyActionsRef.current.ult();
      } else if (key === "b") openPanelGuard("bag");
      else if (key === "h") openPanelGuard("hero");
      else if (key === "e") openPanelGuard("echoes");
      else if (key === "c") openPanelGuard("constellation");
      else if (key === "m") openPanelGuard("more");
      else if (key === "s") openPanelGuard("shop");
      else if (key === "k") openPanelGuard("events");
      else if (key === "g") openPanelGuard("factions");
      else if (key === "p") openPanelGuard("pets");
      else if (key === "x") openPanelGuard("expeditions");
      else if (key === "r") openPanelGuard("daybreak");
      else if (key === "w") openPanelGuard("web");
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  // ---------- načítání ----------
  if (!loaded) {
    return (
      <div className="flex h-dvh-safe items-center justify-center bg-[#080D14] text-[#F3F6F8]">
        <div className="text-center">
          <PixelSprite kind="icon:echoes" seed={42} size={72} alt="" />
          <p className="mt-2 text-sm font-bold">Ozvěny pixelového království…</p>
        </div>
      </div>
    );
  }

  // ---------- výběr třídy (start / prestige) ----------
  const classPick = (onPick: (classId: string) => void, title: string) => (
    <div className={`game-shell relative mx-auto flex h-dvh-safe w-full flex-col bg-[#0D1420] px-3 pb-safe pt-safe text-[#F3F6F8]${s.settings.contrast ? " contrast-high" : ""}`}>
      <RotateOverlay lang={lang} />
      <h1 className="pt-3 text-center text-xl font-black">{title}</h1>
      <p className="mx-auto max-w-[720px] pb-2 text-center text-[12px] text-[#93A7BA]">{t(lang, "chooseClassSub")}</p>
      <div className="mx-auto w-full max-w-[720px] pb-2" role="group" aria-label={t(lang, "difficulty")}>
        <div className="flex gap-2">
          {(["normal", "hardcore"] as Difficulty[]).map((diff) => (
            <TipWrap key={diff} lang={lang} className="flex flex-1" tip={{
              title: t(lang, diff),
              body: t(lang, diff === "hardcore" ? "hardcoreDesc" : "normalDesc"),
              statusLine: pickDifficulty === diff ? (lang === "cs" ? "Vybraná obtížnost" : "Selected difficulty") : undefined,
              statusTone: "ok",
            }}>
            <button type="button" aria-pressed={pickDifficulty === diff}
              aria-label={t(lang, diff)}
              className={`ui-btn min-h-[44px] w-full flex-1 rounded-2xl border-2 p-2 text-left ${
                pickDifficulty === diff
                  ? diff === "hardcore" ? "border-[#F06B78] bg-[#3a1626]" : "border-[#43DCC2] bg-[#173A3A]"
                  : "border-[#3B536A] bg-[#131E2B]"
              }`}
              onClick={() => setPickDifficulty(diff)}>
              <span className="flex items-center gap-1.5 text-[14px] font-black">
                <PixelSprite kind={diff === "hardcore" ? "boss:0" : "icon:sword"} seed={hashSeed(diff)} size={24} alt="" />
                {t(lang, diff)}
              </span>
              <span className="block pt-0.5 text-[10px] leading-tight text-[#B8C5D1]">
                {t(lang, diff === "hardcore" ? "hardcoreDesc" : "normalDesc")}
              </span>
            </button>
            </TipWrap>
          ))}
        </div>
      </div>
      <div className="panel-scroll mx-auto grid w-full max-w-[1180px] flex-1 grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 overflow-y-auto content-start pb-2">
        {CLASS_DEFS.map((cls) => {
          const dawnCls = ["dawnwarden", "sunseer"].includes(cls.id);
          const lockedCls = (["paladin", "warlock", "bard"].includes(cls.id) && s.eclipses === 0) ||
            (dawnCls && s.dawnbreaks === 0);
          return (
            <TipWrap key={cls.id} lang={lang} longPress={false} className="flex" tip={{
              title: lang === "cs" ? cls.cs : cls.en,
              body: (lockedCls
                ? t(lang, dawnCls ? "lockedClassDawn" : "lockedClass")
                : (lang === "cs" ? cls.descCs : cls.descEn)),
              statusLine: `${cls.dmg} / ${cls.interval.toFixed(1)} s`,
            }}>
            <button
              type="button" disabled={lockedCls}
              aria-label={`${lang === "cs" ? cls.cs : cls.en} – ${classAbilities(s, cls.id).map((a) => `${lang === "cs" ? a.nameCs : a.nameEn} ×${a.value}`).join(", ")}`}
              className={`ui-btn class-card flex w-full items-center gap-3 rounded-2xl border-2 p-3 text-left ${lockedCls ? "border-[#1A2939] bg-[#111925] opacity-60" : dawnCls ? "border-[#F2B84B] bg-[#131E2B]" : "border-[#26384A] bg-[#131E2B]"}`}
              onClick={() => {
                if (Date.now() - longPressFiredRef.current < 700) return;
                onPick(cls.id);
              }}
              {...longPressProps(() => setClassDetailId(cls.id))}
            >
              <HeroSprite size={72} alt={lang === "cs" ? cls.cs : cls.en}
                look={{
                  appearance: s.appearance, classId: cls.id, abilityLevels: [1, 0, 0, 0],
                  equipped: {
                    weapon: previewStarterItem("weapon", STARTER_COMBOS[cls.id]?.weaponBase ?? 0),
                    gem: previewStarterItem("gem", STARTER_COMBOS[cls.id]?.gemIdx ?? 0),
                  },
                }} />
              <span className="flex min-w-0 flex-1 flex-col">
              <span className="flex flex-wrap items-baseline gap-x-2">
                <span className="text-[15px] font-black">{lang === "cs" ? cls.cs : cls.en}</span>
                <span className="text-[11px] font-bold text-[#43DCC2]">
                  {t(lang, cls.role === "tank" ? "tank" : cls.role === "healer" ? "healer" : cls.role === "support" ? "support" : "dpsRole")}
                </span>
                {lockedCls && <span className="text-[11px] font-black text-[#F0B85A]" aria-hidden="true">🔒</span>}
              </span>
              <span className="text-[12px] font-black text-[#F2B84B]">
                ⚔ {cls.dmg} · {cls.interval.toFixed(1)} s
              </span>
              <span className="text-[11px] font-bold leading-tight text-[#43DCC2]">
                {(() => {
                  const combo = STARTER_COMBOS[cls.id];
                  const atk = combo ? WEAPON_ATTACKS[combo.weaponBase] : undefined;
                  const gem = combo ? GEM_DEFS[combo.gemIdx] : undefined;
                  return (atk ? (lang === "cs" ? atk.cs : atk.en) : "") + " + " +
                    (gem ? (lang === "cs" ? gem.cs : gem.en) : "");
                })()}
              </span>
              <span className="flex items-center gap-0.5 pt-0.5" aria-hidden="true">
                {classAbilities(s, cls.id).map((a) => (
                  <PixelSprite key={a.id} kind={a.kind} seed={a.seed} size={18} alt="" />
                ))}
              </span>
              <span className="text-[11px] leading-snug text-[#93A7BA]">
                {lockedCls ? t(lang, dawnCls ? "lockedClassDawn" : "lockedClass") : (lang === "cs" ? cls.descCs : cls.descEn)}
              </span>
              </span>
            </button>
            </TipWrap>
          );
        })}
      </div>
      <div className="flex shrink-0 items-center justify-center gap-2 border-t border-[#26384A] bg-[#0D1420] py-2">
        {(["cs", "en"] as Lang[]).map((l) => (
          <ActionButton key={l} action="toggle" lang={lang} label={l.toUpperCase()}
            iconKind="icon:web" iconSeed={hashSeed("lang-" + l)}
            ariaLabel={l === "cs" ? "Čeština" : "English"}
            pressed={lang === l} status={lang === l ? "active" : undefined}
            tooltipTitle={l === "cs" ? "Čeština" : "English"}
            tooltipBody={lang === "cs" ? "Jazyk hry a všech popisků." : "Language of the game and all tooltips."}
            onClick={() => update((st) => { st.lang = l; })} />
        ))}
        <ActionButton action="open" tone="neutral" lang={lang} label={t(lang, "web")}
          iconKind="icon:web" iconSeed={hashSeed("web")}
          tooltipBody={lang === "cs" ? "Web hry, wiki všech prvků a rekordy." : "Game website, wiki of all elements and records."}
          onClick={() => setPanel("web")} />
        <span className="text-[11px] font-black text-[#43DCC2]">v{GAME_VERSION}</span>
      </div>
      {panel === "web" && (
        <WebsitePanel s={s} lang={lang} backend={backend} update={update}
          toast={showToast} onClose={() => setPanel(null)} />
      )}
      {classDetailId && (() => {
        const cls = CLASS_DEFS.find((c) => c.id === classDetailId);
        if (!cls) return null;
        return (
          <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 p-2 pb-safe sm:items-center">
            <div className="detail-in max-h-full w-full max-w-[440px] overflow-y-auto rounded-2xl border-2 border-[#3B536A] bg-[#131E2B] p-3">
              <h3 className="text-center text-[15px] font-black">
                {lang === "cs" ? cls.cs : cls.en} · {t(lang, "abilities")}
              </h3>
              <p className="pb-1 text-center text-[11px] text-[#93A7BA]">
                {shortLine(lang === "cs" ? cls.descCs : cls.descEn)}
              </p>
              {classAbilities(s, cls.id).map((a) => (
                <div key={a.id} className="mb-2 rounded-xl bg-[#0D1420] p-2">
                  <div className="flex items-center gap-2">
                    <RingIcon kind={a.kind} seed={a.seed} size={34} alt="" />
                    <b className="text-[13px]">{lang === "cs" ? a.nameCs : a.nameEn}</b>
                  </div>
                  <AbilityStatsView s={s} lang={lang} item={a} compact />
                </div>
              ))}
              <ActionButton action="close" lang={lang} full label={t(lang, "close")}
                onClick={() => setClassDetailId(null)} />
            </div>
          </div>
        );
      })()}
    </div>
  );

  if (!s.started && !genStep) {
    return (
      <div className={`game-shell relative mx-auto flex h-dvh-safe w-full flex-col overflow-hidden bg-[#0D1420] px-3 pb-safe pt-safe text-[#F3F6F8]${s.settings.contrast ? " contrast-high" : ""}`}>
        <RotateOverlay lang={lang} />
        <div className="panel-scroll min-h-0 flex-1">
        <h1 className="pt-4 text-center text-[26px] font-black leading-tight">
          {lang === "cs" ? "Vytvoř si postavu" : "Create your character"}
        </h1>
        <p className="mx-auto max-w-[720px] pb-2 text-center text-[12px] text-[#93A7BA]">
          {lang === "cs"
            ? "Základní postava bez equipu. Třídu pak určí zbraň a gem v ní, veškerý equip se vykreslí vrstvami na těle."
            : "Your base character without gear. Your weapon and its gem will set your class, and all gear is drawn in layers on the body."}
        </p>
        <CharacterGenerator appearance={s.appearance} lang={lang}
          onChange={(ap) => update((st) => { st.appearance = ap; })} />
        </div>
        <div className="mx-auto flex w-full max-w-[860px] shrink-0 flex-col gap-2 border-t border-[#26384A] bg-[#0D1420] py-3">
          <ActionButton action="next" lang={lang} full
            label={lang === "cs" ? "Pokračovat: zbraň + gem" : "Continue: weapon + gem"}
            tooltipBody={lang === "cs" ? "Další krok: startovní zbraň a gem určí třídu." : "Next step: the starter weapon and gem set your class."}
            onClick={() => setGenStep(true)} />
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="flex items-center gap-1.5">
              {(["cs", "en"] as Lang[]).map((l) => (
                <ActionButton key={l} action="toggle" lang={lang} label={l.toUpperCase()}
                  iconKind="icon:web" iconSeed={hashSeed("lang-" + l)} iconSize={18}
                  ariaLabel={l === "cs" ? "Čeština" : "English"}
                  pressed={lang === l} status={lang === l ? "active" : undefined}
                  tooltipTitle={l === "cs" ? "Čeština" : "English"}
                  tooltipBody={lang === "cs" ? "Jazyk hry a všech popisků." : "Language of the game and all tooltips."}
                  onClick={() => update((st) => { st.lang = l; })} />
              ))}
            </span>
            <span className="flex items-center gap-2">
              <ActionButton action="open" tone="neutral" lang={lang} label={t(lang, "web")}
                iconKind="icon:web" iconSeed={hashSeed("web")} iconSize={20}
                tooltipBody={lang === "cs" ? "Web hry, wiki všech prvků a rekordy." : "Game website, wiki of all elements and records."}
                onClick={() => setPanel("web")} />
              <span className="whitespace-nowrap text-[11px] font-black text-[#43DCC2]">v{GAME_VERSION}</span>
            </span>
          </div>
        </div>
        {panel === "web" && (
          <WebsitePanel s={s} lang={lang} backend={backend} update={update}
            toast={showToast} onClose={() => setPanel(null)} />
        )}
      </div>
    );
  }
  if (!s.started) {
    return classPick((classId) => {
      update((st) => {
        st.difficulty = pickDifficulty;
        st.started = true;
        st.heroHp = -1;
        grantStarterCombo(st, classId);
      });
      spawnEnemy(stateRef.current);
      if (!stateRef.current.tutorialDone) setTutStep(0);
      persist(true);
    }, t(lang, "chooseClass"));
  }

  const enemy = enemyRef.current;
  const zoneDef = ZONE_DEFS[s.zone - 1] ?? ZONE_DEFS[0]!;
  const zoneCat = cats.zones?.find((z) => z.id === "z" + s.zone);
  const mutation = MUTATIONS.find((m) => m.id === mutationForZone(s.zone)?.id);
  const heroHp = s.heroHp < 0 ? d.maxHp : s.heroHp;
  const busyEchoIds = expeditionEchoIds(s);
  const activeEchoes = s.echoes.filter((e) => e.active && !busyEchoIds.has(e.id));
  const abilities = slotAbilities(s);
  const partyDps = d.dps + activeEchoes.reduce((a, e) => a + echoDps(s, e, d), 0) + petDps(s, d.dmg);
  const combo = comboInfo(s);
  const comboDecay = comboDecayParams(s);
  const comboDecaying = combo.points > 0 && s.comboIdleSec > comboDecay.graceSec;
  const comboPointsLabel = `${fmt(Math.floor(combo.points))}/${fmt(combo.max ? combo.maxPoints : combo.nextThreshold)} ${lang === "cs" ? "b." : "pts"}`;
  // 2.1.0: postavy škálují s výškou viewportu, aby v landscape aréně
  // zabíraly podstatnou část scény (boss +25 % proti běžnému nepříteli).
  const heroSize = Math.round(Math.max(84, Math.min(vp.h * 0.32, vp.h - 250, vp.w * 0.34, 300)));
  const enemySize = Math.round(heroSize * 1.12);
  const bossSize = Math.round(enemySize * 1.25);
  const echoSize = Math.round(heroSize * 0.6);
  const petSize = Math.round(heroSize * 0.52);
  const ultCdLeft = timersRef.current.ult;
  const ultUnlocked = isUnlocked(s, "ult", cats);
  const ultItem = ultimateItem(s, s.classId);
  const activePet = activePetDef(s);
  const plateScale = Math.min(1.6, Math.max(0.7,
    catValue(cats, "balance", "nameplateScale", 1)));
  const plateOpacity = Math.min(0.9, Math.max(0,
    catValue(cats, "balance", "nameplateOpacity", 0.72)));
  const showPlates = s.settings.nameplates;
  const weeklyEv = weeklyEvent();
  const weeklyEvCat = cats.events?.find((e) => e.id === weeklyEv.id);
  const nowMs = Date.now();
  // Aktivní buffy/debuffy pro spodní lištu (2.6.0): přesunuto z arény.
  const buffChips: { label: string; color: string }[] = (() => {
    const status = statusRef.current;
    const now = statusNow();
    const sec = (until: number) =>
      Math.max(0, until - now).toFixed(1).replace(".", lang === "cs" ? "," : ".");
    const chips: { label: string; color: string }[] = [];
    if (status.shield > 0 && status.shieldUntil > now) {
      chips.push({ label: `🛡 ${fmt(status.shield)} · ${sec(status.shieldUntil)} s`, color: "#75B9F2" });
    }
    if (status.buffDmgUntil > now) {
      chips.push({ label: `⚔ +${Math.round(status.buffDmgPct * 100)} % · ${sec(status.buffDmgUntil)} s`, color: "#F2B84B" });
    }
    if (status.buffClickUntil > now) {
      chips.push({ label: `👆 +${Math.round(status.buffClickPct * 100)} % · ${sec(status.buffClickUntil)} s`, color: "#8FF0DC" });
    }
    if (status.echoBuffUntil > now) {
      chips.push({ label: `👻 +${Math.round(status.echoBuffPct * 100)} % · ${sec(status.echoBuffUntil)} s`, color: "#B8C5D1" });
    }
    if (enemyStatusOn(status.dotUntil)) {
      chips.push({ label: `☠ ${fmt(status.dotDps * (now < status.dotFrontUntil ? 2 : 1))}/s${status.dotStacks > 1 ? ` ×${status.dotStacks}` : ""} · ${sec(status.dotUntil)} s`, color: "#8ACB69" });
    }
    if (enemyStatusOn(status.slowUntil)) {
      chips.push({ label: `❄ −${Math.round(status.slowPct * 100)} % · ${sec(status.slowUntil)} s`, color: "#75B9F2" });
    }
    if (enemyStatusOn(status.stunUntil)) {
      chips.push({ label: `💫 ${sec(status.stunUntil)} s`, color: "#F2B84B" });
    }
    if (enemyStatusOn(status.vulnUntil)) {
      chips.push({ label: `🎯 +${Math.round(status.vulnPct * 100)} % · ${sec(status.vulnUntil)} s`, color: "#F0A58F" });
    }
    if (enemyStatusOn(status.weakenUntil)) {
      chips.push({ label: `🛡−${Math.round(status.weakenPct * 100)} % · ${sec(status.weakenUntil)} s`, color: "#8FF0DC" });
    }
    if (d.clickTree.rhythmPerStack > 0 && rhythmRef.current.stacks > 1 &&
      now - rhythmRef.current.lastTapAt <= d.clickTree.rhythmWindow) {
      chips.push({
        label: `🎵 ${t(lang, "rhythm")} ${rhythmRef.current.stacks}/${RHYTHM_MAX_STACKS}`,
        color: "#F6D488",
      });
    }
    return chips;
  })();

  keyActionsRef.current = {
    tap: tapEnemy,
    ult: castUlt,
    ability: (index: number) => {
      const ab = abilities[index];
      if (!ab) return;
      if (!isUnlocked(stateRef.current, "ability" + index, catalogsOf(stateRef.current))) {
        setLockedDetail("ability" + index);
        return;
      }
      update((st) => {
        if ((timersRef.current.abilities[ab.id] ?? 0) <= 0) {
          timersRef.current.abilities[ab.id] = abilityCooldownSec(st, ab);
          castAbility(st, ab);
        }
      });
    },
  };

  const navItems: { id: Panel; icon: string; label: string; unlockId?: string; badge?: number }[] = [
    { id: null, icon: "fight", label: t(lang, "fight") },
    { id: "hero", icon: "hero", label: t(lang, "hero"), badge: s.permanent.points },
    { id: "echoes", icon: "echoes", label: t(lang, "echoes"), unlockId: "echoes" },
    { id: "bag", icon: "bag", label: t(lang, "bag"), unlockId: "bag" },
    { id: "constellation", icon: "constellation", label: t(lang, "constellation"), unlockId: "constellation" },
    { id: "more", icon: "more", label: t(lang, "more") },
  ];

  return (
    <UiLayoutContext.Provider value={{
      layout: uiLayout, lang, editMode: uiEditMode,
      selectedId: uiSelected, panelId: panel,
    }}>
    <div className="flex h-dvh-safe justify-center bg-[#080D14]">
    <div
      ref={gameRootRef}
      data-game-root=""
      className={`game-shell relative flex h-dvh-safe w-full flex-col overflow-hidden border-x border-[#26384A] bg-[#0D1420] text-[#F3F6F8]${panel ? " panel-open" : ""}${editorMode ? " editor-mode" : ""}${uiEditMode ? " ui-edit-mode" : ""}${s.settings.contrast ? " contrast-high" : ""}${s.settings.reducedMotion ? " reduced-motion" : ""}`}
      onContextMenu={(e) => e.preventDefault()}
      onPointerDownCapture={(e) => {
        if (!uiEditMode) return;
        const el = e.target as HTMLElement;
        if (el.closest("[data-editor-ui]") || el.closest("[data-ui-passthrough]")) return;
        const hit = el.closest<HTMLElement>("[data-ui-id]");
        if (!hit?.dataset.uiId) return;
        const id = hit.dataset.uiId;
        e.preventDefault();
        e.stopPropagation();
        setUiSelected(id);
        const entry = uiEntry(uiDraft ?? s.uiLayout ?? {}, id);
        uiDragRef.current = {
          id, startX: e.clientX, startY: e.clientY,
          dx: entry.dx, dy: entry.dy, scale: entry.scale,
          width: hit.getBoundingClientRect().width, resize: false,
        };
      }}
      onClickCapture={(e) => {
        const el = e.target as HTMLElement;
        if (uiEditMode) {
          if (el.closest("[data-editor-ui]") || el.closest("[data-ui-passthrough]")) return;
          const uiHit = el.closest<HTMLElement>("[data-ui-id]");
          if (uiHit?.dataset.uiId) {
            e.preventDefault();
            e.stopPropagation();
            setUiSelected(uiHit.dataset.uiId);
          }
          return;
        }
        if (!editorMode) return;
        if (el.closest("[data-editor-ui]")) return;
        const hit = el.closest<HTMLElement>("[data-editor]");
        if (!hit) return;
        const spec = hit.dataset.editor ?? "";
        e.preventDefault();
        e.stopPropagation();
        if (spec.startsWith("item:")) {
          setEditorTarget({ type: "item", uid: spec.slice(5) });
        } else if (spec.startsWith("asset:")) {
          const kind = spec.slice(6);
          setEditorTarget({
            type: "asset", kind,
            labelCs: hit.getAttribute("aria-label") ?? kind,
            labelEn: hit.getAttribute("aria-label") ?? kind,
          });
        } else {
          const idx = spec.indexOf(":");
          if (idx > 0) {
            setEditorTarget({
              type: "catalog",
              cat: spec.slice(0, idx), id: spec.slice(idx + 1),
            });
          }
        }
      }}
      style={{ touchAction: "manipulation" }}
    >
      <RotateOverlay lang={lang} />
      {/* ===== horní panel (2.7.0): vlevo přehled cenností,
          vpravo UI tlačítka mimo hru (mapa, chat, Editor mód,
          wiki, web). Herní pruh zóny je samostatný pod ním. ===== */}
      <header className="resource-rail z-20 flex flex-wrap items-center gap-x-2 gap-y-0 px-2 pb-1 pt-safe">
        <div data-ui-id="hud-currencies" style={uiStyle(uiLayout, "hud-currencies", uiEditMode, uiSelected)}
          className="flex flex-wrap items-center gap-x-0.5 rounded-2xl border border-[#1E2F42] bg-[#0A1119]/80 px-1"
          role="group" aria-label={uiLabel(uiLayout, "hud-currencies", lang, lang === "cs" ? "Cennosti" : "Currencies")}>
        <Currency kind="gold" lang={lang} body={lang === "cs" ? cats.currencies?.find((c) => c.id === "gold")?.descCs : cats.currencies?.find((c) => c.id === "gold")?.descEn} value={s.gold} label="Zlato / Gold" onClick={() => { setCurrencyDetail("gold"); setPanel("currencies"); }} />
        {(isUnlocked(s, "bag", cats) || s.dust > 0) &&
          <Currency kind="dust" lang={lang} body={lang === "cs" ? cats.currencies?.find((c) => c.id === "dust")?.descCs : cats.currencies?.find((c) => c.id === "dust")?.descEn} value={s.dust} label="Prach / Dust" onClick={() => { setCurrencyDetail("dust"); setPanel("currencies"); }} />}
        {(isUnlocked(s, "shop", cats) || s.crystals > 0) &&
          <Currency kind="crystals" lang={lang} body={lang === "cs" ? cats.currencies?.find((c) => c.id === "crystals")?.descCs : cats.currencies?.find((c) => c.id === "crystals")?.descEn} value={s.crystals} label="Krystaly / Crystals" onClick={() => { setCurrencyDetail("crystals"); setPanel("currencies"); }} />}
        {(isUnlocked(s, "constellation", cats) || s.shards > 0) &&
          <Currency kind="shards" lang={lang} body={lang === "cs" ? cats.currencies?.find((c) => c.id === "shards")?.descCs : cats.currencies?.find((c) => c.id === "shards")?.descEn} value={s.shards} label="Střepy času / Time shards" onClick={() => { setCurrencyDetail("shards"); setPanel("currencies"); }} />}
        {(isUnlocked(s, "tower", cats) || s.echoShards > 0) &&
          <Currency kind="echoShards" lang={lang} body={lang === "cs" ? cats.currencies?.find((c) => c.id === "echoShards")?.descCs : cats.currencies?.find((c) => c.id === "echoShards")?.descEn} value={s.echoShards} label="Střepy ozvěn / Echo shards" onClick={() => { setCurrencyDetail("echoShards"); setPanel("currencies"); }} />}
        {(isUnlocked(s, "clickTree", cats) || s.clickTree.sparks > 0) &&
          <Currency kind="sparks" lang={lang} body={lang === "cs" ? cats.currencies?.find((c) => c.id === "sparks")?.descCs : cats.currencies?.find((c) => c.id === "sparks")?.descEn} value={s.clickTree.sparks} label={t(lang, "sparks") + " – " + t(lang, "clickTree")} onClick={() => { setCurrencyDetail("sparks"); setPanel("currencies"); }} />}
        {s.workshop.essence > 0 &&
          <Currency kind="essence" lang={lang} body={lang === "cs" ? cats.currencies?.find((c) => c.id === "essence")?.descCs : cats.currencies?.find((c) => c.id === "essence")?.descEn} value={s.workshop.essence} label={lang === "cs" ? "Esence schopností – dílna" : "Ability essence – workshop"} onClick={() => { setCurrencyDetail("essence"); setPanel("currencies"); }} />}
        {s.cores > 0 && <Currency kind="cores" lang={lang} body={lang === "cs" ? cats.currencies?.find((c) => c.id === "cores")?.descCs : cats.currencies?.find((c) => c.id === "cores")?.descEn} value={s.cores} label="Sluneční jádra / Solar cores" onClick={() => { setCurrencyDetail("cores"); setPanel("currencies"); }} />}
        {(s.dawnCrystals > 0 || s.dawnbreaks > 0) &&
          <Currency kind="dawnCrystals" lang={lang} body={lang === "cs" ? cats.currencies?.find((c) => c.id === "dawnCrystals")?.descCs : cats.currencies?.find((c) => c.id === "dawnCrystals")?.descEn} value={s.dawnCrystals} label="Úsvitné krystaly / Dawn crystals" onClick={() => { setCurrencyDetail("dawnCrystals"); setPanel("currencies"); }} />}
        </div>
        <span data-ui-id="hud-tools" style={uiStyle(uiLayout, "hud-tools", uiEditMode, uiSelected)}
          className="ml-auto flex items-center gap-0.5 rounded-2xl border border-[#1E2F42] bg-[#0A1119]/80 px-1"
          role="group"
          aria-label={lang === "cs" ? "Nástroje" : "Tools"}>
          <TipWrap lang={lang} className="inline-flex" tip={{
            title: lang === "cs" ? "Mapa světa" : "World map",
            body: uiDesc(uiLayout, "tool-map", lang, lang === "cs" ? "Cesta 12 zón a lokace. Zvol další cestu." : "Path of 12 zones and locations. Choose your next path."),
          }}>
          <button type="button" aria-label={lang === "cs" ? "Mapa světa" : "World map"}
            data-ui-id="tool-map" style={uiStyle(uiLayout, "tool-map", uiEditMode, uiSelected)}
            className="ui-btn relative flex min-h-[44px] min-w-[48px] flex-col items-center justify-center rounded-xl px-1 py-0.5"
            onClick={() => setPanel("worldmap")}>
            <PixelSprite kind="icon:map" seed={hashSeed("map")} size={20} alt="" />
            <span className="text-[9px] font-black leading-tight text-[#93A7BA]">{uiLabel(uiLayout, "tool-map", lang, lang === "cs" ? "Mapa" : "Map")}</span>
          </button>
          </TipWrap>
          <TipWrap lang={lang} className="inline-flex" tip={{
            title: lang === "cs" ? "Chat hráčů" : "Player chat",
            body: backend.standalone
              ? (lang === "cs" ? "Chat funguje jen v online verzi hry." : "Chat works only in the online version.")
              : (lang === "cs" ? "Sdílený chat všech online hráčů." : "Shared chat of all online players."),
            statusLine: chat.unread > 0 ? `${chat.unread} ${lang === "cs" ? "nových zpráv" : "new messages"}` : undefined,
            statusTone: "ok",
          }}>
          <button type="button"
            aria-label={`${lang === "cs" ? "Chat hráčů" : "Player chat"}${chat.unread > 0 ? ` – ${chat.unread} ${lang === "cs" ? "nových zpráv" : "new messages"}` : ""}`}
            data-ui-id="tool-chat" style={uiStyle(uiLayout, "tool-chat", uiEditMode, uiSelected)}
            className="ui-btn relative flex min-h-[44px] min-w-[48px] flex-col items-center justify-center rounded-xl px-1 py-0.5"
            onClick={() => setChatOpen(true)}>
            <PixelSprite kind="icon:chat" seed={hashSeed("chat")} size={20} alt="" />
            <span className="text-[9px] font-black leading-tight text-[#93A7BA]">{uiLabel(uiLayout, "tool-chat", lang, "Chat")}</span>
            {chat.unread > 0 && (
              <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#F06B78] px-0.5 text-[9px] font-black leading-none text-white" aria-hidden="true">
                {Math.min(99, chat.unread)}
              </span>
            )}
          </button>
          </TipWrap>
          <TipWrap lang={lang} className="inline-flex" tip={{
            title: lang === "cs" ? "Editor mód" : "Editor mode",
            body: uiDesc(uiLayout, "tool-editor", lang, lang === "cs"
              ? "Jedno tlačítko: klikni na jakýkoliv prvek hry a ihned se otevře jeho nastavení včetně grafického assetu. V banneru přepneš na UI vrstvu (velikost, popis a umístění prvků)."
              : "One button: click any game element and its settings open at once, graphic asset included. The banner switches to the UI layer (element size, text and placement)."),
            statusLine: editorMode ? (lang === "cs" ? "Editor mód je zapnutý" : "Editor mode is on") : undefined,
            statusTone: "ok",
          }}>
          <button type="button" aria-pressed={editorMode}
            aria-label={lang === "cs" ? "Editor mód" : "Editor mode"}
            data-ui-id="tool-editor" style={uiStyle(uiLayout, "tool-editor", uiEditMode, uiSelected)}
            className={`ui-btn relative flex min-h-[44px] min-w-[48px] flex-col items-center justify-center rounded-xl px-1 py-0.5 ${editorMode ? "bg-[#F2B84B]" : ""}`}
            onClick={() => { if (editorMode) discardUiEdit(); setEditorMode(!editorMode); setEditorTarget(null); }}>
            <PixelSprite kind="icon:editor" seed={hashSeed("editor")} size={20} alt="" />
            <span className={`text-[9px] font-black leading-tight ${editorMode ? "text-[#241A02]" : "text-[#93A7BA]"}`}>{uiLabel(uiLayout, "tool-editor", lang, "Editor")}</span>
          </button>
          </TipWrap>
          <TipWrap lang={lang} className="inline-flex" tip={{
            title: t(lang, "wiki"),
            body: uiDesc(uiLayout, "tool-wiki", lang, lang === "cs" ? "Wiki všech prvků hry: schopnosti, předměty, zóny, systémy." : "Wiki of all game elements: abilities, items, zones, systems."),
          }}>
          <button type="button"
            aria-label={t(lang, "wiki")}
            data-ui-id="tool-wiki" style={uiStyle(uiLayout, "tool-wiki", uiEditMode, uiSelected)}
            className="ui-btn relative flex min-h-[44px] min-w-[48px] flex-col items-center justify-center rounded-xl px-1 py-0.5"
            onClick={() => { setWebTab("wiki"); setPanel("web"); }}>
            <PixelSprite kind="icon:wiki" seed={hashSeed("wiki")} size={20} alt="" />
            <span className="text-[9px] font-black leading-tight text-[#93A7BA]">{uiLabel(uiLayout, "tool-wiki", lang, "Wiki")}</span>
          </button>
          </TipWrap>
          <TipWrap lang={lang} className="inline-flex" tip={{
            title: t(lang, "web"),
            body: uiDesc(uiLayout, "tool-web", lang, lang === "cs" ? "Web hry, wiki všech prvků, ovládání a rekordy." : "Game website, wiki of all elements, controls and records."),
            statusLine: onlineCount !== null ? `${onlineCount} ${t(lang, "onlineNow")}` : undefined,
            statusTone: "ok",
          }}>
          <button type="button"
            aria-label={`${t(lang, "web")}${onlineCount !== null ? ` – ${onlineCount} ${t(lang, "onlineNow")}` : ""}`}
            data-ui-id="tool-web" style={uiStyle(uiLayout, "tool-web", uiEditMode, uiSelected)}
            className="ui-btn relative flex min-h-[44px] min-w-[48px] flex-col items-center justify-center rounded-xl px-1 py-0.5"
            onClick={() => { setWebTab("overview"); setPanel("web"); }}>
            <PixelSprite kind="icon:web" seed={hashSeed("web")} size={20} alt="" />
            <span className="text-[9px] font-black leading-tight text-[#93A7BA]">{uiLabel(uiLayout, "tool-web", lang, "Web")}</span>
            {onlineCount !== null && onlineCount > 0 && (
              <span className="absolute -right-0.5 -top-0.5 flex h-3.5 min-w-3.5 items-center justify-center rounded-full bg-[#62D6A4] px-0.5 text-[8.5px] font-black leading-none text-[#08131B]" aria-hidden="true">
                {onlineCount}
              </span>
            )}
          </button>
          </TipWrap>
        </span>
      </header>

      {editorMode && (
        <div data-editor-ui="" role="status"
          className="z-30 flex items-center gap-2 border-y-2 border-[#F2B84B] bg-[#2B1E0E] px-2 py-1">
          <PixelSprite kind="icon:editor" seed={hashSeed("editor")} size={22} alt="" />
          <span className="min-w-0 flex-1 truncate text-[12px] font-black text-[#F6D488]">
            {uiEditMode
              ? (lang === "cs"
                ? "UI VRSTVA – táhni prvky, měň velikost a popisky"
                : "UI LAYER – drag elements, resize and relabel them")
              : (lang === "cs"
                ? "EDITOR MÓD – klikni na prvek hry a uprav ho"
                : "EDITOR MODE – click a game element to edit it")}
          </span>
          <button type="button" aria-pressed={uiEditMode}
            aria-label={lang === "cs" ? "UI vrstva: velikost, popis a umístění prvků" : "UI layer: element size, text and placement"}
            className={`ui-btn min-h-[44px] rounded-xl border-2 px-3 text-[12px] font-black ${uiEditMode ? "border-[#43DCC2] bg-[#173A3A] text-[#8FF0DC]" : "border-[#F2B84B] bg-[#131E2B] text-[#F6D488]"}`}
            onClick={() => (uiEditMode ? discardUiEdit() : startUiEdit())}>
            {lang === "cs" ? "UI vrstva" : "UI layer"}
          </button>
          <button type="button"
            aria-label={lang === "cs" ? "Otevřít katalog editoru" : "Open the editor catalog"}
            className="ui-btn min-h-[44px] rounded-xl border-2 border-[#F2B84B] bg-[#131E2B] px-3 text-[12px] font-black text-[#F6D488]"
            onClick={() => setPanel("editor")}>
            {lang === "cs" ? "Katalog" : "Catalog"}
          </button>
          <button type="button"
            aria-label={lang === "cs" ? "Ukončit Editor mód" : "Exit Editor mode"}
            className="ui-btn min-h-[44px] rounded-xl border-2 border-[#43DCC2] bg-[#173A3A] px-3 text-[12px] font-black text-[#8FF0DC]"
            onClick={() => { discardUiEdit(); setEditorMode(false); setEditorTarget(null); }}>
            {lang === "cs" ? "Hotovo" : "Done"}
          </button>
        </div>
      )}
      <div data-ui-id="hud-zone-strip" style={uiStyle(uiLayout, "hud-zone-strip", uiEditMode, uiSelected)}
        className="zone-strip z-20 flex items-center gap-1 px-1.5 pb-0.5"
        role="group" aria-label={uiLabel(uiLayout, "hud-zone-strip", lang, lang === "cs" ? "Herní přehled" : "Game overview")}>
        <TipWrap lang={lang} className="inline-flex" tip={{
          title: `${t(lang, "zone")} ${s.zone}: ${lang === "cs" ? (zoneCat?.nameCs ?? zoneDef.cs) : (zoneCat?.nameEn ?? zoneDef.en)}`,
          body: lang === "cs" ? zoneCat?.descCs : zoneCat?.descEn,
          reqs: [{ kind: "zone", amount: s.zone, owned: s.highestZone }],
          statusLine: `${s.killsInZone}/10 ${t(lang, "progressToBoss")}`,
        }}>
        <button type="button" aria-label={`${t(lang, "zone")} ${s.zone}: ${lang === "cs" ? (zoneCat?.nameCs ?? zoneDef.cs) : (zoneCat?.nameEn ?? zoneDef.en)}`}
          data-editor={`zones:${zoneDef.id}`}
          className="ui-btn flex min-h-[44px] items-center px-0.5"
          onClick={() => setZoneDetail(true)}>
          <span className="flex items-center gap-1.5 rounded-full border border-[#1E2F42] bg-black/35 py-px pl-0.5 pr-2">
          <PixelSprite kind={"zone:" + zoneDef.id} seed={zoneCat?.seed ?? hashSeed(zoneDef.id)} size={20} alt="" />
          <span className="text-[12px] font-black">{modeUi === "tower" ? s.tower.floor : s.zone}</span>
          <span className="hidden max-w-[180px] truncate text-[11px] font-bold text-[#B8C5D1] sm:block">
            {modeUi === "tower" ? t(lang, "tower") : (lang === "cs" ? (zoneCat?.nameCs ?? zoneDef.cs) : (zoneCat?.nameEn ?? zoneDef.en))}
          </span>
          </span>
        </button>
        </TipWrap>
        {s.difficulty === "hardcore" && (
          <TipWrap lang={lang} className="inline-flex" tip={{
            title: `${t(lang, "difficulty")}: ${t(lang, "hardcore")}`,
            body: t(lang, "hardcoreDesc"),
          }}>
          <button type="button" aria-label={`${t(lang, "difficulty")}: ${t(lang, "hardcore")}`}
            className="ui-btn flex min-h-[44px] items-center px-0.5"
            onClick={() => setPanel("settings")}>
            <span className="flex items-center gap-1 rounded-full bg-[#5c2432] py-0.5 pl-0.5 pr-2">
            <PixelSprite kind="boss:0" seed={hashSeed("hardcore")} size={20} alt="" />
            <span className="text-[11px] font-black text-[#F2A7B5]">HC</span>
            </span>
          </button>
          </TipWrap>
        )}
        {modeUi === "zone" && (
          <span className="flex items-center gap-1" aria-label={`${s.killsInZone}/10 ${t(lang, "progressToBoss")}`}>
            {Array.from({ length: 10 }, (_, i) => (
              <span key={i} className="inline-block h-2 w-2 rounded-[2px]"
                style={{ background: i < s.killsInZone ? "#43DCC2" : "#26384A" }} />
            ))}
            {enemy?.isBoss && <span className="text-[11px] font-black text-[#F2B84B]">★</span>}
          </span>
        )}
        {modeUi !== "zone" && (
          <span className="flex items-center gap-1.5 rounded-full bg-[#173A3A] py-0.5 pl-1 pr-1">
            <PixelSprite kind={modeUi === "tower" ? "icon:tower" : "icon:challenge"} seed={11} size={20} alt="" />
            <span className="text-[11px] font-black text-[#8FF0DC]">
              {modeUi === "tower"
                ? `${t(lang, "floor")} ${s.tower.floor}`
                : `${Math.max(0, Math.ceil(challengeRef.current.remainSec))}s`}
            </span>
            <button type="button" aria-label={t(lang, "leaveTower")} title={t(lang, "leaveTower")}
              className="ui-btn flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full bg-[#5c2432] px-2 text-[11px] font-black text-white"
              onClick={() => {
                modeRef.current = "zone";
                setModeUi("zone");
                spawnEnemy(stateRef.current);
              }}>✕</button>
          </span>
        )}
        {mutation && modeUi === "zone" && (
          <TipWrap lang={lang} className="inline-flex" tip={{
            title: `${t(lang, "mutation")}: ${lang === "cs" ? mutation.cs : mutation.en}`,
            body: lang === "cs" ? mutation.descCs : mutation.descEn,
          }}>
          <button type="button" aria-label={`${t(lang, "mutation")}: ${lang === "cs" ? mutation.cs : mutation.en}`}
            className="ui-btn flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full bg-[#5c2432] p-1" onClick={() => setZoneDetail(true)}>
            <PixelSprite kind="fx:crit" seed={hashSeed(mutation.id)} size={18} alt="" />
          </button>
          </TipWrap>
        )}
        {dailyRef.current.active && (
          <span className="rounded-full bg-[#F2B84B] px-2 py-0.5 text-[10px] font-black text-[#241A02]">
            {Math.max(0, Math.ceil(dailyRef.current.remainSec))}s · {fmt(dailyRef.current.damage)}
          </span>
        )}
        <TipWrap lang={lang} className="ml-auto inline-flex" tip={{
          title: `${t(lang, "events")}: ${lang === "cs" ? (weeklyEvCat?.nameCs ?? weeklyEv.cs) : (weeklyEvCat?.nameEn ?? weeklyEv.en)}`,
          body: lang === "cs" ? (weeklyEvCat?.descCs ?? weeklyEv.descCs) : (weeklyEvCat?.descEn ?? weeklyEv.descEn),
          statusLine: isUnlocked(s, "events", cats) ? undefined : t(lang, "locked"),
          statusTone: "bad",
        }}>
        <button type="button"
          aria-label={`${t(lang, "events")}: ${lang === "cs" ? (weeklyEvCat?.nameCs ?? weeklyEv.cs) : (weeklyEvCat?.nameEn ?? weeklyEv.en)}${isUnlocked(s, "events", cats) ? "" : ` – ${t(lang, "locked")}`}`}
          data-editor={`events:${weeklyEv.id}`}
          className="ui-btn relative flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full p-0.5"
          style={{ opacity: isUnlocked(s, "events", cats) ? 1 : 0.55 }}
          onClick={() => openPanelGuard("events")}>
          <PixelSprite kind={"event:" + weeklyEv.id} seed={weeklyEvCat?.seed ?? hashSeed(weeklyEv.id)} size={22} alt="" />
          {!isUnlocked(s, "events", cats) && (
            <span className="absolute -bottom-1 -right-1 text-[10px] leading-none" aria-hidden="true">🔒</span>
          )}
        </button>
        </TipWrap>
        <TipWrap lang={lang} className="inline-flex" tip={{
          title: t(lang, "expeditions"),
          body: lang === "cs" ? "Vysílej ozvěny pro odměny. Běží jen při aktivní hře." : "Send echoes for rewards. They run only while the game is active.",
          statusLine: s.expeditions.some((r) => expeditionReady(r)) ? t(lang, "expeditionReady")
            : s.expeditions.length ? `${s.expeditions.length} ${t(lang, "expeditionRunning")}`
            : isUnlocked(s, "expeditions", cats) ? undefined : t(lang, "locked"),
          statusTone: s.expeditions.some((r) => expeditionReady(r)) ? "ok" : "info",
        }}>
        <button type="button"
          aria-label={`${t(lang, "expeditions")}${s.expeditions.some((r) => expeditionReady(r)) ? ` – ${t(lang, "expeditionReady")}` : s.expeditions.length ? ` – ${s.expeditions.length}` : ""}${isUnlocked(s, "expeditions", cats) ? "" : ` – ${t(lang, "locked")}`}`}
          className="ui-btn relative flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full p-0.5"
          style={{ opacity: isUnlocked(s, "expeditions", cats) ? 1 : 0.55 }}
          onClick={() => openPanelGuard("expeditions")}>
          <PixelSprite kind="icon:expedition" seed={hashSeed("expeditions")} size={22} alt="" />
          {s.expeditions.some((r) => expeditionReady(r)) ? (
            <span className="absolute -bottom-1 -right-1 rounded-full bg-[#43DCC2] px-1 text-[9px] font-black leading-tight text-[#08131B]" aria-hidden="true">✓</span>
          ) : s.expeditions.length > 0 ? (
            <span className="absolute -bottom-1 -right-1 rounded-full bg-[#F2B84B] px-1 text-[9px] font-black leading-tight text-[#241A02]" aria-hidden="true">{s.expeditions.length}</span>
          ) : !isUnlocked(s, "expeditions", cats) ? (
            <span className="absolute -bottom-1 -right-1 text-[10px] leading-none" aria-hidden="true">🔒</span>
          ) : null}
        </button>
        </TipWrap>
        <TipWrap lang={lang} className="inline-flex" tip={{
          title: t(lang, "halls"),
          body: lang === "cs" ? "Věž ozvěn, výzvy ozvěn a tituly." : "Echo tower, echo challenges and titles.",
          statusLine: isUnlocked(s, "tower", cats) ? `${t(lang, "bestFloor")}: ${s.tower.best}` : t(lang, "locked"),
          statusTone: isUnlocked(s, "tower", cats) ? "info" : "bad",
        }}>
        <button type="button"
          aria-label={isUnlocked(s, "tower", cats) ? t(lang, "halls") : `${t(lang, "halls")} – ${t(lang, "locked")}`}
          className="ui-btn relative flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full p-0.5"
          style={{ opacity: isUnlocked(s, "tower", cats) ? 1 : 0.55 }}
          onClick={() => openPanelGuard("tower")}>
          <PixelSprite kind="icon:tower" seed={11} size={22} alt="" />
          {!isUnlocked(s, "tower", cats) && (
            <span className="absolute -bottom-1 -right-1 text-[10px] leading-none" aria-hidden="true">🔒</span>
          )}
        </button>
        </TipWrap>
      </div>

      {/* ===== aréna ===== */}
      <main
        className={`relative z-10 min-h-0 flex-1 overflow-hidden${panel ? " invisible" : ""}${shakeRef.current.until > nowMs && s.settings.screenShake && !s.settings.reducedMotion ? " arena-shake" : ""}${hitstopUntilRef.current > nowMs && s.settings.hitstop && !s.settings.reducedMotion ? " hitstop-freeze" : ""}`}
        style={{ "--shake": `${shakeRef.current.amount}px` } as React.CSSProperties}>
        <ZoneBackground zoneIdx={s.zone - 1} />
        {s.settings.fx && (
          <ArenaShaderFx accent={zoneDef.accent} intensity={s.settings.fxIntensity}
            reduced={s.settings.fxReduced || s.settings.reducedMotion}
            active={!panel} />
        )}
        {/* živá aréna: mlha, paprsek, vznášející se částice a tráva */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-[1] overflow-hidden">
          {/* paprsek + mlha jsou v GPU shaderu (arena-shader.tsx) – žádné blur přes scénu */}
          {Array.from({ length: s.settings.fxReduced || s.settings.reducedMotion ? 4 : Math.round(8 * s.settings.fxIntensity) }, (_, i) => {
            const seed = hashSeed("mote-" + s.zone + "-" + i);
            return (
              <span key={i} className="arena-mote absolute rounded-[2px]"
                style={{
                  left: `${4 + (seed % 92)}%`,
                  bottom: `${12 + (seed % 48)}%`,
                  width: 3 + (seed % 3), height: 3 + (seed % 3),
                  background: zoneDef.accent,
                  boxShadow: `0 0 7px ${zoneDef.accent}`,
                  animationDelay: `${-(seed % 700) / 100}s`,
                  "--mote-x": `${(seed % 41) - 20}px`,
                  "--mote-dur": `${5.5 + (seed % 45) / 10}s`,
                  "--mote-opacity": 0.32 + (seed % 40) / 100,
                } as React.CSSProperties} />
            );
          })}
          {Array.from({ length: 18 }, (_, i) => {
            const seed = hashSeed("grass-" + s.zone + "-" + i);
            return (
              <span key={"g" + i} className="arena-grass absolute bottom-0 w-[3px] rounded-t-full bg-black/55"
                style={{
                  left: `${2 + i * 5.4 + (seed % 3)}%`,
                  height: 12 + (seed % 22),
                  animationDelay: `${-(seed % 280) / 100}s`,
                }} />
            );
          })}
        </div>
        {heroHp / Math.max(1, d.maxHp) < 0.3 && modeUi !== "challenge" && (
          <div aria-hidden="true" className="low-hp-vignette pointer-events-none absolute inset-0 z-[15]" />
        )}
        {enemy && (enemy.isBoss || enemy.isElite || dailyRef.current.active || modeUi !== "zone") &&
          timersRef.current.enemy >= 0.78 && (
          <div aria-hidden="true"
            className="telegraph-ring pointer-events-none absolute z-[5] rounded-[50%]"
            style={{
              left: modeUi === "challenge" ? "30%" : "3%",
              bottom: "8%",
              width: heroSize * 1.5, height: Math.max(36, heroSize * 0.34),
            }}>
            <span className="absolute -top-7 left-1/2 -translate-x-1/2 text-[20px] font-black text-[#F06B78] drop-shadow-[0_2px_0_#000]">!</span>
          </div>
        )}

        {/* hrdina */}
        <div className="absolute" data-editor={`classes:${s.classId}`}
          data-ui-id="arena-hero"
          style={{ left: "3%", bottom: "10%", width: heroSize,
            ...uiStyle(uiLayout, "arena-hero", uiEditMode, uiSelected) }}>
          <div className="relative z-20 mx-auto" style={{ width: Math.min(190, Math.max(132, heroSize * 0.62)), marginBottom: -heroSize * 0.10 }}>
            <Nameplate
              name={`${lang === "cs" ? CLASS_DEFS.find((c) => c.id === s.classId)?.cs : CLASS_DEFS.find((c) => c.id === s.classId)?.en} ${t(lang, "level")} ${s.level}`}
              hp={heroHp} maxHp={d.maxHp} phase={timersRef.current.hero}
              interval={d.interval} color="#62D6A4" lang={lang}
              scale={plateScale} opacity={plateOpacity} show={showPlates} />
          </div>
          <div className={`relative z-10 mx-auto w-fit ${nowMs - animRef.current.heroAt < 500 && modeUi !== "challenge" ? "attacking" : animRef.current.heroCastUntil > nowMs && modeUi !== "challenge" ? "cast-pose" : timersRef.current.hero >= 0.78 && modeUi !== "challenge" ? "windup" : "idle-bob"} ${nowMs - animRef.current.heroHitAt < 300 ? "hit-flash" : ""}`}
            style={{ opacity: modeUi === "challenge" ? 0.45 : 1 }}>
            <CharacterDoll s={s} lang={lang} size={heroSize} />
          </div>
          <div className="mx-auto h-2 rounded-full bg-black/45" style={{ width: heroSize * 0.72 }} />
          <div className="mt-1"><Bar value={s.xp} max={xpForLevel(s.level)} color="#9B79D8" h={5} /></div>
        </div>

        {/* ozvěny */}
        {activeEchoes.map((echo, i) => {
          const cls = CLASS_DEFS.find((c) => c.id === echo.classId) ?? CLASS_DEFS[0]!;
          const maxEchoHp = echo.power * 10 * (1 + echo.level * 0.2) * d.echoHpMult;
          const echoHp = (tankDownRef.current[echo.id] ?? 0) > 0
            ? 0 : echoHpRef.current[echo.id] ?? maxEchoHp;
          return (
            <div key={echo.id} className="absolute" style={{ left: `${16 + i * 9}%`, bottom: "10%", width: echoSize }}>
              <div className="relative z-20 mx-auto" style={{ width: Math.min(150, Math.max(84, echoSize * 0.8)) }}>
                <Nameplate
                  name={`${lang === "cs" ? cls.cs : cls.en} ·${echo.level}`}
                  hp={echoHp} maxHp={maxEchoHp}
                  phase={timersRef.current.echoes[echo.id] ?? 0}
                  interval={echoInterval(echo)} color="#43DCC2" lang={lang}
                  scale={plateScale * 0.85} opacity={plateOpacity}
                  show={showPlates} nameColor="#8FF0DC" />
              </div>
              <div className={`relative z-10 mx-auto w-fit opacity-90 ${nowMs - (animRef.current.echoes[echo.id] ?? 0) < 500 ? "attacking" : (animRef.current.echoCastUntil[echo.id] ?? 0) > nowMs ? "cast-pose" : (timersRef.current.echoes[echo.id] ?? 0) >= 0.78 ? "windup" : "idle-bob"}`}
                style={{ filter: "drop-shadow(0 0 6px rgba(67,220,194,0.55))" }}>
                <HeroSprite size={echoSize} alt={lang === "cs" ? cls.cs : cls.en}
                  look={{
                    appearance: appearanceFromSeed(echo.seed), classId: echo.classId,
                    abilityLevels: [1, 1, 0, 0],
                    equipped: {
                      weapon: previewStarterItem("weapon", STARTER_COMBOS[echo.classId]?.weaponBase ?? 0),
                      gem: previewStarterItem("gem", STARTER_COMBOS[echo.classId]?.gemIdx ?? 0),
                    },
                  }} />
              </div>
              <div className="mx-auto h-1.5 rounded-full bg-black/45" style={{ width: echoSize * 0.72 }} />
            </div>
          );
        })}

        {/* mazlíček po boku hrdiny – vlastní timer a efekt */}
        {activePet && modeUi !== "challenge" && (
          <TipWrap lang={lang} longPress={false} className="absolute" style={{ left: "3.5%", bottom: "1.5%", width: Math.max(52, petSize), ...uiStyle(uiLayout, "arena-pet", uiEditMode, uiSelected) }} tip={{
            title: `${t(lang, "pets")}: ${lang === "cs" ? activePet.cs : activePet.en}`,
            body: lang === "cs" ? activePet.descCs : activePet.descEn,
            statusLine: `${t(lang, "level")} ${petLevel(s, activePet.id)}`,
          }}>
          <button type="button" data-ui-id="arena-pet"
            aria-label={`${uiLabel(uiLayout, "arena-pet", lang, t(lang, "pets"))}: ${lang === "cs" ? activePet.cs : activePet.en} · ${t(lang, "level")} ${petLevel(s, activePet.id)}`}
            className="ui-btn block min-h-[44px] w-full text-center"
            onClick={() => openPanelGuard("pets")}>
            <div className="mb-0.5 truncate text-[9px] font-black text-[#F6D488] drop-shadow-[0_1px_0_#000]">
              {lang === "cs" ? activePet.cs : activePet.en} ·{petLevel(s, activePet.id)}
              {showPlates && (
                <span className="text-[#8FF0DC]"> ⚔ {Math.max(0, (1 - Math.min(1, timersRef.current.pet)) * petInterval(s, activePet)).toFixed(1).replace(".", lang === "cs" ? "," : ".")} s</span>
              )}
            </div>
            <ChargeBar phase={timersRef.current.pet} color="#F2B84B" h={5} />
            <div className={`relative z-10 mx-auto w-fit ${nowMs - animRef.current.petAt < 500 ? "attacking" : animRef.current.petCastUntil > nowMs ? "cast-pose" : timersRef.current.pet >= 0.78 ? "windup" : "idle-bob"}`}>
              <PixelSprite kind={"pet:" + activePet.id}
                seed={cats.pets?.find((x) => x.id === activePet.id)?.seed ?? hashSeed(activePet.id)}
                size={petSize} alt={lang === "cs" ? activePet.cs : activePet.en} />
            </div>
            <div className="mx-auto h-1.5 w-10 rounded-full bg-black/45" />
          </button>
          </TipWrap>
        )}

        {/* nepřítel – klepnutí dává clicker poškození a nabíjí combo */}
        {enemy && (
          <button
            type="button" data-tut="enemy" data-editor={enemy.editorId}
            aria-label={(lang === "cs" ? enemy.nameCs : enemy.nameEn) + " – " + t(lang, "tapHint")}
            title={`${lang === "cs" ? enemy.nameCs : enemy.nameEn} · ${t(lang, "hp")} ${fmt(Math.max(0, enemy.hp))}/${fmt(enemy.maxHp)} · ${t(lang, "tapHint")}`}
            data-ui-id="arena-enemy"
            className="absolute text-center"
            style={{ right: "3%", bottom: "10%", width: enemy.isBoss ? bossSize : enemySize,
              ...uiStyle(uiLayout, "arena-enemy", uiEditMode, uiSelected) }}
            onClick={tapEnemy}
            {...longPressProps(() => setEnemyDetail(true))}
          >
            <div className="relative z-20 mx-auto" style={{ width: Math.min(210, Math.max(140, (enemy.isBoss ? bossSize : enemySize) * 0.62)), marginBottom: -(enemy.isBoss ? bossSize : enemySize) * 0.14 }}>
            <Nameplate
              name={`${enemy.isBoss ? "★ " : enemy.isElite ? "◆ " : enemy.special ? "✦ " : ""}${lang === "cs" ? enemy.nameCs : enemy.nameEn}`}
              hp={enemy.hp} maxHp={enemy.maxHp} phase={timersRef.current.enemy}
              interval={enemy.interval *
                (enemyStatusOn(statusRef.current.slowUntil) ? 1 + statusRef.current.slowPct : 1)}
              color="#F06B78" lang={lang}
              scale={plateScale * (enemy.isBoss ? 1.1 : 1)}
              opacity={plateOpacity} show={showPlates}
              nameColor={enemy.isBoss ? "#F2B84B" : enemy.isElite ? "#F0A58F" : enemy.special ? "#F3CB68" : "#fff"} />
            </div>
            <div className="relative mx-auto w-fit">
              <span className={`relative z-10 block ${nowMs - enemy.spawnedAt < 520 ? "spawn-in" : nowMs - animRef.current.enemyAt < 500 ? "attacking-left" : animRef.current.enemyCastUntil > nowMs ? "cast-pose-left" : timersRef.current.enemy >= 0.78 ? "windup-left" : "idle-bob"} ${nowMs - animRef.current.hitAt < 300 ? "hit-flash" : ""}`}>
                <PixelSprite kind={enemy.kind} seed={enemy.seed} size={enemy.isBoss ? bossSize : enemySize} flip
                  alt={lang === "cs" ? enemy.nameCs : enemy.nameEn} />
              </span>
            </div>
            <div className="mx-auto h-2 rounded-full bg-black/45" style={{ width: (enemy.isBoss ? bossSize : enemySize) * 0.72 }} />
          </button>
        )}

        {/* loot na zemi – stejný asset jako v batohu */}
        {groundLootRef.current && (() => {
          const item = groundLootRef.current.item;
          // Paprsek lootu = barva vzácnosti (2.7.0); běžný loot
          // žádný paprsek nemá, zlatá patří jen legendárním.
          const beam = item.rarity === "legendary" ? "#F2B84B"
            : item.rarity === "echo" ? "#43DCC2"
            : item.rarity === "epic" ? "#A98AF4"
            : item.rarity === "rare" ? "#63A8E8" : "";
          return (
            <div className="absolute z-10" style={{ right: "34%", bottom: "12%" }}>
              {beam && (
                <span aria-hidden="true" className="loot-beam absolute bottom-1 left-1/2 h-36 w-12"
                  style={{ "--beam": beam } as React.CSSProperties} />
              )}
              <div className="loot-bob relative">
                <PixelSprite kind={itemSpriteKind(item)}
                  seed={item.seed} size={44}
                  alt={itemDisplayName(item, lang)} />
              </div>
              <div className="mx-auto h-1.5 w-12 rounded-full bg-black/50" />
            </div>
          );
        })()}
        {deathGhostRef.current && deathGhostRef.current.until > nowMs && (
          <div aria-hidden="true" className="death-ghost pointer-events-none absolute z-[12]"
            style={{ right: "3%", bottom: "12%" }}>
            <PixelSprite kind={deathGhostRef.current.kind}
              seed={deathGhostRef.current.seed}
              size={deathGhostRef.current.isBoss ? bossSize : enemySize} flip alt="" />
          </div>
        )}
        {bossIntroRef.current && bossIntroRef.current.until > nowMs && (
          <div key={bossIntroRef.current.key} aria-hidden="true"
            className="boss-intro pointer-events-none absolute left-1/2 top-[13%] z-[25] -translate-x-1/2 whitespace-nowrap rounded-full border-2 border-[#F2B84B] bg-black/70 px-4 py-1.5 text-center shadow-[0_0_24px_rgba(242,184,75,0.45)]">
            <span className="block text-[9px] font-black tracking-[0.28em] text-[#F2B84B]">
              {lang === "cs" ? "BOSS" : "BOSS"}
            </span>
            <span className="block text-[17px] font-black leading-tight text-white">
              {lang === "cs" ? bossIntroRef.current.nameCs : bossIntroRef.current.nameEn}
            </span>
          </div>
        )}
        {flyersRef.current.map((f) => (
          <span key={f.id} aria-hidden="true"
            className="fly-to-hud pointer-events-none absolute z-[28]"
            style={{
              "--from-x": `${f.from.x}%`, "--from-y": `${f.from.y}%`,
              "--to-x": `${f.to.x}%`, "--to-y": `${f.to.y}%`,
              "--fly-dur": `${f.dur}s`,
            } as React.CSSProperties}>
            <PixelSprite kind={f.kind} seed={f.seed} size={34} alt="" />
          </span>
        ))}

        {/* FX vrstva: vlastní efekt každého útoku a schopnosti */}
        {!panel && (
          <FxLayer ref={fxRef} cats={cats} enabled={s.settings.fx}
            reduced={s.settings.fxReduced} intensity={s.settings.fxIntensity}
            reducedMotion={s.settings.reducedMotion} />
        )}

        {/* částice a čísla */}
        {!panel && floatersRef.current.map((f) => (
          <span key={f.id} className="floater"
            style={{ left: `${f.x}%`, top: `${f.y}%`, color: f.color, fontSize: f.size }}>
            {f.text}
          </span>
        ))}

        <TipWrap lang={lang} className="absolute bottom-1 left-2 z-10" tip={{
          title: `${t(lang, "dps")}: ${fmt(partyDps)}`,
          body: uiDesc(uiLayout, "hud-dps-combo", lang, lang === "cs"
            ? "Poškození celé družiny za sekundu. Klepnutí otevře detail zóny a comba."
            : "Whole party damage per second. Tap opens zone and combo detail."),
          statusLine: `${t(lang, "comboLevel")} ${combo.level} · ${comboPointsLabel} · ${t(lang, "clickMultiplier")} ×${combo.multiplier}${comboDecaying ? ` · −${comboDecay.decayPerSec}/s` : ""}`,
        }}>
        <button type="button" data-ui-id="hud-dps-combo"
          style={uiStyle(uiLayout, "hud-dps-combo", uiEditMode, uiSelected)}
          aria-label={`${uiLabel(uiLayout, "hud-dps-combo", lang, t(lang, "dps"))}: ${fmt(partyDps)} · ${t(lang, "comboLevel")} ${combo.level} · ${t(lang, "clickMultiplier")} ×${combo.multiplier}`}
          className="ui-btn flex min-h-[44px] items-center px-0.5"
          onClick={() => setZoneDetail(true)}>
          <span className="flex flex-col gap-0.5 rounded-2xl bg-black/35 px-1.5 py-1">
            <span className="flex items-center gap-1">
              <PixelSprite kind="icon:sword" seed={31} size={18} alt="" />
              <span className="text-[11px] font-black text-white/90">{fmt(partyDps)}</span>
              <span className="text-[11px] font-black text-[#43DCC2]">Lv{combo.level} ×{combo.multiplier}</span>
            </span>
            <span className="block h-[3px] w-full overflow-hidden rounded-full bg-[#1A2939]" aria-hidden="true">
              <span className="block h-full rounded-full bg-[#43DCC2] transition-[width] duration-150"
                style={{ width: `${combo.percent}%` }} />
            </span>
          </span>
        </button>
        </TipWrap>
      </main>

      {/* toast mimo arénu: vidět i s otevřeným panelem (1.0.1) */}
      {toast && (
        <div role="status" className="toast-in pointer-events-none absolute left-1/2 top-16 z-[60] max-w-[92%] -translate-x-1/2 rounded-full bg-[#131E2B]/95 px-3 py-1.5 text-center text-[12px] font-bold text-[#F6D488] shadow-lg">
          {toast}
        </div>
      )}

      {/* ===== spodní lišta: info | schopnosti | buffy (2.6.0).
          Combo je jen tenký proužek vlevo a u DPS pillu v aréně,
          uvolněné místo patří větším schopnostem s názvy. ===== */}
      <section className={`z-20 flex items-stretch gap-2 px-2 pb-1${panel ? " invisible" : ""}`}
        aria-label={t(lang, "abilities")}>
        <div data-ui-id="hud-bottom-info" style={uiStyle(uiLayout, "hud-bottom-info", uiEditMode, uiSelected)}
          className="hidden w-[212px] shrink-0 flex-col justify-center gap-1 md:flex">
          <button type="button"
            aria-label={`${t(lang, "dps")}: ${fmt(partyDps)} · ${enemy ? (lang === "cs" ? enemy.nameCs : enemy.nameEn) : ""} ${enemy ? Math.round(Math.max(0, enemy.hp) / Math.max(1, enemy.maxHp) * 100) + " %" : ""} · ${s.killsInZone}/10 ${t(lang, "progressToBoss")}`}
            className="ui-btn rounded-xl border border-[#26384A] bg-[#0D1420] px-2 py-1 text-left"
            onClick={() => setZoneDetail(true)}>
            <span className="flex items-center gap-1.5">
              <PixelSprite kind="icon:sword" seed={31} size={20} alt="" />
              <span className="text-[13px] font-black tabular-nums">{fmt(partyDps)}</span>
              <span className="text-[10px] font-black uppercase text-[#93A7BA]">DPS</span>
              <span className="ml-auto text-[11px] font-black tabular-nums text-[#8FF0DC]">
                {s.killsInZone}/10
              </span>
            </span>
            {enemy && (
              <span className="flex items-center gap-1.5 pt-0.5">
                <PixelSprite kind={enemy.kind} seed={enemy.seed} size={20} alt="" />
                <span className="min-w-0 flex-1 truncate text-[11px] font-bold text-[#B8C5D1]">
                  {lang === "cs" ? enemy.nameCs : enemy.nameEn}
                </span>
                <span className="text-[11px] font-black tabular-nums text-[#F0A58F]">
                  {Math.round(Math.max(0, enemy.hp) / Math.max(1, enemy.maxHp) * 100)} %
                </span>
              </span>
            )}
          </button>
          <TipWrap lang={lang} className="flex w-full" tip={{
            title: `${t(lang, "comboBar")} · ${t(lang, "comboLevel")} ${combo.level}`,
            body: lang === "cs"
              ? `Klepání dává Combo Points. Lv 10 = ${fmt(combo.maxPoints)} bodů. Po ${comboDecay.graceSec} s bez klepnutí body klesají ${comboDecay.decayPerSec} bodů/s.`
              : `Tapping grants Combo Points. Lv 10 = ${fmt(combo.maxPoints)} points. After ${comboDecay.graceSec}s without tapping, points decay by ${comboDecay.decayPerSec}/s.`,
            reqs: [{ kind: "sparks", amount: s.clickTree.sparks, owned: s.clickTree.sparks }],
            statusLine: `${comboPointsLabel} · ${t(lang, "clickMultiplier")} ×${Math.round(d.comboMultiplier * 10) / 10}${combo.max ? " · " + t(lang, "comboMax") : ""}${comboDecaying ? ` · −${comboDecay.decayPerSec} ${lang === "cs" ? "bodů/s" : "pts/s"}` : ""}`,
          }}>
          <button type="button" role="progressbar" aria-valuemin={0} aria-valuemax={100}
            aria-valuenow={combo.percent}
            data-editor={`comboLevels:combo-lv${Math.min(10, combo.level)}`}
            aria-label={`${t(lang, "comboBar")}: ${t(lang, "comboLevel")} ${combo.level} · ${comboPointsLabel} · ${t(lang, "clickMultiplier")} ×${Math.round(d.comboMultiplier * 10) / 10}${comboDecaying ? ` · −${comboDecay.decayPerSec}/s` : ""} · ${t(lang, "clickTree")}`}
            className="ui-btn flex min-h-[44px] w-full flex-col justify-center gap-1 rounded-xl border border-[#26384A] bg-[#0D1420] px-2 py-1 text-left"
            onClick={() => openPanelGuard("clickTree")}>
            <span className="flex items-center gap-1.5">
              <PixelSprite kind="icon:combo" seed={777} size={18} alt="" />
              <span className="whitespace-nowrap text-[11px] font-black text-[#8FF0DC]">
                Lv{combo.level} ×{Math.round(d.comboMultiplier * 10) / 10}
              </span>
              <span className="ml-auto flex shrink-0 items-center gap-0.5 whitespace-nowrap text-[11px] font-black tabular-nums text-[#F2B84B]">
                <PixelSprite kind="currency:sparks" seed={hashSeed("sparks")} size={16} alt="" />
                {fmt(s.clickTree.sparks)}
              </span>
            </span>
            <span className={`whitespace-nowrap text-[10.5px] font-black tabular-nums ${comboDecaying ? "text-[#F06B78]" : "text-[#93A7BA]"}`}>
              {comboPointsLabel.replace(" ", "\u00A0")}{comboDecaying ? ` · −${comboDecay.decayPerSec}/s` : ""}
            </span>
            <span className="block h-[4px] w-full overflow-hidden rounded-full bg-[#1A2939]" aria-hidden="true">
              <span className={`block h-full rounded-full transition-[width] duration-150 ${comboDecaying ? "bg-[#F06B78]" : "bg-[#43DCC2]"}`}
                style={{ width: `${combo.percent}%` }} />
            </span>
          </button>
          </TipWrap>
        </div>
        <div data-ui-id="hud-abilities" style={uiStyle(uiLayout, "hud-abilities", uiEditMode, uiSelected)}
          className="flex min-w-0 flex-1 items-stretch justify-center gap-2">
          {abilities.map((ab, abIdx) => {
            const cdLeft = timersRef.current.abilities[ab.id] ?? 0;
            const lvl = s.abilityLevels[ab.id] ?? 0;
            const locked = !isUnlocked(s, "ability" + abIdx, cats);
            return (
              <TipWrap key={ab.id} lang={lang} longPress={false} className="inline-flex" tip={{
                ...abilityTip(s, lang, ab),
                statusLine: locked ? t(lang, "locked")
                  : cdLeft > 0 ? `Cooldown ${cdLeft.toFixed(0)} s` : undefined,
                statusTone: locked ? "bad" : "info",
              }}>
              <div data-ui-id={`ability-slot-${abIdx}`}
                style={uiStyle(uiLayout, `ability-slot-${abIdx}`, uiEditMode, uiSelected)}
                className="flex w-[86px] flex-col items-center gap-0.5">
              <button
                type="button" data-tut={"ability" + abIdx}
                data-editor={ab.id.startsWith("custom-") ? undefined : `abilities:${ab.id}`}
                aria-label={(lang === "cs" ? ab.nameCs : ab.nameEn) +
                  ` – ${fmt(d.dmg * abilityMultAt(ab, lvl))} ${t(lang, "damage")} · CD ${ab.value2} s` +
                  (locked ? ` – ${t(lang, "locked")}` : cdLeft > 0 ? ` (${cdLeft.toFixed(0)}s)` : "")}
                className={`ability-btn ui-btn relative flex h-[64px] w-[64px] flex-col items-center justify-center gap-0 overflow-hidden rounded-xl border-2 px-0.5 py-1 ${!locked && cdLeft <= 0 ? "ability-ready border-[#43DCC2] bg-[#173A3A]" : "border-[#3B536A] bg-[#1A2939]"} ${!locked && cdLeft > 0 && cdLeft < 0.35 ? "cooldown-ready" : ""}`}
                style={{ opacity: locked ? 0.5 : 1 }}
                onClick={() => {
                  if (Date.now() - longPressFiredRef.current < 700) return;
                  if (locked) { setLockedDetail("ability" + abIdx); return; }
                  update((st) => {
                    if ((timersRef.current.abilities[ab.id] ?? 0) <= 0) {
                      timersRef.current.abilities[ab.id] = abilityCooldownSec(st, ab);
                      castAbility(st, ab);
                    }
                  });
                }}
                {...longPressProps(() => locked ? setLockedDetail("ability" + abIdx) : setAbilityDetail(ab))}
              >
                <PixelSprite kind={ab.kind} seed={ab.seed} size={46} alt="" />
                {lvl > 0 && (
                  <span className="absolute -right-1 -top-1 rounded-full bg-[#F2B84B] px-1 text-[9px] font-black text-[#241A02]">+{lvl}</span>
                )}
                {locked && (
                  <span className="absolute -bottom-1 -right-1 rounded-full bg-[#080D14] px-0.5 text-[11px] leading-none" aria-hidden="true">🔒</span>
                )}
                {!locked && cdLeft > 0 && (
                  <>
                    <span aria-hidden="true"
                      className="pointer-events-none absolute inset-0 rounded-xl"
                      style={{
                        background: `conic-gradient(from -90deg, rgba(5,9,16,0.42) ${Math.min(100, (cdLeft / Math.max(0.1, abilityCooldownSec(s, ab))) * 100)}%, rgba(5,9,16,0) 0)`,
                      }} />
                    <span aria-hidden="true"
                      className="absolute bottom-0.5 right-0.5 rounded-full bg-black/75 px-1.5 text-[12px] font-black leading-tight text-white">
                      {cdLeft.toFixed(0)}s
                    </span>
                  </>
                )}
              </button>
              <span className="line-clamp-2 min-h-[22px] w-full text-center text-[10px] font-black leading-[1.1] text-[#B8C5D1]">
                {uiLabel(uiLayout, `ability-slot-${abIdx}`, lang, lang === "cs" ? ab.nameCs : ab.nameEn)}
              </span>
              </div>
              </TipWrap>
            );
          })}
          <TipWrap lang={lang} longPress={false} className="inline-flex" tip={ultItem ? {
            ...abilityTip(s, lang, ultItem),
            statusLine: !ultUnlocked ? t(lang, "locked")
              : ultCdLeft > 0 ? `${t(lang, "ultCooldown")} ${Math.ceil(ultCdLeft)} s`
              : t(lang, "ultReady"),
            statusTone: !ultUnlocked ? "bad" : ultCdLeft > 0 ? "info" : "ok",
          } : {
            title: t(lang, "ult"),
            statusLine: t(lang, "locked"), statusTone: "bad",
          }}>
          <div data-ui-id="ability-ult"
            style={uiStyle(uiLayout, "ability-ult", uiEditMode, uiSelected)}
            className="flex w-[94px] flex-col items-center gap-0.5">
          <button
            type="button" data-tut="abilityUlt"
            data-editor={ultItem ? `abilities:${ultItem.id}` : undefined}
            aria-label={ultUnlocked
              ? `${ultItem ? (lang === "cs" ? ultItem.nameCs : ultItem.nameEn) : t(lang, "ult")} – ${fmt(d.dmg * (ultItem ? abilityMultAt(ultItem, s.abilityLevels[ultItem.id] ?? 0) : 6.5) * d.ultMult)} ${t(lang, "damage")} · CD ${Math.round(d.ultCooldown)} s – ${ultCdLeft > 0 ? `${t(lang, "ultCooldown")} ${Math.ceil(ultCdLeft)} s` : t(lang, "ultReady")}`
              : `${t(lang, "ult")} – ${t(lang, "locked")}`}
            className={`ability-btn ui-btn relative flex h-[64px] w-[72px] flex-col items-center justify-center gap-0 overflow-hidden rounded-xl border-2 px-0.5 py-1 font-black ${
              ultUnlocked && ultCdLeft <= 0
                ? "ult-ready border-[#F2B84B] bg-[#3a2f10] text-[#F6D488]"
                : "border-[#3B536A] bg-[#1A2939] text-[#93A7BA]"
            }`}
            style={{ opacity: ultUnlocked ? 1 : 0.5 }}
            onClick={castUlt}
            {...longPressProps(() => ultUnlocked && ultItem
              ? setAbilityDetail(ultItem) : setLockedDetail("ult"))}
          >
            <PixelSprite kind={"fx:fx-ult-" + s.classId} seed={777} size={46} alt="" />
            {ultItem && (s.abilityLevels[ultItem.id] ?? 0) > 0 && (
              <span className="absolute -right-1 -top-1 rounded-full bg-[#F2B84B] px-1 text-[9px] font-black text-[#241A02]">+{s.abilityLevels[ultItem.id]}</span>
            )}
            {ultUnlocked && ultCdLeft > 0 && (
              <>
                <span aria-hidden="true"
                  className="pointer-events-none absolute inset-0 rounded-xl"
                  style={{
                    background: `conic-gradient(from -90deg, rgba(5,9,16,0.42) ${Math.min(100, (ultCdLeft / Math.max(0.1, d.ultCooldown)) * 100)}%, rgba(5,9,16,0) 0)`,
                  }} />
                <span aria-hidden="true"
                  className="absolute bottom-0.5 right-0.5 rounded-full bg-black/75 px-1.5 text-[12px] font-black leading-tight text-white">
                  {Math.ceil(ultCdLeft)}s
                </span>
              </>
            )}
            {!ultUnlocked && (
              <span className="absolute -bottom-1 -right-1 rounded-full bg-[#080D14] px-0.5 text-[11px] leading-none" aria-hidden="true">🔒</span>
            )}
          </button>
          <span className="line-clamp-2 min-h-[22px] w-full text-center text-[10px] font-black leading-[1.1] text-[#F6D488]">
            {uiLabel(uiLayout, "ability-ult", lang, ultItem
              ? (lang === "cs" ? ultItem.nameCs : ultItem.nameEn)
                  .replace(/^Ultimátka:\s*/, "").replace(/^Ultimate:\s*/, "")
              : t(lang, "ult"))}
          </span>
          </div>
          </TipWrap>
        </div>
        <div data-ui-id="hud-buffs" style={uiStyle(uiLayout, "hud-buffs", uiEditMode, uiSelected)}
          className="hidden w-[168px] shrink-0 flex-col justify-center gap-1 lg:flex"
          aria-label={uiLabel(uiLayout, "hud-buffs", lang, lang === "cs" ? "Aktivní efekty" : "Active effects")}>
          {buffChips.length === 0 ? (
            <span className="rounded-xl border border-[#26384A] bg-[#0D1420] px-2 py-2 text-center text-[11px] font-bold text-[#5D6C7A]">
              {uiDesc(uiLayout, "hud-buffs", lang, lang === "cs" ? "Žádné aktivní buffy" : "No active buffs")}
            </span>
          ) : buffChips.slice(0, 4).map((chip) => (
            <span key={chip.label}
              className="status-chip truncate whitespace-nowrap rounded-full bg-black/60 px-2 py-1 text-center text-[11px] font-black"
              style={{ color: chip.color }}>
              {chip.label}
            </span>
          ))}
          {buffChips.length > 4 && (
            <span className="text-center text-[10px] font-black text-[#93A7BA]">
              +{buffChips.length - 4}
            </span>
          )}
        </div>
      </section>

      {/* ===== navigace úplně dole ===== */}
      <nav data-ui-id="hud-nav" style={uiStyle(uiLayout, "hud-nav", uiEditMode, uiSelected)}
        className="z-20 flex justify-around border-t border-[#1A2939] bg-[#0D1420] px-1 pb-safe pt-1"
        aria-label={uiLabel(uiLayout, "hud-nav", lang, "Menu")}>
        {navItems.map((item) => {
          const locked = item.unlockId !== undefined && !isUnlocked(s, item.unlockId, cats);
          const navUiId = `nav-${item.id ?? "fight"}`;
          const navLabel = uiLabel(uiLayout, navUiId, lang, item.label);
          return (
            <TipWrap key={item.label} lang={lang} className="inline-flex" tip={{
              title: navLabel,
              body: uiDesc(uiLayout, navUiId, lang, item.id === null
                ? (lang === "cs" ? "Aréna: klepej na nepřítele, nabíjej combo a sesílej schopnosti." : "Arena: tap the enemy, charge combo and cast abilities.")
                : item.id === "hero" ? (lang === "cs" ? "Vylepšení, talenty, trvalé body a schopnosti." : "Upgrades, talents, permanent points and abilities.")
                : item.id === "echoes" ? (lang === "cs" ? "Družina ozvěn: aktivace, vylepšení a obětování." : "Echo party: activation, upgrades and sacrifice.")
                : item.id === "bag" ? (lang === "cs" ? "Předměty, equip, vylepšení, překování a rozebírání." : "Items, gear, upgrading, reforging and salvaging.")
                : item.id === "constellation" ? (lang === "cs" ? "Souhvězdí za střepy času z prestige." : "Constellation for time shards from prestige.")
                : (lang === "cs" ? "Další režimy, progrese, sbírka a systém." : "More modes, progression, collection and system.")),
              reqs: item.badge ? [{ kind: "permanentPoints", amount: item.badge, owned: item.badge }] : [],
              statusLine: locked ? t(lang, "locked") : panel === item.id ? (lang === "cs" ? "Otevřeno" : "Open") : undefined,
              statusTone: locked ? "bad" : "ok",
            }}>
            <button
              type="button" data-tut={"nav-" + (item.id ?? "fight")}
              data-editor={`asset:icon:${item.icon}`}
              data-ui-id={navUiId}
              aria-label={locked ? `${navLabel} – ${t(lang, "locked")}`
                : item.badge ? `${navLabel} – ${item.badge} ${t(lang, "permanentPoints")}` : navLabel}
              aria-pressed={panel === item.id}
              className={`ui-btn relative flex min-h-[52px] min-w-[56px] flex-col items-center justify-center rounded-xl px-1 py-1 ${
                panel === item.id ? "bg-[#1A2939]" : ""
              }`}
              style={{ opacity: locked ? 0.55 : 1,
                ...uiStyle(uiLayout, navUiId, uiEditMode, uiSelected) }}
              onClick={() => openPanelGuard(item.id)}
            >
              <PixelSprite kind={"icon:" + item.icon} seed={hashSeed(item.icon)} size={34} alt="" />
              <span className="text-[10px] font-bold">{navLabel}</span>
              {locked && (
                <span className="absolute right-0.5 top-0 text-[11px] leading-none" aria-hidden="true">🔒</span>
              )}
              {!!item.badge && item.badge > 0 && (
                <span className="absolute right-0 top-0 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#F2B84B] px-0.5 text-[9px] font-black leading-none text-[#241A02]" aria-hidden="true">
                  {item.badge}
                </span>
              )}
            </button>
            </TipWrap>
          );
        })}
      </nav>

      {renderPanel()}
      {renderModals()}
      {chatOpen && (
        <ChatPanel state={s} update={update} lang={lang} backend={backend}
          chat={chat} close={() => setChatOpen(false)} />
      )}
      {editorMode && !uiEditMode && editorTarget && (
        <EditorSheet state={s} update={update} lang={lang}
          target={editorTarget} close={() => setEditorTarget(null)} />
      )}
      {uiEditMode && uiRect && uiSelected && (
        <UiResizeHandle rect={uiRect} lang={lang}
          onPointerDown={(e) => {
            e.preventDefault();
            e.stopPropagation();
            const entry = uiEntry(uiDraft ?? s.uiLayout ?? {}, uiSelected);
            uiDragRef.current = {
              id: uiSelected, startX: e.clientX, startY: e.clientY,
              dx: entry.dx, dy: entry.dy, scale: entry.scale,
              width: uiRect.width, resize: true,
            };
          }} />
      )}
      {uiEditMode && (
        <UiEditorPanel lang={lang}
          draft={uiDraft ?? {}}
          saved={s.uiLayout ?? {}}
          selectedId={uiSelected}
          onSelect={setUiSelected}
          onPatch={patchUiDraft}
          onResetElement={(id) => setUiDraft((prev) => {
            const next = { ...(prev ?? {}) };
            delete next[id];
            return sanitizeUiLayout(next);
          })}
          onResetAll={() => setUiDraft({})}
          onImport={(layout) => setUiDraft(sanitizeUiLayout(layout))}
          onCommit={commitUiEdit}
          onDiscard={discardUiEdit}
          onClose={discardUiEdit}
          onOpenPanel={(panelId) => {
            if (panelId === "chat") setChatOpen(true);
            else if (panelId === "web") { setWebTab("overview"); setPanel("web"); }
            else openPanelGuard(panelId as Panel);
          }} />
      )}
    </div>
    </div>
    </UiLayoutContext.Provider>
  );

  // ================= PANELY =================
  function renderPanel() {
    if (!panel) return null;
    if (panel === "clickTree") return <PanelShell info={panelInfoText(panel, lang)} title={t(lang, "clickTree")} closeLabel={t(lang, "close")} onClose={() => setPanel(null)}><ClickTreePanel {...panelProps()} /></PanelShell>;
    if (panel === "workshop") return <PanelShell info={panelInfoText(panel, lang)} title={lang === "cs" ? "Dílna schopností" : "Ability Workshop"} closeLabel={t(lang, "close")} onClose={() => setPanel(null)}><WorkshopPanel {...panelProps()} /></PanelShell>;
    if (panel === "forge") return <PanelShell info={panelInfoText(panel, lang)} title={lang === "cs" ? "Kovárna" : "Forge"} closeLabel={t(lang, "close")} onClose={() => setPanel(null)}><ForgePanel {...panelProps()} /></PanelShell>;
    if (panel === "craft") return <PanelShell info={panelInfoText(panel, lang)} title="Crafting" closeLabel={t(lang, "close")} onClose={() => setPanel(null)}><CraftPanel {...panelProps()} /></PanelShell>;
    if (panel === "hero") return <PanelShell wide info={panelInfoText(panel, lang)} title={t(lang, "hero")} closeLabel={t(lang, "close")} onClose={() => setPanel(null)}>{heroPanel()}</PanelShell>;
    if (panel === "echoes") return <PanelShell info={panelInfoText(panel, lang)} title={t(lang, "echoes")} closeLabel={t(lang, "close")} onClose={() => setPanel(null)}>{echoesPanel()}</PanelShell>;
    if (panel === "bag") return <PanelShell info={panelInfoText(panel, lang)} title={t(lang, "bag")} closeLabel={t(lang, "close")} onClose={() => setPanel(null)}>{bagPanel()}</PanelShell>;
    if (panel === "constellation") return <PanelShell info={panelInfoText(panel, lang)} title={t(lang, "constellation")} closeLabel={t(lang, "close")} onClose={() => setPanel(null)}>{constellationPanel()}</PanelShell>;
    if (panel === "more") return <PanelShell info={panelInfoText(panel, lang)} title={t(lang, "more")} closeLabel={t(lang, "close")} onClose={() => setPanel(null)}>{morePanel()}</PanelShell>;
    if (panel === "zones") return <PanelShell wide info={panelInfoText(panel, lang)} title={t(lang, "zones")} closeLabel={t(lang, "close")} onClose={() => setPanel(null)}>{zonesPanel()}</PanelShell>;
    if (panel === "currencies") return (
      <PanelShell wide info={panelInfoText(panel, lang)}
        title={lang === "cs" ? "Cennosti" : "Currencies"} closeLabel={t(lang, "close")} onClose={() => setPanel(null)}>
        <CurrenciesPanel s={s} lang={lang} initialId={currencyDetail ?? undefined} />
      </PanelShell>
    );
    if (panel === "worldmap") return (
      <PanelShell wide info={panelInfoText(panel, lang)}
        title={lang === "cs" ? "Mapa světa" : "World map"} closeLabel={t(lang, "close")} onClose={() => setPanel(null)}>
        <WorldMapPanel s={s} lang={lang}
          onTravel={(zone) => panelProps().onTravel(zone)}
          openPanel={(p) => openPanelGuard(p as Panel)}
          onLocked={(id) => setLockedDetail(id)} />
      </PanelShell>
    );
    if (panel === "daily") return <PanelShell info={panelInfoText(panel, lang)} title={t(lang, "daily")} closeLabel={t(lang, "close")} onClose={() => setPanel(null)}>{dailyPanel()}</PanelShell>;
    if (panel === "achievements") return <PanelShell info={panelInfoText(panel, lang)} title={t(lang, "achievements")} closeLabel={t(lang, "close")} onClose={() => setPanel(null)}>{achievementsPanel()}</PanelShell>;
    if (panel === "album") return <PanelShell info={panelInfoText(panel, lang)} title={t(lang, "album")} closeLabel={t(lang, "close")} onClose={() => setPanel(null)}>{albumPanel()}</PanelShell>;
    if (panel === "settings") return <PanelShell info={panelInfoText(panel, lang)} title={t(lang, "settings")} closeLabel={t(lang, "close")} onClose={() => setPanel(null)}>{settingsPanel()}</PanelShell>;
    if (panel === "stats") return <PanelShell info={panelInfoText(panel, lang)} title={t(lang, "stats")} closeLabel={t(lang, "close")} onClose={() => setPanel(null)}>{statsPanel()}</PanelShell>;
    if (panel === "editor") return (
      <PanelShell wide info={panelInfoText(panel, lang)} title={t(lang, "editor")} closeLabel={t(lang, "close")} onClose={() => setPanel(null)}>
        <EditorPanel state={s} update={update} lang={lang} />
      </PanelShell>
    );
    if (panel === "prestige") return <PanelShell info={panelInfoText(panel, lang)} title={t(lang, "prestige")} closeLabel={t(lang, "close")} onClose={() => setPanel(null)}>{prestigePanel()}</PanelShell>;
    if (panel === "eclipse") return <PanelShell info={panelInfoText(panel, lang)} title={t(lang, "eclipse")} closeLabel={t(lang, "close")} onClose={() => setPanel(null)}>{eclipsePanel()}</PanelShell>;
    if (panel === "tower") return <PanelShell info={panelInfoText(panel, lang)} title={t(lang, "halls")} closeLabel={t(lang, "close")} onClose={() => setPanel(null)}>{towerPanel()}</PanelShell>;
    if (panel === "shop") return <PanelShell info={panelInfoText(panel, lang)} title={t(lang, "shop")} closeLabel={t(lang, "close")} onClose={() => setPanel(null)}>{shopPanel()}</PanelShell>;
    if (panel === "events") return <PanelShell info={panelInfoText(panel, lang)} title={t(lang, "events")} closeLabel={t(lang, "close")} onClose={() => setPanel(null)}>{eventsPanel()}</PanelShell>;
    if (panel === "factions") return <PanelShell info={panelInfoText(panel, lang)} title={t(lang, "factions")} closeLabel={t(lang, "close")} onClose={() => setPanel(null)}>{factionsPanel()}</PanelShell>;
    if (panel === "pets") return <PanelShell info={panelInfoText(panel, lang)} title={t(lang, "pets")} closeLabel={t(lang, "close")} onClose={() => setPanel(null)}>{petsPanel()}</PanelShell>;
    if (panel === "daybreak") return <PanelShell info={panelInfoText(panel, lang)} title={t(lang, "daybreak")} closeLabel={t(lang, "close")} onClose={() => setPanel(null)}>{daybreakPanel()}</PanelShell>;
    if (panel === "expeditions") return <PanelShell info={panelInfoText(panel, lang)} title={t(lang, "expeditions")} closeLabel={t(lang, "close")} onClose={() => setPanel(null)}>{expeditionsPanel()}</PanelShell>;
    if (panel === "release") return (
      <PanelShell info={panelInfoText(panel, lang)} title={`${t(lang, "release")} · v${GAME_VERSION}`} closeLabel={t(lang, "close")} onClose={() => setPanel(null)}>
        <ReleasePanel lang={lang} toast={showToast} openPanel={(p) => setPanel(p as Panel)} />
      </PanelShell>
    );
    if (panel === "changelog") return (
      <PanelShell info={panelInfoText(panel, lang)} title={t(lang, "changelog")} closeLabel={t(lang, "close")} onClose={() => setPanel(null)}>
        <ChangelogPanel lang={lang} />
      </PanelShell>
    );
    if (panel === "web") return (
      <WebsitePanel s={s} lang={lang} backend={backend} update={update}
        toast={showToast} onClose={() => setPanel(null)} initialTab={webTab} />
    );
    if (panel === "roadmap") return (
      <PanelShell info={panelInfoText(panel, lang)} title={t(lang, "roadmap")} closeLabel={t(lang, "close")} onClose={() => setPanel(null)}>
        <RoadmapPanel s={s} lang={lang} />
      </PanelShell>
    );
    return null;
  }

  function panelProps(): PanelProps {
    const status = statusRef.current;
    const now = statusNow();
    const activeBuffs: ActiveBuffInfo[] = [];
    if (status.buffDmgUntil > now) activeBuffs.push({
      id: "buffDmg", pct: status.buffDmgPct,
      remainSec: Math.max(0, status.buffDmgUntil - now),
    });
    if (status.buffClickUntil > now) activeBuffs.push({
      id: "buffClick", pct: status.buffClickPct,
      remainSec: Math.max(0, status.buffClickUntil - now),
    });
    if (status.shield > 0 && status.shieldUntil > now) activeBuffs.push({
      id: "shield", pct: status.shield,
      remainSec: Math.max(0, status.shieldUntil - now),
    });
    return {
      s, lang, update, toast: showToast, fps, activeBuffs,
      openPanel: (p: string) => openPanelGuard(p as Panel),
      onLocked: (unlockId: string) => setLockedDetail(unlockId),
      onTravel: (zone: number) => {
        dailyRef.current.active = false;
        modeRef.current = "zone";
        setModeUi("zone");
        update((st) => { st.zone = zone; st.killsInZone = 0; });
        spawnEnemy(stateRef.current);
        setPanel(null);
      },
      onTowerStart: () => {
        modeRef.current = "tower";
        setModeUi("tower");
        dailyRef.current.active = false;
        setPanel(null);
        spawnEnemy(stateRef.current);
        showToast(t(lang, "tower") + " · " + t(lang, "floor") + " " + stateRef.current.tower.floor);
      },
      onChallengeStart: (challengeId: string) => {
        const ch = ECHO_CHALLENGES.find((x) => x.id === challengeId) ?? ECHO_CHALLENGES[0]!;
        const st = stateRef.current;
        const dd = derived(st);
        const busy = expeditionEchoIds(st);
        // bez dostupných ozvěn výzvu nespouštěj (všechny na expedici – 1.0.1)
        if (!st.echoes.some((x) => x.active && !busy.has(x.id))) {
          showToast(t(lang, "needEcho"));
          return;
        }
        for (const e of st.echoes.filter((x) => x.active && !busy.has(x.id))) {
          echoHpRef.current[e.id] = e.power * 10 * (1 + e.level * 0.2) * dd.echoHpMult;
        }
        challengeRef.current = { id: ch.id, remainSec: challengeTimeSec(st, ch.id) };
        modeRef.current = "challenge";
        setModeUi("challenge");
        dailyRef.current.active = false;
        setPanel(null);
        spawnEnemy(st);
        showToast(t(lang, "heroWatching"));
      },
      onPrestigePick: () => { setPanel(null); setPickDifficulty(stateRef.current.difficulty); setPrestigeClassPick(true); },
      onDifficultyChange: (diff: Difficulty) => {
        update((st) => { st.difficulty = diff; });
        spawnEnemy(stateRef.current);
        showToast(t(lang, "difficultyChanged") + ": " + t(lang, diff));
        persist(true);
      },
      onDailyStart: (scored: boolean) => {
        // Běžící bodovaný pokus nelze přepsat tréninkem (1.0.1).
        if (dailyRef.current.active && dailyRef.current.scored) {
          showToast(t(lang, "dailyActive"));
          setPanel(null);
          return;
        }
        if (scored) {
          const today = todayKey();
          if (stateRef.current.daily.date === today && stateRef.current.daily.attempted) {
            showToast(t(lang, "dailyDone"));
            return;
          }
          // Bodovaný pokus se započítá už při startu a hned uloží,
          // takže reload ani přerušení ho nevrátí (1.0.1).
          update((st) => {
            st.daily = { date: today, attempted: true, score: 0, best: st.daily.best };
          });
          persist(true);
        }
        modeRef.current = "zone";
        setModeUi("zone");
        dailyRef.current = { active: true, scored, remainSec: 30, damage: 0, kills: 0 };
        setPanel(null);
        spawnEnemy(stateRef.current);
        showToast(t(lang, "dailyActive"));
      },
      onTutorial: () => startTutorial(),
      onReset: () => setConfirmReset(true),
      setItemDetail: (item: Item | null, view: ItemDetailView = "main") =>
        setItemDetail(item ? { item, view } : null),
    };
  }
  function heroPanel() { return <HeroPanel {...panelProps()} />; }
  function echoesPanel() { return <EchoesPanel {...panelProps()} />; }
  function bagPanel() { return <BagPanel {...panelProps()} />; }
  function constellationPanel() { return <ConstellationPanel {...panelProps()} />; }
  function morePanel() { return <MorePanel {...panelProps()} />; }
  function zonesPanel() { return <ZonesPanel {...panelProps()} />; }
  function dailyPanel() { return <DailyPanel {...panelProps()} />; }
  function achievementsPanel() { return <AchievementsPanel {...panelProps()} />; }
  function albumPanel() { return <AlbumPanel {...panelProps()} />; }
  function settingsPanel() { return <SettingsPanel {...panelProps()} />; }
  function statsPanel() { return <StatsPanel {...panelProps()} />; }
  function prestigePanel() { return <PrestigePanel {...panelProps()} />; }
  function eclipsePanel() { return <EclipsePanel {...panelProps()} />; }
  function towerPanel() { return <TowerPanel {...panelProps()} />; }
  function shopPanel() { return <ShopPanel {...panelProps()} />; }
  function eventsPanel() { return <EventsPanel {...panelProps()} />; }
  function factionsPanel() { return <FactionsPanel {...panelProps()} />; }
  function petsPanel() { return <PetsPanel {...panelProps()} />; }
  function daybreakPanel() { return <DaybreakPanel {...panelProps()} />; }
  function expeditionsPanel() { return <ExpeditionsPanel {...panelProps()} />; }

  function doPrestige(newClassId: string) {
    combatEpochRef.current++;
    clearStatuses();
    rhythmRef.current.stacks = 0;
    if (prestigeGain(stateRef.current) <= 0) {
      setPrestigeClassPick(false);
      showToast(t(lang, "prestigeLocked"));
      return;
    }
    dailyRef.current.active = false;
    modeRef.current = "zone";
    setModeUi("zone");
    update((st) => {
      const gain = prestigeGain(st);
      const dd = derived(st);
      const now = new Date();
      const dateStr = `${now.getDate()}.${now.getMonth() + 1}.${now.getFullYear()}`;
      const echo: Echo = {
        id: "echo-" + Date.now().toString(36),
        classId: st.classId,
        name: dateStr,
        date: dateStr,
        power: Math.max(20, dd.dmg * 0.40),
        level: 0,
        active: st.echoes.filter((e) => e.active).length < 4,
        seed: hashSeed(st.classId + Date.now()),
      };
      st.echoes.push(echo);
      st.shards += gain;
      st.prestiges++;
      st.prestigesSinceEclipse = (st.prestigesSinceEclipse ?? 0) + 1;
      st.runHighestZone = 1;
      st.runBossKills = 0;
      st.difficulty = pickDifficulty;
      grantStarterCombo(st, newClassId);
      st.level = 1;
      st.xp = 0;
      st.gold = 0;
      st.zone = 1;
      st.killsInZone = 0;
      st.heroHp = -1;
      resetComboRun(st); // combo je běhová progrese; trvalá vylepšení zůstávají
      st.talents = {};
      st.upgrades = { dmg: 0, hp: 0, click: 0 };
      checkAchievements(st);
      showToast(t(st.lang, "prestige") + " · +" + gain + " " +
        (st.lang === "cs" ? "střepů času" : "time shards"));
      sfx(st, "sfx-prestige");
    });
    setPrestigeClassPick(false);
    setLevelUpPopup(false);
    timersRef.current.ult = 0;
    spawnEnemy(stateRef.current);
    persist(true);
  }

  function renderModals() {
    const freshItem = itemDetail
      ? (s.inventory.find((i) => i.uid === itemDetail.item.uid) ??
         Object.values(s.equipped).find((i) => i?.uid === itemDetail.item.uid) ?? null)
      : null;

    return (
      <>
        {prestigeClassPick && (
          <div className="absolute inset-0 z-50">
            {classPick(doPrestige, t(lang, "chooseNewClass"))}
          </div>
        )}

        {levelUpPopup && !panel && tutStep < 0 && !prestigeClassPick &&
          !dailyResult && !lockedDetail && !unlockPopup &&
          s.permanent.points > 0 && (() => {
          const choices = permanentUpgradeItems(cats.levelUpgrades);
          const iconFor = (kind: string) => {
            const stat = permanentStatOf({ id: "", nameCs: "", nameEn: "", descCs: "", descEn: "", value: 0, value2: 0, seed: 0, kind });
            return stat === "damage" ? "icon:sword"
              : stat === "vitality" ? "icon:heart"
              : stat === "precision" ? "icon:crit"
              : stat === "ferocity" ? "icon:burst"
              : stat === "fortune" ? "icon:gold" : "fx:fx-combo";
          };
          return (
            <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/65 p-2 pb-safe sm:items-center">
              <div className="w-full max-w-[460px] rounded-2xl border-2 border-[#F2B84B] bg-[#131E2B] p-3"
                role="dialog" aria-label={t(lang, "choosePermanent")}>
                <div className="flex items-center gap-2">
                  <PixelSprite kind="fx:fx-level" seed={42} size={40} alt="" />
                  <div className="min-w-0 flex-1">
                    <h3 className="text-[15px] font-black leading-tight">
                      {t(lang, "choosePermanent")}
                    </h3>
                    <p className="text-[11px] leading-snug text-[#93A7BA]">
                      {t(lang, "permanentDesc")}
                    </p>
                  </div>
                  <RequirementChip lang={lang} req={{ kind: "permanentPoints", amount: s.permanent.points, owned: s.permanent.points }} />
                </div>
                <div className="grid grid-cols-2 gap-1.5 pt-2">
                  {choices.map((choice) => {
                    const owned = s.permanent.spent[choice.id] ?? 0;
                    return (
                      <TipWrap key={choice.id} lang={lang} className="flex" tip={{
                        title: lang === "cs" ? choice.nameCs : choice.nameEn,
                        body: lang === "cs" ? choice.descCs : choice.descEn,
                        reqs: [{ kind: "permanentPoints", amount: 1, owned: s.permanent.points }],
                        statusLine: owned > 0 ? `${owned}×` : undefined,
                      }}>
                      <button type="button"
                        aria-label={`${lang === "cs" ? choice.nameCs : choice.nameEn} – ${lang === "cs" ? choice.descCs : choice.descEn}`}
                        className="ui-btn flex min-h-[74px] w-full items-start gap-1.5 rounded-xl border-2 border-[#3B536A] bg-[#131E2B] p-1.5 text-left active:border-[#43DCC2]"
                        onClick={() => {
                          update((st) => { spendLevelUpPoint(st, choice.id); });
                          sfx(stateRef.current, "sfx-unlock", 1.08);
                          if (stateRef.current.permanent.points <= 0) {
                            setLevelUpPopup(false);
                          }
                        }}>
                        <PixelSprite kind={iconFor(choice.kind)} seed={choice.seed} size={34} alt="" />
                        <span className="min-w-0">
                          <span className="block text-[12px] font-black leading-tight">
                            {lang === "cs" ? choice.nameCs : choice.nameEn}
                            {owned > 0 ? ` · ${owned}×` : ""}
                          </span>
                          <span className="block text-[10px] leading-snug text-[#93A7BA]">
                            {shortLine(lang === "cs" ? choice.descCs : choice.descEn)}
                          </span>
                          {s.permanent.points > 0 && (
                            <span aria-hidden="true" className="mt-1 block h-2 w-2 rounded-full bg-[#62D6A4]" />
                          )}
                        </span>
                      </button>
                      </TipWrap>
                    );
                  })}
                </div>
                <div className="pt-2">
                  <ActionButton action="cancel" lang={lang} full label={t(lang, "deferLater")}
                    tooltipBody={lang === "cs" ? "Body zůstanou; vybereš později v panelu hrdiny." : "Points stay; choose later in the hero panel."}
                    onClick={() => setLevelUpPopup(false)} />
                </div>
              </div>
            </div>
          );
        })()}

        {freshItem && (
          <ItemDetail key={freshItem.uid + itemDetail!.view} {...panelProps()}
            item={freshItem} initialView={itemDetail!.view}
            close={() => setItemDetail(null)} />
        )}

        {abilityDetail && (
          <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 p-2 pb-safe sm:items-center"
            role="dialog"
            aria-label={lang === "cs" ? abilityDetail.nameCs : abilityDetail.nameEn}>
            <div className="detail-in panel-scroll max-h-full w-full max-w-[380px] rounded-2xl border-2 border-[#3B536A] bg-[#131E2B] p-3">
              <div className="flex items-center gap-2.5">
                <RingIcon kind={abilityDetail.kind} seed={abilityDetail.seed} size={52}
                  alt={lang === "cs" ? abilityDetail.nameCs : abilityDetail.nameEn} />
                <h3 className="min-w-0 flex-1 text-[15px] font-black leading-tight">
                  {lang === "cs" ? abilityDetail.nameCs : abilityDetail.nameEn}
                  {(s.abilityLevels[abilityDetail.id] ?? 0) > 0
                    ? ` +${s.abilityLevels[abilityDetail.id]}` : ""}
                </h3>
                <InfoButton lang={lang}
                  title={lang === "cs" ? abilityDetail.nameCs : abilityDetail.nameEn}
                  kind={abilityDetail.kind} seed={abilityDetail.seed}
                  body={abilityInfoBody(s, lang, abilityDetail)} />
                <ActionButton action="close" lang={lang}
                  onClick={() => setAbilityDetail(null)} />
              </div>
              <div className="pt-2">
                <AbilityStatsView s={s} lang={lang} item={abilityDetail} />
              </div>
            </div>
          </div>
        )}

        {enemyDetail && enemy && (
          <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 p-2 pb-safe sm:items-center">
            <div className="w-full max-w-[400px] rounded-2xl border-2 border-[#3B536A] bg-[#131E2B] p-4 text-center">
              <PixelSprite kind={enemy.kind} seed={enemy.seed} size={80} flip
                alt={lang === "cs" ? enemy.nameCs : enemy.nameEn} />
              <h3 className="text-[15px] font-black">{lang === "cs" ? enemy.nameCs : enemy.nameEn}</h3>
              <p className="py-1 text-[13px] font-bold">
                {t(lang, "hp")}: {fmt(Math.max(0, enemy.hp))} / {fmt(enemy.maxHp)} · {t(lang, "damage")}: {fmt(enemy.dmg)} {t(lang, "perHit")}
                <br />{t(lang, "attackInterval")}: {enemy.interval.toFixed(1)} s · {t(lang, "attackCd")} {Math.max(0, (1 - Math.min(1, timersRef.current.enemy)) * enemy.interval).toFixed(1).replace(".", lang === "cs" ? "," : ".")} s · {t(lang, "difficulty")}: {t(lang, s.difficulty)}
              </p>
              {enemy.special && (
                <p className="text-[12px] font-bold text-[#F3CB68]">
                  {lang === "cs"
                    ? SPECIAL_ENEMIES[enemy.special].descCs
                    : SPECIAL_ENEMIES[enemy.special].descEn}
                </p>
              )}
              {(() => {
                const mut = MUTATIONS.find((m) => m.id === (enemy.mutId ?? mutation?.id));
                return mut ? (
                  <p className="text-[12px] text-[#F0A58F]">
                    {t(lang, "mutation")}: {lang === "cs" ? mut.cs : mut.en} – {shortLine(lang === "cs" ? mut.descCs : mut.descEn)}
                  </p>
                ) : null;
              })()}
              <div className="pt-3"><ActionButton action="close" lang={lang} full label={t(lang, "close")} onClick={() => setEnemyDetail(false)} /></div>
            </div>
          </div>
        )}

        {zoneDetail && (
          <div className="absolute inset-0 z-50 flex items-end justify-center bg-black/65 p-2 pb-safe sm:items-center"
            role="dialog" aria-label={modeUi === "tower"
              ? `${t(lang, "tower")} · ${t(lang, "floor")} ${s.tower.floor}`
              : `${t(lang, "zone")} ${s.zone}: ${lang === "cs" ? (zoneCat?.nameCs ?? zoneDef.cs) : (zoneCat?.nameEn ?? zoneDef.en)}`}>
            <div className="detail-in panel-scroll max-h-full w-full max-w-[880px] rounded-2xl border-2 border-[#3B536A] bg-[#131E2B] p-3">
              <div className="flex items-center gap-2 pb-2">
                <PixelSprite kind={modeUi === "tower" ? "icon:tower" : "zone:" + zoneDef.id}
                  seed={zoneCat?.seed ?? hashSeed(zoneDef.id)} size={34} alt="" />
                <h3 className="min-w-0 flex-1 truncate text-[16px] font-black">
                  {modeUi === "tower"
                    ? `${t(lang, "tower")} · ${t(lang, "floor")} ${s.tower.floor}`
                    : `${t(lang, "zone")} ${s.zone}: ${lang === "cs" ? (zoneCat?.nameCs ?? zoneDef.cs) : (zoneCat?.nameEn ?? zoneDef.en)}`}
                </h3>
                {modeUi !== "tower" && (
                  <button type="button"
                    aria-label={lang === "cs" ? "Otevřít mapu světa" : "Open the world map"}
                    className="ui-btn flex min-h-[44px] items-center gap-1.5 rounded-xl border-2 border-[#3B536A] bg-[#0D1420] px-2.5 text-[12px] font-black"
                    onClick={() => { setZoneDetail(false); setPanel("worldmap"); }}>
                    <PixelSprite kind="icon:map" seed={hashSeed("map")} size={22} alt="" />
                    {lang === "cs" ? "Mapa světa" : "World map"}
                  </button>
                )}
                <ActionButton action="close" lang={lang} onClick={() => setZoneDetail(false)} />
              </div>
              {modeUi === "tower" ? (
                <div className="text-[13px]">
                  <p>{t(lang, "bestFloor")}: <b>{s.tower.best}</b> · {t(lang, "checkpoint")}</p>
                  <p className="pt-1">{t(lang, "weeklyAffixes")} ({t(lang, "week")} {weeklyAffixes().week}):</p>
                  {weeklyAffixes().affixes.map((a) => (
                    <p key={a.id} className="text-[#F0A58F]">
                      <b>{lang === "cs" ? a.cs : a.en}</b> – {shortLine(lang === "cs" ? a.descCs : a.descEn)}
                    </p>
                  ))}
                </div>
              ) : (
                <>
                  <ZoneDetailView s={s} lang={lang} zone={s.zone}
                    openPanel={(pp) => { setZoneDetail(false); openPanelGuard(pp as Panel); }}
                    onLocked={(id) => setLockedDetail(id)} />
                  <p className="pt-2 text-[12px] font-bold text-[#8FF0DC]">
                    {t(lang, "weeklyEvent")}: {lang === "cs" ? (weeklyEvCat?.nameCs ?? weeklyEv.cs) : (weeklyEvCat?.nameEn ?? weeklyEv.en)}
                    {" · "}{t(lang, "dps")}: {fmt(partyDps)}
                    {" · "}{t(lang, "comboLevel")} {combo.level} ×{combo.multiplier} · {comboPointsLabel}
                    {" · "}{t(lang, "difficulty")}: {t(lang, s.difficulty)}
                  </p>
                </>
              )}
            </div>
          </div>
        )}

        {dailyResult !== null && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-3">
            <div className="w-full max-w-[400px] rounded-2xl border-2 border-[#F2B84B] bg-[#131E2B] p-4 text-center">
              <PixelSprite kind="icon:trophy" seed={7} size={64} alt="" />
              <h3 className="text-[16px] font-black">{t(lang, "dailyResult")}</h3>
              <p className="py-2 text-[20px] font-black text-[#F2B84B]">{fmt(dailyResult.score)}</p>
              {(dailyResult.gold > 0 || dailyResult.dust > 0) && (
                <div className="flex flex-wrap items-center justify-center gap-1.5 pb-1">
                  <span className="text-[11px] font-bold text-[#93A7BA]">{t(lang, "reward")}:</span>
                  <RequirementList lang={lang} reqs={[
                    { kind: "gold", amount: dailyResult.gold, reward: true },
                    { kind: "dust", amount: dailyResult.dust, reward: true },
                    ...(dailyResult.crystals > 0 ? [{ kind: "crystals" as const, amount: dailyResult.crystals, reward: true }] : []),
                    ...(dailyResult.echoShards > 0 ? [{ kind: "echoShards" as const, amount: dailyResult.echoShards, reward: true }] : []),
                  ]} />
                </div>
              )}
              <p className="pb-2 text-[12px] text-[#93A7BA]">{t(lang, "dailyBest")}: {fmt(s.daily.best)}</p>
              <ActionButton action="confirm" lang={lang} full label={t(lang, "done")}
                onClick={() => setDailyResult(null)} />
            </div>
          </div>
        )}

        {lockedDetail && (
          <LockedDetail s={s} lang={lang} unlockId={lockedDetail}
            close={() => setLockedDetail(null)} />
        )}

        {unlockPopup && (() => {
          const def = UNLOCK_BY_ID.get(unlockPopup);
          if (!def) return null;
          const cat = cats.unlocks?.find((i) => i.id === def.id);
          const dismiss = (open: boolean) => {
            update((st) => {
              if (!st.unlocksSeen.includes(def.id)) st.unlocksSeen.push(def.id);
            });
            setUnlockPopup(null);
            if (open && def.panel) openPanelGuard(def.panel as Panel);
          };
          return (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-3">
              <div className="w-full max-w-[400px] rounded-2xl border-2 border-[#43DCC2] bg-[#131E2B] p-4 text-center"
                role="dialog" aria-label={t(lang, "unlockNew")}>
                <div className="flex justify-center">
                  <PixelSprite kind={cat?.kind ?? def.icon} seed={cat?.seed ?? hashSeed(def.id)} size={72} alt="" />
                </div>
                <p className="pt-1 text-[11px] font-black uppercase tracking-wide text-[#43DCC2]">
                  {t(lang, "unlockNew")}
                </p>
                <h3 className="text-[17px] font-black">
                  {lang === "cs" ? (cat?.nameCs ?? def.nameCs) : (cat?.nameEn ?? def.nameEn)}
                </h3>
                <p className="py-1.5 text-[13px] leading-snug text-[#B8C5D1]">
                  {shortLine(lang === "cs" ? (cat?.descCs ?? def.descCs) : (cat?.descEn ?? def.descEn))}
                </p>
                <div className={`grid gap-2 pt-1 ${def.panel ? "grid-cols-2" : "grid-cols-1"}`}>
                  <ActionButton action="cancel" lang={lang} full label={t(lang, "unlockLater")}
                    onClick={() => dismiss(false)} />
                  {def.panel && (
                    <ActionButton action="open" lang={lang} full label={t(lang, "unlockOpen")}
                      onClick={() => dismiss(true)} />
                  )}
                </div>
              </div>
            </div>
          );
        })()}

        {tutStep >= 0 && (() => {
          const def = TUTORIAL_STEPS[tutStep];
          if (!def) return null;
          const cat = cats.tutorial?.find((i) => i.id === "tut-" + def.id);
          const base = tutBaseRef.current;
          const progress =
            tutStep === 0 ? s.stats.clicks - base.clicks
            : tutStep === 1 ? s.stats.clicks - base.clicks
            : tutStep === 2 ? (s.stats.abilityCasts ?? 0) - base.abilityCasts
            : tutStep === 5 ? s.stats.kills - base.kills
            : null;
          const targetOverride =
            tutStep === 3 ? (panel ? "panel-close" : "nav-hero")
            : tutStep === 6 ? (panel === "bag" ? "bag-grid" : panel ? "panel-close" : "nav-bag")
            : tutStep === 7 ? (panel ? "panel-close" : "nav-more")
            : undefined;
          return (
            <TutorialOverlay
              step={tutStep} lang={lang}
              progress={progress} goal={def.goal ?? null}
              targetOverride={targetOverride}
              titleOverride={lang === "cs" ? cat?.nameCs : cat?.nameEn}
              bodyOverride={lang === "cs" ? cat?.descCs : cat?.descEn}
              onSkipStep={advanceTutorial}
              onSkipAll={finishTutorial}
              onNext={tutStep >= TUTORIAL_STEPS.length - 1 ? finishTutorial : null}
            />
          );
        })()}

        {confirmReset && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-3">
            <div className="w-full max-w-[380px] rounded-2xl border-2 border-[#F06B78] bg-[#131E2B] p-4 text-center">
              <p className="pb-3 text-[15px] font-black">{t(lang, "resetConfirm")}</p>
              <div className="grid grid-cols-2 gap-2">
                <ActionButton action="cancel" lang={lang} full label={t(lang, "no")}
                  onClick={() => setConfirmReset(false)} />
                <ActionButton action="reset" lang={lang} full label={t(lang, "yes")}
                  onClick={() => {
                    // Úplný reset včetně runtime stavu (1.0.1): generátor,
                    // režim, timery, denní výzva i modaly začínají čerstvě.
                    // Čerstvý save přepíše starý lokálně i na serveru,
                    // takže nevznikne race s asynchronním mazáním.
                    setConfirmReset(false);
                    setPanel(null);
                    setGenStep(false);
                    setPrestigeClassPick(false);
                    setDailyResult(null);
                    setLockedDetail(null);
                    setUnlockPopup(null);
                    setItemDetail(null);
                    setAbilityDetail(null);
                    setEnemyDetail(false);
                    setCurrencyDetail(null);
                    setZoneDetail(false);
                    setLevelUpPopup(false);
                    setPickDifficulty("normal");
                    combatEpochRef.current++;
                    modeRef.current = "zone";
                    setModeUi("zone");
                    dailyRef.current = { active: false, scored: false, remainSec: 0, damage: 0, kills: 0 };
                    challengeRef.current = { id: "", remainSec: 0 };
                    timersRef.current = { hero: 0, enemy: 0, pet: 0, ult: 0, echoes: {}, abilities: {} };
                    echoHpRef.current = {};
                    tankDownRef.current = {};
                    floatersRef.current = [];
                    groundLootRef.current = null;
                    expeditionNotifiedRef.current.clear();
                    tutBaseRef.current = { step: -2, clicks: 0, kills: 0, equipped: "", abilityCasts: 0 };
                    stateRef.current = defaultState();
                    enemyRef.current = null;
                    dirtyRef.current = true;
                    persist(true);
                    setVersion((v) => v + 1);
                  }} />
              </div>
            </div>
          </div>
        )}
      </>
    );
  }
}
