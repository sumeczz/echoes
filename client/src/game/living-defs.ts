// Fáze B: Živý svět (0.6.0) – definice kalendáře událostí, frakcí zón
// a mazlíčků z vajec. Každý prvek má vlastní pixel asset (sprites.tsx:
// event:/faction:/pet:/egg:), záznam v editoru (data.ts) a odemykání
// (unlocks.ts). Mechaniky a vzorce jsou v logic.ts.

/** Týdenní události rotují podle ISO týdne: trh → lov elit →
 * dvojnásobný prach → turnaj ozvěn → znovu trh… */
export interface WeeklyEventDef {
  id: string;
  cs: string;
  en: string;
  descCs: string;
  descEn: string;
  /** síla efektu (editor: hodnota) – sleva / násobek podle události */
  strength: number;
  /** cíl bodů události za týden (editor: hodnota 2) */
  goal: number;
}

export const WEEKLY_EVENTS: WeeklyEventDef[] = [
  {
    id: "market", cs: "Trh ozvěn", en: "Echo Market",
    descCs: "Obchod a frakční obchod mají slevu 25 %. Denní výzva dává o polovinu víc zlata.",
    descEn: "The shop and faction shops are 25% off. The daily challenge pays half again as much gold.",
    strength: 0.25, goal: 60,
  },
  {
    id: "eliteHunt", cs: "Lov elit", en: "Elite Hunt",
    descCs: "Elity se objevují častěji (3., 5. a 8. zabití v zóně) a dávají dvojnásobnou reputaci i šanci na vejce.",
    descEn: "Elites appear more often (3rd, 5th and 8th kill in a zone) and grant double reputation and egg chance.",
    strength: 2, goal: 60,
  },
  {
    id: "doubleDust", cs: "Dvojnásobný prach", en: "Double Dust",
    descCs: "Všechen prach ×2: rozebírání lootu, věž, denní výzva, expedice i váček v obchodě.",
    descEn: "All dust ×2: salvaging loot, the tower, the daily challenge, expeditions and the shop pouch.",
    strength: 2, goal: 60,
  },
  {
    id: "echoTournament", cs: "Turnaj ozvěn", en: "Echo Tournament",
    descCs: "Věž ozvěn a výzvy ozvěn dávají o polovinu víc střepů ozvěn, ozvěny tam bijí o 20 % tvrději.",
    descEn: "The Echo Tower and echo challenges pay half again as many echo shards, and echoes hit 20% harder there.",
    strength: 1.5, goal: 60,
  },
];

/** Sezónní událost podle kalendářního měsíce (pasivní bonus celé sezóny). */
export interface SeasonalEventDef {
  id: string;
  cs: string;
  en: string;
  descCs: string;
  descEn: string;
  /** měsíce 1–12, kdy událost běží */
  months: number[];
  stat: "xp" | "gold" | "luck" | "combo";
  strength: number;
}

export const SEASONAL_EVENTS: SeasonalEventDef[] = [
  {
    id: "winterSolstice", cs: "Zimní slunovrat", en: "Winter Solstice",
    descCs: "Dlouhé noci, hluboké ozvěny: +15 % zkušeností po celou zimu.",
    descEn: "Long nights, deep echoes: +15% experience all winter.",
    months: [12, 1, 2], stat: "xp", strength: 0.15,
  },
  {
    id: "springBloom", cs: "Jarní rozkvět", en: "Spring Bloom",
    descCs: "Království kvete: +15 % zlata po celé jaro.",
    descEn: "The kingdom blooms: +15% gold all spring.",
    months: [3, 4, 5], stat: "gold", strength: 0.15,
  },
  {
    id: "summerFestival", cs: "Letní slavnosti", en: "Summer Festival",
    descCs: "Slavnosti a trhy: +8 % štěstí na loot po celé léto.",
    descEn: "Festivals and fairs: +8% loot luck all summer.",
    months: [6, 7, 8], stat: "luck", strength: 0.08,
  },
  {
    id: "autumnHarvest", cs: "Podzimní sklizeň", en: "Autumn Harvest",
    descCs: "Podzimní sklizeň comba: aktivní klepání nabíjí combo bar o 25 % rychleji po celý podzim.",
    descEn: "Autumn combo harvest: active tapping charges the combo bar 25% faster all autumn.",
    months: [9, 10, 11], stat: "combo", strength: 0.25,
  },
];

// ---------- Frakce zón (jedna na zónu) ----------
export interface FactionDef {
  id: string; // faction-z1 …
  zone: number; // 1..12
  cs: string;
  en: string;
  descCs: string;
  descEn: string;
}

export const FACTION_DEFS: FactionDef[] = [
  { id: "faction-z1", zone: 1, cs: "Strážci úsvitu", en: "Dawn Wardens", descCs: "Farmáři a hlídky luk. Cení si každého, kdo drží slizouny dál od úrody.", descEn: "Meadow farmers and wardens. They value anyone who keeps slimes off the crops." },
  { id: "faction-z2", zone: 2, cs: "Houbový kruh", en: "Shroom Circle", descCs: "Druidi houbového lesa. Jejich spory prý šeptají jména budoucích hrdinů.", descEn: "Druids of the mushroom forest. Their spores are said to whisper future heroes' names." },
  { id: "faction-z3", zone: 3, cs: "Kopáči ruin", en: "Ruin Diggers", descCs: "Archeologové a hledači pokladů v písečných ruinách.", descEn: "Archaeologists and treasure hunters in the sand ruins." },
  { id: "faction-z4", zone: 4, cs: "Ledoví kováři", en: "Ice Smiths", descCs: "Kovají zbraně z věčného ledu a nikdy nespí v teple.", descEn: "They forge weapons from eternal ice and never sleep warm." },
  { id: "faction-z5", zone: 5, cs: "Horníci popela", en: "Ash Miners", descCs: "Těží v lávových dolech. Tvrdí lidé, měkká srdce, horké pivo.", descEn: "They mine the lava pits. Hard people, soft hearts, hot beer." },
  { id: "faction-z6", zone: 6, cs: "Bažinní vědmy", en: "Swamp Seers", descCs: "Věštkyně ze stínových bažin. Vidí tvůj příští běh dřív než ty.", descEn: "Seers of the shadow swamps. They see your next run before you do." },
  { id: "faction-z7", zone: 7, cs: "Nebeská pošta", en: "Sky Post", descCs: "Kurýři mezi nebeskými ostrovy. Nikdy neztratili jediný balíček. Skoro.", descEn: "Couriers between the sky isles. Never lost a single parcel. Almost." },
  { id: "faction-z8", zone: 8, cs: "Krystaloví zpěváci", en: "Crystal Singers", descCs: "Jejich zpěv rozeznívá krystaly hlubin jako zvony.", descEn: "Their singing makes the depth crystals ring like bells." },
  { id: "faction-z9", zone: 9, cs: "Hrobníci ticha", en: "Silent Gravediggers", descCs: "Starají se o nemrtvé pole, aby mrtví mohli odpočívat. Většinou.", descEn: "They tend the undead fields so the dead can rest. Mostly." },
  { id: "faction-z10", zone: 10, cs: "Dračí jezdci", en: "Dragon Riders", descCs: "Poslední jezdci dračího hřbetu. Respekt si u nich musíš vybojovat.", descEn: "The last riders of Dragonspine. Their respect must be earned in battle." },
  { id: "faction-z11", zone: 11, cs: "Hvězdní kartografové", en: "Star Cartographers", descCs: "Mapují hvězdnou prázdnotu a pojmenovávají souhvězdí po hrdinech.", descEn: "They chart the star void and name constellations after heroes." },
  { id: "faction-z12", zone: 12, cs: "Sbor první ozvěny", en: "Choir of the First Echo", descCs: "Strážci Srdce ozvěn. Slyší všechny tvé minulé běhy najednou.", descEn: "Guardians of the Heart of Echoes. They hear all your past runs at once." },
];

/** Hodnosti reputace: prahy bodů a názvy. Hodnost dává bonus v dané zóně
 * (+2 % poškození a zlata za hodnost) a odemyká frakční obchod. */
export const FACTION_RANKS: { need: number; cs: string; en: string }[] = [
  { need: 0, cs: "Cizinec", en: "Stranger" },
  { need: 50, cs: "Známý", en: "Known" },
  { need: 150, cs: "Přítel", en: "Friend" },
  { need: 400, cs: "Šampion", en: "Champion" },
  { need: 1000, cs: "Legenda", en: "Legend" },
];

/** Nabídky frakčního obchodu podle hodnosti (editor: kategorie
 * Frakční obchod, hodnota = základní cena ve zlatě, hodnota 2 = hodnost). */
export interface FactionOfferDef {
  id: string;
  cs: string;
  en: string;
  descCs: string;
  descEn: string;
  kind: string; // pixel asset ikony
  basePrice: number; // × škálování nejvyšší zóny jako v obchodě
  rank: number;
}

export const FACTION_OFFERS: FactionOfferDef[] = [
  {
    id: "faction-dust", cs: "Frakční váček prachu", en: "Faction dust pouch",
    descCs: "Prach od frakce, levnější než v obchodě.", descEn: "Dust from the faction, cheaper than in the shop.",
    kind: "currency:dust", basePrice: 40, rank: 1,
  },
  {
    id: "faction-crystal", cs: "Frakční krystal", en: "Faction crystal",
    descCs: "Krystal na překování affixů od přátel zóny.", descEn: "A reforging crystal from friends of the zone.",
    kind: "currency:crystals", basePrice: 150, rank: 2,
  },
  {
    id: "faction-egg", cs: "Vejce mazlíčka zóny", en: "Zone pet egg",
    descCs: "Vejce mazlíčka této zóny. Vylíhne se v panelu Mazlíčci.", descEn: "An egg of this zone's pet. Hatch it in the Pets panel.",
    kind: "icon:egg", basePrice: 400, rank: 3,
  },
  {
    id: "faction-chest", cs: "Frakční truhla legend", en: "Faction legend chest",
    descCs: "Legendární předmět síly tvé nejvyšší zóny.", descEn: "A legendary item at your highest zone's power.",
    kind: "item:armor", basePrice: 900, rank: 4,
  },
];

// ---------- Mazlíčci z vajec (jeden na zónu) ----------
export type PetPassiveStat =
  | "dmg" | "gold" | "xp" | "luck" | "crit" | "regen" | "echo" | "combo" | "click" | "hp";

export interface PetDef {
  id: string; // pet-z1 …
  zone: number;
  cs: string;
  en: string;
  descCs: string;
  descEn: string;
  /** poškození zásahu jako podíl poškození hrdiny (editor: hodnota) */
  dmgFrac: number;
  /** interval útoku v sekundách (editor: hodnota 2) */
  interval: number;
  passive: PetPassiveStat;
  /** pasivní bonus za úroveň mazlíčka */
  passivePerLevel: number;
  passiveCs: string;
  passiveEn: string;
  /** šance, že boss zóny upustí vejce (editor: kategorie Vejce, hodnota) */
  eggChance: number;
}

export const PET_DEFS: PetDef[] = [
  { id: "pet-z1", zone: 1, cs: "Sluneční králík", en: "Sun Rabbit", descCs: "Skáče po loukách úsvitu a nosí štěstí i mrkev.", descEn: "Hops the dawn meadows, bringing luck and carrots.", dmgFrac: 0.16, interval: 2.8, passive: "gold", passivePerLevel: 0.03, passiveCs: "+3 % zlata za úroveň", passiveEn: "+3% gold per level", eggChance: 0.10 },
  { id: "pet-z2", zone: 2, cs: "Houbáček", en: "Little Shroom", descCs: "Malý houbový skřítek, který prší spory na nepřátele.", descEn: "A tiny mushroom sprite raining spores on enemies.", dmgFrac: 0.17, interval: 3.4, passive: "regen", passivePerLevel: 0.0008, passiveCs: "+regenerace za úroveň", passiveEn: "+regeneration per level", eggChance: 0.10 },
  { id: "pet-z3", zone: 3, cs: "Pouštní liška", en: "Desert Fox", descCs: "Rychlá a zvědavá. V ruinách najde i to, co tam není.", descEn: "Fast and curious. In ruins it finds even what is not there.", dmgFrac: 0.18, interval: 2.6, passive: "luck", passivePerLevel: 0.015, passiveCs: "+1,5 % štěstí na loot za úroveň", passiveEn: "+1.5% loot luck per level", eggChance: 0.09 },
  { id: "pet-z4", zone: 4, cs: "Ledový tučňák", en: "Ice Penguin", descCs: "Klouže po ledě a hází sněhové koule s překvapivou přesností.", descEn: "Slides on ice and throws snowballs with surprising accuracy.", dmgFrac: 0.19, interval: 3.2, passive: "crit", passivePerLevel: 0.008, passiveCs: "+0,8 % kritické šance za úroveň", passiveEn: "+0.8% crit chance per level", eggChance: 0.09 },
  { id: "pet-z5", zone: 5, cs: "Lávový salamandr", en: "Lava Salamander", descCs: "Žije v lávových dolech a plive oheň, když se nudí.", descEn: "Lives in the lava mines and spits fire when bored.", dmgFrac: 0.21, interval: 3.6, passive: "dmg", passivePerLevel: 0.025, passiveCs: "+2,5 % poškození za úroveň", passiveEn: "+2.5% damage per level", eggChance: 0.08 },
  { id: "pet-z6", zone: 6, cs: "Bažinná žába", en: "Swamp Frog", descCs: "Kváknutí, které probudí i ozvěny. Nabíjení comba roste rychleji.", descEn: "A croak that wakes even echoes. Combo charging grows faster.", dmgFrac: 0.20, interval: 3.0, passive: "combo", passivePerLevel: 0.05, passiveCs: "+5 % nabíjení comba za úroveň", passiveEn: "+5% combo charging per level", eggChance: 0.08 },
  { id: "pet-z7", zone: 7, cs: "Oblačný ptáček", en: "Cloud Bird", descCs: "Hnízdí na nebeských ostrovech a zpívá o zkušenostech.", descEn: "Nests on the sky isles and sings of experience.", dmgFrac: 0.22, interval: 2.9, passive: "xp", passivePerLevel: 0.03, passiveCs: "+3 % zkušeností za úroveň", passiveEn: "+3% experience per level", eggChance: 0.07 },
  { id: "pet-z8", zone: 8, cs: "Krystalový netopýr", en: "Crystal Bat", descCs: "Křídla z krystalu, echolokace z čisté ozvěny.", descEn: "Crystal wings, echolocation of pure echo.", dmgFrac: 0.23, interval: 2.7, passive: "echo", passivePerLevel: 0.03, passiveCs: "+3 % síly ozvěn za úroveň", passiveEn: "+3% echo power per level", eggChance: 0.07 },
  { id: "pet-z9", zone: 9, cs: "Kostěný kocour", en: "Bone Cat", descCs: "Devět životů už dávno vyčerpal, ale pořád přede.", descEn: "Long past nine lives, yet still purring.", dmgFrac: 0.24, interval: 3.1, passive: "hp", passivePerLevel: 0.03, passiveCs: "+3 % životů za úroveň", passiveEn: "+3% health per level", eggChance: 0.06 },
  { id: "pet-z10", zone: 10, cs: "Dráček", en: "Wyrmling", descCs: "Malý drak z dračího hřbetu. Velké sny, horký dech.", descEn: "A small dragon from Dragonspine. Big dreams, hot breath.", dmgFrac: 0.27, interval: 3.8, passive: "dmg", passivePerLevel: 0.035, passiveCs: "+3,5 % poškození za úroveň", passiveEn: "+3.5% damage per level", eggChance: 0.06 },
  { id: "pet-z11", zone: 11, cs: "Hvězdná medúza", en: "Star Jellyfish", descCs: "Pluje hvězdnou prázdnotou a svítí na cestu klikům.", descEn: "Drifts the star void, lighting the way for your taps.", dmgFrac: 0.26, interval: 3.5, passive: "click", passivePerLevel: 0.06, passiveCs: "+6 % síly kliku za úroveň", passiveEn: "+6% click power per level", eggChance: 0.05 },
  { id: "pet-z12", zone: 12, cs: "Ozvěnový vlk", en: "Echo Wolf", descCs: "Vlk ze Srdce ozvěn. Jeho vytí slyší všechny tvé běhy.", descEn: "A wolf from the Heart of Echoes. All your runs hear its howl.", dmgFrac: 0.30, interval: 3.3, passive: "echo", passivePerLevel: 0.05, passiveCs: "+5 % síly ozvěn za úroveň", passiveEn: "+5% echo power per level", eggChance: 0.05 },
];

export const PET_BY_ID = new Map(PET_DEFS.map((p) => [p.id, p]));
export const FACTION_BY_ZONE = new Map(FACTION_DEFS.map((f) => [f.zone, f]));
