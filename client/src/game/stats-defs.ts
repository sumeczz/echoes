// Statistiky hrdiny (1.5.0 „Statistiky na očích“): 20 typů statistik
// ve 4 skupinách. Každá má ikonu podle grafického manuálu, popis
// co dělá / co ovlivňuje / jak se počítá (CS+EN) a koeficient efektu,
// který jde přepsat v editoru (kategorie Statistiky hrdiny: hodnota =
// koeficient, hodnota 2 = strop). Engine (logic.derived) čte tytéž
// definice, takže popisek nikdy nelže o fungování.

export type HeroStatId =
  | "strength" | "dexterity" | "intellect" | "vitality" | "luck"
  | "damage" | "critChance" | "critDamage" | "attackSpeed" | "tapPower"
  | "maxHp" | "defense" | "resistance" | "lifesteal" | "regeneration" | "shield"
  | "cooldownReduction" | "goldBonus" | "xpBonus" | "lootChance";

export type HeroStatGroup = "attributes" | "attack" | "survival" | "utility";
export type HeroStatFormat = "points" | "flat" | "percent" | "mult" | "perSec" | "speed";

export interface HeroStatDef {
  id: HeroStatId;
  group: HeroStatGroup;
  cs: string;
  en: string;
  icon: string;
  format: HeroStatFormat;
  /** koeficient efektu (editor: hodnota) */
  coef: number;
  /** strop efektu/hodnoty (editor: hodnota 2); 0 = bez stropu */
  cap: number;
  /** plný popis – jen wiki/editor, ne herní UI (2.2.0) */
  descCs: string;
  descEn: string;
  /** krátký účel do UI: 3–5 slov (2.2.0) */
  shortCs: string;
  shortEn: string;
}

export const HERO_STAT_GROUPS: { id: HeroStatGroup; cs: string; en: string }[] = [
  { id: "attributes", cs: "Atributy", en: "Attributes" },
  { id: "attack", cs: "Útok", en: "Attack" },
  { id: "survival", cs: "Obrana a přežití", en: "Defense & survival" },
  { id: "utility", cs: "Ekonomika a užitek", en: "Economy & utility" },
];

export const HERO_STAT_DEFS: HeroStatDef[] = [
  {
    id: "strength", group: "attributes", cs: "Síla", en: "Strength",
    icon: "icon:strength", format: "points", coef: 0.0012, cap: 0,
    descCs: "Hrubá síla paží a zbraně. Každý bod Síly přidá +0,12 % poškození zásahu hrdiny (a tím i schopností a klepnutí, které z něj vycházejí). Sílu dávají hlavně meče, sekery a kladiva, affix Síla a třída s úrovní. Počítá se: poškození × (1 + Síla × 0,12 %).",
    descEn: "Raw power of arm and weapon. Each point of Strength adds +0.12% hero hit damage (and therefore ability and tap damage derived from it). Strength comes mainly from swords, axes and hammers, the Strength affix, class and level. Formula: damage × (1 + Strength × 0.12%).",
    shortCs: "+0,12 % poškození / bod", shortEn: "+0.12% damage / point",
  },
  {
    id: "dexterity", group: "attributes", cs: "Obratnost", en: "Dexterity",
    icon: "icon:dexterity", format: "points", coef: 0.0006, cap: 0,
    descCs: "Přesnost a hbitost. Každý bod Obratnosti přidá +0,06 procentního bodu šance na kritický zásah a +0,04 % rychlosti útoku. Obratnost dávají luky, dýky, rukavice a boty, affix Obratnost a třída s úrovní. Kritická šance má celkový strop 85 %.",
    descEn: "Precision and agility. Each point of Dexterity adds +0.06 percentage points of critical chance and +0.04% attack speed. Dexterity comes from bows, daggers, gloves and boots, the Dexterity affix, class and level. Critical chance is capped at 85% overall.",
    shortCs: "+krit a rychlost útoku", shortEn: "+crit and attack speed",
  },
  {
    id: "intellect", group: "attributes", cs: "Inteligence", en: "Intellect",
    icon: "icon:intellect", format: "points", coef: 0.0015, cap: 0,
    descCs: "Síla mysli a arkány. Každý bod Inteligence přidá +0,15 % poškození schopností a ultimátky (ne základního útoku). Inteligenci dávají hole, helmy, prsteny a amulety, affix Inteligence a třída s úrovní. Počítá se: poškození schopnosti × (1 + Inteligence × 0,15 %).",
    descEn: "Power of mind and arcana. Each point of Intellect adds +0.15% ability and ultimate damage (not basic attacks). Intellect comes from staves, helms, rings and amulets, the Intellect affix, class and level. Formula: ability damage × (1 + Intellect × 0.15%).",
    shortCs: "+0,15 % schopností / bod", shortEn: "+0.15% abilities / point",
  },
  {
    id: "vitality", group: "attributes", cs: "Vitalita", en: "Vitality",
    icon: "icon:vitality", format: "points", coef: 0.0012, cap: 0,
    descCs: "Tuhost těla. Každý bod Vitality přidá +0,12 % maximálních životů. Vitalitu dávají zbroje, helmy a štíty, affix Vitalita, třída s úrovní a talent Vitalita. Počítá se: maximální životy × (1 + Vitalita × 0,12 %).",
    descEn: "Bodily toughness. Each point of Vitality adds +0.12% maximum health. Vitality comes from armor, helms and shields, the Vitality affix, class and level, and the Vitality talent. Formula: maximum health × (1 + Vitality × 0.12%).",
    shortCs: "+0,12 % životů / bod", shortEn: "+0.12% health / point",
  },
  {
    id: "luck", group: "attributes", cs: "Štěstí", en: "Luck",
    icon: "icon:clover", format: "points", coef: 0.004, cap: 0,
    descCs: "Štěstí na nálezy. Každých 25 bodů Štěstí přidá +1 procentní bod šance na loot z běžného nepřítele a posune hod vzácnosti lootu směrem k lepším kusům (vzácné/epické/legendární/ozvěnové). Štěstí dávají amulety a pláště, affix Štěstí, smaragdový gem, talent Štěstí, souhvězdí a mazlíčci. Štěstí nemění kritickou šanci ani zlato – na to jsou Obratnost a Bonus zlata.",
    descEn: "Fortune in finds. Every 25 points of Luck add +1 percentage point of loot chance from a normal enemy and shift the loot rarity roll toward better pieces (rare/epic/legendary/echo). Luck comes from amulets and cloaks, the Luck affix, the emerald gem, the Luck talent, the constellation and pets. Luck does not change critical chance or gold – that is Dexterity and Gold bonus.",
    shortCs: "lepší loot, 25 bodů = +1 %", shortEn: "better loot, 25 pts = +1%",
  },
  {
    id: "damage", group: "attack", cs: "Poškození", en: "Damage",
    icon: "icon:sword", format: "flat", coef: 1, cap: 0,
    descCs: "Poškození jednoho základního zásahu hrdiny před kritem. Vychází z třídy a síly nasazené výbavy a násobí ho úroveň, vylepšení, Síla, souhvězdí, talenty, trvalá vylepšení, prestige vrstvy a další bonusy. Schopnosti, ultimátka i klepnutí jsou násobky tohoto čísla, takže Poškození zvedá skoro všechno útočné. DPS = Poškození / interval útoku.",
    descEn: "Damage of one basic hero hit before crit. It comes from class and equipped gear power, multiplied by level, upgrades, Strength, constellation, talents, permanent upgrades, prestige layers and more. Abilities, the ultimate and tapping are multiples of this number, so Damage raises almost everything offensive. DPS = Damage / attack interval.",
    shortCs: "základní zásah", shortEn: "basic hit",
  },
  {
    id: "critChance", group: "attack", cs: "Šance na krit", en: "Crit chance",
    icon: "icon:crit", format: "percent", coef: 1, cap: 0.85,
    descCs: "Pravděpodobnost, že zásah hrdiny, schopnosti nebo klepnutí bude kritický a dá Kritické poškození navíc. Dává ji třída, Obratnost, affix Kritická šance, safírový gem, mistrovství zbraně a trvalé vylepšení Přesnost. Strop je 85 %; schopnosti si k ní přičítají vlastní bonus kritu z popisku.",
    descEn: "Probability that a hero hit, ability or tap crits and deals Crit damage on top. It comes from class, Dexterity, the Crit chance affix, the sapphire gem, weapon mastery and the Precision permanent upgrade. Capped at 85%; abilities add their own crit bonus from their tooltip.",
    shortCs: "šance na kritický zásah", shortEn: "chance to crit",
  },
  {
    id: "critDamage", group: "attack", cs: "Kritické poškození", en: "Crit damage",
    icon: "icon:burst", format: "mult", coef: 1, cap: 0,
    descCs: "Násobič poškození při kritickém zásahu: ×2,2 znamená, že krit dá 220 % běžného poškození. Základ je ×2,2, zvedá ho affix Kritické poškození a trvalé vylepšení Divokost. Platí pro základní útok, schopnosti, ultimátku i klepnutí (klepnutí má navíc bonusy stromu klikání).",
    descEn: "Damage multiplier on a critical hit: ×2.2 means a crit deals 220% of normal damage. The base is ×2.2, raised by the Crit damage affix and the Ferocity permanent upgrade. Applies to basic attacks, abilities, the ultimate and tapping (tapping also has Click Tree bonuses).",
    shortCs: "násobič kritického zásahu", shortEn: "critical hit multiplier",
  },
  {
    id: "attackSpeed", group: "attack", cs: "Rychlost útoku", en: "Attack speed",
    icon: "icon:boot", format: "speed", coef: 1, cap: 0,
    descCs: "Kolikrát hrdina zaútočí za sekundu (útoky/s); převrácená hodnota je interval mezi útoky v sekundách. Základ určuje třída a druh zbraně (2,5–4,0 s), zrychlují ho Obratnost, affix Rychlost útoku, ametystový gem, talent Hbitost a souhvězdí. Interval nikdy neklesne pod 2,2 s, takže rychlost má strop daný zbraní.",
    descEn: "How many times the hero attacks per second; its inverse is the interval between attacks in seconds. The base comes from class and weapon kind (2.5–4.0s), sped up by Dexterity, the Attack speed affix, the amethyst gem, the Agility talent and the constellation. The interval never drops below 2.2s, so speed is capped by the weapon.",
    shortCs: "útoky za sekundu", shortEn: "attacks per second",
  },
  {
    id: "tapPower", group: "attack", cs: "Síla klepnutí", en: "Tap power",
    icon: "icon:hand", format: "flat", coef: 1, cap: 0,
    descCs: "Poškození jednoho tvého klepnutí na nepřítele při aktuálním combo levelu. Základ je 1,2 % Poškození zásahu, násobí ho combo level (×1–×10), affix Síla kliku, strom klikání, trvalá vylepšení a třída. Klepnutí může kritovat a nabíjí combo bar a jiskry; automatické útoky combo nenabíjejí.",
    descEn: "Damage of one of your taps on the enemy at the current combo level. The base is 1.2% of hit Damage, multiplied by combo level (×1–×10), the Click power affix, the Click Tree, permanent upgrades and class. Taps can crit and charge the combo bar and sparks; automatic attacks do not charge combo.",
    shortCs: "poškození klepnutí", shortEn: "tap damage",
  },
  {
    id: "maxHp", group: "survival", cs: "Životy (HP)", en: "Health (HP)",
    icon: "icon:heart", format: "flat", coef: 1, cap: 0,
    descCs: "Maximální životy hrdiny. Dává je třída a obranná výbava (štít, helma, zbroj, plášť, boty), násobí je úroveň, Vitalita, vylepšení životů, talent, trvalá vylepšení a prestige vrstvy. Když životy klesnou na nulu, hrdina padne: na normální obtížnosti se cyklus zóny resetuje, na hardcore navíc ztrácí zlato a zónu. Léčení a štíty se často počítají jako podíl maximálních životů.",
    descEn: "The hero's maximum health. It comes from class and defensive gear (shield, helm, armor, cloak, boots), multiplied by level, Vitality, health upgrades, talent, permanent upgrades and prestige layers. At zero health the hero falls: on normal the zone cycle resets, on hardcore you also lose gold and a zone. Healing and shields often scale as a fraction of maximum health.",
    shortCs: "maximální životy", shortEn: "maximum health",
  },
  {
    id: "defense", group: "survival", cs: "Obrana", en: "Defense",
    icon: "icon:defense", format: "points", coef: 220, cap: 0.45,
    descCs: "Zbroj proti běžným zásahům. Snižuje poškození, které hrdina utrží od nepřátel, podle vzorce Obrana / (Obrana + 220), nejvýš o 45 %. Například 55 bodů Obrany = −20 % utrženého poškození. Obranu dávají zbroje, štíty a boty a affix Obrana. Obrana nesnižuje oběť ani vlastní efekty schopností.",
    descEn: "Armor against ordinary hits. It reduces damage the hero takes from enemies by Defense / (Defense + 220), at most 45%. For example 55 Defense = −20% damage taken. Defense comes from armor, shields and boots and the Defense affix. Defense does not reduce sacrifice or your own ability effects.",
    shortCs: "− utržené poškození, max −45 %", shortEn: "− damage taken, max −45%",
  },
  {
    id: "resistance", group: "survival", cs: "Odolnost", en: "Resistance",
    icon: "icon:resistance", format: "points", coef: 260, cap: 0.4,
    descCs: "Odolnost proti silným nepřátelům. Snižuje poškození od elit, bossů a speciálních nepřátel podle vzorce Odolnost / (Odolnost + 260), nejvýš o 40 %, a to navíc k Obraně. Odolnost dávají pláště, štíty a zbroje a affix Odolnost. Proti běžným nepřátelům nepomáhá – tam rozhoduje Obrana.",
    descEn: "Resistance against strong enemies. It reduces damage from elites, bosses and special enemies by Resistance / (Resistance + 260), at most 40%, on top of Defense. Resistance comes from cloaks, shields and armor and the Resistance affix. It does not help against normal enemies – that is Defense.",
    shortCs: "− poškození elit a bossů", shortEn: "− elite and boss damage",
  },
  {
    id: "lifesteal", group: "survival", cs: "Vysátí života", en: "Lifesteal",
    icon: "icon:lifesteal", format: "percent", coef: 1, cap: 0.12,
    descCs: "Podíl poškození, které hrdina způsobí základním útokem, schopnostmi, ultimátkou a klepnutím, se mu vrátí jako léčení. Například 3 % při zásahu za 1 000 vyléčí 30 životů. Dává ho affix Vysátí života, strop je 12 %. Poškození ozvěn a mazlíčka neléčí.",
    descEn: "A fraction of the damage the hero deals with basic attacks, abilities, the ultimate and taps returns as healing. For example 3% on a 1,000 hit heals 30 health. It comes from the Lifesteal affix, capped at 12%. Echo and pet damage does not heal.",
    shortCs: "léčení z poškození", shortEn: "healing from damage",
  },
  {
    id: "regeneration", group: "survival", cs: "Regenerace", en: "Regeneration",
    icon: "icon:regen", format: "perSec", coef: 1, cap: 0,
    descCs: "Životy, které se hrdinovi samy obnoví každou sekundu aktivního hraní. Základ je 0,25 % maximálních životů za sekundu, přidává affix Regenerace, topazový gem a mazlíčci. Mimo hru se neregeneruje nic – žádný offline progres.",
    descEn: "Health the hero restores every second of active play. The base is 0.25% of maximum health per second, plus the Regeneration affix, the topaz gem and pets. Nothing regenerates away from the game – no offline progress.",
    shortCs: "životy za sekundu", shortEn: "health per second",
  },
  {
    id: "shield", group: "survival", cs: "Štít", en: "Shield",
    icon: "icon:shield", format: "percent", coef: 1, cap: 0.6,
    descCs: "Síla štítů ze schopností: štít, který schopnost vytvoří, pohltí o tolik procent víc poškození, než říká popisek schopnosti. Například štít 20 % maximálních životů se Štítem +25 % pohltí 25 % maximálních životů. Dávají ho štíty v ruce a affix Štít, strop je +60 %. Štít pohlcuje poškození před životy, dokud nevyprší nebo se nevyčerpá.",
    descEn: "Strength of ability shields: a shield created by an ability absorbs that many percent more damage than the ability tooltip says. For example a 20%-of-max-health shield with +25% Shield absorbs 25% of max health. It comes from offhand shields and the Shield affix, capped at +60%. A shield absorbs damage before health until it expires or is spent.",
    shortCs: "síla štítů ze schopností", shortEn: "ability shield strength",
  },
  {
    id: "cooldownReduction", group: "utility", cs: "Redukce cooldownů", en: "Cooldown reduction",
    icon: "icon:cooldown", format: "percent", coef: 1, cap: 0.4,
    descCs: "O tolik procent se zkracuje cooldown všech schopností i ultimátky. Například schopnost s cooldownem 30 s se při redukci 10 % nabíjí 27 s. Dává ji affix Redukce cooldownů a strom klikání (synergie), strop je 40 %. Cooldown běží jen aktivním hraním.",
    descEn: "Cooldowns of all abilities and the ultimate are shortened by this percent. For example a 30s ability cooldown charges in 27s at 10% reduction. It comes from the Cooldown reduction affix and the Click Tree (synergy), capped at 40%. Cooldowns run only during active play.",
    shortCs: "kratší cooldowny, max −40 %", shortEn: "shorter cooldowns, max −40%",
  },
  {
    id: "goldBonus", group: "utility", cs: "Bonus zlata", en: "Gold bonus",
    icon: "icon:gold", format: "percent", coef: 1, cap: 0,
    descCs: "O tolik procent víc zlata padá z nepřátel. Sčítá se z affixu Zlato, slunečního kamene, souhvězdí Štěstí, trvalého vylepšení Štěstí na zlato, stromu úsvitu, setů, mazlíčků, událostí a prestige vrstev. Zlato platí vylepšení hrdiny a schopností a obchod.",
    descEn: "Enemies drop this many percent more gold. It adds up from the Gold affix, the sunstone, the Luck constellation, the Fortune permanent upgrade, the Dawn Tree, sets, pets, events and prestige layers. Gold pays for hero and ability upgrades and the shop.",
    shortCs: "více zlata z nepřátel", shortEn: "more gold from enemies",
  },
  {
    id: "xpBonus", group: "utility", cs: "Bonus zkušeností", en: "XP bonus",
    icon: "icon:xp", format: "percent", coef: 1, cap: 0,
    descCs: "O tolik procent víc zkušeností (XP) dostane hrdina za zabití nepřátel, takže rychleji leveluje. Dává ho affix Zkušenosti, strom úsvitu, mazlíčci, události a prestige vrstvy. Každý level zvedá poškození i životy a každý level-up dá bod trvalého vylepšení.",
    descEn: "The hero gains this many percent more experience (XP) for kills, levelling faster. It comes from the Experience affix, the Dawn Tree, pets, events and prestige layers. Each level raises damage and health, and every level-up grants a permanent upgrade point.",
    shortCs: "více zkušeností", shortEn: "more experience",
  },
  {
    id: "lootChance", group: "utility", cs: "Šance na loot", en: "Loot chance",
    icon: "icon:loot", format: "percent", coef: 1, cap: 0,
    descCs: "Šance, že z běžného nepřítele v aktuální zóně vypadne předmět do batohu. Základ určuje zóna, přidává Štěstí (25 bodů = +1 procentní bod), affix Šance na loot a hardcore obtížnost (+12 procentních bodů). Elity mají +50 procentních bodů a boss loot zaručuje. Vzácnost vypadnutého kusu ovlivňuje Štěstí, ne tato šance.",
    descEn: "Chance that a normal enemy in the current zone drops an item into the bag. The base comes from the zone, plus Luck (25 points = +1 percentage point), the Loot chance affix and hardcore difficulty (+12 percentage points). Elites get +50 percentage points and a boss guarantees loot. The dropped piece's rarity is affected by Luck, not by this chance.",
    shortCs: "šance na předmět", shortEn: "item drop chance",
  },
];

export const HERO_STAT_BY_ID = new Map(HERO_STAT_DEFS.map((d) => [d.id, d]));

/** Prvek katalogu editoru (kategorie heroStats) – tvar shodný
 * s CatalogItem z data.ts, bez kruhového importu. */
export interface HeroStatCatalogItem {
  id: string;
  nameCs: string;
  nameEn: string;
  descCs: string;
  descEn: string;
  value: number;
  value2: number;
  kind: string;
  seed: number;
}

/** Definice statistik s přepisy z editoru: název, popis, ikona,
 * koeficient (hodnota) a strop (hodnota 2). Chybějící prvek =
 * výchozí definice; smazaná kategorie v editoru statistiku neruší. */
export function resolvedHeroStats(
  items?: HeroStatCatalogItem[] | null,
): HeroStatDef[] {
  if (!items?.length) return HERO_STAT_DEFS;
  return HERO_STAT_DEFS.map((def) => {
    const item = items.find((i) => i.id === "stat-" + def.id);
    if (!item) return def;
    return {
      ...def,
      cs: item.nameCs || def.cs,
      en: item.nameEn || def.en,
      descCs: item.descCs || def.descCs,
      descEn: item.descEn || def.descEn,
      icon: item.kind || def.icon,
      coef: Number.isFinite(item.value) ? item.value : def.coef,
      cap: Number.isFinite(item.value2) ? item.value2 : def.cap,
    };
  });
}

export function heroStatCoef(
  defs: HeroStatDef[], id: HeroStatId,
): { coef: number; cap: number } {
  const def = defs.find((d) => d.id === id) ?? HERO_STAT_BY_ID.get(id)!;
  return { coef: def.coef, cap: def.cap };
}

/** Formát hodnoty statistiky pro UI (CS desetinná čárka). */
export function formatStatValue(
  def: HeroStatDef, value: number, lang: "cs" | "en",
  fmtFlat: (n: number) => string,
): string {
  const dec = (n: number, digits: number) =>
    n.toFixed(digits).replace(".", lang === "cs" ? "," : ".");
  switch (def.format) {
    case "points": return String(Math.round(value));
    case "flat":
      return Math.abs(value) > 0 && Math.abs(value) < 10
        ? dec(value, 1)
        : fmtFlat(value);
    case "percent": {
      const pct = value * 100;
      return dec(pct, Math.abs(pct) < 10 && Math.abs(pct % 1) > 0.05 ? 1 : 0) + " %";
    }
    case "mult": return "×" + dec(value, 2).replace(/0$/, "");
    case "perSec": return fmtFlat(value) + "/s";
    case "speed": return dec(value, 2) + (lang === "cs" ? " út./s" : " atk/s");
  }
}

/** Formát příspěvku předmětu (+16, +1 %, +0,5 %…). */
export function formatStatDelta(
  def: HeroStatDef, delta: number, lang: "cs" | "en",
  fmtFlat: (n: number) => string,
): string {
  const sign = delta > 0 ? "+" : delta < 0 ? "−" : "";
  const abs = Math.abs(delta);
  if (def.format === "percent") {
    const pct = abs * 100;
    const txt = pct.toFixed(pct < 10 ? 1 : 0).replace(".", lang === "cs" ? "," : ".");
    return `${sign}${txt} %`;
  }
  if (def.format === "mult") {
    return `${sign}${(abs * 100).toFixed(0)} %`;
  }
  if (def.format === "points") return `${sign}${Math.round(abs)}`;
  if (def.format === "speed") {
    return `${sign}${(abs * 100).toFixed(0)} %`;
  }
  return sign + fmtFlat(abs);
}
