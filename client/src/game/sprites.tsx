// Moderní čistý pixel art: každý prvek má vlastní unikátní pixel asset
// generovaný z pixelové mřížky (žádné SVG). Stejný asset se používá
// v batohu, na zemi i na postavě. Seed určuje paletu a detaily,
// hash assetu je vidět v editoru.
import { memo, useEffect, useRef, useSyncExternalStore } from "react";
import { hashSeed, RARITIES, ZONE_DEFS } from "./data";
import { GEM_BY_ID } from "./hero-defs";
import { FX_BY_ID, drawFxPattern } from "./fx-defs";
import { assetGroupForKind } from "./rules-defs";
import { CORE_BY_ID, ELEMENT_MODS } from "./workshop-defs";

function rng(seed: number) {
  let s = (seed * 2654435761) >>> 0 || 1;
  return () => {
    s ^= s << 13; s ^= s >>> 17; s ^= s << 5; s >>>= 0;
    return s / 4294967296;
  };
}

const PALETTES: [string, string, string, string][] = [
  // [primary, dark, light, accent] – nový grafický balík 0.8.0:
  // sytější barvy, silnější světlo zprava nahoře, hlubší stíny.
  ["#3d9bff", "#1d4e9e", "#bfe6ff", "#F2B84B"],
  ["#f0564f", "#93262e", "#ffb59d", "#F3CB68"],
  ["#35d99a", "#14704e", "#baffd9", "#F6D488"],
  ["#a86bff", "#552a9e", "#CDBBF0", "#43DCC2"],
  ["#F0B85A", "#9e5a14", "#ffe9ba", "#F06B78"],
  ["#22e6c4", "#0f7a68", "#bafff2", "#F2B84B"],
  ["#EF7B91", "#9e2f68", "#ffd0e6", "#75B9F2"],
  ["#d7e2f5", "#6d7ea3", "#ffffff", "#63A8E8"],
  ["#a87c4f", "#5d4630", "#e3c491", "#62D6A4"],
  ["#6b7dff", "#2c379e", "#c2caff", "#EF7B91"],
  ["#F08A45", "#9e4414", "#ffd9ba", "#43DCC2"],
  ["#8ACB69", "#2e7a35", "#dcffb8", "#F2B84B"],
];

/** Paleta předmětu podle seedu a rarity – sdílená ikonou v batohu,
 * lootem na zemi i vrstvou na postavě (stejný asset všude). */
export function itemPalette(seed: number, rarity?: string, setId?: string): [string, string, string, string] {
  const setPalettes: Record<string, [string, string, string, string]> = {
    "set-dawn": ["#F2B84B", "#B07F24", "#F6D488", "#F08A45"],
    "set-echo": ["#43DCC2", "#14705e", "#8FF0DC", "#9B79D8"],
    "set-storm": ["#63A8E8", "#2b5ea8", "#B9DEF8", "#F2B84B"],
    "set-frost": ["#75B9F2", "#3d7a9e", "#ffffff", "#63A8E8"],
    "set-ash": ["#F08A45", "#8f3a1e", "#ffe0a8", "#F06B78"],
    "set-stars": ["#A98AF4", "#6E56B8", "#CDBBF0", "#F2B84B"],
  };
  if (setId && setPalettes[setId]) return setPalettes[setId]!;
  const pal = PALETTES[Math.abs(seed) % PALETTES.length] ?? PALETTES[0]!;
  if (rarity === "echo") return ["#43DCC2", "#14705e", "#8FF0DC", pal[3]];
  if (rarity === "legendary") return ["#F2B84B", "#B07F24", "#F6D488", pal[3]];
  return pal;
}

type Px = (x: number, y: number, w: number, h: number, c: string) => void;

function makePx(ctx: CanvasRenderingContext2D, grid: number): Px {
  return (x, y, w, h, c) => {
    ctx.fillStyle = c;
    ctx.fillRect(x * grid, y * grid, w * grid, h * grid);
  };
}

const OUT = "#080D14";
const SKIN = "#f2c49b";
const SKIN_D = "#d69a6b";

function drawHumanoid(px: Px, cls: string, pal: [string, string, string, string], r: () => number) {
  const [pri, dark, light, acc] = pal;
  // cape / plášť
  px(4, 9, 3, 15, dark); px(4, 9, 1, 15, OUT);
  // legs + boots
  px(9, 24, 3, 5, dark); px(14, 24, 3, 5, dark);
  px(8, 29, 4, 2, OUT); px(14, 29, 4, 2, OUT);
  px(9, 24, 1, 5, pri); px(14, 24, 1, 5, pri);
  // torso armor with shading
  px(8, 13, 10, 11, pri);
  px(8, 13, 2, 11, light); px(16, 13, 2, 11, dark);
  px(8, 13, 10, 1, OUT); px(8, 23, 10, 1, OUT);
  px(11, 15, 4, 4, acc); px(12, 16, 2, 2, light); // emblem
  px(8, 21, 10, 2, "#3a2a1a"); px(12, 21, 2, 2, acc); // belt
  // arms
  px(6, 14, 2, 8, dark); px(18, 14, 2, 8, dark);
  px(6, 22, 2, 2, SKIN); px(18, 22, 2, 2, SKIN);
  px(6, 14, 2, 3, light); px(18, 14, 2, 3, light); // pauldrons
  // head
  px(9, 5, 8, 8, SKIN); px(9, 5, 8, 1, OUT);
  px(9, 12, 8, 1, SKIN_D);
  px(11, 9, 1, 2, OUT); px(15, 9, 1, 2, OUT); // eyes
  px(11, 9, 1, 1, "#fff"); px(15, 9, 1, 1, "#fff");
  // class headgear + weapon
  if (cls === "knight" || cls === "paladin") {
    px(8, 3, 10, 4, light); px(8, 3, 10, 1, OUT); px(12, 1, 2, 3, acc); // helm + plume
    px(8, 7, 2, 5, light); px(16, 7, 2, 5, light);
    px(20, 6, 2, 12, "#F3F6F8"); px(20, 6, 1, 12, "#fff"); px(19, 18, 4, 1, acc); px(20, 19, 2, 3, "#3a2a1a"); // sword
    px(2, 14, 4, 9, pri); px(2, 14, 4, 1, acc); px(3, 17, 2, 3, acc); // shield
  } else if (cls === "hunter") {
    px(8, 3, 10, 3, dark); px(16, 2, 4, 2, acc); // hood + feather
    px(8, 6, 2, 6, dark); px(16, 6, 2, 6, dark);
    px(21, 5, 2, 16, "#8a6a45"); px(23, 7, 1, 12, "#F3F6F8"); px(18, 12, 5, 1, "#F3F6F8"); px(23, 12, 2, 1, acc); // bow+arrow
  } else if (cls === "mage" || cls === "warlock") {
    px(7, 5, 12, 2, dark); px(10, 0, 6, 5, pri); px(11, 0, 2, 5, light); px(15, 1, 2, 2, acc); // wizard hat
    px(21, 4, 2, 20, "#8a6a45"); px(20, 1, 4, 4, acc); px(21, 2, 2, 2, "#fff"); // staff
  } else if (cls === "cleric") {
    px(8, 3, 10, 3, "#f5f0e0"); px(12, 1, 2, 2, acc);
    px(21, 5, 2, 14, "#c9a876"); px(19, 4, 6, 3, acc); px(21, 2, 2, 7, acc); // mace cross
  } else if (cls === "rogue") {
    px(8, 3, 10, 4, dark); px(8, 10, 10, 3, dark); // hood + mask
    px(20, 12, 5, 2, "#F3F6F8"); px(19, 12, 1, 2, "#3a2a1a"); // dagger
    px(2, 14, 4, 2, "#F3F6F8");
  } else if (cls === "necromancer") {
    px(8, 2, 10, 5, "#131E2B"); px(8, 7, 2, 7, "#131E2B"); px(16, 7, 2, 7, "#131E2B");
    px(11, 9, 1, 2, "#8ACB69"); px(15, 9, 1, 2, "#8ACB69");
    px(21, 4, 2, 20, "#4a3a5c"); px(20, 1, 4, 4, "#f5f0e0"); px(21, 2, 1, 1, OUT); px(23, 2, 1, 1, OUT); // skull staff
  } else if (cls === "dawnwarden") {
    // zlatá helma s vycházejícím sluncem + sluneční štít a kopí úsvitu
    px(8, 4, 10, 4, "#F2B84B"); px(8, 4, 10, 1, OUT);
    px(11, 0, 4, 4, "#F2B84B"); px(12, 1, 2, 2, "#F6D488");
    px(6, 2, 2, 3, "#F08A45"); px(18, 2, 2, 3, "#F08A45");
    px(8, 8, 2, 5, "#F2B84B"); px(16, 8, 2, 5, "#F2B84B");
    px(21, 2, 2, 20, "#c9a876"); px(20, 0, 4, 4, "#F6D488"); px(21, 1, 2, 2, "#fff"); // kopí
    px(1, 13, 6, 11, "#F2B84B"); px(1, 13, 6, 2, "#F6D488"); px(3, 17, 2, 4, "#F08A45"); // sluneční štít
  } else if (cls === "sunseer") {
    // kapuce s hvězdou + křišťálová koule proroctví
    px(7, 2, 12, 6, "#6E56B8"); px(7, 8, 2, 7, "#6E56B8"); px(17, 8, 2, 7, "#6E56B8");
    px(11, 3, 4, 4, "#F2B84B"); px(12, 4, 2, 2, "#F6D488"); // hvězda na kapuci
    px(11, 9, 1, 2, "#F2B84B"); px(15, 9, 1, 2, "#F2B84B");
    px(19, 12, 7, 7, "#75B9F2"); px(20, 13, 3, 3, "#ffffff"); px(21, 15, 2, 2, "#A98AF4"); // koule
    px(21, 19, 2, 4, "#3a2a1a");
  } else if (cls === "bard") {
    px(8, 3, 10, 3, acc); px(17, 1, 2, 3, "#EF7B91");
    px(19, 13, 6, 7, "#a86a3a"); px(21, 15, 2, 3, OUT); px(23, 8, 2, 6, "#8a6a45"); // lute
  } else {
    px(8, 3, 10, 3, dark);
    px(20, 8, 2, 12, "#F3F6F8");
  }
  // unique detail pixels from seed
  for (let i = 0; i < 5; i++) {
    if (r() > 0.5) px(8 + Math.floor(r() * 10), 14 + Math.floor(r() * 8), 1, 1, acc);
  }
}

function drawMonster(px: Px, arch: string, pal: [string, string, string, string], r: () => number, boss: boolean) {
  const [pri, dark, light, acc] = pal;
  const s = boss ? 1 : 0;
  if (arch === "slime") {
    px(5, 16 - s, 16, 13, pri); px(7, 11 - s, 12, 6, pri);
    px(7, 11 - s, 12, 2, light); px(5, 27, 16, 2, dark);
    px(9, 19, 2, 3, OUT); px(15, 19, 2, 3, OUT);
    px(9, 19, 1, 1, "#fff"); px(15, 19, 1, 1, "#fff");
    px(11, 24, 4, 1, dark);
    px(12, 7 - s, 2, 4, acc);
  } else if (arch === "beast") {
    px(4, 15, 16, 9, pri); px(4, 15, 16, 2, light);
    px(18, 11, 7, 8, pri); px(23, 16, 3, 3, dark); // head+snout
    px(19, 8, 2, 4, dark); px(22, 8, 2, 4, dark); // ears
    px(20, 13, 2, 2, "#F06B78");
    px(23, 19, 1, 2, "#fff"); px(25, 19, 1, 2, "#fff"); // fangs
    px(6, 24, 3, 6, dark); px(15, 24, 3, 6, dark);
    px(5, 30, 4, 1, OUT); px(14, 30, 4, 1, OUT);
    px(1, 13, 4, 3, dark); // tail
    for (let i = 0; i < 6; i++) px(6 + Math.floor(r() * 12), 16 + Math.floor(r() * 6), 2, 1, dark);
  } else if (arch === "skeleton") {
    px(9, 3, 9, 9, "#f0ead8"); px(9, 3, 9, 1, OUT);
    px(11, 7, 2, 3, OUT); px(15, 7, 2, 3, OUT);
    px(11, 7, 1, 1, acc); px(15, 7, 1, 1, acc);
    px(11, 11, 6, 1, "#c9bfa0");
    px(10, 14, 7, 8, "#e2d9c2");
    for (let i = 0; i < 3; i++) px(10, 15 + i * 3, 7, 1, "#8a8064");
    px(6, 14, 2, 9, "#e2d9c2"); px(19, 14, 2, 9, "#e2d9c2");
    px(10, 23, 2, 7, "#e2d9c2"); px(15, 23, 2, 7, "#e2d9c2");
    px(21, 8, 2, 13, "#9AA6B2"); px(20, 21, 4, 1, acc); // rusty sword
    px(8, 1, 11, 3, dark); // tattered hood
  } else if (arch === "imp") {
    px(8, 12, 10, 12, pri); px(8, 12, 10, 2, light);
    px(9, 4, 8, 8, pri);
    px(6, 1, 3, 5, acc); px(17, 1, 3, 5, acc); // horns
    px(10, 7, 2, 2, "#F3CB68"); px(14, 7, 2, 2, "#F3CB68");
    px(11, 11, 4, 1, OUT); px(11, 12, 1, 2, "#fff"); px(14, 12, 1, 2, "#fff");
    px(4, 10, 4, 6, dark); px(18, 10, 4, 6, dark); // wings
    px(9, 24, 3, 6, dark); px(14, 24, 3, 6, dark);
    px(20, 8, 2, 16, "#8a6a45"); px(19, 5, 4, 4, acc); // trident-ish
  } else if (arch === "golem") {
    px(5, 10, 16, 14, pri); px(5, 10, 16, 3, light); px(5, 21, 16, 3, dark);
    px(9, 3, 8, 7, pri); px(11, 6, 2, 2, acc); px(15, 6, 2, 2, acc);
    px(1, 11, 4, 12, dark); px(21, 11, 4, 12, dark);
    px(0, 22, 5, 4, pri); px(21, 22, 5, 4, pri);
    px(7, 24, 5, 6, dark); px(14, 24, 5, 6, dark);
    px(12, 14, 3, 3, acc); px(13, 15, 1, 1, "#fff"); // core
    for (let i = 0; i < 8; i++) px(6 + Math.floor(r() * 14), 11 + Math.floor(r() * 12), 1, 1, dark);
  } else if (arch === "spider") {
    px(8, 14, 11, 10, pri); px(8, 14, 11, 2, light);
    px(17, 16, 6, 7, dark);
    px(19, 18, 1, 1, "#F06B78"); px(21, 18, 1, 1, "#F06B78"); px(20, 20, 1, 1, "#F06B78");
    for (let i = 0; i < 4; i++) {
      px(2 + i, 12 + i * 4, 6, 2, pri);
      px(18, 12 + i * 4, 6, 2, pri);
      px(1 + i, 14 + i * 4, 2, 6, pri);
      px(23, 14 + i * 4, 2, 6, pri);
    }
    px(11, 17, 4, 4, acc);
  } else if (arch === "ghost") {
    px(7, 4, 12, 20, light); px(7, 4, 12, 3, "#ffffff");
    px(7, 24, 3, 4, light); px(12, 24, 3, 5, light); px(16, 24, 3, 4, light);
    px(10, 11, 2, 4, OUT); px(15, 11, 2, 4, OUT);
    px(10, 11, 1, 1, acc); px(15, 11, 1, 1, acc);
    px(12, 18, 3, 3, OUT);
    px(4, 14, 3, 6, light); px(19, 14, 3, 6, light);
  } else {
    // mushroom
    px(4, 6, 18, 8, pri); px(4, 6, 18, 2, light);
    px(7, 8, 3, 3, "#fff"); px(14, 7, 4, 3, "#fff"); px(18, 10, 2, 2, "#fff");
    px(9, 14, 8, 11, "#f2e3c9");
    px(11, 17, 1, 2, OUT); px(15, 17, 1, 2, OUT);
    px(12, 21, 3, 1, "#a86a3a");
    px(6, 17, 3, 6, "#e8d3ae"); px(17, 17, 3, 6, "#e8d3ae");
    px(9, 25, 3, 5, "#d9c39a"); px(14, 25, 3, 5, "#d9c39a");
    px(8, 30, 4, 1, OUT); px(14, 30, 4, 1, OUT);
  }
  if (boss) {
    px(9, 0, 2, 3, "#F2B84B"); px(12, 0, 2, 4, "#F2B84B"); px(15, 0, 2, 3, "#F2B84B");
    px(9, 3, 8, 1, "#F2B84B");
  }
}

/** Ikona předmětu (96×96 asset): tvar podle konkrétního typu (baseIdx),
 * lem a záře podle rarity – zbraň jde poznat podle druhu i rarity.
 * Stejný asset (seed+typ+rarita) se kreslí v batohu, na zemi i na postavě. */
function drawItem(px: Px, slot: string, pal: [string, string, string, string], r: () => number, baseIdx = 0, rarity = "common") {
  const [pri, dark, light, acc] = pal;
  const rar = RARITIES.find((x) => x.id === rarity);
  const trim = rar?.color ?? "#9AA6B2";
  const steel = "#E4ECF2", steelD = "#93a5c4", wood = "#8a6a45", woodD = "#5d4630";
  const v = baseIdx;
  // záře vzácnějších kusů
  if (rarity === "epic" || rarity === "legendary" || rarity === "echo") {
    px(3, 3, 2, 2, trim); px(21, 5, 2, 2, trim); px(5, 21, 1, 1, "#ffffff");
    if (rarity !== "epic") { px(20, 19, 2, 2, trim); px(4, 12, 1, 1, trim); }
  }
  if (slot === "weapon") {
    if (v % 6 === 0) { // meč: rovná čepel, záštita, hlavice
      px(12, 2, 3, 15, steel); px(12, 2, 1, 15, "#ffffff"); px(14, 2, 1, 15, steelD);
      px(13, 1, 1, 2, "#ffffff");
      px(8, 17, 11, 2, acc); px(8, 17, 11, 1, light);
      px(12, 19, 3, 5, woodD); px(11, 24, 5, 2, trim);
    } else if (v % 6 === 1) { // sekera: široké ostří na topůrku
      px(11, 5, 3, 20, wood); px(11, 5, 1, 20, "#a8845c");
      px(14, 3, 8, 10, steel); px(14, 3, 8, 2, "#ffffff"); px(21, 5, 1, 6, steelD);
      px(6, 5, 5, 6, steelD); px(6, 5, 5, 2, steel);
      px(10, 23, 5, 2, trim);
    } else if (v % 6 === 2) { // hůl: tyč s krystalem
      px(12, 9, 3, 17, wood); px(12, 9, 1, 17, "#a8845c");
      px(9, 2, 9, 8, pri); px(11, 3, 3, 3, "#ffffff"); px(13, 6, 3, 3, light);
      px(7, 6, 2, 4, acc); px(18, 6, 2, 4, acc);
      px(11, 24, 5, 2, trim);
    } else if (v % 6 === 3) { // luk: oblouk, tětiva, šíp
      px(17, 2, 3, 6, wood); px(19, 8, 3, 9, wood); px(17, 17, 3, 7, wood);
      px(17, 2, 1, 22, "#c9a876");
      px(8, 3, 1, 20, "#F3F6F8");
      px(3, 12, 17, 2, steel); px(20, 11, 3, 4, trim); px(2, 10, 3, 6, pri);
    } else if (v % 6 === 4) { // dýka: krátká zahnutá čepel
      px(13, 6, 3, 11, steel); px(13, 6, 1, 11, "#ffffff");
      px(15, 4, 2, 4, steel); px(16, 2, 2, 3, "#ffffff");
      px(9, 17, 10, 2, acc);
      px(12, 19, 3, 5, woodD); px(11, 24, 5, 2, trim);
    } else { // kladivo: masivní hlava
      px(12, 11, 3, 15, wood); px(12, 11, 1, 15, "#a8845c");
      px(5, 3, 17, 9, steelD); px(5, 3, 17, 3, steel);
      px(5, 3, 3, 9, steel); px(19, 3, 3, 9, "#6d7ea3");
      px(12, 5, 3, 5, trim); px(13, 6, 1, 3, "#ffffff");
      px(11, 24, 5, 2, dark);
    }
  } else if (slot === "gem") {
    drawGemShape(px, baseIdx, 13, 13, 9);
  } else if (slot === "cloak") {
    px(8, 4, 10, 3, light); px(6, 7, 14, 15, pri);
    px(6, 7, 3, 15, light); px(17, 7, 3, 15, dark);
    px(6, 22, 4, 3, dark); px(11, 22, 4, 2, pri); px(16, 22, 4, 3, dark);
    px(11, 5, 4, 3, trim); px(12, 6, 2, 1, "#ffffff"); // spona
    if (v % 4 === 3) { px(2, 8, 4, 10, dark); px(20, 8, 4, 10, dark); } // křídla
    if (v % 4 === 2) { px(9, 12, 2, 2, light); px(15, 16, 2, 2, light); }
  } else if (slot === "offhand") {
    if (v % 4 === 1) { // kniha
      px(6, 4, 14, 19, dark); px(8, 6, 10, 15, "#f5f0e0");
      px(12, 6, 1, 15, "#c9bfa0");
      px(9, 9, 3, 1, pri); px(14, 9, 3, 1, pri); px(9, 12, 3, 1, acc); px(14, 15, 3, 1, acc);
      px(6, 4, 14, 2, trim);
    } else if (v % 4 === 2) { // koule
      px(7, 5, 12, 12, pri); px(9, 7, 4, 4, "#ffffff"); px(12, 11, 4, 4, light);
      px(10, 17, 6, 3, dark); px(8, 20, 10, 3, woodD); px(11, 20, 4, 1, trim);
    } else { // štít / pukléř
      const big = v % 4 === 0;
      const x = big ? 6 : 8, w2 = big ? 14 : 10, h2 = big ? 17 : 12, y = big ? 3 : 6;
      px(x, y, w2, h2, pri); px(x, y, w2, 2, light); px(x, y, 2, h2, light);
      px(x + w2 - 2, y, 2, h2, dark); px(x, y, w2, 1, trim);
      px(11, y + 4, 4, 6, acc); px(12, y + 5, 2, 4, "#ffffff");
      if (big) px(x + 2, y + h2, w2 - 4, 3, dark);
    }
  } else if (slot === "helm") {
    if (v % 4 === 1) { // kápě
      px(6, 5, 14, 6, dark); px(6, 11, 3, 11, dark); px(17, 11, 3, 11, shadeHex(dark, 0.8));
      px(9, 11, 8, 8, "#131E2B"); px(11, 14, 1, 2, light); px(15, 14, 1, 2, light);
      px(6, 5, 14, 2, pri);
    } else if (v % 4 === 2) { // koruna
      px(6, 13, 14, 6, "#F2B84B"); px(6, 13, 14, 2, "#F3CB68");
      px(6, 7, 3, 7, "#F2B84B"); px(11, 5, 4, 9, "#F3CB68"); px(17, 7, 3, 7, "#F2B84B");
      px(12, 14, 3, 3, trim); px(8, 15, 2, 2, pri); px(17, 15, 2, 2, acc);
    } else if (v % 4 === 3) { // čelenka
      px(6, 11, 14, 4, pri); px(6, 11, 14, 1, light);
      px(11, 8, 4, 6, acc); px(12, 9, 2, 3, "#ffffff");
      px(7, 15, 2, 5, dark); px(17, 15, 2, 5, dark);
    } else { // plátová helma
      px(7, 7, 12, 13, pri); px(7, 7, 12, 3, light); px(7, 20, 12, 2, dark);
      px(10, 14, 6, 2, OUT); px(12, 2, 2, 6, acc); // hledí + chochol
      px(7, 11, 12, 1, trim);
    }
  } else if (slot === "armor") {
    const robe = v % 4 === 1;
    px(8, 5, 10, robe ? 19 : 15, pri); px(8, 5, 2, robe ? 19 : 15, light); px(16, 5, 2, robe ? 19 : 15, dark);
    px(8, 5, 10, 1, trim);
    if (v % 4 === 0) { px(4, 5, 4, 6, light); px(18, 5, 4, 6, light); px(8, 12, 10, 1, dark); px(8, 16, 10, 1, dark); }
    else if (v % 4 === 2) { for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) px(9 + j * 3, 9 + i * 3, 2, 2, i % 2 ? dark : light); }
    else if (v % 4 === 3) { px(9, 6, 2, 12, dark); px(15, 6, 2, 12, dark); px(8, 13, 10, 2, dark); }
    px(11, 9, 4, 5, acc); px(12, 10, 2, 3, "#ffffff");
    if (!robe) { px(8, 18, 10, 2, woodD); px(12, 18, 2, 2, trim); px(9, 20, 8, 4, dark); }
  } else if (slot === "gloves") {
    px(5, 10, 7, 12, pri); px(14, 10, 7, 12, pri);
    px(5, 10, 7, 3, light); px(14, 10, 7, 3, light);
    px(5, 20, 7, 3, trim); px(14, 20, 7, 3, trim);
    px(6, 5, 2, 6, pri); px(9, 4, 2, 7, pri); px(15, 4, 2, 7, pri); px(18, 5, 2, 6, pri);
    if (v % 3 === 1) { px(6, 2, 1, 3, "#F3F6F8"); px(10, 1, 1, 3, "#F3F6F8"); px(16, 1, 1, 3, "#F3F6F8"); px(19, 2, 1, 3, "#F3F6F8"); }
  } else if (slot === "boots") {
    const tall = v % 3 === 2 ? 16 : v % 3 === 1 ? 9 : 13;
    px(5, 23 - tall, 6, tall, pri); px(15, 23 - tall, 6, tall, pri);
    px(5, 23 - tall, 6, 3, trim); px(15, 23 - tall, 6, 3, trim);
    px(4, 22, 9, 3, dark); px(14, 22, 9, 3, dark);
    px(4, 24, 9, 2, OUT); px(14, 24, 9, 2, OUT);
    px(6, 23 - tall + 5, 1, 6, light); px(16, 23 - tall + 5, 1, 6, light);
  } else if (slot === "ring") {
    px(8, 12, 10, 10, "#F2B84B"); px(10, 14, 6, 6, "#131E2B");
    px(8, 12, 10, 2, "#F3CB68");
    px(10, 4, 6, 8, pri); px(11, 5, 2, 4, light); px(12, 4, 2, 2, "#ffffff");
    px(10, 4, 6, 1, trim);
  } else { // amulet
    px(12, 2, 2, 7, "#c9a876"); px(8, 4, 2, 5, "#c9a876"); px(16, 4, 2, 5, "#c9a876");
    px(8, 9, 10, 13, pri); px(10, 11, 6, 9, light); px(12, 13, 2, 5, "#ffffff");
    px(8, 9, 10, 2, trim);
  }
  // unikátní detailní pixely podle seedu (varianta assetu)
  for (let i = 0; i < 4; i++) {
    if (r() > 0.6) px(6 + Math.floor(r() * 14), 6 + Math.floor(r() * 14), 1, 1, acc);
  }
}

function shadeHex(hex: string, f: number): string {
  const n = parseInt(hex.slice(1), 16);
  if (isNaN(n)) return hex;
  const c = (v: number) => Math.min(255, Math.max(0, Math.round(v * f)));
  return `rgb(${c((n >> 16) & 255)},${c((n >> 8) & 255)},${c(n & 255)})`;
}

/** Tvar gemu: fasetovaný krystal v barvě rodiny (každá rodina jiný tvar). */
function drawGemShape(px: Px, gemIdx: number, cx: number, cy: number, rad: number) {
  const gems = [...GEM_BY_ID.values()];
  const g = gems[((gemIdx % gems.length) + gems.length) % gems.length]!;
  const shape = ((gemIdx % 4) + 4) % 4;
  if (shape === 0) { // broušený diamant
    px(cx - rad, cy - 3, rad * 2, 4, g.color);
    px(cx - rad + 2, cy + 1, rad * 2 - 4, 3, g.dark);
    px(cx - 3, cy + 4, 6, 4, g.dark); px(cx - 1, cy + 8, 2, 2, g.dark);
    px(cx - rad, cy - 3, rad, 2, g.light); px(cx - 2, cy - 2, 3, 3, "#ffffff");
  } else if (shape === 1) { // ovál
    px(cx - 6, cy - rad, 12, rad * 2, g.color);
    px(cx - 8, cy - 5, 16, 10, g.color);
    px(cx - 5, cy - rad + 2, 4, 6, g.light); px(cx - 4, cy - rad + 3, 2, 3, "#ffffff");
    px(cx + 3, cy + 2, 4, 6, g.dark);
  } else if (shape === 2) { // špičatý krystal
    px(cx - 2, cy - rad - 2, 4, 6, g.light);
    px(cx - 5, cy - rad + 4, 10, rad, g.color);
    px(cx - 3, cy + 2, 6, 6, g.dark); px(cx - 1, cy + 8, 2, 3, g.dark);
    px(cx - 3, cy - rad + 5, 2, 8, "#ffffff");
  } else { // kulatý kabošon
    px(cx - 7, cy - 7, 14, 14, g.color);
    px(cx - 9, cy - 4, 18, 8, g.color);
    px(cx - 5, cy - 6, 5, 5, g.light); px(cx - 4, cy - 5, 2, 2, "#ffffff");
    px(cx + 2, cy + 3, 5, 4, g.dark);
  }
  px(cx - rad - 2, cy - rad - 2, 2, 2, g.light);
  px(cx + rad, cy - 4, 1, 1, "#ffffff");
}

// ---------- Mazlíčci z vajec (0.6.0): každý vlastní pixel asset ----------
function drawPet(px: Px, id: string, pal: [string, string, string, string], r: () => number) {
  const [pri, dark, light, acc] = pal;
  const zone = Number(id.replace("pet-z", "")) || 1;
  if (zone === 1) { // sluneční králík
    px(9, 2, 3, 9, light); px(15, 2, 3, 9, light);
    px(10, 4, 1, 6, "#EF7B91"); px(16, 4, 1, 6, "#EF7B91");
    px(8, 10, 11, 9, "#f5f0e0"); px(10, 14, 2, 2, OUT); px(15, 14, 2, 2, OUT);
    px(12, 17, 3, 1, "#EF7B91");
    px(7, 19, 13, 8, "#f5f0e0"); px(7, 19, 13, 2, "#e8dcc0");
    px(11, 21, 5, 4, acc); // sluneční znak
    px(5, 27, 6, 3, "#e8dcc0"); px(16, 27, 6, 3, "#e8dcc0");
  } else if (zone === 2) { // houbáček
    px(5, 6, 17, 8, "#F06B78"); px(5, 6, 17, 2, "#F0A58F");
    px(8, 8, 3, 3, "#fff"); px(15, 7, 4, 3, "#fff"); px(19, 10, 2, 2, "#fff");
    px(9, 14, 9, 10, "#f2e3c9");
    px(11, 17, 2, 2, OUT); px(15, 17, 2, 2, OUT); px(12, 21, 3, 1, "#a86a3a");
    px(6, 17, 3, 6, "#e8d3ae"); px(18, 17, 3, 6, "#e8d3ae");
    px(9, 24, 3, 5, "#d9c39a"); px(15, 24, 3, 5, "#d9c39a");
    px(8, 29, 4, 2, OUT); px(15, 29, 4, 2, OUT);
    px(12, 3, 3, 3, "#62D6A4");
  } else if (zone === 3) { // pouštní liška
    px(4, 15, 14, 8, "#e08a3a"); px(4, 15, 14, 2, "#F0B85A");
    px(17, 11, 7, 7, "#e08a3a"); px(22, 15, 4, 3, "#f5f0e0");
    px(18, 7, 3, 5, "#c96a24"); px(22, 7, 3, 5, "#c96a24");
    px(19, 8, 1, 3, "#3a2a1a"); px(23, 8, 1, 3, "#3a2a1a");
    px(20, 13, 2, 2, OUT); px(25, 16, 1, 1, OUT);
    px(0, 12, 5, 6, "#e08a3a"); px(0, 12, 3, 3, "#f5f0e0"); // ocas
    px(6, 23, 3, 6, "#c96a24"); px(14, 23, 3, 6, "#c96a24");
    px(5, 29, 4, 2, OUT); px(13, 29, 4, 2, OUT);
  } else if (zone === 4) { // ledový tučňák
    px(8, 6, 11, 20, "#223448"); px(8, 6, 11, 3, "#3d4a6e");
    px(10, 13, 7, 11, "#f5f8ff");
    px(10, 9, 2, 2, "#fff"); px(15, 9, 2, 2, "#fff");
    px(10, 10, 1, 1, OUT); px(15, 10, 1, 1, OUT);
    px(12, 12, 3, 2, "#F0B85A");
    px(5, 13, 3, 9, "#223448"); px(19, 13, 3, 9, "#223448");
    px(9, 26, 4, 3, "#F0B85A"); px(14, 26, 4, 3, "#F0B85A");
    px(11, 3, 5, 3, "#75B9F2"); // ledová korunka
  } else if (zone === 5) { // lávový salamandr
    px(4, 17, 15, 7, "#3a2a2a"); px(4, 17, 15, 2, "#5c3a2a");
    px(18, 14, 7, 7, "#3a2a2a"); px(23, 18, 3, 2, "#241c1c");
    px(20, 16, 2, 2, "#F2B84B");
    for (let i = 0; i < 5; i++) px(6 + i * 3, 15, 2, 2, "#F08A45");
    px(8, 19, 3, 2, "#ff5a2a"); px(13, 20, 3, 2, "#F2B84B"); px(10, 22, 2, 1, "#F08A45");
    px(0, 19, 5, 3, "#3a2a2a"); px(0, 19, 2, 2, "#F08A45");
    px(6, 24, 3, 5, "#2a1e1e"); px(15, 24, 3, 5, "#2a1e1e");
  } else if (zone === 6) { // bažinná žába
    px(6, 14, 15, 11, "#62D6A4"); px(6, 14, 15, 3, "#7de89a");
    px(8, 9, 5, 6, "#62D6A4"); px(15, 9, 5, 6, "#62D6A4");
    px(9, 10, 3, 3, "#fff"); px(16, 10, 3, 3, "#fff");
    px(10, 11, 1, 1, OUT); px(17, 11, 1, 1, OUT);
    px(10, 20, 8, 1, "#1f7a42"); px(10, 20, 1, 2, "#1f7a42"); px(17, 20, 1, 2, "#1f7a42");
    px(10, 22, 8, 3, "#d8ffb0");
    px(3, 22, 6, 4, "#3FA97C"); px(18, 22, 6, 4, "#3FA97C");
    px(12, 6, 3, 3, "#EF7B91"); // leknín
  } else if (zone === 7) { // oblačný ptáček
    px(8, 13, 12, 10, "#bfe8ff"); px(8, 13, 12, 3, "#ffffff");
    px(16, 8, 7, 7, "#bfe8ff"); px(22, 11, 4, 2, "#F0B85A");
    px(19, 10, 2, 2, OUT);
    px(17, 5, 2, 4, "#63A8E8"); px(20, 6, 2, 3, "#75B9F2");
    px(10, 15, 7, 6, "#63A8E8"); px(11, 16, 5, 2, "#9fd0ff"); // křídlo
    px(3, 16, 6, 3, "#ffffff"); px(4, 19, 5, 2, "#bfe8ff"); // oblačný ocas
    px(11, 23, 2, 4, "#F0B85A"); px(15, 23, 2, 4, "#F0B85A");
  } else if (zone === 8) { // krystalový netopýr
    px(10, 12, 7, 10, "#4b3573"); px(10, 12, 7, 2, "#6b4a9e");
    px(10, 7, 2, 5, "#4b3573"); px(15, 7, 2, 5, "#4b3573");
    px(11, 14, 2, 2, "#D58BEF"); px(14, 14, 2, 2, "#D58BEF");
    px(12, 18, 1, 2, "#fff"); px(14, 18, 1, 2, "#fff");
    px(1, 10, 9, 5, "#A98AF4"); px(17, 10, 9, 5, "#A98AF4");
    px(2, 15, 7, 4, "#9B79D8"); px(18, 15, 7, 4, "#9B79D8");
    px(4, 19, 4, 3, "#6b4a9e"); px(19, 19, 4, 3, "#6b4a9e");
    px(12, 20, 3, 4, "#D58BEF"); // krystal na hrudi
    px(11, 24, 2, 3, "#4b3573"); px(14, 24, 2, 3, "#4b3573");
  } else if (zone === 9) { // kostěný kocour
    px(16, 10, 8, 8, "#f0ead8");
    px(16, 6, 3, 5, "#f0ead8"); px(21, 6, 3, 5, "#f0ead8");
    px(18, 13, 2, 3, OUT); px(21, 13, 2, 3, OUT);
    px(18, 13, 1, 1, "#8ACB69"); px(21, 13, 1, 1, "#8ACB69");
    px(19, 17, 3, 1, "#c9bfa0");
    px(5, 16, 12, 7, "#e2d9c2");
    for (let i = 0; i < 4; i++) px(7 + i * 3, 16, 1, 7, "#8a8064");
    px(1, 10, 4, 3, "#e2d9c2"); px(0, 7, 3, 4, "#e2d9c2"); // ocas
    px(7, 23, 2, 6, "#e2d9c2"); px(14, 23, 2, 6, "#e2d9c2");
    px(6, 29, 4, 2, "#c9bfa0"); px(13, 29, 4, 2, "#c9bfa0");
  } else if (zone === 10) { // dráček
    px(5, 16, 13, 9, "#c33d3d"); px(5, 16, 13, 2, "#F06B78");
    px(17, 11, 8, 8, "#c33d3d"); px(23, 15, 3, 3, "#8f2436");
    px(18, 7, 2, 5, "#f0ead8"); px(22, 8, 2, 4, "#f0ead8"); // rohy
    px(20, 13, 2, 2, "#F2B84B"); px(24, 18, 1, 2, "#fff");
    px(7, 8, 8, 7, "#8f2436"); px(8, 9, 6, 2, "#F0A58F"); // křídlo
    px(9, 19, 8, 5, "#ffe0a8"); // břicho
    px(0, 20, 6, 3, "#c33d3d"); px(0, 18, 3, 3, "#F06B78");
    px(7, 25, 3, 5, "#8f2436"); px(14, 25, 3, 5, "#8f2436");
  } else if (zone === 11) { // hvězdná medúza
    px(7, 7, 13, 9, "#5a6bff"); px(7, 7, 13, 3, "#8a9bff");
    px(9, 11, 2, 2, "#fff"); px(16, 11, 2, 2, "#fff");
    px(10, 12, 1, 1, OUT); px(17, 12, 1, 1, OUT);
    px(12, 9, 3, 3, "#F2B84B"); // hvězda
    for (let i = 0; i < 5; i++) {
      const x = 8 + i * 3;
      px(x, 16, 2, 6 + (i % 2) * 3, i % 2 ? "#EF7B91" : "#75B9F2");
      px(x, 22 + (i % 2) * 3, 2, 3, "#5a6bff");
    }
    px(4, 5, 2, 2, "#fff"); px(21, 4, 2, 2, "#F2B84B"); px(23, 12, 1, 1, "#fff");
  } else { // ozvěnový vlk
    px(4, 15, 14, 8, "#223448"); px(4, 15, 14, 2, "#43DCC2");
    px(17, 10, 8, 8, "#223448"); px(23, 15, 4, 3, "#173A3A");
    px(18, 6, 3, 5, "#223448"); px(22, 6, 3, 5, "#223448");
    px(20, 12, 2, 2, "#43DCC2"); px(26, 16, 1, 2, "#fff");
    px(0, 12, 5, 4, "#223448"); px(0, 12, 3, 2, "#43DCC2");
    px(6, 23, 3, 6, "#173A3A"); px(14, 23, 3, 6, "#173A3A");
    px(8, 18, 3, 2, "#43DCC2"); px(13, 20, 2, 2, "#8FF0DC");
  }
  // unikátní detailní pixely podle seedu (varianta assetu z editoru)
  for (let i = 0; i < 4; i++) {
    if (r() > 0.55) px(5 + Math.floor(r() * 17), 8 + Math.floor(r() * 16), 1, 1, acc);
  }
  void pri; void dark; void light;
}

/** Vejce mazlíčka: barva a vzor podle zóny, prasklina podle seedu. */
function drawEgg(px: Px, _id: string, pal: [string, string, string, string], r: () => number) {
  const [pri, dark, light, acc] = pal;
  px(9, 4, 9, 3, light);
  px(7, 7, 13, 16, pri);
  px(7, 7, 4, 16, light); px(17, 7, 3, 16, dark);
  px(8, 23, 11, 3, pri); px(10, 26, 7, 2, dark);
  // vzor zóny: skvrny / proužky / hvězdy podle seedu
  const v = Math.abs(Math.floor(r() * 3)) % 3;
  if (v === 0) {
    px(11, 11, 3, 3, acc); px(16, 16, 3, 3, acc); px(10, 19, 2, 2, acc);
  } else if (v === 1) {
    px(7, 12, 13, 2, acc); px(7, 18, 13, 2, acc);
  } else {
    px(12, 10, 3, 3, "#fff"); px(16, 17, 2, 2, "#fff"); px(10, 20, 2, 2, acc);
  }
  px(9, 28, 9, 2, "#3a2a1a"); // hnízdo
  px(7, 27, 3, 2, "#8a6a45"); px(17, 27, 3, 2, "#8a6a45");
}

/** Frakční prapor: barva a znak podle zóny frakce. */
function drawFaction(px: Px, id: string, pal: [string, string, string, string]) {
  const [pri, dark, light, acc] = pal;
  const zone = Number(id.replace("faction-z", "")) || 1;
  px(6, 3, 2, 24, "#8a6a45"); px(5, 2, 4, 3, acc); // žerď + hlavice
  px(8, 5, 13, 13, pri); px(8, 5, 13, 3, light); px(8, 15, 13, 3, dark);
  px(21, 8, 3, 7, pri); // cíp praporu
  // znak frakce podle zóny (1–12: slunce, houba, pyramida, vločka, plamen,
  // list, křídlo, krystal, lebka, roh, hvězda, ozvěna)
  const cx = 14, cy = 11;
  if (zone === 1) { px(cx - 2, cy - 2, 5, 5, "#F2B84B"); px(cx - 1, cy - 1, 3, 3, "#F6D488"); }
  else if (zone === 2) { px(cx - 4, cy - 3, 9, 4, "#F06B78"); px(cx - 1, cy + 1, 3, 4, "#f2e3c9"); px(cx - 2, cy - 2, 2, 2, "#fff"); }
  else if (zone === 3) { px(cx - 1, cy - 4, 2, 2, acc); px(cx - 2, cy - 2, 5, 2, acc); px(cx - 4, cy, 9, 3, acc); }
  else if (zone === 4) { px(cx, cy - 4, 1, 9, "#fff"); px(cx - 4, cy, 9, 1, "#fff"); px(cx - 3, cy - 3, 2, 2, "#75B9F2"); px(cx + 2, cy + 2, 2, 2, "#75B9F2"); }
  else if (zone === 5) { px(cx - 1, cy - 4, 3, 5, "#F08A45"); px(cx - 2, cy, 5, 4, "#ff5a2a"); px(cx - 1, cy + 1, 3, 3, "#F2B84B"); }
  else if (zone === 6) { px(cx, cy - 4, 4, 4, "#62D6A4"); px(cx - 2, cy - 1, 5, 5, "#3FA97C"); px(cx - 2, cy + 3, 2, 3, "#1f7a42"); }
  else if (zone === 7) { px(cx - 4, cy + 1, 9, 3, "#fff"); px(cx - 2, cy - 2, 7, 3, "#bfe8ff"); px(cx + 1, cy - 4, 4, 2, "#fff"); }
  else if (zone === 8) { px(cx - 1, cy - 4, 3, 9, "#D58BEF"); px(cx, cy - 3, 1, 7, "#fff"); }
  else if (zone === 9) { px(cx - 3, cy - 3, 7, 6, "#f0ead8"); px(cx - 2, cy - 1, 2, 2, OUT); px(cx + 1, cy - 1, 2, 2, OUT); px(cx - 1, cy + 3, 3, 2, "#c9bfa0"); }
  else if (zone === 10) { px(cx - 4, cy - 3, 3, 6, "#f0ead8"); px(cx + 2, cy - 3, 3, 6, "#f0ead8"); px(cx - 2, cy + 1, 5, 3, acc); }
  else if (zone === 11) { px(cx, cy - 4, 1, 9, "#F2B84B"); px(cx - 4, cy, 9, 1, "#F2B84B"); px(cx - 1, cy - 1, 3, 3, "#fff"); }
  else { px(cx - 3, cy - 3, 7, 7, "#43DCC2"); px(cx - 1, cy - 1, 3, 3, "#8FF0DC"); px(cx - 4, cy - 4, 2, 2, "#43DCC2"); px(cx + 3, cy + 3, 2, 2, "#43DCC2"); }
}

/** Ikona události kalendáře (týdenní i sezónní). */
function drawEvent(px: Px, id: string, pal: [string, string, string, string]) {
  const [pri, dark, light, acc] = pal;
  if (id === "market") { // trhový stánek
    px(4, 8, 18, 4, "#F06B78"); px(4, 8, 4, 4, "#f5f0e0"); px(12, 8, 4, 4, "#f5f0e0"); px(20, 8, 2, 4, "#f5f0e0");
    px(6, 12, 2, 12, "#8a6a45"); px(18, 12, 2, 12, "#8a6a45");
    px(5, 19, 16, 3, "#a8845c");
    px(8, 15, 4, 4, "#F2B84B"); px(14, 15, 4, 4, "#62D6A4");
    px(11, 4, 4, 4, "#F2B84B");
  } else if (id === "eliteHunt") { // lovecký terč s rohy
    px(6, 6, 14, 14, "#F06B78"); px(9, 9, 8, 8, "#f5f0e0"); px(11, 11, 4, 4, "#F06B78");
    px(3, 3, 4, 4, "#f0ead8"); px(19, 3, 4, 4, "#f0ead8");
    px(12, 12, 2, 2, "#F2B84B");
  } else if (id === "doubleDust") { // dva váčky prachu
    px(5, 12, 9, 11, "#8a6a45"); px(7, 9, 5, 3, "#5d4630"); px(8, 15, 3, 3, light);
    px(13, 12, 9, 11, "#a8845c"); px(15, 9, 5, 3, "#5d4630"); px(16, 15, 3, 3, acc);
    px(11, 4, 4, 4, light); px(6, 6, 2, 2, acc); px(19, 6, 2, 2, pri);
  } else if (id === "echoTournament") { // turnajový pohár ozvěn
    px(8, 5, 10, 9, "#43DCC2"); px(5, 6, 3, 5, "#43DCC2"); px(18, 6, 3, 5, "#43DCC2");
    px(11, 14, 4, 5, "#1F7A68"); px(8, 19, 10, 3, "#8a6a45");
    px(11, 7, 4, 4, "#8FF0DC"); px(12, 8, 2, 2, "#fff");
  } else if (id === "winterSolstice") {
    px(7, 7, 12, 12, "#B9DEF8"); px(11, 9, 8, 8, "#16283f");
    px(12, 12, 1, 6, "#fff"); px(9, 15, 7, 1, "#fff");
    px(4, 4, 2, 2, "#fff"); px(20, 5, 2, 2, "#75B9F2");
  } else if (id === "springBloom") {
    px(11, 5, 4, 4, "#EF7B91"); px(7, 9, 4, 4, "#EF7B91"); px(15, 9, 4, 4, "#EF7B91");
    px(11, 9, 4, 4, "#F2B84B"); px(12, 13, 2, 9, "#62D6A4");
    px(8, 17, 4, 3, "#3FA97C"); px(14, 19, 4, 3, "#3FA97C");
  } else if (id === "summerFestival") {
    px(9, 9, 8, 8, "#F2B84B"); px(11, 11, 4, 4, "#F6D488");
    px(12, 3, 2, 4, "#F08A45"); px(12, 19, 2, 4, "#F08A45");
    px(3, 12, 4, 2, "#F08A45"); px(19, 12, 4, 2, "#F08A45");
    px(5, 5, 3, 3, "#F08A45"); px(18, 5, 3, 3, "#F08A45");
    px(5, 18, 3, 3, "#F08A45"); px(18, 18, 3, 3, "#F08A45");
  } else if (id === "autumnHarvest") {
    px(13, 4, 5, 5, "#F08A45"); px(9, 8, 7, 7, "#e06a2a"); px(7, 13, 6, 6, "#c33d1e");
    px(7, 19, 3, 4, "#8a6a45"); px(16, 16, 4, 4, "#F2B84B");
  } else {
    px(6, 6, 14, 15, "#f5f0e0"); px(6, 6, 14, 4, pri);
    px(9, 13, 3, 3, acc); px(14, 13, 3, 3, dark);
  }
  void dark; void light;
}

function drawIcon(px: Px, name: string, pal: [string, string, string, string]) {
  const [pri, dark, light, acc] = pal;
  if (name === "gold") { px(8, 8, 10, 10, "#F2B84B"); px(10, 10, 6, 6, "#F3CB68"); px(12, 12, 2, 2, "#B07F24"); }
  else if (name === "dust") { px(11, 6, 4, 4, light); px(7, 12, 3, 3, pri); px(16, 13, 3, 3, acc); px(11, 17, 4, 4, light); px(5, 19, 2, 2, acc); px(19, 7, 2, 2, pri); }
  else if (name === "crystals") { px(11, 4, 5, 16, "#75B9F2"); px(12, 4, 2, 16, "#fff"); px(6, 10, 4, 10, "#63A8E8"); px(17, 9, 4, 11, "#A98AF4"); }
  else if (name === "shards") { px(12, 3, 4, 10, "#43DCC2"); px(8, 10, 4, 9, "#1F7A68"); px(16, 9, 4, 11, "#8FF0DC"); px(11, 16, 5, 7, "#F2B84B"); }
  else if (name === "cores") { px(9, 9, 8, 8, "#F2B84B"); px(11, 11, 4, 4, "#F6D488"); px(12, 3, 2, 4, "#F08A45"); px(12, 19, 2, 4, "#F08A45"); px(3, 12, 4, 2, "#F08A45"); px(19, 12, 4, 2, "#F08A45"); }
  else if (name === "echoShards") { px(10, 6, 7, 12, "#9B79D8"); px(12, 8, 3, 8, "#C4AEE8"); px(6, 10, 3, 8, "#6E56B8"); px(18, 10, 3, 8, "#6E56B8"); }
  // jiskry ozvěn (1.2.0): hvězdička jiskry stromu klikání
  else if (name === "essence") { px(11, 3, 4, 7, "#A98AF4"); px(11, 16, 4, 7, "#A98AF4"); px(3, 11, 7, 4, "#9B79D8"); px(16, 11, 7, 4, "#9B79D8"); px(9, 9, 8, 8, "#CDBBF0"); px(11, 11, 4, 4, "#fff"); }
  else if (name === "material" || name.startsWith("mat-")) { const c = name === "mat-silver" ? "#E4ECF2" : name === "mat-gold" ? "#F2B84B" : name === "mat-echo" ? "#43DCC2" : "#d98a4d"; px(6, 14, 7, 7, c); px(14, 10, 7, 7, c); px(10, 5, 6, 6, c); px(8, 16, 3, 3, "#F6D488"); px(16, 12, 3, 3, "#F6D488"); }
  else if (name === "sparks") { px(12, 3, 3, 8, "#43DCC2"); px(12, 16, 3, 7, "#43DCC2"); px(4, 12, 8, 3, "#8FF0DC"); px(16, 12, 7, 3, "#8FF0DC"); px(10, 10, 7, 7, "#F2B84B"); px(12, 12, 3, 3, "#F6D488"); }
  else if (name === "clickTree") { px(12, 14, 3, 9, "#5d4630"); px(7, 8, 13, 7, "#3FA97C"); px(9, 4, 9, 6, "#62D6A4"); px(12, 10, 3, 3, "#43DCC2"); px(6, 11, 2, 2, "#F2B84B"); px(19, 11, 2, 2, "#F2B84B"); }
  else if (name === "heart") { px(6, 8, 6, 5, "#F06B78"); px(14, 8, 6, 5, "#F06B78"); px(6, 12, 14, 5, "#F06B78"); px(9, 17, 8, 3, "#E04A5E"); px(11, 20, 4, 3, "#E04A5E"); px(8, 9, 3, 3, "#F2A7B5"); }
  else if (name === "fight") {
    // crossed swords (diagonal pixel blades)
    for (let i = 0; i < 11; i++) { px(4 + i, 3 + i, 3, 3, "#F3F6F8"); px(19 - i, 3 + i, 3, 3, "#c9d4e8"); }
    px(3, 2, 3, 3, "#ffffff"); px(20, 2, 3, 3, "#ffffff");
    px(13, 15, 5, 2, acc); px(8, 15, 5, 2, acc);
    px(15, 17, 3, 5, "#3a2a1a"); px(8, 17, 3, 5, "#3a2a1a");
    px(15, 22, 3, 2, acc); px(8, 22, 3, 2, acc);
  }
  else if (name === "hero") { drawHumanoid(px, "knight", pal, rng(7)); }
  else if (name === "echoes") { px(4, 8, 8, 12, "#43DCC2"); px(6, 5, 4, 4, "#8FF0DC"); px(14, 8, 8, 12, "#9B79D8"); px(16, 5, 4, 4, "#C4AEE8"); px(6, 12, 1, 2, OUT); px(9, 12, 1, 2, OUT); px(16, 12, 1, 2, OUT); px(19, 12, 1, 2, OUT); }
  else if (name === "bag") { px(6, 9, 14, 13, "#8a6a45"); px(6, 9, 14, 4, "#a8845c"); px(10, 5, 6, 4, "#5d4630"); px(11, 15, 4, 4, acc); px(6, 21, 14, 1, "#5d4630"); }
  else if (name === "constellation") { px(5, 18, 3, 3, "#fff"); px(11, 11, 3, 3, "#F2B84B"); px(18, 6, 3, 3, "#fff"); px(17, 17, 3, 3, "#43DCC2"); px(7, 17, 5, 1, "#7d8aa8"); px(13, 10, 6, 1, "#7d8aa8"); px(13, 13, 5, 5, "#7d8aa8"); }
  else if (name === "more") { px(5, 11, 4, 4, pri); px(11, 11, 4, 4, acc); px(17, 11, 4, 4, light); }
  else if (name === "zone") { px(4, 18, 18, 3, dark); px(6, 10, 5, 8, pri); px(15, 6, 5, 12, light); px(17, 3, 1, 3, acc); }
  else if (name === "daily") { px(6, 6, 14, 15, "#f5f0e0"); px(6, 6, 14, 4, "#F06B78"); px(9, 13, 3, 3, pri); px(14, 13, 3, 3, acc); px(9, 17, 3, 3, acc); }
  else if (name === "trophy") { px(8, 5, 10, 9, "#F2B84B"); px(5, 6, 3, 5, "#F2B84B"); px(18, 6, 3, 5, "#F2B84B"); px(11, 14, 4, 5, "#B07F24"); px(8, 19, 10, 3, "#8a6a45"); px(11, 7, 4, 4, "#F3CB68"); }
  else if (name === "album") { px(6, 5, 14, 17, pri); px(8, 7, 10, 9, light); px(10, 13, 6, 3, dark); px(15, 8, 3, 3, acc); }
  else if (name === "settings") { px(11, 5, 4, 4, light); px(11, 17, 4, 4, light); px(5, 11, 4, 4, light); px(17, 11, 4, 4, light); px(9, 9, 8, 8, pri); px(11, 11, 4, 4, OUT); }
  else if (name === "editor") { px(16, 4, 5, 5, acc); px(13, 7, 5, 5, light); px(10, 10, 5, 5, pri); px(7, 13, 5, 5, dark); px(4, 16, 5, 6, "#3a2a1a"); }
  else if (name === "elite") { px(12, 3, 3, 6, "#F2B84B"); px(6, 9, 15, 3, "#F2B84B"); px(8, 12, 4, 5, "#F3CB68"); px(15, 12, 4, 5, "#F3CB68"); px(9, 17, 3, 5, "#B07F24"); px(15, 17, 3, 5, "#B07F24"); px(12, 10, 3, 3, "#fff3d6"); }
  else if (name === "mutation") { px(11, 4, 4, 8, "#A98AF4"); px(5, 10, 7, 4, "#EF7B91"); px(15, 10, 7, 4, "#43DCC2"); px(9, 15, 8, 7, "#7C5CD6"); px(11, 17, 2, 2, OUT); px(15, 17, 2, 2, OUT); }
  else if (name === "map") { px(4, 6, 6, 14, "#3F6B4F"); px(10, 4, 7, 18, "#8A6A45"); px(17, 6, 6, 14, "#33506E"); px(6, 16, 3, 3, "#F2B84B"); px(12, 11, 3, 3, "#EF7B91"); px(18, 7, 3, 3, "#43DCC2"); px(8, 14, 5, 2, "#F3F6F8"); px(14, 9, 5, 2, "#F3F6F8"); }
  else if (name === "chat") { px(4, 5, 18, 12, "#43DCC2"); px(4, 5, 18, 2, "#8FF0DC"); px(7, 17, 4, 5, "#1F7A68"); px(7, 9, 3, 3, "#080D14"); px(12, 9, 3, 3, "#080D14"); px(17, 9, 3, 3, "#080D14"); }
  else if (name === "prestige") { px(12, 3, 3, 8, "#43DCC2"); px(6, 9, 15, 3, "#43DCC2"); px(8, 14, 4, 7, "#1F7A68"); px(15, 14, 4, 7, "#1F7A68"); }
  else if (name === "tower") { px(8, 22, 10, 3, dark); px(9, 12, 8, 10, pri); px(9, 12, 2, 10, light); px(8, 8, 10, 4, dark); px(8, 5, 2, 3, dark); px(12, 5, 2, 3, dark); px(16, 5, 2, 3, dark); px(12, 15, 2, 4, acc); px(12, 3, 2, 2, "#43DCC2"); }
  else if (name === "challenge") { px(6, 8, 6, 12, "#43DCC2"); px(14, 8, 6, 12, "#9B79D8"); px(8, 5, 3, 3, "#8FF0DC"); px(15, 5, 3, 3, "#C4AEE8"); px(10, 12, 6, 2, acc); }
  else if (name === "title") { px(6, 10, 14, 6, "#F2B84B"); px(8, 7, 3, 4, "#F2B84B"); px(12, 6, 3, 5, "#F3CB68"); px(16, 7, 3, 4, "#F2B84B"); px(11, 17, 4, 4, pri); }
  else if (name === "sword") { px(14, 2, 3, 15, "#F3F6F8"); px(11, 17, 9, 2, acc); px(14, 19, 3, 5, "#3a2a1a"); }
  else if (name === "boot") { px(9, 5, 6, 12, pri); px(9, 17, 11, 4, dark); px(9, 5, 6, 3, acc); }
  else if (name === "clover") { px(8, 7, 5, 5, "#62D6A4"); px(14, 7, 5, 5, "#62D6A4"); px(8, 13, 5, 5, "#3FA97C"); px(14, 13, 5, 5, "#3FA97C"); px(12, 18, 2, 5, "#1f7a52"); }
  else if (name === "target") { px(6, 6, 14, 14, "#F06B78"); px(9, 9, 8, 8, "#f5f0e0"); px(11, 11, 4, 4, "#F06B78"); }
  else if (name === "hand") { px(9, 10, 8, 10, SKIN); px(9, 5, 2, 6, SKIN); px(12, 4, 2, 7, SKIN); px(15, 5, 2, 6, SKIN); }
  else if (name === "eclipse") { px(7, 6, 12, 14, "#F2B84B"); px(11, 8, 10, 10, "#080D14"); }
  else if (name === "calendar") { px(5, 6, 16, 16, "#f5f0e0"); px(5, 6, 16, 5, "#F06B78"); px(8, 4, 2, 4, dark); px(16, 4, 2, 4, dark); px(8, 14, 3, 3, pri); px(13, 14, 3, 3, acc); px(8, 18, 3, 3, acc); px(15, 18, 3, 3, "#43DCC2"); }
  else if (name === "faction") { drawFaction(px, "faction-z12", pal); }
  else if (name === "pet") { drawPet(px, "pet-z10", pal, rng(3)); }
  else if (name === "egg") { drawEgg(px, "egg-z1", pal, rng(5)); }
  else if (name === "dawn" || name === "dawnCrystals") {
    // vycházející slunce nad obzorem / úsvitný krystal
    if (name === "dawnCrystals") { px(11, 3, 5, 15, "#F2B84B"); px(12, 3, 2, 15, "#F6D488"); px(6, 9, 4, 10, "#F08A45"); px(17, 8, 4, 11, "#F6D488"); }
    else {
      px(9, 10, 8, 6, "#F2B84B"); px(11, 8, 4, 3, "#F6D488");
      px(12, 3, 2, 4, "#F08A45"); px(5, 6, 3, 3, "#F08A45"); px(18, 6, 3, 3, "#F08A45");
      px(3, 16, 20, 2, "#26384A"); px(3, 19, 20, 2, "#43DCC2"); px(6, 22, 14, 1, "#3B536A");
    }
  }
  else if (name === "expedition") {
    // kompas výpravy
    px(6, 5, 14, 14, "#8a6a45"); px(8, 7, 10, 10, "#f5f0e0");
    px(12, 8, 2, 5, "#F06B78"); px(12, 13, 2, 4, "#2b5ea8"); px(12, 12, 2, 2, "#F2B84B");
    px(11, 2, 4, 3, "#F2B84B");
  }
  else if (name === "set") {
    // trojice kusů setu: helma, zbroj, meč
    px(4, 6, 7, 7, pri); px(4, 6, 7, 2, light); px(6, 10, 3, 2, OUT);
    px(14, 5, 8, 10, acc); px(16, 7, 4, 5, "#F6D488");
    px(9, 15, 3, 9, "#F3F6F8"); px(7, 21, 7, 2, acc);
  }
  else if (name === "legendary") {
    // pojmenovaná čepel se září
    px(13, 2, 3, 15, "#F6D488"); px(13, 2, 1, 15, "#fff");
    px(10, 17, 9, 2, "#F2B84B"); px(13, 19, 3, 5, "#3a2a1a"); px(13, 24, 3, 2, "#F06B78");
    px(6, 5, 2, 2, "#F2B84B"); px(19, 8, 2, 2, "#43DCC2"); px(7, 12, 2, 2, "#fff");
  }
  else if (name === "music") {
    // nota s ozvěnou: dvě hlavy not a trámec
    px(7, 17, 6, 5, "#43DCC2"); px(8, 18, 3, 2, "#8FF0DC");
    px(16, 15, 6, 5, "#F2B84B"); px(17, 16, 3, 2, "#F6D488");
    px(12, 5, 2, 13, "#F3F6F8"); px(21, 3, 2, 13, "#F3F6F8");
    px(12, 3, 11, 3, "#9B79D8"); px(12, 3, 11, 1, "#C4AEE8");
  }
  else if (name === "sound") {
    // reproduktor se zvukovými vlnami
    px(4, 10, 5, 7, "#F3F6F8"); px(9, 7, 5, 13, "#43DCC2"); px(9, 7, 2, 13, "#8FF0DC");
    px(16, 9, 2, 3, "#F2B84B"); px(16, 15, 2, 3, "#F2B84B");
    px(20, 6, 2, 4, "#F2B84B"); px(20, 17, 2, 4, "#F2B84B"); px(21, 11, 2, 5, "#F08A45");
  }
  else if (name === "web") {
    // glóbus s poledníky (web hry)
    px(7, 4, 12, 3, "#63A8E8"); px(5, 7, 16, 12, "#63A8E8"); px(7, 19, 12, 3, "#2b5ea8");
    px(7, 7, 4, 4, "#62D6A4"); px(15, 12, 4, 4, "#62D6A4"); px(9, 16, 3, 3, "#3FA97C");
    px(12, 4, 2, 18, "#B9DEF8"); px(5, 12, 16, 2, "#B9DEF8");
    px(18, 3, 3, 3, "#43DCC2");
  }
  else if (name === "wiki") {
    // otevřená kniha wiki
    px(4, 6, 8, 15, "#f5f0e0"); px(14, 6, 8, 15, "#F3F6F8");
    px(4, 6, 18, 2, "#9B79D8"); px(12, 6, 2, 15, "#6E56B8");
    px(6, 10, 4, 1, "#5D6C7A"); px(6, 13, 4, 1, "#5D6C7A"); px(6, 16, 3, 1, "#5D6C7A");
    px(16, 10, 4, 1, "#5D6C7A"); px(16, 13, 4, 1, "#5D6C7A"); px(16, 16, 3, 1, "#43DCC2");
    px(4, 21, 18, 2, "#3a2a1a");
  }
  else if (name === "online") {
    // hrdina se zeleným bodem přítomnosti
    px(9, 4, 8, 8, SKIN); px(9, 4, 8, 2, dark); px(11, 8, 1, 2, OUT); px(15, 8, 1, 2, OUT);
    px(7, 13, 12, 9, pri); px(7, 13, 12, 2, light); px(11, 16, 4, 4, acc);
    px(17, 16, 6, 6, "#62D6A4"); px(18, 17, 4, 4, "#baffd9");
  }
  else if (name === "records") {
    // pohár rekordů s hvězdou
    px(8, 4, 10, 10, "#F2B84B"); px(5, 5, 3, 6, "#F2B84B"); px(18, 5, 3, 6, "#F2B84B");
    px(11, 6, 4, 4, "#F6D488"); px(12, 14, 2, 4, "#B07F24");
    px(8, 18, 10, 3, "#8a6a45"); px(6, 21, 14, 2, "#5d4630");
    px(20, 2, 2, 2, "#43DCC2"); px(3, 2, 2, 2, "#43DCC2");
  }
  else if (name === "level") {
    // šipka level-upu nad hvězdou (trvalá vylepšení 1.1.0)
    px(12, 2, 3, 9, "#43DCC2"); px(9, 6, 3, 3, "#43DCC2"); px(15, 6, 3, 3, "#43DCC2");
    px(11, 14, 5, 5, "#F2B84B"); px(12, 15, 3, 3, "#F6D488");
    px(5, 21, 17, 2, dark); px(7, 23, 13, 2, pri);
  }
  else if (name === "crit") {
    // zaměřovač kritického zásahu
    px(6, 6, 14, 14, "#F06B78"); px(9, 9, 8, 8, "#f5f0e0"); px(11, 11, 4, 4, "#F06B78");
    px(12, 2, 2, 4, "#F2B84B"); px(12, 20, 2, 4, "#F2B84B");
    px(2, 12, 4, 2, "#F2B84B"); px(20, 12, 4, 2, "#F2B84B");
  }
  else if (name === "burst") {
    // výbuch kritického poškození
    px(12, 3, 3, 7, "#F08A45"); px(12, 17, 3, 7, "#F08A45");
    px(3, 12, 7, 3, "#F08A45"); px(17, 12, 7, 3, "#F08A45");
    px(6, 6, 4, 4, "#F2B84B"); px(17, 6, 4, 4, "#F2B84B");
    px(6, 17, 4, 4, "#F2B84B"); px(17, 17, 4, 4, "#F2B84B");
    px(10, 10, 7, 7, "#F06B78"); px(12, 12, 3, 3, "#F6D488");
  }
  // --- Ikony statistik hrdiny (1.5.0): jedna statistika = jedna
  // silueta podle manuálu (UI rámeček), čitelná i v 20 px ---
  else if (name === "strength") {
    // zatnutá pěst / sval paže
    px(6, 12, 12, 9, SKIN); px(6, 12, 12, 3, "#e8b48a");
    px(7, 7, 3, 6, SKIN); px(11, 6, 3, 7, SKIN); px(15, 7, 3, 6, SKIN);
    px(7, 7, 3, 2, "#e8b48a"); px(11, 6, 3, 2, "#e8b48a");
    px(9, 21, 8, 3, "#8a5a3a"); px(18, 4, 3, 3, "#F2B84B");
  }
  else if (name === "dexterity") {
    // pírko ve větru
    px(15, 3, 6, 12, "#8FF0DC"); px(13, 6, 4, 12, "#43DCC2");
    px(11, 12, 3, 10, "#1F7A68"); px(9, 19, 3, 5, "#f5f0e0");
    px(4, 8, 7, 2, "#7d8aa8"); px(3, 13, 6, 2, "#7d8aa8"); px(5, 18, 5, 2, "#7d8aa8");
  }
  else if (name === "intellect") {
    // krystal mysli nad knihou
    px(11, 3, 5, 9, "#A98AF4"); px(12, 3, 2, 9, "#F3F6F8");
    px(7, 6, 3, 6, "#7d4de0"); px(17, 6, 3, 6, "#7d4de0");
    px(5, 15, 8, 7, "#f5f0e0"); px(14, 15, 8, 7, "#F3F6F8");
    px(5, 15, 17, 2, "#6E56B8"); px(12, 15, 2, 7, "#6E56B8");
  }
  else if (name === "vitality") {
    // srdce s lístkem života
    px(5, 10, 6, 5, "#F06B78"); px(13, 10, 6, 5, "#F06B78");
    px(5, 14, 14, 5, "#F06B78"); px(8, 19, 8, 3, "#E04A5E"); px(10, 22, 4, 2, "#E04A5E");
    px(15, 3, 7, 5, "#62D6A4"); px(17, 4, 3, 3, "#a8f0c8"); px(14, 8, 2, 4, "#3FA97C");
  }
  else if (name === "defense") {
    // štít zbroje s nýty
    px(7, 4, 12, 4, "#c9d4e8"); px(6, 8, 14, 8, "#8a9ab8");
    px(8, 16, 10, 4, "#8a9ab8"); px(10, 20, 6, 3, "#5d6b8a"); px(12, 23, 2, 2, "#5d6b8a");
    px(11, 7, 4, 12, "#F3F6F8"); px(8, 11, 10, 3, "#F3F6F8");
    px(7, 5, 2, 2, "#F2B84B"); px(17, 5, 2, 2, "#F2B84B");
  }
  else if (name === "resistance") {
    // runový diamant odolnosti
    px(12, 3, 3, 5, "#75B9F2"); px(9, 7, 9, 4, "#63A8E8");
    px(7, 11, 13, 4, "#2b5ea8"); px(9, 15, 9, 4, "#63A8E8"); px(12, 19, 3, 5, "#75B9F2");
    px(12, 9, 3, 9, "#e8f6ff"); px(4, 6, 2, 2, "#A98AF4"); px(20, 6, 2, 2, "#A98AF4");
  }
  else if (name === "lifesteal") {
    // kapka krve se srdcem
    px(12, 3, 3, 6, "#F06B78"); px(10, 8, 7, 5, "#E04A5E");
    px(8, 12, 11, 7, "#c92a42"); px(10, 19, 7, 4, "#a31f36");
    px(11, 12, 2, 6, "#F2A7B5"); px(17, 5, 3, 3, "#62D6A4"); px(18, 3, 1, 7, "#62D6A4"); px(16, 5, 5, 1, "#62D6A4");
  }
  else if (name === "regen") {
    // zelený kříž regenerace s lístky
    px(11, 6, 5, 15, "#62D6A4"); px(6, 11, 15, 5, "#62D6A4");
    px(12, 7, 3, 13, "#a8f0c8"); px(4, 4, 5, 4, "#3FA97C"); px(18, 4, 5, 4, "#3FA97C");
    px(5, 20, 4, 3, "#3FA97C"); px(18, 20, 4, 3, "#3FA97C");
  }
  else if (name === "shield") {
    // zářící magický štít
    px(8, 5, 10, 3, "#75B9F2"); px(7, 8, 12, 7, "#2b8ab8");
    px(9, 15, 8, 4, "#2b8ab8"); px(11, 19, 4, 3, "#176a8a");
    px(11, 8, 4, 9, "#B9DEF8"); px(5, 4, 2, 2, "#43DCC2"); px(19, 4, 2, 2, "#43DCC2");
    px(4, 12, 2, 2, "#43DCC2"); px(20, 12, 2, 2, "#43DCC2");
  }
  else if (name === "cooldown") {
    // přesýpací hodiny
    px(7, 3, 12, 3, "#8a6a45"); px(7, 20, 12, 3, "#8a6a45");
    px(8, 6, 10, 4, "#B9DEF8"); px(10, 10, 6, 3, "#75B9F2");
    px(12, 13, 2, 2, "#F2B84B"); px(10, 15, 6, 5, "#F2B84B"); px(11, 17, 4, 3, "#F6D488");
  }
  else if (name === "xp") {
    // hvězda zkušeností se šipkou levelu
    px(12, 4, 3, 7, "#F2B84B"); px(5, 10, 17, 3, "#F2B84B");
    px(8, 13, 4, 7, "#F08A45"); px(15, 13, 4, 7, "#F08A45");
    px(11, 9, 5, 5, "#F6D488"); px(19, 3, 3, 3, "#43DCC2"); px(20, 2, 1, 5, "#43DCC2");
  }
  else if (name === "loot") {
    // měšec lootu s čtyřlístkem
    px(9, 9, 9, 4, "#a8845c"); px(7, 13, 13, 9, "#8a6a45");
    px(7, 13, 13, 2, "#c9a86a"); px(11, 6, 5, 4, "#5d4630");
    px(10, 16, 3, 3, "#62D6A4"); px(14, 16, 3, 3, "#62D6A4");
    px(10, 19, 3, 3, "#3FA97C"); px(14, 19, 3, 3, "#3FA97C");
  }
  else { px(8, 8, 10, 10, pri); px(11, 11, 4, 4, acc); }
}

/** Akční ikony tlačítek (1.4.0): jedna funkce = jedna silueta,
 * čitelná i ve 24 px, bez textu a čísel uvnitř. Kreslí se do
 * UI rámečku manuálu (zaoblený tyrkysový čtverec). */
function drawActionIcon(px: Px, id: string, pal: [string, string, string, string]) {
  const [pri, dark, light, acc] = pal;
  const steel = "#F3F6F8", gold = "#F2B84B", goldL = "#F6D488", teal = "#43DCC2",
    red = "#F06B78", green = "#62D6A4", purple = "#A98AF4", brown = "#8a6a45";
  const arrowUp = (c: string) => {
    px(11, 3, 4, 12, c); px(8, 7, 3, 4, c); px(15, 7, 3, 4, c); px(6, 10, 2, 3, c); px(18, 10, 2, 3, c);
  };
  const check = (c: string) => {
    px(5, 13, 3, 3, c); px(7, 15, 3, 3, c); px(10, 17, 3, 3, c);
    px(13, 14, 3, 3, c); px(16, 10, 3, 3, c); px(19, 6, 3, 3, c);
  };
  const cross = (c: string) => {
    for (let i = 0; i < 5; i++) { px(6 + i * 3, 6 + i * 3, 3, 3, c); px(18 - i * 3, 6 + i * 3, 3, 3, c); }
  };
  const sword = (c: string) => {
    px(15, 2, 3, 14, c); px(15, 2, 1, 14, "#ffffff"); px(11, 16, 11, 2, gold);
    px(15, 18, 3, 5, "#3a2a1a"); px(14, 23, 5, 2, gold);
  };
  const lockShape = (open: boolean) => {
    px(7, 12, 12, 10, gold); px(7, 12, 12, 2, goldL); px(11, 15, 4, 4, OUT); px(12, 18, 2, 3, OUT);
    if (open) { px(8, 5, 3, 7, steel); px(8, 5, 8, 3, steel); px(15, 5, 3, 4, steel); }
    else { px(8, 5, 3, 7, steel); px(15, 5, 3, 7, steel); px(8, 5, 10, 3, steel); }
  };
  switch (id) {
    case "attack": drawIcon(px, "fight", pal); break;
    case "ability":
      px(12, 3, 3, 8, purple); px(12, 16, 3, 7, purple); px(4, 12, 8, 3, light);
      px(16, 12, 7, 3, light); px(10, 10, 7, 7, teal); px(12, 12, 3, 3, "#ffffff"); break;
    case "ultimate":
      px(12, 2, 3, 9, gold); px(9, 6, 3, 4, gold); px(15, 6, 3, 4, gold);
      px(6, 12, 15, 4, "#F08A45"); px(9, 16, 9, 4, red); px(11, 20, 5, 4, purple); break;
    case "upgrade": arrowUp(teal); px(5, 19, 16, 3, gold); px(7, 22, 12, 2, dark); break;
    case "upgrade-weapon": sword(steel); px(4, 4, 3, 8, teal); px(2, 7, 3, 3, teal); px(7, 7, 3, 3, teal);
      px(19, 17, 3, 3, gold); px(21, 12, 2, 2, goldL); break;
    case "upgrade-item":
      px(8, 8, 10, 10, pri); px(10, 10, 6, 6, light); arrowUp(gold); px(5, 21, 16, 2, teal); break;
    case "upgrade-ability":
      px(10, 10, 7, 7, purple); px(12, 12, 3, 3, "#fff"); arrowUp(teal); px(4, 21, 18, 2, purple); break;
    case "equip":
      px(9, 4, 8, 12, pri); px(9, 4, 8, 3, light); px(5, 7, 4, 7, dark); px(17, 7, 4, 7, dark);
      px(11, 9, 4, 4, gold); check(green); break;
    case "unequip":
      px(9, 4, 8, 12, dark); px(9, 4, 8, 3, pri); px(11, 9, 4, 4, OUT);
      px(11, 17, 4, 6, red); px(8, 20, 3, 3, red); px(15, 20, 3, 3, red); break;
    case "salvage":
      px(6, 5, 14, 4, brown); px(8, 9, 10, 12, "#5d4630"); px(11, 12, 4, 6, gold);
      px(4, 3, 3, 3, red); px(19, 3, 3, 3, red); break;
    case "salvage-all":
      px(4, 9, 8, 12, "#5d4630"); px(14, 9, 8, 12, brown); px(4, 6, 18, 3, red);
      px(7, 13, 2, 4, gold); px(17, 13, 2, 4, goldL); break;
    case "reforge":
      px(5, 6, 12, 7, steel); px(5, 6, 12, 2, "#ffffff"); px(11, 13, 4, 10, brown);
      px(18, 15, 5, 5, purple); px(19, 16, 2, 2, "#fff"); px(4, 17, 3, 3, gold); break;
    case "lock": lockShape(false); break;
    case "unlock": lockShape(true); break;
    case "merge-gems":
      px(4, 13, 6, 8, "#63A8E8"); px(16, 13, 6, 8, purple); px(10, 4, 7, 10, teal);
      px(12, 6, 3, 5, "#ffffff"); px(11, 16, 4, 3, gold); break;
    case "auto-equip":
      px(9, 4, 8, 11, pri); px(11, 7, 4, 4, gold); px(4, 5, 3, 3, teal); px(19, 5, 3, 3, teal);
      check(green); break;
    case "sort":
      px(4, 5, 13, 3, teal); px(4, 11, 10, 3, gold); px(4, 17, 7, 3, purple);
      px(19, 4, 3, 12, steel); px(16, 14, 3, 3, steel); px(22, 14, 2, 3, steel); break;
    case "buy":
      px(5, 8, 16, 13, brown); px(5, 8, 16, 4, "#a8845c"); px(9, 4, 8, 4, "#5d4630");
      px(10, 13, 6, 6, gold); px(12, 15, 2, 2, goldL); break;
    case "claim":
      px(6, 10, 14, 11, purple); px(6, 10, 14, 3, light); px(11, 6, 4, 5, gold);
      px(8, 5, 4, 4, gold); px(14, 5, 4, 4, gold); px(11, 14, 4, 4, goldL); break;
    case "travel":
      px(4, 19, 18, 3, dark); px(6, 11, 5, 8, pri); px(15, 6, 5, 13, light);
      px(17, 2, 2, 4, gold); px(19, 2, 4, 3, red); break;
    case "enter":
      px(6, 4, 11, 18, brown); px(8, 6, 7, 14, dark); px(14, 12, 2, 2, gold);
      px(16, 10, 7, 4, teal); px(20, 7, 3, 3, teal); px(20, 14, 3, 3, teal); break;
    case "start": case "play":
      px(8, 5, 4, 16, green); px(12, 8, 4, 10, green); px(16, 10, 4, 6, green); px(20, 12, 2, 2, goldL); break;
    case "practice":
      px(6, 6, 14, 14, red); px(9, 9, 8, 8, "#f5f0e0"); px(11, 11, 4, 4, red);
      px(16, 3, 7, 2, brown); px(21, 2, 3, 4, teal); break;
    case "prestige": drawIcon(px, "prestige", pal); break;
    case "eclipse": drawIcon(px, "eclipse", pal); break;
    case "daybreak": drawIcon(px, "dawn", pal); break;
    case "expedition-send":
      drawIcon(px, "expedition", pal); px(18, 16, 6, 3, teal); px(21, 13, 3, 3, teal); break;
    case "expedition-claim":
      drawIcon(px, "expedition", pal); px(16, 15, 7, 7, gold); px(18, 17, 3, 3, goldL); break;
    case "expedition-recall":
      drawIcon(px, "expedition", pal); px(3, 16, 6, 3, red); px(3, 13, 3, 3, red); break;
    case "hatch": drawEgg(px, "egg-z3", pal, rng(9)); px(5, 12, 4, 2, OUT); px(17, 12, 4, 2, OUT); break;
    case "set-active":
      px(5, 8, 9, 12, teal); px(7, 5, 5, 4, light); px(7, 12, 1, 2, OUT); px(11, 12, 1, 2, OUT);
      check(green); break;
    case "bench":
      px(5, 8, 9, 12, dark); px(7, 5, 5, 4, pri); px(15, 17, 8, 3, brown); px(16, 20, 2, 4, brown); px(20, 20, 2, 4, brown); break;
    case "sacrifice":
      px(9, 5, 8, 11, purple); px(11, 2, 4, 4, light); px(11, 9, 1, 2, OUT); px(14, 9, 1, 2, OUT);
      px(6, 18, 14, 3, red); px(11, 21, 4, 3, gold); break;
    case "respec":
      px(7, 6, 12, 3, teal); px(16, 3, 4, 4, teal); px(7, 17, 12, 3, gold); px(6, 19, 4, 4, gold);
      px(11, 11, 4, 4, purple); break;
    case "reset":
      px(7, 6, 12, 3, red); px(16, 3, 4, 4, red); px(7, 17, 12, 3, dark); px(6, 19, 4, 4, dark);
      cross(red); break;
    case "confirm": check(green); break;
    case "cancel": case "close": cross(red); break;
    case "back":
      px(9, 10, 12, 5, teal); px(6, 7, 4, 4, teal); px(6, 14, 4, 4, teal); px(3, 11, 4, 3, goldL); break;
    case "next":
      px(5, 10, 12, 5, teal); px(16, 7, 4, 4, teal); px(16, 14, 4, 4, teal); px(19, 11, 4, 3, goldL); break;
    case "previous":
      px(9, 10, 12, 5, pri); px(6, 7, 4, 4, pri); px(6, 14, 4, 4, pri); px(3, 11, 4, 3, light); break;
    case "add":
      px(11, 5, 4, 16, green); px(5, 11, 16, 4, green); px(11, 11, 4, 4, goldL); break;
    case "duplicate":
      px(5, 8, 12, 13, dark); px(9, 5, 12, 13, pri); px(11, 8, 8, 2, light); px(11, 12, 6, 2, acc); break;
    case "delete":
      px(7, 8, 12, 14, "#5d4630"); px(5, 5, 16, 3, red); px(10, 2, 6, 3, steel);
      px(10, 11, 2, 8, OUT); px(14, 11, 2, 8, OUT); break;
    case "import":
      px(11, 3, 4, 11, purple); px(8, 10, 3, 4, purple); px(15, 10, 3, 4, purple);
      px(5, 18, 16, 4, dark); px(5, 18, 16, 2, light); break;
    case "export":
      arrowUp(purple); px(5, 19, 16, 4, dark); px(5, 19, 16, 2, light); break;
    case "download":
      px(11, 3, 4, 11, gold); px(8, 10, 3, 4, gold); px(15, 10, 3, 4, gold);
      px(5, 19, 16, 3, brown); px(8, 22, 10, 2, "#5d4630"); break;
    case "copy":
      px(8, 5, 12, 15, "#f5f0e0"); px(8, 5, 12, 3, pri); px(11, 11, 6, 2, dark); px(11, 15, 5, 2, dark);
      px(4, 9, 4, 11, light); break;
    case "stop":
      px(7, 7, 12, 12, red); px(10, 10, 6, 6, "#F2A7B5"); break;
    case "open":
      px(5, 7, 16, 12, brown); px(5, 7, 16, 3, "#a8845c"); px(10, 3, 6, 4, gold);
      px(11, 12, 4, 4, goldL); break;
    case "filter":
      px(4, 5, 18, 4, teal); px(8, 9, 10, 4, pri); px(11, 13, 4, 8, gold); break;
    case "toggle":
      px(4, 9, 18, 9, dark); px(4, 9, 18, 2, pri); px(15, 7, 7, 13, green); px(17, 10, 3, 3, "#ffffff"); break;
    case "randomize":
      px(5, 5, 16, 16, "#f5f0e0"); px(8, 8, 3, 3, red); px(15, 8, 3, 3, OUT);
      px(11, 11, 3, 3, purple); px(8, 15, 3, 3, OUT); px(15, 15, 3, 3, teal); break;
    case "info":
      px(11, 11, 4, 10, teal); px(11, 5, 4, 4, gold); px(9, 21, 8, 2, dark); break;
    case "forge":
      // kovadlina + kladivo + jiskry výhně (1.6.0)
      px(4, 13, 18, 4, steel); px(9, 17, 8, 3, dark); px(7, 20, 12, 3, "#5d4630");
      px(14, 3, 9, 6, steel); px(14, 3, 9, 2, "#ffffff"); px(11, 8, 4, 7, brown);
      px(5, 8, 2, 2, "#F08A45"); px(8, 5, 2, 2, gold); px(3, 11, 2, 2, goldL); break;
    case "forge-protect":
      px(8, 4, 10, 12, "#7ee0ff"); px(8, 4, 10, 3, "#ffffff"); px(11, 16, 4, 5, "#2b7ea8");
      check(green); break;
    case "craft":
      // bedna + svitek receptu + úlomky (1.6.0)
      px(4, 12, 18, 11, brown); px(4, 12, 18, 3, "#a8845c"); px(4, 18, 18, 2, "#5d4630");
      px(8, 4, 10, 8, "#f5f0e0"); px(10, 6, 6, 2, dark); px(10, 9, 4, 2, purple);
      px(18, 6, 3, 3, gold); px(3, 7, 3, 3, teal); break;
    case "workshop-create":
      // jádro schopnosti + oběžné jiskry komponent (1.6.0)
      px(10, 8, 7, 10, purple); px(12, 6, 3, 4, light); px(12, 11, 3, 3, "#ffffff");
      px(4, 5, 3, 3, teal); px(20, 5, 3, 3, gold); px(4, 19, 3, 3, goldL);
      px(20, 19, 3, 3, teal); px(11, 21, 4, 2, purple); break;
    case "workshop-equip":
      px(10, 8, 7, 10, purple); px(12, 11, 3, 3, "#ffffff");
      px(3, 3, 6, 6, dark); px(17, 3, 6, 6, dark); px(3, 18, 6, 6, dark); px(17, 18, 6, 6, teal); break;
    case "workshop-dismantle":
      px(10, 8, 7, 10, dark); px(12, 11, 3, 3, purple);
      cross(red); px(4, 20, 3, 3, teal); px(19, 20, 3, 3, gold); break;
    default:
      px(8, 8, 10, 10, pri); px(11, 11, 4, 4, acc); break;
  }
}

/** Uzel stromu úsvitu: koruna stromu s plodem podle větve. */
function drawDawnNode(px: Px, id: string, pal: [string, string, string, string]) {
  const branch = id.includes("echo") ? "echoes" : id.includes("voyage") ? "voyage" : "light";
  const tier = Number(id.slice(-1)) || 1;
  px(12, 16, 3, 9, "#5d4630"); px(9, 22, 3, 3, "#5d4630"); px(15, 22, 3, 3, "#5d4630");
  const crown = branch === "light" ? "#F2B84B" : branch === "echoes" ? "#43DCC2" : "#63A8E8";
  const crownD = branch === "light" ? "#B07F24" : branch === "echoes" ? "#1F7A68" : "#2b5ea8";
  px(7, 6, 13, 10, crownD); px(9, 4, 9, 4, crown); px(7, 6, 13, 3, crown);
  for (let i = 0; i < tier + 1; i++) {
    px(9 + (i * 4) % 10, 8 + (i * 3) % 6, 2, 2, "#F6D488");
  }
  px(11, 10, 4, 4, "#ffffff"); px(12, 11, 2, 2, crown);
  void pal;
}

/** Cíl expedice: krajina podle destinace. */
function drawExpedition(px: Px, id: string, pal: [string, string, string, string]) {
  const [pri, dark, light, acc] = pal;
  // obloha + slunce/měsíc
  px(3, 4, 20, 12, dark); px(17, 5, 4, 4, "#F2B84B");
  px(5, 6, 2, 2, "#fff"); px(9, 8, 1, 1, "#fff");
  if (id === "exp-meadows") {
    px(3, 16, 20, 8, "#2e5d3a"); px(3, 16, 20, 2, "#62D6A4");
    px(6, 13, 3, 3, "#EF7B91"); px(15, 14, 3, 3, "#F2B84B");
  } else if (id === "exp-forest") {
    px(5, 10, 7, 5, "#F06B78"); px(7, 15, 3, 8, "#f2e3c9");
    px(15, 8, 8, 6, "#A98AF4"); px(18, 14, 3, 9, "#f2e3c9");
    px(3, 22, 20, 2, "#1d3a2e");
  } else if (id === "exp-ruins") {
    px(12, 8, 3, 3, acc); px(10, 11, 7, 3, acc); px(7, 14, 13, 8, "#a8845c");
    px(12, 17, 3, 5, OUT); px(3, 22, 20, 2, "#8a6a45");
  } else if (id === "exp-abyss") {
    px(11, 6, 5, 16, "#A98AF4"); px(12, 6, 2, 16, "#fff");
    px(6, 12, 4, 11, "#75B9F2"); px(18, 10, 4, 13, "#9B79D8");
    px(3, 22, 20, 2, "#31234e");
  } else if (id === "exp-dragon") {
    px(4, 22, 8, 2, dark); px(8, 16, 8, 6, pri); px(12, 10, 6, 6, pri);
    px(16, 6, 5, 5, "#F06B78"); px(19, 8, 2, 2, "#F2B84B"); // drak na vrcholu
    px(3, 23, 20, 2, "#47272c");
  } else {
    // srdce ozvěn
    px(9, 9, 4, 4, "#43DCC2"); px(14, 9, 4, 4, "#43DCC2");
    px(9, 12, 9, 5, "#43DCC2"); px(11, 17, 5, 3, "#1F7A68"); px(12, 20, 3, 2, "#1F7A68");
    px(5, 6, 2, 2, light); px(20, 14, 2, 2, acc);
    px(3, 23, 20, 2, "#261743");
  }
}

/** Set výbavy: prapor setu s emblémem. */
function drawSet(px: Px, id: string, pal: [string, string, string, string]) {
  const colors: Record<string, [string, string]> = {
    "set-dawn": ["#F2B84B", "#F6D488"], "set-echo": ["#43DCC2", "#8FF0DC"],
    "set-storm": ["#63A8E8", "#B9DEF8"], "set-frost": ["#75B9F2", "#ffffff"],
    "set-ash": ["#F08A45", "#ffe0a8"], "set-stars": ["#A98AF4", "#CDBBF0"],
  };
  const [main, lightC] = colors[id] ?? [pal[0], pal[2]];
  // zbroj setu
  px(8, 6, 10, 15, main); px(8, 6, 2, 15, lightC); px(16, 6, 2, 15, pal[1]);
  px(4, 6, 4, 6, lightC); px(18, 6, 4, 6, lightC);
  px(11, 10, 4, 5, "#ffffff"); px(12, 11, 2, 3, main);
  px(8, 18, 10, 2, "#3a2a1a"); px(12, 18, 2, 2, main);
  // čtyři hvězdy kusů
  for (let i = 0; i < 4; i++) px(6 + i * 4, 23, 2, 2, main);
}

/** Legendární zbraň: každá vlastní silueta a záře. */
function drawLegendary(px: Px, id: string, pal: [string, string, string, string]) {
  void pal;
  if (id === "leg-echobow") {
    px(18, 3, 3, 20, "#43DCC2"); px(21, 6, 1, 14, "#8FF0DC");
    px(6, 12, 12, 2, "#F3F6F8"); px(17, 11, 3, 4, "#43DCC2"); px(5, 10, 3, 6, "#9B79D8");
  } else if (id === "leg-stormhammer") {
    px(6, 4, 15, 8, "#63A8E8"); px(6, 4, 15, 2, "#B9DEF8"); px(11, 6, 5, 4, "#F2B84B");
    px(12, 12, 3, 12, "#5d4630"); px(8, 16, 2, 2, "#F2B84B"); px(17, 18, 2, 2, "#75B9F2");
  } else if (id === "leg-factionblade") {
    px(13, 2, 3, 15, "#d8ffb0"); px(13, 2, 1, 15, "#fff");
    px(9, 17, 11, 2, "#62D6A4"); px(13, 19, 3, 5, "#3a2a1a");
    px(6, 5, 2, 2, "#F06B78"); px(19, 5, 2, 2, "#63A8E8"); px(6, 11, 2, 2, "#F2B84B"); px(19, 11, 2, 2, "#A98AF4");
  } else if (id === "leg-voyagestaff") {
    px(13, 8, 3, 17, "#8a6a45"); px(10, 2, 7, 7, "#A98AF4"); px(12, 4, 3, 3, "#fff");
    px(7, 5, 2, 2, "#43DCC2"); px(18, 10, 2, 2, "#F2B84B");
  } else if (id === "leg-eclipsedagger") {
    px(15, 3, 3, 13, "#5a6bff"); px(15, 3, 1, 13, "#C4AEE8");
    px(11, 16, 9, 2, "#131E2B"); px(14, 18, 3, 6, "#080D14"); px(14, 24, 3, 2, "#A98AF4");
    px(7, 6, 5, 5, "#F2B84B"); px(9, 7, 4, 4, "#080D14");
  } else {
    // leg-dawnblade
    px(13, 2, 3, 15, "#F6D488"); px(13, 2, 1, 15, "#ffffff");
    px(9, 17, 11, 2, "#F2B84B"); px(13, 19, 3, 5, "#3a2a1a"); px(12, 24, 5, 3, "#F08A45");
    px(6, 4, 2, 2, "#F2B84B"); px(19, 7, 2, 2, "#F6D488"); px(7, 12, 2, 2, "#fff");
  }
}

function drawSpriteRaw(ctx: CanvasRenderingContext2D, kind: string, seed: number, size: number) {
  const grid = size / 26;
  const px = makePx(ctx, grid);
  const r = rng(seed + hashSeed(kind));
  const parts = kind.split(":");
  const [type, sub] = parts;
  // předmět: item:<slot>:<baseIdx>:<rarita> – stejný asset všude
  const pal = type === "item"
    ? itemPalette(seed, parts[3])
    : PALETTES[Math.abs(seed) % PALETTES.length] ?? PALETTES[0]!;
  if (type === "class") drawHumanoid(px, sub ?? "knight", pal, r);
  else if (type === "enemy") drawMonster(px, sub ?? "slime", pal, r, false);
  else if (type === "boss") drawMonster(px, ["golem", "imp", "beast", "ghost"][Number(sub ?? 0) % 4] ?? "golem", pal, r, true);
  else if (type === "item") drawItem(px, sub ?? "weapon", pal, r, Number(parts[2] ?? 0) || 0, parts[3] ?? "common");
  else if (type === "gem") {
    const gems = [...GEM_BY_ID.values()];
    const idx = Math.max(0, gems.findIndex((g) => g.id === sub));
    drawGemShape(px, idx, 13, 13, 9);
  }
  else if (type === "pet") drawPet(px, sub ?? "pet-z1", pal, r);
  else if (type === "egg") drawEgg(px, sub ?? "egg-z1", pal, r);
  else if (type === "faction") drawFaction(px, sub ?? "faction-z1", pal);
  else if (type === "event") drawEvent(px, sub ?? "market", pal);
  else if (type === "dawn") drawDawnNode(px, sub ?? "dawn-light-1", pal);
  else if (type === "expedition") drawExpedition(px, sub ?? "exp-meadows", pal);
  else if (type === "set") drawSet(px, sub ?? "set-dawn", pal);
  else if (type === "legendary") drawLegendary(px, sub ?? "leg-dawnblade", pal);
  else if (type === "perm") {
    // Trvalá vylepšení (1.1.0): kind perm:<stat> drží význam v editoru,
    // ikona se kreslí podle statu.
    const icon = sub === "damage" ? "sword" : sub === "vitality" ? "heart"
      : sub === "precision" ? "crit" : sub === "ferocity" ? "burst"
      : sub === "fortune" ? "gold" : "hand";
    drawIcon(px, icon, pal);
  }
  else if (type === "click") {
    // Strom klikání (1.2.0): kind click:<větev>:<stat> drží význam
    // v editoru, ikona se kreslí podle větve.
    const icon = sub === "power" ? "hand" : sub === "combo" ? "sparks"
      : sub === "crit" ? "crit" : sub === "splash" ? "burst"
      : sub === "boss" ? "target" : sub === "rhythm" ? "target" : "echoes";
    drawIcon(px, icon, pal);
  }
  else if (type === "action") drawActionIcon(px, sub ?? "info", pal);
  else if (type === "currency" || type === "icon") drawIcon(px, sub ?? "gold", pal);
  else if (type === "ability") {
    px(5, 5, 16, 16, pal[1]); px(5, 5, 16, 2, pal[2]);
    const v = Math.abs(seed) % 4;
    if (v === 0) { px(12, 7, 3, 10, "#F3F6F8"); px(10, 17, 7, 2, pal[3]); }
    else if (v === 1) { px(9, 9, 8, 8, pal[3]); px(11, 11, 4, 4, "#fff"); }
    else if (v === 2) { px(12, 6, 2, 6, pal[3]); px(9, 12, 8, 2, pal[3]); px(10, 16, 6, 3, pal[0]); }
    else { px(8, 14, 10, 3, pal[0]); px(10, 10, 6, 4, pal[3]); px(12, 7, 2, 3, "#fff"); }
  } else if (type === "node") {
    px(9, 9, 8, 8, pal[0]); px(11, 11, 4, 4, "#fff"); px(12, 4, 2, 4, pal[3]); px(12, 18, 2, 4, pal[3]);
  } else if (type === "zone") {
    drawIcon(px, "zone", pal);
  } else if (type === "achievement") {
    drawIcon(px, "trophy", pal);
  } else if (type === "core") {
    // Vlastní schopnost (1.6.0): tvar jádra v paletě elementu –
    // každá kombinace má unikátní ikonu podle manuálu (ABL).
    const core = CORE_BY_ID.get(sub ?? "");
    const element = ELEMENT_MODS.find((m) => m.id === parts[2]);
    const fxDef = FX_BY_ID.get("fx-core-" + (sub ?? ""));
    if (core && fxDef) {
      drawFxPattern(ctx, fxDef, seed, size, element?.palette ?? core.palette);
    } else drawIcon(px, "burst", pal);
  } else if (type === "fx") {
    // Vlastní pixel pattern efektu (fx-defs.ts); staré krátké názvy
    // (fx:crit, fx:combo…) se mapují na fx-crit, fx-combo…
    const fxDef = FX_BY_ID.get(sub ?? "") ?? FX_BY_ID.get("fx-" + (sub ?? ""));
    if (fxDef) drawFxPattern(ctx, fxDef, seed, size);
    else for (let i = 0; i < 14; i++) px(4 + Math.floor(r() * 18), 4 + Math.floor(r() * 18), 2, 2, i % 3 ? pal[3] : "#fff");
  } else {
    drawIcon(px, sub ?? type ?? "gold", pal);
  }
}


/**
 * Nový grafický balík (0.8.0): asset se kreslí do offscreen canvasu
 * (96×96 ikony a předměty, 128×128 postavy, nepřátelé a bossové),
 * pak dostane tmavý obrys, horní světlo a spodní stín – jednotný
 * moderní pixel art styl napříč celou hrou.
 */
const spriteCache = new Map<string, HTMLCanvasElement>();
const SPRITE_CACHE_MAX = 260;

export function drawSprite(ctx: CanvasRenderingContext2D, kind: string, seed: number, size: number) {
  if (typeof document === "undefined" || size < 48) {
    drawSpriteRaw(ctx, kind, seed, size);
    return;
  }
  // Cache hotového assetu: panely mountují desítky ikon, bez cache se
  // každý sprite kreslil znovu (raw + silueta + gradient). Klíč drží
  // druh, seed i velikost, takže stejný asset vypadá všude stejně.
  const cacheKey = kind + ":" + seed + ":" + size;
  const cached = spriteCache.get(cacheKey);
  if (cached) {
    spriteCache.delete(cacheKey);
    spriteCache.set(cacheKey, cached);
    ctx.drawImage(cached, 0, 0);
    return;
  }
  const rendered = document.createElement("canvas");
  rendered.width = size; rendered.height = size;
  const rctx = rendered.getContext("2d");
  if (!rctx) { drawSpriteRaw(ctx, kind, seed, size); return; }
  drawSpriteUncached(rctx, kind, seed, size);
  if (spriteCache.size >= SPRITE_CACHE_MAX) {
    const oldest = spriteCache.keys().next().value;
    if (oldest) spriteCache.delete(oldest);
  }
  spriteCache.set(cacheKey, rendered);
  ctx.drawImage(rendered, 0, 0);
}

function drawSpriteUncached(ctx: CanvasRenderingContext2D, kind: string, seed: number, size: number) {
  const off = document.createElement("canvas");
  off.width = size; off.height = size;
  const octx = off.getContext("2d");
  if (!octx) { drawSpriteRaw(ctx, kind, seed, size); return; }
  drawSpriteRaw(octx, kind, seed, size);
  // obrys: silueta posunutá do 4 směrů
  const sil = document.createElement("canvas");
  sil.width = size; sil.height = size;
  const sctx = sil.getContext("2d");
  if (sctx) {
    sctx.drawImage(off, 0, 0);
    sctx.globalCompositeOperation = "source-in";
    sctx.fillStyle = "rgba(16,10,28,0.9)";
    sctx.fillRect(0, 0, size, size);
    const o = Math.max(2, Math.round(size / 48));
    ctx.drawImage(sil, -o, 0); ctx.drawImage(sil, o, 0);
    ctx.drawImage(sil, 0, -o); ctx.drawImage(sil, 0, o);
  }
  ctx.drawImage(off, 0, 0);
  // světlo shora + stín dole jen přes neprůhledné pixely
  ctx.save();
  ctx.globalCompositeOperation = "source-atop";
  const grad = ctx.createLinearGradient(0, 0, 0, size);
  grad.addColorStop(0, "rgba(255,255,255,0.16)");
  grad.addColorStop(0.45, "rgba(255,255,255,0)");
  grad.addColorStop(1, "rgba(5,9,16,0.22)");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  ctx.restore();
}

// Vlastní assety z editoru (2.5.0): kind -> data URL obrázku.
// Registr drží App podle savu; PixelSprite se na něj upíše, takže
// výměna assetu se projeví okamžitě všude bez překreslení celé hry.
let assetOverrideMap: Record<string, string> = {};
const assetOverrideListeners = new Set<() => void>();
export function setAssetOverrides(map: Record<string, string>): void {
  if (map === assetOverrideMap) return;
  assetOverrideMap = map;
  for (const fn of assetOverrideListeners) fn();
}
export function assetOverrideFor(kind: string): string | undefined {
  return assetOverrideMap[kind];
}
function subscribeAssetOverrides(fn: () => void): () => void {
  assetOverrideListeners.add(fn);
  return () => { assetOverrideListeners.delete(fn); };
}

export const PixelSprite = memo(function PixelSprite({
  kind, seed, size = 48, flip = false, alt = "",
}: {
  kind: string; seed: number; size?: number; flip?: boolean; alt?: string;
}) {
  const ref = useRef<HTMLCanvasElement>(null);
  const override = useSyncExternalStore(
    subscribeAssetOverrides, () => assetOverrideMap[kind]);
  const asset = /^(class|enemy|boss|pet|legendary):/.test(kind) ? 128 : 96;
  useEffect(() => {
    if (override) return;
    const c = ref.current;
    if (!c) return;
    const ctx = c.getContext("2d");
    if (!ctx) return;
    ctx.clearRect(0, 0, asset, asset);
    drawSprite(ctx, kind, seed, asset);
  }, [kind, seed, asset, override]);
  const canvas = override ? (
    <img src={override} alt={alt} draggable={false}
      style={{
        width: "100%", height: "100%", objectFit: "contain",
        imageRendering: "pixelated",
        transform: flip ? "scaleX(-1)" : undefined, flexShrink: 0,
        display: "block",
      }} />
  ) : (
    <canvas
      ref={ref}
      width={asset}
      height={asset}
      role="img"
      aria-label={alt}
      style={{
        width: "100%", height: "100%", imageRendering: "pixelated",
        transform: flip ? "scaleX(-1)" : undefined, flexShrink: 0,
        display: "block",
      }}
    />
  );
  // Grafický manuál 1.3.0: skupina assetu určuje tvar rámečku,
  // pozadí a barevný kód – předměty hranaté neutrální, UI zaoblené
  // tyrkysové, HUD kruhové jantarové, schopnosti kruhové fialové
  // s dvojitým prstencem, strom klikání osmiúhelník. Postavy a
  // svět stojí v aréně bez rámečku. Vnější rozměr se nemění.
  const group = assetGroupForKind(kind);
  if (group.frameless || size < 20) {
    return (
      <span style={{ width: size, height: size, flexShrink: 0, display: "inline-block" }}>
        {canvas}
      </span>
    );
  }
  const border = size >= 44 ? 3 : size >= 28 ? 2 : 1;
  return (
    <span
      data-asset-group={group.code}
      style={{
        width: size, height: size, flexShrink: 0, display: "inline-block",
        boxSizing: "border-box",
        background: group.bgColor,
        border: `${border}px solid ${group.frameColor}`,
        borderRadius: group.radius,
        outline: group.doubleRing ? `${border}px solid #F2B84B` : undefined,
        outlineOffset: group.doubleRing ? -border * 2 : undefined,
        clipPath: group.octagon
          ? "polygon(30% 0, 70% 0, 100% 30%, 100% 70%, 70% 100%, 30% 100%, 0 70%, 0 30%)"
          : undefined,
        padding: border,
        overflow: "hidden",
      }}
    >
      {canvas}
    </span>
  );
});

export function ZoneBackground({ zoneIdx }: { zoneIdx: number }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = ref.current;
    if (!c) return;
    const ctx = c.getContext("2d");
    if (!ctx) return;
    const W = 390, H = 300, P = 6; // pixel block
    const zone = ZONE_DEFS[zoneIdx % ZONE_DEFS.length] ?? ZONE_DEFS[0]!;
    const r = rng(1000 + zoneIdx * 77);
    // sky bands
    ctx.fillStyle = zone.sky;
    ctx.fillRect(0, 0, W, H);
    for (let y = 0; y < H * 0.62; y += P) {
      const t = y / (H * 0.62);
      if (t > 0.45) {
        ctx.fillStyle = zone.mid;
        ctx.globalAlpha = (t - 0.45) * 1.1;
        ctx.fillRect(0, y, W, P);
      }
    }
    ctx.globalAlpha = 1;
    // stars / moon
    ctx.fillStyle = "#ffffff";
    for (let i = 0; i < 40; i++) {
      ctx.globalAlpha = 0.25 + r() * 0.7;
      ctx.fillRect(Math.floor(r() * W / P) * P, Math.floor(r() * H * 0.4 / P) * P, P / 2, P / 2);
    }
    ctx.globalAlpha = 1;
    // pixel moon (stepped circle)
    ctx.fillStyle = "#e9e4d8";
    const mx = W - 150, my = 22;
    ctx.fillRect(mx + 12, my, 24, 6);
    ctx.fillRect(mx + 6, my + 6, 36, 6);
    ctx.fillRect(mx, my + 12, 48, 24);
    ctx.fillRect(mx + 6, my + 36, 36, 6);
    ctx.fillRect(mx + 12, my + 42, 24, 6);
    ctx.globalAlpha = 0.35;
    ctx.fillStyle = zone.sky;
    ctx.fillRect(mx + 10, my + 14, 8, 8);
    ctx.fillRect(mx + 28, my + 26, 10, 10);
    ctx.globalAlpha = 1;
    // far silhouettes (hills / ruins / crystals by zone)
    ctx.fillStyle = zone.mid;
    for (let x = 0; x < W; x += P) {
      const h = 40 + Math.sin(x * 0.02 + zoneIdx) * 22 + r() * 14;
      ctx.fillRect(x, H * 0.62 - h, P, h);
    }
    // mid decorations: trees / pillars / mushrooms
    for (let i = 0; i < 9; i++) {
      const x = Math.floor(r() * (W - 30));
      const base = H * 0.62 + 6;
      const kind = zoneIdx % 3;
      if (kind === 0) {
        ctx.fillStyle = "#2c1e14"; ctx.fillRect(x + 9, base - 34, 6, 34);
        ctx.fillStyle = zone.mid;
        ctx.fillRect(x, base - 58, 24, 18); ctx.fillRect(x + 4, base - 70, 16, 14);
        ctx.fillStyle = zone.accent; ctx.globalAlpha = 0.5;
        ctx.fillRect(x + 4, base - 62, 4, 4); ctx.fillRect(x + 15, base - 52, 4, 4);
        ctx.globalAlpha = 1;
      } else if (kind === 1) {
        ctx.fillStyle = zone.mid; ctx.fillRect(x, base - 64, 12, 64);
        ctx.fillRect(x - 3, base - 70, 18, 8);
        ctx.fillStyle = zone.accent; ctx.globalAlpha = 0.65;
        ctx.fillRect(x + 3, base - 50, 6, 6); ctx.globalAlpha = 1;
      } else {
        ctx.fillStyle = zone.mid;
        ctx.fillRect(x + 6, base - 52, 8, 52);
        ctx.fillRect(x, base - 34, 6, 34); ctx.fillRect(x + 16, base - 42, 6, 42);
        ctx.fillStyle = zone.accent; ctx.globalAlpha = 0.55;
        ctx.fillRect(x + 8, base - 52, 4, 10); ctx.fillRect(x + 18, base - 42, 3, 8);
        ctx.globalAlpha = 1;
        ctx.fillStyle = "#ffffff"; ctx.globalAlpha = 0.7;
        ctx.fillRect(x + 8, base - 50, 3, 20); ctx.globalAlpha = 1;
      }
    }
    // oblaka / mlha (paralaxa) + vzdálené hory
    ctx.globalAlpha = 0.16;
    ctx.fillStyle = "#ffffff";
    for (let i = 0; i < 7; i++) {
      const cx2 = Math.floor(r() * W), cy2 = 18 + Math.floor(r() * 70);
      ctx.fillRect(cx2, cy2, 54, 8); ctx.fillRect(cx2 + 12, cy2 - 7, 30, 7);
    }
    ctx.globalAlpha = 0.5;
    ctx.fillStyle = zone.sky;
    for (let x = 0; x < W; x += P) {
      const h = 66 + Math.abs(Math.sin(x * 0.011 + zoneIdx * 2.3)) * 58 + r() * 8;
      ctx.fillRect(x, H * 0.62 - h, P, h);
    }
    ctx.globalAlpha = 1;
    // světelný paprsek od měsíce
    const ray = ctx.createLinearGradient(W - 130, 30, W * 0.4, H * 0.7);
    ray.addColorStop(0, "rgba(255,244,214,0.13)");
    ray.addColorStop(1, "rgba(255,244,214,0)");
    ctx.fillStyle = ray;
    ctx.beginPath();
    ctx.moveTo(W - 150, 26); ctx.lineTo(W - 92, 26);
    ctx.lineTo(W * 0.55, H * 0.72); ctx.lineTo(W * 0.2, H * 0.72);
    ctx.closePath(); ctx.fill();
    // ground
    ctx.fillStyle = zone.ground;
    ctx.fillRect(0, H * 0.62 + 4, W, H * 0.38);
    ctx.fillStyle = zone.mid;
    ctx.fillRect(0, H * 0.62 + 4, W, 5);
    for (let i = 0; i < 260; i++) {
      ctx.globalAlpha = 0.15 + r() * 0.4;
      ctx.fillStyle = r() > 0.85 ? zone.accent : zone.mid;
      ctx.fillRect(Math.floor(r() * W / P) * P, H * 0.65 + Math.floor(r() * H * 0.32 / P) * P, P, P / 2);
    }
    ctx.globalAlpha = 1;
    // cesta bojiště + popředí (siluety trávy/kamenů dole)
    ctx.globalAlpha = 0.35;
    ctx.fillStyle = zone.accent;
    ctx.fillRect(0, H * 0.80, W, 3);
    ctx.globalAlpha = 0.55;
    ctx.fillStyle = "#080D14";
    for (let i = 0; i < 46; i++) {
      const x = Math.floor(r() * W);
      const h = 8 + Math.floor(r() * 20);
      ctx.fillRect(x, H - h, 4, h);
      ctx.fillRect(x - 3, H - h + 4, 3, 5);
    }
    ctx.globalAlpha = 1;
    // jemná vinětace
    const vg = ctx.createRadialGradient(W / 2, H / 2, H * 0.35, W / 2, H / 2, H * 0.95);
    vg.addColorStop(0, "rgba(0,0,0,0)");
    vg.addColorStop(1, "rgba(5,9,16,0.42)");
    ctx.fillStyle = vg;
    ctx.fillRect(0, 0, W, H);
  }, [zoneIdx]);
  return (
    <canvas
      ref={ref}
      width={390}
      height={300}
      aria-hidden="true"
      style={{ position: "absolute", inset: 0, width: "100%", height: "100%", imageRendering: "pixelated", objectFit: "cover", objectPosition: "bottom" }}
    />
  );
}
