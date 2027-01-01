// Jednotný jazyk akčních tlačítek (1.4.0 „Tlačítka, která mluví“).
// Každá herní akce má vlastní pixelovou ikonu, kategorii, barevný tón
// a CS/EN název + popis pro hover / dlouhý stisk. Definice jsou
// zároveň katalogem editoru (kategorie Akční tlačítka), takže názvy,
// popisky, asset i tón lze upravit bez zásahu do kódu.
import type { CatalogItem, Lang } from "./data";

export type ActionCategory =
  | "combat" | "upgrade" | "item" | "economy" | "progression"
  | "party" | "navigation" | "system" | "danger";

export type ActionTone =
  | "primary" | "gold" | "danger" | "success" | "arcane" | "neutral" | "muted";

export interface ActionDef {
  id: string;
  category: ActionCategory;
  tone: ActionTone;
  nameCs: string;
  nameEn: string;
  descCs: string;
  descEn: string;
}

const A = (
  id: string, category: ActionCategory, tone: ActionTone,
  nameCs: string, nameEn: string, descCs: string, descEn: string,
): ActionDef => ({ id, category, tone, nameCs, nameEn, descCs, descEn });

export const ACTION_DEFS: ActionDef[] = [
  A("attack", "combat", "primary", "Útok", "Attack",
    "Klepni na nepřítele: hrdina udeří, combo roste a násobí poškození klepnutí.",
    "Tap the enemy: the hero strikes, combo grows and multiplies tap damage."),
  A("ability", "combat", "arcane", "Seslat schopnost", "Cast ability",
    "Sesílá připravenou schopnost.",
    "Casts a ready ability."),
  A("ultimate", "combat", "gold", "Ultimátka", "Ultimate",
    "Nejsilnější útok třídy. Nabíjí se jen časem (cooldown).",
    "The class's strongest attack. It charges by time only (cooldown)."),
  A("upgrade", "upgrade", "primary", "Vylepšit", "Upgrade",
    "Zvýší úroveň o 1. Cena a účinek jsou na tlačítku a v popisku.",
    "Raises the level by 1. Price and effect are on the button and in the tooltip."),
  A("upgrade-weapon", "upgrade", "primary", "Vylepšit zbraň", "Upgrade weapon",
    "Kovářské vylepšení zbraně o +1. Šance na úspěch roste s kvalitou; při neúspěchu materiál propadne.",
    "Smithing upgrade of the weapon by +1. Success chance grows with quality; on failure the material is lost."),
  A("upgrade-item", "upgrade", "primary", "Vylepšit předmět", "Upgrade item",
    "Vylepšení předmětu o +1 za magický prach. Šance na úspěch je uvedená u tlačítka.",
    "Upgrades the item by +1 for magic dust. The success chance is shown by the button."),
  A("upgrade-ability", "upgrade", "arcane", "Vylepšit schopnost", "Upgrade ability",
    "Zvýší úroveň schopnosti: větší poškození a silnější efekt.",
    "Raises the ability level: more damage and a stronger effect."),
  A("equip", "item", "success", "Nasadit", "Equip",
    "Nasadi předmět do příslušného slotu. Původní kus se vrátí do batohu.",
    "Equips the item into its slot. The previous piece returns to the bag."),
  A("unequip", "item", "neutral", "Sundat", "Unequip",
    "Sundá předmět ze slotu zpět do batohu.",
    "Removes the item from its slot back into the bag."),
  A("salvage", "item", "danger", "Rozebrat", "Salvage",
    "Rozebere předmět na magický prach a případně krystaly. Nevratné.",
    "Breaks the item down into magic dust and possibly crystals. Irreversible."),
  A("sell", "economy", "gold", "Prodat", "Sell",
    "Prodá předmět za zlato. Cena se rovná hodnotě rozebrání.",
    "Sells the item for gold. The price equals its salvage value."),
  A("salvage-all", "item", "danger", "Rozebrat slabší", "Salvage weaker",
    "Rozebere všechny nenasazené předměty slabší než nasazené. Zamčené kusy zůstanou.",
    "Salvages all unequipped items weaker than the equipped ones. Locked pieces stay."),
  A("reforge", "item", "arcane", "Překovat staty", "Reforge stats",
    "Znovu hodí bonusové staty předmětu za krystaly. Zamčený stat zůstane.",
    "Rerolls the item's bonus stats for crystals. A locked stat stays."),
  A("lock", "item", "gold", "Zamknout", "Lock",
    "Zamčený předmět ani stat nejde omylem rozebrat ani překovat.",
    "A locked item or stat cannot be salvaged or reforged by accident."),
  A("unlock", "item", "neutral", "Odemknout", "Unlock",
    "Odemkne předmět nebo stat pro rozebrání a překování.",
    "Unlocks the item or stat for salvaging and reforging."),
  A("merge-gems", "item", "arcane", "Sloučit gemy", "Merge gems",
    "Sloučí tři stejné gemy do jednoho o úroveň vyššího.",
    "Merges three identical gems into one of a higher level."),
  A("auto-equip", "item", "success", "Nasadit nejlepší", "Equip best",
    "Automaticky nasadí nejsilnější kus do každého slotu.",
    "Automatically equips the strongest piece into every slot."),
  A("sort", "item", "neutral", "Seřadit", "Sort",
    "Seřadí batoh podle síly předmětů.",
    "Sorts the bag by item power."),
  A("buy", "economy", "gold", "Koupit", "Buy",
    "Koupí nabídku za uvedenou cenu. Chybějící množství je vidět červeně.",
    "Buys the offer for the shown price. Any missing amount shows in red."),
  A("claim", "economy", "gold", "Vyzvednout", "Claim",
    "Vyzvedne připravenou odměnu.",
    "Claims a ready reward."),
  A("travel", "navigation", "primary", "Cestovat", "Travel",
    "Přesune hrdinu do vybrané zóny.",
    "Moves the hero to the selected zone."),
  A("enter", "navigation", "primary", "Vstoupit", "Enter",
    "Vstoupí do vybraného režimu nebo patra.",
    "Enters the selected mode or floor."),
  A("start", "combat", "primary", "Spustit", "Start",
    "Spustí vybraný režim, výzvu nebo pokus.",
    "Starts the selected mode, challenge or attempt."),
  A("practice", "combat", "neutral", "Trénink", "Practice",
    "Tréninkový pokus bez bodování a bez odměny.",
    "A practice attempt without scoring or rewards."),
  A("prestige", "progression", "gold", "Prestige", "Prestige",
    "Ukončí běh: získáš střepy času a ozvěnu hrdiny, úroveň i zlato začínají znovu.",
    "Ends the run: gain time shards and a hero echo; level and gold restart."),
  A("eclipse", "progression", "arcane", "Zatmění", "Eclipse",
    "Druhá prestige vrstva za sluneční jádra. Resetuje i střepy času a souhvězdí.",
    "Second prestige layer for solar cores. Resets time shards and the constellation too."),
  A("daybreak", "progression", "gold", "Rozbřesk", "Daybreak",
    "Třetí prestige vrstva za krystaly rozbřesku. Resetuje předchozí vrstvy.",
    "Third prestige layer for dawn crystals. Resets the previous layers."),
  A("expedition-send", "party", "primary", "Vyslat expedici", "Send expedition",
    "Vysílá vybrané ozvěny na expedici. Běží jen při aktivní hře.",
    "Sends the selected echoes on an expedition. It runs only while the game is active."),
  A("expedition-claim", "party", "gold", "Vyzvednout expedici", "Claim expedition",
    "Vyzvedne odměny z dokončené expedice.",
    "Claims the rewards of a finished expedition."),
  A("expedition-recall", "party", "danger", "Stáhnout expedici", "Recall expedition",
    "Předčasně stáhne expedici zpět; odměna je jen poměrná část podle uplynulého času.",
    "Recalls the expedition early; the reward is only a proportional part by elapsed time."),
  A("hatch", "party", "success", "Vylíhnout", "Hatch",
    "Vylíhne nového mazlíčka z vejce.",
    "Hatches a new pet from an egg."),
  A("set-active", "party", "success", "Aktivovat", "Set active",
    "Zařadí ozvěnu nebo mazlíčka do aktivní družiny.",
    "Puts the echo or pet into the active party."),
  A("bench", "party", "neutral", "Odložit", "Bench",
    "Vyřadí ozvěnu nebo mazlíčka z aktivní družiny.",
    "Removes the echo or pet from the active party."),
  A("sacrifice", "danger", "danger", "Obětovat", "Sacrifice",
    "Obětuje ozvěnu za střepy ozvěn. Nevratné.",
    "Sacrifices the echo for echo shards. Irreversible."),
  A("respec", "progression", "danger", "Resetovat body", "Respec",
    "Vrátí všechny utracené body zpět k novému rozdělení.",
    "Refunds all spent points for redistribution."),
  A("reset", "danger", "danger", "Smazat postup", "Reset progress",
    "Smaže celý postup a začne úplně od začátku. Nevratné.",
    "Deletes all progress and starts completely over. Irreversible."),
  A("confirm", "navigation", "success", "Potvrdit", "Confirm",
    "Potvrdí akci.", "Confirms the action."),
  A("cancel", "navigation", "neutral", "Zrušit", "Cancel",
    "Zruší akci bez změny.", "Cancels the action without changes."),
  A("close", "navigation", "neutral", "Zavřít", "Close",
    "Zavře panel nebo detail.", "Closes the panel or detail."),
  A("back", "navigation", "neutral", "Zpět", "Back",
    "Vrátí se na předchozí obrazovku.", "Returns to the previous screen."),
  A("next", "navigation", "primary", "Další", "Next",
    "Pokračuje na další krok nebo stránku.", "Continues to the next step or page."),
  A("previous", "navigation", "neutral", "Předchozí", "Previous",
    "Vrátí se na předchozí stránku.", "Returns to the previous page."),
  A("add", "system", "success", "Přidat", "Add",
    "Přidá nový prvek do katalogu editoru.", "Adds a new element to the editor catalogue."),
  A("duplicate", "system", "neutral", "Duplikovat", "Duplicate",
    "Vytvoří kopii vybraného prvku.", "Creates a copy of the selected element."),
  A("delete", "danger", "danger", "Smazat", "Delete",
    "Smaže vybraný prvek z katalogu.", "Deletes the selected element from the catalogue."),
  A("import", "system", "arcane", "Importovat", "Import",
    "Načte katalog nebo data z JSON textu.", "Loads a catalogue or data from JSON text."),
  A("export", "system", "neutral", "Exportovat", "Export",
    "Vypíše katalog jako JSON k záloze nebo sdílení.", "Outputs the catalogue as JSON for backup or sharing."),
  A("download", "system", "gold", "Stáhnout", "Download",
    "Stáhne připravený balíček do zařízení.", "Downloads the prepared package to the device."),
  A("copy", "system", "neutral", "Kopírovat", "Copy",
    "Zkopíruje text do schránky.", "Copies the text to the clipboard."),
  A("play", "system", "success", "Přehrát / hrát", "Play",
    "Přehráje náhled nebo spustí hru.", "Plays a preview or starts the game."),
  A("stop", "system", "danger", "Zastavit", "Stop",
    "Zastaví přehrávaný náhled.", "Stops the playing preview."),
  A("open", "navigation", "primary", "Otevřít", "Open",
    "Otevře vybraný panel, detail nebo sekci.", "Opens the selected panel, detail or section."),
  A("filter", "system", "neutral", "Filtr", "Filter",
    "Zobrazí jen předměty vybraného typu.", "Shows only items of the selected type."),
  A("toggle", "system", "neutral", "Přepnout", "Toggle",
    "Zapne nebo vypne nastavení.", "Turns the setting on or off."),
  A("randomize", "system", "arcane", "Náhodně", "Randomize",
    "Vybere náhodnou kombinaci vzhledu.", "Picks a random appearance combination."),
  A("info", "system", "neutral", "Informace", "Info",
    "Zobrazí podrobnosti o prvku.", "Shows details about the element."),
  A("forge", "upgrade", "gold", "Kovat v kovárně", "Forge",
    "Kovárna: vylepší předmět o +1 za prach a úlomky. Šance na úspěch je u tlačítka; od +5 neúspěch bez ochrany sníží úroveň o 1.",
    "Forge: upgrades the item by +1 for dust and shards. Success chance is on the button; from +5 a failure without protection drops the level by 1."),
  A("forge-protect", "upgrade", "arcane", "Ochrana kovárny", "Forge protection",
    "Zapne ochranu krystaly: neúspěch v kovárně od +5 nesníží úroveň předmětu.",
    "Toggles crystal protection: a forge failure from +5 will not drop the item level."),
  A("craft", "economy", "gold", "Vyrobit (crafting)", "Craft",
    "Crafting: vyrobí nový předmět zvoleného slotu a zóny z úlomků, zlata a prachu. Nikdy neselže; kvalita ingrediencí určuje vzácnost.",
    "Crafting: makes a new item of the chosen slot and zone from shards, gold and dust. Never fails; ingredient quality sets rarity."),
  A("workshop-create", "progression", "arcane", "Vytvořit schopnost", "Create ability",
    "Dílna schopností: vytvoří vlastní schopnost ze zvolených komponent za esenci a zlato. Náhled ukazuje statistiky před vytvořením.",
    "Ability Workshop: creates a custom ability from the chosen components for essence and gold. The preview shows statistics before creation."),
  A("workshop-equip", "combat", "arcane", "Nasadit do slotu", "Equip to slot",
    "Nasadí vlastní schopnost do slotu 1–4 místo třídní schopnosti.",
    "Equips the custom ability into slot 1–4 instead of the class ability."),
  A("workshop-dismantle", "danger", "danger", "Rozebrat schopnost", "Dismantle ability",
    "Rozebere vlastní schopnost a vrátí 60 % esence. Nevratné.",
    "Dismantles the custom ability and refunds 60% of the essence. Irreversible."),
];

export const ACTION_BY_ID = new Map(ACTION_DEFS.map((d) => [d.id, d]));

/** Tóny jako čísla pro editor (value2) a zpět. */
export const ACTION_TONES: ActionTone[] = [
  "neutral", "primary", "gold", "danger", "success", "arcane", "muted",
];

export function actionKind(id: string): string {
  return "action:" + id;
}

/** Katalog editoru: jedna položka na akci + parametry popisků. */
export function actionCatalogItems(): CatalogItem[] {
  const items: CatalogItem[] = ACTION_DEFS.map((d, i) => ({
    id: "action-" + d.id,
    nameCs: d.nameCs,
    nameEn: d.nameEn,
    descCs: d.descCs,
    descEn: d.descEn,
    value: i,
    value2: ACTION_TONES.indexOf(d.tone),
    seed: 1400 + i * 37,
    kind: actionKind(d.id),
  }));
  items.push(
    {
      id: "tooltip-hover-delay", nameCs: "Popisek: prodleva hoveru (ms)",
      nameEn: "Tooltip: hover delay (ms)",
      descCs: "Za jak dlouho se na PC po najetí myší ukáže status popisek tlačítka. Hodnota = ms (50–1500).",
      descEn: "How long until the button status tooltip appears on mouse hover. Value = ms (50–1500).",
      value: 320, value2: 0, seed: 9101, kind: "action:info",
    },
    {
      id: "tooltip-long-press", nameCs: "Popisek: dlouhý stisk (ms)",
      nameEn: "Tooltip: long press (ms)",
      descCs: "Jak dlouhý stisk na mobilu ukáže popisek místo provedení akce. Hodnota = ms (200–1200).",
      descEn: "How long a touch must be held to show the tooltip instead of performing the action. Value = ms (200–1200).",
      value: 450, value2: 0, seed: 9102, kind: "action:info",
    },
    {
      id: "tooltip-max-width", nameCs: "Popisek: max. šířka (px)",
      nameEn: "Tooltip: max width (px)",
      descCs: "Největší šířka status popisku. Popisek se vždy vejde na obrazovku a nezakrývá tlačítko. Hodnota = px (180–360).",
      descEn: "Maximum width of the status tooltip. It always fits the screen and never covers the button. Value = px (180–360).",
      value: 280, value2: 0, seed: 9103, kind: "action:info",
    },
  );
  return items;
}

/* ------------------------------------------------------------------ */
/* Požadavky a měny: ikona + číslo + stav splněno/nesplněno           */
/* ------------------------------------------------------------------ */

export type RequirementKind =
  | "gold" | "dust" | "crystals" | "shards" | "cores" | "echoShards"
  | "sparks" | "dawnCrystals" | "talentPoints" | "permanentPoints"
  | "reputation" | "zone" | "level" | "prestige" | "eclipse" | "daybreak"
  | "item" | "echo" | "chance" | "time" | "essence" | "material";

export interface RequirementDef {
  id: RequirementKind;
  /** kind pro PixelSprite */
  icon: string;
  nameCs: string;
  nameEn: string;
  descCs: string;
  descEn: string;
  color: string;
}

export const REQUIREMENT_DEFS: RequirementDef[] = [
  { id: "gold", icon: "currency:gold", nameCs: "Zlato", nameEn: "Gold", color: "#F2B84B",
    descCs: "Základní měna z nepřátel a bossů. Platí se jí vylepšení hrdiny, schopností i obchod.",
    descEn: "Basic currency from enemies and bosses. Pays for hero and ability upgrades and the shop." },
  { id: "dust", icon: "currency:dust", nameCs: "Magický prach", nameEn: "Magic dust", color: "#c9a7ff",
    descCs: "Z rozebírání předmětů. Platí se jím vylepšování předmětů a mazlíčků.",
    descEn: "From salvaging items. Pays for item and pet upgrades." },
  { id: "crystals", icon: "currency:crystals", nameCs: "Krystaly", nameEn: "Crystals", color: "#7ee0ff",
    descCs: "Vzácné krystaly z elit a rozebírání. Platí se jimi překování statů.",
    descEn: "Rare crystals from elites and salvaging. They pay for reforging stats." },
  { id: "shards", icon: "currency:shards", nameCs: "Střepy času", nameEn: "Time shards", color: "#43DCC2",
    descCs: "Měna prestige. Platí se jimi souhvězdí a ozvěny.",
    descEn: "Prestige currency. Pays for the constellation and echoes." },
  { id: "cores", icon: "currency:cores", nameCs: "Sluneční jádra", nameEn: "Solar cores", color: "#ffb35c",
    descCs: "Měna Zatmění. Platí se jimi hluboké bonusy druhé prestige vrstvy.",
    descEn: "Eclipse currency. Pays for deep bonuses of the second prestige layer." },
  { id: "echoShards", icon: "currency:echoShards", nameCs: "Střepy ozvěn", nameEn: "Echo shards", color: "#A98AF4",
    descCs: "Z obětování ozvěn a denní výzvy. Platí se jimi vylepšení ozvěn.",
    descEn: "From sacrificing echoes and the daily challenge. Pays for echo upgrades." },
  { id: "sparks", icon: "currency:sparks", nameCs: "Jiskry ozvěn", nameEn: "Echo sparks", color: "#F3CB68",
    descCs: "Z aktivního klepání a combo milníků. Platí se jimi strom klikání.",
    descEn: "From active tapping and combo milestones. Pays for the Click Tree." },
  { id: "dawnCrystals", icon: "currency:dawnCrystals", nameCs: "Krystaly rozbřesku", nameEn: "Dawn crystals", color: "#ffd1ec",
    descCs: "Měna Rozbřesku. Platí se jimi strom rozbřesku.",
    descEn: "Daybreak currency. Pays for the Dawn Tree." },
  { id: "talentPoints", icon: "icon:hero", nameCs: "Talentové body", nameEn: "Talent points", color: "#8FF0DC",
    descCs: "Body za úrovně hrdiny pro talentový strom třídy.",
    descEn: "Points from hero levels for the class talent tree." },
  { id: "permanentPoints", icon: "icon:level", nameCs: "Trvalé body", nameEn: "Permanent points", color: "#F2B84B",
    descCs: "Jeden trvalý bod za každou úroveň; volba zůstává i po prestige.",
    descEn: "One permanent point per level; the choice survives prestige." },
  { id: "reputation", icon: "icon:faction", nameCs: "Reputace", nameEn: "Reputation", color: "#F6D488",
    descCs: "Pověst u frakce zóny. Vyšší hodnost odemyká lepší nabídky.",
    descEn: "Standing with a zone faction. Higher rank unlocks better offers." },
  { id: "zone", icon: "icon:zone", nameCs: "Zóna", nameEn: "Zone", color: "#8ad6ff",
    descCs: "Požadovaná nebo odemčená zóna království.",
    descEn: "Required or unlocked kingdom zone." },
  { id: "level", icon: "icon:level", nameCs: "Úroveň", nameEn: "Level", color: "#43DCC2",
    descCs: "Požadovaná úroveň hrdiny nebo prvku.",
    descEn: "Required hero or element level." },
  { id: "prestige", icon: "icon:prestige", nameCs: "Prestige", nameEn: "Prestige", color: "#F2B84B",
    descCs: "Počet dokončených prestige běhů.",
    descEn: "Number of completed prestige runs." },
  { id: "eclipse", icon: "icon:eclipse", nameCs: "Zatmění", nameEn: "Eclipse", color: "#A98AF4",
    descCs: "Počet dokončených Zatmění.",
    descEn: "Number of completed Eclipses." },
  { id: "daybreak", icon: "icon:dawn", nameCs: "Rozbřesk", nameEn: "Daybreak", color: "#ffd1ec",
    descCs: "Počet dokončených Rozbřesků.",
    descEn: "Number of completed Daybreaks." },
  { id: "item", icon: "icon:bag", nameCs: "Předmět", nameEn: "Item", color: "#F3F6F8",
    descCs: "Požadovaný předmět nebo počet kusů v batohu.",
    descEn: "Required item or number of pieces in the bag." },
  { id: "echo", icon: "icon:echoes", nameCs: "Ozvěna", nameEn: "Echo", color: "#A98AF4",
    descCs: "Požadovaná aktivní ozvěna v družině.",
    descEn: "Required active echo in the party." },
  { id: "chance", icon: "icon:clover", nameCs: "Šance", nameEn: "Chance", color: "#62D6A4",
    descCs: "Pravděpodobnost úspěchu akce v procentech.",
    descEn: "Success probability of the action in percent." },
  { id: "time", icon: "icon:calendar", nameCs: "Čas", nameEn: "Time", color: "#93A7BA",
    descCs: "Doba trvání nebo zbývající čas.",
    descEn: "Duration or remaining time." },
  { id: "essence", icon: "currency:echoShards", nameCs: "Esence schopností", nameEn: "Ability essence", color: "#A98AF4",
    descCs: "Z elit (+2) a bossů (+6) při aktivním hraní. Platí se jí tvorba vlastních schopností v dílně.",
    descEn: "From elites (+2) and bosses (+6) during active play. Pays for creating custom abilities in the workshop." },
  { id: "material", icon: "currency:dust", nameCs: "Úlomky zón", nameEn: "Zone shards", color: "#d98a4d",
    descCs: "Materiál z nepřátel podle pásma zón (měděné 1–3, stříbrné 4–6, zlaté 7–9, ozvěnové 10–12). Platí se jím crafting a kovárna.",
    descEn: "Material from enemies by zone band (copper 1–3, silver 4–6, gold 7–9, echo 10–12). Pays for crafting and the forge." },
];

export const REQUIREMENT_BY_ID = new Map(REQUIREMENT_DEFS.map((d) => [d.id, d]));

export function requirementCatalogItems(): CatalogItem[] {
  return REQUIREMENT_DEFS.map((d, i) => ({
    id: "requirement-" + d.id,
    nameCs: d.nameCs,
    nameEn: d.nameEn,
    descCs: d.descCs,
    descEn: d.descEn,
    value: i,
    value2: 0,
    seed: 2400 + i * 41,
    kind: d.icon,
  }));
}

/** Jeden řádek ceny / požadavku / odměny. */
export interface Requirement {
  kind: RequirementKind;
  amount: number;
  /** kolik hráč má; bez hodnoty se stav nehodnotí (např. odměna) */
  owned?: number;
  /** vlastní popisek místo názvu měny (např. „zóna 5“) */
  label?: string;
  /** vlastní ikona místo ikony měny */
  icon?: string;
  /** přípona za číslem, např. % nebo s */
  suffix?: string;
  /** odměna místo ceny (zelené +) */
  reward?: boolean;
}

export function requirementState(r: Requirement): {
  fulfilled: boolean | null;
  missing: number;
} {
  if (r.reward || r.owned === undefined) return { fulfilled: null, missing: 0 };
  const missing = Math.max(0, r.amount - r.owned);
  return { fulfilled: missing <= 0, missing };
}

export function requirementName(r: Requirement, lang: Lang): string {
  if (r.label) return r.label;
  const over = activeConfig.requirementOverrides.get(r.kind);
  if (over) return (lang === "cs" ? over.nameCs : over.nameEn) || r.kind;
  const def = REQUIREMENT_BY_ID.get(r.kind);
  return def ? (lang === "cs" ? def.nameCs : def.nameEn) : r.kind;
}

export function requirementIcon(r: Requirement): string {
  if (r.icon) return r.icon;
  const over = activeConfig.requirementOverrides.get(r.kind);
  return over?.kind || REQUIREMENT_BY_ID.get(r.kind)?.icon || "icon:bag";
}

/** Seed ikony požadavku z editoru (varianta assetu), jinak stabilní. */
export function requirementSeed(r: Requirement): number {
  return activeConfig.requirementOverrides.get(r.kind)?.seed ?? 2400;
}

/* ------------------------------------------------------------------ */
/* Konfigurace z editoru (katalog Akční tlačítka)                      */
/* ------------------------------------------------------------------ */

export interface ActionUiConfig {
  lang: Lang;
  hoverDelayMs: number;
  longPressMs: number;
  tooltipMaxWidth: number;
  /** přepsané názvy/popisky/ikony/tóny z editoru podle id akce */
  overrides: Map<string, {
    nameCs?: string; nameEn?: string; descCs?: string; descEn?: string;
    kind?: string; seed?: number; tone?: ActionTone;
  }>;
  /** přepsané názvy/ikony požadavků z editoru podle druhu požadavku */
  requirementOverrides: Map<string, {
    nameCs?: string; nameEn?: string; kind?: string; seed?: number;
  }>;
}

const DEFAULT_CONFIG: ActionUiConfig = {
  lang: "cs",
  hoverDelayMs: 320,
  longPressMs: 450,
  tooltipMaxWidth: 280,
  overrides: new Map(),
  requirementOverrides: new Map(),
};

let activeConfig: ActionUiConfig = DEFAULT_CONFIG;

/** App volá při každém renderu s aktuálními katalogy; editorové úpravy
 *  tlačítek a popisků se tak projeví okamžitě v celé hře. */
export function configureActionUi(
  catalogs: Record<string, CatalogItem[] | undefined> | undefined,
  lang: Lang = "cs",
): void {
  const items = catalogs?.actionButtons;
  const reqItems = catalogs?.requirements;
  if ((!items || items.length === 0) && (!reqItems || reqItems.length === 0)) {
    activeConfig = { ...DEFAULT_CONFIG, lang, overrides: new Map(), requirementOverrides: new Map() };
    return;
  }
  const clamp = (v: number, lo: number, hi: number, fallback: number) =>
    Number.isFinite(v) && v > 0 ? Math.min(hi, Math.max(lo, v)) : fallback;
  const overrides: ActionUiConfig["overrides"] = new Map();
  let hover = DEFAULT_CONFIG.hoverDelayMs;
  let longPress = DEFAULT_CONFIG.longPressMs;
  let width = DEFAULT_CONFIG.tooltipMaxWidth;
  for (const item of items ?? []) {
    if (item.id === "tooltip-hover-delay") hover = clamp(item.value, 50, 1500, hover);
    else if (item.id === "tooltip-long-press") longPress = clamp(item.value, 200, 1200, longPress);
    else if (item.id === "tooltip-max-width") width = clamp(item.value, 180, 360, width);
    else if (item.id.startsWith("action-")) {
      overrides.set(item.id.slice("action-".length), {
        nameCs: item.nameCs, nameEn: item.nameEn,
        descCs: item.descCs, descEn: item.descEn,
        kind: item.kind, seed: item.seed,
        tone: ACTION_TONES[item.value2] ?? undefined,
      });
    }
  }
  const requirementOverrides: ActionUiConfig["requirementOverrides"] = new Map();
  for (const item of reqItems ?? []) {
    if (item.id.startsWith("requirement-")) {
      requirementOverrides.set(item.id.slice("requirement-".length), {
        nameCs: item.nameCs, nameEn: item.nameEn,
        kind: item.kind, seed: item.seed,
      });
    }
  }
  activeConfig = {
    lang, hoverDelayMs: hover, longPressMs: longPress,
    tooltipMaxWidth: width, overrides, requirementOverrides,
  };
}

export function actionUiConfig(): ActionUiConfig {
  return activeConfig;
}

export function resolvedAction(id: string): ActionDef & { kind: string; seed: number } {
  const base = ACTION_BY_ID.get(id);
  const over = activeConfig.overrides.get(id);
  const def: ActionDef = base ?? {
    id, category: "system", tone: "neutral",
    nameCs: id, nameEn: id, descCs: "", descEn: "",
  };
  return {
    ...def,
    nameCs: over?.nameCs || def.nameCs,
    nameEn: over?.nameEn || def.nameEn,
    descCs: over?.descCs || def.descCs,
    descEn: over?.descEn || def.descEn,
    tone: over?.tone ?? def.tone,
    kind: over?.kind || actionKind(id),
    seed: over?.seed ?? 1400,
  };
}
