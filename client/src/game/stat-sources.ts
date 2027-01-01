// Rozpad zdrojů statistiky hrdiny (2.5.0): po rozkliknutí statistiky
// v panelu Hrdina se ukáže každý předmět, buff, talent, souhvězdí,
// trvalé vylepšení, mazlíček, frakce, událost a Rozbřesk, který
// parametr mění, včetně hodnoty. Řádky se počítají stejnými vzorci
// jako engine (logic.derived): aditivní statistiky se sčítají,
// násobící mají plochý základ a řádky „×násobič“ – součin sedí
// s celkovou hodnotou z derived().stats (ověřuje testovací skript).
import { CLASS_DEFS, SLOTS, hashSeed, weaponIntervalFactor } from "./data";
import {
  activePetDef, activePetPassive, catalogsOf, catValue, dawnBonuses,
  derived, effectiveClassId, equippedSockets, factionRank, factionRepOf,
  factionZoneBonus, itemDisplayName, itemSpriteKind, itemStatContributions,
  masteryLevel, seasonalEvent, setCounts, weaponEvolution, weaponLevel,
  CLASS_ATTRIBUTES, type GameState, type HeroStatId,
} from "./logic";
import { WEAPON_ATTACKS } from "./hero-defs";
import { DAWN_NODES, ITEM_SETS, LEGENDARY_BY_ID } from "./dawn-defs";
import { FACTION_BY_ZONE } from "./living-defs";
import {
  PERMANENT_BY_ID, permanentStatOf,
  type PermanentStat,
} from "./progression-defs";
import { clickBonuses } from "./click-tree-defs";
import { heroStatCoef, resolvedHeroStats } from "./stats-defs";

export type StatSourceDisplay = "points" | "flat" | "percent" | "mult" | "perSec";

export interface StatSourceRow {
  kind: string;
  seed: number;
  nameCs: string;
  nameEn: string;
  /** vysvětlující poznámka (slot, úroveň, počet bodů…) */
  noteCs?: string;
  noteEn?: string;
  amount: number;
  display: StatSourceDisplay;
  /** dočasný buff: zobrazí se, ale není v celkovém čísle enginu */
  temporary?: boolean;
  /** aditivní skupina: procenta skupiny se nejdřív sečtou (Rozbřesk) */
  group?: string;
}

export interface StatBreakdown {
  rows: StatSourceRow[];
  /** celková hodnota podle enginu (derived().stats) */
  total: number;
  /** jak se řádky skládají do celku – krátká věta */
  formulaCs: string;
  formulaEn: string;
  /** hodnota narazila na strop statistiky */
  capped: boolean;
}

/** Aktivní dočasné buffy z arény (stav mimo save, drží App). */
export interface ActiveBuffInfo {
  id: "buffDmg" | "buffClick" | "shield" | "echoBuff";
  pct: number;
  remainSec: number;
}

const SLOT_CS: Record<string, string> = {
  weapon: "zbraň", gem: "gem", offhand: "druhá ruka", helm: "helma",
  armor: "zbroj", cloak: "plášť", gloves: "rukavice", boots: "boty",
  ring: "prsten", amulet: "amulet",
};
const SLOT_EN: Record<string, string> = {
  weapon: "weapon", gem: "gem", offhand: "offhand", helm: "helm",
  armor: "armor", cloak: "cloak", gloves: "gloves", boots: "boots",
  ring: "ring", amulet: "amulet",
};

export function statBreakdown(
  s: GameState, statId: HeroStatId, buffs: ActiveBuffInfo[] = [],
): StatBreakdown {
  const cats = catalogsOf(s);
  const d = derived(s);
  const cls = CLASS_DEFS.find((c) => c.id === effectiveClassId(s)) ?? CLASS_DEFS[0]!;
  const className = { cs: cls.cs, en: cls.en };
  const statDefs = resolvedHeroStats(cats.heroStats);
  const coef = (id: HeroStatId) => heroStatCoef(statDefs, id);
  const rows: StatSourceRow[] = [];
  const add = (row: StatSourceRow) => {
    if (!Number.isFinite(row.amount)) return;
    if (row.display === "mult" ? Math.abs(row.amount - 1) < 1e-9
      : Math.abs(row.amount) < 1e-9) return;
    rows.push(row);
  };
  const classRow = (amount: number, display: StatSourceDisplay,
    noteCs?: string, noteEn?: string) => add({
    kind: "class:" + cls.id, seed: hashSeed(cls.id),
    nameCs: className.cs, nameEn: className.en,
    noteCs, noteEn, amount, display,
  });
  /** Řádky nasazených předmětů pro danou statistiku (příspěvky
   * předmětu = stejná čísla jako detail předmětu). */
  const itemRows = (stat: HeroStatId, displays: string[],
    display: StatSourceDisplay) => {
    for (const slot of SLOTS) {
      const it = s.equipped[slot];
      if (!it) continue;
      let amount = 0;
      for (const c of itemStatContributions(it)) {
        if (c.stat === stat && displays.includes(c.display)) amount += c.amount;
      }
      add({
        kind: itemSpriteKind(it), seed: it.seed,
        nameCs: itemDisplayName(it, "cs"), nameEn: itemDisplayName(it, "en"),
        noteCs: SLOT_CS[slot], noteEn: SLOT_EN[slot],
        amount, display,
      });
    }
  };
  const talentRow = (idx: number, amount: number, display: StatSourceDisplay) => {
    const points = s.talents["talent" + idx] ?? 0;
    if (!points) return;
    const cat = cats.talents?.find((t) => t.id === "talent" + idx);
    add({
      kind: cat?.kind ?? "talent", seed: cat?.seed ?? hashSeed("talent" + idx),
      nameCs: cat?.nameCs ?? "Talent", nameEn: cat?.nameEn ?? "Talent",
      noteCs: `${points} b.`, noteEn: `${points} pts`,
      amount, display,
    });
  };
  const permanentRow = (stat: PermanentStat, display: StatSourceDisplay) => {
    for (const [id, countRaw] of Object.entries(s.permanent?.spent ?? {})) {
      const count = Math.max(0, Math.floor(Number(countRaw) || 0));
      if (!count) continue;
      const item = cats.levelUpgrades?.find((i) => i.id === id);
      const def = PERMANENT_BY_ID.get(id);
      const st = item ? permanentStatOf(item) : def?.stat ?? null;
      if (st !== stat) continue;
      const value = item && item.value !== 0 ? item.value : def?.value ?? 0;
      const amount = display === "mult" ? 1 + value * count : value * count;
      add({
        kind: item?.kind ?? def?.kind ?? "icon:sword",
        seed: item?.seed ?? hashSeed(id),
        nameCs: item?.nameCs ?? def?.nameCs ?? id,
        nameEn: item?.nameEn ?? def?.nameEn ?? id,
        noteCs: `${count} b.`, noteEn: `${count} pts`,
        amount, display,
      });
    }
  };
  // Souhvězdí: součet hodnot uzlů větve (engine sčítá stejně).
  const nodeSum = (prefix: string) => {
    let sum = 0; let count = 0;
    for (const id of s.constellation) {
      if (!id.startsWith(prefix)) continue;
      const node = cats.constellation?.find((n) => n.id === id);
      if (!node) continue;
      sum += node.value; count++;
    }
    return { sum, count };
  };
  const constellationRow = (prefix: string, amount: number,
    display: StatSourceDisplay) => {
    const { count } = nodeSum(prefix);
    if (!count) return;
    add({
      kind: "icon:constellation", seed: hashSeed("constellation-" + prefix),
      nameCs: "Souhvězdí", nameEn: "Constellation",
      noteCs: `${count} uzlů`, noteEn: `${count} nodes`,
      amount, display,
    });
  };
  // Rozbřesk rozdělený na strom / sety / legendární zbraň.
  const dawnSplit = (stat: string) => {
    let tree = 0, treeCount = 0;
    for (const node of DAWN_NODES) {
      if (!(s.dawnTree ?? []).includes(node.id)) continue;
      const amount = cats.dawnTree?.find((i) => i.id === node.id)?.value2
        ?? node.amount;
      if (node.stat === stat) { tree += amount; treeCount++; }
      if (node.id === "dawn-light-3" && stat === "xp") { tree += 0.15; treeCount++; }
      if (node.id === "dawn-light-4" && stat === "crit") { tree += 0.04; treeCount++; }
      if (node.id === "dawn-echo-3" && stat === "click") { tree += 0.25; treeCount++; }
      if (node.id === "dawn-voyage-4" && stat === "xp") { tree += 0.20; treeCount++; }
    }
    const setBonus = dawnBonuses(s).set;
    const setScale = 1 + setBonus;
    let sets = 0; const setNames: string[] = [];
    const counts = setCounts(s);
    for (const set of ITEM_SETS) {
      const count = counts[set.id] ?? 0;
      if (count < 2) continue;
      const cat = cats.sets?.find((i) => i.id === set.id);
      let gained = 0;
      if (set.bonus2.stat === stat) gained += (cat?.value ?? set.bonus2.amount) * setScale;
      if (count >= 4 && set.bonus4.stat === stat) {
        gained += (cat?.value2 ?? set.bonus4.amount) * setScale;
      }
      if (gained) { sets += gained; setNames.push(set.cs); }
    }
    let legendary = 0; let legName: { cs: string; en: string } | null = null;
    const weapon = s.equipped.weapon;
    if (weapon?.legendaryId) {
      const leg = LEGENDARY_BY_ID.get(weapon.legendaryId);
      if (leg && leg.effect.stat === stat) {
        legendary = leg.effect.amount;
        legName = { cs: leg.cs, en: leg.en };
      }
    }
    return { tree, treeCount, sets, setNames, legendary, legName };
  };
  const dawnRows = (stat: string, display: StatSourceDisplay,
    scale = 1) => {
    const split = dawnSplit(stat);
    // Bonusy Rozbřesku se v enginu sčítají do jednoho násobiče
    // (1 + strom + sety + legendárka), proto řádky nesou procenta
    // ve skupině "dawn", ne samostatné násobiče.
    const effDisplay: StatSourceDisplay = display === "mult" ? "percent" : display;
    const conv = (v: number) => v * scale;
    const group = display === "mult" ? "dawn" : undefined;
    if (split.tree) add({
      kind: "icon:dawn", seed: hashSeed("dawn-tree"),
      nameCs: "Strom úsvitu", nameEn: "Dawn Tree",
      noteCs: `${split.treeCount} uzlů`, noteEn: `${split.treeCount} nodes`,
      amount: conv(split.tree), display: effDisplay, group,
    });
    if (split.sets) add({
      kind: "icon:bag", seed: hashSeed("sets"),
      nameCs: "Sety výbavy", nameEn: "Gear sets",
      noteCs: split.setNames.join(", "), noteEn: split.setNames.join(", "),
      amount: conv(split.sets), display: effDisplay, group,
    });
    if (split.legendary && split.legName) add({
      kind: "legendary:" + (s.equipped.weapon?.legendaryId ?? ""),
      seed: s.equipped.weapon?.seed ?? 1,
      nameCs: split.legName.cs, nameEn: split.legName.en,
      noteCs: "legendární zbraň", noteEn: "legendary weapon",
      amount: conv(split.legendary), display: effDisplay, group,
    });
  };
  const petBonus = activePetPassive(s);
  const petDef = activePetDef(s);
  const petStat = (stat: string) => (petBonus?.stat === stat ? petBonus.amount : 0);
  const petRow = (stat: string, display: StatSourceDisplay, scale = 1) => {
    const amount = petStat(stat) * scale;
    if (!amount || !petDef) return;
    add({
      kind: "pet:" + petDef.id,
      seed: cats.pets?.find((x) => x.id === petDef.id)?.seed ?? hashSeed(petDef.id),
      nameCs: petDef.cs, nameEn: petDef.en,
      noteCs: "mazlíček", noteEn: "pet",
      amount: display === "mult" ? 1 + amount : amount, display,
    });
  };
  const seasonal = seasonalEvent();
  const seasonalStrength = catValue(cats, "events", seasonal.id, seasonal.strength);
  const seasonalStat = (stat: string) =>
    (seasonal.stat === stat ? seasonalStrength : 0);
  const seasonalRow = (stat: string, display: StatSourceDisplay, scale = 1) => {
    const amount = seasonalStat(stat) * scale;
    if (!amount) return;
    const cat = cats.events?.find((e) => e.id === seasonal.id);
    add({
      kind: "event:" + seasonal.id, seed: cat?.seed ?? hashSeed(seasonal.id),
      nameCs: cat?.nameCs ?? seasonal.cs, nameEn: cat?.nameEn ?? seasonal.en,
      noteCs: "sezónní událost", noteEn: "seasonal event",
      amount: display === "mult" ? 1 + amount : amount, display,
    });
  };
  const factionBonus = factionZoneBonus(s);
  const factionRow = (display: StatSourceDisplay) => {
    if (!factionBonus) return;
    const faction = FACTION_BY_ZONE.get(s.zone);
    if (!faction) return;
    const cat = cats.factions?.find((f) => f.id === faction.id);
    add({
      kind: "faction:" + faction.id, seed: cat?.seed ?? hashSeed(faction.id),
      nameCs: cat?.nameCs ?? faction.cs, nameEn: cat?.nameEn ?? faction.en,
      noteCs: `frakce · hodnost ${factionRank(factionRepOf(s, faction.id))}`,
      noteEn: `faction · rank ${factionRank(factionRepOf(s, faction.id))}`,
      amount: display === "mult" ? 1 + factionBonus : factionBonus, display,
    });
  };
  const eclipseRow = (display: StatSourceDisplay) => {
    if (!s.cores) return;
    add({
      kind: "currency:cores", seed: hashSeed("cores"),
      nameCs: "Sluneční jádra", nameEn: "Solar cores",
      noteCs: `${s.cores}× Zatmění`, noteEn: `${s.cores}× Eclipse`,
      amount: display === "mult" ? 1 + s.cores * 0.12 : s.cores * 0.12, display,
    });
  };
  const buffRows = () => {
    for (const buff of buffs) {
      const affects = (buff.id === "buffDmg"
          && (statId === "damage" || statId === "tapPower"))
        || (buff.id === "buffClick" && statId === "tapPower")
        || (buff.id === "shield" && statId === "shield");
      if (!affects) continue;
      const sec = Math.max(0, buff.remainSec).toFixed(0);
      add({
        kind: buff.id === "shield" ? "icon:shield" : "fx:fx-cast",
        seed: hashSeed(buff.id),
        nameCs: buff.id === "shield" ? "Štít ze schopnosti"
          : buff.id === "buffClick" ? "Buff klepnutí" : "Buff poškození",
        nameEn: buff.id === "shield" ? "Ability shield"
          : buff.id === "buffClick" ? "Tap buff" : "Damage buff",
        noteCs: `dočasný · zbývá ${sec} s, není v celku`,
        noteEn: `temporary · ${sec}s left, not in total`,
        amount: buff.pct,
        display: buff.id === "shield" ? "flat" : "percent", temporary: true,
      });
    }
  };

  const talentValue = (idx: number) =>
    cats.talents?.find((t) => t.id === "talent" + idx)?.value ?? 0.04;
  const talentEffect = (idx: number) =>
    (s.talents["talent" + idx] ?? 0) * talentValue(idx);
  const classAttr = CLASS_ATTRIBUTES[cls.id] ?? CLASS_ATTRIBUTES.knight!;
  const attrLevel = (s.level - 1) * 0.25;
  const levelRow = (amount: number, display: StatSourceDisplay) => add({
    kind: "icon:xp", seed: hashSeed("level"),
    nameCs: `Úroveň ${s.level}`, nameEn: `Level ${s.level}`,
    amount, display,
  });

  let formulaCs = "Součet řádků = celková hodnota.";
  let formulaEn = "Rows add up to the total.";
  let capped = false;
  const total = d.stats[statId];

  switch (statId) {
    case "strength": case "dexterity": case "intellect":
    case "vitality": case "luck": {
      const talentIdx = statId === "strength" ? 0 : statId === "dexterity" ? 1
        : statId === "vitality" ? 2 : statId === "luck" ? 3 : 5;
      const talentPoints = statId === "luck"
        ? (s.talents.talent3 ?? 0) * 10
        : (s.talents["talent" + talentIdx] ?? 0) * 3;
      classRow(classAttr[statId] ?? 10, "points", "základ třídy", "class base");
      levelRow(attrLevel, "points");
      talentRow(talentIdx, talentPoints, "points");
      if (statId === "luck") {
        constellationRow("luck", nodeSum("luck").sum / 0.004, "points");
        petRow("luck", "points", 1 / 0.004);
        seasonalRow("luck", "points", 1 / 0.004);
        dawnRows("luck", "points", 1 / 0.004);
      }
      itemRows(statId, ["points", "percent"], "points");
      break;
    }
    case "defense": case "resistance": {
      itemRows(statId, ["points", "percent"], "points");
      if (!rows.length) rows.push({
        kind: statId === "defense" ? "icon:defense" : "icon:resistance",
        seed: hashSeed(statId),
        nameCs: "Žádná výbava", nameEn: "No gear",
        noteCs: "body dávají zbroj, štít, boty a plášť",
        noteEn: "points come from armor, shield, boots and cloak",
        amount: 0, display: "points",
      });
      break;
    }
    case "damage": case "maxHp": {
      const isDmg = statId === "damage";
      if (isDmg) {
        classRow(catValue(cats, "classes", cls.id, cls.dmg), "flat",
          "základ třídy", "class base");
        itemRows("damage", ["flat"], "flat");
      } else {
        classRow(cls.hp, "flat", "základ třídy", "class base");
        itemRows("maxHp", ["flat"], "flat");
      }
      formulaCs = "(základ + výbava) × násobiče; Rozbřesk se sčítá do jednoho ×.";
      formulaEn = "(base + gear) × multipliers; Dawn bonuses add into one ×.";
      levelRow(1 + (s.level - 1) * 0.08, "mult");
      const upg = isDmg ? s.upgrades.dmg : s.upgrades.hp;
      if (upg) add({
        kind: isDmg ? "icon:sword" : "icon:heart", seed: hashSeed("upgrade"),
        nameCs: isDmg ? "Vylepšení poškození" : "Vylepšení životů",
        nameEn: isDmg ? "Damage upgrade" : "Health upgrade",
        noteCs: `úroveň ${upg}`, noteEn: `level ${upg}`,
        amount: 1 + upg * (isDmg ? 0.15 : 0.20), display: "mult",
      });
      if (isDmg) {
        const weaponItem = s.equipped.weapon;
        const wLevel = weaponLevel(weaponItem);
        const wEvo = weaponEvolution(weaponItem).stage;
        const mastery = weaponItem ? masteryLevel(s, weaponItem.baseIdx) : 0;
        const gemTier = s.equipped.gem?.gemTier ?? 1;
        const socketMult = 1 + (equippedSockets(s) - 1) * 0.5;
        if (weaponItem) add({
          kind: itemSpriteKind(weaponItem), seed: weaponItem.seed,
          nameCs: itemDisplayName(weaponItem, "cs"),
          nameEn: itemDisplayName(weaponItem, "en"),
          noteCs: `úroveň zbraně ${wLevel} · evoluce ${wEvo} · mistrovství ${mastery}`,
          noteEn: `weapon level ${wLevel} · evolution ${wEvo} · mastery ${mastery}`,
          amount: 1 + Math.max(0, wLevel - 1) * 0.02 + wEvo * 0.08 + mastery * 0.015,
          display: "mult",
        });
        if (s.equipped.gem) add({
          kind: itemSpriteKind(s.equipped.gem), seed: s.equipped.gem.seed,
          nameCs: itemDisplayName(s.equipped.gem, "cs"),
          nameEn: itemDisplayName(s.equipped.gem, "en"),
          noteCs: `stupeň gemu ${gemTier}/5`, noteEn: `gem tier ${gemTier}/5`,
          amount: 1 + (gemTier - 1) * 0.06 * socketMult, display: "mult",
        });
        constellationRow("power", 1 + nodeSum("power").sum, "mult");
        talentRow(0, 1 + talentEffect(0), "mult");
        eclipseRow("mult");
        petRow("dmg", "mult");
        factionRow("mult");
        dawnRows("dmg", "mult");
        permanentRow("damage", "mult");
        add({
          kind: "icon:strength", seed: hashSeed("stat-strength"),
          nameCs: "Síla", nameEn: "Strength",
          noteCs: `${Math.round(d.strength)} bodů`, noteEn: `${Math.round(d.strength)} pts`,
          amount: 1 + d.strength * coef("strength").coef, display: "mult",
        });
      } else {
        talentRow(2, 1 + talentEffect(2), "mult");
        eclipseRow("mult");
        petRow("hp", "mult");
        dawnRows("hp", "mult");
        permanentRow("vitality", "mult");
        add({
          kind: "icon:vitality", seed: hashSeed("stat-vitality"),
          nameCs: "Vitalita", nameEn: "Vitality",
          noteCs: `${Math.round(d.vitality)} bodů`, noteEn: `${Math.round(d.vitality)} pts`,
          amount: 1 + d.vitality * coef("vitality").coef, display: "mult",
        });
      }
      break;
    }
    case "critChance": {
      classRow(cls.crit, "percent", "základ třídy", "class base");
      itemRows("critChance", ["percent"], "percent");
      petRow("crit", "percent");
      dawnRows("crit", "percent");
      const weaponItem = s.equipped.weapon;
      const attackDef = weaponItem ? WEAPON_ATTACKS[weaponItem.baseIdx % 6] : undefined;
      if (attackDef?.critBonus && weaponItem) add({
        kind: itemSpriteKind(weaponItem), seed: weaponItem.seed,
        nameCs: itemDisplayName(weaponItem, "cs"),
        nameEn: itemDisplayName(weaponItem, "en"),
        noteCs: langNote(attackDef.cs, "druh zbraně"),
        noteEn: langNote(attackDef.en, "weapon kind"),
        amount: attackDef.critBonus, display: "percent",
      });
      const mastery = weaponItem ? masteryLevel(s, weaponItem.baseIdx) : 0;
      if (mastery) add({
        kind: "icon:crit", seed: hashSeed("mastery"),
        nameCs: "Mistrovství zbraně", nameEn: "Weapon mastery",
        noteCs: `úroveň ${mastery}`, noteEn: `level ${mastery}`,
        amount: mastery * 0.002, display: "percent",
      });
      permanentRow("precision", "percent");
      add({
        kind: "icon:dexterity", seed: hashSeed("stat-dexterity"),
        nameCs: "Obratnost", nameEn: "Dexterity",
        noteCs: `${Math.round(d.dexterity)} bodů`, noteEn: `${Math.round(d.dexterity)} pts`,
        amount: d.dexterity * coef("dexterity").coef, display: "percent",
      });
      capped = rows.reduce((a, r) => a + r.amount, 0) > total + 1e-9;
      if (capped) {
        formulaCs = `Součet řádků, strop ${Math.round((coef("critChance").cap || 0.85) * 100)} %.`;
        formulaEn = `Rows add up, capped at ${Math.round((coef("critChance").cap || 0.85) * 100)}%.`;
      }
      break;
    }
    case "critDamage": {
      add({
        kind: "icon:burst", seed: hashSeed("crit-base"),
        nameCs: "Základ", nameEn: "Base",
        amount: 2.2, display: "mult",
      });
      permanentRow("ferocity", "percent");
      itemRows("critDamage", ["percent"], "percent");
      formulaCs = "Základ ×2,2 + příplatky = násobič kritu.";
      formulaEn = "Base ×2.2 + bonuses = crit multiplier.";
      break;
    }
    case "attackSpeed": {
      const weapon = s.equipped.weapon;
      const classInterval = cats.classes?.find((c) => c.id === cls.id)?.value2
        ?? cls.interval;
      const baseInterval = Math.min(4.0, Math.max(2.5,
        classInterval * (weapon ? weaponIntervalFactor(weapon.baseIdx) : 1)));
      add({
        kind: weapon ? itemSpriteKind(weapon) : "class:" + cls.id,
        seed: weapon?.seed ?? hashSeed(cls.id),
        nameCs: weapon ? itemDisplayName(weapon, "cs") : className.cs,
        nameEn: weapon ? itemDisplayName(weapon, "en") : className.en,
        noteCs: `základní interval ${baseInterval.toFixed(1).replace(".", ",")} s`,
        noteEn: `base interval ${baseInterval.toFixed(1)}s`,
        amount: 1 / baseInterval, display: "flat",
      });
      itemRows("attackSpeed", ["percent"], "percent");
      constellationRow("speed", nodeSum("speed").sum, "percent");
      talentRow(1, talentEffect(1), "percent");
      add({
        kind: "icon:dexterity", seed: hashSeed("stat-dexterity"),
        nameCs: "Obratnost", nameEn: "Dexterity",
        noteCs: `${Math.round(d.dexterity)} bodů`, noteEn: `${Math.round(d.dexterity)} pts`,
        amount: d.dexterity * 0.0004, display: "percent",
      });
      formulaCs = "Interval = základ / (1 + bonusy), min. 2,2 s. Rychlost = 1 / interval.";
      formulaEn = "Interval = base / (1 + bonuses), min 2.2s. Speed = 1 / interval.";
      capped = d.interval <= 2.2 + 1e-9;
      break;
    }
    case "tapPower": {
      const clickFraction = Math.max(0,
        catValue(cats, "balance", "clickDamageFraction", 0.012));
      add({
        kind: "icon:hand", seed: hashSeed("tap-base"),
        nameCs: "Základ klepnutí", nameEn: "Tap base",
        noteCs: `${(clickFraction * 100).toFixed(1).replace(".", ",")} % zásahu hrdiny`,
        noteEn: `${(clickFraction * 100).toFixed(1)}% of hero hit`,
        amount: d.dmg * clickFraction, display: "flat",
      });
      // (1 + clickBonus×1,5 + talent + třída + trvalé) je jeden
      // součtový násobič v enginu – řádky ho rozepisují po částech.
      let clickBonus = 0;
      for (const slot of SLOTS) {
        const it = s.equipped[slot];
        if (!it) continue;
        for (const a of it.affixes) if (a.id === "click") clickBonus += a.value;
      }
      const talent4 = (s.talents.talent4 ?? 0) * talentValue(4) * 2;
      const classClick = cls.id === "bard" || cls.id === "necromancer" ? 0.15 : 0;
      if (clickBonus) add({
        kind: "icon:hand", seed: hashSeed("click-affix"),
        nameCs: "Affix Síla kliku", nameEn: "Click power affix",
        noteCs: "nasazená výbava", noteEn: "equipped gear",
        amount: clickBonus * 1.5,
        display: "percent",
      });
      if (talent4) talentRow(4, talent4, "percent");
      if (classClick) classRow(classClick, "percent", "bonus třídy", "class bonus");
      permanentRow("click", "percent");
      formulaCs = "Základ × (1 + součet %) × další násobiče = celek.";
      formulaEn = "Base × (1 + sum of %) × other multipliers = total.";
      if (s.upgrades.click) add({
        kind: "icon:hand", seed: hashSeed("upgrade-click"),
        nameCs: "Vylepšení klepnutí", nameEn: "Tap upgrade",
        noteCs: `úroveň ${s.upgrades.click}`, noteEn: `level ${s.upgrades.click}`,
        amount: 1 + s.upgrades.click * 0.25, display: "mult",
      });
      petRow("click", "mult");
      dawnRows("click", "mult");
      const tree = clickBonuses(s, cats.clickTree);
      if (tree.clickDmg) add({
        kind: "icon:clickTree", seed: hashSeed("clickTree"),
        nameCs: "Strom klikání", nameEn: "Click Tree",
        noteCs: `${tree.totalLevels} úrovní uzlů`,
        noteEn: `${tree.totalLevels} node levels`,
        amount: 1 + tree.clickDmg, display: "mult",
      });
      if (tree.comboLevelDmg && s.comboLevel > 1) add({
        kind: "icon:clickTree", seed: hashSeed("clickTree-combo"),
        nameCs: "Strom klikání · combo", nameEn: "Click Tree · combo",
        noteCs: `combo Lv ${s.comboLevel}`, noteEn: `combo Lv ${s.comboLevel}`,
        amount: 1 + tree.comboLevelDmg * (s.comboLevel - 1), display: "mult",
      });
      add({
        kind: "fx:fx-combo", seed: 777,
        nameCs: `Combo Lv ${s.comboLevel}`, nameEn: `Combo Lv ${s.comboLevel}`,
        noteCs: "násobič klepnutí", noteEn: "tap multiplier",
        amount: d.comboMultiplier, display: "mult",
      });
      break;
    }
    case "lifesteal": case "shield": case "cooldownReduction": {
      itemRows(statId, ["percent"], "percent");
      const cap = coef(statId).cap;
      capped = cap > 0 && rows.reduce((a, r) => a + r.amount, 0) > total + 1e-9;
      if (capped) {
        formulaCs = `Součet řádků, strop ${Math.round(cap * 100)} %.`;
        formulaEn = `Rows add up, capped at ${Math.round(cap * 100)}%.`;
      }
      if (!rows.length) rows.push({
        kind: statId === "shield" ? "icon:shield"
          : statId === "lifesteal" ? "icon:lifesteal" : "icon:cooldown",
        seed: hashSeed(statId),
        nameCs: "Žádná výbava", nameEn: "No gear",
        noteCs: "dávají affixy a štít v ruce",
        noteEn: "comes from affixes and the offhand shield",
        amount: 0, display: "percent",
      });
      break;
    }
    case "regeneration": {
      add({
        kind: "icon:regen", seed: hashSeed("regen-base"),
        nameCs: "Základ", nameEn: "Base",
        noteCs: "0,25 % max. životů/s", noteEn: "0.25% of max HP/s",
        amount: d.maxHp * 0.0025, display: "perSec",
      });
      for (const slot of SLOTS) {
        const it = s.equipped[slot];
        if (!it) continue;
        let amount = 0;
        for (const c of itemStatContributions(it)) {
          if (c.stat === "regeneration") amount += c.amount * d.maxHp;
        }
        add({
          kind: itemSpriteKind(it), seed: it.seed,
          nameCs: itemDisplayName(it, "cs"), nameEn: itemDisplayName(it, "en"),
          noteCs: SLOT_CS[slot], noteEn: SLOT_EN[slot],
          amount, display: "perSec",
        });
      }
      petRow("regen", "perSec", d.maxHp);
      break;
    }
    case "goldBonus": case "xpBonus": {
      const isGold = statId === "goldBonus";
      add({
        kind: isGold ? "icon:gold" : "icon:xp", seed: hashSeed(statId + "-base"),
        nameCs: "Základ", nameEn: "Base",
        noteCs: "100 % odměn", noteEn: "100% of rewards",
        amount: 1, display: "mult",
      });
      formulaCs = "Součin násobičů − 100 % = bonus; Rozbřesk se sčítá.";
      formulaEn = "Product of multipliers − 100% = bonus; Dawn adds up.";
      if (isGold) {
        itemRows("goldBonus", ["percent"], "percent");
        constellationRow("luck", 1 + nodeSum("luck").sum * 0.5, "mult");
        eclipseRow("mult");
        petRow("gold", "mult");
        factionRow("mult");
        seasonalRow("gold", "mult");
        dawnRows("gold", "mult");
        permanentRow("fortune", "mult");
      } else {
        eclipseRow("mult");
        petRow("xp", "mult");
        seasonalRow("xp", "mult");
        dawnRows("xp", "mult");
        itemRows("xpBonus", ["percent"], "percent");
      }
      break;
    }
    case "lootChance": {
      const lootTable = cats.loot?.find((l) => l.id === "z" + s.zone + "-loot");
      add({
        kind: "zone:z" + s.zone, seed: hashSeed("zone" + s.zone),
        nameCs: `Zóna ${s.zone}`, nameEn: `Zone ${s.zone}`,
        noteCs: "základ zóny", noteEn: "zone base",
        amount: lootTable?.value ?? 0.14, display: "percent",
      });
      add({
        kind: "icon:clover", seed: hashSeed("stat-luck"),
        nameCs: "Štěstí", nameEn: "Luck",
        noteCs: `${Math.round(d.luckPoints)} bodů · 25 b. = +1 %`,
        noteEn: `${Math.round(d.luckPoints)} pts · 25 pts = +1%`,
        amount: d.luck * 0.1, display: "percent",
      });
      itemRows("lootChance", ["percent"], "percent");
      if (s.difficulty === "hardcore") add({
        kind: "boss:0", seed: hashSeed("hardcore"),
        nameCs: "Hardcore", nameEn: "Hardcore",
        amount: 0.12, display: "percent",
      });
      break;
    }
  }
  buffRows();
  return { rows, total, formulaCs, formulaEn, capped };
}

function langNote(name: string, kind: string): string {
  return `${name} · ${kind}`;
}

/** Kontrola rozpadu proti enginu (testy/screenshoty): přepočítá
 * celek z řádků podle vzorce statistiky a vrátí relativní chybu. */
export function breakdownCheck(s: GameState, statId: HeroStatId): number {
  const { rows, total, capped } = statBreakdown(s, statId);
  const live = rows.filter((r) => !r.temporary);
  let computed: number;
  const dawnPct = live.filter((r) => r.group === "dawn")
    .reduce((a, r) => a + r.amount, 0);
  if (statId === "damage" || statId === "maxHp") {
    const flat = live.filter((r) => r.display === "flat")
      .reduce((a, r) => a + r.amount, 0);
    const mult = live.filter((r) => r.display === "mult")
      .reduce((a, r) => a * r.amount, 1);
    computed = flat * (1 + dawnPct) * mult;
  } else if (statId === "tapPower") {
    const flat = live.filter((r) => r.display === "flat")
      .reduce((a, r) => a + r.amount, 0);
    const pct = live.filter((r) => r.display === "percent" && r.group !== "dawn")
      .reduce((a, r) => a + r.amount, 0);
    const mult = live.filter((r) => r.display === "mult")
      .reduce((a, r) => a * r.amount, 1);
    computed = flat * (1 + pct) * (1 + dawnPct) * mult;
  } else if (statId === "goldBonus" || statId === "xpBonus") {
    const pct = live.filter((r) => r.display === "percent" && r.group !== "dawn")
      .reduce((a, r) => a + r.amount, 0);
    const mult = live.filter((r) => r.display === "mult")
      .reduce((a, r) => a * r.amount, 1);
    computed = (1 + pct) * (1 + dawnPct) * mult - 1;
  } else if (statId === "critDamage") {
    computed = live.reduce((a, r) => a + (r.display === "mult" ? r.amount : r.amount), 0);
  } else if (statId === "attackSpeed") {
    const base = live.find((r) => r.display === "flat")?.amount ?? 0;
    const pct = live.filter((r) => r.display === "percent")
      .reduce((a, r) => a + r.amount, 0);
    const interval = Math.min(4.2, Math.max(2.2, (1 / base) / (1 + pct)));
    computed = 1 / interval;
  } else {
    computed = live.reduce((a, r) => a + r.amount, 0);
    if (capped) computed = Math.min(computed, total);
  }
  const denom = Math.max(1e-9, Math.abs(total));
  return Math.abs(computed - total) / denom;
}
