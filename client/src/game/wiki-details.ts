// Wiki detail každého prvku hry (1.1.0): co dělá, jak funguje, jak se
// získá/odemkne, čísla a škálování a synergie. Detail se generuje
// z katalogů hry (včetně úprav z editoru) a z definic systémů, takže
// vždy odpovídá aktuálním datům. Používá ho web ve hře i statický
// export webu (website-export.ts) – stejný obsah na obou místech.
import {
  ABILITY_NAMES, AFFIX_DEFS, BRANCHES, CATEGORY_LABELS, CLASS_DEFS,
  ECHO_CHALLENGES, ECHO_ITEM_EFFECTS, RARITIES, SLOT_LABELS,
  TITLES, TOWER_AFFIXES, ZONE_DEFS, fmt, hashSeed,
  type CatalogItem, type Catalogs, type Lang,
} from "./data";
import {
  GEM_DEFS, STARTER_COMBOS, WEAPON_ATTACKS, WEAPON_TYPE_NAMES,
} from "./hero-defs";
import {
  FACTION_DEFS, FACTION_OFFERS, FACTION_RANKS, PET_DEFS,
  SEASONAL_EVENTS, WEEKLY_EVENTS,
} from "./living-defs";
import {
  DAWN_BRANCHES, DAWN_NODES, EXPEDITIONS, ITEM_SETS, LEGENDARY_WEAPONS,
} from "./dawn-defs";
import { UNLOCK_DEFS } from "./unlocks";
import { TUTORIAL_STEPS } from "./tutorial-defs";
import {
  COMBO_LEVEL_DEFS, PERMANENT_UPGRADE_DEFS, permanentStatOf,
} from "./progression-defs";
import { FX_DEFS } from "./fx-defs";
import {
  ABILITY_DEFS, ULTIMATE_DEFS, abilityEffectText, abilityParamsOf,
  abilitySummaryText, isUltimateId,
} from "./ability-defs";
import {
  CLICK_BRANCHES, CLICK_NODE_BY_ID, clickNodeEffectText,
} from "./click-tree-defs";
import { MUSIC_DEFS, SFX_DEFS } from "./audio-defs";
import {
  ABILITY_RULES_TEXT, ABILITY_SLOT_RULES, ASSET_COMMON, ASSET_GROUPS,
  ASSET_RULES, ENEMY_ARCHETYPES, ENEMY_ROLES,
  SPAWN_RULES_TEXT, ZONE_SPAWN_RULES, assetRuleForKind, assetRuleText,
  simulateSpawns, validateAbility, zoneCompositionText,
} from "./rules-defs";
import {
  ACTION_BY_ID, ACTION_TONES, REQUIREMENT_BY_ID,
} from "./action-defs";

export interface WikiSection {
  titleCs: string;
  titleEn: string;
  bodyCs: string;
  bodyEn: string;
}

export interface WikiDetail {
  sections: WikiSection[];
  /** význam editorové hodnoty / hodnoty 2 pro tento prvek */
  valueLabelCs: string;
  valueLabelEn: string;
  value2LabelCs: string;
  value2LabelEn: string;
}

export const WIKI_SYSTEM_CATEGORY = "systems";
export const WIKI_SYSTEM_LABEL = { cs: "Systémy hry", en: "Game systems" };

type Pair = [string, string];

function sections(
  what: Pair, how: Pair, obtain: Pair, numbers: Pair, synergy: Pair,
): WikiSection[] {
  return [
    { titleCs: "Co dělá", titleEn: "What it does", bodyCs: what[0], bodyEn: what[1] },
    { titleCs: "Jak funguje", titleEn: "How it works", bodyCs: how[0], bodyEn: how[1] },
    { titleCs: "Jak získat / odemknout", titleEn: "How to get / unlock", bodyCs: obtain[0], bodyEn: obtain[1] },
    { titleCs: "Čísla a škálování", titleEn: "Numbers and scaling", bodyCs: numbers[0], bodyEn: numbers[1] },
    { titleCs: "Synergie a tipy", titleEn: "Synergies and tips", bodyCs: synergy[0], bodyEn: synergy[1] },
  ];
}

function detail(
  secs: WikiSection[],
  valueLabel: Pair = ["Hodnota (editor)", "Value (editor)"],
  value2Label: Pair = ["Hodnota 2 (editor)", "Value 2 (editor)"],
): WikiDetail {
  return {
    sections: secs,
    valueLabelCs: valueLabel[0], valueLabelEn: valueLabel[1],
    value2LabelCs: value2Label[0], value2LabelEn: value2Label[1],
  };
}

const num = (n: number) => fmt(n);
const pct = (n: number) => {
  const v = n * 100;
  return (Math.round(v * 10) / 10).toString().replace(".", ",") + " %";
};
const pctEn = (n: number) => (Math.round(n * 1000) / 10) + "%";
const desc = (item: CatalogItem, lang: Lang) =>
  (lang === "cs" ? item.descCs : item.descEn).split("\n")
    .filter((l) => !l.trim().startsWith("•")).join(" ").trim();
const points = (item: CatalogItem, lang: Lang) =>
  (lang === "cs" ? item.descCs : item.descEn).split("\n")
    .map((l) => l.trim()).filter((l) => l.startsWith("•"))
    .map((l) => l.replace(/^•\s*/, ""));

// ---------------------------------------------------------------------------
// Systémy hry mimo katalogy (automatický boj, combo, ultimátka, smrt,
// level-up body, obtížnosti, nastavení, editor, ukládání, rekordy…)
// ---------------------------------------------------------------------------

interface WikiSystemDef {
  id: string;
  icon: string;
  nameCs: string;
  nameEn: string;
  descCs: string;
  descEn: string;
  secs: WikiSection[];
}

const SYS = (
  id: string, icon: string, nameCs: string, nameEn: string,
  descCs: string, descEn: string,
  what: Pair, how: Pair, obtain: Pair, numbers: Pair, synergy: Pair,
): WikiSystemDef => ({
  id, icon, nameCs, nameEn, descCs, descEn,
  secs: sections(what, how, obtain, numbers, synergy),
});

export const WIKI_SYSTEM_DEFS: WikiSystemDef[] = [
  SYS("sys-auto-combat", "icon:fight",
    "Automatický boj a útočné timery", "Automatic combat and attack timers",
    "Hrdina, ozvěny a mazlíček útočí sami, každý na vlastním timeru.",
    "The hero, echoes and pet attack on their own, each on its own timer.",
    ["Boj běží automaticky v aréně: hrdina, až 4 aktivní ozvěny a aktivní mazlíček útočí na nepřítele bez tvého zásahu. Žádné tahy – každý bojovník má vlastní útočný timer.",
     "Combat runs automatically in the arena: the hero, up to 4 active echoes and your active pet attack the enemy without your input. No turns – every fighter has its own attack timer."],
    ["Popisek nad každou postavou ukazuje HP aktuální/maximální a zbývající attack cooldown v sekundách s plnícími se bary; žlutá zóna je nápřah před zásahem a poškození, číslo, částice i zvuk přijdou přesně při dopadu. Popisky jdou vypnout v nastavení a jejich velikost i průhlednost nastavit v editoru (Balance). Nepřítel útočí na tank ozvěnu, jinak na hrdinu; těžký útok ohlásí červený telegraf. Aktivní efekty schopností vidíš jako čipy nahoře v aréně.",
     "The nameplate above each fighter shows current/maximum HP and the remaining attack cooldown in seconds with filling bars; the yellow zone is the wind-up before impact, and damage, numbers, particles and sound arrive exactly at impact. Nameplates can be turned off in settings and their size and opacity set in the editor (Balance). The enemy attacks a tank echo, otherwise the hero; heavy attacks announce a red telegraph. Active ability effects show as chips at the top of the arena."],
    ["Automatický boj je dostupný od prvního spuštění. Ozvěny přibudou po prvním prestige, mazlíček po vylíhnutí vejce.",
     "Automatic combat is available from the first start. Echoes arrive after your first prestige, a pet after hatching an egg."],
    ["Základní interval útoku hrdiny je 2,5–4,0 s podle třídy a druhu zbraně (bonus rychlosti ho zkrátí nejméně na 2,2 s). Kritická šance má strop 85 %, kritický násobič začíná na ×2,2. Zabití léčí 3 % max. životů, elita 10 % a boss doplní životy celé.",
     "The hero's base attack interval is 2.5–4.0s by class and weapon type (speed bonuses shorten it to at most 2.2s). Crit chance caps at 85%, the crit multiplier starts at ×2.2. A kill heals 3% of max health, an elite 10%, and a boss refills health fully."],
    ["Skladba rolí rozhoduje: tank chrání hrdinu, léčitel drží družinu, podpora zrychluje combo. Aktivní klepání, schopnosti a ultimátka boj výrazně zrychlí, ale hra běží i bez nich – dokud je zapnutá v popředí.",
     "Role composition decides: a tank protects the hero, a healer sustains the party, support speeds combo. Active tapping, abilities and the ultimate speed combat up a lot, but the game runs without them too – while open in the foreground."]),
  SYS("sys-combo", "fx:fx-combo",
    "Combo klikání (×1 až ×10)", "Combo tapping (×1 to ×10)",
    "Klepání dává Combo Points. Lv 10 = 10 000 bodů.",
    "Tapping grants Combo Points. Lv 10 = 10,000 points.",
    ["Klepnutí na nepřítele dá malé poškození a 1 Combo Point (× bonusy nabíjení). Prahy levelů: Lv2 50, Lv3 150, Lv4 350, Lv5 750, Lv6 1 500, Lv7 2 750, Lv8 4 500, Lv9 7 000 a Lv10 10 000 bodů. Poškození klepnutím roste z ×1 až na ×10.",
     "Tapping the enemy deals small damage and grants 1 Combo Point (× charging bonuses). Level thresholds: Lv2 50, Lv3 150, Lv4 350, Lv5 750, Lv6 1,500, Lv7 2,750, Lv8 4,500, Lv9 7,000 and Lv10 10,000 points. Tap damage grows from ×1 to ×10."],
    ["Když 4 sekundy neklepneš, Combo Points začnou klesat 5 bodů za sekundu a level i násobič klesají s nimi. Klesání běží jen při aktivní hře v popředí, nikdy offline. Combo drží přes nepřátele i smrt a resetuje se při prestige, Zatmění a Rozbřesku.",
     "If you do not tap for 4 seconds, Combo Points decay by 5 points per second and the level and multiplier fall with them. Decay runs only during active foreground play, never offline. Combo holds across enemies and death and resets on prestige, Eclipse and Daybreak."],
    ["Combo je dostupné od začátku hry; tutoriál ho vysvětlí ve druhém kroku. Bonusy ke clicker poškození a nabíjení comba získáš z talentů, tříd, gemu opál, hole a kladiva, výbavy, mazlíčků, frakcí, událostí, setů, legendárek i trvalých vylepšení.",
     "Combo is available from the start; the tutorial explains it in step two. Clicker damage and combo-charge bonuses come from talents, classes, the opal gem, staff and hammer, gear, pets, factions, events, sets, legendaries and permanent upgrades."],
    ["Základní klepnutí je 1,2 % zásahu hrdiny před combo násobičem a může kritovat. Body za klepnutí mají strop z editoru (výchozí 4 body). Prahy, klid před klesáním (4 s) i rychlost klesání (5 bodů/s) jdou přepsat v editoru.",
     "A base tap is 1.2% of the hero hit before the combo multiplier and can crit. Points per tap have an editor cap (4 points by default). Thresholds, the grace period (4s) and decay rate (5 points/s) can be edited in the editor."],
    ["Combo buduj hlavně před bossy, ve věži a v denní výzvě; před prestige se resetuje, takže ho tam nešetři. Klepáním navíc získáváš jiskry ozvěn do stromu klikání (1 za 20 klepnutí, 5× nový combo level za povýšení). Bard comba, Prorok rozbřesku, podpůrné ozvěny (+8 % nabíjení za každou) a combo pole ve věži nabíjení výrazně zrychlí.",
     "Build combo mainly before bosses, in the tower and in the daily challenge; it resets on prestige, so do not save it there. Tapping also earns echo sparks for the Click Tree (1 per 20 taps, 5× the new combo level per level-up). Combo Bard, Daybreak Prophet, support echoes (+8% charging each) and the tower combo field speed charging up a lot."]),
  SYS("sys-abilities", "icon:sword",
    "Schopnosti a jejich statistiky", "Abilities and their statistics",
    "Každá schopnost má vlastní násobek, cooldown a efekt podle popisku.",
    "Every ability has its own multiplier, cooldown and tooltip effect.",
    ["Každá třída má 4 schopnosti a vlastní ultimátku. Od 1.2.0 má každá schopnost vlastní násobek poškození, vlastní cooldown a vedlejší efekt podle jména: DoT, zpomalení, omráčení, zranitelnost, oslabení, štít, léčení, buffy, vysátí života, popravu, nabíjení comba, refund cooldownů nebo oběť. Vícezásahové schopnosti dělí násobek mezi zásahy a každý zásah hází krit zvlášť.",
     "Every class has 4 abilities and its own ultimate. Since 1.2.0 every ability has its own damage multiplier, its own cooldown and a side effect matching its name: DoT, slow, stun, vulnerability, weaken, shield, healing, buffs, lifesteal, execute, combo charging, cooldown refund or sacrifice. Multi-hit abilities split the multiplier across hits and each hit rolls crit separately."],
    ["Popisek každé schopnosti (dlouhý stisk v aréně, panel Hrdiny, výběr třídy, detail ozvěny i wiki) ukazuje aktuální poškození s vybavením, základ a škálování, kritickou šanci a násobič, cooldown, dobu sesílání, cíl, efekt a jeho trvání, odhad DPS a hodnoty další úrovně. Čísla se generují z dat enginu, takže popis vždy sedí s fungováním. Aktivní efekty vidíš jako čipy nahoře v aréně se zbývajícím časem.",
     "Every ability tooltip (long-press in the arena, Hero panel, class pick, echo detail and wiki) shows current damage with gear, base and scaling, crit chance and multiplier, cooldown, cast time, target, effect and duration, estimated DPS and next-level values. Numbers generate from engine data, so the description always matches behavior. Active effects show as chips at the top of the arena with time remaining."],
    ["Schopnosti se odemykají na úrovních 1, 3, 5 a 8 běhu, ultimátka na úrovni 4. Vylepšení za zlato v panelu Hrdiny přidá +15 % násobiče i efektu za úroveň.",
     "Abilities unlock at run levels 1, 3, 5 and 8, the ultimate at level 4. Gold upgrades in the Hero panel add +15% multiplier and effect per level."],
    ["Omráčení trvá na elitách a bossech poloviční dobu. DoT tiká jen aktivním časem a zabíjí přes běžné poškození. Štít pohltí poškození před životy. Oběť nikdy nesrazí hrdinu pod 1 HP.",
     "Stun lasts half as long on elites and bosses. DoT ticks only in active time and kills through normal damage. Shields absorb damage before health. Sacrifice never drops the hero below 1 HP."],
    ["V editoru (kategorie Schopnosti) upravíš násobek, cooldown, efekt, velikost, práh, trvání, počet zásahů i bonus kritu; popisky i wiki se přepočítají okamžitě.",
     "In the editor (Abilities category) edit multiplier, cooldown, effect, amount, threshold, duration, hits and crit bonus; tooltips and wiki recalculate immediately."]),
  SYS("sys-click-tree", "icon:clickTree",
    "Strom vylepšení klikání", "Click Upgrade Tree",
    "7 větví, 28 uzlů, 88 úrovní za jiskry ozvěn z aktivního klepání.",
    "7 branches, 28 nodes, 88 levels for echo sparks from active tapping.",
    ["Strom klikání je samostatný strom jen pro aktivní klepání: Síla klepnutí, Combo, Kritické klepnutí, Ozvěnový odraz, Lovec bossů, Rytmus a Synergie. Každý uzel má více úrovní s rostoucí cenou a jasným číslem efektu; další uzel větve se odemkne po 1. úrovni předchozího.",
     "The Click Tree is a dedicated tree for active tapping only: Tap Power, Combo, Critical Taps, Echo Splash, Boss Hunter, Rhythm and Synergy. Every node has several levels with rising cost and a clear effect number; the next node in a branch unlocks after 1 level of the previous one."],
    ["Otevřeš ho klepnutím na combo bar, v panelu Hrdiny nebo ve Více. Nahoře vidíš jiskry, poškození klepnutí, combo násobič, kritickou šanci klepnutí, celkem klepnutí a postup stromem. Klepnutí na uzel ukáže detail s cenou, efektem a nákupem. Reset stromu vrátí utracené jiskry minus 10 %.",
     "Open it by tapping the combo bar, in the Hero panel or in More. The header shows sparks, tap damage, combo multiplier, tap crit chance, total taps and tree progress. Tapping a node shows detail with cost, effect and purchase. Resetting refunds spent sparks minus 10%."],
    ["Odemkne se na úrovni 2 běhu. Jiskry ozvěn získáváš jen aktivním hraním: 1 za každých 20 klepnutí a 5× nový combo level za povýšení comba. Žádný offline progres; strom i jiskry přežijí prestige, Zatmění i Rozbřesk.",
     "Unlocks at run level 2. Echo sparks come only from active play: 1 per 20 taps and 5× the new combo level per combo level-up. No offline progress; tree and sparks survive prestige, Eclipse and Daybreak."],
    ["28 uzlů a 88 úrovní; první uzly stojí 3–5 jisker, vrcholy větví 150–180. Cena každé další úrovně roste ×1,65. Rytmus sbírá stacky souvislým klepáním (max 25, okno 1,5 s), ozvěnový odraz přidá druhý zásah a přenos přebytku zraní dalšího nepřítele.",
     "28 nodes and 88 levels; first nodes cost 3–5 sparks, branch capstones 150–180. Each next level costs ×1.65. Rhythm stacks from continuous tapping (max 25, 1.5s window), echo splash adds a second hit and overkill carry wounds the next enemy."],
    ["Klikání má být silné při aktivní hře, ale nenahradí ozvěny ani schopnosti. V editoru (kategorie Strom klikání a Balance) upravíš efekty, ceny i získávání jisker.",
     "Tapping should be strong during active play but never replace echoes or abilities. In the editor (Click Tree and Balance categories) edit effects, costs and spark earning."]),
  SYS("sys-ultimate", "fx:fx-combo",
    "Ultimátka na cooldownu", "Ultimate on cooldown",
    "Nejsilnější útok třídy s vlastním cooldownem; klikání ho nenabíjí.",
    "Your class's strongest attack on its own cooldown; tapping does not charge it.",
    ["Ultimátka je nejsilnější útok tvé třídy s vlastním grafickým efektem a zvukem. Běží jen na vlastním cooldownu jako ostatní schopnosti – klikáním se nenabíjí.",
     "The ultimate is your class's strongest attack with its own graphic effect and sound. It runs only on its own cooldown like other abilities – tapping does not charge it."],
    ["Ikona ultimátky pod arénou ukazuje odpočet cooldownu a svítí, když je připravená. Spouští se klepnutím nebo klávesou Q; v nastavení volíš režim ručně, automaticky po cooldownu, nebo jen na bosse a denní výzvu. Ve výzvách ozvěn ultimátka není dostupná, protože hrdina nebojuje.",
     "The ultimate icon under the arena shows the cooldown countdown and glows when ready. Cast it by tap or the Q key; settings choose manual, automatic after cooldown, or bosses and daily challenge only. In echo challenges the ultimate is unavailable because the hero does not fight."],
    ["Ultimátka se odemkne na úrovni 4 běhu; v každém běhu se odemyká znovu spolu se schopnostmi.",
     "The ultimate unlocks at run level 4; it re-unlocks each run together with abilities."],
    ["Výchozí cooldown je 50 s aktivního hraní (editor: Balance). Každá třída má vlastní ultimátku s vlastním násobkem (5,5× až 8,5× zásah hrdiny) a efektem podle popisku; poškození dál násobí bonusy ultimátky ze stromu úsvitu, setu úsvitu a legendární zbraně a krit se skutečně hází. Cooldown ubíhá jen při hře v popředí.",
     "The default cooldown is 50s of active play (editor: Balance). Every class has its own ultimate with its own multiplier (5.5× to 8.5× the hero hit) and tooltip effect; ultimate bonuses from the Dawn Tree, Dawn Set and legendary weapons multiply it further and crit really rolls. The cooldown passes only while the game is in the foreground."],
    ["Šetři ultimátku na bosse, elity a patra věže; režim „jen bossové“ to dělá za tebe. Bonusy k poškození ultimátky stackují s kritem a vysokým combem v denní výzvě.",
     "Save the ultimate for bosses, elites and tower floors; the bosses-only mode does that for you. Ultimate damage bonuses stack with crits and high combo in the daily challenge."]),
  SYS("sys-death", "boss:0",
    "Smrt hrdiny", "Hero death",
    "Smrt vrátí hrdinu s plnými životy; na Hardcore bolí víc.",
    "Death returns the hero at full health; on Hardcore it hurts more.",
    ["Když životy hrdiny klesnou na nulu, hrdina padne a vrátí se s plnými životy. Combo level smrt přežije.",
     "When hero health reaches zero, the hero falls and returns at full health. Combo level survives death."],
    ["Na Normální obtížnosti se vynuluje počítadlo zabití k bossovi zóny a bojuješ dál ve stejné zóně. Na Hardcore navíc ztratíš 30 % zlata a vrátíš se o zónu níž. Smrt ve Věži ozvěn tě vrátí na poslední checkpoint (každých 5 pater) a do zóny. Odemčené zóny, výbava, trvalá vylepšení ani postup vrstev se nikdy neztrácejí.",
     "On Normal the kill counter toward the zone boss resets and you fight on in the same zone. On Hardcore you also lose 30% of your gold and drop back one zone. Death in the Echo Tower returns you to the last checkpoint (every 5 floors) and to the zone. Unlocked zones, gear, permanent upgrades and layer progress are never lost."],
    ["Smrt nastane, když nepřítelův útok srazí životy hrdiny na nulu; tank ozvěna útoky přebírá a po pádu se vrací za 12 s aktivního času.",
     "Death happens when an enemy hit brings hero health to zero; a tank echo takes the hits and returns 12s of active time after falling."],
    ["Regenerace, léčení po zabití (3 % / elita 10 % / boss plné životy) a léčitelské třídy smrt oddalují. Hardcore ztráta zlata je 30 % (editor: Balance).",
     "Regeneration, heal on kill (3% / elite 10% / boss full health) and healer classes delay death. The Hardcore gold loss is 30% (editor: Balance)."],
    ["Když umíráš opakovaně, farmi nižší zónu, vylepši životy a výbavu a vezmi tank nebo léčitele do družiny ozvěn. Combo si po smrti necháš, takže aktivní klepání pomůže i po návratu.",
     "If you die repeatedly, farm a lower zone, upgrade health and gear and take a tank or healer into the echo party. You keep your combo after death, so active tapping helps right after returning."]),
  SYS("sys-levelup", "icon:level",
    "Level-up a body trvalého vylepšení", "Level-ups and permanent upgrade points",
    "Každý level-up dá 1 bod trvalého vylepšení postavy.",
    "Every level-up grants 1 permanent character upgrade point.",
    ["Zkušenosti z boje zvedají úroveň běhu a každý level-up dá 1 bod trvalého vylepšení. Bod utratíš za malé trvalé vylepšení postavy, které se stackuje a nikdy neresetuje.",
     "Combat experience raises your run level and every level-up grants 1 permanent upgrade point. Spend it on a small permanent character upgrade that stacks and never resets."],
    ["Popup při level-upu nabídne 6 voleb; výběr jde odložit a body utratit později v panelu Hrdiny, kde vidíš dostupné body i součet zvolených vylepšení. Odznak na ikoně Hrdiny ukazuje neutracené body. Více levelů najednou znamená více bodů.",
     "The level-up popup offers 6 choices; defer it and spend points later in the Hero panel, which shows available points and the total of chosen upgrades. A badge on the Hero icon shows unspent points. Several levels at once mean several points."],
    ["Bod získáš za každý dosažený level v každém běhu; existující hráči dostali body zpětně za už dosažené levely. Úroveň se při prestige resetuje, ale body a zvolená vylepšení zůstávají.",
     "You gain a point for every level reached in every run; existing players received points retroactively for levels already reached. Level resets on prestige, but points and chosen upgrades stay."],
    ["XP na další level je 55 × 1,40^(level−1). Každý level nad 1 přidává +8 % poškození a životů. Hodnoty voleb najdeš v kategorii Trvalá vylepšení; jdou přepsat v editoru.",
     "XP to the next level is 55 × 1.40^(level−1). Every level above 1 adds +8% damage and health. Choice values live in the Permanent upgrades category and are editable."],
    ["Rozlož body podle stylu: poškození a krit pro rychlé běhy, životy pro Hardcore, zlato pro ekonomiku, rychlé prsty pro aktivní combo hraní. Protože se nikdy neresetují, každý level v každém běhu se počítá navždy.",
     "Spread points by style: damage and crit for fast runs, health for Hardcore, gold for economy, quick fingers for active combo play. Because they never reset, every level in every run counts forever."]),
  SYS("sys-hero-upgrades", "icon:sword",
    "Vylepšení hrdiny a schopností za zlato", "Hero and ability upgrades for gold",
    "Zlato kupuje poškození, životy, sílu kliku a silnější schopnosti.",
    "Gold buys damage, health, click power and stronger abilities.",
    ["V panelu Hrdiny kupuješ za zlato tři vylepšení hrdiny (poškození, životy, síla kliku) a úrovně jednotlivých schopností. Bez vylepšování bossové nepadnou.",
     "In the Hero panel you buy three hero upgrades (damage, health, click power) and individual ability levels with gold. Bosses will not fall without upgrades."],
    ["Vylepšení platí pro aktuální běh a při prestige se resetují. Ceny škálují s nejvyšší dosaženou zónou, takže levné nakupování v první zóně nefunguje.",
     "Upgrades apply to the current run and reset on prestige. Prices scale with your highest zone, so cheap shopping in zone 1 does not work."],
    ["Vylepšení hrdiny se odemknou na úrovni 2 běhu; schopnosti podle úrovně (1/3/5/8). Zlato získáš z nepřátel, bossů, obchodu a denní výzvy.",
     "Hero upgrades unlock at run level 2; abilities by level (1/3/5/8). Gold comes from enemies, bosses, the shop and the daily challenge."],
    ["Každá úroveň vylepšení poškození přidá +15 %, životů +20 % a síly kliku +25 %; úroveň schopnosti +15 % jejího násobiče. Cena hrdiny: 45 × 1,82^úroveň × 2,5^(nejvyšší zóna−1); schopnosti: 120 × 2,02^úroveň × stejné škálování.",
     "Each damage upgrade level adds +15%, health +20% and click power +25%; an ability level adds +15% to its multiplier. Hero cost: 45 × 1.82^level × 2.5^(highest zone−1); ability cost: 120 × 2.02^level × the same scaling."],
    ["Střídej vylepšení s lootem a talenty; síla kliku násobí combo poškození, takže se vyplatí aktivním hráčům. Před prestige zlato utratit nemusíš – resetuje se, ale vylepšení ti pomůžou dotáhnout běh.",
     "Alternate upgrades with loot and talents; click power multiplies combo damage, so it pays active players. You need not spend gold before prestige – it resets, but upgrades help finish the run."]),
  SYS("sys-echoes", "icon:echoes",
    "Ozvěny hrdiny a družina", "Hero echoes and the party",
    "Minulé prestige běhy bojují po tvém boku jako ozvěny.",
    "Past prestige runs fight beside you as echoes.",
    ["Při prestige se z tvého běhu stane ozvěna s tvou třídou, silou a vzhledem. Až 4 ozvěny bojují po boku nového hrdiny, každá na vlastním útočném timeru a s rolí podle třídy (tank, DPS, léčitel, podpora).",
     "At prestige your run becomes an echo with your class, power and look. Up to 4 echoes fight beside your new hero, each on its own attack timer with a role by class (tank, DPS, healer, support)."],
    ["Družinu skládáš v panelu Ozvěny; další ozvěny čekají na lavičce. Ozvěny vylepšuješ střepy ozvěn a slabou můžeš obětovat – nejsilnější aktivní ozvěna získá 35 % její síly. Ozvěny na expedici v aréně nebojují. Ve výzvách ozvěn bojuje jen družina a hrdina přihlíží.",
     "Compose the party in the Echoes panel; extra echoes wait on the bench. Upgrade echoes with echo shards and sacrifice a weak one – your strongest active echo gains 35% of its power. Echoes on an expedition do not fight in the arena. In echo challenges only the party fights while the hero watches."],
    ["První ozvěnu získáš prvním prestige od zóny 5; každé další prestige přidá další. Síla nové ozvěny je 40 % poškození hrdiny na konci běhu (nejméně 20).",
     "Your first echo comes from your first prestige from zone 5; every further prestige adds another. A new echo's power is 40% of hero damage at run end (at least 20)."],
    ["Poškození zásahu ozvěny je síla × (1 + úroveň × 16 %) × násobič ozvěn; interval podle třídy 2,5–3,9 s. Cena vylepšení ve střepech ozvěn: 3 + 2×úroveň + úroveň²/10. Tank ozvěna přebírá útoky a po pádu se vrací za 12 s.",
     "Echo hit damage is power × (1 + level × 16%) × echo multiplier; interval by class 2.5–3.9s. Upgrade cost in echo shards: 3 + 2×level + level²/10. A tank echo takes enemy hits and returns 12s after falling."],
    ["Silný běh = silná ozvěna, takže prestige nedělej zbytečně brzy. Míchej role pro expedice a výzvy; podpůrné ozvěny navíc zrychlují nabíjení comba o 8 % každá.",
     "A strong run means a strong echo, so do not prestige needlessly early. Mix roles for expeditions and challenges; support echoes also speed combo charging by 8% each."]),
  SYS("sys-prestige", "icon:prestige",
    "Prestige a střepy času", "Prestige and time shards",
    "Reset běhu za střepy času a novou ozvěnu.",
    "Reset the run for time shards and a new echo.",
    ["Prestige ukončí aktuální běh: úroveň, zlato, talenty, vylepšení za zlato a combo se resetují a začínáš v zóně 1 s novou třídou. Získáš střepy času a novou ozvěnu z tohoto běhu.",
     "Prestige ends the current run: level, gold, talents, gold upgrades and combo reset and you start in zone 1 with a new class. You gain time shards and a new echo of this run."],
    ["Panel Prestige ukazuje přesný zisk střepů a sílu vznikající ozvěny. Výbava v batohu, ozvěny, souhvězdí, mazlíčci, frakce, album, achievementy i trvalá vylepšení z levelů zůstávají; nasazená zbraň a gem se vymění za startovní kombinaci nové třídy a původní jdou do batohu.",
     "The Prestige panel shows the exact shard gain and the new echo's power. Bag gear, echoes, constellation, pets, factions, album, achievements and permanent level-up upgrades stay; equipped weapon and gem swap for the new class's starter combo and the old ones go to the bag."],
    ["Prestige se odemkne dosažením zóny 5 v aktuálním běhu. Obtížnost pro další běh volíš při prestige.",
     "Prestige unlocks by reaching zone 5 in the current run. You choose the next run's difficulty at prestige."],
    ["Zisk střepů: ((nejvyšší zóna běhu − 3)^1,8 × 3,5 + úroveň × 0,5 + bossové běhu × 0,25), na Hardcore ×1,5. Počítá se aktuální běh, ne celoživotní maximum.",
     "Shard gain: ((run highest zone − 3)^1.8 × 3.5 + level × 0.5 + run bosses × 0.25), ×1.5 on Hardcore. The current run counts, not the lifetime maximum."],
    ["Prestige se vyplatí, když další zóna trvá neúměrně dlouho. Střepy investuj do souhvězdí podle stylu a silný běh si nech jako silnou ozvěnu do družiny.",
     "Prestige pays off when the next zone takes disproportionately long. Invest shards into the constellation by style and keep a strong run as a strong party echo."]),
  SYS("sys-eclipse", "icon:eclipse",
    "Zatmění a sluneční jádra", "Eclipse and solar cores",
    "Druhá prestige vrstva: reset souhvězdí za sluneční jádra.",
    "The second prestige layer: reset the constellation for solar cores.",
    ["Zatmění resetuje souhvězdí a střepy času za sluneční jádra a odemkne 3 nové třídy (Paladin ozvěn, Černokněžník, Bard comba). Combo se resetuje; ozvěny, výbava, mazlíčci, album i trvalá vylepšení zůstávají.",
     "Eclipse resets the constellation and time shards for solar cores and unlocks 3 new classes (Echo Paladin, Warlock, Combo Bard). Combo resets; echoes, gear, pets, album and permanent upgrades stay."],
    ["Panel Zatmění ukazuje zisk jader a co se resetuje. Každé sluneční jádro trvale násobí poškození, životy, zlato i zkušenosti.",
     "The Eclipse panel shows the core gain and what resets. Every solar core permanently multiplies damage, health, gold and experience."],
    ["Zatmění vyžaduje 10 prestige od posledního Zatmění. Rozbřesk nad ním potřebuje aspoň 5 slunečních jader.",
     "Eclipse requires 10 prestiges since the last Eclipse. Daybreak above it needs at least 5 solar cores."],
    ["Každé jádro dává +12 % všeho (násobič 1 + jádra × 0,12). Zisk jader: 1 + střepy času/350 + prestige od Zatmění/10 (zaokrouhleno dolů).",
     "Every core grants +12% everything (multiplier 1 + cores × 0.12). Core gain: 1 + time shards/350 + prestiges since Eclipse/10 (rounded down)."],
    ["Zatmění dělej, když jádra převáží ztrátu souhvězdí. Bard comba zrychlí combo hraní, Paladin a Černokněžník změní skladbu družiny ozvěn.",
     "Take Eclipse when cores outweigh losing the constellation. Combo Bard speeds combo play, Paladin and Warlock change echo party composition."]),
  SYS("sys-daybreak", "icon:dawn",
    "Rozbřesk a strom úsvitu", "Daybreak and the Dawn Tree",
    "Třetí prestige vrstva: úsvitné krystaly a strom úsvitu.",
    "The third prestige layer: dawn crystals and the Dawn Tree.",
    ["Rozbřesk resetuje sluneční jádra, souhvězdí a střepy času za úsvitné krystaly, které kupují uzly stromu úsvitu a odemykají 2 třídy úsvitu (Strážce úsvitu, Prorok rozbřesku). Combo se resetuje; trvalá vylepšení, ozvěny, výbava, mazlíčci a album zůstávají.",
     "Daybreak resets solar cores, constellation and time shards for dawn crystals, which buy Dawn Tree nodes and unlock 2 dawn classes (Dawn Warden, Daybreak Prophet). Combo resets; permanent upgrades, echoes, gear, pets and album stay."],
    ["Strom úsvitu má 3 větve po 4 uzlech (Světlo, Ozvěny, Výpravy); uzly se kupují postupně v rámci větve a bonusy platí napořád. Panel Rozbřesku ukazuje přesný zisk krystalů.",
     "The Dawn Tree has 3 branches of 4 nodes (Light, Echoes, Voyages); nodes are bought in branch order and bonuses last forever. The Daybreak panel shows the exact crystal gain."],
    ["Rozbřesk vyžaduje aspoň 1 Zatmění a 5 slunečních jader (editor: Balance). Úsvitné krystaly navíc padají z expedic.",
     "Daybreak requires at least 1 Eclipse and 5 solar cores (editor: Balance). Dawn crystals also drop from expeditions."],
    ["Zisk krystalů: 2 + jádra/3 + Zatmění + nejvyšší zóna/6 (+1 na Hardcore), zaokrouhleno dolů. Ceny uzlů jsou v kategorii Strom úsvitu.",
     "Crystal gain: 2 + cores/3 + Eclipses + highest zone/6 (+1 on Hardcore), rounded down. Node costs live in the Dawn Tree category."],
    ["Větev Ozvěn posílí družinu i combo, Výpravy expedice a sety, Světlo hrdinu a ultimátku. Prorok rozbřesku pasivně zrychluje nabíjení comba o 20 %.",
     "The Echoes branch empowers the party and combo, Voyages expeditions and sets, Light the hero and ultimate. Daybreak Prophet passively speeds combo charging by 20%."]),
  SYS("sys-tower", "icon:tower",
    "Věž ozvěn (Síně ozvěn)", "Echo Tower (Halls of Echoes)",
    "Nekonečná věž bossů s mutacemi, checkpointy a týdenními affixy.",
    "An endless tower of bosses with mutations, checkpoints and weekly affixes.",
    ["Věž ozvěn nemá konec: každé patro je boss s mutací a odměnou jsou střepy ozvěn, prach, zlato, zkušenosti, ozvěnové předměty a tituly. Rekord patra najdeš na webu hry.",
     "The Echo Tower has no end: every floor is a boss with a mutation, rewarding echo shards, dust, gold, experience, echo items and titles. Your floor record lives on the game website."],
    ["Checkpoint každých 5 pater tě podrží – smrt ve věži vrátí na začátek aktuální pětice pater. Mutace pater rotují (štít, rychlost, zlatá horečka, combo pole) a dva týdenní affixy mění pravidla celého týdne. Combo ve věži roste stejným klepáním jako v zónách.",
     "A checkpoint every 5 floors backs you up – death in the tower returns you to the start of the current five-floor block. Floor mutations rotate (shield, swift, gold fever, combo field) and two weekly affixes change the rules all week. Combo grows in the tower by the same tapping as in zones."],
    ["Síně ozvěn se odemknou dosažením zóny 3. Do věže jdi s plnými životy a ultimátkou mimo cooldown.",
     "The Halls of Echoes unlock at zone 3. Enter the tower at full health with your ultimate off cooldown."],
    ["Životy bosse patra rostou ×1,10 za patro a poškození ×1,085; základ škáluje s nejvyšší zónou. Ozvěnový předmět padá jistě každé 5. patro, jinak s šancí 30 %; krystaly každé 5. patro.",
     "Floor boss health grows ×1.10 per floor and damage ×1.085; the base scales with your highest zone. An echo item drops for sure every 5th floor, otherwise at 30% chance; crystals every 5th floor."],
    ["Čti týdenní affixy v panelu Síní – někdy pomůže jiná skladba družiny. Turnaj ozvěn zvyšuje odměny střepů a sílu ozvěn ve věži; combo pole zdvojnásobí nabíjení comba.",
     "Read the weekly affixes in the Halls panel – sometimes a different party mix helps. Echo Tournament raises shard rewards and echo power in the tower; the combo field doubles combo charging."]),
  SYS("sys-challenges", "icon:challenge",
    "Výzvy ozvěn", "Echo challenges",
    "Bojují jen ozvěny, hrdina přihlíží; odměnou střepy a tituly.",
    "Only echoes fight while the hero watches; shards and titles reward you.",
    ["V 6 výzvách ozvěn bojuje jen tvoje družina ozvěn proti bossovi výzvy v časovém limitu. Hrdina, mazlíček, schopnosti, ultimátka ani combo klikání nejsou dostupné – čistý test minulých běhů.",
     "In the 6 echo challenges only your echo party fights the challenge boss within a time limit. Hero, pet, abilities, ultimate and combo tapping are unavailable – a pure test of past runs."],
    ["Tank ozvěna přebírá útoky; když padnou všechny aktivní ozvěny nebo vyprší čas, výzva končí bez odměny. První splnění dá plnou odměnu a titul, opakování čtvrtinovou odměnu.",
     "A tank echo takes the hits; if all active echoes fall or time runs out, the challenge ends without reward. First completion pays the full reward and a title, repeats pay a quarter."],
    ["Výzvy se odemknou po prvním prestige a najdeš je v Síních ozvěn. Potřebuješ aspoň jednu aktivní ozvěnu, ideálně plnou družinu čtyř.",
     "Challenges unlock after your first prestige and live in the Halls of Echoes. You need at least one active echo, ideally a full party of four."],
    ["Síla výzev roste 1 / 2,2 / 4,5 / 9 / 18 / 36 a časový limit je 45–60 s aktivního hraní. Odměna prvního splnění je 5–60 střepů ozvěn podle výzvy, na Hardcore ×1,5.",
     "Challenge power grows 1 / 2.2 / 4.5 / 9 / 18 / 36 and the time limit is 45–60s of active play. First-completion rewards are 5–60 echo shards by challenge, ×1.5 on Hardcore."],
    ["Slož družinu s tankem a léčitelem a vylepšuj ozvěny střepy z věže. Turnaj ozvěn zvyšuje odměny i sílu ozvěn ve výzvách.",
     "Build a party with a tank and healer and upgrade echoes with tower shards. Echo Tournament raises rewards and echo power in challenges."]),
  SYS("sys-daily", "icon:daily",
    "Denní výzva", "Daily challenge",
    "30 sekund proti strážci dne, jeden bodovaný pokus denně.",
    "30 seconds against the guardian of the day, one scored attempt per day.",
    ["Denní výzva je 30 sekund boje proti strážci dne: počítá se celkové poškození (skóre) a počet zabití. Jeden bodovaný pokus denně, trénink bez limitu a bez odměny.",
     "The daily challenge is 30 seconds against the guardian of the day: total damage (score) and kills count. One scored attempt per day, unlimited practice without rewards."],
    ["Bodovaný pokus se započítá už při startu a hned uloží, takže reload ho nevrátí. Každý další strážce je silnější (životy i poškození ×1,5 za zabití). Combo, schopnosti i ultimátka v denní výzvě fungují; čas ubíhá jen aktivním hraním.",
     "The scored attempt counts from the start and saves immediately, so reloading cannot undo it. Each next guardian is stronger (health and damage ×1.5 per kill). Combo, abilities and the ultimate work in the daily challenge; time passes only during active play."],
    ["Denní výzva se odemkne dosažením zóny 2. Strážce dne se odvozuje od data, takže je každý den jiný.",
     "The daily challenge unlocks at zone 2. The guardian derives from the date, so it differs every day."],
    ["Odměna podle zabití: zlato škáluje s nejvyšší zónou a +15 % za zabití, prach podle zóny, krystal od 8 zabití a 2 střepy ozvěn od 12 zabití. Trh ozvěn zvyšuje zlato denní výzvy o polovinu.",
     "Rewards by kills: gold scales with highest zone and +15% per kill, dust by zone, a crystal from 8 kills and 2 echo shards from 12 kills. Echo Market raises daily gold by half."],
    ["Před bodovaným pokusem si nabij combo a počkej na ultimátku mimo cooldown; trénink použij na odhad skóre. Rekord najdeš na záložce Rekordy webu hry.",
     "Before the scored attempt, build combo and wait for the ultimate to come off cooldown; use practice to estimate your score. The record lives on the website Records tab."]),
  SYS("sys-shop", "icon:gold",
    "Obchod za zlato", "Gold shop",
    "Truhla lootu, prach, krystaly, gem a střep ozvěn za zlato.",
    "Loot chest, dust, crystals, a gem and an echo shard for gold.",
    ["Obchod prodává za zlato truhlu lootu síly nejvyšší zóny, váček prachu, krystal na překování, náhodný gem do zbraně a střep ozvěn na vylepšení ozvěny.",
     "The shop sells for gold a loot chest at your highest zone's power, a dust pouch, a reforging crystal, a random weapon gem and an echo shard for echo upgrades."],
    ["Ceny škálují s nejvyšší dosaženou zónou (×2,5 za zónu), takže levné nakupování v první zóně za zlato z pozdních zón nefunguje. Událost Trh ozvěn dává slevu 25 % i ve frakčních obchodech.",
     "Prices scale with your highest zone (×2.5 per zone), so cheap shopping in zone 1 with late-zone gold does not work. The Echo Market event gives 25% off, faction shops included."],
    ["Obchod se odemkne dosažením zóny 2. Zlato získáš z nepřátel, bossů a denní výzvy; při prestige se resetuje.",
     "The shop unlocks at zone 2. Gold comes from enemies, bosses and the daily challenge; it resets on prestige."],
    ["Základní ceny před škálováním: truhla 160, prach 60 (množství 10× nejvyšší zóna), krystal 220, gem 300 a střep ozvěn 550 zlata.",
     "Base prices before scaling: chest 160, dust 60 (amount 10× highest zone), crystal 220, gem 300 and echo shard 550 gold."],
    ["Truhla je rychlý zdroj lootu aktuální síly, gem mění třídu přes kombinaci se zbraní. Střep ozvěn je drahá zkratka – věž a výzvy ho dávají levněji.",
     "The chest is a fast source of current-power loot, a gem changes class through its weapon combo. The echo shard is an expensive shortcut – the tower and challenges pay it cheaper."]),
  SYS("sys-economy", "currency:gold",
    "Ekonomika a měny", "Economy and currencies",
    "8 měn, každá se zdrojem i sinkem; ceny škálují s nejvyšší zónou.",
    "7 currencies, each with source and sink; prices scale with highest zone.",
    ["Hra má 8 měn: zlato, prach, krystaly, střepy času, sluneční jádra, střepy ozvěn, úsvitné krystaly a jiskry ozvěn. Každá má zdroj i sink a detail otevřeš klepnutím na ikonu měny v HUD.",
     "The game has 7 currencies: gold, dust, crystals, time shards, solar cores, echo shards and dawn crystals. Each has a source and sink; tap a currency icon in the HUD for details."],
    ["Zlato je měna běhu a při prestige se resetuje; ostatní měny zůstávají, dokud je neresetuje vyšší vrstva (Zatmění střepy času, Rozbřesk jádra a střepy). Ceny v obchodě a vylepšení škálují s nejvyšší dosaženou zónou.",
     "Gold is the run currency and resets on prestige; other currencies stay until a higher layer resets them (Eclipse time shards, Daybreak cores and shards). Shop and upgrade prices scale with your highest zone."],
    ["Měny získáš z boje, bossů, věže, výzev, expedic, událostí, obchodu a prestige vrstev. Jednotlivé měny mají vlastní záznamy v kategorii Měny.",
     "Currencies come from combat, bosses, the tower, challenges, expeditions, events, the shop and prestige layers. Each currency has its own entry in the Currencies category."],
    ["Zlato roste ×2,95 za zónu, zkušenosti ×2,9, síla lootu ×2,42 a ceny ×2,5 za nejvyšší zónu. Hardcore násobí odměny ×1,5.",
     "Gold grows ×2.95 per zone, experience ×2.9, loot power ×2.42 and prices ×2.5 per highest zone. Hardcore multiplies rewards ×1.5."],
    ["Neutrácej vzácné měny na slabý loot: prach šetři na silné kusy a mazlíčky, krystaly na překování epických a lepších kusů, střepy ozvěn na družinu.",
     "Do not spend rare currencies on weak loot: save dust for strong pieces and pets, crystals for reforging epic-and-better pieces, echo shards for the party."]),
  SYS("sys-loot-forge", "icon:bag",
    "Vylepšování, překování a rozebírání lootu", "Upgrading, reforging and salvaging loot",
    "+0 až +10 za prach, affixy za krystaly, slabý loot na prach.",
    "+0 to +10 for dust, affixes for crystals, weak loot into dust.",
    ["Každý kus výbavy jde vylepšit +0 až +10 za prach, affixy překovat za krystaly (jeden affix jde zamknout) a slabý loot rozebrat na prach. Detail kusu otevřeš podržením v batohu.",
     "Every equipment piece can be upgraded +0 to +10 for dust, its affixes reforged for crystals (one affix can be locked) and weak loot salvaged for dust. Long-press a piece in the bag for details."],
    ["Vylepšení zvyšuje sílu kusu a má šanci na úspěch, která klesá s úrovní +; neúspěch prach spotřebuje, kus se nezničí. Překování nahradí nezamknutý affix novým náhodným. Zamknutý kus se nerozebere ani nesloučí.",
     "Upgrading raises piece power with a success chance that falls with + level; failure consumes dust but never destroys the piece. Reforging replaces an unlocked affix with a new random one. A locked piece is never salvaged or merged."],
    ["Prach získáš rozebíráním lootu, z věže, denní výzvy, expedic a obchodu; krystaly z bossů zón, věže, denní výzvy a obchodu.",
     "Dust comes from salvaging loot, the tower, daily challenge, expeditions and shop; crystals from zone bosses, the tower, daily challenge and shop."],
    ["Každé + přidá +12 % síly kusu. Šance na úspěch začíná na 92 % a klesá o 7,5 procentního bodu za úroveň, nejméně 20 %. Cena překování podle rarity: 1/2/3/5/7 krystalů (+1 za zamknutý affix).",
     "Each + adds +12% piece power. Success chance starts at 92% and falls 7.5 percentage points per level, minimum 20%. Reforge cost by rarity: 1/2/3/5/7 crystals (+1 for a locked affix)."],
    ["Vylepšuj kusy, které opravdu nosíš, a setové a legendární kusy přednostně. Dvojnásobný prach je týdenní událost na rozebírání a vylepšování.",
     "Upgrade pieces you actually wear, set and legendary pieces first. Double Dust week is the time for salvaging and upgrading."]),
  SYS("sys-album", "icon:album",
    "Album legend, setů a titulů", "Album of legends, sets and titles",
    "Sbírka legendárních a ozvěnových kusů, setů, legend a titulů.",
    "A collection of legendary and echo pieces, sets, legends and titles.",
    ["Album zaznamenává nalezené legendární a ozvěnové předměty, kusy setů, legendární zbraně s misemi a získané tituly. Je to přehled sbírky i místo, kde si legendární zbraň po splnění mise vyzvedneš.",
     "The album records found legendary and echo items, set pieces, legendary weapons with missions and earned titles. It is both a collection overview and where you claim a legendary weapon after its mission."],
    ["Záznam vznikne automaticky při nalezení kusu; kus setu se zapíše do setového alba a počítá se do achievementů. Tituly získáš z výzev ozvěn, věže, frakcí, mazlíčků, expedic, setů, legend a Rozbřesku a aktivní titul si vybereš v albu.",
     "Entries are recorded automatically when a piece is found; set pieces enter the set album and count toward achievements. Titles come from echo challenges, the tower, factions, pets, expeditions, sets, legends and Daybreak, and you pick the active title in the album."],
    ["Album se odemkne nalezením 3 záznamů; sety padají od zóny 4 a legendární mise se otevřou od zóny 6.",
     "The album unlocks after finding 3 entries; sets drop from zone 4 and legendary missions open from zone 6."],
    ["Setů je 6 po 4 kusech (24 kusů), legendárních zbraní 6 a titulů 16. Za 12 kusů setů v albu získáš titul Sběratel setů.",
     "There are 6 sets of 4 pieces (24 pieces), 6 legendary weapons and 16 titles. Twelve set pieces in the album earn the Set Collector title."],
    ["Album ukazuje, co ti chybí do setu nebo mise. Legendární zbraň po vyzvednutí nos – její unikátní efekt platí jen nasazená.",
     "The album shows what you miss for a set or mission. Wear a claimed legendary weapon – its unique effect applies only while equipped."]),
  SYS("sys-difficulty", "boss:0",
    "Obtížnosti: Normální a Hardcore", "Difficulties: Normal and Hardcore",
    "Normální je těžká křivka, Hardcore násobí nepřátele i odměny.",
    "Normal is a hard curve, Hardcore multiplies enemies and rewards.",
    ["Obtížnost volíš při startu a při každém prestige. Normální je těžká křivka nastavená na aktivní hraní; Hardcore je pro hráče, kteří chtějí větší výzvu i odměny.",
     "Difficulty is chosen at start and at every prestige. Normal is a hard curve tuned for active play; Hardcore is for players who want a bigger challenge and rewards."],
    ["Na Hardcore mají nepřátelé ×3,0 životů a ×2,1 poškození, bossové navíc ×1,45 životů a ×1,3 poškození a útočí rychleji. Smrt stojí 30 % zlata a návrat o zónu. Postup, výbava i trvalá vylepšení se zachovají při změně obtížnosti.",
     "On Hardcore enemies have ×3.0 health and ×2.1 damage, bosses an extra ×1.45 health and ×1.3 damage, and they attack faster. Death costs 30% of gold and a zone. Progress, gear and permanent upgrades are kept when changing difficulty."],
    ["Obě obtížnosti jsou dostupné od začátku; změna je možná při prestige a v nastavení po odemčení panelu.",
     "Both difficulties are available from the start; change at prestige and in settings once the panel unlocks."],
    ["Hardcore odměny jsou ×1,5 (zlato, zkušenosti, prestige střepy i výzvy) a loot padá častěji. Čísla jdou přepsat v editoru (kategorie Balance).",
     "Hardcore rewards are ×1.5 (gold, experience, prestige shards and challenges) and loot drops more often. Numbers are editable (Balance category)."],
    ["Hardcore se vyplatí, až družina ozvěn a výbava drží tempo; trvalá vylepšení životů a tank ozvěna pomůžou přežít. Combo drží i po hardcore smrti.",
     "Hardcore pays off once your echo party and gear keep pace; permanent health upgrades and a tank echo help survive. Combo holds even after a Hardcore death."]),
  SYS("sys-settings", "icon:settings",
    "Nastavení hry", "Game settings",
    "Jazyk, zvuk, efekty, ovládání schopností, vzhled a save.",
    "Language, sound, effects, ability casting, look and save.",
    ["Nastavení drží jazyk CZ/EN, obtížnost, hudbu a zvuky s hlasitostmi, vibrace, intenzitu efektů, otřes obrazovky, hitstop, omezený pohyb, ambient, čísla poškození, vyšší kontrast, popisky HP a attack cooldownu nad postavami, režim spouštění schopností a ultimátky, vzhled postavy, tutoriál a vydání hry.",
     "Settings hold CS/EN language, difficulty, music and sounds with volumes, haptics, effect intensity, screen shake, hitstop, reduced motion, ambience, damage numbers, higher contrast, HP and attack-cooldown nameplates above fighters, ability and ultimate cast mode, character look, the tutorial and the game release."],
    ["Změny se projeví okamžitě a ukládají se do savu. Režim spouštění určuje, zda schopnosti a ultimátka běží ručně, automaticky po cooldownu, nebo jen na bosse a denní výzvu. Tlumené efekty a omezený pohyb zklidní animace včetně povýšení comba.",
     "Changes apply immediately and save. Cast mode decides whether abilities and the ultimate run manually, automatically after cooldown, or only on bosses and the daily challenge. Reduced effects and reduced motion calm animations, combo level-ups included."],
    ["Nastavení najdeš v panelu Více; klávesy N a V přepínají hudbu a zvuky. Tutoriál jde z nastavení znovu spustit.",
     "Settings live in the More panel; N and V keys toggle music and sounds. The tutorial can be replayed from settings."],
    ["Intenzita efektů jde nastavit 25–150 %. Hlasitosti hudby a efektů 0–100 %. Nastavení neovlivňuje čísla boje, jen prezentaci a spouštění schopností.",
     "Effect intensity adjusts 25–150%. Music and effects volumes 0–100%. Settings do not change combat numbers, only presentation and ability casting."],
    ["Pro idle hraní zapni automatické spouštění, pro bossy režim jen na bosse. Na slabším mobilu sniž intenzitu efektů – cíl hry je 60 fps.",
     "For idle play enable automatic casting, for bosses the bosses-only mode. On a weaker phone lower effect intensity – the game targets 60 fps."]),
  SYS("sys-editor", "icon:editor",
    "Editor každého prvku", "Editor for every element",
    "Přidat, upravit, duplikovat, smazat a přiřadit asset každému prvku.",
    "Add, edit, duplicate, delete and assign an asset to every element.",
    ["Editor obsahuje všechny prvky hry v 54 kategoriích: třídy, schopnosti, strom klikání, talenty, combo levely, trvalá vylepšení, zóny, nepřátele, loot, souhvězdí, achievementy, měny, FX, balanc, věž, události, frakce, mazlíčky, strom úsvitu, expedice, sety, legendy, gemy, generátor, kombinace, zbraně, hudbu, zvuky, web, wiki, rekordy, pravidla assetů, schopností a spawnování i akční tlačítka s popisky a požadavky a ceny.",
     "The editor holds every game element in 54 categories: classes, abilities, the Click Tree, talents, combo levels, permanent upgrades, zones, enemies, loot, constellation, achievements, currencies, FX, balance, tower, events, factions, pets, Dawn Tree, expeditions, sets, legends, gems, generator, combos, weapons, music, sounds, website, wiki, records, the asset, ability and spawn rules, and action buttons with tooltips and requirements and prices."],
    ["Každý prvek jde přidat, upravit (název a popis CZ/EN, hodnota, hodnota 2), duplikovat, smazat a přiřadit mu variantu pixel assetu; u FX nastavíš pohyb, tvar, kotvu, paletu, nápřah, let, měřítko, otřes a hitstop, u zvuků vlnu, stereo, ozvěnu, detune, šum a skluz. Změny se projeví okamžitě ve hře i ve wiki a postup se zachová.",
     "Every element can be added, edited (CS/EN name and description, value, value 2), duplicated, deleted and assigned a pixel asset variant; FX expose motion, shape, anchor, palette, windup, travel, scale, shake and hitstop, sounds wave, stereo, echo, detune, noise and slide. Changes apply immediately in game and wiki, and progress is preserved."],
    ["Editor se odemkne po 25 zabitích. Katalogy jdou exportovat a importovat jako JSON, takže si vlastní balanc zálohuješ nebo sdílíš.",
     "The editor unlocks after 25 kills. Catalogs export and import as JSON, so you can back up or share your own balance."],
    ["Počet prvků ukazuje přehled webu hry a počty u kategorií wiki. Smazaná známá položka combo levelu nebo trvalého vylepšení má bezpečný fallback, aby combo ani utracené body nezůstaly mrtvé.",
     "The website overview and wiki category counts show element totals. A deleted known combo level or permanent upgrade item has a safe fallback, so combo and spent points never go dead."],
    ["Upravuj po malých krocích a sleduj wiki detail prvku – vysvětluje význam hodnoty i hodnoty 2. Export JSON si ulož před většími změnami.",
     "Edit in small steps and watch the element's wiki detail – it explains value and value 2. Save a JSON export before bigger changes."]),
  SYS("sys-save-active", "icon:album",
    "Ukládání a aktivní čas (žádný offline progres)", "Saving and active time (no offline progress)",
    "Postup se ukládá automaticky; progres jen při aktivní hře.",
    "Progress saves automatically; progress only while actively playing.",
    ["Postup se ukládá automaticky do savu včetně combo levelu, trvalých vylepšení, editorových katalogů a nastavení. Progres vzniká jen při zapnuté a aktivní hře v popředí.",
     "Progress saves automatically, including combo level, permanent upgrades, editor catalogs and settings. Progress comes only from an open, active foreground game."],
    ["Když hru zavřeš, skryješ nebo zařízení uspíš, herní čas se zastaví: boj, cooldowny schopností i ultimátky, expedice, denní výzva i combo stojí a po návratu se nic nedopočítává. Uložený postup zůstává přesně jak byl a přerušený běh pokračuje tam, kde skončil.",
     "Close or hide the game or sleep the device and game time stops: combat, ability and ultimate cooldowns, expeditions, the daily challenge and combo all pause, with nothing caught up on return. Saved progress stays exactly as it was and an interrupted run continues where it stopped."],
    ["Save se načte automaticky při spuštění. V nastavení je export a import savu i editoru jako JSON a reset hry s potvrzením.",
     "The save loads automatically at start. Settings offer save and editor export/import as JSON and a confirmed game reset."],
    ["Herní smyčka přijímá jen aktivní kroky do 0,5 s; velký časový skok se celý zahodí. Expedice proto trvají 5 minut až 12 hodin aktivního hraní, ne reálného času.",
     "The game loop accepts only active steps up to 0.5s; a large time jump is discarded whole. Expeditions therefore last 5 minutes to 12 hours of active play, not real time."],
    ["Nech hru otevřenou v popředí, když chceš farmit nebo dokončit expedici. Před resetem nebo importem si save exportuj.",
     "Keep the game open in the foreground to farm or finish an expedition. Export your save before a reset or import."]),
  SYS("sys-records-online", "icon:records",
    "Rekordy, žebříčky a online hráči", "Records, leaderboards and online players",
    "Nejlepší výkony, žebříčky a živý ukazatel online hráčů na webu hry.",
    "Best performances, leaderboards and a live online indicator on the website.",
    ["Web hry ukazuje tvoje rekordy (patro věže, zóna, úroveň, prestige, Zatmění, Rozbřesky, zabití, bossové, čas hraní, denní výzva, nejlepší combo level, výzvy, expedice a ozvěny), žebříčky a živý ukazatel hráčů online.",
     "The game website shows your records (tower floor, zone, level, prestiges, Eclipses, Daybreaks, kills, bosses, play time, daily challenge, best combo level, challenges, expeditions and echoes), leaderboards and a live online-players indicator."],
    ["Hra posílá heartbeat přítomnosti a nejlepší výkony; ukládají se vždy jen maxima, takže odeslání rekord nikdy nesníží. Jméno hrdiny si nastavíš na záložce Rekordy. V samostatném balíčku bez serveru se online a žebříčky poctivě označí jako nedostupné a ukážou se jen vlastní rekordy.",
     "The game sends a presence heartbeat and best performances; only maxima are stored, so submitting never lowers a record. Set your hero name on the Records tab. In the standalone package without a server, online and leaderboards are honestly marked unavailable and only your own records show."],
    ["Rekordy vznikají hraním; web a wiki najdeš ve Více nebo klávesou W. Definice rekordů jdou přepsat v editoru (kategorie Rekordy a online).",
     "Records come from playing; find the website and wiki in More or with the W key. Record definitions are editable (Records and online category)."],
    ["Online znamená heartbeat v posledních 90 sekundách. Nejlepší combo level je 1–10; na Lv 10 dává klepnutí ×10 poškození.",
     "Online means a heartbeat within the last 90 seconds. Best combo level is 1–10; at Lv 10 tapping deals ×10 damage."],
    ["Žebříčky porovnávají patro věže, zónu, úroveň, prestige, zabití a čas hraní. Komunitní součty na přehledu webu ukazují celkové zabití, prestige a nejvyšší patro.",
     "Leaderboards compare tower floor, zone, level, prestiges, kills and play time. Community totals on the website overview show total kills, prestiges and the highest floor."]),
  SYS("sys-controls", "icon:settings",
    "Ovládání na mobilu i PC", "Controls on mobile and PC",
    "Dotyk, myš, drag & drop a plná klávesnice; CZ/EN kdykoli.",
    "Touch, mouse, drag & drop and full keyboard; CS/EN anytime.",
    ["Hlavní obrazovka je téměř bez textu: malá ikonová akční tlačítka podle funkce, ceny jako čipy ikona + číslo a detaily po klepnutí nebo podržení. Najetí myší na PC, dlouhý stisk tlačítka na mobilu a fokus klávesnice ukáže status popisek akce, ceny a požadavků včetně chybějícího množství; popisek se vždy vejde na obrazovku, nezakrývá tlačítko a dlouhý stisk akci neprovede. Panely se otevírají jako herní okna nad arénou a hra běží dál, dokud je v popředí.",
     "The main screen is almost text-free: small icon action buttons matching their function, prices as icon + number chips and details on tap or long-press. Mouse hover on PC, long-pressing a button on mobile and keyboard focus show a status tooltip with the action, price and requirements including the missing amount; it always fits the screen, never covers the button and a long press never performs the action. Panels open as game windows over the arena and the game keeps running while in the foreground."],
    ["Mobil: klepnutí na nepřítele, přetažení předmětů mezi batohem a sloty, dlouhý stisk tlačítka = status popisek, podržení prvku = detail, vibrace. PC: klik, přetažení, najetí = status popisek, pravé tlačítko = detail a klávesnice – mezerník klepnutí, 1–4 schopnosti, Q ultimátka, B batoh, H hrdina, E ozvěny, C souhvězdí, S obchod, K kalendář, G frakce, P mazlíčci, X expedice, R Rozbřesk, W web a wiki, M více, F zavřít panel, N hudba, V zvuky, Esc zavřít.",
     "Mobile: tap the enemy, drag items between bag and slots, long-press a button = status tooltip, long-press an element = details, haptics. PC: click, drag, hover = status tooltip, right-click = details and keyboard – Space tap, 1–4 abilities, Q ultimate, B bag, H hero, E echoes, C constellation, S shop, K calendar, G factions, P pets, X expeditions, R Daybreak, W website and wiki, M more, F close panel, N music, V sounds, Esc close."],
    ["Ovládání je dostupné od začátku; tutoriál ho provede skutečnou hrou a jde znovu spustit z nastavení.",
     "Controls are available from the start; the tutorial walks through them in the real game and can be replayed from settings."],
    ["Hra je celá v češtině i angličtině, má vyšší kontrast a viditelný fokus klávesnice. Zoom, pan a pull-to-refresh prohlížeče jsou vypnuté ve prospěch herního ovládání.",
     "The whole game is in Czech and English, with higher contrast and visible keyboard focus. Browser zoom, pan and pull-to-refresh are disabled in favour of game controls."],
    ["Na PC drž mezerník pro combo a 1–4/Q pro schopnosti a ultimátku; na mobilu klepej palcem a druhou rukou spouštěj schopnosti.",
     "On PC hold Space for combo and 1–4/Q for abilities and ultimate; on mobile tap with one thumb and cast with the other hand."]),
  SYS("sys-tutorial-unlocks", "icon:album",
    "Tutoriál a postupné odemykání", "Tutorial and gradual unlocks",
    "9 kroků skutečnou hrou a zámky s podmínkou odemčení.",
    "9 steps through the real game and locks with unlock conditions.",
    ["Interaktivní tutoriál tě provede skutečnou hrou: zvýrazní prvek, dá úkol a po splnění pokračuje dál. Prvky hry se odemykají postupně podle úrovně, zóny, prestige a dalších milníků.",
     "The interactive tutorial walks you through the real game: it highlights an element, gives a task and advances once completed. Game elements unlock gradually by level, zone, prestige and other milestones."],
    ["Zamčené prvky zůstávají viditelné jako ikona se zámkem; klepnutí ukáže podmínku a aktuální postup a odemčení oznámí popup právě jednou. Tutoriál jde přeskočit i znovu spustit z nastavení.",
     "Locked elements stay visible as a lock icon; tapping shows the condition and current progress, and an unlock popup announces each unlock once. The tutorial can be skipped and replayed from settings."],
    ["Tutoriál začíná při prvním spuštění. Prahy odemykání jdou přepsat v editoru (kategorie Odemykání, hodnota = práh) a kroky tutoriálu v kategorii Tutoriál.",
     "The tutorial starts on first launch. Unlock thresholds are editable (Unlocks category, value = threshold) and tutorial steps in the Tutorial category."],
    ["Tutoriál má 9 kroků a odemykání 25 prvků: schopnosti na úrovních 1/3/5/8, ultimátka a combo na úrovni 4, obchod a denní výzva od zóny 2, věž a mazlíčci od zóny 3, prestige od zóny 5, Zatmění po 10 prestige.",
     "The tutorial has 9 steps and unlocks cover 25 elements: abilities at levels 1/3/5/8, ultimate and combo at level 4, shop and daily challenge from zone 2, tower and pets from zone 3, prestige from zone 5, Eclipse after 10 prestiges."],
    ["Když nevíš, co dál, klepni na zámek – podmínka ti řekne cíl. Průvodce Jak hrát ve wiki popisuje cestu od prvního spuštění po endgame.",
     "If you do not know what is next, tap a lock – its condition names the goal. The How to play guide in the wiki describes the path from first start to endgame."]),
  SYS("sys-mutations", "icon:zone",
    "Mutace zón a věže", "Zone and tower mutations",
    "Štít, rychlost, zlatá horečka a combo pole mění pravidla boje.",
    "Shield, swift, gold fever and combo field change combat rules.",
    ["Mutace mění pravidla boje: štítovaní nepřátelé mají víc životů, rychlé útoky zrychlí nepřátele, zlatá horečka zdvojnásobí zlato za silnější nepřátele a combo pole zdvojnásobí nabíjení combo baru při aktivním klepání.",
     "Mutations change combat rules: shielded enemies have more health, swift attacks speed enemies up, gold fever doubles gold for stronger enemies and the combo field doubles combo bar charging while actively tapping."],
    ["V zónách se mutace objeví každou 5. zónu: zóna 5 má štít a zóna 10 rychlost. Ve Věži ozvěn rotují všechny čtyři mutace po patrech a týdenní affixy věže přidávají další pravidla.",
     "In zones a mutation appears every 5th zone: zone 5 has shield and zone 10 swift. In the Echo Tower all four mutations rotate by floor and weekly tower affixes add more rules."],
    ["Mutaci uvidíš v detailu zóny a v panelu Síní ozvěn; odemčení není potřeba, platí automaticky.",
     "See the mutation in zone details and the Halls panel; no unlock needed, it applies automatically."],
    ["Štít: +40 % životů nepřátel. Rychlost: nepřátelé útočí o 30 % rychleji. Zlatá horečka: ×2 zlato, +30 % životů i poškození. Combo pole: nabíjení comba ×2 (strop za klepnutí drží editor).",
     "Shield: +40% enemy health. Swift: enemies attack 30% faster. Gold fever: ×2 gold, +30% health and damage. Combo field: combo charging ×2 (the per-tap cap still applies)."],
    ["Na combo poli buduj vysoké combo před bossem patra; na zlaté horečce farmi zlato na vylepšení. Štít a rychlost zvládne tank a léčitel v družině.",
     "On a combo field build high combo before the floor boss; on gold fever farm gold for upgrades. A tank and healer in the party handle shield and swift."]),

  SYS("sys-hero-stats", "icon:strength",
    "Statistiky hrdiny a inventář", "Hero statistics and inventory",
    "20 statistik ve 4 skupinách, přesný detail předmětu a porovnání před/po nasazení.",
    "20 statistics in 4 groups, exact item details and a before/after equip comparison.",
    ["Hrdina má 20 statistik: Atributy (Síla, Obratnost, Inteligence, Vitalita, Štěstí), Útok (Poškození, Šance na krit, Kritické poškození, Rychlost útoku, Síla klepnutí), Obrana a přežití (Životy, Obrana, Odolnost, Vysátí života, Regenerace, Štít) a Ekonomika a užitek (Redukce cooldownů, Bonus zlata, Bonus zkušeností, Šance na loot). Všechny jsou viditelné v charakteru i inventáři s ikonou, hodnotou a popiskem co dělají, co ovlivňují a jak se počítají.",
     "The hero has 20 statistics: Attributes (Strength, Dexterity, Intellect, Vitality, Luck), Attack (Damage, Crit chance, Crit damage, Attack speed, Tap power), Defense & survival (Health, Defense, Resistance, Lifesteal, Regeneration, Shield) and Economy & utility (Cooldown reduction, Gold bonus, XP bonus, Loot chance). All are visible in character and inventory with an icon, value and a description of what they do, affect and how they are calculated."],
    ["Po kliknutí na předmět detail přesně ukáže ovlivněné statistiky a o kolik – základ slotu, affixy, rodinu gemu, unikátní efekt a ozvěnovou vzácnost – a porovnání celkových statistik před/po nasazení proti nasazenému kusu včetně set bonusů, rozdíly barevně +/−. Čísla počítá stejný engine jako hra, takže detail nikdy nelže.",
     "Tapping an item shows exactly the affected statistics and by how much – slot base, affixes, gem family, unique effect and echo rarity – plus a before/after comparison of total statistics against the equipped piece including set bonuses, differences coloured +/−. The same engine as the game computes the numbers, so the detail never lies."],
    ["Atributy rostou z třídy, úrovně, talentů a výbavy: zbraň nese atribut druhu (meč Sílu, hůl Inteligenci, luk Obratnost), zbroj Obranu, Odolnost a Vitalitu. Affixy padají podle slotu a vzácnosti; v editoru v kategorii Statistiky hrdiny upravíš název, popis, ikonu, koeficient i strop každé statistiky.",
     "Attributes grow from class, level, talents and gear: a weapon carries its kind's attribute (sword Strength, staff Intellect, bow Dexterity), armor Defense, Resistance and Vitality. Affixes drop by slot and rarity; in the editor's Hero statistics category you can edit each statistic's name, description, icon, coefficient and cap."],
    ["Síla +0,12 % poškození/bod, Obratnost +0,06 p. b. kritu a +0,04 % rychlosti/bod, Inteligence +0,15 % poškození schopností/bod, Vitalita +0,12 % životů/bod, Štěstí 25 bodů = +1 p. b. šance na loot. Obrana redukce Obrana/(Obrana+220) strop 45 %, Odolnost /(Odolnost+260) strop 40 % jen proti elitám a bossům, krit strop 85 %, Vysátí života 12 %, Štít +60 %, Redukce cooldownů 40 %.",
     "Strength +0.12% damage/point, Dexterity +0.06 pp crit and +0.04% speed/point, Intellect +0.15% ability damage/point, Vitality +0.12% health/point, Luck 25 points = +1 pp loot chance. Defense reduction Defense/(Defense+220) cap 45%, Resistance /(Resistance+260) cap 40% against elites and bosses only, crit cap 85%, Lifesteal 12%, Shield +60%, Cooldown reduction 40%."],
    ["Štěstí nemění krit ani zlato – jen loot a raritu. Vysátí života léčí jen z poškození hrdiny, ne ozvěn a mazlíčka. Nejlepší kus poznáš z porovnání před/po, ne ze síly kusu.",
     "Luck does not change crit or gold – only loot and rarity. Lifesteal heals only from hero damage, not echoes or the pet. Judge the best piece by the before/after comparison, not piece power."]),
  SYS("sys-buttons", "action:upgrade-weapon",
    "Akční tlačítka, vizuální ceny a status popisky", "Action buttons, visual prices and status tooltips",
    "61 akcí s vlastní ikonou a tónem, 22 požadavků jako čipy a popisek na hover i dlouhý stisk.",
    "61 actions with their own icon and tone, 22 requirements as chips and a tooltip on hover and long press.",
    ["Každá herní akce má malé ikonové tlačítko, jehož vzhled odpovídá funkci: boj (útok, schopnost, ultimátka), vylepšení (zbraň, předmět, schopnost), předměty (nasadit/sundat, rozebrat, překovat, zámek, sloučit gemy, nasadit nejlepší, seřadit), ekonomika (koupit, vyzvednout), progrese (prestige, Zatmění, Rozbřesk, respec), družina (expedice, vylíhnout, aktivovat/odložit, obětovat), navigace (cestovat, vstoupit, spustit, trénink, potvrdit/zrušit/zavřít/zpět/další) a systém (přidat, duplikovat, smazat, import/export, stáhnout, kopírovat, přehrát/zastavit, otevřít, filtr, přepnout, náhodně, informace). Text zůstává jen u hlavních akcí a potvrzení.",
     "Every game action has a small icon button whose look matches its function: combat (attack, ability, ultimate), upgrade (weapon, item, ability), items (equip/unequip, salvage, reforge, lock, merge gems, equip best, sort), economy (buy, claim), progression (prestige, Eclipse, Daybreak, respec), party (expeditions, hatch, set active/bench, sacrifice), navigation (travel, enter, start, practice, confirm/cancel/close/back/next) and system (add, duplicate, delete, import/export, download, copy, play/stop, open, filter, toggle, randomize, info). Text remains only on major actions and confirmations."],
    ["Barevný tón říká důsledek akce: hlavní tyrkysová, nákup a odměna zlatá, nebezpečná a nevratná červená, posílení zelená, tajemná fialová, neutrální šedofialová. Stav je odznak v rohu tlačítka – zámek, MAX, aktivní tečka, cooldown, vykřičník nedostupnosti nebo fajfka hotového – nikdy jen barva. Cena a požadavky jsou čip se skutečnou ikonou materiálu/měny a číslem: splněné tyrkysově s ✓, nesplněné červeně s ✕ a chybějícím množstvím, odměna zeleně s +. Platí pro vylepšování, úpravy předmětů, obchod, strom klikání, schopnosti, expedice, prestige vrstvy, souhvězdí, strom rozbřesku, frakce, mazlíčky i ozvěny.",
     "The colour tone states the action's consequence: main teal, buy and reward gold, dangerous and irreversible red, strengthening green, arcane purple, neutral grey-purple. State is a corner badge – lock, MAX, active dot, cooldown, unaffordable exclamation or done check – never colour alone. Price and requirements are a chip with the actual material/currency icon and a number: fulfilled in teal with ✓, unfulfilled in red with ✕ and the missing amount, rewards in green with +. This covers upgrading, item modification, the shop, the Click Tree, abilities, expeditions, prestige layers, the constellation, the Dawn Tree, factions, pets and echoes."],
    ["Status popisek ukáže najetí myší na PC, dlouhý stisk tlačítka na mobilu a fokus klávesnice: název akce, co dělá, cenu a požadavky a přesně co a kolik chybí, česky i anglicky. Popisek se vždy vejde na obrazovku, nezakrývá tlačítko a dlouhý stisk akci neprovede; podstatné informace jdou vždy získat i klepnutím na detail. Schopnosti, předměty, nepřítel a karty tříd mají dál vlastní dlouhý stisk s bohatším detailem.",
     "The status tooltip shows on mouse hover on PC, long-pressing a button on mobile and keyboard focus: the action name, what it does, price and requirements and exactly what is missing and by how much, in Czech and English. It always fits the screen, never covers the button and a long press never performs the action; essential information is always available by tapping the detail too. Abilities, items, the enemy and class cards keep their own long press with a richer detail."],
    ["61 akcí, 22 druhů požadavků (zlato, prach, krystaly, střepy času, jádra, střepy ozvěn, jiskry, krystaly rozbřesku, talentové a trvalé body, reputace, zóna, úroveň, prestige vrstvy, předmět, ozvěna, šance, čas), dotykový cíl aspoň 44 px, ikona čitelná na 24 px, žádné SVG a žádný text v ikoně. Výchozí popisek: hover 320 ms, dlouhý stisk 450 ms, max. šířka 280 px.",
     "55 actions, 20 requirement kinds (gold, dust, crystals, time shards, cores, echo shards, sparks, dawn crystals, talent and permanent points, reputation, zone, level, prestige layers, item, echo, chance, time), touch target at least 44 px, icon readable at 24 px, no SVG and no text in icons. Default tooltip: hover 320 ms, long press 450 ms, max width 280 px."],
    ["Když nevíš, co tlačítko dělá nebo proč nejde použít, podrž ho (mobil) nebo na něj najeď (PC) – popisek řekne akci, cenu i chybějící množství. V editoru v kategoriích Akční tlačítka a popisky a Požadavky a ceny upravíš název, popisek, ikonu, tón i parametry popisků a změny platí hned v celé hře.",
     "When you do not know what a button does or why it cannot be used, long-press it (mobile) or hover it (PC) – the tooltip states the action, price and missing amount. In the editor's Action buttons and tooltips and Requirements and prices categories you can edit the name, tooltip, icon, tone and tooltip parameters, applying immediately across the whole game."]),
  SYS("sys-asset-rules", "icon:editor",
    "Grafický manuál a pravidla assetů", "Graphics manual and asset rules",
    "Každý typ ikony a grafiky má přesnou definici, aby budoucí asset vypadal podobně.",
    "Every icon and graphic type has an exact definition so future assets look similar.",
    ["Od 1.3.0 má každý typ předmětu, ikony a grafiky závaznou definici (od 1.6.0 celkem 71 typů včetně akčních tlačítek a ikony statistiky podle kategorie, čipu požadavku a karty status popisku): rozměr, mřížku, paletu a barevné kódování, obrys, pozadí a rámeček, úhel, kompozici a siluetu, míru detailu, osvětlení a zakázané prvky. UI, předměty a HUD jsou jasně rozdělené tvarem rámečku i barvou: předměty hranatý neutrální rámeček (vzácnost = drahokam + tečky), UI zaoblený tyrkysový, HUD kruhový jantarový, schopnosti kruhový fialový s dvojitým prstencem, strom klikání osmiúhelník a postavy bez rámečku přímo v aréně.",
     "From 1.3.0 every item, icon and graphic type has a binding definition (71 types from 1.6.0, including action buttons by category, the requirement chip and the status tooltip card): size, grid, palette and colour coding, outline, background and frame, angle, composition and silhouette, detail level, lighting and forbidden elements. UI, items and HUD are clearly separated by frame shape and colour: items a sharp neutral square (rarity = corner gem + dots), UI a rounded teal square, HUD an amber circle, abilities a purple circle with a double ring, the Click Tree an octagon, and characters frameless in the arena."],
    ["Definice najdeš v editoru v kategorii Pravidla assetů – u každého typu je náhled vzorového assetu a šablona generování. V detailu libovolného prvku editoru vidíš jeho typ, skupinu a definici, takže každá existující ikona má přiřazený kód. Nový typ se do hry přidává jen s novou definicí v manuálu.",
     "Find the definitions in the editor's Asset rules category – each type shows a sample asset preview and a generation template. Any element's editor detail shows its type, group and definition, so every existing icon carries its code. A new type joins the game only with a new manual definition."],
    ["Manuál je součástí hry od 1.3.0 a platí pro všechen budoucí obsah; odemčení není potřeba.",
     "The manual ships with the game from 1.3.0 and governs all future content; no unlock needed."],
    ["Předměty a ikony 96×96 px na mřížce 26×26 (min. 64×64), postavy a nepřátelé 128×128 na mřížce 32×32, pozadí zóny 390 px. Obrys #080D14, světlo zprava nahoře, max 12 barev, silueta čitelná v 24 px. Vzácnost kóduje lem: běžné šedá, vzácné modrá, epické fialová, legendární zlatá, ozvěnové tyrkysová. Zakázáno: SVG, vektor převedený na PNG, text v ikoně, fotografie.",
     "Items and icons 96×96px on a 26×26 grid (min 64×64), characters and enemies 128×128 on a 32×32 grid, zone background 390px. Outline #080D14, light from the top-right, max 12 colours, silhouette readable at 24px. Rarity is coded by trim: common grey, rare blue, epic purple, legendary gold, echo teal. Forbidden: SVG, vector converted to PNG, text inside icons, photographs."],
    ["Když nevíš, co ikona znamená, tvar rámečku ti řekne kategorii dřív než obrázek: hranatá zlatá = předmět v batohu, zaoblená tyrkysová = UI akce nebo navigace, kruhová jantarová = HUD stav nebo měna, fialový dvojprstenec = schopnost.",
     "When you don't know what an icon means, the frame shape tells you the category before the picture does: sharp gold = an item in your bag, rounded teal = a UI action or navigation, amber circle = HUD state or currency, purple double ring = an ability."]),
  SYS("sys-ability-rules", "fx:fx-crit",
    "Pravidla schopností", "Ability rules",
    "Rozpočty slotů, stropy efektů a validátor pro všechny současné i budoucí schopnosti.",
    "Slot budgets, effect caps and a validator for all current and future abilities.",
    ["Každá schopnost patří do slotu 1–4 nebo je ultimátka a slot určuje rozpočet: násobek zásahu hrdiny, cooldown a strop DPS (násobek/cooldown). Slot 1 je častá rotace, slot 4 vrchol sady a ultimátka největší zásah třídy na vlastním cooldownu. Jeden vedlejší efekt má stropy velikosti a trvání – stun na bossovi trvá polovinu, zranitelnost max +30 %, DoT celkem max 3,9× zásahu.",
     "Every ability sits in slot 1–4 or is an ultimate, and the slot sets the budget: hero-hit multiplier, cooldown and a DPS cap (multiplier/cooldown). Slot 1 is the frequent rotation, slot 4 the set capstone and the ultimate the class's biggest hit on its own cooldown. One secondary effect has amount and duration caps – stun lasts half on a boss, vulnerability max +30%, total DoT max 3.9× the hit."],
    ["Popisek se statistikami generuje engine z dat, takže čísla vždy sedí. V editoru u schopnosti vidíš, jestli je v rámci pravidel; úprava mimo rozpočet se označí varováním s konkrétním důvodem. Rozpočty jdou upravit v kategorii Pravidla schopností a validátor je čte okamžitě.",
     "The statistics tooltip is generated by the engine from data, so numbers always match. In the editor an ability shows whether it is within the rules; an edit outside the budget gets a warning with the concrete reason. Budgets are editable in the Ability rules category and the validator reads them immediately."],
    ["Pravidla platí pro všech 55 současných schopností a ultimátek i pro každou budoucí třídu; nová třída dostane 4 schopnosti a ultimátku podle stejných rozpočtů.",
     "The rules cover all 55 current abilities and ultimates and every future class; a new class gets 4 abilities and an ultimate under the same budgets."],
    ["Rozpočty: slot 1 ×0,5–1,6 / CD 12–26 s / DPS strop 0,09; slot 2 ×0,4–1,4 / 22–40 s / 0,05; slot 3 ×0,5–2,1 / 30–52 s / 0,055; slot 4 ×1,8–4,8 / 70–110 s / 0,055; ultimátka ×5,0–9,0 / CD 50 s / 0,18. Počet zásahů dělí násobek, bonus kritu max +35 p. b., vylepšení +15 % násobiče i efektu za úroveň.",
     "Budgets: slot 1 ×0.5–1.6 / CD 12–26s / DPS cap 0.09; slot 2 ×0.4–1.4 / 22–40s / 0.05; slot 3 ×0.5–2.1 / 30–52s / 0.055; slot 4 ×1.8–4.8 / 70–110s / 0.055; ultimate ×5.0–9.0 / CD 50s / 0.18. Hit count splits the multiplier, crit bonus max +35 pp, upgrades +15% multiplier and effect per level."],
    ["Silnější efekt musí platit delším cooldownem nebo nižším násobkem. Schopnosti neplní combo bar (kromě efektu nabití comba) a klepání nezkracuje cooldowny mimo synergii stromu klikání; cooldowny běží jen aktivním hraním.",
     "A stronger effect must pay with a longer cooldown or a lower multiplier. Abilities never fill the combo bar (except the combo-charge effect) and tapping never shortens cooldowns outside Click Tree synergy; cooldowns run only during active play."]),
  SYS("sys-spawn-rules", "icon:zone",
    "Pravidla spawnování nepřátel podle zón", "Enemy spawn rules by zone",
    "Složení každé zóny, elity, speciální nepřátelé a bossové podle dat pravidel.",
    "Each zone's composition, elites, special enemies and bosses from the rules data.",
    ["Každá zóna má vlastní složení osmi archetypů nepřátel (slizoun odolný, šelma rychlá, kostlivec vyvážený, skřet útočník, golem tank, pavouk rychlý, duch nepolapitelný, houbák podpora) s vahami četnosti, takže Louky úsvitu jsou klidné, Nebeské ostrovy rychlé a Krystalové hlubiny tankovité. Spawnování řídí data pravidel v editoru, ne pevný kód.",
     "Each zone has its own composition of eight enemy archetypes (slime resilient, beast fast, skeleton balanced, imp striker, golem tank, spider fast, ghost evasive, shroom support) with frequency weights, so Dawn Meadows are calm, Sky Isles fast and Crystal Depths tanky. Spawning is driven by rules data in the editor, not fixed code."],
    ["Cyklus zóny: 10 běžných nepřátel, elita po 5 zabitích (lov elit přidá po 3 a 8) a boss po 10 zabitích bez enrage a časového limitu. Speciální nepřítel (zlatý, pancéřovaný, rychlý, ozvěnový) nahrazuje běžný spawn s šancí zóny 0–8 %, nikdy na místě elity/bosse ani jako první nepřítel; výsledek je pevný pro slot cyklu a prestige vrstvu. Váhy, šance a škálování upravíš v editoru v kategorii Pravidla spawnování.",
     "Zone cycle: 10 normal enemies, an elite after 5 kills (elite hunt adds after 3 and 8) and a boss after 10 kills with no enrage or time limit. A special enemy (golden, armored, swift, echo-touched) replaces a normal spawn at the zone chance of 0–8%, never in the elite/boss slot or as the first enemy; the result is fixed for the cycle slot and prestige layer. Weights, chances and scaling are editable in the editor's Spawn rules category."],
    ["Pravidla platí od 1.3.0 pro všechny zóny i budoucí; složení konkrétní zóny najdeš v jejím detailu a v kategorii Pravidla spawnování.",
     "The rules apply from 1.3.0 to all zones and future ones; a zone's composition is in its detail and in the Spawn rules category."],
    ["Životy ×3,85 za zónu a ×1,12 za zabití uvnitř zóny, poškození ×3,0 za zónu a ×1,10 uvnitř, interval archetypu 2,8–4,0 s. Elita ×3 životů a ×1,6 poškození, boss ×6,2 a ×1,9. Speciální odměny: zlatý ×6 zlato, pancéřovaný ×2,5 XP, rychlý ×2,5 zlato, ozvěnový +2 střepy ozvěn. Mutace každou 5. zónu (5 Štít, 10 Rychlost).",
     "HP ×3.85 per zone and ×1.12 per kill inside a zone, damage ×3.0 per zone and ×1.10 inside, archetype interval 2.8–4.0s. Elite ×3 HP and ×1.6 damage, boss ×6.2 and ×1.9. Special rewards: golden ×6 gold, armored ×2.5 XP, swift ×2.5 gold, echo-touched +2 echo shards. A mutation every 5th zone (5 Shield, 10 Swift)."],
    ["Když zóna bolí, podívej se na její složení: proti tankům pomůže DPS a zranitelnost, proti rychlým archetypům štít a léčení, proti speciálním nepřátelům si šetři ultimátku – odměna za to stojí.",
     "When a zone hurts, check its composition: DPS and vulnerability beat tanks, shield and healing beat fast archetypes, and save your ultimate for special enemies – the reward is worth it."]),
  SYS("sys-workshop", "action:workshop-create",
    "Dílna schopností: procedurální tvorba", "Ability Workshop: procedural creation",
    "25 jader, komponenty a 1 267 200 kombinací vlastní schopnosti.",
    "25 cores, components and 1,267,200 custom ability combinations.",
    ["Dílna skládá vlastní schopnost z jádra (1 z 25 typů: úder, projektil, AoE výbuch, paprsek, jed, krvácení, popálení, mráz, omráčení, kletba, oslabení, zranitelnost, poprava, vysátí života, léčení, štít, buff útoku, buff klikání, spěch, vyvolání ozvěny, řetěz, odraz, odhození, oběť, nova ozvěn), elementu, tvaru/cíle, spouštěče, vedlejšího efektu, ceny/rizika a posílení. Každé jádro má popis, efekt, logiku, cíl, účel, ikonu a unikátní VFX (tvar a pohyb jádra, paleta elementu).",
     "The workshop builds a custom ability from a core (1 of 25 types: strike, projectile, AoE blast, beam, poison, bleed, burn, frost, stun, curse, weaken, vulnerability, execute, life drain, heal, shield, attack buff, click buff, haste, summon echo, chain, splash, knockback, sacrifice, echo nova), an element, a shape/target, a trigger, a rider effect, a price/risk and empower. Every core has a description, effect, logic, target, purpose, icon and unique VFX (core shape and motion, element palette)."],
    ["Kombinace deterministicky generuje jméno, ikonu, VFX, statistiky i popisek – stejná kombinace je vždy stejná schopnost. Náhled před vytvořením ukáže poškození, krit, cooldown, škálování, efekt, DPS i cenu s ikonami statistik. Vlastní schopnost nasadíš do libovolného slotu 1–4 místo třídní (odemčení slotu platí), vylepšuješ za zlato jako ostatní, přepracuješ načtením receptu a rozebereš za 60 % esence zpět.",
     "The combination deterministically generates the name, icon, VFX, statistics and tooltip – the same combination is always the same ability. The preview shows damage, crit, cooldown, scaling, effect, DPS and price with statistic icons before creation. Equip a custom ability into any slot 1–4 instead of the class one (slot unlocking still applies), upgrade it with gold like the others, rework it by loading its recipe, or dismantle it for 60% essence back."],
    ["Platí se esencí schopností (elita +2, boss +6, jen aktivní hraní) a zlatem. Komponenty se odemykají nejvyšší dosaženou zónou a prestige; zamčené vidíš s podmínkou. Existující hráč dostal při migraci startovní esenci podle poražených bossů.",
     "Paid with ability essence (elite +2, boss +6, active play only) and gold. Components unlock by highest zone reached and prestiges; locked ones show their condition. Existing players received starting essence by bosses defeated at migration."],
    ["25 × 8 elementů × 6 tvarů × 6 spouštěčů × 11 vedlejších efektů × 4 rizika × 4 posílení = 1 267 200 kombinací. DPS rozpočet vlastní schopnosti je strop 0,075 zásahu/s včetně řetězu, opakování a vyvolané ozvěny; silnější kombinace platí delším cooldownem. Stropy efektů hlídá validátor pravidel schopností, takže hardcore balanc drží.",
     "25 × 8 elements × 6 shapes × 6 triggers × 11 riders × 4 risks × 4 empower levels = 1,267,200 combinations. A custom ability's DPS budget caps at 0.075 hits/s including chain, repeat and the summoned echo; stronger combinations pay with a longer cooldown. The ability-rules validator guards effect caps, so hardcore balance holds."],
    ["Stavěj podle účelu: jed a krvácení na dlouhé bosse, kletba a zranitelnost pro družinu, štít a léčení pro hardcore přežití, AoE a odraz na farmení, spouštěč lovec bossů na brány zón. V editoru upravíš jádra i komponenty (kategorie Jádra a Komponenty schopností) a změny platí hned.",
     "Build by purpose: poison and bleed for long bosses, curse and vulnerability for the party, shield and heal for hardcore survival, AoE and splash for farming, boss-hunter trigger for zone gates. Edit cores and components in the editor (Ability cores and components categories); changes apply immediately."]),
  SYS("sys-forge", "action:forge",
    "Kovárna: vylepšování předmětů s rizikem", "Forge: risky item upgrading",
    "+0 až +10, šance, pokles od +5 a ochrana krystaly.",
    "+0 to +10, success chance, drop from +5 and crystal protection.",
    ["Kovárna vylepšuje existující předmět o +1 až na +10; každá úroveň přidá +12 % síly. Je to jiný systém než crafting (nové předměty), překování statů (nové affixy za krystaly) a slučování gemů.",
     "The forge upgrades an existing item by +1 up to +10; each level adds +12% power. It is a different system from crafting (new items), stat reforging (new affixes for crystals) and gem merging."],
    ["Pokus stojí magický prach a od +3 i úlomky pásma zóny původu předmětu (měděné zóny 1–3, stříbrné 4–6, zlaté 7–9, ozvěnové 10–12). Šance na úspěch je vidět předem. Od +5 neúspěch bez ochrany sníží úroveň o 1; ochrana krystaly poklesu zabrání. Předmět nikdy nezmizí. Kovat jde v kovárně i v detailu předmětu.",
     "An attempt costs magic dust and, from +3, shards of the item's origin zone band (copper zones 1–3, silver 4–6, golden 7–9, echo 10–12). The success chance shows upfront. From +5 a failure without protection drops the level by 1; crystal protection prevents the drop. The item never disappears. Forge in the Forge panel or item detail."],
    ["Úlomky padají z nepřátel aktuálního pásma (běžný 35 % +1, elita +2, boss +5) a z rozebírání předmětů podle jejich zóny původu, vzácnosti a úrovně. Prach je z rozebírání, krystaly z bossů a věže.",
     "Shards drop from enemies of the current band (normal 35% +1, elite +2, boss +5) and from salvaging items by their origin zone, rarity and plus level. Dust comes from salvaging, crystals from bosses and the tower."],
    ["Šance 92 % na +0 klesá o 7,5 p. b. za úroveň na minimum 20 %. Prach: 4 × 1,62^+N × (1 + zóna × 0,22). Úlomky od +3: 1 + (+N−3)/2. Ochrana od +5: 2 + (+N−5) × 2 krystaly.",
     "Chance 92% at +0 falls by 7.5 pp per level to a 20% minimum. Dust: 4 × 1.62^+N × (1 + zone × 0.22). Shards from +3: 1 + (+N−3)/2. Protection from +5: 2 + (+N−5) × 2 crystals."],
    ["Od +5 vždy zvaž ochranu, zvlášť u setů a legendárek. Úlomky starého pásma utrať na raných předmětech, nebo je nech na crafting cílové zóny.",
     "From +5 always consider protection, especially on sets and legendaries. Spend old-band shards on early items or save them for crafting at that target zone."]),
  SYS("sys-craft", "action:craft",
    "Crafting: výroba předmětů z receptů", "Crafting: making items from recipes",
    "Slot + cílová zóna + kvalita ingrediencí; nikdy neselže.",
    "Slot + target zone + ingredient quality; never fails.",
    ["Crafting vyrábí nový předmět zvoleného slotu a cílové zóny (nejvýš nejvyšší odemčená) z úlomků příslušného pásma zón, zlata a prachu. Na rozdíl od kovárny nic neriskuješ a na rozdíl od lootu si volíš slot i zónu síly.",
     "Crafting makes a new item of the chosen slot and target zone (at most your highest unlocked) from shards of the matching zone band, gold and dust. Unlike the forge you risk nothing, and unlike loot you choose the slot and power zone."],
    ["Kvalita ingrediencí určuje šance na vzácnost: běžné 45/38/14/2,5/0,5 %, vzácné zaručí vzácný kus, epické zaručí epický. Síla odpovídá cílové zóně a affixy padají podle slotu a vzácnosti jako z lootu. Crafting nevyrábí kusy setů ani unikátní legendární zbraně z misí.",
     "Ingredient quality sets rarity odds: standard 45/38/14/2.5/0.5%, rare guarantees a rare piece, epic guarantees an epic. Power matches the target zone and affixes roll by slot and rarity like loot. Crafting never makes set pieces or unique legendary mission weapons."],
    ["Úlomky z nepřátel a rozebírání, zlato z boje, prach z rozebírání. Recepty najdeš i v editoru (kategorie Recepty craftingu) a pravidla kovárny tamtéž.",
     "Shards from enemies and salvaging, gold from combat, dust from salvaging. Recipes also live in the editor (Crafting recipes category), forge rules alongside."],
    ["Základ receptu: úlomky 6 + zóna × 2, zlato 90 × 1,85^(zóna−1), prach 4 + zóna × 2; vzácné ingredience ×2 úlomků a prachu a ×1,8 zlata, epické ×4 a ×3,2.",
     "Recipe base: shards 6 + zone × 2, gold 90 × 1.85^(zone−1), dust 4 + zone × 2; rare ingredients ×2 shards and dust and ×1.8 gold, epic ×4 and ×3.2."],
    ["Crafti slot, který ti chybí, na nejvyšší zóně; epické ingredience šetři na zbraň a klíčové sloty. Vyrobený kus pak kovej v kovárně a affixy dolaď překováním.",
     "Craft the slot you are missing at your highest zone; save epic ingredients for the weapon and key slots. Then forge the crafted piece and tune affixes by reforging."]),

  SYS("sys-classes-weapons", "icon:sword",
    "Třídy, zbraně a gemy", "Classes, weapons and gems",
    "11 tříd, 6 druhů zbraní a 8 gemů; zbraň + gem určuje třídu.",
    "11 classes, 6 weapon kinds and 8 gems; weapon + gem sets your class.",
    ["Třída určuje roli (tank, DPS, léčitel, podpora), základní poškození, životy, interval útoku, krit a sadu 4 schopností s ultimátkou. Ve hře třídu určuje nasazená zbraň a gem v ní: 48 kombinací zbraň + gem, objevené kombinace se zapisují.",
     "Class sets your role (tank, DPS, healer, support), base damage, health, attack interval, crit and the set of 4 abilities plus ultimate. In game your equipped weapon and its gem set the class: 48 weapon + gem combinations, and discovered combinations are recorded."],
    ["6 druhů zbraní má vlastní interval, útok a FX; pomalejší zbraň bije tvrději, takže DPS drží a pocit se mění. Zbraň má úroveň, evoluci a mistrovství z zabíjení, gem úroveň, sokety a slučování. Podrobnosti: docs/tridy-zbrane-gemy.md.",
     "The 6 weapon kinds have their own interval, attack and FX; a slower weapon hits harder, so DPS holds and the feel changes. Weapons have levels, evolution and kill mastery; gems have tiers, sockets and merging. Details: docs/tridy-zbrane-gemy.md."],
    ["6 základních tříd od startu, Paladin ozvěn, Černokněžník a Bard comba po Zatmění, Strážce úsvitu a Prorok rozbřesku po Rozbřesku. Novou třídu běhu volíš při prestige.",
     "6 base classes from the start, Echo Paladin, Warlock and Combo Bard after Eclipse, Dawn Warden and Daybreak Prophet after Daybreak. You pick the new run class at prestige."],
    ["Základní interval 2,5–4,0 s podle třídy a zbraně, po bonusech nejméně 2,2 s. Evoluce a mistrovství přidávají procenta poškození v derived výpočtu; přesné tabulky tříd, zbraní a gemů jsou v dokumentu.",
     "Base interval 2.5–4.0s by class and weapon, at least 2.2s after bonuses. Evolution and mastery add damage percents in the derived calculation; exact class, weapon and gem tables are in the document."],
    ["Tank drží nepřítele, léčitel drží družinu, podpora zrychluje combo. Měň zbraň nebo gem, když chceš jinou sadu schopností, ne jen větší číslo.",
     "A tank holds the enemy, a healer sustains the party, support speeds combo. Swap weapon or gem when you want a different ability set, not just a bigger number."]),
  SYS("sys-inventory-loot", "icon:bag",
    "Inventář, loot a předměty", "Inventory, loot and items",
    "10 slotů, 5 vzácností, detail s ovlivněnými statistikami.",
    "10 slots, 5 rarities, details with affected statistics.",
    ["Loot padá z nepřátel do batohu a nasazuje se do 10 slotů (zbraň, gem, štít, helma, zbroj, plášť, boty, rukavice, prsten, amulet). Detail předmětu přesně ukazuje ovlivněné statistiky s ikonami a porovnání před/po nasazení.",
     "Loot drops from enemies into the bag and equips into 10 slots (weapon, gem, offhand, helm, armor, cloak, boots, gloves, ring, amulet). Item details show exactly the affected statistics with icons and a before/after equip comparison."],
    ["Předměty jdou nasadit, zamknout, rozebrat na prach a úlomky, překovat affixy za krystaly a kovat v kovárně. Drag & drop i klepnutí fungují na mobilu i PC. Podrobnosti: docs/inventar-a-predmety.md a docs/loot-a-vzacnost.md.",
     "Items can be equipped, locked, salvaged into dust and shards, reforged for crystals and forged in the forge. Drag & drop and tapping work on mobile and PC. Details: docs/inventar-a-predmety.md and docs/loot-a-vzacnost.md."],
    ["Batoh se odemkne po prvních zabitích; boss loot zaručuje, elita má +50 procentních bodů šance. Vzácnosti: běžné, vzácné, epické, legendární a ozvěnové s unikátním efektem.",
     "The bag unlocks after your first kills; a boss guarantees loot, an elite adds +50 percentage points of chance. Rarities: common, rare, epic, legendary and echo with a unique effect."],
    ["Síla lootu roste ×2,42 za zónu, vzácnost násobí ×1 až ×4,5 a přidává 0–4 affixy. Šance na loot zóny plus Štěstí (25 bodů = +1 p. b.) a hardcore +12 p. b.",
     "Loot power grows ×2.42 per zone, rarity multiplies ×1 to ×4.5 and adds 0–4 affixes. Zone loot chance plus Luck (25 points = +1 pp) and hardcore +12 pp."],
    ["Porovnávej statistiky, ne jen sílu kusu: krit, redukce cooldownů nebo Štěstí často rozhodnou víc než ploché poškození.",
     "Compare statistics, not just piece power: crit, cooldown reduction or Luck often decide more than flat damage."]),
  SYS("sys-factions", "icon:faction",
    "Frakce a reputace", "Factions and reputation",
    "12 frakcí zón, hodnosti, bonus zóny a frakční obchod.",
    "12 zone factions, ranks, a zone bonus and faction shops.",
    ["Každá z 12 zón má vlastní frakci. Zabíjení v zóně přidává reputaci její frakci, hodnost dává bonus poškození a zlata v té zóně a odemyká nabídky frakčního obchodu.",
     "Each of the 12 zones has its own faction. Kills in a zone add reputation to its faction, rank grants a damage and gold bonus in that zone and unlocks faction shop offers."],
    ["Běžný nepřítel +1 reputace, elita +5 (lov elit ×2), boss +15. Hodnosti 0–4; bonus je hodnost × 2 % v aktuální zóně. Podrobnosti: docs/frakce.md.",
     "A normal enemy +1 reputation, an elite +5 (elite hunt ×2), a boss +15. Ranks 0–4; the bonus is rank × 2% in the current zone. Details: docs/frakce.md."],
    ["Frakce se odemknou s postupem do vyšších zón; reputace se nikdy neresetuje prestige vrstvami.",
     "Factions unlock as you reach higher zones; reputation never resets with prestige layers."],
    ["Ceny frakčního obchodu škálují s nejvyšší zónou (×2,5 za zónu) a platí na ně sleva trhu událostí.",
     "Faction shop prices scale with your highest zone (×2.5 per zone) and the event market discount applies."],
    ["Farmuj zónu, jejíž frakci chceš povýšit, před bossem brány; bonus platí jen v její zóně.",
     "Farm the zone whose faction you want to rank up before its gate boss; the bonus applies only in its zone."]),
  SYS("sys-zones", "icon:zone",
    "Zóny a postup světem", "Zones and world progress",
    "12 zón, cyklus 10 zabití, elita a boss jako brána.",
    "12 zones, a 10-kill cycle, elite and boss as the gate.",
    ["Svět má 12 zón od Louk úsvitu po Srdce ozvěn, každou s vlastním prostředím, složením nepřátel, frakcí, mazlíčkem a bossem. Cyklus zóny: běžní nepřátelé, elita po 5 zabitích a boss po 10; poražení bosse odemkne další zónu.",
     "The world has 12 zones from Dawn Meadows to the Heart of Echoes, each with its own environment, enemy composition, faction, pet and boss. Zone cycle: normal enemies, an elite after 5 kills and a boss after 10; defeating the boss unlocks the next zone."],
    ["Mezi odemčenými zónami se můžeš volně vracet farmit; ceny a odměny obchodu škálují s nejvyšší dosaženou zónou, ne aktuální. Podrobnosti: docs/zony.md.",
     "You can freely return to unlocked zones to farm; shop prices and rewards scale with your highest zone reached, not the current one. Details: docs/zony.md."],
    ["Další zónu odemkne boss aktuální; prestige vyžaduje běhovou zónu 5, takže postup světem je páteř každého běhu.",
     "The current boss unlocks the next zone; prestige requires run zone 5, so world progress is the backbone of every run."],
    ["Životy nepřátel ×3,85 za zónu, poškození ×3,0, zlato ×2,95, XP ×2,9 a síla lootu ×2,42; uvnitř zóny životy ×1,12 a poškození ×1,10 za zabití.",
     "Enemy HP ×3.85 per zone, damage ×3.0, gold ×2.95, XP ×2.9 and loot power ×2.42; inside a zone HP ×1.12 and damage ×1.10 per kill."],
    ["Když boss nepadá, farmuj elity a speciální nepřátele o zónu níž a vrať se s lepším lootem a combo levelem.",
     "When a boss will not fall, farm elites and special enemies one zone lower and return with better loot and combo level."]),
  SYS("sys-constellation-talents", "icon:constellation",
    "Konstelace a talenty", "Constellation and talents",
    "60 uzlů za střepy času a 6 talentů běhu.",
    "60 nodes for time shards and 6 run talents.",
    ["Konstelace je strom 60 uzlů ve 4 větvích (Síla, Rychlost, Štěstí, Ozvěny) kupovaný střepy času z prestige. Talenty jsou 6 vylepšení běhu po 10 úrovních za talentové body z úrovní hrdiny.",
     "The constellation is a tree of 60 nodes in 4 branches (Power, Speed, Luck, Echoes) bought with time shards from prestige. Talents are 6 run upgrades of 10 levels paid with talent points from hero levels."],
    ["Uzly větve se kupují popořadě; respec konstelace vrátí střepy minus 10 %. Talentový bod dostaneš každých 5 úrovní běhu a talenty se resetují prestige. Podrobnosti: docs/konstelace-a-talenty.md.",
     "Branch nodes buy in order; constellation respec refunds shards minus 10%. You gain a talent point every 5 run levels and talents reset on prestige. Details: docs/konstelace-a-talenty.md."],
    ["Konstelace po prvním prestige, talenty od úrovně 5 běhu.",
     "Constellation after your first prestige, talents from run level 5."],
    ["Každá úroveň talentu přidává 4 % své statistiky (talent klikání a atributové talenty mají vlastní převody popsané v dokumentu).",
     "Each talent level adds 4% of its statistic (the click talent and attribute talents have their own conversions described in the document)."],
    ["Konstelaci stavěj podle buildu ozvěn; talenty podle toho, co běh právě brzdí – přežití, rychlost nebo klikání.",
     "Build the constellation around your echo build; talents around what currently brakes the run – survival, speed or tapping."]),
  SYS("sys-expeditions", "icon:expedition",
    "Expedice ozvěn", "Echo expeditions",
    "Až 2 výpravy, čas ubíhá jen aktivním hraním.",
    "Up to 2 ventures; time passes only while you play.",
    ["Pošli až 4 ozvěny na časovanou výpravu; během ní nebojují v aréně. Síla družiny a složení rolí určují násobek odměny, delší expedice dávají větší odměny a šance na kus setu, vejce a úsvitný krystal.",
     "Send up to 4 echoes on a timed venture; they do not fight in the arena meanwhile. Party strength and role composition set the reward multiplier, longer expeditions give bigger rewards and chances at a set piece, an egg and a dawn crystal."],
    ["6 expedic od 5 minut po 12 hodin aktivního času; mimo hru čas stojí a nic se nedopočítává. Předčasný návrat dá kvadraticky sníženou odměnu. Podrobnosti: docs/expedice.md.",
     "6 expeditions from 5 minutes to 12 hours of active time; away from the game time stops and nothing is caught up. An early return pays a quadratically reduced reward. Details: docs/expedice.md."],
    ["Expedice po prvním prestige; každá expedice navíc vyžaduje nejvyšší zónu podle svého cíle.",
     "Expeditions after your first prestige; each expedition also requires the highest zone of its destination."],
    ["Každá jiná role v družině +12 %, plná čtveřice +10 %; síla vůči cíli se ořezává na faktor 0,35–1,5.",
     "Each distinct role in the party +12%, a full four +10%; strength against the target clamps to a 0.35–1.5 factor."],
    ["Posílej slabší ozvěny, které v aréně nechybí, a nejsilnější čtveřici nech na bosse.",
     "Send weaker echoes you will not miss in the arena and keep your strongest four for bosses."]),
  SYS("sys-events", "icon:calendar",
    "Události: týdenní a sezónní", "Events: weekly and seasonal",
    "Rotace trhu, lovu elit, prachu a turnaje plus sezóna.",
    "Market, elite hunt, dust and tournament rotation plus season.",
    ["Týdenní událost rotuje každé pondělí: Trh ozvěn (sleva obchodu), Lov elit, Dvojnásobný prach a Turnaj ozvěn. Splnění týdenního cíle bodů dá odměnu a vejce. Sezónní událost podle měsíce přidává pasivní bonus.",
     "The weekly event rotates every Monday: Echo Market (shop discount), Elite Hunt, Double Dust and Echo Tournament. Completing the weekly point goal grants a reward and an egg. A seasonal event by month adds a passive bonus."],
    ["Body dávají zabití, elity, bossové, věž, výzvy, denní výzva a expedice; nový týden body resetuje, odměna se zpětně nepřipisuje. Podrobnosti: docs/udalosti.md.",
     "Points come from kills, elites, bosses, the tower, challenges, the daily challenge and expeditions; a new week resets points and rewards are never granted retroactively. Details: docs/udalosti.md."],
    ["Události se odemknou s postupem do vyšších zón a běží podle kalendáře zařízení.",
     "Events unlock as you reach higher zones and run by the device calendar."],
    ["Trh −25 % cen, lov elit ×2 reputace a šance na vejce z elit, prach ×2, turnaj ×1,5 střepů ozvěn a ×1,2 poškození ozvěn ve věži a výzvách (výchozí síly z editoru).",
     "Market −25% prices, elite hunt ×2 reputation and elite egg chance, dust ×2, tournament ×1.5 echo shards and ×1.2 echo damage in tower and challenges (default strengths from the editor)."],
    ["Nakupuj v týdnu trhu, farmuj elity při lovu a věž při turnaji.",
     "Shop during market week, farm elites during the hunt and the tower during the tournament."]),
  SYS("sys-pets", "icon:pet",
    "Mazlíčci", "Pets",
    "12 mazlíčků z vajec s útokem a pasivkou.",
    "12 pets from eggs with an attack and a passive.",
    ["Každá zóna má mazlíčka z vejce od bosse a elity. Aktivní mazlíček útočí vlastním timerem, má vlastní efekt a pasivní bonus podle úrovně; vylepšuje se prachem.",
     "Each zone has a pet from an egg dropped by its boss and elite. Your active pet attacks on its own timer, has its own effect and a passive bonus by level; it upgrades with dust."],
    ["Vejce se líhne v panelu mazlíčků, aktivní je vždy jeden. Poškození je podíl poškození hrdiny a roste s úrovní. Podrobnosti: docs/mazlicci.md.",
     "Eggs hatch in the pets panel; only one pet is active. Damage is a fraction of hero damage and grows with level. Details: docs/mazlicci.md."],
    ["Mazlíčci se odemknou s postupem; vejce padá jen z bosse a elity příslušné zóny, z událostí a expedic.",
     "Pets unlock with progress; eggs drop only from the boss and elite of their zone, from events and expeditions."],
    ["Cena úrovně prachu roste ×1,55; pasivka je hodnota za úroveň krát úroveň mazlíčka.",
     "The dust level cost grows ×1.55; the passive is the per-level value times pet level."],
    ["Vybírej pasivku podle buildu: zlato na farmení, krit na bosse, combo na aktivní hraní.",
     "Pick the passive by build: gold for farming, crit for bosses, combo for active play."]),
  SYS("sys-achievements-titles", "icon:trophy",
    "Achievementy, tituly a album", "Achievements, titles and album",
    "126 achievementů, 16 titulů a album legend.",
    "126 achievements, 16 titles and the legend album.",
    ["Achievementy sledují milníky (zabití, zóny, combo, věž, mazlíčci, frakce…) a vyplácejí střepy času. Tituly se získávají za zvláštní činy a jeden aktivní se ukazuje u hrdiny. Album zapisuje legendární, ozvěnové a setové kusy.",
     "Achievements track milestones (kills, zones, combo, tower, pets, factions…) and pay time shards. Titles come from special deeds and one active title shows by your hero. The album records legendary, echo and set pieces."],
    ["Achievement se vyplatí automaticky při dosažení metriky, bez vyzvedávání. Podrobnosti: docs/achievementy-tituly-album.md.",
     "An achievement pays automatically when its metric is reached, with no claiming. Details: docs/achievementy-tituly-album.md."],
    ["Achievementy běží od startu, album po prvním legendárním nebo setovém kusu.",
     "Achievements run from the start, the album after your first legendary or set piece."],
    ["Odměna achievementu jsou střepy času podle jeho hodnoty v editoru; metriky a prahy najdeš v dokumentu a v kategorii Achievementy.",
     "An achievement reward is time shards by its editor value; metrics and thresholds are in the document and the Achievements category."],
    ["Střepy z achievementů jsou raný zdroj pro konstelaci ještě před hlubokým prestige.",
     "Achievement shards are an early constellation source before deep prestige."]),
  SYS("sys-sound-fx", "icon:music",
    "Zvuk, hudba a efekty", "Sound, music and effects",
    "5 skladeb, 139 zvuků a 173 FX definic.",
    "5 tracks, 139 sounds and 173 FX definitions.",
    ["Hudba a zvuky se syntetizují ve hře: 5 skladeb s crossfade a dynamickou intenzitou, zvukový podpis každé schopnosti, archetypu, bosse, mazlíčka i legendárky, stereo podle pozice a ambient arény. FX efekty mají nápřah, let, dopad a doznění sladěné s poškozením.",
     "Music and sounds are synthesized in game: 5 tracks with crossfade and dynamic intensity, a sound signature for every ability, archetype, boss, pet and legendary, positional stereo and arena ambience. FX effects have windup, travel, impact and afterglow synced with damage."],
    ["Hlasitosti, vypnutí, omezení efektů, otřes obrazovky a hitstop jsou v nastavení; editor má kategorie Hudba, Zvuky a FX efekty s náhledem. Podrobnosti: docs/zvuk-a-hudba.md a docs/efekty-fx.md.",
     "Volumes, muting, reduced effects, screen shake and hitstop live in settings; the editor has Music, Sounds and FX categories with preview. Details: docs/zvuk-a-hudba.md and docs/efekty-fx.md."],
    ["Zvuk se odemkne prvním dotykem nebo kliknutím (pravidlo prohlížeče); bez něj hra běží tiše.",
     "Audio unlocks on the first touch or click (browser rule); without it the game runs silently."],
    ["Poškození, číslo, částice i zvuk přicházejí při dopadu, ne při kliknutí; těžké útoky mají telegraf a zvukové varování.",
     "Damage, numbers, particles and sound arrive at impact, not on click; heavy attacks have a telegraph and an audio cue."],
    ["Když je aréna nepřehledná, sniž intenzitu FX místo vypnutí všeho – telegrafy zůstanou čitelné.",
     "When the arena gets busy, lower FX intensity instead of turning everything off – telegraphs stay readable."]),
  SYS("sys-responsive-ui", "icon:settings",
    "Responzivita a UI", "Responsiveness and UI",
    "Jednotné rozložení mobil/PC, text vždy celý.",
    "One layout for mobile/PC, text always whole.",
    ["Hra má jednotnou kompozici pro mobil i PC: prvky se škálují podle šířky kontejneru, text se vždy zalomí celý a nikdy se neořezává, panely scrollují dotykem i kolečkem a dotykové cíle drží nejméně 44 px.",
     "The game has one composition for mobile and PC: elements scale with container width, text always wraps whole and never clips, panels scroll by touch and wheel, and touch targets stay at least 44px."],
    ["Hlavní obrazovka je aréna s kompaktním HUD; vše ostatní jsou popup panely nad arénou. Popisky HP a attack cooldownu jsou nad postavami a jdou vypnout. Podrobnosti: docs/responzivita-a-ui.md.",
     "The main screen is the arena with a compact HUD; everything else is popup panels over the arena. HP and attack-cooldown nameplates sit above fighters and can be turned off. Details: docs/responzivita-a-ui.md."],
    ["UI je dostupné od startu; prvky se odemykají postupně podle postupu a zamčené ukazují podmínku.",
     "The UI is available from the start; elements unlock gradually by progress and locked ones show their condition."],
    ["Písmo se škáluje clamp podle šířky kontejneru (cqw), schopnosti mají procentuální velikost a panely se vždy vejdou celé do obrazovky.",
     "Fonts scale with clamp by container width (cqw), abilities are percentage-sized and panels always fit whole on screen."],
    ["Když text někde není celý, je to chyba proti pravidlu – nahlas ji s šířkou displeje.",
     "If text is not whole somewhere, that breaks the rule – report it with your display width."]),
  SYS("sys-character-creation", "icon:hero",
    "Tvorba postavy", "Character creation",
    "Generátor vzhledu, zbraň + gem a obtížnost.",
    "Appearance generator, weapon + gem and difficulty.",
    ["Na startu si složíš vzhled základní postavy (tělo, vlasy, barvy, obličej, oděv, náhodný vzhled), vybereš zbraň a gem, které určí třídu a sadu schopností, a obtížnost Normální nebo Hardcore.",
     "At the start you compose your base character look (body, hair, colours, face, outfit, random look), pick a weapon and gem that set your class and ability set, and choose Normal or Hardcore difficulty."],
    ["Vybavená výbava se vykresluje vrstvami na těle, takže nasazený kus vidíš na postavě stejně jako v batohu. Podrobnosti: docs/tvorba-postavy.md.",
     "Equipped gear draws in layers on the body, so a worn piece looks the same on the character as in the bag. Details: docs/tvorba-postavy.md."],
    ["Tvorba postavy je první obrazovka; při prestige volíš novou třídu běhu a vzhled zůstává.",
     "Character creation is the first screen; at prestige you pick the new run class and the look stays."],
    ["Vzhled nemá vliv na statistiky; sílu určuje třída, výbava a progrese. Obtížnost mění násobky nepřátel a odměn.",
     "Appearance does not affect statistics; power comes from class, gear and progression. Difficulty changes enemy and reward multipliers."],
    ["Kombinaci zbraň + gem měň podle sady schopností, kterou chceš hrát, ne podle vzhledu.",
     "Change the weapon + gem combination by the ability set you want to play, not by looks."]),
  SYS("sys-documentation", "icon:wiki",
    "Kniha království (dokumentace)", "Book of the Kingdom (documentation)",
    "48 MD dokumentů všech systémů v složce docs/.",
    "48 MD documents of every system in the docs/ folder.",
    ["Od 1.7.0 má každý herní systém a prvek vlastní MD dokument v složce docs/ balíčku hry: účel, odemknutí, ovládání, přesná pravidla, čísla a vzorce podle enginu, ceny a měny, vazby, editor, pravidla rozšiřování a známá omezení. Rozcestník je docs/README.md.",
     "From 1.7.0 every game system and element has its own MD document in the package docs/ folder: purpose, unlocking, controls, exact rules, engine numbers and formulas, prices and currencies, links, editor, expansion rules and known limitations. The index is docs/README.md."],
    ["Tabulky prvků se generují z dat hry skriptem scripts/generate-docs.ts, takže dokumentace sedí s enginem; wiki ve hře je stručná verze a odkazuje na dokumenty. Systémy, které ve hře nejsou, rozcestník poctivě uvádí jako neexistující.",
     "Element tables generate from game data via scripts/generate-docs.ts, so the documentation matches the engine; the in-game wiki is the short version linking to the documents. Systems that do not exist in the game are honestly listed as non-existent in the index."],
    ["Dokumentace je součástí balíčku pro itch.io a zdrojových souborů hry; ve hře ji najdeš přes Více → Web a wiki.",
     "The documentation ships inside the itch.io package and the game source files; in game find it via More → Website & wiki."],
    ["48 dokumentů systémů + rozcestník; čísla v tabulkách odpovídají výchozím datům verze 1.7.0, úpravy v editoru je mohou změnit.",
     "48 system documents + index; table numbers match the 1.7.0 default data, editor changes can alter them."],
    ["Když dokument a hra nesedí, platí engine a dokument je chyba k opravě – nahlas verzi a systém.",
     "When a document and the game disagree, the engine wins and the document is a bug to fix – report the version and system."]),

];

export const WIKI_SYSTEMS: CatalogItem[] = WIKI_SYSTEM_DEFS.map((d, i) => ({
  id: d.id, nameCs: d.nameCs, nameEn: d.nameEn,
  descCs: d.descCs, descEn: d.descEn,
  value: i, value2: 0, seed: hashSeed(d.id), kind: d.icon,
}));

// ---------------------------------------------------------------------------
// Detail prvků katalogů podle kategorie
// ---------------------------------------------------------------------------

const ROLE_CS: Record<string, string> = {
  tank: "tank", dps: "DPS", healer: "léčitel", support: "podpora",
};

function classDetail(item: CatalogItem): WikiDetail {
  const cls = CLASS_DEFS.find((c) => c.id === item.id);
  const role = cls?.role ?? "dps";
  const combo = STARTER_COMBOS[item.id];
  const weaponCs = combo ? WEAPON_TYPE_NAMES.cs[combo.weaponBase] : "";
  const weaponEn = combo ? WEAPON_TYPE_NAMES.en[combo.weaponBase] : "";
  const gem = combo ? GEM_DEFS[combo.gemIdx] : undefined;
  const layer = ["paladin", "warlock", "bard"].includes(item.id)
    ? ["Odemkne se Zatměním (po 10 prestige).", "Unlocks with Eclipse (after 10 prestiges)."]
    : ["dawnwarden", "sunseer"].includes(item.id)
      ? ["Odemkne se Rozbřeskem (po Zatmění s 5 jádry).", "Unlocks with Daybreak (after Eclipse with 5 cores)."]
      : ["Dostupná od začátku hry.", "Available from the start."];
  const abilityLine = (lang: "cs" | "en") => {
    const defs = ABILITY_DEFS[item.id] ?? [];
    const names = ABILITY_NAMES[item.id] ?? [];
    const parts = defs.map((def, i) => {
      const name = names[i]?.[lang === "cs" ? 0 : 1] ?? "";
      const effect = abilityEffectText(def.params, 0, lang);
      return `${name} ×${def.mult} · CD ${def.cooldown} s${effect ? " · " + effect : ""}`;
    });
    const ult = ULTIMATE_DEFS[item.id];
    if (ult) {
      const effect = abilityEffectText(ult.def.params, 0, lang);
      parts.push(`${lang === "cs" ? "Ultimátka" : "Ultimate"} ${lang === "cs" ? ult.nameCs : ult.nameEn} ×${ult.def.mult} · CD 50 s${effect ? " · " + effect : ""}`);
    }
    return parts.join("; ");
  };
  const abilities = abilityLine("cs");
  const abilitiesEn = abilityLine("en");
  return detail(sections(
    [desc(item, "cs") || `Třída hrdiny s rolí ${ROLE_CS[role] ?? role}.`,
     desc(item, "en") || `A hero class with the ${role} role.`],
    [`Třídu určuje kombinace zbraně a gemu; kanonická kombinace je ${weaponCs} + ${gem?.cs ?? ""}. Změna zbraně nebo gemu třídu okamžitě změní. Schopnosti: ${abilities}. Ultimátka běží na vlastním cooldownu.`,
     `Weapon + gem combo sets the class; the canonical combo is ${weaponEn} + ${gem?.en ?? ""}. Changing weapon or gem changes class instantly. Abilities: ${abilitiesEn}. The ultimate runs on its own cooldown.`],
    [`Vyber třídu při startu a při prestige, nebo nasaď zbraň a gem, jejichž kombinace na ni míří. ${layer[0]}`,
     `Pick the class at start and prestige, or equip a weapon and gem whose combo points to it. ${layer[1]}`],
    [`Základní zásah ${num(item.value)}, interval ${item.value2.toFixed(1).replace(".", ",")} s, životy ${cls?.hp ?? 0}, kritická šance ${pct(cls?.crit ?? 0)}. Každý level přidá +8 % poškození a životů; výbava, talenty, souhvězdí, vrstvy a trvalá vylepšení škálují dál.`,
     `Base hit ${num(item.value)}, interval ${item.value2.toFixed(1)}s, health ${cls?.hp ?? 0}, crit chance ${pctEn(cls?.crit ?? 0)}. Every level adds +8% damage and health; gear, talents, constellation, layers and permanent upgrades scale further.`],
    [role === "tank"
      ? "Tank ozvěna přebírá útoky nepřítele a chrání hrdinu; v družině ho doplň léčitelem a DPS."
      : role === "healer"
        ? "Léčitel léčí při základním útoku a schopnostmi podle jejich popisku; v družině drží tanka i hrdinu nad vodou."
        : role === "support"
          ? "Podpůrná ozvěna dává auru +8 % nabíjení comba; jako hrdina posiluje aktivní klepání."
          : "DPS třída těží z kritu, rychlosti útoku a bonusů k poškození; tank a léčitel ji udrží naživu.",
     role === "tank"
      ? "A tank echo takes enemy hits and protects the hero; pair it with a healer and DPS."
      : role === "healer"
        ? "A healer heals on basic attacks and with abilities as their tooltips say; in the party it keeps tank and hero alive."
        : role === "support"
          ? "A support echo grants a +8% combo-charging aura; as hero it empowers active tapping."
          : "A DPS class profits from crit, attack speed and damage bonuses; a tank and healer keep it alive."],
  ), ["Poškození zásahu", "Hit damage"], ["Interval útoku (s)", "Attack interval (s)"]);
}

function abilityDetail(item: CatalogItem): WikiDetail {
  const ult = isUltimateId(item.id);
  const m = /^(.+)-ab(\d)$/.exec(item.id);
  const classId = ult ? item.id.slice(0, -4) : (m?.[1] ?? "");
  const idx = Number(m?.[2] ?? 0);
  const cls = CLASS_DEFS.find((c) => c.id === classId);
  const unlockLevel = ult ? 4 : ([1, 3, 5, 8][idx] ?? 1);
  const params = abilityParamsOf(item);
  const effectCs = abilityEffectText(params, 0, "cs");
  const effectEn = abilityEffectText(params, 0, "en");
  const summaryCs = abilitySummaryText(item, ult ? 50 : item.value2, "cs");
  const summaryEn = abilitySummaryText(item, ult ? 50 : item.value2, "en");
  return detail(sections(
    [desc(item, "cs") || summaryCs, desc(item, "en") || summaryEn],
    [ult
      ? "Ultimátka běží jen na vlastním cooldownu (výchozích 50 s aktivního hraní, editor: Balance) a klikání ji nenabíjí. Spouští se klepnutím nebo klávesou Q; dlouhý stisk ukáže statistiky. Krit se hází z kritické šance hrdiny plus bonusu ultimátky."
      : "Spouští se klepnutím na ikonu nebo klávesami 1–4; dlouhý stisk ukáže statistiky s aktuálními čísly. V nastavení volíš ruční, automatické, nebo jen na bosse a denní výzvu. Cooldown ubíhá jen aktivním hraním; combo schopnost sama nenabíjí, pokud to neříká její efekt.",
     ult
      ? "The ultimate runs only on its own cooldown (50s of active play by default, editor: Balance) and tapping does not charge it. Cast by tap or the Q key; long-press shows statistics. Crit rolls from hero crit chance plus the ultimate bonus."
      : "Cast by tapping its icon or keys 1–4; long-press shows statistics with current numbers. Settings choose manual, automatic, or bosses and daily challenge only. The cooldown passes only during active play; the ability does not charge combo unless its effect says so."],
    [`Odemkne se na úrovni ${unlockLevel} běhu, když máš třídu ${cls?.cs ?? classId} (kombinace zbraň + gem). V každém běhu se odemyká znovu. Ozvěny schopnosti nesesílají – patří hrdinovi.`,
     `Unlocks at run level ${unlockLevel} while playing ${cls?.en ?? classId} (weapon + gem combo). It re-unlocks each run. Echoes do not cast abilities – they belong to the hero.`],
    [`${summaryCs}${effectCs ? " Efekt: " + effectCs + "." : ""} Poškození škáluje se zásahem hrdiny; každá úroveň vylepšení za zlato přidá +15 % násobiče i velikosti efektu (cena 120 × 2,02^úroveň × 2,5^(nejvyšší zóna−1)). Popisek ve hře ukazuje aktuální poškození s vybavením, krit, dobu sesílání, cíl, odhad DPS a další úroveň.`,
     `${summaryEn}${effectEn ? " Effect: " + effectEn + "." : ""} Damage scales with the hero hit; each gold upgrade level adds +15% to the multiplier and effect amount (cost 120 × 2.02^level × 2.5^(highest zone−1)). The in-game tooltip shows current damage with gear, crit, cast time, target, estimated DPS and the next level.`],
    ["Šetři silné schopnosti na elity a bossy; režim jen na bosse to dělá za tebe. Efekty jako DoT, zpomalení, omráčení, zranitelnost, štít a buffy se sčítají s klepáním, combem a stromem klikání – aktivní efekty vidíš jako čipy v aréně.",
     "Save strong abilities for elites and bosses; bosses-only mode does it for you. Effects like DoT, slow, stun, vulnerability, shields and buffs stack with tapping, combo and the Click Tree – active effects show as chips in the arena."],
  ), ["Násobič poškození", "Damage multiplier"], ["Cooldown (s)", "Cooldown (s)"]);
}

function clickTreeDetail(item: CatalogItem): WikiDetail {
  const def = CLICK_NODE_BY_ID.get(item.id);
  const branch = CLICK_BRANCHES.find((b) => b.id === def?.branch);
  const node = {
    id: item.id, branch: def?.branch ?? "power", stat: def?.stat ?? "clickDmg",
    value: item.value, baseCost: item.value2, maxLevel: def?.maxLevel ?? 5,
    nameCs: item.nameCs, nameEn: item.nameEn, icon: item.kind,
    seed: item.seed, requires: null,
  } as Parameters<typeof clickNodeEffectText>[0];
  return detail(sections(
    [desc(item, "cs"), desc(item, "en")],
    [`Uzel větve ${branch?.nameCs ?? ""} ve stromu klikání. Další uzel větve se odemkne po 1. úrovni předchozího. Strom přežije prestige, Zatmění i Rozbřesk; reset stromu vrátí utracené jiskry minus 10 %.`,
     `A ${branch?.nameEn ?? ""} branch node in the Click Tree. The next node in a branch unlocks after 1 level of the previous one. The tree survives prestige, Eclipse and Daybreak; resetting refunds spent sparks minus 10%.`],
    ["Strom klikání se odemkne na úrovni 2 běhu. Jiskry ozvěn získáváš jen aktivním hraním: 1 za každých 20 klepnutí a 5× nový combo level za povýšení comba (editor: Balance). Žádný offline progres.",
     "The Click Tree unlocks at run level 2. Echo sparks come only from active play: 1 per 20 taps and 5× the new combo level per combo level-up (editor: Balance). No offline progress."],
    [`Za úroveň: ${clickNodeEffectText(node, "cs")}. Max. ${node.maxLevel} úrovní, cena 1. úrovně ${num(item.value2)} jisker a každá další ×1,65.`,
     `Per level: ${clickNodeEffectText(node, "en")}. Max ${node.maxLevel} levels, level 1 costs ${num(item.value2)} sparks and each next ×1.65.`],
    ["Síla, combo a kritické klepnutí zvednou aktivní DPS; ozvěnový odraz a přenos přebytku pomůžou proti davu slabých nepřátel, lov bossů a rytmus proti bossům, synergie zkrátí cooldowny schopností a ultimátky.",
     "Power, combo and critical taps raise active DPS; echo splash and overkill carry help against weak enemies, boss hunting and rhythm against bosses, synergy shortens ability and ultimate cooldowns."],
  ), ["Efekt za úroveň", "Effect per level"], ["Cena 1. úrovně (jiskry)", "Level 1 cost (sparks)"]);
}

function talentDetail(item: CatalogItem): WikiDetail {
  return detail(sections(
    [desc(item, "cs"), desc(item, "en")],
    ["Body talentů rozdáváš v panelu Hrdiny; každý talent má nejvýš 10 bodů. Talenty platí pro aktuální běh a při prestige se resetují, takže je můžeš v dalším běhu rozložit jinak.",
     "Spend talent points in the Hero panel; each talent takes at most 10 points. Talents apply to the current run and reset on prestige, so you can spread them differently next run."],
    ["Bod talentu získáš za každých 5 úrovní běhu (úroveň 5, 10, 15…). Talenty se odemknou na úrovni 5.",
     "Gain a talent point every 5 run levels (levels 5, 10, 15…). Talents unlock at level 5."],
    [item.id === "talent4"
      ? "Za bod: +8 % clicker poškození a +2 % nabíjení comba; při 10 bodech +80 % a +20 %. Hodnota v editoru je základní podíl talentu."
      : `Za bod: ${desc(item, "cs")} Při 10 bodech desetinásobek. Hodnota v editoru je základní podíl talentu.`,
     item.id === "talent4"
      ? "Per point: +8% clicker damage and +2% combo charging; at 10 points +80% and +20%. The editor value is the talent base fraction."
      : `Per point: ${desc(item, "en")} Ten points give ten times that. The editor value is the talent base fraction.`],
    ["Talenty doplňují trvalá vylepšení z levelů, která se neresetují. Kombo talent se hodí aktivním hráčům, Vedení družině ozvěn, Štěstí farmení lootu.",
     "Talents complement permanent level-up upgrades, which never reset. Combo talent suits active players, Leadership echo parties, Luck loot farming."],
  ), ["Základní podíl za bod", "Base fraction per point"], ["Max. bodů", "Max points"]);
}

function comboLevelDetail(item: CatalogItem): WikiDetail {
  const def = COMBO_LEVEL_DEFS.find((d) => `combo-lv${d.level}` === item.id);
  const level = def?.level ?? 2;
  return detail(sections(
    [desc(item, "cs"), desc(item, "en")],
    ["Combo ukazuje level, násobič i body. Po 4 sekundách bez klepnutí body klesají 5 bodů za sekundu. Combo drží přes nepřátele i smrt a resetuje se při prestige, Zatmění a Rozbřesku.",
     "Combo shows level, multiplier and points. After 4 seconds without tapping, points decay by 5 per second. Combo holds across enemies and death and resets on prestige, Eclipse and Daybreak."],
    [`Dosáhneš ho aktivním klepáním na nepřítele z combo Lv ${level - 1}; automatické útoky, schopnosti, ozvěny ani mazlíček combo neplní.`,
     `Reach it by actively tapping the enemy from combo Lv ${level - 1}; automatic attacks, abilities, echoes and pets do not fill combo.`],
    [`Práh tohoto levelu je ${num(def?.threshold ?? item.value)} Combo Points (${num(item.value)} bodů z předchozího levelu), násobič klepnutí ×${num(item.value2)}. Combo Max je Lv 10 = 10 000 bodů.`,
     `This level's threshold is ${num(def?.threshold ?? item.value)} Combo Points (${num(item.value)} points from the previous level), tap multiplier ×${num(item.value2)}. Combo Max is Lv 10 = 10,000 points.`],
    ["Vysoké combo buduj před bossy, ve věži a v denní výzvě. Bard comba, Prorok rozbřesku, gem opál, hůl, kladivo, podpůrné ozvěny a combo pole nabíjení zrychlí.",
     "Build high combo before bosses, in the tower and in the daily challenge. Combo Bard, Daybreak Prophet, opal gem, staff, hammer, support echoes and the combo field speed charging."],
  ), ["Body k povýšení", "Points to level up"], ["Násobič kliku", "Tap multiplier"]);
}

function levelUpgradeDetail(item: CatalogItem): WikiDetail {
  const def = PERMANENT_UPGRADE_DEFS.find((d) => d.id === item.id);
  const stat = permanentStatOf(item);
  return detail(sections(
    [desc(item, "cs"), desc(item, "en")],
    ["Bod utratíš v popupu při level-upu nebo kdykoli později v panelu Hrdiny. Bonus se stackuje s každým dalším bodem a přežije prestige, Zatmění i Rozbřesk – nikdy se neresetuje.",
     "Spend a point in the level-up popup or anytime later in the Hero panel. The bonus stacks with every further point and survives prestige, Eclipse and Daybreak – it never resets."],
    ["Každý level-up dá 1 bod trvalého vylepšení; více levelů najednou znamená více bodů. Existující hráči dostali body zpětně za už dosažené levely.",
     "Every level-up grants 1 permanent upgrade point; several levels at once mean several points. Existing players received points retroactively for levels already reached."],
    [stat === "precision"
      ? `Za bod +${(item.value * 100).toFixed(2).replace(".", ",")} procentního bodu kritické šance (strop šance 85 %). Hodnotu jde přepsat v editoru.`
      : stat === "click"
        ? `Za bod +${pct(item.value)} clicker poškození a +${pct(item.value2)} nabíjení comba. Hodnoty jdou přepsat v editoru.`
        : `Za bod +${pct(item.value)}${def ? "" : ""}. Hodnotu jde přepsat v editoru; součet vidíš v panelu Hrdiny.`,
     stat === "precision"
      ? `Per point +${(item.value * 100).toFixed(2)} percentage points of crit chance (chance cap 85%). Editable in the editor.`
      : stat === "click"
        ? `Per point +${pctEn(item.value)} clicker damage and +${pctEn(item.value2)} combo charging. Editable in the editor.`
        : `Per point +${pctEn(item.value)}. Editable in the editor; see the total in the Hero panel.`],
    ["Trvalá vylepšení doplňují talenty a souhvězdí, která se resetují. Rozlož body podle stylu; žádná volba není špatná, protože se bonusy sčítají napořád.",
     "Permanent upgrades complement talents and the constellation, which reset. Spread points by style; no choice is wrong because bonuses add up forever."],
  ), ["Bonus za bod", "Bonus per point"], ["Sekundární bonus za bod", "Secondary bonus per point"]);
}

function zoneDetail(item: CatalogItem): WikiDetail {
  const idx = ZONE_DEFS.findIndex((z) => z.id === item.id);
  const zone = idx + 1;
  const faction = FACTION_DEFS.find((f) => f.zone === zone);
  const pet = PET_DEFS.find((p) => p.zone === zone);
  const mutation = zone === 5
    ? ["Mutace zóny: štítovaní nepřátelé (+40 % životů).", "Zone mutation: shielded enemies (+40% health)."]
    : zone === 10
      ? ["Mutace zóny: rychlé útoky (nepřátelé útočí o 30 % rychleji).", "Zone mutation: swift attacks (enemies attack 30% faster)."]
      : ["Bez zónové mutace; další mutace rotují ve Věži ozvěn.", "No zone mutation; more mutations rotate in the Echo Tower."];
  return detail(sections(
    [`Zóna ${zone} z 12 s vlastními nepřáteli, bossem, frakcí ${faction?.cs ?? ""} a mazlíčkem ${pet?.cs ?? ""}. ${mutation[0]}`,
     `Zone ${zone} of 12 with its own enemies, boss, faction ${faction?.en ?? ""} and pet ${pet?.en ?? ""}. ${mutation[1]}`],
    ["Zabij 10 nepřátel, poraz elitu uprostřed postupu a pak bosse zóny. Vítězství nad bossem odemkne další zónu a přesune tě do ní; cestovat můžeš do kterékoli odemčené zóny a farmit tam.",
     "Kill 10 enemies, beat the elite mid-progress, then the zone boss. Defeating the boss unlocks and moves you to the next zone; travel to any unlocked zone and farm there."],
    [zone === 1 ? "Startovní zóna, dostupná od začátku." : `Odemkne se poražením bosse zóny ${zone - 1}.`,
     zone === 1 ? "The starting zone, available from the start." : `Unlocks by defeating the zone ${zone - 1} boss.`],
    [`Násobič životů nepřátel ×${num(item.value)} proti zóně 1; poškození nepřátel roste ×3,0 za zónu, zlato ×2,95, zkušenosti ×2,9 a síla lootu ×2,42. V zóně roste síla nepřátel s každým zabitím.`,
     `Enemy health multiplier ×${num(item.value)} versus zone 1; enemy damage grows ×3.0 per zone, gold ×2.95, experience ×2.9 and loot power ×2.42. Enemy power grows with every kill inside the zone.`],
    ["Když boss nejde, farmi předchozí zónu, nasazuj lepší loot a vylepšuj hrdinu i schopnosti. Reputace frakce zóny dává bonus v zóně a odemyká frakční obchod.",
     "If the boss will not fall, farm the previous zone, equip better loot and upgrade hero and abilities. Zone faction reputation grants a zone bonus and unlocks the faction shop."],
  ), ["Násobič životů nepřátel", "Enemy health multiplier"], ["Číslo zóny", "Zone number"]);
}

function enemyDetail(item: CatalogItem): WikiDetail {
  const m = /^z(\d+)-e(\d+)$/.exec(item.id);
  const zone = Number(m?.[1] ?? 1);
  const zoneDef = ZONE_DEFS[zone - 1];
  return detail(sections(
    [`Nepřítel zóny ${zoneDef?.cs ?? zone}. Útočí na tank ozvěnu, jinak na hrdinu, a po zabití dává zlato, zkušenosti, reputaci frakce a šanci na loot.`,
     `An enemy of ${zoneDef?.en ?? zone}. It attacks a tank echo, otherwise the hero, and on death grants gold, experience, faction reputation and a loot chance.`],
    ["Nepřátelé se střídají podle postupu v zóně; elita se objeví uprostřed postupu a po 10 zabitích přijde boss. Těžký útok ohlásí červený telegraf.",
     "Enemies rotate by zone progress; an elite appears mid-progress and the boss comes after 10 kills. Heavy attacks announce a red telegraph."],
    [`Potkáš ho v zóně ${zone} (${zoneDef?.cs ?? ""}) po odemčení zóny.`,
     `Meet it in zone ${zone} (${zoneDef?.en ?? ""}) once the zone is unlocked.`],
    [`Relativní životy ×${item.value.toFixed(2).replace(".", ",")} proti základu zóny, interval útoku ${item.value2.toFixed(1).replace(".", ",")} s. Elita má ×3 životů a ×1,6 poškození; síla roste se zónou a počtem zabití v zóně.`,
     `Relative health ×${item.value.toFixed(2)} versus the zone base, attack interval ${item.value2.toFixed(1)}s. An elite has ×3 health and ×1.6 damage; power grows with zone and kills inside the zone.`],
    ["Aktivní klepání a combo zabití zrychlí; zabití léčí 3 % max. životů a elita 10 %. Sekera a kladivo bijí elity a bossy tvrději.",
     "Active tapping and combo speed kills; a kill heals 3% of max health and an elite 10%. Axe and hammer hit elites and bosses harder."],
  ), ["Relativní životy", "Relative health"], ["Interval útoku (s)", "Attack interval (s)"]);
}

function bossDetail(item: CatalogItem): WikiDetail {
  const m = /^z(\d+)-boss$/.exec(item.id);
  const zone = Number(m?.[1] ?? 1);
  const zoneDef = ZONE_DEFS[zone - 1];
  return detail(sections(
    [`Boss zóny ${zoneDef?.cs ?? zone}. Vítězství odemkne další zónu a dá krystaly, střepy ozvěn, zlato, zkušenosti a loot; životy hrdiny se po bossovi doplní celé.`,
     `Boss of ${zoneDef?.en ?? zone}. Victory unlocks the next zone and grants crystals, echo shards, gold, experience and loot; hero health refills fully after the boss.`],
    ["Boss přijde po 10 zabitích v zóně. Útočí pomalu a těžce s telegrafem; tank ozvěna útoky přebírá. Smrt u bosse vynuluje počítadlo zabití v zóně (na Hardcore navíc −30 % zlata a o zónu níž).",
     "The boss comes after 10 zone kills. It attacks slow and heavy with a telegraph; a tank echo takes the hits. Dying to the boss resets the zone kill counter (on Hardcore also −30% gold and one zone down)."],
    [`Otevře se po 10 zabitích v zóně ${zone}. Před bossem si nabij combo a počkej na ultimátku mimo cooldown.`,
     `Opens after 10 kills in zone ${zone}. Build combo and wait for the ultimate to come off cooldown before the boss.`],
    [`Životy ×${item.value.toFixed(1).replace(".", ",")} proti běžnému nepříteli zóny, poškození ×1,9, interval ${item.value2.toFixed(1).replace(".", ",")} s. Odměna: zlato ×18 a zkušenosti ×10 proti běžnému zabití, krystaly a střepy ozvěn podle zóny.`,
     `Health ×${item.value.toFixed(1)} versus a normal zone enemy, damage ×1.9, interval ${item.value2.toFixed(1)}s. Reward: gold ×18 and experience ×10 versus a normal kill, crystals and echo shards by zone.`],
    ["Boss je zeď, ne formalita: farma, loot, vylepšení, schopnosti, combo a ultimátka rozhodují. Sekera (+18 %) a kladivo (+12 %) bijí bossy tvrději.",
     "The boss is a wall, not a formality: farming, loot, upgrades, abilities, combo and ultimate decide. Axe (+18%) and hammer (+12%) hit bosses harder."],
  ), ["Násobič životů bosse", "Boss health multiplier"], ["Interval útoku (s)", "Attack interval (s)"]);
}

// ---------------------------------------------------------------------------
// Pomocné popisy pro zbývající kategorie
// ---------------------------------------------------------------------------

const decCs = (n: number, digits = 2) =>
  n.toFixed(digits).replace(/\.?0+$/, "").replace(".", ",");
const decEn = (n: number, digits = 2) =>
  n.toFixed(digits).replace(/\.?0+$/, "");

function slotOf(item: CatalogItem): string {
  const parts = item.kind.split(":");
  return parts[0] === "item" && parts[1] ? parts[1] : "";
}

function slotLabel(slot: string, lang: Lang): string {
  const labels = SLOT_LABELS as Record<string, { cs: string; en: string }>;
  return labels[slot]?.[lang] ?? slot;
}

function durationText(sec: number, lang: Lang): string {
  if (sec < 60) return lang === "cs" ? `${num(sec)} s` : `${num(sec)}s`;
  if (sec < 3600) {
    const m = sec / 60;
    return lang === "cs" ? `${decCs(m, 1)} min` : `${decEn(m, 1)} min`;
  }
  const h = sec / 3600;
  return lang === "cs" ? `${decCs(h, 1)} h` : `${decEn(h, 1)}h`;
}

function itemDetail(item: CatalogItem): WikiDetail {
  const slot = slotOf(item);
  const weaponIdx = slot === "weapon" ? Number(item.id.split("-")[1] ?? 0) : -1;
  const gemIdx = slot === "gem" ? Number(item.id.split("-")[1] ?? 0) : -1;
  const weapon = weaponIdx >= 0 ? WEAPON_ATTACKS[weaponIdx] : undefined;
  const gem = gemIdx >= 0 ? GEM_DEFS[gemIdx] : undefined;
  const roleCs = slot === "weapon"
    ? `Zbraň určuje druh útoku (${weapon?.kindCs ?? "útok zbraně"}) a spolu s gemem třídu hrdiny.`
    : slot === "gem"
      ? `Gem se nasazuje do zbraně, svítí v její patici a spolu se zbraní určuje třídu; rodina ${gem?.cs ?? ""} dává vlastní bonus.`
      : ["offhand", "helm", "armor", "cloak", "boots"].includes(slot)
        ? "Obranný kus výbavy: síla kusu se hlavně převádí na životy a affixy."
        : "Útočný kus výbavy: síla kusu se hlavně převádí na poškození a affixy.";
  const roleEn = slot === "weapon"
    ? `The weapon sets the attack kind (${weapon?.kindEn ?? "weapon attack"}) and, with the gem, the hero class.`
    : slot === "gem"
      ? `The gem sockets into the weapon, glows in its socket and, with the weapon, sets the class; the ${gem?.en ?? ""} family grants its own bonus.`
      : ["offhand", "helm", "armor", "cloak", "boots"].includes(slot)
        ? "A defensive gear piece: its power mainly converts into health and affixes."
        : "An offensive gear piece: its power mainly converts into damage and affixes.";
  return detail(sections(
    [`${slotLabel(slot, "cs")}: základní typ předmětu, který může padnout jako loot. ${roleCs}`,
     `${slotLabel(slot, "en")}: a base item type that can drop as loot. ${roleEn}`],
    ["V batohu přetáhni kus na slot postavy nebo klepni pro detail, porovnání a nasazení. Stejný asset vidíš v batohu, jako loot i nasazený na postavě. Kus jde vylepšit +0 až +10 za prach, affixy překovat za krystaly a slabý kus rozebrat na prach; zamknutý kus se nerozebere.",
     "Drag the piece onto a character slot in the bag, or tap for details, comparison and equipping. The same asset shows in the bag, as loot and worn on the character. Upgrade +0 to +10 for dust, reforge affixes for crystals and salvage weak pieces for dust; a locked piece is never salvaged."],
    ["Padá z nepřátel, elit a bossů, z truhly v obchodě a z expedic. Batoh se odemkne po prvním zabití; setové kusy padají od zóny 4.",
     "Drops from enemies, elites and bosses, the shop chest and expeditions. The bag unlocks after your first kill; set pieces drop from zone 4."],
    [`Relativní základ typu ×${decCs(item.value)}; skutečná síla kusu je (5 + zóna × 4) × 2,42^(zóna−1) × násobič rarity × náhoda 0,85–1,25 a každé + přidá +12 % síly. Rarita určuje počet affixů 0–4.`,
     `Type base ×${decEn(item.value)}; real piece power is (5 + zone × 4) × 2.42^(zone−1) × rarity multiplier × random 0.85–1.25, and each + adds +12% power. Rarity sets 0–4 affixes.`],
    [slot === "weapon" || slot === "gem"
      ? "Zbraň a gem mění třídu i schopnosti, proto auto-equip typ zbraně ani rodinu gemu bez varování nemění. Hledej kombinaci pro svou třídu a sokety pro silnější bonus gemu."
      : "Porovnávej affixy, setový bonus a stupeň +, ne jen sílu kusu. Setové a legendární kusy vylepšuj přednostně.",
     slot === "weapon" || slot === "gem"
      ? "Weapon and gem change class and abilities, so auto-equip never silently changes weapon type or gem family. Look for your class combo and sockets for a stronger gem bonus."
      : "Compare affixes, set bonus and + level, not just piece power. Upgrade set and legendary pieces first."],
  ), ["Relativní základ typu", "Type base factor"], ["Nepoužito", "Unused"]);
}

const AFFIX_EFFECT: Record<string, Pair> = {
  dmg: ["Přidává poškození podle síly kusu.", "Adds damage based on piece power."],
  crit: ["Přidává kritickou šanci v procentních bodech; strop šance je 85 %.", "Adds crit chance in percentage points; the chance cap is 85%."],
  spd: ["Zrychluje útok hrdiny; interval neklesne pod 2,2 s.", "Speeds hero attacks; the interval never drops below 2.2s."],
  hp: ["Přidává životy podle síly kusu.", "Adds health based on piece power."],
  gold: ["Zvyšuje zlato z nepřátel a bossů.", "Raises gold from enemies and bosses."],
  luck: ["Zvyšuje šanci na loot a lepší raritu.", "Raises loot chance and better rarity odds."],
  click: ["Zvyšuje clicker poškození klepnutí; násobí se combo levelem až ×10.", "Raises tap clicker damage; multiplied by combo level up to ×10."],
  regen: ["Přidává regeneraci jako podíl max. životů za sekundu.", "Adds regeneration as a fraction of max health per second."],
  str: ["Body Síly: poškození hrdiny, ozvěn i klepnutí.", "Strength points: hero, echo and tap damage."],
  dex: ["Body Obratnosti: šance na krit a rychlost útoku.", "Dexterity points: crit chance and attack speed."],
  int: ["Body Inteligence: poškození schopností a ultimátky.", "Intellect points: ability and ultimate damage."],
  vit: ["Body Vitality: maximální životy.", "Vitality points: maximum health."],
  def: ["Body Obrany: snižuje utržené poškození, strop −45 %.", "Defense points: reduces damage taken, cap −45%."],
  res: ["Body Odolnosti: snižuje poškození od elit a bossů, strop −40 %.", "Resistance points: reduces elite and boss damage, cap −40%."],
  critDmg: ["Zvyšuje násobič kritického poškození.", "Raises the critical damage multiplier."],
  lifesteal: ["Léčí z poškození hrdiny, strop 12 %.", "Heals from hero damage, cap 12%."],
  cdr: ["Zkracuje cooldowny schopností i ultimátky, strop 40 %.", "Shortens ability and ultimate cooldowns, cap 40%."],
  xp: ["Zvyšuje získané zkušenosti.", "Raises experience gained."],
  loot: ["Zvyšuje šanci, že nepřítel upustí předmět.", "Raises the chance an enemy drops an item."],
  shield: ["Posiluje štíty ze schopností, strop +60 %.", "Strengthens ability shields, cap +60%."],
};

function affixDetail(item: CatalogItem): WikiDetail {
  const def = AFFIX_DEFS.find((a) => a.id === item.id);
  const effect = AFFIX_EFFECT[item.id] ?? ["Bonus na předmětu.", "A bonus on an item."];
  return detail(sections(
    [`Affix ${def?.cs ?? item.nameCs}. ${effect[0]}`,
     `${def?.en ?? item.nameEn} affix. ${effect[1]}`],
    ["Affixy se losují na loot podle rarity: běžný kus 0, vzácný 1, epický 2, legendární 3 a ozvěnový 4. Překováním za krystaly nahradíš nezamknutý affix novým; jeden affix jde zamknout.",
     "Affixes roll on loot by rarity: common 0, rare 1, epic 2, legendary 3 and echo 4. Reforging for crystals replaces an unlocked affix with a new one; one affix can be locked."],
    ["Získáš ho na padlém lootu nebo překováním. Krystaly na překování padají z bossů, věže, denní výzvy a obchodu.",
     "Get it on dropped loot or by reforging. Reforge crystals drop from bosses, the tower, daily challenge and shop."],
    [`Základní hodnota ${decCs(item.value, 3)}; na kusu se násobí náhodou 0,7–1,6 a zónou (1 + zóna × 0,06). Cena překování podle rarity je 1/2/3/5/7 krystalů, zamknutý affix +1.`,
     `Base value ${decEn(item.value, 3)}; on a piece it is multiplied by random 0.7–1.6 and zone (1 + zone × 0.06). Reforge cost by rarity is 1/2/3/5/7 crystals, locked affix +1.`],
    [item.id === "click"
      ? "Síla kliku stackuje s combo levelem, talentem Kombo, vylepšením síly kliku a trvalými Rychlými prsty."
      : "Affixy doplňují sety, talenty a trvalá vylepšení; nejlepší kus není vždy ten s nejvyšší silou.",
     item.id === "click"
      ? "Click power stacks with combo level, Combo talent, click-power upgrades and permanent Quick Fingers."
      : "Affixes complement sets, talents and permanent upgrades; the best piece is not always the highest-power one."],
  ), ["Základní hodnota affixu", "Affix base value"], ["Nepoužito", "Unused"]);
}

function heroStatDetail(item: CatalogItem): WikiDetail {
  return detail(sections(
    [item.descCs, item.descEn],
    ["Hodnota statistiky se skládá z třídy a úrovně hrdiny, talentů, nasazené výbavy (základ slotu, affixy, gem, unikátní efekt), setů, souhvězdí, mazlíčka a událostí. Vše vidíš v panelu Hrdina i Batoh; detail předmětu ukáže přesný příspěvek kusu a porovnání před/po nasazení.",
     "The statistic value comes from hero class and level, talents, equipped gear (slot base, affixes, gem, unique effect), sets, constellation, pet and events. Everything is visible in the Hero and Bag panels; an item detail shows the piece's exact contribution and a before/after equip comparison."],
    ["Získáš ji z lootu a affixů podle slotu (obranné na zbroji, kritické na zbrani a prstenu, ekonomické na amuletu), z talentů a vylepšení. V editoru v kategorii Statistiky hrdiny upravíš název, popis, ikonu, koeficient efektu i strop.",
     "Gain it from loot and affixes by slot (defensive on armor, critical on weapons and rings, economy on amulets), talents and upgrades. In the editor's Hero statistics category you can edit the name, description, icon, effect coefficient and cap."],
    [`Koeficient efektu ${decCs(item.value, 4)} na bod / jednotku, strop ${decCs(item.value2, 3)}. Přesný vzorec je v popisu statistiky výše a v popisku ve hře.`,
     `Effect coefficient ${decEn(item.value, 4)} per point / unit, cap ${decEn(item.value2, 3)}. The exact formula is in the statistic description above and in the in-game tooltip.`],
    ["Buildy: Síla + krit pro DPS, Vitalita + Obrana + Vysátí života pro přežití, Inteligence + Redukce cooldownů pro schopnosti, Štěstí + Šance na loot pro farmení. Žádná statistika není mrtvá – každá mění boj, loot nebo ekonomiku.",
     "Builds: Strength + crit for DPS, Vitality + Defense + Lifesteal for survival, Intellect + Cooldown reduction for abilities, Luck + Loot chance for farming. No statistic is dead – each changes combat, loot or economy."],
  ), ["Koeficient efektu", "Effect coefficient"], ["Strop", "Cap"]);
}

function rarityDetail(item: CatalogItem): WikiDetail {
  const def = RARITIES.find((r) => r.id === item.id);
  return detail(sections(
    [`Rarita ${def?.cs ?? item.nameCs}: násobič síly lootu ×${decCs(item.value)} a ${num(item.value2)} affixů. Barva rarity je vidět na kusu, paprsku lootu i v albu.`,
     `${def?.en ?? item.nameEn} rarity: loot power multiplier ×${decEn(item.value)} and ${num(item.value2)} affixes. Rarity colour shows on the piece, loot beam and in the album.`],
    ["Rarita se losuje při pádu lootu a určuje sílu, počet affixů, cenu překování a množství prachu z rozebrání. Legendární a ozvěnové kusy se zapisují do alba.",
     "Rarity rolls when loot drops and sets power, affix count, reforge cost and salvage dust. Legendary and echo pieces enter the album."],
    ["Padá z nepřátel, elit, bossů, truhly a expedic. Štěstí na loot a Hardcore šanci na lepší raritu zvyšují; boss může vynutit legendární kus.",
     "Drops from enemies, elites, bosses, the chest and expeditions. Loot luck and Hardcore raise better-rarity odds; a boss can force a legendary piece."],
    [`Násobič síly ×${decCs(item.value)}, affixů ${num(item.value2)}. Základní losování před štěstím: ozvěnové pod 0,6 %, legendární pod 3,5 %, epické pod 13 % a vzácné pod 38 %.`,
     `Power multiplier ×${decEn(item.value)}, ${num(item.value2)} affixes. Base roll before luck: echo under 0.6%, legendary under 3.5%, epic under 13% and rare under 38%.`],
    ["Epická a lepší rarita přidává soket zbrani a může nést kus setu. Ozvěnový kus navíc posiluje poškození a může mít speciální efekt.",
     "Epic and better rarity adds a weapon socket and can carry a set piece. An echo piece also boosts damage and can carry a special effect."],
  ), ["Násobič síly", "Power multiplier"], ["Počet affixů", "Affix count"]);
}

function lootDetail(item: CatalogItem): WikiDetail {
  const zone = Number(item.id.match(/^z(\d+)-loot$/)?.[1] ?? 1);
  const zoneDef = ZONE_DEFS[zone - 1];
  return detail(sections(
    [`Loot tabulka zóny ${zoneDef?.cs ?? zone}: šance, že poražený nepřítel upustí předmět, a bonus k lepší raritě.`,
     `Loot table of ${zoneDef?.en ?? zone}: the chance a defeated enemy drops an item, plus a better-rarity bonus.`],
    ["Po zabití se losuje loot; elita a boss mají šanci výrazně vyšší. Padlý kus letí do HUD a čeká v batohu na nasazení, vylepšení nebo rozebrání.",
     "Loot rolls after a kill; elites and bosses have much higher chances. A dropped piece flies to the HUD and waits in the bag to equip, upgrade or salvage."],
    [`Bojuj v zóně ${zone}; vyšší zóny mají lepší tabulku i silnější loot. Štěstí na loot z talentů, affixů, setů a událostí šanci zvyšuje.`,
     `Fight in zone ${zone}; higher zones have a better table and stronger loot. Loot luck from talents, affixes, sets and events raises the chance.`],
    [`Základní šance ${pct(item.value)} a bonus rarity ${pct(item.value2)}. Elita přidá +50 procentních bodů, boss loot jistí; Hardcore přidá +12 procentních bodů.`,
     `Base chance ${pctEn(item.value)} and rarity bonus ${pctEn(item.value2)}. An elite adds +50 percentage points, a boss guarantees loot; Hardcore adds +12 percentage points.`],
    ["Farmi zónu, kterou zvládáš rychle, a slabý loot rozebírej na prach. Setové kusy padají od zóny 4 z epického a lepšího lootu.",
     "Farm a zone you clear quickly and salvage weak loot for dust. Set pieces drop from zone 4 on epic-and-better loot."],
  ), ["Šance na loot", "Loot chance"], ["Bonus rarity", "Rarity bonus"]);
}

function constellationDetail(item: CatalogItem): WikiDetail {
  const branch = BRANCHES.find((b) => item.id.startsWith(b.id + "-"));
  const node = Number(item.id.split("-")[1] ?? 0) + 1;
  const effectCs = branch?.id === "power" ? "+8 % poškození"
    : branch?.id === "speed" ? "+3 % rychlosti útoku"
      : branch?.id === "luck" ? "+8 % štěstí na loot a část zlata"
        : "+8 % síly ozvěn";
  const effectEn = branch?.id === "power" ? "+8% damage"
    : branch?.id === "speed" ? "+3% attack speed"
      : branch?.id === "luck" ? "+8% loot luck and some gold"
        : "+8% echo power";
  return detail(sections(
    [`Uzel ${node} větve ${branch?.cs ?? ""} v souhvězdí: ${effectCs}. Souhvězdí má 60 uzlů ve 4 větvích po 15.`,
     `Node ${node} of the ${branch?.en ?? ""} constellation branch: ${effectEn}. The constellation has 60 nodes in 4 branches of 15.`],
    ["Uzly kupuješ střepy času v panelu Souhvězdí a bonus platí napříč běhy. Zatmění a Rozbřesk souhvězdí resetují výměnou za vyšší vrstvu.",
     "Buy nodes with time shards in the Constellation panel; bonuses apply across runs. Eclipse and Daybreak reset the constellation in exchange for a higher layer."],
    ["Souhvězdí se odemkne po prvním prestige; střepy času získáš z prestige běhů od zóny 5.",
     "The constellation unlocks after your first prestige; time shards come from prestige runs from zone 5."],
    [`Bonus uzlu ${pct(item.value)}, cena ${num(item.value2)} střepů času. Ceny rostou s pořadím uzlu a větví; celá větev dá patnáctinásobek bonusu uzlu.`,
     `Node bonus ${pctEn(item.value)}, cost ${num(item.value2)} time shards. Costs grow with node order and branch; a full branch gives fifteen times the node bonus.`],
    ["Síla a Rychlost zrychlí běhy, Štěstí farmení lootu a zlata, Ozvěny družinu, výzvy a expedice. Před Zatměním střepy utratit nemusíš – zisk jader z nich částečně roste.",
     "Power and Speed speed runs, Luck loot and gold farming, Echoes the party, challenges and expeditions. You need not spend shards before Eclipse – core gain partly grows from them."],
  ), ["Bonus uzlu", "Node bonus"], ["Cena (střepy času)", "Cost (time shards)"]);
}

const ACH_METRIC: Record<string, Pair> = {
  kills: ["zabití nepřátelé", "enemies slain"],
  bossKills: ["porazení bossové", "bosses defeated"],
  highestZone: ["nejvyšší zóna", "highest zone"],
  level: ["úroveň hrdiny", "hero level"],
  clicks: ["klepnutí na nepřítele", "enemy taps"],
  comboLevel: ["nejlepší combo level", "best combo level"],
  lootFound: ["nalezený loot", "loot found"],
  prestiges: ["prestige běhy", "prestige runs"],
  echoCount: ["ozvěny ve sbírce", "echoes collected"],
  goldTotal: ["celkem získané zlato", "lifetime gold"],
  towerBest: ["nejvyšší patro věže", "highest tower floor"],
  challengeWins: ["vyhrané výzvy ozvěn", "echo challenges won"],
  petCount: ["mazlíčci ve sbírce", "pets collected"],
  factionRep: ["celková reputace frakcí", "total faction reputation"],
  eventClaims: ["splněné události", "events completed"],
  expeditions: ["dokončené expedice", "expeditions completed"],
  dawnbreaks: ["Rozbřesky", "Daybreaks"],
  setPieces: ["kusy setů v albu", "set pieces in the album"],
  legendary: ["legendární zbraně", "legendary weapons"],
};

function achievementDetail(item: CatalogItem): WikiDetail {
  const metric = item.kind.replace(/^achievement:/, "");
  const metricText = ACH_METRIC[metric] ?? ["postup ve hře", "game progress"];
  return detail(sections(
    [`Achievement za ${metricText[0]}. Po dosažení cíle dá odměnu ve střepech času a zůstane v sbírce napořád.`,
     `Achievement for ${metricText[1]}. Reaching the goal pays time shards and stays in the collection forever.`],
    ["Postup se počítá automaticky při hraní a achievement se odemkne sám; odměna se připíše hned. Šest stupňů I–VI roste od prvního kroku po dlouhodobý cíl.",
     "Progress counts automatically while playing and the achievement unlocks itself; the reward is granted immediately. Six tiers I–VI grow from first step to long-term goal."],
    [`Dosáhni hodnoty ${num(item.value)} v metrice ${metricText[0]}. Achievementy se neresetují při prestige ani vyšších vrstvách.`,
     `Reach ${num(item.value)} in ${metricText[1]}. Achievements never reset on prestige or higher layers.`],
    [`Cíl ${num(item.value)}, odměna ${num(item.value2)} střepů času. Střepy kupují uzly souhvězdí.`,
     `Goal ${num(item.value)}, reward ${num(item.value2)} time shards. Shards buy constellation nodes.`],
    [metric === "comboLevel"
      ? "Combo level buduj aktivním klepáním před bossy a ve věži; bonusy nabíjení comba cestu ke Lv 10 zkracují."
      : "Achievementy jsou vedlejší cíl: hraj normálně a stupně padají samy; střepy investuj do souhvězdí.",
     metric === "comboLevel"
      ? "Build combo level by active tapping before bosses and in the tower; combo-charge bonuses shorten the path to Lv 10."
      : "Achievements are a side goal: play normally and tiers fall on their own; invest shards into the constellation."],
  ), ["Cíl", "Goal"], ["Odměna (střepy času)", "Reward (time shards)"]);
}

const CURRENCY_EXTRA: Record<string, { obtain: Pair; numbers: Pair; synergy: Pair }> = {
  gold: {
    obtain: ["Z nepřátel, bossů, denní výzvy a prodeje v obchodě; při prestige se resetuje.", "From enemies, bosses, the daily challenge and shop sales; resets on prestige."],
    numbers: ["Základ 9 × 2,95^(zóna−1); elita ×5, boss ×18, Hardcore odměny ×1,5. Ceny škálují ×2,5 za nejvyšší zónu.", "Base 9 × 2.95^(zone−1); elite ×5, boss ×18, Hardcore rewards ×1.5. Prices scale ×2.5 per highest zone."],
    synergy: ["Bonusy zlata z affixů, setu popela, frakcí, jara a trvalého Štěstí stackují.", "Gold bonuses from affixes, Ash Set, factions, spring and permanent Fortune stack."],
  },
  dust: {
    obtain: ["Rozebíráním lootu, z věže, denní výzvy, expedic, frakcí a obchodu.", "By salvaging loot, from the tower, daily challenge, expeditions, factions and shop."],
    numbers: ["Rozebrání škáluje s úrovní kusu, raritou a stupněm +; Dvojnásobný prach dává ×2. Vylepšení má šanci úspěchu 92 % až 20 %.", "Salvage scales with item level, rarity and + level; Double Dust pays ×2. Upgrade success runs 92% down to 20%."],
    synergy: ["Šetři prach na silné, setové a legendární kusy a na mazlíčky.", "Save dust for strong, set and legendary pieces and for pets."],
  },
  crystals: {
    obtain: ["Z bossů zón, každých 5 pater věže, denní výzvy, expedic, frakcí a obchodu.", "From zone bosses, every 5 tower floors, the daily challenge, expeditions, factions and shop."],
    numbers: ["Překování stojí 1/2/3/5/7 krystalů podle rarity, zamknutý affix +1.", "Reforging costs 1/2/3/5/7 crystals by rarity, locked affix +1."],
    synergy: ["Krystaly utrácej hlavně na epické a lepší kusy, které opravdu nosíš.", "Spend crystals mainly on epic-and-better pieces you actually wear."],
  },
  shards: {
    obtain: ["Z prestige běhů od zóny 5 a z achievementů.", "From prestige runs from zone 5 and achievements."],
    numbers: ["Zisk prestige roste se zónou běhu, úrovní a bossy; Hardcore ×1,5. Uzly souhvězdí zdražují s pořadím.", "Prestige gain grows with run zone, level and bosses; Hardcore ×1.5. Constellation nodes cost more by order."],
    synergy: ["Před Zatměním se část střepů promění v sluneční jádra.", "Before Eclipse, part of your shards converts into solar cores."],
  },
  cores: {
    obtain: ["Ze Zatmění po 10 prestige od posledního Zatmění.", "From Eclipse after 10 prestiges since the last Eclipse."],
    numbers: ["Každé jádro +12 % všeho; 5 jader odemkne Rozbřesk.", "Every core +12% everything; 5 cores unlock Daybreak."],
    synergy: ["Jádra násobí i zlato a zkušenosti, takže další běhy i prestige zrychlí.", "Cores also multiply gold and experience, speeding later runs and prestiges."],
  },
  echoShards: {
    obtain: ["Z bossů, Věže ozvěn, výzev ozvěn, expedic, denní výzvy a obchodu.", "From bosses, the Echo Tower, echo challenges, expeditions, daily challenge and shop."],
    numbers: ["Vylepšení ozvěny stojí 3 + 2×úroveň + úroveň²/10 střepů; turnaj ozvěn odměny zvyšuje.", "Echo upgrade costs 3 + 2×level + level²/10 shards; Echo Tournament raises rewards."],
    synergy: ["Investuj do aktivní družiny čtyř ozvěn a rolí pro výzvy a expedice.", "Invest in the active four-echo party and roles for challenges and expeditions."],
  },
  dawnCrystals: {
    obtain: ["Z Rozbřesku a z expedic.", "From Daybreak and expeditions."],
    numbers: ["Uzly stromu úsvitu stojí 1–6 krystalů podle větve a pořadí.", "Dawn Tree nodes cost 1–6 crystals by branch and order."],
    synergy: ["Strom úsvitu zůstává napořád; větev vol podle stylu hry.", "The Dawn Tree lasts forever; pick a branch by play style."],
  },
};

function currencyDetail(item: CatalogItem): WikiDetail {
  const extra = CURRENCY_EXTRA[item.id] ?? {
    obtain: ["Z boje a systémů hry.", "From combat and game systems."] as Pair,
    numbers: ["Množství škáluje se zónou a vrstvami.", "Amounts scale with zone and layers."] as Pair,
    synergy: ["Utrácej ji tam, kde právě brzdí postup.", "Spend it where progress currently stalls."] as Pair,
  };
  return detail(sections(
    [desc(item, "cs"), desc(item, "en")],
    ["Ikona měny v HUD ukazuje stav a klepnutím detail zdroje a použití. Měny se ukládají do savu; vyšší prestige vrstvy některé resetují podle svých pravidel.",
     "The HUD currency icon shows the balance and tap-for-details source and use. Currencies save with progress; higher prestige layers reset some by their rules."],
    extra.obtain,
    extra.numbers,
    extra.synergy,
  ), ["Hodnota (editor)", "Value (editor)"], ["Hodnota 2 (editor)", "Value 2 (editor)"]);
}

function textDetail(item: CatalogItem): WikiDetail {
  return detail(sections(
    [`Text rozhraní „${item.nameCs}“ v češtině a „${item.nameEn}“ v angličtině.`,
     `Interface text “${item.nameEn}” in English and “${item.nameCs}” in Czech.`],
    ["Text se zobrazuje v HUD nebo navigaci podle jazyka hry. V editoru ho přepíšeš a změna se projeví okamžitě; postup ani čísla hry se nemění.",
     "The text shows in the HUD or navigation by game language. Rewrite it in the editor and the change applies immediately; progress and game numbers do not change."],
    ["Dostupný od začátku v editoru (kategorie Texty) po odemčení editoru po 25 zabitích.",
     "Available in the editor (Texts category) once the editor unlocks after 25 kills."],
    ["Hodnoty nejsou herní čísla; krátký text drží mobilní HUD čitelný na 390 px.",
     "Values are not game numbers; short text keeps the mobile HUD readable at 390 px."],
    ["Delší přejmenování ověř v aréně i panelech, aby se text vešel celý do svého prvku.",
     "Check longer renames in the arena and panels so text fits fully inside its element."],
  ), ["Nepoužito", "Unused"], ["Nepoužito", "Unused"]);
}

function fxDetail(item: CatalogItem): WikiDetail {
  const def = FX_DEFS.find((f) => f.id === item.id);
  const params = item.fx;
  const motion = params?.motion ?? def?.motion ?? "burst";
  const shape = params?.shape ?? def?.shape ?? "burst";
  const anchor = params?.anchor ?? def?.anchor ?? "target";
  return detail(sections(
    [desc(item, "cs") || `Grafický efekt ${item.nameCs}.`, desc(item, "en") || `Graphic effect ${item.nameEn}.`],
    [`Efekt má pixel pattern ${shape}, pohyb ${motion} a kotvu ${anchor === "caster" ? "u sesilatele" : "na cíli"}. Časová osa je nápřah → let → dopad → doznění; poškození, číslo, částice i zvuk přijdou při dopadu. Efekt nemění herní čísla a nezakrývá HUD.`,
     `The effect uses the ${shape} pixel pattern, ${motion} motion and ${anchor} anchor. Its timeline is windup → travel → impact → afterglow; damage, numbers, particles and sound arrive at impact. It changes no game numbers and does not cover the HUD.`],
    ["Spouští se herní událostí, ke které patří (útok, schopnost, ultimátka, klepnutí, combo, loot, boss a další). V editoru jde přidat, duplikovat, smazat a přiřadit variantu assetu.",
     "Triggered by its game event (attack, ability, ultimate, tap, combo, loot, boss and more). In the editor it can be added, duplicated, deleted and assigned an asset variant."],
    [`Částic ${num(item.value)}, doznění ${decCs(item.value2)} s. V editoru nastavíš pohyb, tvar, kotvu, paletu, nápřah, let, měřítko, otřes a hitstop; nastavení intenzity a tlumených efektů hráč ovládá v nastavení.`,
     `${num(item.value)} particles, ${decEn(item.value2)}s afterglow. The editor sets motion, shape, anchor, palette, windup, travel, scale, shake and hitstop; the player controls intensity and reduced effects in settings.`],
    ["Silné efekty patří bossům a ultimátkám, slabší častému klepání. Reduced motion a tlumené efekty animace zklidní bez změny boje.",
     "Strong effects belong to bosses and ultimates, weaker ones to frequent tapping. Reduced motion and reduced effects calm animation without changing combat."],
  ), ["Počet částic", "Particle count"], ["Doznění (s)", "Afterglow (s)"]);
}

function balanceDetail(item: CatalogItem): WikiDetail {
  return detail(sections(
    [desc(item, "cs") || `Balanční parametr ${item.nameCs}.`, desc(item, "en") || `Balance parameter ${item.nameEn}.`],
    ["Parametr čte herní logika při každém použití, takže změna v editoru se projeví okamžitě a postup se zachová. Wiki i návody popisují výchozí pravidla; vlastní balanc si zálohuj exportem JSON.",
     "Game logic reads the parameter on every use, so an editor change applies immediately and progress is preserved. Wiki and guides describe default rules; back up custom balance with a JSON export."],
    ["Dostupný v editoru (kategorie Balance) po odemčení editoru po 25 zabitích.",
     "Available in the editor (Balance category) once the editor unlocks after 25 kills."],
    [`Aktuální hodnota ${decCs(item.value, 4)}. Měň po malých krocích a ověř bossy, věž i Hardcore; extrémní hodnoty mohou křivku rozbít.`,
     `Current value ${decEn(item.value, 4)}. Change in small steps and check bosses, tower and Hardcore; extreme values can break the curve.`],
    ["Balance parametry spolupracují: životy, poškození, odměny, combo, cooldown ultimátky a Hardcore násobiče drž v rovnováze.",
     "Balance parameters work together: keep health, damage, rewards, combo, ultimate cooldown and Hardcore multipliers in balance."],
  ), ["Hodnota parametru", "Parameter value"], ["Nepoužito", "Unused"]);
}

function towerBossDetail(item: CatalogItem): WikiDetail {
  return detail(sections(
    [`Boss Věže ozvěn ${item.nameCs}. Patra věže se střídají mezi 8 bossy, mutacemi a dvěma týdenními affixy.`,
     `Echo Tower boss ${item.nameEn}. Tower floors rotate 8 bosses, mutations and two weekly affixes.`],
    ["Každé patro je jeden boss; checkpoint každých 5 pater a smrt vrátí na začátek aktuální pětice. Combo, schopnosti i ultimátka ve věži fungují.",
     "Every floor is one boss; a checkpoint every 5 floors and death returns you to the current block start. Combo, abilities and ultimate work in the tower."],
    ["Síně ozvěn se odemknou dosažením zóny 3. Jdi do věže s plnými životy a ultimátkou mimo cooldown.",
     "The Halls of Echoes unlock at zone 3. Enter at full health with the ultimate off cooldown."],
    [`Relativní síla ×${decCs(item.value)}, interval ${decCs(item.value2, 1)} s. Životy patra rostou ×1,10 a poškození ×1,085 za patro; základ škáluje s nejvyšší zónou.`,
     `Relative power ×${decEn(item.value)}, interval ${decEn(item.value2, 1)}s. Floor health grows ×1.10 and damage ×1.085 per floor; the base scales with highest zone.`],
    ["Čti mutaci patra a týdenní affixy. Ozvěnový předmět padá jistě každé 5. patro, krystaly také.",
     "Read the floor mutation and weekly affixes. An echo item and crystals drop for sure every 5th floor."],
  ), ["Relativní síla", "Relative power"], ["Interval útoku (s)", "Attack interval (s)"]);
}

function towerAffixDetail(item: CatalogItem): WikiDetail {
  const def = TOWER_AFFIXES.find((a) => a.id === item.id);
  return detail(sections(
    [desc(item, "cs"), desc(item, "en")],
    ["Dva týdenní affixy platí pro celou Věž ozvěn a mění se podle kalendářního týdne. Panel Síní ukazuje aktuální dvojici před vstupem do věže.",
     "Two weekly affixes apply to the whole Echo Tower and change by calendar week. The Halls panel shows the current pair before entering."],
    ["Platí automaticky po odemčení Síní ozvěn od zóny 3; vybrat ani vypnout affix nejde, ale jde mu přizpůsobit družinu.",
     "Applies automatically once the Halls unlock at zone 3; you cannot pick or disable it, but you can adapt your party."],
    [`Boss životy ×${decCs(item.value)}, poškození ×${decCs(item.value2)}; ozvěny ×${decCs(def?.echo ?? 1)}, hrdina ×${decCs(def?.hero ?? 1)}, odměny ×${decCs(def?.reward ?? 1)}.`,
     `Boss health ×${decEn(item.value)}, damage ×${decEn(item.value2)}; echoes ×${decEn(def?.echo ?? 1)}, hero ×${decEn(def?.hero ?? 1)}, rewards ×${decEn(def?.reward ?? 1)}.`],
    [item.id === "comboField"
      ? "Combo pole zdvojnásobí nabíjení comba; buduj vysoké combo a šetři ultimátku na těžká patra."
      : "Přizpůsob skladbu ozvěn a načasování ultimátky affixu; turnaj ozvěn odměny věže zvyšuje.",
     item.id === "comboField"
      ? "Combo field doubles combo charging; build high combo and save the ultimate for hard floors."
      : "Adapt echo composition and ultimate timing to the affix; Echo Tournament raises tower rewards."],
  ), ["Boss životy ×", "Boss health ×"], ["Boss poškození ×", "Boss damage ×"]);
}

function echoChallengeDetail(item: CatalogItem): WikiDetail {
  const def = ECHO_CHALLENGES.find((c) => c.id === item.id);
  const title = TITLES.find((t) => t.id === def?.title);
  return detail(sections(
    [desc(item, "cs"), desc(item, "en")],
    ["Bojuje jen družina až 4 ozvěn v časovém limitu; hrdina, mazlíček, schopnosti, ultimátka ani combo nejsou dostupné. Tank přebírá útoky a pád všech ozvěn nebo konec času výzvu ukončí.",
     "Only a party of up to 4 echoes fights within the time limit; hero, pet, abilities, ultimate and combo are unavailable. A tank takes hits, and all echoes falling or time ending ends the challenge."],
    ["Výzvy se odemknou po prvním prestige v Síních ozvěn. Potřebuješ aktivní ozvěny, ideálně tanka, léčitele, DPS a podporu.",
     "Challenges unlock after your first prestige in the Halls of Echoes. You need active echoes, ideally tank, healer, DPS and support."],
    [`Síla ×${decCs(item.value)}, limit ${num(item.value2)} s aktivního hraní, první odměna ${def?.reward ?? 0} střepů ozvěn a titul ${title?.cs ?? ""}; opakování dá čtvrtinu, Hardcore ×1,5.`,
     `Power ×${decEn(item.value)}, ${num(item.value2)}s active-time limit, first reward ${def?.reward ?? 0} echo shards and the ${title?.en ?? ""} title; repeats pay a quarter, Hardcore ×1.5.`],
    ["Vylepšuj ozvěny střepy z věže a skládej role. Turnaj ozvěn zvyšuje odměny i sílu ozvěn ve výzvách.",
     "Upgrade echoes with tower shards and mix roles. Echo Tournament raises rewards and echo power in challenges."],
  ), ["Síla výzvy", "Challenge power"], ["Časový limit (s)", "Time limit (s)"]);
}

function echoItemDetail(item: CatalogItem): WikiDetail {
  const def = ECHO_ITEM_EFFECTS.find((e) => e.id === item.id);
  return detail(sections(
    [desc(item, "cs"), desc(item, "en")],
    ["Speciální efekt ozvěnového předmětu platí, dokud je kus nasazený. Efekt se přičítá k běžným statistikám kusu a affixům.",
     "The echo item special effect applies while the piece is equipped. It adds to the piece's normal stats and affixes."],
    ["Ozvěnové předměty padají ve Věži ozvěn (jistě každé 5. patro, jinak 30 %) a vzácně jako ozvěnová rarita lootu.",
     "Echo items drop in the Echo Tower (for sure every 5th floor, otherwise 30%) and rarely as echo-rarity loot."],
    [`Efekt: ${def?.descCs ?? desc(item, "cs")} Hodnoty v editoru jsou jen značka záznamu; síla efektu je v popisu a logice.`,
     `Effect: ${def?.descEn ?? desc(item, "en")} Editor values only mark the entry; effect strength lives in the description and logic.`],
    [item.id === "comboSurge"
      ? "Vlna comba stackuje s Bardem, opálem, holí, kladivem, podpůrnými ozvěnami a combo polem; strop za klepnutí drží editor."
      : "Efekt vyber podle toho, kde postup brzdí: věž, výzvy, střepy nebo síla ozvěn.",
     item.id === "comboSurge"
      ? "Combo Surge stacks with Bard, opal, staff, hammer, support echoes and combo field; the per-tap cap still applies."
      : "Pick the effect by where progress stalls: tower, challenges, shards or echo power."],
  ), ["Značka záznamu", "Entry marker"], ["Nepoužito", "Unused"]);
}

const TITLE_SOURCE: Record<string, Pair> = {
  "title-echo-adept": ["Splň výzvu ozvěn První zkouška.", "Complete the First Trial echo challenge."],
  "title-choirmaster": ["Splň výzvu ozvěn Sbor čtyř hlasů.", "Complete the Choir of Four echo challenge."],
  "title-echo-keeper": ["Splň výzvu ozvěn Bez hrdiny.", "Complete the Without a Hero echo challenge."],
  "title-storm-voice": ["Splň výzvu ozvěn Ozvěnová bouře.", "Complete the Echo Storm echo challenge."],
  "title-silent-one": ["Splň výzvu ozvěn Síně ticha.", "Complete the Halls of Silence echo challenge."],
  "title-voice-of-echoes": ["Splň výzvu ozvěn Poslední sbor.", "Complete the Final Choir echo challenge."],
  "title-tower-5": ["Dosáhni 5. patra Věže ozvěn.", "Reach floor 5 of the Echo Tower."],
  "title-tower-10": ["Dosáhni 10. patra Věže ozvěn.", "Reach floor 10 of the Echo Tower."],
  "title-tower-25": ["Dosáhni 25. patra Věže ozvěn.", "Reach floor 25 of the Echo Tower."],
  "title-tower-50": ["Dosáhni 50. patra Věže ozvěn.", "Reach floor 50 of the Echo Tower."],
  "title-faction-legend": ["Dosáhni hodnosti Legenda u frakce zóny.", "Reach Legend rank with a zone faction."],
  "title-pet-keeper": ["Sesbírej mazlíčky z vajec.", "Collect pets from eggs."],
  "title-dawnbreaker": ["Proveď Rozbřesk.", "Perform Daybreak."],
  "title-expedition-leader": ["Dokončuj expedice ozvěn.", "Complete echo expeditions."],
  "title-set-collector": ["Zapiš 12 kusů setů do alba.", "Record 12 set pieces in the album."],
  "title-legend-bearer": ["Vyzvedni legendární zbraň po misi.", "Claim a legendary weapon after its mission."],
};

function titleDetail(item: CatalogItem): WikiDetail {
  const source = TITLE_SOURCE[item.id] ?? ["Získáš ho za milník ve hře.", "Earn it from a game milestone."];
  return detail(sections(
    [`Titul ${item.nameCs} do sbírky alba. Aktivní titul si vybereš v albu a ukazuje se u hrdiny.`,
     `The ${item.nameEn} title for the album collection. Pick the active title in the album; it shows on the hero.`],
    ["Tituly jsou sběratelské a nemění čísla boje. Získaný titul zůstává napořád přes prestige vrstvy.",
     "Titles are collectible and change no combat numbers. An earned title stays forever across prestige layers."],
    [`${source[0]} Po získání se zapíše do alba a můžeš si ho nastavit jako aktivní.`,
     `${source[1]} Once earned it is recorded in the album and can be set as active.`],
    ["Celkem je 16 titulů z výzev, věže, frakcí, mazlíčků, Rozbřesku, expedic, setů a legend.",
     "There are 16 titles from challenges, tower, factions, pets, Daybreak, expeditions, sets and legends."],
    ["Album ukazuje, které tituly chybí; legenda a sety vedou i k silné výbavě.",
     "The album shows missing titles; legends and sets also lead to strong gear."],
  ), ["Nepoužito", "Unused"], ["Nepoužito", "Unused"]);
}

const UNLOCK_METRIC: Record<string, Pair> = {
  runLevel: ["úroveň běhu (po prestige se počítá bonus až +5)", "run level (after prestige a bonus up to +5 counts)"],
  level: ["úroveň hrdiny", "hero level"],
  highestZone: ["nejvyšší dosažená zóna", "highest zone reached"],
  prestiges: ["počet prestige", "prestige count"],
  kills: ["počet zabití", "kill count"],
  editor: ["počet zabití pro editor", "kills for the editor"],
  album: ["záznamy v albu", "album entries"],
  eclipses: ["počet Zatmění", "Eclipse count"],
};

function unlockDetail(item: CatalogItem): WikiDetail {
  const def = UNLOCK_DEFS.find((u) => u.id === item.id);
  const metric = UNLOCK_METRIC[def?.metric ?? ""] ?? ["postup ve hře", "game progress"];
  return detail(sections(
    [desc(item, "cs"), desc(item, "en")],
    ["Zamčený prvek zůstává viditelný jako ikona se zámkem; klepnutí ukáže podmínku a aktuální postup. Odemčení oznámí popup právě jednou a nabídne prvek otevřít.",
     "A locked element stays visible as a lock icon; tapping shows the condition and current progress. An unlock popup announces it once and offers to open it."],
    [`Dosáhni prahu ${num(item.value)} v metrice ${metric[0]}. Existujícím hráčům se odemčení odvodí ze savu bez ztráty postupu.`,
     `Reach threshold ${num(item.value)} in ${metric[1]}. Existing players get unlocks derived from their save without losing progress.`],
    [`Práh ${num(item.value)} jde přepsat v editoru. Celkem se postupně odemyká 25 prvků od schopností po Rozbřesk.`,
     `Threshold ${num(item.value)} is editable. In total 25 elements unlock gradually, from abilities to Daybreak.`],
    ["Když nevíš, co dál, klepni na zámek – podmínka pojmenuje další cíl. Průvodce Jak hrát řadí odemykání do cesty hrou.",
     "If you do not know what is next, tap a lock – its condition names the next goal. The How to play guide orders unlocks along the path."],
  ), ["Práh odemčení", "Unlock threshold"], ["Nepoužito", "Unused"]);
}

function tutorialDetail(item: CatalogItem): WikiDetail {
  const stepId = item.id.replace(/^tut-/, "");
  const step = TUTORIAL_STEPS.find((s) => s.id === stepId);
  const order = Math.round(item.value) + 1;
  return detail(sections(
    [desc(item, "cs"), desc(item, "en")],
    [`Krok ${order} z 9 interaktivního tutoriálu zvýrazní skutečný prvek hry a čeká na splnění úkolu. Krok jde přeskočit a tutoriál znovu spustit v nastavení.`,
     `Step ${order} of 9 in the interactive tutorial highlights a real game element and waits for the task. Skip the step, or replay the tutorial from settings.`],
    ["Tutoriál začíná při prvním spuštění; existující hráči do něj nejsou nuceni a rozjetý tutoriál přežije přerušení hry.",
     "The tutorial starts on first launch; existing players are not forced into it and an in-progress tutorial survives interruption."],
    [step?.goal
      ? `Cíl kroku je ${step.goal} akcí; progress se ukazuje na kartě tutoriálu. Text a cíl jdou přepsat v editoru.`
      : "Krok nemá počítací cíl; pokračuje otevřením nebo zavřením zvýrazněného prvku. Text jde přepsat v editoru.",
     step?.goal
      ? `The step goal is ${step.goal} actions; progress shows on the tutorial card. Text and goal are editable.`
      : "The step has no counting goal; it advances by opening or closing the highlighted element. Text is editable."],
    ["Tutoriál učí klepání, combo, schopnost, Hrdinu, batoh a odemykání skutečnou hrou, ne textovou stránkou.",
     "The tutorial teaches tapping, combo, abilities, Hero, bag and unlocks through the real game, not a text page."],
  ), ["Pořadí kroku", "Step order"], ["Cíl kroku", "Step goal"]);
}

function roadmapDetail(item: CatalogItem): WikiDetail {
  const statusCs = item.value >= 2 ? "hotovo" : item.value >= 1 ? "aktuální verze" : "plánováno";
  const statusEn = item.value >= 2 ? "done" : item.value >= 1 ? "current version" : "planned";
  const listCs = points(item, "cs").join(" ");
  const listEn = points(item, "en").join(" ");
  return detail(sections(
    [`${item.nameCs}: ${listCs}`, `${item.nameEn}: ${listEn}`],
    [`Záznam plánu vývoje se stavem ${statusCs}. Plán najdeš ve Více → Plán vývoje a na webu hry v záložce Verze a plán.`,
     `A development-plan entry with status ${statusEn}. Find the plan in More → Development plan and on the website Version & plan tab.`],
    ["Plán je informace pro hráče, ne odemykatelný prvek. Hotové verze popisuje changelog CZ/EN.",
     "The plan is player information, not an unlockable element. Finished versions are described by the CS/EN changelog."],
    ["Hodnota v editoru je stav: 0 plánováno, 1 aktuální, 2 hotovo. Položky verze jdou přepsat v editoru.",
     "The editor value is status: 0 planned, 1 current, 2 done. Version items are editable."],
    ["Aktuální verze 1.1.0 přináší combo klikání, trvalá vylepšení a úplný web s průvodcem a wiki.",
     "Current version 1.1.0 brings combo tapping, permanent upgrades and the complete website with guide and wiki."],
  ), ["Stav (0/1/2)", "Status (0/1/2)"], ["Nepoužito", "Unused"]);
}

function eventDetail(item: CatalogItem): WikiDetail {
  const weekly = WEEKLY_EVENTS.find((e) => e.id === item.id);
  const seasonal = SEASONAL_EVENTS.find((e) => e.id === item.id);
  const monthsCs = seasonal ? seasonal.months.join(", ") : "";
  return detail(sections(
    [desc(item, "cs"), desc(item, "en")],
    [weekly
      ? "Týdenní událost rotuje podle ISO týdne v pořadí Trh ozvěn → Lov elit → Dvojnásobný prach → Turnaj ozvěn. Body cíle získáš zabíjením, věží, výzvami, expedicemi a denní výzvou; odměnu vyzvedneš v kalendáři."
      : `Sezónní událost běží v měsících ${monthsCs} jako pasivní bonus celé sezóny a sčítá se s týdenní událostí.`,
     weekly
      ? "The weekly event rotates by ISO week in order Echo Market → Elite Hunt → Double Dust → Echo Tournament. Goal points come from kills, tower, challenges, expeditions and the daily challenge; claim the reward in the calendar."
      : `The seasonal event runs in months ${monthsCs} as a passive season bonus and stacks with the weekly event.`],
    ["Kalendář událostí se odemkne dosažením zóny 2. Událost platí automaticky podle data; mimo hru se žádné body ani odměny nedopočítávají.",
     "The event calendar unlocks at zone 2. The event applies automatically by date; away from the game no points or rewards are caught up."],
    [weekly
      ? `Síla efektu ${decCs(item.value)}, týdenní cíl ${num(item.value2)} bodů. Odměna škáluje s nejvyšší zónou a obsahuje zlato, prach, krystaly a vejce.`
      : `Síla bonusu ${pct(item.value)}. Sezóny: zima XP, jaro zlato, léto štěstí na loot, podzim nabíjení comba.`,
     weekly
      ? `Effect strength ${decEn(item.value)}, weekly goal ${num(item.value2)} points. The reward scales with highest zone and includes gold, dust, crystals and an egg.`
      : `Bonus strength ${pctEn(item.value)}. Seasons: winter XP, spring gold, summer loot luck, autumn combo charging.`],
    [item.id === "autumnHarvest"
      ? "Podzimní nabíjení comba stackuje s Bardem, opálem a combo polem; strop za klepnutí drží editor."
      : "Událost využij k tomu, co právě potřebuješ: nákupy, elity a vejce, prach, nebo střepy ozvěn.",
     item.id === "autumnHarvest"
      ? "Autumn combo charging stacks with Bard, opal and combo field; the per-tap cap still applies."
      : "Use the event for what you need now: shopping, elites and eggs, dust, or echo shards."],
  ), ["Síla efektu", "Effect strength"], [weekly ? "Týdenní cíl bodů" : "Nepoužito", weekly ? "Weekly point goal" : "Unused"]);
}

function factionDetail(item: CatalogItem): WikiDetail {
  const def = FACTION_DEFS.find((f) => f.id === item.id);
  const zoneDef = def ? ZONE_DEFS[def.zone - 1] : undefined;
  const pet = def ? PET_DEFS.find((p) => p.zone === def.zone) : undefined;
  return detail(sections(
    [`${desc(item, "cs")} Frakce zóny ${def?.zone ?? ""} (${zoneDef?.cs ?? ""}) s praporem, hodnostmi a frakčním obchodem.`,
     `${desc(item, "en")} Faction of zone ${def?.zone ?? ""} (${zoneDef?.en ?? ""}) with a banner, ranks and a faction shop.`],
    ["Zabíjením v zóně získáváš reputaci; elita a boss dávají víc. Hodnosti Cizinec → Známý → Přítel → Šampion → Legenda dávají bonus v zóně a odemykají nabídky obchodu.",
     "Kills in the zone earn reputation; elites and bosses grant more. Ranks Stranger → Known → Friend → Champion → Legend grant a zone bonus and unlock shop offers."],
    [`Frakce se odemknou dosažením zóny 2; reputaci sbíráš v zóně ${def?.zone ?? ""}. Vejce mazlíčka ${pet?.cs ?? ""} koupíš od hodnosti Šampion.`,
     `Factions unlock at zone 2; earn reputation in zone ${def?.zone ?? ""}. The ${pet?.en ?? ""} egg sells from Champion rank.`],
    [`Reputace za běžné zabití ${num(item.value)}, bonus za hodnost ${pct(item.value2)} poškození a zlata v zóně. Prahy hodností: ${FACTION_RANKS.map((r) => r.need).join(", ")}.`,
     `Reputation per normal kill ${num(item.value)}, rank bonus ${pctEn(item.value2)} damage and gold in the zone. Rank thresholds: ${FACTION_RANKS.map((r) => r.need).join(", ")}.`],
    ["Od hodnosti Šampion boss zóny častěji upouští legendární loot. Lov elit reputaci i šanci na vejce zdvojnásobí.",
     "From Champion rank the zone boss drops legendary loot more often. Elite Hunt doubles reputation and egg chance."],
  ), ["Reputace za zabití", "Reputation per kill"], ["Bonus za hodnost", "Rank bonus"]);
}

function factionOfferDetail(item: CatalogItem): WikiDetail {
  const def = FACTION_OFFERS.find((o) => o.id === item.id);
  const rank = FACTION_RANKS[Math.round(item.value2)];
  return detail(sections(
    [desc(item, "cs"), desc(item, "en")],
    ["Nabídku koupíš ve frakčním obchodě zvolené zóny za zlato. Cena škáluje s nejvyšší dosaženou zónou a Trh ozvěn dává slevu 25 %.",
     "Buy the offer in a chosen zone's faction shop for gold. Price scales with highest zone and Echo Market gives 25% off."],
    [`Potřebuješ hodnost ${rank?.cs ?? ""} u frakce zóny. Reputaci získáš zabíjením v té zóně.`,
     `You need ${rank?.en ?? ""} rank with the zone faction. Earn reputation by kills in that zone.`],
    [`Základní cena ${num(item.value)} zlata × 2,5^(nejvyšší zóna−1), potřebná hodnost ${num(item.value2)}. ${def?.id === "faction-chest" ? "Truhla dá legendární předmět síly nejvyšší zóny." : ""}`,
     `Base price ${num(item.value)} gold × 2.5^(highest zone−1), required rank ${num(item.value2)}. ${def?.id === "faction-chest" ? "The chest grants a legendary item at highest-zone power." : ""}`],
    ["Frakční prach a krystal jsou levnější než v obchodě; vejce je jistá cesta k mazlíčkovi zóny.",
     "Faction dust and crystal are cheaper than in the shop; the egg is a sure path to the zone pet."],
  ), ["Základní cena (zlato)", "Base price (gold)"], ["Potřebná hodnost", "Required rank"]);
}

function petDetail(item: CatalogItem): WikiDetail {
  const def = PET_DEFS.find((p) => p.id === item.id);
  const zoneDef = def ? ZONE_DEFS[def.zone - 1] : undefined;
  return detail(sections(
    [`${desc(item, "cs")} Aktivní mazlíček bojuje po boku hrdiny na vlastním timeru, má vlastní FX efekt a pasivku: ${def?.passiveCs ?? ""}.`,
     `${desc(item, "en")} Your active pet fights beside the hero on its own timer, has its own FX effect and passive: ${def?.passiveEn ?? ""}.`],
    ["Jednoho mazlíčka máš aktivního v aréně; další čekají v panelu Mazlíčci. Úroveň zvyšuje poškození i pasivku, duplicitní vejce přidá úroveň a vylepšení stojí prach.",
     "One pet is active in the arena; others wait in the Pets panel. Level raises damage and passive, a duplicate egg adds a level and upgrades cost dust."],
    [`Vejce padá z bosse a elit zóny ${def?.zone ?? ""} (${zoneDef?.cs ?? ""}), koupíš ho u frakce od hodnosti Šampion a získáš z týdenní události. Mazlíčci se odemknou od zóny 3.`,
     `The egg drops from the zone ${def?.zone ?? ""} (${zoneDef?.en ?? ""}) boss and elites, sells at the faction from Champion rank and comes from the weekly event. Pets unlock from zone 3.`],
    [`Zásah ${pct(item.value)} poškození hrdiny každých ${decCs(item.value2, 1)} s; každá úroveň navíc +12 % poškození mazlíčka. Pasivka za úroveň: ${def?.passiveCs ?? ""}. Cena vylepšení prachu roste ×1,55 za úroveň.`,
     `Hit ${pctEn(item.value)} of hero damage every ${decEn(item.value2, 1)}s; each level adds +12% pet damage. Passive per level: ${def?.passiveEn ?? ""}. Dust upgrade cost grows ×1.55 per level.`],
    [def?.passive === "combo"
      ? "Bažinná žába zrychluje nabíjení comba; stackuje s Bardem, opálem a combo polem."
      : def?.passive === "click"
        ? "Hvězdná medúza posiluje klepnutí; násobí se combo levelem až ×10."
        : "Mazlíčka vol podle pasivky, kterou právě potřebuješ; poškození roste s hrdinou.",
     def?.passive === "combo"
      ? "Swamp Frog speeds combo charging; it stacks with Bard, opal and combo field."
      : def?.passive === "click"
        ? "Star Jellyfish empowers taps; multiplied by combo level up to ×10."
        : "Pick the pet by the passive you need now; its damage grows with the hero."],
  ), ["Podíl poškození hrdiny", "Hero damage fraction"], ["Interval útoku (s)", "Attack interval (s)"]);
}

function eggDetail(item: CatalogItem): WikiDetail {
  const petId = item.id.replace(/^egg-/, "");
  const pet = PET_DEFS.find((p) => p.id === petId);
  return detail(sections(
    [`Vejce mazlíčka ${pet?.cs ?? item.nameCs} ze zóny ${num(item.value2)}. Vylíhne se v panelu Mazlíčci; duplicitní vejce přidá mazlíčkovi úroveň.`,
     `Egg of ${pet?.en ?? item.nameEn} from zone ${num(item.value2)}. Hatch it in the Pets panel; a duplicate egg adds a pet level.`],
    ["Vejce čeká v panelu Mazlíčci, dokud ho nevylíhneš. Nový mazlíček se přidá do sbírky a můžeš ho nastavit jako aktivního.",
     "The egg waits in the Pets panel until hatched. A new pet joins the collection and can be set active."],
    [`Padá z bosse zóny ${num(item.value2)} a elit, koupíš ho u frakce zóny od hodnosti Šampion, získáš z týdenní události a expedic.`,
     `Drops from the zone ${num(item.value2)} boss and elites, sells at the zone faction from Champion rank, and comes from the weekly event and expeditions.`],
    [`Šance bosse ${pct(item.value)}; elita má 40 % této šance a Lov elit šanci zdvojnásobí.`,
     `Boss chance ${pctEn(item.value)}; an elite has 40% of that chance and Elite Hunt doubles it.`],
    ["Vejce z události a frakce je jistější než farmení bosse. Aktivní mazlíček pomáhá v aréně, ale combo neplní.",
     "Event and faction eggs are surer than boss farming. The active pet helps in the arena but does not fill combo."],
  ), ["Šance bosse na vejce", "Boss egg chance"], ["Zóna mazlíčka", "Pet zone"]);
}

function dawnTreeDetail(item: CatalogItem): WikiDetail {
  const def = DAWN_NODES.find((n) => n.id === item.id);
  const branch = DAWN_BRANCHES.find((b) => b.id === def?.branch);
  const order = def ? DAWN_NODES.filter((n) => n.branch === def.branch)
    .findIndex((n) => n.id === def.id) + 1 : 1;
  return detail(sections(
    [`${desc(item, "cs")} Uzel ${order} větve ${branch?.cs ?? ""} stromu úsvitu; bonus platí napořád.`,
     `${desc(item, "en")} Node ${order} of the ${branch?.en ?? ""} Dawn Tree branch; the bonus lasts forever.`],
    ["Uzly se kupují postupně v rámci větve za úsvitné krystaly v panelu Rozbřesku. Strom se neresetuje žádnou vrstvou.",
     "Nodes are bought in branch order for dawn crystals in the Daybreak panel. No layer resets the tree."],
    ["Úsvitné krystaly získáš Rozbřeskem po Zatmění s aspoň 5 slunečními jádry a z expedic.",
     "Dawn crystals come from Daybreak after Eclipse with at least 5 solar cores, and from expeditions."],
    [`Cena ${num(item.value)} úsvitných krystalů, velikost bonusu ${pct(item.value2)}${def?.stat === "crit" || def?.stat === "luck" ? " v absolutních bodech" : ""}.`,
     `Cost ${num(item.value)} dawn crystals, bonus size ${pctEn(item.value2)}${def?.stat === "crit" || def?.stat === "luck" ? " in absolute points" : ""}.`],
    [def?.stat === "combo"
      ? "Kombo rozbřesku stackuje s Bardem, opálem, setem ozvěn a Kladivem comba."
      : "Větev Světlo posiluje hrdinu a ultimátku, Ozvěny družinu a combo, Výpravy expedice, loot a sety.",
     def?.stat === "combo"
      ? "Daybreak Combo stacks with Bard, opal, Echo Set and Hammer of Combo."
      : "Light empowers hero and ultimate, Echoes party and combo, Voyages expeditions, loot and sets."],
  ), ["Cena (úsvitné krystaly)", "Cost (dawn crystals)"], ["Velikost bonusu", "Bonus size"]);
}

function expeditionDetail(item: CatalogItem): WikiDetail {
  const def = EXPEDITIONS.find((e) => e.id === item.id);
  return detail(sections(
    [desc(item, "cs"), desc(item, "en")],
    ["Pošli 1–4 ozvěny; mezitím nebojují v aréně a support aura se nepočítá. Max 2 expedice najednou. Čas ubíhá jen aktivním hraním v popředí; mimo hru stojí a odměna počká k vyzvednutí. Předčasné stažení dá poměrnou odměnu.",
     "Send 1–4 echoes; meanwhile they do not fight in the arena and support aura does not count. Max 2 expeditions at once. Time passes only during active foreground play; away from the game it pauses and the reward waits. Early recall pays proportionally."],
    [`Expedice se odemknou po prvním prestige; tato vyžaduje nejvyšší zónu aspoň ${def?.zone ?? 3}. Potřebuješ ozvěny z prestige běhů.`,
     `Expeditions unlock after your first prestige; this one needs highest zone at least ${def?.zone ?? 3}. You need echoes from prestige runs.`],
    [`Trvání ${durationText(item.value, "cs")} aktivního hraní, násobek odměn ×${decCs(item.value2)}. Odměna roste se silou družiny a složením rolí (+12 % za každou jinou roli, +10 % za 4 ozvěny); plná odměna může dát kus setu, úsvitný krystal a vejce.`,
     `Duration ${durationText(item.value, "en")} of active play, reward multiplier ×${decEn(item.value2)}. Rewards grow with party power and role mix (+12% per distinct role, +10% for 4 echoes); full reward can grant a set piece, dawn crystal and egg.`],
    ["Neposílej celou družinu, když právě potřebuješ bossy nebo věž. Hůl poutníka a strom Výprav odměny zvyšují.",
     "Do not send the whole party when you need bosses or the tower now. Staff of the Echo Wanderer and the Voyages branch raise rewards."],
  ), ["Trvání (s aktivního hraní)", "Duration (active-play s)"], ["Násobek odměn", "Reward multiplier"]);
}

function setDetail(item: CatalogItem): WikiDetail {
  const def = ITEM_SETS.find((s) => s.id === item.id);
  const piecesCs = def?.pieces.map((p) => p.cs).join(", ") ?? "";
  const piecesEn = def?.pieces.map((p) => p.en).join(", ") ?? "";
  return detail(sections(
    [`${desc(item, "cs")} Kusy: ${piecesCs}.`, `${desc(item, "en")} Pieces: ${piecesEn}.`],
    ["Bonus za 2 nasazené kusy a další bonus za 4 kusy platí jen s kusy na postavě. Album ukazuje nalezené a nasazené kusy.",
     "The 2-piece bonus and extra 4-piece bonus apply only with pieces equipped. The album shows found and equipped pieces."],
    ["Kusy padají od zóny 4 z epického a lepšího lootu elit a bossů, z věže a expedic. Sety se odemknou od zóny 4.",
     "Pieces drop from zone 4 on epic-and-better elite and boss loot, from the tower and expeditions. Sets unlock from zone 4."],
    [`2 kusy: ${def?.bonus2.cs ?? ""} (${pct(item.value)}). 4 kusy: ${def?.bonus4.cs ?? ""} (${pct(item.value2)}). Kovář setů ve stromu úsvitu bonusy zesílí o 50 %.`,
     `2 pieces: ${def?.bonus2.en ?? ""} (${pctEn(item.value)}). 4 pieces: ${def?.bonus4.en ?? ""} (${pctEn(item.value2)}). Set Smith in the Dawn Tree strengthens bonuses by 50%.`],
    [item.id === "set-echo"
      ? "Set ozvěn je combo set: 4 kusy zrychlí nabíjení comba o 50 %."
      : item.id === "set-storm"
        ? "Set bouře je clicker set: krit a +60 % síly kliku násobí combo."
        : "Dva kusy dvou setů často porazí slabý čtvrtý kus; porovnávej i affixy.",
     item.id === "set-echo"
      ? "Echo Set is the combo set: 4 pieces speed combo charging by 50%."
      : item.id === "set-storm"
        ? "Storm Set is the clicker set: crit and +60% click power multiply combo."
        : "Two pieces of two sets often beat a weak fourth piece; compare affixes too."],
  ), ["Bonus za 2 kusy", "2-piece bonus"], ["Bonus za 4 kusy", "4-piece bonus"]);
}

function setPieceDetail(item: CatalogItem): WikiDetail {
  let owner = ITEM_SETS.find((s) => s.pieces.some((p) => p.id === item.id));
  const piece = owner?.pieces.find((p) => p.id === item.id);
  if (!owner) owner = ITEM_SETS[0];
  return detail(sections(
    [`Kus setu ${owner?.cs ?? ""} do slotu ${piece ? slotLabel(piece.slot, "cs") : ""}. Nasazený počítá do bonusu za 2 a 4 kusy a zapisuje se do alba setů.`,
     `A ${owner?.en ?? ""} piece for the ${piece ? slotLabel(piece.slot, "en") : ""} slot. Equipped it counts toward 2- and 4-piece bonuses and enters the set album.`],
    ["Kus se chová jako běžný loot: drag & drop na postavu, vylepšení +0 až +10, překování affixů a porovnání v detailu. Stejný asset je v batohu i na postavě.",
     "The piece behaves like normal loot: drag & drop onto the character, +0 to +10 upgrades, affix reforging and detail comparison. The same asset shows in bag and on character."],
    ["Padá od zóny 4 z epického a lepšího lootu elit a bossů, z věže a expedic; šance na kus setu je 16 % u způsobilého lootu.",
     "Drops from zone 4 on epic-and-better elite and boss loot, from the tower and expeditions; set-piece chance is 16% on eligible loot."],
    [`Síla kusu ×${decCs(item.value)} proti běžnému lootu, rarita aspoň epická. Set: 2 kusy ${owner?.bonus2.cs ?? ""}; 4 kusy ${owner?.bonus4.cs ?? ""}.`,
     `Piece power ×${decEn(item.value)} versus normal loot, rarity at least epic. Set: 2 pieces ${owner?.bonus2.en ?? ""}; 4 pieces ${owner?.bonus4.en ?? ""}.`],
    ["Za 12 kusů setů v albu získáš titul Sběratel setů. Kovář setů bonusy zesílí o 50 %.",
     "Twelve set pieces in the album earn the Set Collector title. Set Smith strengthens bonuses by 50%."],
  ), ["Násobič síly kusu", "Piece power multiplier"], ["Nepoužito", "Unused"]);
}

function legendaryDetail(item: CatalogItem): WikiDetail {
  const def = LEGENDARY_WEAPONS.find((w) => w.id === item.id);
  return detail(sections(
    [`${desc(item, "cs")} Unikátní efekt nasazené zbraně: ${def?.effect.cs ?? ""}. Vlastní asset i FX efekt útoku.`,
     `${desc(item, "en")} Equipped unique effect: ${def?.effect.en ?? ""}. Its own asset and attack FX effect.`],
    ["Misi sleduješ v albu; po splnění si zbraň tamtéž vyzvedneš. Efekt platí jen nasazený a zbraň nejde rozebrat ani trvale ztratit.",
     "Track the mission in the album; claim the weapon there once complete. The effect applies only while equipped and the weapon cannot be salvaged or permanently lost."],
    [`Legendární zbraně se odemknou od zóny 6. Mise: ${def?.missionCs ?? ""}`,
     `Legendary weapons unlock from zone 6. Mission: ${def?.missionEn ?? ""}`],
    [`Cíl mise ${num(item.value)}, násobič síly ×${decCs(item.value2)}. Zbraň má legendární raritu a 3 affixy; síla škáluje s nejvyšší zónou.`,
     `Mission target ${num(item.value)}, power multiplier ×${decEn(item.value2)}. The weapon has legendary rarity and 3 affixes; power scales with highest zone.`],
    [item.id === "leg-stormhammer"
      ? "Kladivo comba je clicker legenda: mise počítá povýšení comba a efekt zrychlí nabíjení o 80 %."
      : "Legendární zbraň mění typ zbraně, takže může změnit třídu podle gemu; zkontroluj kombinaci před nasazením.",
     item.id === "leg-stormhammer"
      ? "Hammer of Combo is the clicker legend: its mission counts combo level-ups and its effect speeds charging by 80%."
      : "A legendary weapon changes weapon type, so it can change class by gem; check the combo before equipping."],
  ), ["Cíl mise", "Mission target"], ["Násobič síly", "Power multiplier"]);
}

const GEM_BONUS: Record<string, Pair> = {
  hp: ["životy podle síly gemu", "health from gem power"],
  luck: ["+0,04 štěstí na loot", "+0.04 loot luck"],
  crit: ["+3 procentní body kritické šance", "+3 percentage points of crit chance"],
  regen: ["+0,4 % max. životů regenerace za sekundu", "+0.4% max-health regeneration per second"],
  spd: ["+4 % rychlosti útoku", "+4% attack speed"],
  echo: ["ozvěny ×1,08", "echoes ×1.08"],
  combo: ["nabíjení comba ×1,15 při klepání", "combo charging ×1.15 while tapping"],
  gold: ["+6 % zlata", "+6% gold"],
};

function gemDetail(item: CatalogItem): WikiDetail {
  const def = GEM_DEFS.find((g) => g.id === item.id);
  const bonus = GEM_BONUS[def?.stat ?? ""] ?? ["bonus rodiny gemu", "gem family bonus"];
  return detail(sections(
    [`${desc(item, "cs")} Bonus rodiny: ${bonus[0]}.`, `${desc(item, "en")} Family bonus: ${bonus[1]}.`],
    ["Gem se nasazuje do slotu gemu a vizuálně sedí v patici zbraně. Kombinace typu zbraně a rodiny gemu určuje třídu a sadu 4 schopností; změna gemu třídu okamžitě změní.",
     "The gem equips in the gem slot and visually sits in the weapon socket. Weapon type plus gem family set the class and its 4 abilities; changing the gem changes class instantly."],
    ["Gemy padají jako loot, koupíš náhodný gem v obchodě a startovní gem dostaneš s třídou při startu a prestige.",
     "Gems drop as loot, a random gem sells in the shop and a starter gem comes with your class at start and prestige."],
    [`Relativní základ ×${decCs(item.value)}, index rodiny ${num(item.value2)}. Stupeň gemu 1–5: každý stupeň nad 1 přidá +6 % poškození, sokety zbraně bonus zesilují.`,
     `Base factor ×${decEn(item.value)}, family index ${num(item.value2)}. Gem tier 1–5: each tier above 1 adds +6% damage, weapon sockets amplify the bonus.`],
    [def?.stat === "combo"
      ? "Opál je combo gem: s lukem dává Barda comba a nabíjení stackuje s holí, kladivem a setem ozvěn."
      : "Rodinu gemu vol podle třídy, kterou chceš hrát, a bonusu, který build potřebuje.",
     def?.stat === "combo"
      ? "Opal is the combo gem: with a bow it gives Combo Bard and charging stacks with staff, hammer and Echo Set."
      : "Pick the gem family by the class you want to play and the bonus your build needs."],
  ), ["Relativní základ", "Base factor"], ["Index rodiny gemu", "Gem family index"]);
}

function heroGeneratorDetail(item: CatalogItem): WikiDetail {
  const group = item.id.split("-")[0] ?? "";
  const groupCs = group === "body" ? "stavbu těla" : group === "skin" ? "tón pleti"
    : group === "hair" ? "účes" : group === "hairColor" ? "barvu vlasů"
      : group === "face" ? "obličej" : "akcent oděvu";
  const groupEn = group === "body" ? "body build" : group === "skin" ? "skin tone"
    : group === "hair" ? "hairstyle" : group === "hairColor" ? "hair color"
      : group === "face" ? "face" : "outfit accent";
  return detail(sections(
    [`Volba generátoru základní postavy: ${groupCs}. Základní postava nemá equip; vše další jsou vrstvy nasazeného lootu.`,
     `Base character generator choice: ${groupEn}. The base character wears no gear; everything else is equipped-loot layers.`],
    ["Vzhled zvolíš při prvním spuštění a kdykoli změníš v panelu Hrdina i v nastavení. Volby se ukládají hned a nemění čísla boje.",
     "Choose the look at first start and change it anytime in the Hero panel and settings. Choices save immediately and change no combat numbers."],
    ["Dostupné od začátku hry; náhodný vzhled nabídne generátor jedním klepnutím.",
     "Available from the start; the generator offers a random look in one tap."],
    [`Index volby ${num(item.value)}. Generátor má 3 těla, 6 tónů pleti, 6 účesů, 8 barev vlasů, 4 obličeje a 8 akcentů.`,
     `Choice index ${num(item.value)}. The generator has 3 bodies, 6 skin tones, 6 hairstyles, 8 hair colors, 4 faces and 8 accents.`],
    ["Helma překryje vlasy a zbroj oděv; ozvěny mají vlastní vzhled odvozený z minulých běhů.",
     "A helm covers hair and armor covers outfit; echoes have their own look derived from past runs."],
  ), ["Index volby", "Choice index"], ["Nepoužito", "Unused"]);
}

function equipLayerDetail(item: CatalogItem): WikiDetail {
  const slot = item.id.replace(/^layer-/, "");
  return detail(sections(
    [`Vrstva equipu ${slotLabel(slot, "cs")}: nasazený předmět se kreslí na základní postavě v aréně, inventáři i panelu Hrdiny.`,
     `${slotLabel(slot, "en")} equipment layer: the equipped item is drawn on the base character in the arena, inventory and Hero panel.`],
    ["Stejný asset podle typu, rarity a seedu vidíš v batohu, jako loot na zemi i nasazený na postavě. Pořadí vrstev drží postavu čitelnou proti zemi.",
     "The same asset by type, rarity and seed shows in the bag, as loot on the ground and worn on the character. Layer order keeps the character readable against the ground."],
    ["Vrstva se ukáže nasazením kusu daného slotu; prázdný slot ukazuje základní postavu.",
     "The layer shows when a piece of that slot is equipped; an empty slot shows the base character."],
    [`Pořadí vrstvy ${num(item.value)} z 10 slotů. Vrstva nemění čísla; statistiky dává samotný předmět a jeho affixy.`,
     `Layer order ${num(item.value)} of 10 slots. The layer changes no numbers; stats come from the item and its affixes.`],
    ["Zbraň s gemem v patici a plášť za tělem jsou nejviditelnější vrstvy; rarita mění lem a záři assetu.",
     "The weapon with socketed gem and the cloak behind the body are the most visible layers; rarity changes asset trim and glow."],
  ), ["Pořadí vrstvy", "Layer order"], ["Nepoužito", "Unused"]);
}

function classComboDetail(item: CatalogItem): WikiDetail {
  const m = /^combo-(\d+)-(\d+)$/.exec(item.id);
  const weaponIdx = Number(m?.[1] ?? item.value);
  const gemIdx = Number(m?.[2] ?? item.value2);
  const gem = GEM_DEFS[gemIdx];
  const canonical = desc(item, "cs").includes("Kanonická");
  return detail(sections(
    [`Kombinace ${WEAPON_TYPE_NAMES.cs[weaponIdx] ?? ""} + ${gem?.cs ?? ""} určuje třídu a její sadu 4 schopností.${canonical ? " Jde o kanonickou kombinaci třídy." : ""}`,
     `The ${WEAPON_TYPE_NAMES.en[weaponIdx] ?? ""} + ${gem?.en ?? ""} combo sets the class and its set of 4 abilities.${canonical ? " This is the class's canonical combo." : ""}`],
    ["Nasaď zbraň daného typu a gem dané rodiny; třída, schopnosti a ultimátka se přepnou okamžitě. Objevené kombinace se zapisují u hrdiny.",
     "Equip a weapon of that type and a gem of that family; class, abilities and ultimate switch instantly. Discovered combos are recorded on the hero."],
    ["Zbraň a gem získáš z lootu, obchodu a startovní kombinace třídy. Zamčené třídy Zatmění a Rozbřesku se odemknou příslušnou vrstvou.",
     "Weapon and gem come from loot, the shop and the class starter combo. Locked Eclipse and Daybreak classes unlock with their layer."],
    [`48 kombinací z 6 typů zbraní a 8 rodin gemů. Typ zbraně drží interval a druh útoku, gem bonus rodiny; třída drží základní poškození, životy a krit.`,
     `48 combos from 6 weapon types and 8 gem families. Weapon type holds interval and attack kind, gem the family bonus; class holds base damage, health and crit.`],
    ["Auto-equip typ zbraně ani rodinu gemu nemění, aby ti bez varování nezměnil třídu. Kombinaci měň vědomě podle rolí družiny.",
     "Auto-equip never changes weapon type or gem family, so it cannot silently change your class. Change combos deliberately by party roles."],
  ), ["Index typu zbraně", "Weapon type index"], ["Index rodiny gemu", "Gem family index"]);
}

function weaponDetail(item: CatalogItem): WikiDetail {
  const id = item.id.replace(/^weapon-/, "");
  const def = WEAPON_ATTACKS.find((w) => w.id === id);
  const intervalFactor = [1.0, 1.12, 1.08, 0.92, 0.84, 1.18][
    WEAPON_ATTACKS.findIndex((w) => w.id === id)] ?? 1;
  return detail(sections(
    [desc(item, "cs"), desc(item, "en")],
    [`Druh útoku ${def?.kindCs ?? ""} má vlastní pohyb, FX efekt i kritickou variantu a zvuk. Typ zbraně spolu s gemem určuje třídu; interval útoku násobí faktor ${decCs(intervalFactor)} a základní interval drží 2,5–4,0 s.`,
     `The ${def?.kindEn ?? ""} attack kind has its own motion, FX effect, crit variant and sound. Weapon type with the gem sets class; attack interval multiplies by factor ${decEn(intervalFactor)} and the base interval stays 2.5–4.0s.`],
    ["Zbraně padají jako loot, startovní zbraň dostaneš s třídou a legendární zbraně si vyzvedneš v albu po misi.",
     "Weapons drop as loot, a starter weapon comes with your class and legendary weapons are claimed in the album after their mission."],
    [`Proti elitám a bossům ×${decCs(item.value)}, bonus kritické šance ${pct(item.value2)}${def?.secondHit ? `, druhý zásah za ${pct(def.secondHit)} poškození` : ""}${def?.comboCharge ? `, nabíjení comba +${pct(def.comboCharge)} při klepání` : ""}. Síla kusu škáluje se zónou a raritou.`,
     `Versus elites and bosses ×${decEn(item.value)}, crit chance bonus ${pctEn(item.value2)}${def?.secondHit ? `, second hit for ${pctEn(def.secondHit)} damage` : ""}${def?.comboCharge ? `, combo charging +${pctEn(def.comboCharge)} while tapping` : ""}. Piece power scales with zone and rarity.`],
    [id === "staff" || id === "hammer"
      ? "Hůl a kladivo jsou combo zbraně: aktivní klepání nabíjí combo bar rychleji."
      : id === "dagger"
        ? "Dýka těží z kritu a druhého zásahu; kritické trvalé vylepšení ji posílí."
        : "Typ zbraně vol podle třídy z kombinace s gemem a podle bossů, které právě řešíš.",
     id === "staff" || id === "hammer"
      ? "Staff and hammer are combo weapons: active tapping charges the combo bar faster."
      : id === "dagger"
        ? "Dagger profits from crit and its second hit; crit permanent upgrades empower it."
        : "Pick weapon type by the class from its gem combo and by the bosses you currently face."],
  ), ["Násobič proti elitám/bossům", "Elite/boss multiplier"], ["Bonus kritické šance", "Crit chance bonus"]);
}

function weaponProgressionDetail(item: CatalogItem): WikiDetail {
  const isEvolution = item.id.startsWith("evolution-");
  return detail(sections(
    [desc(item, "cs"), desc(item, "en")],
    [isEvolution
      ? "Evoluce nastane automaticky dosažením úrovně zbraně; změní vzhled, přidá poškození a od runové formy i soket pro gem."
      : "Progrese běží automaticky bojem s nasazenou zbraní a ukládá se do savu; prestige ji nemaže.",
     isEvolution
      ? "Evolution happens automatically at the weapon level; it changes look, adds damage and, from runed form, a gem socket."
      : "Progression runs automatically by fighting with the equipped weapon and saves with progress; prestige does not erase it."],
    ["Zbraň získává XP za zabití v ruce: běžný nepřítel 2, elita 8, boss 25. Mistrovství roste používáním druhu zbraně.",
     "The weapon gains XP for kills while wielded: normal enemy 2, elite 8, boss 25. Mastery grows by using the weapon type."],
    [item.id === "weapon-level"
      ? "Max. úroveň 40 podle 1 + odmocnina(XP/12); každá úroveň nad 1 +2 % poškození."
      : item.id === "weapon-mastery"
        ? "Mistrovství max 20; každá úroveň +1,5 % poškození a +0,2 procentního bodu kritické šance."
        : item.id === "weapon-sockets"
          ? "1 soket, +1 od epické rarity, +1 od runové evoluce; každý soket navíc zesílí bonus gemu o polovinu."
          : item.id === "combo-abilities"
            ? "48 kombinací, každá třída má 4 schopnosti a ultimátku na cooldownu."
            : `Evoluce na úrovni zbraně ${num(item.value)}, stupeň ${num(item.value2)}; každý stupeň +8 % poškození v progresním násobiči.`,
     item.id === "weapon-level"
      ? "Max level 40 by 1 + square root(XP/12); each level above 1 adds +2% damage."
      : item.id === "weapon-mastery"
        ? "Mastery max 20; each level +1.5% damage and +0.2 percentage points of crit chance."
        : item.id === "weapon-sockets"
          ? "1 socket, +1 from epic rarity, +1 from runed evolution; each extra socket strengthens the gem bonus by half."
          : item.id === "combo-abilities"
            ? "48 combos, every class has 4 abilities and an ultimate on cooldown."
            : `Evolution at weapon level ${num(item.value)}, stage ${num(item.value2)}; each stage +8% damage in the progression multiplier.`],
    ["Silná zbraň s evolucí a sokety zesílí i gem a třídu. Novou zbraň porovnej včetně úrovně, evoluce a typu, ne jen síly kusu.",
     "A strong evolved socketed weapon also empowers gem and class. Compare a new weapon including level, evolution and type, not just piece power."],
  ), ["Hodnota progrese", "Progression value"], ["Hodnota 2 progrese", "Progression value 2"]);
}

function gemProgressionDetail(item: CatalogItem): WikiDetail {
  const familyId = item.id.replace(/^gem-family-/, "");
  const gem = GEM_DEFS.find((g) => g.id === familyId);
  const bonus = GEM_BONUS[gem?.stat ?? ""] ?? ["bonus rodiny gemu", "gem family bonus"];
  return detail(sections(
    [desc(item, "cs"), desc(item, "en")],
    [item.id === "gem-merge"
      ? "V batohu sloučíš 3 gemy stejné rodiny a stupně do stupně +1; zamčený gem se nesloučí ani nespotřebuje. Sloučený gem má sílu ×1,9 a raritu podle stupně."
      : item.id === "gem-tier"
        ? "Stupeň gemu zvyšuje poškození a bonus rodiny; sokety zbraně bonus dále zesilují."
        : `Rodina ${gem?.cs ?? ""} dává bonus ${bonus[0]} a se zbraní určuje třídu.`,
     item.id === "gem-merge"
      ? "In the bag, merge 3 gems of the same family and tier into tier +1; a locked gem never merges or gets consumed. A merged gem has ×1.9 power and rarity by tier."
      : item.id === "gem-tier"
        ? "Gem tier raises damage and family bonus; weapon sockets amplify it further."
        : `The ${gem?.en ?? ""} family grants ${bonus[1]} and, with the weapon, sets class.`],
    ["Gemy padají jako loot a náhodný gem koupíš v obchodě. Slučování a stupeň se ukládají na kusu gemu.",
     "Gems drop as loot and a random gem sells in the shop. Merging and tier save on the gem piece."],
    [item.id === "gem-merge"
      ? "3 gemy → stupeň +1, max stupeň 5. Sloučení je nevratné, proto si vzácnou rodinu pro svou třídu zamkni."
      : item.id === "gem-tier"
        ? "Max stupeň 5; každý stupeň nad 1 +6 % poškození × násobič soketů."
        : `Bonus rodiny: ${bonus[0]}. Stupeň a sokety ho zesilují.`,
     item.id === "gem-merge"
      ? "3 gems → tier +1, max tier 5. Merging is irreversible, so lock a rare family for your class."
      : item.id === "gem-tier"
        ? "Max tier 5; each tier above 1 adds +6% damage × socket multiplier."
        : `Family bonus: ${bonus[1]}. Tier and sockets amplify it.`],
    [gem?.stat === "combo"
      ? "Opál vyššího stupně je jádro combo buildu s Bardem a setem ozvěn."
      : "Gem vyššího stupně si nech pro třídu, kterou opravdu hraješ; rodina mění třídu.",
     gem?.stat === "combo"
      ? "A higher-tier opal is the core of a combo build with Bard and Echo Set."
      : "Keep a higher-tier gem for the class you actually play; family changes class."],
  ), ["Hodnota progrese", "Progression value"], ["Hodnota 2 progrese", "Progression value 2"]);
}

function musicDetail(item: CatalogItem): WikiDetail {
  const def = MUSIC_DEFS.find((m) => m.id === item.id);
  const intensityCs = def?.intensity === 2 ? "bojová" : def?.intensity === 1 ? "střední" : "klidná";
  const intensityEn = def?.intensity === 2 ? "battle" : def?.intensity === 1 ? "medium" : "calm";
  return detail(sections(
    [desc(item, "cs"), desc(item, "en")],
    [`Původní smyčka syntetizovaná přes WebAudio bez souborů; intenzita ${intensityCs}. Skladby přecházejí crossfadem podle stavu hry, otevřený panel hudbu ztlumí a skrytá hra ji pozastaví.`,
     `An original loop synthesized with WebAudio and no files; ${intensityEn} intensity. Tracks crossfade by game state, an open panel ducks music and a hidden game pauses it.`],
    ["Hraje automaticky podle obrazovky a boje. V nastavení hudbu vypneš a nastavíš hlasitost; klávesa N přepíná hudbu.",
     "Plays automatically by screen and combat. Settings toggle music and set volume; the N key toggles music."],
    [`Tempo ${num(item.value)} BPM, základní tón MIDI ${num(item.value2)}. V editoru tempo a tón přepíšeš a náhled přehraje 8 s skladby.`,
     `Tempo ${num(item.value)} BPM, root MIDI note ${num(item.value2)}. Edit tempo and root in the editor; preview plays 8s of the track.`],
    ["Hudba zóny zní každou zónu výš a rychleji; boss a vysoké combo zvednou intenzitu boje.",
     "Zone music sounds higher and faster each zone; bosses and high combo raise battle intensity."],
  ), ["Tempo (BPM)", "Tempo (BPM)"], ["Základní tón (MIDI)", "Root note (MIDI)"]);
}

function sfxDetail(item: CatalogItem): WikiDetail {
  const def = SFX_DEFS.find((s) => s.id === item.id);
  const audio = item.audio;
  return detail(sections(
    [desc(item, "cs"), desc(item, "en")],
    [`Zvuk se syntetizuje přes WebAudio a synchronizuje s dopadem akce. Vlna ${audio?.wave ?? def?.wave ?? "triangle"}, stereo ${decCs(audio?.pan ?? def?.pan ?? 0)}, ozvěna ${decCs(audio?.echo ?? def?.echo ?? 0)} a detune varianty drží zvuk živý bez opakování.`,
     `The sound is synthesized with WebAudio and synchronized to action impact. Wave ${audio?.wave ?? def?.wave ?? "triangle"}, stereo ${decEn(audio?.pan ?? def?.pan ?? 0)}, echo ${decEn(audio?.echo ?? def?.echo ?? 0)} and detune variants keep it alive without repetition.`],
    ["Spouští se herní událostí, ke které patří. V nastavení zvuky vypneš a nastavíš hlasitost; klávesa V přepíná zvuky. V editoru je náhled přehrání.",
     "Triggered by its game event. Settings toggle sounds and set volume; the V key toggles sounds. The editor has a playback preview."],
    [`Frekvence ${num(item.value)} Hz, trvání ${decCs(item.value2)} s. V editoru nastavíš vlnu, skluz, šum, stereo, ozvěnu a detune; pool hlasů a throttling brání zahlcení při klepání.`,
     `Frequency ${num(item.value)} Hz, duration ${decEn(item.value2)}s. The editor sets wave, slide, noise, stereo, echo and detune; a voice pool and throttling prevent flooding while tapping.`],
    ["Povýšení comba, ultimátka a prestige vrstvy nesou echo delay; těžké zásahy hudbu mírně ztlumí, aby dopad vynikl.",
     "Combo level-up, ultimate and prestige layers carry echo delay; heavy hits duck music slightly so impact stands out."],
  ), ["Frekvence (Hz)", "Frequency (Hz)"], ["Trvání (s)", "Duration (s)"]);
}

function webDetail(item: CatalogItem): WikiDetail {
  const kindCs = item.value2 === 0 ? "úvod webu" : item.value2 === 1 ? "popis funkce hry" : "návod";
  const kindEn = item.value2 === 0 ? "website intro" : item.value2 === 1 ? "game feature description" : "guide";
  const listCs = points(item, "cs").join(" ");
  const listEn = points(item, "en").join(" ");
  return detail(sections(
    [`${desc(item, "cs")} ${listCs}`.trim(), `${desc(item, "en")} ${listEn}`.trim()],
    [`Záznam webu hry (${kindCs}) se zobrazuje na přehledu nebo v návodech wiki. Stejný obsah používá statický export webu.`,
     `A game website entry (${kindEn}) shown on the overview or in wiki guides. The static website export uses the same content.`],
    ["Web a wiki najdeš ve Více → Web a wiki nebo klávesou W. Text jde přepsat v editoru (kategorie Web a wiki).",
     "Find the website and wiki in More → Website & wiki or with the W key. Text is editable (Website and wiki category)."],
    [`Pořadí zobrazení ${num(item.value)}, typ ${kindCs}. Čísla v textu odpovídají aktuálním pravidlům 1.1.0: žádný offline progres, combo do ×10 a trvalá vylepšení z levelů.`,
     `Display order ${num(item.value)}, type ${kindEn}. Numbers in the text match current 1.1.0 rules: no offline progress, combo to ×10 and permanent level-up upgrades.`],
    ["Z návodu přejdi do wiki detailu konkrétního prvku pro čísla, získání a synergie.",
     "From a guide, open the wiki detail of a specific element for numbers, obtaining and synergies."],
  ), ["Pořadí zobrazení", "Display order"], ["Typ (0/1/2)", "Type (0/1/2)"]);
}

function recordDetail(item: CatalogItem): WikiDetail {
  const id = item.id.replace(/^record-/, "");
  return detail(sections(
    [desc(item, "cs"), desc(item, "en")],
    [item.value2 >= 1
      ? "Rekord se ukazuje mezi tvými rekordy a v žebříčku na webu hry. Ukládají se vždy jen nejlepší hodnoty, takže odeslání rekord nikdy nesníží."
      : "Rekord se ukazuje mezi tvými rekordy na webu hry. Ukládají se vždy jen nejlepší hodnoty, takže odeslání rekord nikdy nesníží.",
     item.value2 >= 1
      ? "The record shows among your records and in a website leaderboard. Only best values are kept, so submitting never lowers a record."
      : "The record shows among your records on the game website. Only best values are kept, so submitting never lowers a record."],
    ["Rekord vzniká hraním; web a wiki najdeš ve Více nebo klávesou W. Jméno hrdiny pro web nastavíš na záložce Rekordy.",
     "The record comes from playing; find the website and wiki in More or with the W key. Set your hero name for the website on the Records tab."],
    [id === "bestCombo"
      ? "Nejlepší combo level je 1–10; na Lv 10 dává klepnutí ×10 poškození. Online znamená heartbeat v posledních 90 sekundách."
      : `Pořadí zobrazení ${num(item.value)}; žebříček ${item.value2 >= 1 ? "ano" : "ne"}. V samostatném balíčku bez serveru jsou online a žebříčky nedostupné a ukážou se jen vlastní rekordy.`,
     id === "bestCombo"
      ? "Best combo level is 1–10; at Lv 10 tapping deals ×10 damage. Online means a heartbeat within the last 90 seconds."
      : `Display order ${num(item.value)}; leaderboard ${item.value2 >= 1 ? "yes" : "no"}. In the standalone package without a server, online and leaderboards are unavailable and only your own records show.`],
    ["Rekordy porovnávají dlouhodobý postup; komunitní součty na přehledu webu ukazují celkové zabití, prestige a nejvyšší patro.",
     "Records compare long-term progress; community totals on the website overview show total kills, prestiges and highest floor."],
  ), ["Pořadí zobrazení", "Display order"], ["Žebříček (1 = ano)", "Leaderboard (1 = yes)"]);
}


function workshopDetail(
  item: CatalogItem, kind: "core" | "mod" | "craft" | "forge",
): WikiDetail {
  const labels: Record<string, [Pair, Pair]> = {
    core: [["Základní násobič jádra", "Core base multiplier"],
      ["Základní cooldown (s)", "Core base cooldown (s)"]],
    mod: [["Síla komponenty (1 = výchozí)", "Component power (1 = default)"],
      ["Cena v esenci", "Essence cost"]],
    craft: [["Násobič úlomků a prachu", "Shard and dust multiplier"],
      ["Násobič zlata", "Gold multiplier"]],
    forge: [["Hodnota pravidla", "Rule value"],
      ["Hodnota 2 pravidla", "Rule value 2"]],
  };
  const [valueLabel, value2Label] = labels[kind]!;
  return detail(sections(
    [desc(item, "cs"), desc(item, "en")],
    ["Prvek patří do systémů 1.6.0: dílna schopností (25 jader a komponenty), kovárna (rizikové vylepšování) a crafting (recepty). Podrobnosti najdeš v systémech Dílna schopností, Kovárna a Crafting ve wiki.",
     "The element belongs to the 1.6.0 systems: Ability Workshop (25 cores and components), Forge (risky upgrading) and Crafting (recipes). Details are in the Ability Workshop, Forge and Crafting wiki systems."],
    ["Jádra a komponenty se odemykají zónami a prestige a platí se esencí z elit a bossů; úlomky pásem zón platí crafting a kovárnu. V editoru jde prvek upravit, duplikovat i smazat a změny platí hned ve hře i wiki.",
     "Cores and components unlock through zones and prestiges and are paid with essence from elites and bosses; zone-band shards pay for crafting and the forge. Edit, duplicate or delete the element in the editor; changes apply immediately in game and wiki."],
    [`Hodnota ${decCs(item.value, 4)}, hodnota 2 ${decCs(item.value2, 4)}, ID ${item.id}, druh assetu ${item.kind}.`,
     `Value ${decEn(item.value, 4)}, value 2 ${decEn(item.value2, 4)}, ID ${item.id}, asset kind ${item.kind}.`],
    ["Po úpravě ověř náhled v dílně nebo recept v craftingu a katalog si zálohuj exportem JSON. Validátor hlídá DPS rozpočet a stropy efektů.",
     "After editing, check the workshop preview or crafting recipe and back up the catalog with a JSON export. The validator guards the DPS budget and effect caps."],
  ), valueLabel, value2Label);
}

function fallbackDetail(cat: string, item: CatalogItem): WikiDetail {
  const label = CATEGORY_LABELS[cat] ?? { cs: cat, en: cat };
  return detail(sections(
    [desc(item, "cs") || `Prvek kategorie ${label.cs}.`, desc(item, "en") || `An element of the ${label.en} category.`],
    ["Prvek je uložený v katalogu hry a editor ho umí přidat, upravit, duplikovat, smazat a přiřadit mu variantu pixel assetu. Změny se projeví ve hře i wiki a postup se zachová.",
     "The element lives in a game catalog and the editor can add, edit, duplicate, delete and assign it a pixel asset variant. Changes apply in game and wiki, and progress is preserved."],
    ["Najdeš ho v editoru a ve wiki této kategorie; herní získání nebo odemčení popisuje text prvku a související systém ve wiki.",
     "Find it in the editor and in this category's wiki; obtaining or unlocking is described by the element text and the related wiki system."],
    [`Hodnota ${decCs(item.value, 4)}, hodnota 2 ${decCs(item.value2, 4)}, ID ${item.id}, druh assetu ${item.kind}.`,
     `Value ${decEn(item.value, 4)}, value 2 ${decEn(item.value2, 4)}, ID ${item.id}, asset kind ${item.kind}.`],
    ["Vlastní prvek ověř ve hře po malé změně a katalog si zálohuj exportem JSON.",
     "Check a custom element in game after a small change and back up the catalog with a JSON export."],
  ));
}

// Pravidla království (1.3.0): detaily kategorií pravidel se generují
// z rules-defs.ts, takže wiki vždy odpovídá datům hry a editoru.
function assetRuleDetail(item: CatalogItem): WikiDetail {
  const rule = ASSET_RULES.find((r) => "asset-" + r.id === item.id)
    ?? assetRuleForKind(item.kind);
  const group = ASSET_GROUPS[rule.group];
  return detail(sections(
    [desc(item, "cs"), desc(item, "en")],
    [`Skupina ${group.code} (${group.nameCs}): rámeček ${group.frameShapeCs}, barva rámu ${group.frameColor}. ${ASSET_COMMON.backgroundCs}. ${ASSET_COMMON.provenanceCs}.`,
     `Group ${group.code} (${group.nameEn}): frame ${group.frameShapeEn}, frame colour ${group.frameColor}. ${ASSET_COMMON.backgroundEn}. ${ASSET_COMMON.provenanceEn}.`],
    ["Definice platí pro každý nový asset tohoto typu; v editoru ji najdeš v kategorii Pravidla assetů a u detailu každého prvku.",
     "The definition governs every new asset of this type; find it in the editor's Asset rules category and in every element's detail."],
    [`Rozměr ${rule.sizePx}×${rule.sizePx} px, mřížka ${rule.grid}×${rule.grid}. ${assetRuleText(rule, "cs")}`,
     `Size ${rule.sizePx}×${rule.sizePx}px, grid ${rule.grid}×${rule.grid}. ${assetRuleText(rule, "en")}`],
    ["Stejný typ vždy vypadá podobně: seed mění jen variantu palety a detailů, siluetu a kódování drží definice. Předměty hranaté zlaté, UI zaoblené tyrkysové, HUD kruhové jantarové, schopnosti fialový dvojprstenec.",
     "The same type always looks similar: seed changes only palette variant and details, the definition holds silhouette and coding. Items sharp gold, UI rounded teal, HUD amber circle, abilities purple double ring."],
  ), ["Rozměr assetu (px)", "Asset size (px)"], ["Pixelová mřížka", "Pixel grid"]);
}

function abilityRuleDetail(item: CatalogItem, cats?: Catalogs): WikiDetail {
  const slotRule = ABILITY_SLOT_RULES.find((r) => r.id === item.id);
  const overrides = new Map((cats?.abilityRules ?? []).map((r) =>
    [r.id, { dpsCap: r.value, cdMax: r.value2 }]));
  const abilities = cats?.abilities ?? [];
  const invalid = abilities.filter((a) => validateAbility(a, overrides).length > 0);
  return detail(sections(
    [desc(item, "cs"), desc(item, "en")],
    [ABILITY_RULES_TEXT.templateCs, ABILITY_RULES_TEXT.templateEn],
    ["Pravidla platí pro všech 55 schopností a ultimátek i budoucí třídy; validátor v editoru označí úpravu mimo rozpočet varováním.",
     "The rules cover all 55 abilities and ultimates and future classes; the editor validator flags an out-of-budget edit with a warning."],
    [slotRule
      ? `Násobek ×${slotRule.multMin}–×${slotRule.multMax}, cooldown ${slotRule.cdMin}–${slotRule.cdMax} s, DPS strop ${item.value}. V katalogu je ${abilities.length} schopností, mimo pravidla ${invalid.length}.`
      : `V katalogu je ${abilities.length} schopností, mimo pravidla ${invalid.length}. Stropy efektů viz popis.`,
     slotRule
      ? `Multiplier ×${slotRule.multMin}–×${slotRule.multMax}, cooldown ${slotRule.cdMin}–${slotRule.cdMax}s, DPS cap ${item.value}. The catalog holds ${abilities.length} abilities, ${invalid.length} outside the rules.`
      : `The catalog holds ${abilities.length} abilities, ${invalid.length} outside the rules. Effect caps in the description.`],
    [ABILITY_RULES_TEXT.synergyCs, ABILITY_RULES_TEXT.synergyEn],
  ), ["DPS strop slotu", "Slot DPS cap"], ["Max. cooldown (s)", "Max cooldown (s)"]);
}

function spawnRuleDetail(item: CatalogItem): WikiDetail {
  const zone = Number(item.id.replace("spawn-z", "")) || 1;
  const rule = ZONE_SPAWN_RULES[Math.min(11, Math.max(0, zone - 1))]!;
  const params = item.spawn ?? rule.params;
  const sim = simulateSpawns(zone, params, 200);
  const archNames = ENEMY_ARCHETYPES.map((arch) => ({
    cs: arch, en: arch,
  }));
  const compCs = ENEMY_ARCHETYPES.map((arch, i) =>
    `${arch} ${Math.round((sim.composition[i] ?? 0) * 100)} %`).join(", ");
  const rolesCs = ENEMY_ARCHETYPES.map((arch) =>
    `${arch} (${ENEMY_ROLES[arch].roleCs})`).join(", ");
  const rolesEn = ENEMY_ARCHETYPES.map((arch) =>
    `${arch} (${ENEMY_ROLES[arch].roleEn})`).join(", ");
  return detail(sections(
    [rule.themeCs, rule.themeEn],
    [zoneCompositionText(zone, params, "cs", archNames) + " " + SPAWN_RULES_TEXT.cycleCs,
     zoneCompositionText(zone, params, "en", archNames) + " " + SPAWN_RULES_TEXT.cycleEn],
    ["Váhy, šanci speciálních nepřátel a škálování upravíš v editoru v kategorii Pravidla spawnování; změny se projeví hned ve hře.",
     "Weights, special-enemy chance and scaling are editable in the editor's Spawn rules category; changes apply in game immediately."],
    [`Simulace 200 cyklů: složení ${compCs}; elita ${sim.elitePerCycle.toFixed(1)}× a boss ${sim.bossPerCycle.toFixed(1)}× za cyklus, speciální nepřítel ${sim.specialPerCycle.toFixed(2)}× za cyklus (${Math.round(sim.specialShare * 100)} % běžných spawnů). ${SPAWN_RULES_TEXT.scalingCs}`,
     `Simulation of 200 cycles: composition ${compCs}; elite ${sim.elitePerCycle.toFixed(1)}× and boss ${sim.bossPerCycle.toFixed(1)}× per cycle, special enemy ${sim.specialPerCycle.toFixed(2)}× per cycle (${Math.round(sim.specialShare * 100)}% of normal spawns). ${SPAWN_RULES_TEXT.scalingEn}`],
    [`Role archetypů: ${rolesCs}. ${SPAWN_RULES_TEXT.specialCs} ${SPAWN_RULES_TEXT.templateCs}`,
     `Archetype roles: ${rolesEn}. ${SPAWN_RULES_TEXT.specialEn} ${SPAWN_RULES_TEXT.templateEn}`],
  ), ["Šance speciálního (%)", "Special chance (%)"],
  ["Elita po zabitích", "Elite after kills"]);
}

function actionButtonDetail(item: CatalogItem): WikiDetail {
  const isTooltip = item.id.startsWith("tooltip-");
  const actionId = item.id.replace(/^action-/, "");
  const def = ACTION_BY_ID.get(actionId);
  const tone = ACTION_TONES[item.value2] ?? "neutral";
  return detail(sections(
    [desc(item, "cs"), desc(item, "en")],
    [isTooltip
      ? "Parametr status popisků všech tlačítek. Hodnota se ořízne do bezpečného rozsahu a změna platí okamžitě v celé hře."
      : `Akční tlačítko kategorie ${def?.category ?? "system"} s tónem ${tone}. Ikona odpovídá funkci, cena na tlačítku je čip ikona + číslo a stav ukazuje odznak v rohu (zamčeno, MAX, aktivní, cooldown, nedostupné, hotovo).`,
     isTooltip
      ? "A parameter of every button status tooltip. The value is clamped to a safe range and the change applies immediately across the whole game."
      : `An action button of the ${def?.category ?? "system"} category with the ${tone} tone. The icon matches the function, the price on the button is an icon + number chip and state shows as a corner badge (locked, MAX, active, cooldown, unaffordable, done).`],
    ["Najetí myší na PC, dlouhý stisk na mobilu a fokus klávesnice ukáže status popisek s názvem, popisem, cenou a požadavky; dlouhý stisk akci neprovede. V editoru upravíš název a popisek CZ/EN, asset ikony i tón tlačítka.",
     "Mouse hover on PC, long press on mobile and keyboard focus show the status tooltip with name, description, price and requirements; a long press never performs the action. In the editor you can change the CS/EN name and tooltip, the icon asset and the button tone."],
    [isTooltip
      ? `Hodnota ${item.value}. Rozsahy: prodleva hoveru 50–1500 ms, dlouhý stisk 200–1200 ms, max. šířka 180–360 px.`
      : `Pořadí akce ${item.value}, tón ${item.value2} (${tone}; 0 neutral, 1 primary, 2 gold, 3 danger, 4 success, 5 arcane, 6 muted). Dotykový cíl aspoň 44 px, ikona čitelná na 24 px.`,
     isTooltip
      ? `Value ${item.value}. Ranges: hover delay 50–1500 ms, long press 200–1200 ms, max width 180–360 px.`
      : `Action order ${item.value}, tone ${item.value2} (${tone}; 0 neutral, 1 primary, 2 gold, 3 danger, 4 success, 5 arcane, 6 muted). Touch target at least 44 px, icon readable at 24 px.`],
    ["Jedna ikona = jedna funkce napříč hrou, editorem i wiki. Nová akce dostane vlastní ikonu podle grafického manuálu a záznam v této kategorii.",
     "One icon = one function across the game, editor and wiki. A new action gets its own icon per the graphics manual and an entry in this category."],
  ), isTooltip
    ? ["Parametr popisku (ms / px)", "Tooltip parameter (ms / px)"]
    : ["Pořadí akce", "Action order"],
  ["Tón tlačítka (0–6)", "Button tone (0–6)"]);
}

function requirementDetail(item: CatalogItem): WikiDetail {
  const kind = item.id.replace(/^requirement-/, "");
  const def = REQUIREMENT_BY_ID.get(kind as never);
  return detail(sections(
    [desc(item, "cs"), desc(item, "en")],
    ["Požadavek se zobrazuje jako čip se skutečnou ikonou materiálu/měny a číslem všude, kde se platí: splněný tyrkysově s ✓, nesplněný červeně s ✕ a chybějícím množstvím, odměna zeleně s +. Status popisek tlačítka ukazuje i kolik máš a kolik chybí.",
     "The requirement renders as a chip with the actual material/currency icon and a number everywhere payment happens: fulfilled in teal with ✓, unfulfilled in red with ✕ and the missing amount, rewards in green with +. The button status tooltip also shows how much you have and how much is missing."],
    ["V editoru v kategorii Požadavky a ceny upravíš název CZ/EN, popis i ikonu požadavku; změna se projeví okamžitě ve všech čipech a popiscích hry.",
     "In the editor's Requirements and prices category you can change the CS/EN name, description and icon; the change applies immediately to every chip and tooltip in the game."],
    [`Druh požadavku ${kind}${def ? `, barva ${def.color}` : ""}. Čip nikdy nepoužívá textový symbol měny místo ikony.`,
     `Requirement kind ${kind}${def ? `, colour ${def.color}` : ""}. The chip never uses a text currency symbol instead of the icon.`],
    ["Když je akce nedostupná, červený čip a popisek přesně řeknou, co a kolik chybí – nemusíš hádat ani hledat v panelech.",
     "When an action is unavailable, the red chip and tooltip say exactly what is missing and by how much – no guessing or hunting through panels."],
  ), ["Pořadí požadavku", "Requirement order"], ["Nepoužito", "Unused"]);
}

/**
 * Wiki detail prvku: 5 sekcí (co dělá, jak funguje, jak získat,
 * čísla a synergie) + význam editorových hodnot. `cats` jsou aktuální
 * katalogy včetně úprav z editoru; detail z nich čte názvy a hodnoty.
 */
export function wikiDetail(
  cat: string,
  item: CatalogItem,
  _cats?: Catalogs,
): WikiDetail {
  if (cat === WIKI_SYSTEM_CATEGORY) {
    const sys = WIKI_SYSTEM_DEFS.find((d) => d.id === item.id);
    if (sys) {
      return detail(sys.secs,
        ["Pořadí systému", "System order"], ["Nepoužito", "Unused"]);
    }
    return fallbackDetail(cat, item);
  }
  switch (cat) {
    case "classes": return classDetail(item);
    case "abilities": return abilityDetail(item);
    case "clickTree": return clickTreeDetail(item);
    case "talents": return talentDetail(item);
    case "comboLevels": return comboLevelDetail(item);
    case "levelUpgrades": return levelUpgradeDetail(item);
    case "zones": return zoneDetail(item);
    case "enemies": return enemyDetail(item);
    case "bosses": return bossDetail(item);
    case "items": return itemDetail(item);
    case "affixes": return affixDetail(item);
    case "heroStats": return heroStatDetail(item);
    case "rarities": return rarityDetail(item);
    case "loot": return lootDetail(item);
    case "constellation": return constellationDetail(item);
    case "achievements": return achievementDetail(item);
    case "currencies": return currencyDetail(item);
    case "texts": return textDetail(item);
    case "fx": return fxDetail(item);
    case "balance": return balanceDetail(item);
    case "towerBosses": return towerBossDetail(item);
    case "towerAffixes": return towerAffixDetail(item);
    case "echoChallenges": return echoChallengeDetail(item);
    case "echoItems": return echoItemDetail(item);
    case "titles": return titleDetail(item);
    case "unlocks": return unlockDetail(item);
    case "tutorial": return tutorialDetail(item);
    case "roadmap": return roadmapDetail(item);
    case "events": return eventDetail(item);
    case "factions": return factionDetail(item);
    case "factionOffers": return factionOfferDetail(item);
    case "pets": return petDetail(item);
    case "eggs": return eggDetail(item);
    case "dawnTree": return dawnTreeDetail(item);
    case "expeditions": return expeditionDetail(item);
    case "sets": return setDetail(item);
    case "setPieces": return setPieceDetail(item);
    case "legendaryWeapons": return legendaryDetail(item);
    case "gems": return gemDetail(item);
    case "heroGenerator": return heroGeneratorDetail(item);
    case "equipLayers": return equipLayerDetail(item);
    case "classCombos": return classComboDetail(item);
    case "weapons": return weaponDetail(item);
    case "weaponProgression": return weaponProgressionDetail(item);
    case "gemProgression": return gemProgressionDetail(item);
    case "music": return musicDetail(item);
    case "sfx": return sfxDetail(item);
    case "web": return webDetail(item);
    case "records": return recordDetail(item);
    case "assetRules": return assetRuleDetail(item);
    case "abilityRules": return abilityRuleDetail(item, _cats);
    case "spawnRules": return spawnRuleDetail(item);
    case "actionButtons": return actionButtonDetail(item);
    case "requirements": return requirementDetail(item);
    case "abilityCores": return workshopDetail(item, "core");
    case "abilityMods": return workshopDetail(item, "mod");
    case "craftRecipes": return workshopDetail(item, "craft");
    case "forgeRules": return workshopDetail(item, "forge");
    default: return fallbackDetail(cat, item);
  }
}

/** Text pro vyhledávání ve wiki: název, popis i celý detail prvku. */
export function wikiSearchText(
  cat: string,
  item: CatalogItem,
  cats?: Catalogs,
): string {
  const d = wikiDetail(cat, item, cats);
  const label = cat === WIKI_SYSTEM_CATEGORY
    ? WIKI_SYSTEM_LABEL
    : CATEGORY_LABELS[cat] ?? { cs: cat, en: cat };
  return [
    item.id, item.nameCs, item.nameEn, item.descCs, item.descEn,
    label.cs, label.en, cat,
    d.valueLabelCs, d.valueLabelEn, d.value2LabelCs, d.value2LabelEn,
    ...d.sections.flatMap((s) => [s.titleCs, s.titleEn, s.bodyCs, s.bodyEn]),
  ].join(" ").toLowerCase();
}
