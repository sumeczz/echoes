// Editor (2.5.0, pročištěno 2.9.0): jen prvky a pole s reálnou
// funkcí ve hře – každé zobrazené pole čte engine nebo UI (ověřeno
// proti kódu). Kategorie jen s popiskem (měny, gemy, texty, web,
// roadmap…) v editoru nejsou; měnu jde upravit jako asset kliknutím
// v Editor módu a její umístění/velikost/popisek v UI vrstvě.
// Duplikace a mazání prvků katalogu je pryč: kopie s novým id engine
// nikdy nepoužije a smazání klíčového prvku hru rozbije. Editor mód:
// jedno tlačítko přepne
// hru do režimu, kde kliknutí na prvek (data-editor) ihned otevře
// panel nastavení daného prvku. Grafický asset jde rychle změnit:
// varianta (seed), jiný typ assetu (kind) nebo vlastní nahraný
// obrázek (uložený v savu, návrat na původní jedním tlačítkem).
// Změny se projeví ve hře okamžitě, postup se zachová.
import { useMemo, useRef, useState, type ReactNode } from "react";
import {
  CATEGORY_LABELS, assetHash, hashSeed,
  type CatalogItem, type Lang,
} from "./data";
import {
  catalogsOf, itemDisplayName, itemSpriteKind, sanitizeCatalogs,
  type GameState,
} from "./logic";
import { PixelSprite } from "./sprites";
import { FxPreview } from "./fx";
import { playSfx, previewMusic, stopMusicPreview, syncAudioSettings } from "./audio";
import { t } from "./i18n";
import { FX_MOTIONS, FX_SHAPES, type FxParams } from "./fx-defs";
import {
  ABILITY_EFFECTS, ABILITY_EFFECT_LABELS, abilityEffectText,
  abilityParamsOf, abilitySummaryText, type AbilityEffect,
} from "./ability-defs";
import {
  ENEMY_ARCHETYPES, validateAbility, type SpawnParams,
} from "./rules-defs";
import { ActionButton, TipWrap } from "./action-ui";
import { ACTION_TONES } from "./action-defs";

const PAGE = 16;

/** Kategorie, které v editoru zůstávají: každá má pole, jež engine
 * nebo UI skutečně čte (2.5.0). Ostatní katalogy dál žijí pro
 * wiki/web, ale v editoru by jen mátly. */
export const EDITOR_CATEGORIES = [
  "classes", "abilities", "talents", "comboLevels", "levelUpgrades",
  "clickTree", "zones", "enemies", "weapons", "bosses", "affixes", "rarities",
  "loot", "constellation", "achievements", "fx",
  "balance", "towerBosses", "towerAffixes", "echoChallenges",
  "unlocks", "events", "factions", "factionOffers", "pets", "eggs",
  "dawnTree", "expeditions", "sets", "setPieces", "legendaryWeapons",
  "music", "sfx", "spawnRules", "abilityRules", "actionButtons",
  "heroStats", "abilityCores", "abilityMods",
] as const;

interface FieldSpec {
  /** popisek hodnoty; chybí = pole se nezobrazí (nic by nezměnilo) */
  value?: [string, string];
  value2?: [string, string];
  /** název/popis jde měnit a projeví se ve hře (výchozí ano) */
  text?: boolean;
  /** grafický asset (varianta/typ/vlastní obrázek) */
  asset?: boolean;
}

const FIELDS: Record<string, FieldSpec> = {
  classes: { value: ["Poškození zásahu", "Hit damage"], value2: ["Interval útoku (s)", "Attack interval (s)"] },
  abilities: { value: ["Násobek poškození", "Damage multiplier"], value2: ["Cooldown (s)", "Cooldown (s)"] },
  talents: { value: ["Efekt za bod (podíl, 0,04 = +4 %)", "Effect per point (fraction, 0.04 = +4%)"], value2: ["Max bodů", "Max points"] },
  comboLevels: { value: ["Klepnutí k povýšení", "Taps to level up"], value2: ["Násobič klepnutí", "Tap multiplier"] },
  levelUpgrades: { value: ["Bonus za bod (podíl)", "Bonus per point (fraction)"], value2: ["Vedlejší bonus za bod", "Secondary bonus per point"] },
  clickTree: { value: ["Efekt za úroveň", "Effect per level"], value2: ["Cena 1. úrovně (jiskry)", "Level 1 cost (sparks)"] },
  zones: { value: ["Násobič životů nepřátel", "Enemy HP multiplier"] },
  enemies: { value: ["Násobič životů", "HP multiplier"], value2: ["Interval útoku (s)", "Attack interval (s)"] },
  weapons: { value: ["Násobič proti elitám/bossům", "Elite/boss damage multiplier"], value2: ["Bonus kritické šance", "Critical chance bonus"] },
  bosses: { value: ["Násobič životů bosse", "Boss HP multiplier"], value2: ["Interval útoku (s)", "Attack interval (s)"] },
  affixes: { value: ["Základní hodnota affixu", "Affix base value"] },
  rarities: { value: ["Násobič síly lootu", "Loot power multiplier"], value2: ["Počet affixů", "Affix count"] },
  loot: { value: ["Šance na loot (podíl)", "Loot chance (fraction)"] },
  constellation: { value: ["Bonus uzlu (podíl)", "Node bonus (fraction)"], value2: ["Cena (střepy času)", "Cost (time shards)"] },
  achievements: { value: ["Cíl (práh)", "Goal (threshold)"], value2: ["Odměna (střepy času)", "Reward (time shards)"] },
  fx: { value: ["Počet částic", "Particle count"], value2: ["Trvání (s)", "Duration (s)"], text: false },
  balance: { value: ["Hodnota parametru", "Parameter value"], text: false, asset: false },
  towerBosses: { value: ["Násobič životů", "HP multiplier"], value2: ["Interval útoku (s)", "Attack interval (s)"] },
  towerAffixes: { value: ["Životy nepřátel ×", "Enemy HP ×"], value2: ["Poškození nepřátel ×", "Enemy damage ×"] },
  echoChallenges: { value: ["Síla výzvy (násobič)", "Challenge power (multiplier)"], value2: ["Časový limit (s)", "Time limit (s)"] },
  unlocks: { value: ["Práh odemčení", "Unlock threshold"] },
  events: { value: ["Síla bonusu (podíl)", "Bonus strength (fraction)"], value2: ["Cíl týdenní události", "Weekly event goal"] },
  factions: { value: ["Reputace za zabití ×", "Reputation per kill ×"], value2: ["Bonus za hodnost (podíl)", "Bonus per rank (fraction)"] },
  factionOffers: { value: ["Základní cena", "Base price"], value2: ["Potřebná hodnost", "Required rank"] },
  pets: { value: ["Poškození (podíl zásahu)", "Damage (hit fraction)"], value2: ["Interval útoku (s)", "Attack interval (s)"] },
  eggs: { value: ["Šance na vejce (podíl)", "Egg chance (fraction)"] },
  dawnTree: { value: ["Cena (úsvitné krystaly)", "Cost (dawn crystals)"], value2: ["Velikost bonusu (podíl)", "Bonus size (fraction)"] },
  expeditions: { value: ["Trvání (s)", "Duration (s)"], value2: ["Násobič odměn", "Reward multiplier"] },
  sets: { value: ["Bonus 2 kusů (podíl)", "2-piece bonus (fraction)"], value2: ["Bonus 4 kusů (podíl)", "4-piece bonus (fraction)"] },
  setPieces: { value: ["Násobič síly kusu", "Piece power multiplier"] },
  legendaryWeapons: { value: ["Cíl mise", "Mission goal"], value2: ["Násobič síly zbraně", "Weapon power multiplier"] },
  music: { value: ["Tempo (BPM)", "Tempo (BPM)"], value2: ["Základní tón (MIDI)", "Base note (MIDI)"], text: false, asset: false },
  sfx: { value: ["Frekvence (Hz)", "Frequency (Hz)"], value2: ["Délka (s)", "Length (s)"], text: false, asset: false },
  spawnRules: { asset: false, text: false },
  abilityRules: { value: ["Strop DPS slotu (validátor)", "Slot DPS cap (validator)"], value2: ["Max cooldown (s, validátor)", "Max cooldown (s, validator)"], text: false, asset: false },
  actionButtons: { value2: ["Tón tlačítka (0–6)", "Button tone (0–6)"] },
  heroStats: { value: ["Koeficient efektu", "Effect coefficient"], value2: ["Strop (0 = bez stropu)", "Cap (0 = no cap)"] },
  abilityCores: { value: ["Násobek poškození", "Damage multiplier"], value2: ["Cooldown (s)", "Cooldown (s)"] },
  abilityMods: { value: ["Síla komponenty (1 = základ)", "Component strength (1 = default)"] },
};

/** Pole konkrétního prvku: u akčních tlačítek má hodnota význam jen
 * u tooltip parametrů, tón jen u akcí – zbytek se nezobrazí. */
function specFor(cat: string, item: CatalogItem): FieldSpec {
  if (cat === "actionButtons") {
    if (item.id === "tooltip-hover-delay") {
      return { value: ["Prodleva tooltipu při najetí (ms)", "Tooltip hover delay (ms)"], text: false, asset: false };
    }
    if (item.id === "tooltip-long-press") {
      return { value: ["Dlouhý stisk pro tooltip (ms)", "Long press for tooltip (ms)"], text: false, asset: false };
    }
    if (item.id === "tooltip-max-width") {
      return { value: ["Max šířka tooltipu (px)", "Tooltip max width (px)"], text: false, asset: false };
    }
    return { value2: ["Tón tlačítka (0–6)", "Button tone (0–6)"] };
  }
  return FIELDS[cat] ?? { value: ["Hodnota", "Value"], value2: ["Hodnota 2", "Value 2"] };
}

/** Prvky katalogu, jejichž hodnotu engine nečte (jen poznámka
 * pravidla) – v editoru se vůbec nenabízejí. */
const DEAD_EDITOR_ITEMS = new Set(["balance:activeProgressOnly"]);
export const isEditableCatalogItem = (cat: string, item: CatalogItem): boolean =>
  !DEAD_EDITOR_ITEMS.has(`${cat}:${item.id}`);

/** Krátce, co změna prvku ve hře udělá – u každého formuláře. */
const EFFECT_HINTS: Record<string, [string, string]> = {
  classes: ["Zásah a interval třídy v boji (DPS, nameplate).", "Class hit and attack interval in combat (DPS, nameplate)."],
  abilities: ["Násobek, cooldown a parametry efektu schopnosti v boji i tooltipu.", "Ability multiplier, cooldown and effect parameters in combat and tooltip."],
  talents: ["Efekt za bod a strop talentu na panelu Hrdina.", "Effect per point and talent cap on the Hero panel."],
  comboLevels: ["Prahy Combo Points a násobič klepnutí.", "Combo Points thresholds and tap multiplier."],
  levelUpgrades: ["Bonus trvalého vylepšení za bod z level-upu.", "Permanent upgrade bonus per level-up point."],
  clickTree: ["Efekt a cena uzlu stromu klikání.", "Click Tree node effect and cost."],
  zones: ["Násobič životů nepřátel zóny.", "Zone enemy HP multiplier."],
  enemies: ["Životy, poškození, interval a individuální šance na loot tohoto nepřítele.", "HP, damage, interval and this enemy’s individual loot chance."],
  weapons: ["Bojové parametry základního útoku zbraně.", "Base weapon attack combat parameters."],
  bosses: ["Životy a interval bosse zóny.", "Zone boss HP and interval."],
  affixes: ["Základní hodnota affixu na novém lootu.", "Affix base value on new loot."],
  rarities: ["Síla a počet affixů nového lootu dané vzácnosti.", "Power and affix count of new loot of this rarity."],
  loot: ["Šance na loot v zóně.", "Loot chance in the zone."],
  constellation: ["Bonus a cena uzlu souhvězdí.", "Constellation node bonus and cost."],
  achievements: ["Cíl achievementu a odměna ve střepech času.", "Achievement goal and time-shard reward."],
  fx: ["Částice, trvání, pohyb, tvar a paleta efektu v aréně.", "Effect particles, duration, motion, shape and palette in the arena."],
  balance: ["Globální parametr enginu (ceny, odměny, prahy, combo, batoh…).", "Global engine parameter (prices, rewards, thresholds, combo, bag…)."],
  towerBosses: ["Životy a interval bosse věže.", "Tower boss HP and interval."],
  towerAffixes: ["Životy a poškození nepřátel věže při tomto affixu.", "Tower enemy HP and damage under this affix."],
  echoChallenges: ["Síla a časový limit výzvy ozvěn.", "Echo challenge power and time limit."],
  unlocks: ["Práh odemčení prvku hry.", "Game element unlock threshold."],
  events: ["Síla bonusu a cíl týdenní události.", "Weekly event bonus strength and goal."],
  factions: ["Reputace za zabití a bonus za hodnost frakce.", "Reputation per kill and faction rank bonus."],
  factionOffers: ["Cena a potřebná hodnost frakční nabídky.", "Faction offer price and required rank."],
  pets: ["Poškození a interval mazlíčka v boji.", "Pet damage and interval in combat."],
  eggs: ["Šance na vejce mazlíčka.", "Pet egg drop chance."],
  dawnTree: ["Cena a velikost bonusu uzlu stromu úsvitu.", "Dawn Tree node cost and bonus size."],
  expeditions: ["Trvání a násobič odměn expedice.", "Expedition duration and reward multiplier."],
  sets: ["Bonus setu za 2 a 4 kusy.", "Set bonus for 2 and 4 pieces."],
  setPieces: ["Síla kusu setu na novém lootu.", "Set piece power on new loot."],
  legendaryWeapons: ["Cíl mise a síla legendární zbraně.", "Legendary weapon mission goal and power."],
  music: ["Tempo a základní tón hudební smyčky.", "Music loop tempo and base note."],
  sfx: ["Frekvence, délka, vlna a stereo zvukového efektu.", "Sound effect frequency, length, wave and stereo."],
  spawnRules: ["Složení nepřátel, elita, speciální a škálování zóny.", "Enemy composition, elite, specials and zone scaling."],
  abilityRules: ["Stropy validátoru schopností v editoru (varování u schopnosti).", "Ability validator caps in the editor (warnings on abilities)."],
  actionButtons: ["Popisek, popis, ikona a tón akčního tlačítka / parametry tooltipů.", "Action button label, description, icon and tone / tooltip parameters."],
  heroStats: ["Koeficient a strop statistiky hrdiny.", "Hero statistic coefficient and cap."],
  abilityCores: ["Násobek a cooldown jádra dílny schopností.", "Workshop core multiplier and cooldown."],
  abilityMods: ["Síla komponenty dílny schopností.", "Workshop component strength."],
};

export type EditorTarget =
  | { type: "catalog"; cat: string; id: string }
  | { type: "item"; uid: string }
  | { type: "asset"; kind: string; labelCs: string; labelEn: string };

type Update = (fn: (s: GameState) => void) => void;

/** Nahrání vlastního obrázku assetu: zmenší na max 256 px a uloží
 * jako data URL do savu (assetOverrides podle kind). */
function useAssetUpload(
  update: Update, kind: string, lang: Lang,
  setNotice: (msg: string) => void,
) {
  const fileRef = useRef<HTMLInputElement>(null);
  const onFile = (file: File | undefined) => {
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setNotice(lang === "cs" ? "Vyber obrázek (PNG/JPG/WebP)." : "Pick an image (PNG/JPG/WebP).");
      return;
    }
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      const scale = Math.min(1, 256 / Math.max(img.width, img.height, 1));
      const canvas = document.createElement("canvas");
      canvas.width = Math.max(1, Math.round(img.width * scale));
      canvas.height = Math.max(1, Math.round(img.height * scale));
      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      const dataUrl = canvas.toDataURL("image/png");
      if (dataUrl.length > 400_000) {
        setNotice(lang === "cs"
          ? "Obrázek je moc velký i po zmenšení."
          : "The image is too large even after downscaling.");
        return;
      }
      update((s) => {
        s.assetOverrides = { ...(s.assetOverrides ?? {}), [kind]: dataUrl };
      });
      setNotice(lang === "cs"
        ? "Vlastní asset platí hned všude, kde se prvek kreslí."
        : "Your asset now applies everywhere the element is drawn.");
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      setNotice(lang === "cs" ? "Obrázek se nepodařilo načíst." : "Could not load the image.");
    };
    img.src = url;
  };
  return { fileRef, onFile };
}

/** Sekce grafického assetu: náhled, varianty, jiný typ, vlastní
 * obrázek a návrat na původní. Rychlá změna jedním klepnutím. */
function AssetSection({ state, update, lang, kind, seed, onSeed, onKind }: {
  state: GameState; update: Update; lang: Lang;
  kind: string; seed: number;
  onSeed?: (seed: number) => void;
  onKind?: (kind: string) => void;
}) {
  const cs = lang === "cs";
  const [notice, setNotice] = useState("");
  const [kindQuery, setKindQuery] = useState("");
  const [showKinds, setShowKinds] = useState(false);
  const { fileRef, onFile } = useAssetUpload(update, kind, lang, setNotice);
  const hasOverride = Boolean(state.assetOverrides?.[kind]);
  const kinds = useMemo(() => {
    const set = new Set<string>();
    for (const list of Object.values(catalogsOf(state))) {
      for (const item of list) set.add(item.kind);
    }
    return [...set].sort();
  }, [state]);
  const filteredKinds = kinds
    .filter((k) => k.toLowerCase().includes(kindQuery.trim().toLowerCase()))
    .slice(0, 48);
  return (
    <div className="rounded-xl bg-[#0D1420] p-2">
      <div className="flex items-center gap-2.5">
        <PixelSprite kind={kind} seed={seed} size={56} alt="" />
        <div className="min-w-0 flex-1">
          <div className="text-[11px] font-black uppercase tracking-wide text-[#93A7BA]">
            {cs ? "Grafický asset" : "Graphic asset"}
          </div>
          <div className="truncate text-[11px] font-bold text-[#5D6C7A]">{kind}</div>
          {hasOverride && (
            <div className="text-[11px] font-black text-[#F2B84B]">
              {cs ? "Vlastní obrázek aktivní" : "Custom image active"}
            </div>
          )}
        </div>
      </div>
      {onSeed && (
        <>
          <div className="mb-1 pt-2 text-[11px] font-bold text-[#93A7BA]">
            {t(lang, "assetVariant")}
          </div>
          <div className="flex flex-wrap gap-1">
            {Array.from({ length: 12 }, (_, i) => {
              const variantSeed = hashSeed(kind) + i * 131;
              return (
                <TipWrap key={i} lang={lang} className="inline-flex" tip={{
                  title: `${t(lang, "assetVariant")} ${i + 1}`,
                  body: cs ? "Stejný typ assetu, jiná paleta a detaily." : "Same asset type, different palette and details.",
                  statusLine: seed === variantSeed ? (cs ? "Aktivní varianta" : "Active variant") : undefined,
                  statusTone: "ok",
                }}>
                  <button type="button"
                    aria-label={`${t(lang, "assetVariant")} ${i + 1}`}
                    aria-pressed={seed === variantSeed}
                    className={`ui-btn flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg border-2 p-0.5 ${seed === variantSeed ? "border-[#43DCC2]" : "border-[#26384A]"}`}
                    onClick={() => onSeed(variantSeed)}>
                    <PixelSprite kind={kind} seed={variantSeed} size={34} alt="" />
                  </button>
                </TipWrap>
              );
            })}
          </div>
        </>
      )}
      <div className="flex flex-wrap gap-1.5 pt-2">
        <button type="button"
          className="ui-btn min-h-[44px] rounded-xl border-2 border-[#43DCC2] bg-[#173A3A] px-3 text-[12px] font-black text-[#8FF0DC]"
          aria-label={cs ? "Nahrát vlastní obrázek assetu" : "Upload a custom asset image"}
          onClick={() => fileRef.current?.click()}>
          {cs ? "Nahrát obrázek" : "Upload image"}
        </button>
        <input ref={fileRef} type="file" accept="image/png,image/jpeg,image/webp"
          className="hidden" aria-hidden="true" tabIndex={-1}
          onChange={(e) => { onFile(e.target.files?.[0]); e.target.value = ""; }} />
        {onKind && (
          <button type="button" aria-expanded={showKinds}
            className="ui-btn min-h-[44px] rounded-xl border-2 border-[#3B536A] bg-[#131E2B] px-3 text-[12px] font-black"
            aria-label={cs ? "Vybrat jiný typ assetu" : "Pick another asset type"}
            onClick={() => setShowKinds(!showKinds)}>
            {cs ? "Jiný typ assetu" : "Other asset type"}
          </button>
        )}
        {hasOverride && (
          <button type="button"
            className="ui-btn min-h-[44px] rounded-xl border-2 border-[#F06B78] bg-[#3a1a24] px-3 text-[12px] font-black text-[#F2A7B5]"
            aria-label={cs ? "Vrátit původní asset" : "Restore the original asset"}
            onClick={() => {
              update((s) => {
                const next = { ...(s.assetOverrides ?? {}) };
                delete next[kind];
                s.assetOverrides = next;
              });
              setNotice(cs ? "Původní asset je zpět." : "Original asset restored.");
            }}>
            {cs ? "Původní asset" : "Original asset"}
          </button>
        )}
      </div>
      {showKinds && onKind && (
        <div className="pt-2">
          <input aria-label={cs ? "Hledat typ assetu" : "Search asset type"}
            placeholder={cs ? "Hledat typ (např. icon:sword)" : "Search type (e.g. icon:sword)"}
            value={kindQuery} onChange={(e) => setKindQuery(e.target.value)}
            className="min-h-[44px] w-full rounded-lg bg-[#131E2B] px-2 py-1.5 text-sm text-[#F3F6F8]" />
          <div className="flex flex-wrap gap-1 pt-1.5">
            {filteredKinds.map((k) => (
              <button key={k} type="button" aria-label={k} title={k}
                aria-pressed={k === kind}
                className={`ui-btn flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg border-2 p-0.5 ${k === kind ? "border-[#43DCC2]" : "border-[#26384A]"}`}
                onClick={() => { onKind(k); setShowKinds(false); }}>
                <PixelSprite kind={k} seed={seed} size={34} alt="" />
              </button>
            ))}
            {filteredKinds.length === 0 && (
              <p className="py-2 text-[12px] text-[#93A7BA]">—</p>
            )}
          </div>
        </div>
      )}
      {notice && <p role="status" className="pt-1.5 text-[11px] font-bold text-[#43DCC2]">{notice}</p>}
    </div>
  );
}

/** Formulář jednoho prvku katalogu: jen pole, která něco změní. */
function EditorItemForm({ state, update, lang, cat, item, footer }: {
  state: GameState; update: Update; lang: Lang;
  cat: string; item: CatalogItem; footer?: ReactNode;
}) {
  const cs = lang === "cs";
  const cats = catalogsOf(state);
  const spec = specFor(cat, item);
  const [previewing, setPreviewing] = useState(false);
  const patch = (changes: Partial<CatalogItem>) => {
    update((s) => {
      const base = catalogsOf(s);
      s.catalogs = {
        ...base,
        [cat]: (base[cat] ?? []).map((i) => (i.id === item.id ? { ...i, ...changes } : i)),
      };
    });
  };
  const numField = (
    label: [string, string], value: number,
    apply: (n: number) => void,
  ) => (
    <label className="field-label">{cs ? label[0] : label[1]}
      <input aria-label={cs ? label[0] : label[1]} type="number" step="any"
        value={value}
        onChange={(e) => {
          const n = Number(e.target.value);
          apply(Number.isFinite(n) ? Math.max(-1e9, Math.min(1e9, n)) : 0);
        }} />
    </label>
  );
  const stopPreview = () => {
    if (previewing) stopMusicPreview();
    setPreviewing(false);
  };

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center gap-3">
        <PixelSprite kind={item.kind} seed={item.seed} size={56} alt={cs ? item.nameCs : item.nameEn} />
        <div className="min-w-0 flex-1">
          <div className="truncate text-sm font-bold text-[#F3F6F8]">
            {cs ? item.nameCs : item.nameEn}
          </div>
          <div className="text-[11px] text-[#93A7BA]">
            {CATEGORY_LABELS[cat]?.[lang] ?? cat} · {item.id}
          </div>
          <div className="text-[11px] text-[#93A7BA]">
            {t(lang, "origin")}: {t(lang, "originText")} {assetHash(item.id, item.seed)}
          </div>
        </div>
      </div>

      {EFFECT_HINTS[cat] && (
        <p className="rounded-xl bg-[#173A3A] px-2.5 py-1.5 text-[11px] font-black leading-snug text-[#8FF0DC]">
          {cs ? "Co změna udělá: " : "What this changes: "}
          {cs ? EFFECT_HINTS[cat]![0] : EFFECT_HINTS[cat]![1]}
        </p>
      )}
      <div className="grid grid-cols-2 gap-2">
        {spec.text !== false && (
          <>
            <label className="field-label">{t(lang, "nameCs")}
              <input aria-label={t(lang, "nameCs")} value={item.nameCs}
                onChange={(e) => patch({ nameCs: e.target.value })} />
            </label>
            <label className="field-label">{t(lang, "nameEn")}
              <input aria-label={t(lang, "nameEn")} value={item.nameEn}
                onChange={(e) => patch({ nameEn: e.target.value })} />
            </label>
          </>
        )}
        {spec.value && numField(spec.value, item.value, (n) => patch({ value: n }))}
        {spec.value2 && numField(spec.value2, item.value2, (n) => patch({ value2: n }))}
        {spec.text !== false && (
          <>
            <label className="field-label col-span-2">{t(lang, "descCs")}
              <input aria-label={t(lang, "descCs")} value={item.descCs}
                onChange={(e) => patch({ descCs: e.target.value })} />
            </label>
            <label className="field-label col-span-2">{t(lang, "descEn")}
              <input aria-label={t(lang, "descEn")} value={item.descEn}
                onChange={(e) => patch({ descEn: e.target.value })} />
            </label>
          </>
        )}
      </div>

      {cat === "actionButtons" && item.id.startsWith("action-") && (
        <label className="field-label">
          {cs ? "Tón tlačítka podle důsledku akce" : "Button tone by action consequence"}
          <select aria-label={cs ? "Tón tlačítka" : "Button tone"}
            value={ACTION_TONES[item.value2] ?? "neutral"}
            onChange={(e) => patch({
              value2: Math.max(0, ACTION_TONES.indexOf(e.target.value as typeof ACTION_TONES[number])),
            })}>
            {ACTION_TONES.map((tone, i) => (
              <option key={tone} value={tone}>{i} · {tone}</option>
            ))}
          </select>
        </label>
      )}

      {cat === "enemies" && (
        <div className="rounded-xl bg-[#0D1420] p-2">
          <p className="pb-1.5 text-[11px] font-black text-[#8FF0DC]">Individuální drop tohoto nepřítele · prázdné = použít globální šanci zóny</p>
          <label className="field-label">Šance na předmět (0–1; 0,12 = 12 %)
            <input aria-label="Individuální šance na drop předmětu" type="number" min="0" max="1" step="0.01"
              value={item.dropChance ?? ""} placeholder="Globální šance"
              onChange={(e) => {
                const raw = e.target.value;
                const next = raw.trim() === "" ? undefined : Math.max(0, Math.min(1, Number(raw)));
                patch({ dropChance: next });
              }} />
          </label>
        </div>
      )}

      {cat === "weapons" && (() => {
        const attack = { secondHit: item.attack?.secondHit ?? 0, comboCharge: item.attack?.comboCharge ?? (item.id === "weapon-staff" ? 0.10 : item.id === "weapon-hammer" ? 0.20 : 0) };
        return <div className="rounded-xl bg-[#0D1420] p-2">
          <p className="pb-1.5 text-[11px] font-black text-[#8FF0DC]">Combat Attack Designer · hodnoty se používají při skutečném útoku</p>
          <div className="grid grid-cols-2 gap-1.5">
            {numField(["Druhý zásah (podíl poškození)", "Second hit (damage fraction)"], attack.secondHit,
              (n) => patch({ attack: { ...attack, secondHit: Math.max(0, Math.min(3, n)) } }))}
            {numField(["Bonus nabíjení comba", "Combo charge bonus"], attack.comboCharge,
              (n) => patch({ attack: { ...attack, comboCharge: Math.max(0, Math.min(3, n)) } }))}
          </div>
        </div>;
      })()}

      {cat === "spawnRules" && item.spawn && (() => {
        const spawn = item.spawn;
        const patchSpawn = (changes: Partial<SpawnParams>) =>
          patch({ spawn: { ...spawn, ...changes } });
        const archNames = cs
          ? ["Slizoun", "Šelma", "Kostlivec", "Skřet", "Golem", "Pavouk", "Duch", "Houbák"]
          : ["Slime", "Beast", "Skeleton", "Imp", "Golem", "Spider", "Ghost", "Shroom"];
        return (
          <div className="rounded-xl bg-[#0D1420] p-2">
            <p className="pb-1.5 text-[11px] font-black text-[#8FF0DC]">
              {cs
                ? "Váhy archetypů, elita, speciální a škálování zóny – projeví se hned ve hře"
                : "Archetype weights, elite, specials and zone scaling – applies in game immediately"}
            </p>
            <div className="grid grid-cols-4 gap-1.5">
              {ENEMY_ARCHETYPES.map((arch, i) =>
                numField([archNames[i] ?? arch, archNames[i] ?? arch],
                  spawn.weights[i] ?? 0,
                  (n) => {
                    const weights = [...spawn.weights];
                    weights[i] = Math.max(0, n);
                    patchSpawn({ weights });
                  }))}
              {numField(["Elita po zabitích", "Elite after kills"], spawn.eliteKill,
                (n) => patchSpawn({ eliteKill: Math.min(9, Math.max(1, Math.floor(n) || 5)) }))}
              {numField(["Speciální šance %", "Special chance %"],
                Math.round(spawn.specialChance * 100),
                (n) => patchSpawn({ specialChance: Math.min(50, Math.max(0, n)) / 100 }))}
              {numField(["Životy ×", "HP ×"], spawn.hpScale,
                (n) => patchSpawn({ hpScale: Math.min(2, Math.max(0.5, n || 1)) }))}
              {numField(["Poškození ×", "Damage ×"], spawn.dmgScale,
                (n) => patchSpawn({ dmgScale: Math.min(2, Math.max(0.5, n || 1)) }))}
              {numField(["Interval ×", "Interval ×"], spawn.intervalScale,
                (n) => patchSpawn({ intervalScale: Math.min(1.6, Math.max(0.6, n || 1)) }))}
            </div>
          </div>
        );
      })()}

      {cat === "abilities" && (() => {
        const params = abilityParamsOf(item);
        const patchParams = (changes: Partial<typeof params>) =>
          patch({ ability: { ...params, ...changes } });
        const pField = (
          key: "amount" | "amount2" | "duration" | "hits" | "critBonus",
          labelCs: string, labelEn: string,
        ) => (
          <label key={key} className="field-label">
            {cs ? labelCs : labelEn}
            <input aria-label={cs ? labelCs : labelEn}
              type="number" step="any" value={params[key]}
              onChange={(e) => {
                const n = Number(e.target.value);
                patchParams({ [key]: Number.isFinite(n) ? n : 0 });
              }} />
          </label>
        );
        return (
          <div className="rounded-xl bg-[#0D1420] p-2">
            <div className="grid grid-cols-3 gap-1.5">
              <label className="field-label col-span-3">
                {cs ? "Vedlejší efekt schopnosti" : "Ability side effect"}
                <select aria-label={cs ? "Vedlejší efekt" : "Side effect"}
                  value={params.effect}
                  onChange={(e) => patchParams({ effect: e.target.value as AbilityEffect })}>
                  {ABILITY_EFFECTS.map((effect) => (
                    <option key={effect} value={effect}>
                      {ABILITY_EFFECT_LABELS[effect][lang]}
                    </option>
                  ))}
                </select>
              </label>
              {pField("amount", "Velikost efektu", "Effect amount")}
              {pField("amount2", "Práh / cena", "Threshold / cost")}
              {pField("duration", "Trvání (s)", "Duration (s)")}
              {pField("hits", "Počet zásahů", "Hits")}
              {pField("critBonus", "Bonus kritu", "Crit bonus")}
            </div>
            <p className="pt-1.5 text-[11px] font-bold leading-snug text-[#8FF0DC]">
              {abilitySummaryText(item, item.value2, lang)}
              {abilityEffectText(params, 0, lang)
                ? " · " + abilityEffectText(params, 0, lang) : ""}
            </p>
            {(() => {
              const overrides = new Map(
                (cats.abilityRules ?? []).map((r) => [r.id,
                  { dpsCap: r.value, cdMax: r.value2 }]));
              const ultCd = cats.balance?.find((b) => b.id === "ultCooldown")?.value ?? 50;
              const warnings = validateAbility(item, overrides, ultCd);
              return warnings.length > 0 ? (
                <div role="alert" className="mt-1.5 rounded-lg border border-[#F0A58F] bg-[#3a1a24] p-1.5">
                  <p className="text-[11px] font-black text-[#F0A58F]">
                    {cs ? "⚠ Mimo pravidla schopností:" : "⚠ Outside the ability rules:"}
                  </p>
                  {warnings.map((w) => (
                    <p key={w.code} className="text-[11px] leading-snug text-[#ffd0c2]">
                      {cs ? w.cs : w.en}
                    </p>
                  ))}
                </div>
              ) : (
                <p className="pt-1 text-[11px] font-bold text-[#62D6A4]">
                  {cs
                    ? "✓ V rámci pravidel schopností (rozpočet slotu, cooldown, stropy efektů)."
                    : "✓ Within the ability rules (slot budget, cooldown, effect caps)."}
                </p>
              );
            })()}
          </div>
        );
      })()}

      {cat === "fx" && item.fx && (
        <>
          <FxPreview fxId={item.id} seed={item.seed}
            particles={item.value} duration={item.value2} lang={lang}
            params={item.fx} entry={item} />
          <div className="grid grid-cols-3 gap-1.5">
            <label className="field-label">{cs ? "Pohyb" : "Motion"}
              <select aria-label={cs ? "Pohyb efektu" : "Effect motion"}
                value={item.fx.motion}
                onChange={(e) => patch({
                  fx: { ...item.fx!, motion: e.target.value as FxParams["motion"] },
                })}>
                {FX_MOTIONS.map((m) => <option key={m} value={m}>{m}</option>)}
              </select>
            </label>
            <label className="field-label">{cs ? "Tvar" : "Shape"}
              <select aria-label={cs ? "Tvar efektu" : "Effect shape"}
                value={item.fx.shape}
                onChange={(e) => patch({
                  fx: { ...item.fx!, shape: e.target.value },
                })}>
                {FX_SHAPES.map((shape) => <option key={shape} value={shape}>{shape}</option>)}
              </select>
            </label>
            <label className="field-label">{cs ? "Kotva" : "Anchor"}
              <select aria-label={cs ? "Kotva efektu" : "Effect anchor"}
                value={item.fx.anchor}
                onChange={(e) => patch({
                  fx: { ...item.fx!, anchor: e.target.value as FxParams["anchor"] },
                })}>
                <option value="target">{cs ? "cíl" : "target"}</option>
                <option value="caster">{cs ? "sesilatel" : "caster"}</option>
              </select>
            </label>
            {([
              ["windup", cs ? "Nápřah s" : "Windup s", 0, 1.5, 0.01],
              ["travel", cs ? "Let s" : "Travel s", 0, 2, 0.01],
              ["scale", cs ? "Měřítko" : "Scale", 0.25, 3, 0.05],
              ["shake", cs ? "Otřes" : "Shake", 0, 1, 0.05],
              ["hitstop", "Hitstop s", 0, 0.2, 0.005],
            ] as const).map(([key, label, min, max, step]) => (
              <label key={key} className="field-label">{label} {item.fx![key].toFixed(2)}
                <input aria-label={label} type="range" min={min} max={max} step={step}
                  value={item.fx![key]}
                  onChange={(e) => patch({
                    fx: { ...item.fx!, [key]: Number(e.target.value) },
                  })} />
              </label>
            ))}
            <div className="field-label">{cs ? "Paleta" : "Palette"}
              <div className="flex gap-1">
                {item.fx.palette.map((color, i) => (
                  <input key={i} aria-label={`${cs ? "Barva" : "Color"} ${i + 1}`}
                    type="color" value={color} className="!h-9 !w-10 !p-0.5"
                    onChange={(e) => {
                      const palette = [...item.fx!.palette] as FxParams["palette"];
                      palette[i] = e.target.value;
                      patch({ fx: { ...item.fx!, palette } });
                    }} />
                ))}
              </div>
            </div>
          </div>
        </>
      )}

      {(cat === "sfx" || cat === "music") && (
        <div className="flex items-center gap-2">
          <PixelSprite kind={cat === "music" ? "icon:music" : "icon:sound"}
            seed={item.seed} size={44} alt="" />
          <ActionButton action={previewing && cat === "music" ? "stop" : "play"} lang={lang} full
            label={t(lang, previewing && cat === "music" ? "stopPreview" : "playPreview")}
            ariaLabel={`${t(lang, previewing && cat === "music" ? "stopPreview" : "playPreview")}: ${cs ? item.nameCs : item.nameEn}`}
            onClick={() => {
              syncAudioSettings(state.settings);
              if (cat === "music") {
                if (previewing) { stopMusicPreview(); setPreviewing(false); }
                else { previewMusic(item.id, cats); setPreviewing(true); }
              } else {
                playSfx(item.id, { cats, force: true });
              }
            }} />
          <span className="text-[11px] font-bold text-[#93A7BA]">
            {cat === "music"
              ? `${item.value} BPM · MIDI ${item.value2}`
              : `${item.value} Hz · ${item.value2} s`}
          </span>
          {previewing && cat === "music" && (
            <button type="button" className="hidden" aria-hidden="true"
              onClick={stopPreview} />
          )}
        </div>
      )}

      {cat === "sfx" && item.audio && (
        <div className="grid grid-cols-3 gap-1.5">
          <label className="field-label">{cs ? "Vlna" : "Wave"}
            <select aria-label={cs ? "Vlna zvuku" : "Sound wave"}
              value={item.audio.wave}
              onChange={(e) => patch({
                audio: { ...item.audio!, wave: e.target.value as OscillatorType },
              })}>
              {["sine", "triangle", "square", "sawtooth"].map((w) => (
                <option key={w} value={w}>{w}</option>
              ))}
            </select>
          </label>
          {([
            ["pan", "Stereo", -1, 1, 0.05],
            ["echo", cs ? "Ozvěna" : "Echo", 0, 1, 0.05],
            ["detune", "Detune ¢", 0, 200, 2],
            ["noise", cs ? "Šum" : "Noise", 0, 1, 0.05],
            ["slide", cs ? "Skluz" : "Slide", 0.1, 4, 0.05],
          ] as const).map(([key, label, min, max, step]) => (
            <label key={key} className="field-label">{label} {item.audio![key].toFixed(2)}
              <input aria-label={label} type="range" min={min} max={max} step={step}
                value={item.audio![key]}
                onChange={(e) => patch({
                  audio: { ...item.audio!, [key]: Number(e.target.value) },
                })} />
            </label>
          ))}
        </div>
      )}

      {spec.asset !== false && (
        <AssetSection state={state} update={update} lang={lang}
          kind={item.kind} seed={item.seed}
          onSeed={(seed) => patch({ seed })}
          onKind={(kind) => patch({ kind })} />
      )}
      {footer}
      <p className="text-center text-[11px] text-[#93A7BA]">{t(lang, "editorNote")}</p>
    </div>
  );
}

/** Malý panel nastavení prvku po kliknutí v Editor módu (2.5.0). */
export function EditorSheet({ state, update, lang, target, close }: {
  state: GameState; update: Update; lang: Lang;
  target: EditorTarget; close: () => void;
}) {
  const cs = lang === "cs";
  const cats = catalogsOf(state);
  let title = cs ? "Editor" : "Editor";
  let body: ReactNode = null;
  if (target.type === "catalog") {
    const item = (cats[target.cat] ?? []).find((i) => i.id === target.id);
    if (item) {
      title = cs ? item.nameCs : item.nameEn;
      body = <EditorItemForm state={state} update={update} lang={lang}
        cat={target.cat} item={item} />;
    }
  } else if (target.type === "item") {
    const item = state.inventory.find((i) => i.uid === target.uid)
      ?? Object.values(state.equipped).find((i) => i?.uid === target.uid);
    if (item) {
      title = itemDisplayName(item, lang);
      const kind = itemSpriteKind(item);
      body = (
        <div className="flex flex-col gap-2">
          <p className="text-[12px] font-bold text-[#93A7BA]">
            {cs
              ? "Předmět z batohu: změna varianty i vlastního obrázku platí hned v batohu, na zemi i v detailu."
              : "Bag item: variant and custom image changes apply immediately in the bag, on the ground and in the detail."}
          </p>
          <AssetSection state={state} update={update} lang={lang}
            kind={kind} seed={item.seed}
            onSeed={(seed) => update((s) => {
              const inBag = s.inventory.find((i) => i.uid === item.uid);
              if (inBag) inBag.seed = seed;
              for (const slot of Object.keys(s.equipped) as (keyof typeof s.equipped)[]) {
                const eq = s.equipped[slot];
                if (eq?.uid === item.uid) eq.seed = seed;
              }
            })} />
        </div>
      );
    }
  } else {
    title = cs ? target.labelCs : target.labelEn;
    body = (
      <div className="flex flex-col gap-2">
        <p className="text-[12px] font-bold text-[#93A7BA]">
          {cs
            ? "Grafický asset prvku: nahraj vlastní obrázek, platí hned všude. Původní vrátíš jedním tlačítkem."
            : "Element graphic asset: upload your own image, it applies everywhere at once. Restore the original with one button."}
        </p>
        <AssetSection state={state} update={update} lang={lang}
          kind={target.kind} seed={hashSeed(target.kind)} />
      </div>
    );
  }
  return (
    <div className="absolute inset-0 z-[70] flex items-end justify-center bg-black/60 p-2 pb-safe sm:items-center"
      role="dialog" aria-label={`${cs ? "Editor" : "Editor"}: ${title}`}
      data-editor-ui="">
      <div className="detail-in panel-scroll max-h-full w-full max-w-[440px] rounded-2xl border-2 border-[#F2B84B] bg-[#131E2B] p-3">
        <div className="flex items-center gap-2 pb-2">
          <PixelSprite kind="icon:editor" seed={hashSeed("editor")} size={28} alt="" />
          <h3 className="min-w-0 flex-1 truncate text-[15px] font-black">{title}</h3>
          <ActionButton action="close" lang={lang} onClick={close} />
        </div>
        {body ?? (
          <p className="py-4 text-center text-sm text-[#93A7BA]">
            {cs ? "Prvek už v katalogu není." : "The element is no longer in the catalog."}
          </p>
        )}
      </div>
    </div>
  );
}

export function EditorPanel({
  state, update, lang,
}: {
  state: GameState;
  update: Update;
  lang: Lang;
}) {
  const cs = lang === "cs";
  const cats = catalogsOf(state);
  const [cat, setCat] = useState<string>("classes");
  const [page, setPage] = useState(0);
  const [query, setQuery] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [jsonText, setJsonText] = useState("");
  const [showJson, setShowJson] = useState(false);
  const [notice, setNotice] = useState("");

  const items = useMemo(() => {
    const all = (cats[cat] ?? []).filter((i) => isEditableCatalogItem(cat, i));
    const q = query.trim().toLowerCase();
    return q ? all.filter((i) => (i.nameCs + i.nameEn + i.id).toLowerCase().includes(q)) : all;
  }, [cats, cat, query]);

  const pages = Math.max(1, Math.ceil(items.length / PAGE));
  const safePage = Math.min(page, pages - 1);
  const pageItems = items.slice(safePage * PAGE, safePage * PAGE + PAGE);
  const selected = (cats[cat] ?? []).find((i) => i.id === selectedId) ?? null;

  const exportJson = () => {
    setJsonText(JSON.stringify(catalogsOf(state), null, 1));
    setShowJson(true);
  };

  const importJson = () => {
    try {
      const clean = sanitizeCatalogs(JSON.parse(jsonText) as unknown);
      if (!clean) throw new Error("bad");
      update((s) => { s.catalogs = clean; });
      setNotice(cs ? "Import hotový, změny platí hned." : "Import done, changes apply now.");
      setShowJson(false);
    } catch {
      setNotice(cs ? "Neplatný JSON." : "Invalid JSON.");
    }
  };

  const download = () => {
    const blob = new Blob([JSON.stringify(catalogsOf(state), null, 1)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "ozveny-editor.json";
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
  };

  if (selected) {
    return (
      <div className="flex flex-1 flex-col gap-2">
        <div className="flex items-center justify-between">
          <span className="text-[12px] font-black text-[#43DCC2]">
            {CATEGORY_LABELS[cat]?.[lang] ?? cat}
          </span>
          <ActionButton action="close" lang={lang}
            onClick={() => setSelectedId(null)} />
        </div>
        <EditorItemForm state={state} update={update} lang={lang}
          cat={cat} item={selected} />
      </div>
    );
  }

  return (
    <div className="flex flex-1 flex-col gap-2">
      <p className="rounded-xl bg-[#0D1420] px-2.5 py-2 text-[12px] font-bold leading-snug text-[#B8C5D1]">
        {cs
          ? "Jen prvky a pole, která engine nebo UI skutečně čte – u každého prvku je napsané, co změna udělá. Velikost, popis a umístění prvků rozhraní mění UI vrstva (Editor mód → UI vrstva, uložení 2× potvrzení)."
          : "Only elements and fields the engine or UI actually reads – every element says what the change does. Element size, text and placement live in the UI layer (Editor mode → UI layer, double-confirm save)."}
      </p>
      <div className="grid grid-cols-7 justify-items-center gap-1">
        {EDITOR_CATEGORIES.map((c) => {
          const first = (cats[c] ?? [])[0];
          return (
            <TipWrap key={c} lang={lang} className="inline-flex" tip={{
              title: CATEGORY_LABELS[c]?.[lang] ?? c,
              body: cs
                ? `${(cats[c] ?? []).filter((i) => isEditableCatalogItem(c, i)).length} prvků s reálnou konfigurací.`
                : `${(cats[c] ?? []).filter((i) => isEditableCatalogItem(c, i)).length} elements with real configuration.`,
              statusLine: cat === c ? (cs ? "Otevřená kategorie" : "Open category") : undefined,
              statusTone: "ok",
            }}>
              <button type="button"
                aria-label={`${CATEGORY_LABELS[c]?.[lang] ?? c} (${(cats[c] ?? []).filter((i) => isEditableCatalogItem(c, i)).length})`}
                aria-pressed={cat === c}
                className={`ui-btn relative flex h-[46px] w-[46px] flex-col items-center justify-center rounded-xl border-2 bg-[#131E2B] ${cat === c ? "ui-selected border-[#43DCC2]" : "border-[#3B536A]"}`}
                onClick={() => { setCat(c); setPage(0); }}>
                <PixelSprite kind={first?.kind ?? "icon:more"} seed={first?.seed ?? hashSeed(c)} size={30} alt="" />
                <span className="absolute -right-1 -top-1 rounded-full bg-[#F2B84B] px-1 text-[8px] font-black text-[#241A02]">
                  {(cats[c] ?? []).filter((i) => isEditableCatalogItem(c, i)).length}
                </span>
              </button>
            </TipWrap>
          );
        })}
      </div>
      <div className="text-center text-[12px] font-black text-[#43DCC2]">
        {CATEGORY_LABELS[cat]?.[lang] ?? cat} ({items.length})
      </div>

      <div className="flex gap-2">
        <input aria-label={t(lang, "search")} placeholder={t(lang, "search")}
          value={query}
          onChange={(e) => { setQuery(e.target.value); setPage(0); }}
          className="min-h-[44px] min-w-0 flex-1 rounded-lg bg-[#0D1420] px-2 py-1.5 text-sm text-[#F3F6F8]" />
        <ActionButton action="export" lang={lang} label={t(lang, "exportJson")}
          onClick={exportJson} />
      </div>

      {showJson ? (
        <div className="flex min-h-0 flex-1 flex-col gap-2">
          <textarea aria-label="JSON" value={jsonText}
            onChange={(e) => setJsonText(e.target.value)}
            className="min-h-0 flex-1 rounded-lg bg-[#0D1420] p-2 font-mono text-[10px] text-[#B8C5D1]" />
          <div className="grid grid-cols-3 gap-2">
            <ActionButton action="import" lang={lang} full label={t(lang, "importJson")} onClick={importJson} />
            <ActionButton action="download" lang={lang} full label="JSON" onClick={download} />
            <ActionButton action="close" lang={lang} full label={t(lang, "close")} onClick={() => setShowJson(false)} />
          </div>
        </div>
      ) : (
        <>
          <div className="grid min-h-0 flex-1 grid-cols-4 content-start justify-items-center gap-1.5">
            {pageItems.map((item) => (
              <TipWrap key={item.id} lang={lang} className="inline-flex" tip={{
                title: cs ? item.nameCs : item.nameEn,
                body: (cs ? item.descCs : item.descEn) || item.id,
                statusLine: item.id,
              }}>
                <button type="button"
                  aria-label={cs ? item.nameCs : item.nameEn}
                  className="ui-btn relative flex h-[64px] w-[64px] flex-col items-center justify-center rounded-xl border-2 border-[#3B536A] bg-[#131E2B] p-0.5"
                  onClick={() => setSelectedId(item.id)}>
                  <PixelSprite kind={item.kind} seed={item.seed} size={40} alt="" />
                  <span className="w-full text-center text-[7.5px] font-bold leading-[1.05] text-[#B8C5D1] [overflow-wrap:anywhere]">
                    {cs ? item.nameCs : item.nameEn}
                  </span>
                </button>
              </TipWrap>
            ))}
            {pageItems.length === 0 && (
              <p className="col-span-4 py-6 text-center text-sm text-[#93A7BA]">—</p>
            )}
          </div>
          <div className="flex items-center justify-between gap-2">
            <ActionButton action="previous" lang={lang} disabled={safePage <= 0}
              tooltipBody={`${t(lang, "page")} ${safePage + 1}/${pages}`}
              onClick={() => setPage(Math.max(0, safePage - 1))} />
            <span className="text-[11px] text-[#93A7BA]">{t(lang, "page")} {safePage + 1}/{pages}</span>
            <ActionButton action="next" lang={lang} disabled={safePage >= pages - 1}
              tooltipBody={`${t(lang, "page")} ${safePage + 1}/${pages}`}
              onClick={() => setPage(Math.min(pages - 1, safePage + 1))} />
          </div>
        </>
      )}
      {notice && <p role="status" className="text-center text-[11px] text-[#43DCC2]">{notice}</p>}
    </div>
  );
}
