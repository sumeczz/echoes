// Vrstvená postava hrdiny (0.8.0): pouze základní postava z generátoru
// (tělo, pleť, vlasy, obličej, základní oděv) a na ní vrstvy aktuálně
// nasazeného equipu – plášť, boty, zbroj, rukavice, amulet, helma,
// štít/kniha, prsten a zbraň s gemem v patici. Stejný předmět (seed,
// typ, rarita) vypadá stejně v batohu, na zemi i na postavě.
// Asset má 128×128 px (mřížka 32×32), aby šly části i zbraně rozeznat.
import { memo, useEffect, useRef } from "react";
import type { Slot } from "./data";
import { RARITIES } from "./data";
import {
  ACCENT_COLORS, GEM_DEFS, HAIR_COLORS, SKIN_TONES, normalizeAppearance,
  type Appearance,
} from "./hero-defs";
import type { Item } from "./logic";
import { itemPalette } from "./sprites";

type Px = (x: number, y: number, w: number, h: number, c: string) => void;

const OUT = "#080D14";

function shade(hex: string, f: number): string {
  const n = parseInt(hex.slice(1), 16);
  const r = Math.min(255, Math.max(0, Math.round(((n >> 16) & 255) * f)));
  const g = Math.min(255, Math.max(0, Math.round(((n >> 8) & 255) * f)));
  const b = Math.min(255, Math.max(0, Math.round((n & 255) * f)));
  return `rgb(${r},${g},${b})`;
}

export interface HeroLook {
  appearance: Appearance;
  equipped: Partial<Record<Slot, Item>>;
  classId: string;
  /** úrovně schopností aktuální sady – rozsvítí orbity kolem postavy */
  abilityLevels?: number[];
}

function drawBase(px: Px, ap: Appearance) {
  const skin = SKIN_TONES[ap.skin] ?? SKIN_TONES[1]!;
  const skinD = shade(skin, 0.78);
  const hair = HAIR_COLORS[ap.hairColor] ?? HAIR_COLORS[1]!;
  const accent = ACCENT_COLORS[ap.accent] ?? ACCENT_COLORS[0]!;
  const accentD = shade(accent, 0.62);
  const w = ap.body === 0 ? 7 : ap.body === 2 ? 10 : 8; // šířka trupu
  const cx = 16;
  const tx = cx - Math.floor(w / 2);
  // nohy v základních kalhotách + bosé nohy (boty jsou vrstva equipu)
  px(tx + 1, 23, 3, 6, "#3a3550"); px(tx + w - 4, 23, 3, 6, "#3a3550");
  px(tx + 1, 23, 1, 6, "#554e75"); px(tx + w - 4, 23, 1, 6, "#554e75");
  px(tx, 29, 4, 2, skinD); px(tx + w - 4, 29, 4, 2, skinD);
  // trup: základní tunika v akcentní barvě
  px(tx, 13, w, 10, accentD);
  px(tx, 13, w, 2, accent);
  px(tx, 13, 2, 10, accent);
  px(tx + w - 2, 13, 2, 10, shade(accent, 0.45));
  px(tx, 21, w, 2, "#2a2118"); // opasek
  px(cx - 1, 21, 2, 2, "#c9a876");
  px(cx - 1, 15, 2, 5, shade(accent, 1.25)); // výstřih / lem
  // paže (kůže + rukáv tuniky)
  const armW = ap.body === 2 ? 3 : 2;
  px(tx - armW, 14, armW, 5, accentD); px(tx + w, 14, armW, 5, accentD);
  px(tx - armW, 19, armW, 4, skin); px(tx + w, 19, armW, 4, skin);
  px(tx - armW, 23, armW, 2, skinD); px(tx + w, 23, armW, 2, skinD); // ruce
  // krk + hlava
  px(cx - 1, 11, 3, 2, skinD);
  px(cx - 4, 4, 8, 8, skin);
  px(cx - 4, 4, 8, 1, shade(skin, 1.12));
  px(cx - 4, 11, 8, 1, skinD);
  px(cx + 3, 5, 1, 6, skinD);
  // obličej podle volby
  const eyeY = 8;
  if (ap.face === 1) { // odhodlaný: šikmé obočí
    px(cx - 3, eyeY - 1, 2, 1, OUT); px(cx + 1, eyeY - 1, 2, 1, OUT);
    px(cx - 2, eyeY, 1, 2, OUT); px(cx + 2, eyeY, 1, 2, OUT);
    px(cx - 1, 11, 3, 1, shade(skin, 0.6));
  } else if (ap.face === 2) { // veselý: obloučky + úsměv + tváře
    px(cx - 3, eyeY, 2, 1, OUT); px(cx + 1, eyeY, 2, 1, OUT);
    px(cx - 2, 10, 1, 1, shade(skin, 0.6)); px(cx - 1, 11, 3, 1, shade(skin, 0.6)); px(cx + 2, 10, 1, 1, shade(skin, 0.6));
    px(cx - 4, 9, 2, 2, "#F0A58F"); px(cx + 3, 9, 2, 2, "#F0A58F");
  } else if (ap.face === 3) { // přísný: přimhouřené oči
    px(cx - 3, eyeY, 2, 1, OUT); px(cx + 1, eyeY, 2, 1, OUT);
    px(cx - 3, eyeY - 1, 2, 1, shade(skin, 0.7)); px(cx + 1, eyeY - 1, 2, 1, shade(skin, 0.7));
    px(cx - 1, 11, 2, 1, shade(skin, 0.6));
  } else { // klidný
    px(cx - 2, eyeY, 1, 2, OUT); px(cx + 2, eyeY, 1, 2, OUT);
    px(cx - 2, eyeY, 1, 1, "#ffffff"); px(cx + 2, eyeY, 1, 1, "#ffffff");
    px(cx - 1, 11, 2, 1, shade(skin, 0.65));
  }
  px(cx, 9, 1, 2, skinD); // nos
  // vlasy podle účesu (helma je vrstva nad nimi)
  const hairD = shade(hair, 0.65);
  if (ap.hairStyle === 1) { // krátké
    px(cx - 4, 3, 8, 2, hair); px(cx - 4, 5, 1, 3, hair); px(cx + 3, 5, 1, 3, hairD);
    px(cx - 3, 3, 3, 1, shade(hair, 1.35));
  } else if (ap.hairStyle === 2) { // dlouhé
    px(cx - 5, 3, 10, 3, hair);
    px(cx - 5, 6, 2, 11, hair); px(cx + 3, 6, 2, 11, hairD);
    px(cx - 4, 3, 4, 1, shade(hair, 1.35));
    px(cx - 5, 15, 2, 2, hairD); px(cx + 3, 15, 2, 2, hair);
  } else if (ap.hairStyle === 3) { // číro
    px(cx - 1, 0, 3, 5, hair); px(cx, 0, 1, 5, shade(hair, 1.4));
    px(cx - 4, 4, 8, 1, hairD);
  } else if (ap.hairStyle === 4) { // drdol
    px(cx - 4, 3, 8, 2, hair); px(cx - 2, 1, 4, 3, hair);
    px(cx - 1, 1, 2, 1, shade(hair, 1.4));
    px(cx - 4, 5, 1, 4, hair); px(cx + 3, 5, 1, 4, hairD);
  } else if (ap.hairStyle === 5) { // kudrnaté
    px(cx - 5, 3, 10, 3, hair);
    px(cx - 5, 6, 2, 4, hair); px(cx + 3, 6, 2, 4, hairD);
    px(cx - 4, 2, 2, 2, shade(hair, 1.3)); px(cx, 2, 2, 2, hair); px(cx + 3, 2, 2, 2, shade(hair, 1.3));
  }
  return { tx, w, cx };
}

function rarityColor(it: Item): string {
  return RARITIES.find((r) => r.id === it.rarity)?.color ?? "#9AA6B2";
}

/** Vrstvy equipu. Pořadí: plášť → boty → zbroj → rukavice → amulet →
 * helma → offhand → prsten → zbraň s gemem. */
function drawLayers(px: Px, look: HeroLook, geo: { tx: number; w: number; cx: number }) {
  const eq = look.equipped;
  const { tx, w, cx } = geo;
  const pal = (it: Item) => itemPalette(it.seed, it.rarity, it.setId);
  const trim = (it: Item) => rarityColor(it);

  // plášť za tělem
  const cloak = eq.cloak;
  if (cloak) {
    const [pri, dark, light] = pal(cloak);
    const spread = cloak.baseIdx === 3 ? 5 : 3; // křídla stínu širší
    px(tx - spread, 12, spread + 2, 17, dark);
    px(tx + w - 2, 12, spread + 2, 17, dark);
    px(tx - spread, 12, 2, 17, pri);
    px(tx + w + spread - 2, 12, 2, 17, shade(pri, 0.7));
    px(tx - spread, 27, spread + 2, 2, pri);
    px(tx + w - 2, 27, spread + 2, 2, pri);
    if (cloak.baseIdx === 1) px(cx - 5, 2, 10, 4, dark); // kápě
    if (cloak.baseIdx === 2) { px(tx - 2, 16, 2, 2, light); px(tx + w, 20, 2, 2, light); }
    px(tx - 1, 12, w + 2, 2, pri); // límec
    px(cx - 1, 12, 2, 2, trim(cloak)); // spona
  }
  // boty
  const boots = eq.boots;
  if (boots) {
    const [pri, dark, light] = pal(boots);
    const tall = boots.baseIdx === 2 ? 6 : boots.baseIdx === 1 ? 2 : 4;
    px(tx + 1, 29 - tall, 3, tall + 1, pri); px(tx + w - 4, 29 - tall, 3, tall + 1, pri);
    px(tx + 1, 29 - tall, 3, 1, light); px(tx + w - 4, 29 - tall, 3, 1, light);
    px(tx, 29, 5, 2, dark); px(tx + w - 5, 29, 5, 2, dark);
    px(tx, 30, 5, 1, OUT); px(tx + w - 5, 30, 5, 1, OUT);
    px(tx + 2, 29 - tall + 2, 1, 1, trim(boots)); px(tx + w - 3, 29 - tall + 2, 1, 1, trim(boots));
  }
  // zbroj přes tuniku
  const armor = eq.armor;
  if (armor) {
    const [pri, dark, light, acc] = pal(armor);
    const robe = armor.baseIdx === 1;
    px(tx - 1, 13, w + 2, robe ? 14 : 10, pri);
    px(tx - 1, 13, 2, robe ? 14 : 10, light);
    px(tx + w - 1, 13, 2, robe ? 14 : 10, dark);
    px(tx - 1, 13, w + 2, 1, trim(armor));
    if (armor.baseIdx === 0) { // plátová: nárameníky + pásy
      px(tx - 3, 13, 3, 4, light); px(tx + w, 13, 3, 4, light);
      px(tx - 3, 16, 3, 1, dark); px(tx + w, 16, 3, 1, dark);
      px(tx, 17, w, 1, dark); px(tx, 20, w, 1, dark);
    } else if (armor.baseIdx === 2) { // krunýř: šupiny
      for (let r2 = 0; r2 < 3; r2++) for (let c2 = 0; c2 < 3; c2++)
        px(tx + 1 + c2 * 3, 15 + r2 * 3, 2, 2, r2 % 2 ? dark : light);
    } else if (armor.baseIdx === 3) { // vesta: popruhy
      px(tx + 1, 14, 2, 8, dark); px(tx + w - 3, 14, 2, 8, dark);
      px(tx, 18, w, 2, dark);
    }
    px(cx - 1, 15, 3, 3, acc); px(cx, 16, 1, 1, "#ffffff"); // emblém
    if (!robe) { px(tx - 1, 22, w + 2, 1, dark); }
  }
  // rukavice na rukou
  const gloves = eq.gloves;
  if (gloves) {
    const [pri, dark, light] = pal(gloves);
    const armW = 2;
    px(tx - armW - 1, 20, armW + 1, 5, pri); px(tx + w, 20, armW + 1, 5, pri);
    px(tx - armW - 1, 20, armW + 1, 1, light); px(tx + w, 20, armW + 1, 1, light);
    px(tx - armW - 1, 24, armW + 1, 1, dark); px(tx + w, 24, armW + 1, 1, dark);
    if (gloves.baseIdx === 1) { // pařáty
      px(tx - armW - 1, 25, 1, 2, "#F3F6F8"); px(tx - 1, 25, 1, 2, "#F3F6F8");
      px(tx + w, 25, 1, 2, "#F3F6F8"); px(tx + w + 2, 25, 1, 2, "#F3F6F8");
    }
    px(tx - 2, 21, 1, 1, trim(gloves)); px(tx + w + 1, 21, 1, 1, trim(gloves));
  }
  // amulet na hrudi
  const amulet = eq.amulet;
  if (amulet) {
    const [pri, , light] = pal(amulet);
    px(cx - 3, 12, 1, 3, "#c9a876"); px(cx + 3, 12, 1, 3, "#c9a876");
    px(cx - 1, 15, 3, 4, pri); px(cx, 16, 1, 2, light);
    px(cx - 1, 15, 3, 1, trim(amulet));
  }
  // helma nad vlasy
  const helm = eq.helm;
  if (helm) {
    const [pri, dark, light, acc] = pal(helm);
    if (helm.baseIdx === 1) { // kápě
      px(cx - 5, 2, 10, 4, dark);
      px(cx - 5, 6, 2, 8, dark); px(cx + 3, 6, 2, 8, shade(dark, 0.8));
      px(cx - 5, 2, 10, 1, light);
    } else if (helm.baseIdx === 2) { // koruna
      px(cx - 4, 3, 8, 2, "#F2B84B");
      px(cx - 4, 1, 2, 2, "#F2B84B"); px(cx - 1, 0, 2, 3, "#F3CB68"); px(cx + 2, 1, 2, 2, "#F2B84B");
      px(cx - 1, 3, 2, 2, trim(helm));
    } else if (helm.baseIdx === 3) { // čelenka s krystalem
      px(cx - 4, 4, 8, 2, pri); px(cx - 1, 3, 2, 3, acc); px(cx, 4, 1, 1, "#ffffff");
    } else { // plátová helma
      px(cx - 4, 2, 8, 4, pri); px(cx - 4, 2, 8, 1, light);
      px(cx - 4, 6, 2, 6, pri); px(cx + 2, 6, 2, 6, dark);
      px(cx - 1, 0, 2, 3, acc); // chochol
      px(cx - 4, 5, 8, 1, trim(helm));
    }
  }
  // offhand v levé ruce: štít / kniha / koule / pukléř
  const off = eq.offhand;
  if (off) {
    const [pri, dark, light, acc] = pal(off);
    const ox = tx - 8;
    if (off.baseIdx === 1) { // kniha
      px(ox + 1, 16, 6, 8, dark); px(ox + 2, 17, 4, 6, "#f5f0e0");
      px(ox + 3, 18, 2, 1, pri); px(ox + 3, 20, 2, 1, acc);
      px(ox + 1, 16, 6, 1, trim(off));
    } else if (off.baseIdx === 2) { // koule
      px(ox + 1, 15, 6, 6, pri); px(ox + 2, 16, 2, 2, "#ffffff");
      px(ox + 3, 18, 2, 2, acc); px(ox + 3, 21, 2, 3, dark);
    } else { // štít / pukléř
      const big = off.baseIdx === 0;
      const sw = big ? 7 : 5, sh = big ? 11 : 7, sy = big ? 14 : 16;
      px(ox, sy, sw, sh, pri);
      px(ox, sy, sw, 2, light); px(ox, sy, 1, sh, light);
      px(ox + sw - 1, sy, 1, sh, dark);
      px(ox, sy, sw, 1, trim(off));
      px(ox + Math.floor(sw / 2) - 1, sy + 3, 3, 4, acc);
      px(ox + Math.floor(sw / 2), sy + 4, 1, 2, "#ffffff");
      if (big) px(ox + 1, sy + sh, sw - 2, 2, dark);
    }
  }
  // prsten: jiskra na levé ruce
  const ring = eq.ring;
  if (ring) {
    const [pri, , light] = pal(ring);
    px(tx - 3, 23, 2, 2, "#F2B84B"); px(tx - 3, 22, 2, 1, pri); px(tx - 2, 21, 1, 1, light);
  }
  // zbraň v pravé ruce + gem v patici
  const weapon = eq.weapon;
  const gem = eq.gem;
  const gemDef = gem ? GEM_DEFS[gem.baseIdx % GEM_DEFS.length] : undefined;
  if (weapon) {
    const [pri, dark, light, acc] = pal(weapon);
    const wx = tx + w + 3; // rukojeť u pravé ruky
    const steel = "#E4ECF2", steelD = "#93a5c4";
    const type = weapon.legendaryId ? 0 : weapon.baseIdx % 6;
    if (type === 0) { // meč: dlouhá čepel vzhůru
      px(wx, 4, 2, 15, steel); px(wx, 4, 1, 15, "#ffffff"); px(wx + 1, 4, 1, 15, steelD);
      px(wx, 3, 2, 1, "#ffffff");
      px(wx - 2, 19, 6, 2, acc); // záštita
      px(wx, 21, 2, 4, "#3a2a1a"); px(wx - 1, 25, 4, 2, acc); // rukojeť + hlavice
    } else if (type === 1) { // sekera: široké ostří
      px(wx, 6, 2, 20, "#8a6a45"); px(wx, 6, 1, 20, "#a8845c");
      px(wx + 2, 4, 5, 9, steel); px(wx + 2, 4, 5, 2, "#ffffff"); px(wx + 6, 6, 1, 5, steelD);
      px(wx - 2, 6, 2, 4, steelD);
      px(wx - 1, 25, 4, 2, dark);
    } else if (type === 2) { // hůl: dlouhá tyč s hlavicí
      px(wx, 8, 2, 19, "#8a6a45"); px(wx, 8, 1, 19, "#a8845c");
      px(wx - 2, 3, 6, 6, pri); px(wx - 1, 4, 2, 2, "#ffffff"); px(wx + 1, 6, 2, 2, light);
      px(wx - 3, 6, 1, 3, acc); px(wx + 4, 6, 1, 3, acc);
    } else if (type === 3) { // luk: oblouk + tětiva + šíp
      px(wx + 3, 4, 2, 6, "#8a6a45"); px(wx + 4, 10, 2, 8, "#8a6a45"); px(wx + 3, 18, 2, 7, "#8a6a45");
      px(wx + 3, 4, 1, 21, "#c9a876");
      px(wx - 1, 5, 1, 19, "#F3F6F8"); // tětiva
      px(wx - 4, 14, 9, 1, steel); px(wx + 5, 13, 2, 3, acc); px(wx - 5, 13, 2, 3, pri); // šíp
    } else if (type === 4) { // dýka: krátká čepel šikmo
      px(wx + 1, 12, 2, 8, steel); px(wx + 1, 12, 1, 8, "#ffffff");
      px(wx + 2, 10, 2, 3, steel); px(wx + 3, 8, 1, 3, "#ffffff");
      px(wx - 1, 20, 5, 2, acc);
      px(wx + 1, 22, 2, 4, "#3a2a1a"); px(wx, 26, 3, 1, acc);
    } else { // kladivo: masivní hlava
      px(wx, 10, 2, 17, "#8a6a45"); px(wx, 10, 1, 17, "#a8845c");
      px(wx - 3, 4, 9, 7, steelD); px(wx - 3, 4, 9, 2, steel);
      px(wx - 3, 4, 2, 7, steel); px(wx + 4, 4, 2, 7, shade(steelD, 0.75));
      px(wx, 6, 2, 3, acc);
      px(wx - 1, 26, 4, 2, dark);
    }
    if (weapon.legendaryId) { // záře legendární zbraně
      px(wx - 4, 2, 2, 2, "#F2B84B"); px(wx + 6, 8, 2, 2, "#F6D488"); px(wx - 3, 14, 1, 1, "#ffffff");
    }
    // gem v patici zbraně (u záštity / hlavice) – barva rodiny gemu
    if (gemDef) {
      const gy = type === 2 ? 5 : type === 3 ? 13 : type === 5 ? 7 : 20;
      const gx = type === 3 ? wx + 4 : wx;
      px(gx - 1, gy - 1, 4, 4, gemDef.dark);
      px(gx, gy, 2, 2, gemDef.color);
      px(gx, gy, 1, 1, gemDef.light);
      px(gx - 2, gy, 1, 1, gemDef.light); px(gx + 3, gy + 1, 1, 1, gemDef.color);
    }
    void light;
  } else if (gemDef) {
    // gem bez zbraně levituje u ruky
    const gx = tx + w + 3;
    px(gx, 17, 3, 4, gemDef.color); px(gx + 1, 18, 1, 2, gemDef.light);
  }
}

/** Orbity schopností aktuální sady: 4 body kolem postavy, rozsvícené
 * podle úrovně schopnosti; barva podle gemu/třídy. */
function drawAbilityOrbits(px: Px, look: HeroLook) {
  const gem = look.equipped.gem;
  const gemDef = gem ? GEM_DEFS[gem.baseIdx % GEM_DEFS.length] : undefined;
  const color = gemDef?.color ?? "#43DCC2";
  const levels = look.abilityLevels ?? [];
  const spots: [number, number][] = [[3, 8], [27, 8], [2, 20], [28, 20]];
  spots.forEach(([x, y], i) => {
    const lvl = levels[i] ?? 0;
    if (lvl > 0) {
      px(x, y, 3, 3, color); px(x + 1, y + 1, 1, 1, "#ffffff");
      px(x - 1, y + 1, 1, 1, color); px(x + 3, y + 1, 1, 1, color);
    } else {
      px(x + 1, y + 1, 1, 1, shade(color, 0.55));
    }
  });
}

export function drawHero(ctx: CanvasRenderingContext2D, look: HeroLook, size: number) {
  const grid = size / 32;
  const px: Px = (x, y, w, h, c) => {
    ctx.fillStyle = c;
    ctx.fillRect(Math.round(x * grid), Math.round(y * grid), Math.ceil(w * grid), Math.ceil(h * grid));
  };
  const ap = normalizeAppearance(look.appearance);
  drawAbilityOrbits(px, look);
  const geo = drawBase(px, ap);
  drawLayers(px, look, geo);
}

/** Postava hrdiny ve vrstvách equipu (128×128 asset). */
export const HeroSprite = memo(function HeroSprite({
  look, size = 96, alt = "",
}: {
  look: HeroLook; size?: number; alt?: string;
}) {
  const ref = useRef<HTMLCanvasElement>(null);
  const key = JSON.stringify([
    look.appearance, look.classId, look.abilityLevels ?? [],
    Object.values(look.equipped).map((i) => i ? [i.slot, i.baseIdx, i.rarity, i.seed, i.setId ?? "", i.legendaryId ?? ""] : null),
  ]);
  useEffect(() => {
    const c = ref.current;
    if (!c) return;
    const ctx = c.getContext("2d");
    if (!ctx) return;
    ctx.clearRect(0, 0, 128, 128);
    // měkký stín pod postavou
    ctx.fillStyle = "rgba(0,0,0,0.35)";
    ctx.beginPath();
    ctx.ellipse(64, 122, 34, 6, 0, 0, Math.PI * 2);
    ctx.fill();
    drawHero(ctx, look, 128);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
  return (
    <canvas
      ref={ref}
      width={128}
      height={128}
      role="img"
      aria-label={alt}
      style={{ width: size, height: size, imageRendering: "pixelated", flexShrink: 0 }}
    />
  );
});

