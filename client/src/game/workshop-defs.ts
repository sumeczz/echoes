// Dílna schopností, kovárna a crafting (1.6.0 „Dílna schopností“).
//
// Tři záměrně odlišné systémy:
// 1) KOVÁRNA (vylepšování předmětů): +0..+10, šance na úspěch,
//    riziko poklesu od +5 a placená ochrana krystaly. Platí se
//    magickým prachem + úlomky zóny původu předmětu.
// 2) CRAFTING (výroba): recept = slot + cílová zóna, suroviny jsou
//    úlomky z příslušného pásma zón + zlato + prach. Kvalita
//    ingrediencí (běžná/vzácná/epická) určuje šance na vzácnost
//    výsledku – žádná šance na selhání, výsledek je vždy předmět.
// 3) DÍLNA SCHOPNOSTÍ (procedurální tvorba): hráč skládá vlastní
//    schopnost z jádra (1 z 25 základních typů) + elementu +
//    tvaru/cíle + spouštěče + vedlejšího efektu + ceny/rizika +
//    posílení. Kombinace deterministicky generuje jméno, ikonu,
//    vizuální efekt, statistiky i popisek; rozpočet hlídá validátor
//    pravidel schopností (1.3.0), takže hardcore balanc drží.
//    Platí se esencí schopností z aktivního hraní (elity a bossové).
//
// Jeden zdroj pravdy pro hru, editor (kategorie abilityCores,
// abilityMods, craftRecipes, forgeRules), wiki i testy.

import {
  ABILITY_EFFECT_LABELS, abilityEffectText,
  type AbilityEffect, type AbilityParams,
} from "./ability-defs";
import { ABILITY_EFFECT_CAPS } from "./rules-defs";
import type { FxMotion } from "./fx-defs";

export type WorkshopLang = "cs" | "en";

// ---------------------------------------------------------------------------
// 25 základních typů schopností
// ---------------------------------------------------------------------------

export type CoreFamily =
  | "damage" | "dot" | "control" | "debuff" | "support" | "special";

/** Zvláštní logika jádra nad rámec běžného efektu (engine v App.tsx). */
export type CoreSpecial =
  | "none" | "aoe" | "poisonStack" | "bleed" | "burnFront"
  | "curse" | "summon" | "chain" | "splash" | "knockback";

export interface AbilityCoreDef {
  id: string;
  family: CoreFamily;
  nameCs: string; nameEn: string;
  /** základní popis: co typ je */
  descCs: string; descEn: string;
  /** logika: cíl, škálování, trvání, stropy */
  logicCs: string; logicEn: string;
  /** jasný účel: kdy a proč typ použít */
  purposeCs: string; purposeEn: string;
  targetCs: string; targetEn: string;
  /** základní násobič zásahu hrdiny a cooldown (editor přepíše) */
  mult: number;
  cooldown: number;
  params: AbilityParams;
  special: CoreSpecial;
  /** vizuální efekt: tvar pixel patternu, pohyb a paleta (fx-defs) */
  fxShape: string;
  fxMotion: FxMotion;
  palette: [string, string, string];
  anchor: "target" | "caster";
  /** odemčení: nejvyšší dosažená zóna / prestige */
  unlockZone: number;
  unlockPrestiges: number;
  /** základní cena v esenci schopností */
  essenceCost: number;
}

const P = (
  effect: AbilityEffect, amount = 0, duration = 0,
  extra: Partial<AbilityParams> = {},
): AbilityParams => ({
  effect, amount, amount2: 0, duration, hits: 1, critBonus: 0, ...extra,
});

type CoreRow = [
  id: string, family: CoreFamily, cs: string, en: string,
  mult: number, cd: number, params: AbilityParams, special: CoreSpecial,
  shape: string, motion: FxMotion, palette: [string, string, string],
  unlockZone: number, unlockPrestiges: number, essence: number,
  descCs: string, descEn: string,
  logicCs: string, logicEn: string,
  purposeCs: string, purposeEn: string,
];

const STEEL: [string, string, string] = ["#E4ECF2", "#93a5c4", "#F2B84B"];
const FIRE: [string, string, string] = ["#F08A45", "#c2410c", "#ffe0a8"];
const ICE: [string, string, string] = ["#75B9F2", "#2b7ea8", "#ffffff"];
const POISON: [string, string, string] = ["#8ACB69", "#2e7a35", "#d8ffb0"];
const SHADOW: [string, string, string] = ["#9B79D8", "#4c1d95", "#CDBBF0"];
const HOLY: [string, string, string] = ["#F6D488", "#d9a441", "#ffffff"];
const ARCANE: [string, string, string] = ["#EF7B91", "#9e2f68", "#ffd0e6"];
const ECHO: [string, string, string] = ["#43DCC2", "#14705e", "#8FF0DC"];
const BLOOD: [string, string, string] = ["#F06B78", "#8f1d2c", "#ffb3ba"];
const GREEN: [string, string, string] = ["#62D6A4", "#14704e", "#baffd9"];
const GOLD: [string, string, string] = ["#F2B84B", "#B07F24", "#F6D488"];

const CORE_ROWS: CoreRow[] = [
  ["strike", "damage", "Úder", "Strike", 1.3, 16, P("none", 0, 0, { critBonus: 0.1 }), "none",
    "slash", "slash", STEEL, 1, 0, 4,
    "Jeden těžký zásah zblízka. Základ každé rotace.",
    "One heavy melee hit. The backbone of any rotation.",
    "Cíl: aktuální nepřítel. Škáluje zásahem hrdiny, +10 p. b. kritu. Žádný vedlejší efekt – celá síla je v zásahu.",
    "Target: current enemy. Scales with the hero hit, +10 pp crit. No side effect – all power is in the hit.",
    "Spolehlivé poškození bez podmínek; dobrý základ pro kritické a combo buildy.",
    "Reliable unconditional damage; a good base for crit and combo builds."],
  ["projectile", "damage", "Projektil", "Projectile", 1.25, 15, P("none", 0, 0, { critBonus: 0.15 }), "none",
    "arrow", "projectile", GREEN, 1, 0, 4,
    "Rychlý projektil na dálku s vyšším kritem.",
    "A fast ranged projectile with higher crit.",
    "Cíl: aktuální nepřítel, dopad po letu projektilu. +15 p. b. kritu, nejkratší cooldown z útočných jader.",
    "Target: current enemy, impact after projectile travel. +15 pp crit, the shortest cooldown of attack cores.",
    "Časté sesílání a kritické buildy; synergie se stromem klikání (refund cooldownů).",
    "Frequent casting and crit builds; synergy with Click Tree cooldown refunds."],
  ["blast", "damage", "AoE výbuch", "AoE Blast", 1.7, 34, P("none"), "aoe",
    "blast", "smash", FIRE, 2, 0, 8,
    "Plošný výbuch: přebytečné poškození po zabití přejde na dalšího nepřítele.",
    "Area blast: overkill damage carries over to the next enemy.",
    "Cíl: aktuální nepřítel + přenos 60 % přebytku po zabití na další spawn (jednorázově). Škáluje zásahem hrdiny.",
    "Target: current enemy + 60% of overkill carries to the next spawn (once). Scales with the hero hit.",
    "Farmení zón: výbuch neztrácí sílu na slabých nepřátelích a zrychluje cyklus k elitě a bossovi.",
    "Zone farming: the blast wastes no power on weak enemies and speeds the cycle to elite and boss."],
  ["beam", "damage", "Paprsek", "Beam", 1.9, 42, P("vuln", 0.15, 5), "none",
    "judgement", "beam", HOLY, 3, 0, 10,
    "Soustředěný paprsek, který cíl zároveň odhalí zranitelným místům.",
    "A focused beam that also exposes the target's weak points.",
    "Cíl: aktuální nepřítel. Po dopadu +15 % přijatého poškození na 5 s (strop zranitelnosti +30 %).",
    "Target: current enemy. After impact +15% damage taken for 5s (vulnerability cap +30%).",
    "Burst okno pro družinu: paprsek otevře, ozvěny a ultimátka dokončí.",
    "A burst window for the party: the beam opens, echoes and the ultimate finish."],
  ["poison", "dot", "Jed", "Poison", 0.8, 26, P("dot", 0.3, 6), "poisonStack",
    "poison", "projectile", POISON, 1, 0, 6,
    "Jed, který se stackuje: každé další seslání na stejný cíl jed zesílí.",
    "Stacking poison: every recast on the same target strengthens it.",
    "DoT 30 % zásahu/s na 6 s; opakované seslání přidá +25 % síly DoT (max 4 stacky), trvání se obnoví. Celkový DoT hlídá strop 3,9× zásahu.",
    "DoT 30% of hit/s for 6s; recasting adds +25% DoT strength (max 4 stacks) and refreshes duration. Total DoT respects the 3.9× hit cap.",
    "Dlouhé boje s bossy a elitami, kde se stackování stihne vyplatit.",
    "Long boss and elite fights where stacking has time to pay off."],
  ["bleed", "dot", "Krvácení", "Bleed", 0.85, 30, P("dot", 0.22, 8), "bleed",
    "stab", "slash", BLOOD, 2, 0, 8,
    "Hluboká rána: krvácení škáluje i s maximálními životy nepřítele.",
    "A deep wound: bleeding also scales with the enemy's maximum health.",
    "DoT 22 % zásahu/s na 8 s + 0,15 % max. životů nepřítele/s (na bossech polovina). Strop celkového DoT platí.",
    "DoT 22% of hit/s for 8s + 0.15% of enemy max HP/s (half on bosses). The total DoT cap applies.",
    "Tankové a golemové s obrovskými životy; krvácení roste s cílem, ne jen s hrdinou.",
    "Tanks and golems with huge health pools; bleed grows with the target, not just the hero."],
  ["burn", "dot", "Popálení", "Burn", 1.0, 28, P("dot", 0.45, 4), "burnFront",
    "fireball", "projectile", FIRE, 2, 0, 8,
    "Krátké, prudké hoření: většina poškození padne hned na začátku.",
    "Short, fierce burning: most damage lands right at the start.",
    "DoT 45 % zásahu/s na 4 s, první sekunda dvojnásobná. Celkový DoT ≤ 3,9× zásahu.",
    "DoT 45% of hit/s for 4s, first second doubled. Total DoT ≤ 3.9× the hit.",
    "Rychlé doražení a tlak na elity; opačný rytmus než jed a krvácení.",
    "Fast finishing and pressure on elites; the opposite rhythm to poison and bleed."],
  ["frost", "control", "Mráz", "Frost", 0.9, 26, P("slow", 0.35, 5), "none",
    "ice", "projectile", ICE, 1, 0, 6,
    "Ledový zásah, který výrazně zpomalí útoky nepřítele.",
    "An icy hit that heavily slows enemy attacks.",
    "Zpomalení útoku o 35 % na 5 s (strop 40 % / 6 s). Nestackuje se samo se sebou, bere se silnější hodnota.",
    "Attack slow 35% for 5s (cap 40% / 6s). Never stacks with itself; the stronger value wins.",
    "Přežití proti rychlým útočníkům a bossům; dává čas na léčení a cooldowny.",
    "Survival against fast attackers and bosses; buys time for healing and cooldowns."],
  ["stun", "control", "Omráčení", "Stun", 0.9, 30, P("stun", 0, 1.0), "none",
    "hammer", "smash", GOLD, 3, 0, 10,
    "Tupý náraz, který nepříteli zastaví útočný timer.",
    "A blunt impact that stops the enemy's attack timer.",
    "Omráčení 1,0 s; na elitách a bossech poloviční (strop 1,5 s). Timer nepřítele po dobu stunu stojí.",
    "Stun 1.0s; half on elites and bosses (cap 1.5s). The enemy timer stands still during the stun.",
    "Přerušení těžkého útoku a záchrana při nízkých životech; načasování je vše.",
    "Interrupting a heavy attack and saving low HP; timing is everything."],
  ["curse", "debuff", "Kletba", "Curse", 0.7, 36, P("vuln", 0.18, 7), "curse",
    "rot", "wave", SHADOW, 4, 0, 12,
    "Kletba spojuje zranitelnost a oslabení v jednom seslání.",
    "A curse combining vulnerability and weakening in one cast.",
    "+18 % přijatého poškození a −15 % poškození nepřítele na 7 s; oba efekty v rámci stropů (+30 % / −25 %).",
    "+18% damage taken and −15% enemy damage for 7s; both within caps (+30% / −25%).",
    "Jeden slot místo dvou debuffů; ideální proti bossům, kde záleží na obojím.",
    "One slot instead of two debuffs; ideal against bosses where both matter."],
  ["weaken", "debuff", "Oslabení", "Weaken", 0.75, 30, P("weaken", 0.2, 7), "none",
    "shadow", "wave", SHADOW, 2, 0, 8,
    "Nepřítel dává citelně menší poškození.",
    "The enemy deals noticeably less damage.",
    "−20 % poškození nepřítele na 7 s (strop −25 % / 8 s). Platí i na těžké útoky elit a bossů.",
    "−20% enemy damage for 7s (cap −25% / 8s). Applies to elite and boss heavy attacks too.",
    "Hardcore přežití a dlouhé boje, kde hrdina nestíhá léčit.",
    "Hardcore survival and long fights where healing cannot keep up."],
  ["vulnerability", "debuff", "Zranitelnost", "Vulnerability", 0.7, 32, P("vuln", 0.25, 7), "none",
    "star", "burst", ARCANE, 3, 0, 10,
    "Odhalí slabé místo: cíl dostává víc poškození ze všech zdrojů.",
    "Exposes a weak point: the target takes more damage from all sources.",
    "+25 % přijatého poškození na 7 s (strop +30 %). Zesiluje hrdinu, ozvěny, mazlíčka, klepání i DoT.",
    "+25% damage taken for 7s (cap +30%). Amplifies hero, echoes, pet, taps and DoT.",
    "Násobič celé družiny; nejsilnější s mnoha ozvěnami a vysokým combo levelem.",
    "A multiplier for the whole party; strongest with many echoes and high combo level."],
  ["execute", "damage", "Poprava", "Execute", 1.1, 28, P("execute", 0.9, 0, { amount2: 0.3 }), "none",
    "cuts", "slash", BLOOD, 4, 0, 12,
    "Doražení slabého nepřítele drtivým bonusem.",
    "Finishing a weak enemy with a crushing bonus.",
    "+90 % poškození proti cíli pod 30 % životů (práh 20–40 %, strop bonusu +100 %). Nad prahem běžný zásah.",
    "+90% damage against targets below 30% HP (threshold 20–40%, bonus cap +100%). A normal hit above it.",
    "Zkracuje nebezpečnou koncovku bosse a šetří životy hrdiny.",
    "Shortens the dangerous boss endgame and saves hero health."],
  ["lifesteal", "support", "Vysátí života", "Life Drain", 1.1, 26, P("lifesteal", 0.55), "none",
    "drain", "wave", BLOOD, 3, 0, 10,
    "Poškození, které se z velké části vrací jako léčení.",
    "Damage that largely returns as healing.",
    "Léčí 55 % způsobeného poškození (strop 80 %). Léčení nemůže překročit max. životy.",
    "Heals 55% of damage dealt (cap 80%). Healing cannot exceed max health.",
    "Udržení v boji bez léčitele; škáluje s poškozením, ne s životy.",
    "Sustain without a healer; scales with damage, not health."],
  ["heal", "support", "Léčení", "Heal", 0.6, 32, P("heal", 0.16), "none",
    "heal", "rise", GREEN, 1, 0, 6,
    "Přímé vyléčení hrdiny a menší zásah na nepřítele.",
    "Direct hero healing plus a smaller hit on the enemy.",
    "Léčí 16 % max. životů (strop 35 %). Zásah 0,6× drží rotaci, hlavní hodnota je léčení.",
    "Heals 16% of max HP (cap 35%). The 0.6× hit keeps rotation; healing is the main value.",
    "Záchrana po těžkém zásahu a hardcore běhy bez léčitelské třídy.",
    "Recovery after a heavy hit and hardcore runs without a healer class."],
  ["shield", "support", "Štít", "Shield", 0.7, 34, P("shield", 0.2, 8), "none",
    "shield", "ring", ICE, 2, 0, 8,
    "Magický štít pohltí poškození dřív než životy.",
    "A magic shield absorbs damage before health does.",
    "Štít 20 % max. životů na 8 s (strop 35 % / 10 s), posílený statistikou Štít. Nový štít nahrazuje slabší zbytek.",
    "Shield 20% of max HP for 8s (cap 35% / 10s), boosted by the Shield statistic. A new shield replaces a weaker remainder.",
    "Prevence místo léčení: seslat před telegrafovaným těžkým útokem.",
    "Prevention over healing: cast before a telegraphed heavy attack."],
  ["buffAttack", "support", "Posílení útoku", "Attack Buff", 0.6, 36, P("buffDmg", 0.18, 8), "none",
    "bless", "rise", GOLD, 3, 0, 10,
    "Dočasné posílení veškerého poškození hrdiny.",
    "Temporary boost to all hero damage.",
    "+18 % poškození hrdiny na 8 s (strop +35 % / 10 s): útoky, schopnosti i ultimátka.",
    "+18% hero damage for 8s (cap +35% / 10s): attacks, abilities and ultimate.",
    "Burst okno před ultimátkou a bossem; kombinuj se zranitelností.",
    "A burst window before the ultimate and boss; combine with vulnerability."],
  ["buffClick", "support", "Posílení klikání", "Click Buff", 0.6, 32, P("buffClick", 0.4, 8), "none",
    "combo", "ring", ECHO, 2, 0, 8,
    "Klepání a nabíjení comba dočasně zesílí.",
    "Tapping and combo charging temporarily strengthen.",
    "+40 % clicker poškození a nabíjení comba na 8 s (strop +50 % / 10 s). Combo dál roste jen klepáním.",
    "+40% clicker damage and combo charging for 8s (cap +50% / 10s). Combo still grows only by tapping.",
    "Aktivní hráči a strom klikání; nejvíc při vysokém combo levelu.",
    "Active players and the Click Tree; best at high combo level."],
  ["haste", "support", "Spěch", "Haste", 0.8, 38, P("cdRefund", 0.3), "none",
    "feather", "wave", ECHO, 5, 0, 14,
    "Zkrátí zbývající cooldowny ostatních schopností.",
    "Refunds the remaining cooldowns of other abilities.",
    "−30 % zbývajících cooldownů ostatních schopností (strop 40 %); ultimátku nikdy pod 5 s.",
    "−30% of other abilities' remaining cooldowns (cap 40%); never the ultimate below 5s.",
    "Rotace s dlouhými cooldowny; spěch vrací silné schopnosti do hry dřív.",
    "Rotations with long cooldowns; haste brings strong abilities back sooner."],
  ["summon", "special", "Vyvolání ozvěny", "Summon Echo", 0.8, 44, P("echoBuff", 0.45, 10), "summon",
    "ghost", "burst", SHADOW, 5, 1, 16,
    "Ozvěna okamžitě udeří a družina dočasně zesílí.",
    "An echo strikes immediately and the party temporarily strengthens.",
    "Okamžitý zásah ozvěny (50 % zásahu hrdiny) + poškození ozvěn +45 % na 10 s (strop +65 % / 12 s). Ozvěny samy schopnosti nesesílají.",
    "Instant echo strike (50% of hero hit) + echo damage +45% for 10s (cap +65% / 12s). Echoes never cast abilities themselves.",
    "Buildy postavené na družině ozvěn po prestige; hodnota roste s počtem ozvěn.",
    "Echo-party builds after prestige; value grows with echo count."],
  ["chain", "damage", "Řetěz", "Chain", 1.5, 36, P("none"), "chain",
    "bolt", "projectile", ICE, 5, 0, 14,
    "Blesk přeskočí: tři zásahy s klesající silou na stejný cíl.",
    "Lightning jumps: three hits of decreasing strength on the same target.",
    "Zásahy 100 % / 60 % / 35 % násobiče, každý hází krit zvlášť. Celkem ~1,95× rozdělené v čase dopadu.",
    "Hits at 100% / 60% / 35% of the multiplier, each rolling crit separately. ~1.95× total split over impact time.",
    "Kritické buildy a spolehlivý součet bez jednoho obřího hodu.",
    "Crit builds and a reliable total without one giant roll."],
  ["splash", "damage", "Odraz", "Splash", 1.2, 30, P("none", 0, 0, { hits: 2 }), "splash",
    "wave", "wave", ECHO, 4, 0, 12,
    "Dva zásahy a část přebytku se odrazí na dalšího nepřítele.",
    "Two hits and part of the overkill splashes to the next enemy.",
    "2 zásahy (násobič se dělí), přenos 35 % přebytku po zabití. Slabší než AoE výbuch, ale častější.",
    "2 hits (multiplier split), 35% overkill carry. Weaker than AoE Blast but more frequent.",
    "Plynulé farmení a čištění cyklu bez plýtvání přebytkem.",
    "Smooth farming and cycle clearing without wasting overkill."],
  ["knockback", "control", "Odhození", "Knockback", 1.0, 34, P("slow", 0.2, 4), "knockback",
    "wall", "smash", STEEL, 6, 0, 14,
    "Odhodí nepřítele: jeho útočný timer se vrátí zpět.",
    "Knocks the enemy back: its attack timer rewinds.",
    "Timer nepřítele −35 % postupu (na bossech −18 %) + zpomalení 20 % na 4 s. Nekombinuje se samo se sebou do nekonečna – timer neklesne pod 0.",
    "Enemy timer −35% progress (−18% on bosses) + 20% slow for 4s. Cannot chain into infinity – the timer never drops below 0.",
    "Získání času před těžkým útokem; kontrola tempa boje bez stunu.",
    "Buying time before a heavy attack; tempo control without a stun."],
  ["sacrifice", "special", "Oběť", "Sacrifice", 1.4, 40, P("sacrifice", 0.25, 8, { amount2: 0.1 }), "none",
    "sacrifice", "burst", BLOOD, 6, 1, 16,
    "Zaplať životy, získej sílu. Rizikový, ale drtivý typ.",
    "Pay health, gain power. A risky but crushing type.",
    "Obětuje 10 % aktuálních životů (strop ceny 15 %, nikdy nezabije): poškození hrdiny +25 % na 8 s (strop +30 %).",
    "Sacrifices 10% of current HP (cost cap 15%, never kills): hero damage +25% for 8s (cap +30%).",
    "Hráči s léčením a štíty, kteří cenu oběti umí pokrýt.",
    "Players with healing and shields who can cover the sacrifice cost."],
  ["nova", "special", "Nova ozvěn", "Echo Nova", 2.2, 55, P("comboCharge", 18), "aoe",
    "symphony", "ring", ECHO, 7, 1, 20,
    "Výbuch ozvěn: velký zásah, přenos přebytku a nabití comba.",
    "An echo explosion: big hit, overkill carry and combo charge.",
    "2,2× zásahu, přenos 50 % přebytku, +18 bodů combo baru (strop 35). Dlouhý cooldown platí za vše najednou.",
    "2.2× hit, 50% overkill carry, +18 combo-bar points (cap 35). The long cooldown pays for everything at once.",
    "Vrchol vlastní sady: jeden slot, který dělá poškození, plocha i combo.",
    "The capstone of a custom set: one slot doing damage, area and combo."],
];

export const ABILITY_CORES: AbilityCoreDef[] = CORE_ROWS.map((r) => ({
  id: r[0], family: r[1], nameCs: r[2], nameEn: r[3],
  mult: r[4], cooldown: r[5], params: r[6], special: r[7],
  fxShape: r[8], fxMotion: r[9], palette: r[10],
  anchor: r[9] === "rise" || r[9] === "ring" ? "caster" : "target",
  unlockZone: r[11], unlockPrestiges: r[12], essenceCost: r[13],
  descCs: r[14], descEn: r[15], logicCs: r[16], logicEn: r[17],
  purposeCs: r[18], purposeEn: r[19],
  targetCs: r[1] === "support" ? "Hrdina (a zásah na nepřítele)" : "Aktuální nepřítel",
  targetEn: r[1] === "support" ? "Hero (plus a hit on the enemy)" : "Current enemy",
}));

export const CORE_BY_ID = new Map(ABILITY_CORES.map((c) => [c.id, c]));
export const CORE_FAMILIES: { id: CoreFamily; cs: string; en: string }[] = [
  { id: "damage", cs: "Poškození", en: "Damage" },
  { id: "dot", cs: "Poškození v čase", en: "Damage over time" },
  { id: "control", cs: "Kontrola", en: "Control" },
  { id: "debuff", cs: "Oslabení nepřítele", en: "Enemy debuffs" },
  { id: "support", cs: "Podpora", en: "Support" },
  { id: "special", cs: "Speciální", en: "Special" },
];

// ---------------------------------------------------------------------------
// Komponenty: element, tvar/cíl, spouštěč, vedlejší efekt, cena/riziko
// ---------------------------------------------------------------------------

export interface ModDef {
  id: string;
  kind: "element" | "shape" | "trigger" | "rider" | "risk";
  nameCs: string; nameEn: string;
  descCs: string; descEn: string;
  /** násobiče statistik (1 = neutrální) */
  multFactor: number;
  cdFactor: number;
  effectFactor: number;
  critBonus: number;
  hits: number;
  essenceCost: number;
  unlockZone: number;
  unlockPrestiges: number;
  palette?: [string, string, string];
  /** vedlejší efekt (jen rider) */
  rider?: AbilityParams;
}

const M = (
  kind: ModDef["kind"], id: string, cs: string, en: string,
  descCs: string, descEn: string,
  o: Partial<ModDef> = {},
): ModDef => ({
  id, kind, nameCs: cs, nameEn: en, descCs, descEn,
  multFactor: 1, cdFactor: 1, effectFactor: 1, critBonus: 0, hits: 0,
  essenceCost: 0, unlockZone: 1, unlockPrestiges: 0, ...o,
});

export const ELEMENT_MODS: ModDef[] = [
  M("element", "physical", "Fyzický", "Physical",
    "Bez elementu: +5 % násobiče, paleta jádra.", "No element: +5% multiplier, core palette.",
    { multFactor: 1.05 }),
  M("element", "fire", "Ohnivý", "Fire",
    "+10 % násobiče, +6 % cooldownu. Oranžový efekt.", "+10% multiplier, +6% cooldown. Orange effect.",
    { multFactor: 1.1, cdFactor: 1.06, essenceCost: 2, palette: FIRE }),
  M("element", "frost", "Ledový", "Frost",
    "Efekt o 15 % silnější, −5 % násobiče. Ledový efekt.", "Effect 15% stronger, −5% multiplier. Ice effect.",
    { multFactor: 0.95, effectFactor: 1.15, essenceCost: 2, unlockZone: 2, palette: ICE }),
  M("element", "nature", "Jedovatý", "Venomous",
    "Efekt o 20 % silnější, +8 % cooldownu. Zelený efekt.", "Effect 20% stronger, +8% cooldown. Green effect.",
    { cdFactor: 1.08, effectFactor: 1.2, essenceCost: 3, unlockZone: 3, palette: POISON }),
  M("element", "shadow", "Stínový", "Shadow",
    "+8 p. b. kritu, −4 % násobiče. Fialový efekt.", "+8 pp crit, −4% multiplier. Purple effect.",
    { multFactor: 0.96, critBonus: 0.08, essenceCost: 3, unlockZone: 4, palette: SHADOW }),
  M("element", "holy", "Světelný", "Holy",
    "Efekt o 12 % silnější a −6 % cooldownu, −6 % násobiče. Zlatý efekt.",
    "Effect 12% stronger and −6% cooldown, −6% multiplier. Golden effect.",
    { multFactor: 0.94, cdFactor: 0.94, effectFactor: 1.12, essenceCost: 3, unlockZone: 4, palette: HOLY }),
  M("element", "arcane", "Arkánní", "Arcane",
    "+14 % násobiče, +12 % cooldownu. Růžový efekt.", "+14% multiplier, +12% cooldown. Pink effect.",
    { multFactor: 1.14, cdFactor: 1.12, essenceCost: 5, unlockZone: 6, palette: ARCANE }),
  M("element", "echo", "Ozvěnový", "Echo",
    "+8 % násobiče i efektu, +10 % cooldownu. Tyrkysový efekt.",
    "+8% multiplier and effect, +10% cooldown. Teal effect.",
    { multFactor: 1.08, cdFactor: 1.1, effectFactor: 1.08, essenceCost: 6, unlockZone: 7, unlockPrestiges: 1, palette: ECHO }),
];

export const SHAPE_MODS: ModDef[] = [
  M("shape", "single", "Jeden zásah", "Single Hit",
    "Celý násobič v jednom zásahu.", "The whole multiplier in one hit."),
  M("shape", "focused", "Soustředěný", "Focused",
    "+12 p. b. kritu, +8 % cooldownu.", "+12 pp crit, +8% cooldown.",
    { critBonus: 0.12, cdFactor: 1.08, essenceCost: 3, unlockZone: 2 }),
  M("shape", "twin", "Dvojitý", "Twin",
    "2 zásahy (násobič se dělí), každý hází krit. +6 % násobiče.",
    "2 hits (multiplier split), each rolls crit. +6% multiplier.",
    { hits: 2, multFactor: 1.06, essenceCost: 4, unlockZone: 3 }),
  M("shape", "barrage", "Salva", "Barrage",
    "4 zásahy (násobič se dělí), +14 % násobiče, +15 % cooldownu.",
    "4 hits (multiplier split), +14% multiplier, +15% cooldown.",
    { hits: 4, multFactor: 1.14, cdFactor: 1.15, essenceCost: 7, unlockZone: 5 }),
  M("shape", "wide", "Plošný", "Wide",
    "Přenese 45 % přebytku po zabití na dalšího nepřítele. −5 % násobiče.",
    "Carries 45% of overkill to the next enemy. −5% multiplier.",
    { multFactor: 0.95, essenceCost: 5, unlockZone: 4 }),
  M("shape", "swift", "Rychlý", "Swift",
    "−22 % cooldownu, −16 % násobiče a efektu.", "−22% cooldown, −16% multiplier and effect.",
    { cdFactor: 0.78, multFactor: 0.84, effectFactor: 0.84, essenceCost: 4, unlockZone: 3 }),
];

export const TRIGGER_MODS: ModDef[] = [
  M("trigger", "instant", "Okamžitý", "Instant",
    "Efekt platí hned při dopadu, bez podmínky.", "The effect applies on impact, no condition."),
  M("trigger", "echoRepeat", "Ozvěnové opakování", "Echo Repeat",
    "Po 1 s se schopnost zopakuje na 40 % síly. +18 % cooldownu.",
    "After 1s the ability repeats at 40% strength. +18% cooldown.",
    { cdFactor: 1.18, essenceCost: 8, unlockZone: 6, unlockPrestiges: 1 }),
  M("trigger", "comboScale", "Combo škálování", "Combo Scaling",
    "+4 % násobiče za každý combo level nad 1 (max +36 %). −8 % základu.",
    "+4% multiplier per combo level above 1 (max +36%). −8% base.",
    { multFactor: 0.92, essenceCost: 6, unlockZone: 4 }),
  M("trigger", "bossHunter", "Lovec bossů", "Boss Hunter",
    "+45 % proti elitám a bossům, −15 % proti běžným nepřátelům.",
    "+45% against elites and bosses, −15% against normal enemies.",
    { essenceCost: 6, unlockZone: 5 }),
  M("trigger", "guardian", "Strážce", "Guardian",
    "Pod 40 % životů hrdiny +50 % násobiče i efektu; jinak −10 %.",
    "Below 40% hero HP +50% multiplier and effect; otherwise −10%.",
    { multFactor: 0.9, effectFactor: 0.9, essenceCost: 5, unlockZone: 3 }),
  M("trigger", "opener", "Zahajovač", "Opener",
    "+40 % proti nepříteli nad 70 % životů, −12 % pod nimi.",
    "+40% against enemies above 70% HP, −12% below.",
    { essenceCost: 5, unlockZone: 4 }),
];

export const RIDER_MODS: ModDef[] = [
  M("rider", "none", "Bez vedlejšího efektu", "No Rider",
    "Jen efekt jádra, žádný přídavek ani cena navíc.", "Only the core effect, no extra rider or cost."),
  M("rider", "dot", "Hořící stopa (DoT)", "Burning Trail (DoT)",
    "Navíc DoT 18 % zásahu/s na 4 s.", "Adds DoT 18% of hit/s for 4s.",
    { rider: P("dot", 0.18, 4), essenceCost: 5, unlockZone: 2 }),
  M("rider", "slow", "Mrazivá stopa", "Chilling Trail",
    "Navíc zpomalení útoku o 20 % na 4 s.", "Adds 20% attack slow for 4s.",
    { rider: P("slow", 0.2, 4), essenceCost: 4, unlockZone: 2 }),
  M("rider", "vuln", "Odhalení", "Exposure",
    "Navíc +12 % přijatého poškození na 5 s.", "Adds +12% damage taken for 5s.",
    { rider: P("vuln", 0.12, 5), essenceCost: 5, unlockZone: 3 }),
  M("rider", "weaken", "Útlum", "Dampening",
    "Navíc −12 % poškození nepřítele na 5 s.", "Adds −12% enemy damage for 5s.",
    { rider: P("weaken", 0.12, 5), essenceCost: 4, unlockZone: 3 }),
  M("rider", "shield", "Ochranná stopa", "Warding Trail",
    "Navíc štít 10 % max. životů na 6 s.", "Adds a shield of 10% max HP for 6s.",
    { rider: P("shield", 0.1, 6), essenceCost: 5, unlockZone: 3 }),
  M("rider", "heal", "Obnovující stopa", "Renewing Trail",
    "Navíc vyléčí 8 % max. životů.", "Adds healing of 8% max HP.",
    { rider: P("heal", 0.08), essenceCost: 5, unlockZone: 3 }),
  M("rider", "buffDmg", "Zuřivá stopa", "Furious Trail",
    "Navíc +10 % poškození hrdiny na 6 s.", "Adds +10% hero damage for 6s.",
    { rider: P("buffDmg", 0.1, 6), essenceCost: 6, unlockZone: 4 }),
  M("rider", "lifesteal", "Hladová stopa", "Hungry Trail",
    "Navíc vysaje 30 % způsobeného poškození.", "Adds 30% lifesteal of damage dealt.",
    { rider: P("lifesteal", 0.3), essenceCost: 6, unlockZone: 4 }),
  M("rider", "comboCharge", "Jiskřivá stopa", "Sparking Trail",
    "Navíc +8 bodů combo baru.", "Adds +8 combo-bar points.",
    { rider: P("comboCharge", 8), essenceCost: 4, unlockZone: 2 }),
  M("rider", "cdRefund", "Časová stopa", "Temporal Trail",
    "Navíc zkrátí ostatní cooldowny o 15 %.", "Adds 15% refund of other cooldowns.",
    { rider: P("cdRefund", 0.15), essenceCost: 7, unlockZone: 6 }),
];

export const RISK_MODS: ModDef[] = [
  M("risk", "none", "Bez rizika", "No Risk",
    "Žádná cena navíc, čistý efekt jádra.", "No extra cost, the pure core effect."),
  M("risk", "bloodPrice", "Krvavá cena", "Blood Price",
    "Seslání stojí 6 % aktuálních životů, +22 % násobiče i efektu. Nikdy nezabije.",
    "Casting costs 6% of current HP, +22% multiplier and effect. Never kills.",
    { multFactor: 1.22, effectFactor: 1.22, essenceCost: 4, unlockZone: 4 }),
  M("risk", "longCd", "Dlouhý cooldown", "Long Cooldown",
    "+45 % cooldownu, +30 % násobiče a +20 % efektu.",
    "+45% cooldown, +30% multiplier and +20% effect.",
    { cdFactor: 1.45, multFactor: 1.3, effectFactor: 1.2, essenceCost: 3, unlockZone: 2 }),
  M("risk", "glassCannon", "Skleněné dělo", "Glass Cannon",
    "+35 % násobiče, ale hrdina při seslání utrží poškození 4 % max. životů (štít ho pohltí).",
    "+35% multiplier, but the hero takes 4% max HP damage on cast (shield absorbs it).",
    { multFactor: 1.35, essenceCost: 6, unlockZone: 6, unlockPrestiges: 1 }),
];

export const ALL_MODS: ModDef[] = [
  ...ELEMENT_MODS, ...SHAPE_MODS, ...TRIGGER_MODS, ...RIDER_MODS, ...RISK_MODS,
];
export const modById = (kind: ModDef["kind"], id: string): ModDef =>
  ALL_MODS.find((m) => m.kind === kind && m.id === id)
  ?? ALL_MODS.find((m) => m.kind === kind)!;

export interface WorkshopProgress {
  level: number;
  highestZone: number;
  prestiges: number;
}

export function componentUnlocked(
  unlockZone: number, unlockPrestiges: number, p: WorkshopProgress,
): boolean {
  return p.highestZone >= unlockZone && p.prestiges >= unlockPrestiges;
}
export function unlockText(
  unlockZone: number, unlockPrestiges: number, lang: WorkshopLang,
): string {
  const parts: string[] = [];
  if (unlockZone > 1) parts.push(lang === "cs" ? `zóna ${unlockZone}` : `zone ${unlockZone}`);
  if (unlockPrestiges > 0) {
    parts.push(lang === "cs" ? `${unlockPrestiges}× prestige` : `${unlockPrestiges}× prestige`);
  }
  return parts.length
    ? (lang === "cs" ? "Odemkne: " : "Unlocks: ") + parts.join(" + ")
    : (lang === "cs" ? "Odemčeno od začátku" : "Unlocked from the start");
}

// ---------------------------------------------------------------------------
// Procedurální generování vlastní schopnosti
// ---------------------------------------------------------------------------

export interface ForgedRecipe {
  coreId: string;
  elementId: string;
  shapeId: string;
  triggerId: string;
  riderId: string;
  riskId: string;
  /** posílení 0..3 */
  empower: number;
}

export const DEFAULT_RECIPE: ForgedRecipe = {
  coreId: "strike", elementId: "physical", shapeId: "single",
  triggerId: "instant", riderId: "none", riskId: "none", empower: 0,
};

export interface ForgedAbility {
  recipe: ForgedRecipe;
  /** stabilní id kombinace (stejná kombinace = stejná schopnost) */
  comboKey: string;
  nameCs: string; nameEn: string;
  descCs: string; descEn: string;
  mult: number;
  cooldown: number;
  params: AbilityParams;
  riderParams: AbilityParams | null;
  special: CoreSpecial;
  /** přenos přebytku po zabití 0..0.6 */
  carryFrac: number;
  iconKind: string;
  seed: number;
  fxId: string;
  palette: [string, string, string];
  essenceCost: number;
  goldCost: number;
  /** odhad DPS rozpočtu v jednotkách zásahu hrdiny za sekundu */
  dpsRatio: number;
}

export function comboKeyOf(r: ForgedRecipe): string {
  return [r.coreId, r.elementId, r.shapeId, r.triggerId, r.riderId, r.riskId, r.empower].join("|");
}

export function hashCombo(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h % 100000);
}

const NAME_SUFFIX_CS = ["ozvěn", "úsvitu", "hlubin", "bouře", "ticha", "plamene", "mrazu", "stínu", "hvězd", "krve", "větru", "kamene"];
const NAME_SUFFIX_EN = ["of Echoes", "of Dawn", "of the Depths", "of the Storm", "of Silence", "of Flame", "of Frost", "of Shadow", "of Stars", "of Blood", "of Wind", "of Stone"];
const EMPOWER_SUFFIX = ["", " II", " III", " IV"];

/** Strop DPS rozpočtu vlastní schopnosti (jednotky zásahu/s).
 * Mezi slotem 1 (0,09) a slotem 4 (0,055) pravidel 1.3.0 – vlastní
 * schopnost smí do libovolného slotu, proto prostřední strop. */
export const FORGED_DPS_CAP = 0.075;
export const FORGED_MULT_MAX = 3.4;
export const FORGED_CD_MIN = 10;
export const FORGED_CD_MAX = 110;

function clampEffect(params: AbilityParams): AbilityParams {
  const cap = ABILITY_EFFECT_CAPS[params.effect];
  return {
    ...params,
    amount: Math.min(params.amount, cap.amountMax),
    duration: Math.min(params.duration, cap.durationMax),
    hits: Math.max(1, Math.min(8, Math.round(params.hits))),
    critBonus: Math.min(0.35, Math.max(0, params.critBonus)),
    amount2: params.effect === "execute"
      ? Math.min(0.4, Math.max(0.2, params.amount2 || 0.3))
      : params.effect === "sacrifice"
        ? Math.min(0.15, params.amount2) : params.amount2,
  };
}

/** Editorové přepsání jádra/komponenty (katalog abilityCores/abilityMods):
 * value = násobič jádra / síla komponenty, value2 = cooldown jádra. */
export interface WorkshopOverrides {
  coreMult?: Record<string, number>;
  coreCd?: Record<string, number>;
  modPower?: Record<string, number>;
}

export function generateForged(
  recipe: ForgedRecipe, overrides?: WorkshopOverrides,
): ForgedAbility {
  const core = CORE_BY_ID.get(recipe.coreId) ?? ABILITY_CORES[0]!;
  const element = modById("element", recipe.elementId);
  const shape = modById("shape", recipe.shapeId);
  const trigger = modById("trigger", recipe.triggerId);
  const rider = modById("rider", recipe.riderId);
  const risk = modById("risk", recipe.riskId);
  const empower = Math.max(0, Math.min(3, Math.round(recipe.empower)));
  const powerOf = (m: ModDef) => {
    const v = overrides?.modPower?.[m.kind + "-" + m.id];
    return typeof v === "number" && v > 0 ? v : 1;
  };
  const mods = [element, shape, trigger, rider, risk];
  let mult = (overrides?.coreMult?.[core.id] ?? core.mult);
  let cd = (overrides?.coreCd?.[core.id] ?? core.cooldown);
  let effectFactor = 1;
  let critBonus = core.params.critBonus;
  for (const m of mods) {
    const p = powerOf(m);
    mult *= 1 + (m.multFactor - 1) * p;
    cd *= 1 + (m.cdFactor - 1) * p;
    effectFactor *= 1 + (m.effectFactor - 1) * p;
    critBonus += m.critBonus * p;
  }
  mult *= 1 + empower * 0.12;
  effectFactor *= 1 + empower * 0.1;
  cd *= 1 + empower * 0.04;
  mult = Math.min(FORGED_MULT_MAX, Math.max(0.3, mult));
  cd = Math.min(FORGED_CD_MAX, Math.max(FORGED_CD_MIN, cd));
  // Rozpočet počítá i skrytou hodnotu: řetěz 100/60/35 %, opakování
  // ozvěny +40 % a okamžitý zásah vyvolané ozvěny 0,5× zásahu.
  const budgetFactor = (core.special === "chain" ? 1.95 : 1)
    * (trigger.id === "echoRepeat" ? 1.4 : 1);
  const budgetExtra = core.special === "summon" ? 0.5 : 0;
  const budgetMult = () => mult * budgetFactor + budgetExtra;
  // Silnější kombinace platí delším cooldownem, nikdy nepřekročí
  // DPS strop pravidel schopností.
  if (budgetMult() / cd > FORGED_DPS_CAP) {
    cd = Math.min(FORGED_CD_MAX, budgetMult() / FORGED_DPS_CAP);
  }
  if (budgetMult() / cd > FORGED_DPS_CAP) {
    mult = Math.max(0.3, (FORGED_DPS_CAP * cd - budgetExtra) / budgetFactor);
  }

  const hits = shape.hits > 0 ? shape.hits
    : core.special === "chain" ? 3 : core.params.hits;
  const params = clampEffect({
    ...core.params,
    amount: core.params.amount * effectFactor,
    hits,
    critBonus,
  });
  const riderParams = rider.rider
    ? clampEffect({ ...rider.rider, amount: rider.rider.amount * effectFactor })
    : null;
  const carryFrac = core.special === "aoe" ? (core.id === "nova" ? 0.5 : 0.6)
    : core.special === "splash" ? 0.35
    : shape.id === "wide" ? 0.45 : 0;

  const comboKey = comboKeyOf({ ...recipe, empower });
  const seed = hashCombo(comboKey);
  const suffixIdx = seed % NAME_SUFFIX_CS.length;
  const nameCs = `${element.id === "physical" ? "" : element.nameCs + " "}${core.nameCs} ${NAME_SUFFIX_CS[suffixIdx]}${EMPOWER_SUFFIX[empower]}`;
  const nameEn = `${element.id === "physical" ? "" : element.nameEn + " "}${core.nameEn} ${NAME_SUFFIX_EN[suffixIdx]}${EMPOWER_SUFFIX[empower]}`;
  const palette = element.palette ?? core.palette;
  const essenceCost = Math.round(
    core.essenceCost + mods.reduce((a, m) => a + m.essenceCost, 0)
    + empower * empower * 6 + empower * 4);
  const goldCost = Math.round(120 * Math.pow(1.55, core.unlockZone - 1)
    * (1 + essenceCost / 18));

  const describe = (lang: WorkshopLang): string => {
    const cs = lang === "cs";
    const parts = [
      cs ? core.descCs : core.descEn,
      `${cs ? "Element" : "Element"}: ${cs ? element.nameCs : element.nameEn}. ${cs ? element.descCs : element.descEn}`,
      `${cs ? "Tvar" : "Shape"}: ${cs ? shape.nameCs : shape.nameEn}. ${cs ? shape.descCs : shape.descEn}`,
      `${cs ? "Spouštěč" : "Trigger"}: ${cs ? trigger.nameCs : trigger.nameEn}. ${cs ? trigger.descCs : trigger.descEn}`,
    ];
    if (riderParams) {
      parts.push(`${cs ? "Vedlejší efekt" : "Rider"}: ${cs ? rider.nameCs : rider.nameEn}. ${abilityEffectText(riderParams, 0, lang)}`);
    }
    if (risk.id !== "none") {
      parts.push(`${cs ? "Riziko" : "Risk"}: ${cs ? risk.nameCs : risk.nameEn}. ${cs ? risk.descCs : risk.descEn}`);
    }
    if (empower > 0) {
      parts.push(cs ? `Posílení ${empower}: +${empower * 12} % násobiče.`
        : `Empower ${empower}: +${empower * 12}% multiplier.`);
    }
    parts.push(`${cs ? "Účel" : "Purpose"}: ${cs ? core.purposeCs : core.purposeEn}`);
    return parts.join(" ");
  };

  return {
    recipe: { ...recipe, empower },
    comboKey, nameCs, nameEn,
    descCs: describe("cs"), descEn: describe("en"),
    mult: Math.round(mult * 1000) / 1000,
    cooldown: Math.round(cd * 10) / 10,
    params, riderParams,
    special: core.special,
    carryFrac,
    iconKind: `core:${core.id}:${element.id}`,
    seed,
    fxId: "fx-core-" + core.id,
    palette,
    essenceCost, goldCost,
    dpsRatio: (mult * ((core.special === "chain" ? 1.95 : 1) * (trigger.id === "echoRepeat" ? 1.4 : 1)) + (core.special === "summon" ? 0.5 : 0)) / cd,
  };
}

/** Validátor vlastní schopnosti proti pravidlům 1.3.0. Generátor
 * rozpočty dodržuje konstrukcí; validátor hlídá i editorové úpravy. */
export function validateForged(f: ForgedAbility): { cs: string; en: string }[] {
  const out: { cs: string; en: string }[] = [];
  const push = (cs: string, en: string) => out.push({ cs, en });
  if (f.dpsRatio > FORGED_DPS_CAP + 1e-9) {
    push(`DPS rozpočet překročen: ${f.dpsRatio.toFixed(3)} > ${FORGED_DPS_CAP}.`,
      `DPS budget exceeded: ${f.dpsRatio.toFixed(3)} > ${FORGED_DPS_CAP}.`);
  }
  if (f.mult > FORGED_MULT_MAX || f.mult < 0.3) {
    push(`Násobič ×${f.mult} je mimo rozsah ×0,3–×${FORGED_MULT_MAX}.`,
      `Multiplier ×${f.mult} is outside ×0.3–×${FORGED_MULT_MAX}.`);
  }
  if (f.cooldown < FORGED_CD_MIN || f.cooldown > FORGED_CD_MAX) {
    push(`Cooldown ${f.cooldown} s je mimo rozsah ${FORGED_CD_MIN}–${FORGED_CD_MAX} s.`,
      `Cooldown ${f.cooldown}s is outside ${FORGED_CD_MIN}–${FORGED_CD_MAX}s.`);
  }
  for (const params of [f.params, f.riderParams]) {
    if (!params) continue;
    const cap = ABILITY_EFFECT_CAPS[params.effect];
    const label = ABILITY_EFFECT_LABELS[params.effect];
    if (params.amount > cap.amountMax + 1e-9) {
      push(`Efekt ${label.cs}: velikost ${params.amount} překračuje strop ${cap.amountMax}.`,
        `Effect ${label.en}: amount ${params.amount} exceeds cap ${cap.amountMax}.`);
    }
    if (params.duration > cap.durationMax + 1e-9) {
      push(`Efekt ${label.cs}: trvání ${params.duration} s překračuje strop ${cap.durationMax} s.`,
        `Effect ${label.en}: duration ${params.duration}s exceeds cap ${cap.durationMax}s.`);
    }
    if (params.hits > 8) push("Počet zásahů překračuje strop 8.", "Hit count exceeds the cap of 8.");
    if (params.critBonus > 0.35) push("Bonus kritu překračuje +35 p. b.", "Crit bonus exceeds +35 pp.");
    if (params.effect === "dot" && params.amount * params.duration > 3.9 + 1e-9) {
      push("Celkový DoT překračuje 3,9× zásahu.", "Total DoT exceeds 3.9× the hit.");
    }
  }
  return out;
}

/** Počet možných kombinací (pro UI a wiki – „téměř neomezené“). */
export function combinationCount(): number {
  return ABILITY_CORES.length * ELEMENT_MODS.length * SHAPE_MODS.length
    * TRIGGER_MODS.length * RIDER_MODS.length * RISK_MODS.length * 4;
}

// ---------------------------------------------------------------------------
// Materiály zón, kovárna a crafting
// ---------------------------------------------------------------------------

export interface MaterialDef {
  id: string;
  nameCs: string; nameEn: string;
  descCs: string; descEn: string;
  zonesCs: string; zonesEn: string;
  color: string;
  iconKind: string;
}

export const MATERIALS: MaterialDef[] = [
  { id: "mat-copper", nameCs: "Měděné úlomky", nameEn: "Copper Shards",
    descCs: "Úlomky z nepřátel zón 1–3. Surovina pro crafting a kovárnu raných předmětů.",
    descEn: "Shards from zone 1–3 enemies. Material for crafting and forging early items.",
    zonesCs: "Zóny 1–3", zonesEn: "Zones 1–3", color: "#d98a4d", iconKind: "currency:dust" },
  { id: "mat-silver", nameCs: "Stříbrné úlomky", nameEn: "Silver Shards",
    descCs: "Úlomky z nepřátel zón 4–6. Surovina pro crafting a kovárnu středních předmětů.",
    descEn: "Shards from zone 4–6 enemies. Material for crafting and forging mid items.",
    zonesCs: "Zóny 4–6", zonesEn: "Zones 4–6", color: "#E4ECF2", iconKind: "currency:crystals" },
  { id: "mat-gold", nameCs: "Zlaté úlomky", nameEn: "Golden Shards",
    descCs: "Úlomky z nepřátel zón 7–9. Surovina pro crafting a kovárnu silných předmětů.",
    descEn: "Shards from zone 7–9 enemies. Material for crafting and forging strong items.",
    zonesCs: "Zóny 7–9", zonesEn: "Zones 7–9", color: "#F2B84B", iconKind: "currency:gold" },
  { id: "mat-echo", nameCs: "Ozvěnové úlomky", nameEn: "Echo Shards (material)",
    descCs: "Úlomky z nepřátel zón 10–12. Surovina pro crafting a kovárnu endgame předmětů.",
    descEn: "Shards from zone 10–12 enemies. Material for crafting and forging endgame items.",
    zonesCs: "Zóny 10–12", zonesEn: "Zones 10–12", color: "#43DCC2", iconKind: "currency:echoShards" },
];

/** Pásmo materiálu podle zóny (1–12 → 0–3). */
export const materialBand = (zone: number): number =>
  Math.max(0, Math.min(3, Math.floor((Math.max(1, Math.min(12, zone)) - 1) / 3)));

/** Kovárna: šance na úspěch +N → +N+1 (stejná křivka jako dřív). */
export const forgeChance = (plus: number): number =>
  Math.max(0.2, 0.92 - plus * 0.075);
/** Kovárna: cena v prachu (základ) a úlomcích pásma předmětu. */
export const forgeDustCost = (plus: number, level: number): number =>
  Math.floor(4 * Math.pow(1.62, plus) * (1 + level * 0.22));
export const forgeMaterialCost = (plus: number): number =>
  plus < 3 ? 0 : 1 + Math.floor((plus - 3) / 2);
/** Ochrana krystaly: neúspěch od +5 nesníží úroveň. */
export const forgeProtectionCost = (plus: number): number =>
  plus < 5 ? 0 : 2 + (plus - 5) * 2;
/** Od +5 neúspěch bez ochrany snižuje +N o 1 (předmět nikdy nezmizí). */
export const forgeFailDrops = (plus: number): boolean => plus >= 5;

export type CraftQuality = "standard" | "rare" | "epic";
export const CRAFT_QUALITIES: {
  id: CraftQuality; nameCs: string; nameEn: string;
  descCs: string; descEn: string;
  materialMult: number; goldMult: number;
  /** šance vzácnosti výsledku: common/rare/epic/legendary/echo */
  odds: [number, number, number, number, number];
}[] = [
  { id: "standard", nameCs: "Běžné ingredience", nameEn: "Standard ingredients",
    descCs: "Levná výroba: většinou běžný až vzácný kus.",
    descEn: "Cheap crafting: mostly common to rare pieces.",
    materialMult: 1, goldMult: 1, odds: [0.45, 0.38, 0.14, 0.025, 0.005] },
  { id: "rare", nameCs: "Vzácné ingredience", nameEn: "Rare ingredients",
    descCs: "Dvojnásobek surovin: vzácný kus je jistota, epický častý.",
    descEn: "Double materials: a rare piece is guaranteed, epic is common.",
    materialMult: 2, goldMult: 1.8, odds: [0, 0.55, 0.36, 0.075, 0.015] },
  { id: "epic", nameCs: "Epické ingredience", nameEn: "Epic ingredients",
    descCs: "Čtyřnásobek surovin: epický kus je jistota, legendární reálný.",
    descEn: "Quadruple materials: an epic piece is guaranteed, legendary is realistic.",
    materialMult: 4, goldMult: 3.2, odds: [0, 0, 0.68, 0.26, 0.06] },
];

export interface CraftCost {
  materialBand: number;
  materials: number;
  gold: number;
  dust: number;
}

/** Cena receptu: slot nerozhoduje, rozhoduje cílová zóna a kvalita. */
export function craftCost(zone: number, quality: CraftQuality): CraftCost {
  const q = CRAFT_QUALITIES.find((x) => x.id === quality) ?? CRAFT_QUALITIES[0]!;
  const z = Math.max(1, Math.min(12, zone));
  return {
    materialBand: materialBand(z),
    materials: Math.round((6 + z * 2) * q.materialMult),
    gold: Math.round(90 * Math.pow(1.85, z - 1) * q.goldMult),
    dust: Math.round((4 + z * 2) * q.materialMult),
  };
}

export function rollCraftRarity(quality: CraftQuality, roll: number): string {
  const q = CRAFT_QUALITIES.find((x) => x.id === quality) ?? CRAFT_QUALITIES[0]!;
  const rarities = ["common", "rare", "epic", "legendary", "echo"];
  let acc = 0;
  for (let i = 0; i < rarities.length; i++) {
    acc += q.odds[i] ?? 0;
    if (roll < acc) return rarities[i]!;
  }
  return "common";
}

/** Esence schopností: odměna za elitu/bosse (aktivní hraní). */
export const essenceForKill = (isBoss: boolean, isElite: boolean): number =>
  isBoss ? 6 : isElite ? 2 : 0;

/** Rozebrání vlastní schopnosti vrátí část esence. */
export const dismantleRefund = (essenceCost: number): number =>
  Math.floor(essenceCost * 0.6);

export const WORKSHOP_TEXT = {
  forgeCs: "+1 úroveň předmětu, max +10 (+12 % síly).",
  forgeEn: "+1 item level, max +10 (+12% power).",
  craftCs: "Nový předmět podle slotu a zóny. Nikdy neselže.",
  craftEn: "A new item by slot and zone. Never fails.",
  workshopCs: "Vlastní schopnost z jádra, elementu a tvaru.",
  workshopEn: "A custom ability from core, element and shape.",
};
