// Generuje release/schopnosti/SEZNAM-SCHOPNOSTI.md z dat hry
// (2.3.0): všech 44 třídních schopností + 11 ultimátek + 25 typů
// dílny s popisem, min–max poškozením, cooldownem, násobkem,
// efektem, cílem, škálováním, cenou upgradu a vhodností.
// Použití: bun scripts/generate-ability-list.mjs
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { ABILITY_NAMES, CLASS_DEFS } from "../client/src/game/data.ts";
import {
  ABILITY_DEFS, ULTIMATE_DEFS, abilityEffectText,
} from "../client/src/game/ability-defs.ts";
import { ABILITY_CORES, CORE_FAMILIES } from "../client/src/game/workshop-defs.ts";
import { abilityVersus, versusLabel } from "../client/src/game/versus.ts";
import { GAME_VERSION } from "../client/src/game/version.ts";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const outDir = join(root, "release", "schopnosti");
mkdirSync(outDir, { recursive: true });

// Příklad min–max: zásah hrdiny 100, základní kritický násobič 2,2
// (derived().critMult bez bonusů). Ve hře se čísla počítají živě.
const EXAMPLE_HIT = 100;
const BASE_CRIT_MULT = 2.2;
const num = (n) => {
  const v = Math.round(n * 10) / 10;
  return Number.isInteger(v) ? String(v) : String(v).replace(".", ",");
};
const mult = (n) => "×" + num(n);
const dmgRange = (m) =>
  `${num(EXAMPLE_HIT * m)}–${num(EXAMPLE_HIT * m * BASE_CRIT_MULT)}`;
const versusText = (params, m, cd) =>
  abilityVersus(params, m, cd)
    .map((c) => `${versusLabel(c.id, "cs")} ${"●".repeat(c.strength)}${"○".repeat(3 - c.strength)}`)
    .join(", ");
const effectText = (params) =>
  abilityEffectText(params, 0, "cs") || "—";
const extraText = (params) => {
  const parts = [];
  if (params.hits > 1) parts.push(`${params.hits} zásahů`);
  if (params.critBonus > 0) {
    parts.push(`+${num(params.critBonus * 100)} p. b. kritu`);
  }
  return parts.join(", ");
};

const lines = [];
lines.push(`# Seznam základních schopností — Ozvěny pixelového království ${GAME_VERSION}`);
lines.push("");
lines.push("Všechny základní schopnosti hry: **44 třídních** (11 tříd × 4),");
lines.push("**11 ultimátek** a **25 základních typů dílny schopností**.");
lines.push("Dokument se generuje z dat hry (`scripts/generate-ability-list.mjs`),");
lines.push("takže čísla sedí s enginem. Ve hře se popis zobrazuje jednotně:");
lines.push("ikona + název, cooldown, jedna věta co dělá, čip efektu a 4 dlaždice (Poškození, Cooldown, Kritická šance, Efekt/Cíl)");
lines.push("popis jednou větou, seznam vylepšení a štítky „Proti komu vhodné“.");
lines.push("");
lines.push("## Jak čísla číst");
lines.push("");
lines.push("- **Násobič** = kolikrát zásah hrdiny schopnost způsobí.");
lines.push(`- **Min–max poškození** je příklad při zásahu hrdiny ${EXAMPLE_HIT}:`);
lines.push(`  min = zásah bez kritu, max = kritický zásah (základní krit ${mult(BASE_CRIT_MULT)}).`);
lines.push("  Ve hře se počítá z aktuálního zásahu, kritu a bonusů.");
lines.push("- **Cooldown** běží jen při aktivní hře; zkracuje ho redukce");
lines.push("  cooldownů. Ultimátka má základní cooldown 50 s.");
lines.push("- **Cíl** je vždy 1 aktuální nepřítel (podpůrné efekty míří na");
lines.push("  hrdinu/družinu, zásah přesto padne na nepřítele).");
lines.push("- **Co určuje sílu:** tvůj zásah; Inteligence ji dál zvyšuje.");
lines.push("  léčení a štíty škálují z max. životů hrdiny.");
lines.push("- **Vylepšení** (třídní schopnosti i ultimátka): +15 % násobiče");
lines.push("  i velikosti efektu za úroveň. Cena ve zlatě:");
lines.push("  `floor(120 × 2,02^úroveň × 2,5^(nejvyšší zóna − 1))`,");
lines.push("  např. +0→+1 v zóně 1 stojí 120 zlata.");
lines.push("- **Vhodné proti** se odvozuje z efektu podle enginu (stejná");
lines.push("  pravidla jako štítky ve hře); ●●● = nejsilnější doporučení.");
lines.push("");

lines.push("## Třídní schopnosti a ultimátky");
lines.push("");
for (const cls of CLASS_DEFS) {
  lines.push(`### ${cls.cs} (${cls.en})`);
  lines.push("");
  lines.push(`${cls.descCs} Základní zásah ${cls.dmg}, interval ${num(cls.interval)} s, životy ${cls.hp}, krit ${num(cls.crit * 100)} %.`);
  lines.push("");
  lines.push("| Schopnost | Min–max dmg* | Násobič | Cooldown | Efekt | Vhodné proti |");
  lines.push("|---|---|---|---|---|---|");
  const names = ABILITY_NAMES[cls.id] ?? [];
  const defs = ABILITY_DEFS[cls.id] ?? [];
  names.forEach(([cs, en], i) => {
    const def = defs[i];
    if (!def) return;
    const extra = extraText(def.params);
    const effect = [effectText(def.params), extra].filter((x) => x && x !== "—").join("; ") || "—";
    lines.push(
      `| ${cs} (${en}) | ${dmgRange(def.mult)} | ${mult(def.mult)} | ${num(def.cooldown)} s | ${effect} | ${versusText(def.params, def.mult, def.cooldown)} |`);
  });
  const ult = ULTIMATE_DEFS[cls.id];
  if (ult) {
    const extra = extraText(ult.def.params);
    const effect = [effectText(ult.def.params), extra].filter((x) => x && x !== "—").join("; ") || "—";
    lines.push(
      `| **Ultimátka: ${ult.nameCs}** (${ult.nameEn}) | ${dmgRange(ult.def.mult)} | ${mult(ult.def.mult)} | 50 s | ${effect} | ${versusText(ult.def.params, ult.def.mult, 50)} |`);
  }
  lines.push("");
}
lines.push(`\\* Min–max při zásahu hrdiny ${EXAMPLE_HIT} a kritu ${mult(BASE_CRIT_MULT)}; ve hře živě z aktuálních statů.`);
lines.push("");

lines.push("## Základní typy dílny schopností (25)");
lines.push("");
lines.push("Z těchto typů (jader) si v dílně skládáš vlastní schopnost:");
lines.push("jádro + element + tvar/cíl + spouštěč + vedlejší efekt +");
lines.push("cena/riziko + posílení (1 267 200 kombinací). Cena jádra je");
lines.push("základní cena v esenci schopností; komponenty cenu násobí.");
lines.push("Vylepšení vlastní schopnosti: +15 % za úroveň jako u třídních.");
lines.push("");
for (const family of CORE_FAMILIES) {
  const cores = ABILITY_CORES.filter((c) => c.family === family.id);
  if (cores.length === 0) continue;
  lines.push(`### ${family.cs} (${family.en})`);
  lines.push("");
  lines.push("| Typ | Min–max dmg* | Násobič | Cooldown | Efekt | Esence | Odemčení | Vhodné proti |");
  lines.push("|---|---|---|---|---|---|---|---|");
  for (const core of cores) {
    const extra = extraText(core.params);
    const effect = [effectText(core.params), extra].filter((x) => x && x !== "—").join("; ") || "—";
    const unlock = `zóna ${core.unlockZone}`
      + (core.unlockPrestiges > 0 ? `, prestige ${core.unlockPrestiges}` : "");
    lines.push(
      `| ${core.nameCs} (${core.nameEn}) | ${dmgRange(core.mult)} | ${mult(core.mult)} | ${num(core.cooldown)} s | ${effect} | ${core.essenceCost} | ${unlock} | ${versusText(core.params, core.mult, core.cooldown)} |`);
  }
  lines.push("");
  for (const core of cores) {
    lines.push(`- **${core.nameCs}** — ${core.descCs} ${core.logicCs} Účel: ${core.purposeCs} Cíl: ${core.targetCs}.`);
  }
  lines.push("");
}

lines.push("## Poznámky");
lines.push("");
lines.push("- Čísla jsou základní hodnoty bez úrovně vylepšení a bez");
lines.push("  editorových úprav; editor (kategorie Schopnosti) je může");
lines.push("  přepsat a hra i tooltipy pak počítají z nových hodnot.");
lines.push("- Stropy efektů (DoT, zpomalení, zranitelnost, štít, léčení…)");
lines.push("  hlídá validátor pravidel schopností; podrobnosti jsou ve");
lines.push("  wiki hry a v dokumentaci systémů (docs/).");
lines.push("");

const out = join(outDir, "SEZNAM-SCHOPNOSTI.md");
writeFileSync(out, lines.join("\n"));
console.log(`Seznam schopností ${GAME_VERSION} hotový: ${out}`);
console.log(`  třídních: ${CLASS_DEFS.length * 4}, ultimátek: ${Object.keys(ULTIMATE_DEFS).length}, typů dílny: ${ABILITY_CORES.length}`);
