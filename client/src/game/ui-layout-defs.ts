// Editovatelná UI/HUD vrstva (2.9.0): registr všech prvků rozhraní,
// které jdou ve hře přesunout, změnit jim velikost, popisek a popis,
// skrýt je a vrátit na výchozí – bez zásahu do kódu. Úpravy se dělají
// jako náhled (draft) a do savu se uloží až po dvojím potvrzení
// (viz ui-layout.tsx). Výchozí rozložení = prázdný záznam.
import type { Lang } from "./data";

export interface UiLayoutEntry {
  /** posun v px vůči výchozímu umístění */
  dx: number;
  dy: number;
  /** měřítko prvku 0,5–1,6 (1 = výchozí) */
  scale: number;
  /** vlastní popisek prvku (prázdné = výchozí text hry) */
  labelCs?: string;
  labelEn?: string;
  /** vlastní popis prvku do tooltipu / (i) (prázdné = výchozí) */
  descCs?: string;
  descEn?: string;
  /** prvek je skrytý (v UI editoru se ukazuje jako duch) */
  hidden?: boolean;
}

export type UiLayout = Record<string, UiLayoutEntry>;

export const UI_DEFAULT_ENTRY: UiLayoutEntry = { dx: 0, dy: 0, scale: 1 };

export type UiGroup = "hud" | "icons" | "panels" | "arena";

export interface UiElementDef {
  id: string;
  group: UiGroup;
  nameCs: string;
  nameEn: string;
  /** výchozí popisek, který vlastní popisek přepíše (když prvek text má) */
  defaultLabelCs?: string;
  defaultLabelEn?: string;
  /** false = prvek nejde skrýt (jinak by nešlo znovu otevřít editor) */
  canHide: boolean;
}

const el = (
  id: string, group: UiGroup, nameCs: string, nameEn: string,
  extra: Partial<UiElementDef> = {},
): UiElementDef => ({ id, group, nameCs, nameEn, canHide: true, ...extra });

const panel = (id: string, nameCs: string, nameEn: string): UiElementDef =>
  el(`panel-${id}`, "panels", `Panel: ${nameCs}`, `Panel: ${nameEn}`,
    { defaultLabelCs: nameCs, defaultLabelEn: nameEn });

/** Všechny editovatelné prvky UI/HUD vrstvy. Nový prvek sem přidáš
 * jedním řádkem a v App.tsx mu dáš data-ui-id + uiStyle(). */
export const UI_ELEMENTS: UiElementDef[] = [
  // ---- HUD bloky ----
  el("hud-currencies", "hud", "Blok cenností (nahoře vlevo)", "Currencies block (top left)"),
  el("hud-tools", "hud", "Blok nástrojů Mapa/Chat/Editor/Wiki/Web", "Tools block Map/Chat/Editor/Wiki/Web",
    { canHide: false }),
  el("hud-zone-strip", "hud", "Pruh zóny (postup, události, expedice)", "Zone strip (progress, events, expeditions)"),
  el("hud-dps-combo", "hud", "DPS + combo ukazatel v aréně", "DPS + combo pill in the arena"),
  el("hud-bottom-info", "hud", "Spodní info blok (DPS, cíl, combo)", "Bottom info block (DPS, target, combo)"),
  el("hud-abilities", "hud", "Lišta schopností a ultimátky", "Abilities and ultimate bar"),
  el("hud-buffs", "hud", "Aktivní buffy a debuffy (vpravo dole)", "Active buffs and debuffs (bottom right)"),
  el("hud-nav", "hud", "Spodní navigace", "Bottom navigation"),
  // ---- aréna ----
  el("arena-hero", "arena", "Hrdina v aréně (vč. popisku)", "Hero in the arena (incl. nameplate)"),
  el("arena-enemy", "arena", "Nepřítel v aréně (vč. popisku)", "Enemy in the arena (incl. nameplate)"),
  el("arena-pet", "arena", "Mazlíček v aréně", "Pet in the arena"),
  // ---- ikony a texty nástrojů ----
  el("tool-map", "icons", "Tlačítko Mapa", "Map button",
    { defaultLabelCs: "Mapa", defaultLabelEn: "Map" }),
  el("tool-chat", "icons", "Tlačítko Chat", "Chat button",
    { defaultLabelCs: "Chat", defaultLabelEn: "Chat" }),
  el("tool-editor", "icons", "Tlačítko Editor", "Editor button",
    { defaultLabelCs: "Editor", defaultLabelEn: "Editor", canHide: false }),
  el("tool-wiki", "icons", "Tlačítko Wiki", "Wiki button",
    { defaultLabelCs: "Wiki", defaultLabelEn: "Wiki" }),
  el("tool-web", "icons", "Tlačítko Web", "Web button",
    { defaultLabelCs: "Web", defaultLabelEn: "Web" }),
  // ---- navigace: ikony + popisky ----
  el("nav-fight", "icons", "Navigace: Boj", "Navigation: Fight",
    { defaultLabelCs: "Boj", defaultLabelEn: "Fight" }),
  el("nav-hero", "icons", "Navigace: Hrdina", "Navigation: Hero",
    { defaultLabelCs: "Hrdina", defaultLabelEn: "Hero" }),
  el("nav-echoes", "icons", "Navigace: Ozvěny", "Navigation: Echoes",
    { defaultLabelCs: "Ozvěny", defaultLabelEn: "Echoes" }),
  el("nav-bag", "icons", "Navigace: Batoh", "Navigation: Bag",
    { defaultLabelCs: "Batoh", defaultLabelEn: "Bag" }),
  el("nav-constellation", "icons", "Navigace: Souhvězdí", "Navigation: Constellation",
    { defaultLabelCs: "Souhvězdí", defaultLabelEn: "Constellation" }),
  el("nav-more", "icons", "Navigace: Více", "Navigation: More",
    { defaultLabelCs: "Více", defaultLabelEn: "More" }),
  // ---- měny v HUD ----
  el("currency-gold", "icons", "Měna: Zlato", "Currency: Gold",
    { defaultLabelCs: "Zlato", defaultLabelEn: "Gold" }),
  el("currency-dust", "icons", "Měna: Prach", "Currency: Dust",
    { defaultLabelCs: "Prach", defaultLabelEn: "Dust" }),
  el("currency-crystals", "icons", "Měna: Krystaly", "Currency: Crystals",
    { defaultLabelCs: "Krystaly", defaultLabelEn: "Crystals" }),
  el("currency-shards", "icons", "Měna: Střepy času", "Currency: Time shards",
    { defaultLabelCs: "Střepy času", defaultLabelEn: "Time shards" }),
  el("currency-echoShards", "icons", "Měna: Střepy ozvěn", "Currency: Echo shards",
    { defaultLabelCs: "Střepy ozvěn", defaultLabelEn: "Echo shards" }),
  el("currency-sparks", "icons", "Měna: Jiskry ozvěn", "Currency: Echo sparks",
    { defaultLabelCs: "Jiskry ozvěn", defaultLabelEn: "Echo sparks" }),
  el("currency-essence", "icons", "Měna: Esence schopností", "Currency: Ability essence",
    { defaultLabelCs: "Esence schopností", defaultLabelEn: "Ability essence" }),
  el("currency-cores", "icons", "Měna: Sluneční jádra", "Currency: Solar cores",
    { defaultLabelCs: "Sluneční jádra", defaultLabelEn: "Solar cores" }),
  el("currency-dawnCrystals", "icons", "Měna: Úsvitné krystaly", "Currency: Dawn crystals",
    { defaultLabelCs: "Úsvitné krystaly", defaultLabelEn: "Dawn crystals" }),
  // ---- sloty schopností ----
  el("ability-slot-0", "icons", "Schopnost: slot 1", "Ability: slot 1"),
  el("ability-slot-1", "icons", "Schopnost: slot 2", "Ability: slot 2"),
  el("ability-slot-2", "icons", "Schopnost: slot 3", "Ability: slot 3"),
  el("ability-slot-3", "icons", "Schopnost: slot 4", "Ability: slot 4"),
  el("ability-ult", "icons", "Ultimátka", "Ultimate"),
  // ---- panely (velikost, umístění, nadpis, popis pod (i)) ----
  panel("hero", "Hrdina", "Hero"),
  panel("echoes", "Ozvěny", "Echoes"),
  panel("bag", "Batoh", "Bag"),
  panel("constellation", "Souhvězdí", "Constellation"),
  panel("more", "Více", "More"),
  panel("zones", "Zóny", "Zones"),
  panel("worldmap", "Mapa světa", "World map"),
  panel("currencies", "Cennosti", "Currencies"),
  panel("clickTree", "Strom klikání", "Click Tree"),
  panel("workshop", "Dílna schopností", "Ability Workshop"),
  panel("forge", "Kovárna", "Forge"),
  panel("craft", "Crafting", "Crafting"),
  panel("shop", "Obchod", "Shop"),
  panel("tower", "Síně ozvěn", "Halls of Echoes"),
  panel("prestige", "Prestige", "Prestige"),
  panel("eclipse", "Zatmění", "Eclipse"),
  panel("daybreak", "Rozbřesk", "Daybreak"),
  panel("expeditions", "Expedice", "Expeditions"),
  panel("events", "Události", "Events"),
  panel("factions", "Frakce", "Factions"),
  panel("pets", "Mazlíčci", "Pets"),
  panel("daily", "Denní výzva", "Daily challenge"),
  panel("achievements", "Achievementy", "Achievements"),
  panel("album", "Album", "Album"),
  panel("stats", "Statistiky", "Statistics"),
  panel("settings", "Nastavení", "Settings"),
  panel("editor", "Editor prvků", "Element editor"),
  panel("web", "Web a wiki hry", "Game website and wiki"),
  panel("release", "Vydání a balíček", "Release and package"),
  panel("changelog", "Historie verzí", "Changelog"),
  panel("roadmap", "Plán hry", "Roadmap"),
  panel("chat", "Chat hráčů", "Player chat"),
];

export const UI_ELEMENT_BY_ID = new Map(UI_ELEMENTS.map((e) => [e.id, e]));

export const UI_GROUP_LABELS: Record<UiGroup, { cs: string; en: string }> = {
  hud: { cs: "HUD bloky", en: "HUD blocks" },
  arena: { cs: "Aréna", en: "Arena" },
  icons: { cs: "Ikony a texty", en: "Icons and text" },
  panels: { cs: "Panely", en: "Panels" },
};

export function uiEntry(layout: UiLayout | undefined, id: string): UiLayoutEntry {
  return layout?.[id] ?? UI_DEFAULT_ENTRY;
}

/** Vlastní popisek prvku, nebo výchozí text hry. */
export function uiLabel(
  layout: UiLayout | undefined, id: string, lang: Lang, fallback: string,
): string {
  const entry = layout?.[id];
  const custom = lang === "cs" ? entry?.labelCs : entry?.labelEn;
  return custom && custom.trim() ? custom : fallback;
}

/** Vlastní popis prvku, nebo výchozí popis hry. */
export function uiDesc(
  layout: UiLayout | undefined, id: string, lang: Lang,
  fallback: string | undefined,
): string | undefined {
  const entry = layout?.[id];
  const custom = lang === "cs" ? entry?.descCs : entry?.descEn;
  return custom && custom.trim() ? custom : fallback;
}

export function isDefaultUiEntry(entry: UiLayoutEntry): boolean {
  return entry.dx === 0 && entry.dy === 0 && entry.scale === 1 &&
    !entry.labelCs && !entry.labelEn && !entry.descCs && !entry.descEn &&
    !entry.hidden;
}

/** Počet prvků, které se liší od výchozího rozložení. */
export function uiChangedCount(layout: UiLayout): number {
  return Object.values(layout).filter((e) => !isDefaultUiEntry(e)).length;
}

const clamp = (v: unknown, min: number, max: number, dflt: number): number =>
  typeof v === "number" && Number.isFinite(v)
    ? Math.min(max, Math.max(min, v)) : dflt;
const cleanText = (v: unknown, max: number): string | undefined => {
  if (typeof v !== "string") return undefined;
  const text = v.slice(0, max);
  return text.trim() ? text : undefined;
};

/** Sanitizace UI vrstvy ze savu / importu: jen známé prvky, platné
 * rozsahy, omezené délky textů. Neplatný vstup = výchozí rozložení. */
export function sanitizeUiLayout(raw: unknown): UiLayout {
  const out: UiLayout = {};
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return out;
  for (const [id, value] of Object.entries(raw as Record<string, unknown>)) {
    const def = UI_ELEMENT_BY_ID.get(id);
    if (!def || !value || typeof value !== "object" || Array.isArray(value)) continue;
    const e = value as Record<string, unknown>;
    const entry: UiLayoutEntry = {
      dx: Math.round(clamp(e.dx, -400, 400, 0)),
      dy: Math.round(clamp(e.dy, -400, 400, 0)),
      scale: Math.round(clamp(e.scale, 0.5, 1.6, 1) * 100) / 100,
      labelCs: cleanText(e.labelCs, 60),
      labelEn: cleanText(e.labelEn, 60),
      descCs: cleanText(e.descCs, 300),
      descEn: cleanText(e.descEn, 300),
      hidden: def.canHide && e.hidden === true ? true : undefined,
    };
    if (!isDefaultUiEntry(entry)) out[id] = entry;
  }
  return out;
}
