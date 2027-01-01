// Definice grafických efektů (FX): každý útok a každá schopnost má vlastní
// efekt – vlastní pixel pattern, paletu, pohyb a částice. Parametry
// (počet částic = hodnota, trvání = hodnota 2, varianta assetu = seed)
// jdou upravit v editoru v kategorii „FX efekty“ a projeví se ve hře.
// Vykreslování a pooling částic je ve fx.tsx; tady jsou jen data a patterny.
import { ABILITY_CORES } from "./workshop-defs";

export type FxMotion =
  | "projectile" // letí od útočníka k cíli
  | "slash" // seknutí na cíli
  | "burst" // výbuch částic na cíli
  | "ring" // rozšiřující se kruh
  | "rain" // padá shora na cíl
  | "beam" // paprsek shora / přes scénu
  | "rise" // stoupá u sesilatele (léčení, buffy)
  | "wave" // vlna od sesilatele k cíli
  | "smash"; // dopad shora s otřesem částic

export interface FxDef {
  id: string;
  shape: string;
  palette: [string, string, string]; // hlavní, vedlejší, akcent
  motion: FxMotion;
  particles: number;
  duration: number; // doznění po dopadu v sekundách (editor: hodnota 2)
  size: number; // velikost sprite v aréně (px při šířce ~400)
  anchor: "target" | "caster";
  flip?: boolean;
  /** společná časová osa 1.0.2: nápřah → let → dopad → doznění */
  windup: number;
  travel: number;
  shake: number; // 0..1 síla otřesu při dopadu
  hitstop: number; // sekundy vizuálního zastavení při dopadu
  nameCs: string;
  nameEn: string;
  descCs: string;
  descEn: string;
}

/** Parametry efektu upravitelné v editoru a uložené v katalogu savu.
 * Nový/duplikovaný efekt nese vlastní kopii, takže funguje i bez
 * vestavěné definice v FX_DEFS. */
export interface FxParams {
  shape: string;
  motion: FxMotion;
  palette: [string, string, string];
  anchor: "target" | "caster";
  windup: number;
  travel: number;
  scale: number;
  shake: number;
  hitstop: number;
}

export const FX_MOTIONS: FxMotion[] = [
  "projectile", "slash", "burst", "ring", "rain", "beam", "rise", "wave", "smash",
];

export function fxParamsOf(def: FxDef): FxParams {
  return {
    shape: def.shape, motion: def.motion, palette: [...def.palette],
    anchor: def.anchor, windup: def.windup, travel: def.travel,
    scale: 1, shake: def.shake, hitstop: def.hitstop,
  };
}

// Pixel patterny 12×12. a = hlavní barva, b = vedlejší, c = akcent,
// w = bílá, k = tmavý obrys, . = průhledné.
export const FX_PATTERNS: Record<string, string[]> = {
  slash: [
    "..........aa",
    ".........aww",
    "........aww.",
    ".......aww..",
    "......aww...",
    ".....aww....",
    "....aww.....",
    "...aww......",
    "..aww...c...",
    ".aww...cc...",
    "aww.....c...",
    "kk..........",
  ],
  chop: [
    "....aaaa....",
    "..aawwwaaa..",
    ".aww....aa..",
    ".aw......a..",
    ".a...kk..a..",
    ".....kk.....",
    ".....kk..c..",
    ".....kk.cc..",
    ".....kk.....",
    "....kkkk....",
    ".....kk.....",
    "............",
  ],
  bolt: [
    ".....aa.....",
    "...aawwaa...",
    "..awwwwwa...",
    ".awwccwwa.c.",
    ".awccccwa...",
    "aawccccwaa..",
    ".awccccwa...",
    ".awwccwwa.c.",
    "..awwwwwa...",
    "...aawwaa...",
    ".....aa.....",
    "............",
  ],
  arrow: [
    "..........ww",
    ".........www",
    "........aww.",
    ".......aw...",
    "..c...aw....",
    ".ccc.aw.....",
    "cccccaw.....",
    ".ccc.aw.....",
    "..c...aw....",
    ".......aw...",
    "........aw..",
    "............",
  ],
  stab: [
    "...........w",
    "..........ww",
    ".........ww.",
    "........ww..",
    "..c....ww...",
    ".ccc..ww....",
    "cccccww.....",
    ".ccc.kk.....",
    "..c..kk.....",
    ".....kk.....",
    "....kk......",
    "............",
  ],
  hammer: [
    "..aaaaaaaa..",
    ".awwwaaaaaa.",
    ".awwccaaaaa.",
    ".aaaaaaaaaa.",
    "..aaa..aaa..",
    ".....kk.....",
    ".....kk.....",
    ".....kk..c..",
    ".....kk.ccc.",
    ".....kk..c..",
    "....kkkk....",
    "............",
  ],
  shield: [
    ".aaaaaaaaaa.",
    ".awwccccwwa.",
    ".awccccccwa.",
    ".awccwwccwa.",
    ".awccwwccwa.",
    ".awccccccwa.",
    "..awccccwa..",
    "..awccccwa..",
    "...awccwa...",
    "....awwa....",
    ".....aa.....",
    "............",
  ],
  ring: [
    "....aaaa....",
    "..aa....aa..",
    ".a...cc...a.",
    ".a..cccc..a.",
    "a...cwwc...a",
    "a...cwwc...a",
    ".a..cccc..a.",
    ".a...cc...a.",
    "..aa....aa..",
    "....aaaa....",
    "............",
    "............",
  ],
  aura: [
    ".....cc.....",
    "..c..cc..c..",
    "....aaaa....",
    "...awwwa....",
    "..awcccwa.c.",
    "..awcccwa...",
    ".cawcccwac..",
    "..awcccwa...",
    "..aaaaaaa...",
    ".a.......a..",
    "aa.......aa.",
    "............",
  ],
  wall: [
    "a.a.a.a.a.a.",
    "aaaaaaaaaaaa",
    "awwaawwaawwa",
    "aaaaaaaaaaaa",
    "aaawwaaaawwa",
    "aaaaaaaaaaaa",
    "awwaawwaawwa",
    "aaaaaaaaaaaa",
    "aaawwaaaawwa",
    "aaaaaaaaaaaa",
    "cc.cc.cc.cc.",
    "............",
  ],
  volley: [
    ".w....w....w",
    ".ww...ww...w",
    "..aw...aw..a",
    "..aw...aw..a",
    "...a....a..a",
    "..c....c...c",
    ".ccc..ccc.cc",
    "..c....c...c",
    "............",
    "....c...c...",
    "...ccc.ccc..",
    "............",
  ],
  trap: [
    "............",
    ".k........k.",
    ".kk......kk.",
    "..kk....kk..",
    "...kk..kk...",
    "....kkkk....",
    "...kcccck...",
    "..kcwwwwck..",
    ".kccwwwwcck.",
    "kcccaaaaccck",
    "kkkkkkkkkkkk",
    "............",
  ],
  rain: [
    "w..w..w..w..",
    "ww.ww.ww.ww.",
    "aw.aw.aw.aw.",
    "a..a..a..a..",
    ".c..c..c..c.",
    "............",
    "..w..w..w...",
    "..ww.ww.ww..",
    "..aw.aw.aw..",
    "..a..a..a...",
    "...c..c..c..",
    "............",
  ],
  fireball: [
    ".....aa.....",
    "...aaaaaa...",
    "..aabbbbaa..",
    ".aabccccbaa.",
    ".abccwwccba.",
    "aabcwwwwcbaa",
    ".abccwwccba.",
    ".aabccccbaa.",
    "..aabbbbaa..",
    "...aaaaaa.c.",
    ".....aa..cc.",
    "............",
  ],
  ice: [
    ".....ww.....",
    "....awwa....",
    "....awwa....",
    "...awccwa...",
    "..awccccwa..",
    ".awccwwccwa.",
    "..awccccwa..",
    "...awccwa...",
    "....awwa....",
    "....awwa....",
    ".....ww.....",
    ".....cc.....",
  ],
  wave: [
    "............",
    "..aa....aa..",
    ".awwa..awwa.",
    "awccwaawccwa",
    "awcccccccccw",
    ".awccccccwa.",
    "..awccccwa..",
    "...awccwa...",
    "....awwa....",
    ".....aa.....",
    "..c......c..",
    "............",
  ],
  meteor: [
    ".........aa.",
    "........aaaa",
    "..c....aabba",
    ".cc...abccba",
    "......abcwba",
    ".c...abccwba",
    "....aabccba.",
    "...aaabbaa..",
    "..aaaaaa....",
    ".aaa........",
    "aa..........",
    "............",
  ],
  cross: [
    ".....aa.....",
    ".....aa.....",
    "....awwa....",
    "....awwa....",
    ".aaaawwaaaa.",
    ".awwwwwwwwa.",
    ".aaaawwaaaa.",
    "....awwa....",
    "....awwa....",
    "....awwa....",
    ".....cc.....",
    "............",
  ],
  bless: [
    ".....cc.....",
    "..c..cc..c..",
    ".....aa.....",
    ".c..awwa..c.",
    "....awwa....",
    "..aaawwaaa..",
    "..awwwwwa...",
    "..aaawwaaa..",
    "....awwa....",
    ".c..awwa..c.",
    ".....aa.....",
    "..c......c..",
  ],
  renewal: [
    "....aaaa....",
    "..aa....aa..",
    ".a...cc...a.",
    "a...cccc...a",
    "a..ccwwcc..a",
    "a..ccwwcc..a",
    ".a..cccc..a.",
    ".a...cc...a.",
    "..aa....aa..",
    "....aaaa....",
    "..c..cc..c..",
    ".....cc.....",
  ],
  rebirth: [
    ".....ww.....",
    "....wwww....",
    "..c.wwww.c..",
    "...awwwa....",
    ".cawcccwac..",
    "..awcccwa...",
    "...awwwa....",
    "..aaaaaaa...",
    ".a..ccc..a..",
    "a...ccc...a.",
    "....ccc.....",
    "..c.....c...",
  ],
  poison: [
    ".....aa.....",
    "....aaaa....",
    "....awwa....",
    "...aawwaa...",
    "...awccwa...",
    "..awccccwa..",
    "..awccccwa..",
    ".aawccccwaa.",
    ".awccccccwa.",
    "..awccccwa..",
    "...aaaaaa...",
    "..c......c..",
  ],
  shadow: [
    "....kkkk....",
    "..kkkkkkkk..",
    ".kkcckkcckk.",
    ".kkkkkkkkkk.",
    "kkkkkaakkkkk",
    "kkkkaaaakkkk",
    ".kkkaaaakkk.",
    ".kk.aaaa.kk.",
    "....aaaa....",
    "...a....a...",
    "..a......a..",
    "............",
  ],
  cuts: [
    "w..........w",
    ".ww......ww.",
    "..aw....wa..",
    "...aw..wa...",
    "....awwa....",
    "..c.awwa.c..",
    "....awwa....",
    "...aw..wa...",
    "..aw....wa..",
    ".ww......ww.",
    "w..........w",
    "............",
  ],
  rot: [
    "...aaaaaa...",
    ".aabbbbbbaa.",
    ".abccbbccba.",
    "aabccbbccbaa",
    "aabbbbbbbbaa",
    ".aabccccbaa.",
    "..abccccba..",
    "...abbbba...",
    "..a.a..a.a..",
    ".a...cc...a.",
    ".....cc.....",
    "............",
  ],
  drain: [
    ".....aa.....",
    "...aa..aa...",
    "..a..cc..a..",
    ".a..cccc..a.",
    "a..ccwwcc..a",
    "a..ccwwcc..a",
    ".a..cccc..a.",
    "..a..cc..a..",
    "...aa..aa...",
    ".....aa.....",
    "..c......c..",
    "............",
  ],
  bone: [
    "..........ww",
    ".........www",
    "........ww..",
    ".......ww...",
    "......kk....",
    ".....kk.....",
    "....kk......",
    "...kk.......",
    "..kk........",
    ".kk...c.....",
    "kk...ccc....",
    "............",
  ],
  ghost: [
    "....aaaa....",
    "..aawwwaa...",
    ".awwwwwwwa..",
    ".awkwwkwwa..",
    ".awwwwwwwa..",
    "aawwwccwwaa.",
    "awwwccccwwwa",
    "awwwwwwwwwa.",
    ".aww.aww.aw.",
    ".a...a...a..",
    "............",
    "............",
  ],
  judgement: [
    ".....ww.....",
    "....wwww....",
    "....awwa....",
    "....awwa....",
    "....awwa....",
    "...aawwaa...",
    "..aaawwaaa..",
    ".aaaawwaaaa.",
    "aaaaawwaaaaa",
    "cccccwwccccc",
    ".ccc.cc.ccc.",
    "............",
  ],
  dawn: [
    ".....cc.....",
    "..c..cc..c..",
    "...c.cc.c...",
    "....aaaa....",
    "..aawwwaa...",
    ".awcccccwa..",
    "aawccwwwccaa",
    ".awcccccwa..",
    "..aawwwaa...",
    ".c..aaaa..c.",
    "............",
    "............",
  ],
  hell: [
    ".....aa.....",
    "....aaaa....",
    "...aabbaa...",
    "..aabccbaa..",
    ".aabccccbaa.",
    "aabccwwccbaa",
    "abccwwwwccba",
    "aabccwwccbaa",
    ".aabccccbaa.",
    "..aabccbaa..",
    "...aabbaa...",
    ".....aa.....",
  ],
  sacrifice: [
    "....aaaa....",
    "..aabbbbaa..",
    ".abccwwccba.",
    ".abcwwwwcba.",
    "aabcwwwwcbaa",
    "aabccwwccbaa",
    ".aabccccbaa.",
    "..aabbbbaa..",
    "...aa..aa...",
    "..a..cc..a..",
    ".a...cc...a.",
    "............",
  ],
  chaos: [
    "a....cc....a",
    ".a..cccc..a.",
    "..acwwwwca..",
    "...cwwwwc...",
    ".ccwwkkwwcc.",
    "ccwwkkkkwwcc",
    ".ccwwkkwwcc.",
    "...cwwwwc...",
    "..acwwwwca..",
    ".a..cccc..a.",
    "a....cc....a",
    "............",
  ],
  world: [
    "....aaaa....",
    "..aabbbbaa..",
    ".abccccccba.",
    "aabccwwccbaa",
    "abccwwwwccba",
    "abccwwwwccba",
    "aabccwwccbaa",
    ".abccccccba.",
    "..aabbbbaa..",
    "...aa..aa...",
    "..c......c..",
    ".c........c.",
  ],
  note: [
    ".......aaaa.",
    ".......awwa.",
    ".......aw...",
    ".......aw...",
    ".......aw...",
    ".......aw...",
    "....aa.aw...",
    "...awwaaw...",
    "..awcccwa...",
    "..awcccwa...",
    "...aaaa.....",
    "............",
  ],
  courage: [
    "....aaaa....",
    "..aawwwaa...",
    ".awcccccwa..",
    ".awcwwwcwa..",
    "aawcwwwcwaa.",
    "awccwwwccwa.",
    ".awcccccwa..",
    "..aawwwaa...",
    "...aaaaa....",
    "..c..c..c...",
    ".ccc.cc.ccc.",
    "............",
  ],
  dissonance: [
    ".a........a.",
    "..a..cc..a..",
    "...acccca...",
    "....cccc....",
    ".aacwwwwcaa.",
    "aacwwkkwwcaa",
    ".aacwwwwcaa.",
    "....cccc....",
    "...acccca...",
    "..a..cc..a..",
    ".a........a.",
    "............",
  ],
  symphony: [
    "..aa....aa..",
    ".awwa..awwa.",
    ".aw....aw...",
    ".aw....aw...",
    ".aw.cc.aw...",
    ".awccccaw...",
    "aaawccwaaa..",
    "awcccccwa...",
    "awcccccwa...",
    ".aaaaaa.....",
    "..c....c....",
    "............",
  ],
  spit: [
    "............",
    "....aaaa....",
    "..aabbbbaa..",
    ".abccwwccba.",
    ".abccccccba.",
    "..aabbbbaa..",
    "...aaaaaa...",
    "..a..cc..a..",
    ".a...cc...a.",
    ".....cc.....",
    "............",
    "............",
  ],
  claw: [
    ".ww..ww..ww.",
    ".ww..ww..ww.",
    "..aw..aw..aw",
    "..aw..aw..aw",
    "...a...a...a",
    "...a...a...a",
    "....c...c...",
    "....cc..cc..",
    ".....c...c..",
    "............",
    "............",
    "............",
  ],
  rusty: [
    "..........aa",
    ".........abb",
    "........abb.",
    ".......abb..",
    "......abb...",
    ".....abb....",
    "....abb.....",
    "...abb......",
    "..abb...c...",
    ".abb...cc...",
    "kkk.....c...",
    "kk..........",
  ],
  impfire: [
    ".....aa.....",
    "....aaaa....",
    "...aabbaa...",
    "...abccba...",
    "..abccccba..",
    "..abccccba..",
    ".aabccccbaa.",
    ".abccwwccba.",
    "..abccccba..",
    "...abccba...",
    "....aaaa....",
    "..c......c..",
  ],
  rock: [
    "....aaaa....",
    "..aabbbbaa..",
    ".abccbbbba..",
    ".abcbbbbba..",
    "aabbbbbbbbaa",
    "abbbccbbbba.",
    "abbbbbbbbba.",
    ".abbbccbba..",
    "..aabbbbaa..",
    "...aaaaaa...",
    "..c......c..",
    ".ccc....ccc.",
  ],
  venom: [
    ".....aa.....",
    "....aaaa....",
    "....awwa....",
    "...aawwaa...",
    "..aawwwaa...",
    "..awcccwa...",
    ".awcccccwa..",
    ".awcccccwa..",
    "..awcccwa...",
    "...aaaaa....",
    "..c..c..c...",
    ".ccc.cc.ccc.",
  ],
  wail: [
    "....aaaa....",
    "..aa....aa..",
    ".a..cccc..a.",
    "a..ccwwcc..a",
    "a..cwwwwc..a",
    ".a.cwwwwc.a.",
    ".a..cccc..a.",
    "..aa....aa..",
    "....aaaa....",
    "..c......c..",
    ".ccc....ccc.",
    "............",
  ],
  spore: [
    "..c...c...c.",
    ".ccc.ccc.ccc",
    "..c...c...c.",
    "....aaaa....",
    "..aabbbbaa..",
    ".abccwwccba.",
    ".abccccccba.",
    "..aabbbbaa..",
    "...aaaaaa...",
    "..c...c...c.",
    ".ccc.ccc.ccc",
    "............",
  ],
  blast: [
    ".....aa.....",
    "..a..aa..a..",
    "...aabbaa...",
    ".aaabccbaaa.",
    "..abccccba..",
    "aabccwwccbaa",
    "..abccccba..",
    ".aaabccbaaa.",
    "...aabbaa...",
    "..a..aa..a..",
    ".....aa.....",
    "............",
  ],
  heal: [
    ".....aa.....",
    ".....aa.....",
    "....awwa....",
    "....awwa....",
    ".aaaawwaaaa.",
    ".awwwwwwwwa.",
    ".aaaawwaaaa.",
    "....awwa....",
    "....awwa....",
    "..c.awwa.c..",
    ".ccc....ccc.",
    "............",
  ],
  star: [
    ".....aa.....",
    ".....aa.....",
    "....awwa....",
    "c...awwa...c",
    ".ccawwwacc..",
    "..awwwwwa...",
    ".ccawwwacc..",
    "c...awwa...c",
    "....awwa....",
    ".....aa.....",
    ".....aa.....",
    "............",
  ],
  gem: [
    "....aaaa....",
    "..aawwwaa...",
    ".awcccccwa..",
    "awccwwwccwa.",
    "awcwwwwwcwa.",
    ".awcccccwa..",
    "..awcccwa...",
    "...awcwa....",
    "....awa.....",
    ".....a......",
    "..c......c..",
    "............",
  ],
  skull: [
    "...aaaaaa...",
    ".aawwwwwwaa.",
    ".awkwwwwkwa.",
    ".awkwwwwkwa.",
    "aawwwwwwwwaa",
    "aawwccccwwaa",
    ".awccccccwa.",
    "..awwwwwa...",
    "..a.a..a.a..",
    "...a....a...",
    "............",
    "............",
  ],
  tap: [
    "............",
    "....aaaa....",
    "..aa....aa..",
    ".a...cc...a.",
    ".a..cwwc..a.",
    "a...cwwc...a",
    "a...cwwc...a",
    ".a..cwwc..a.",
    ".a...cc...a.",
    "..aa....aa..",
    "....aaaa....",
    "............",
  ],
  crit: [
    "a....aa....a",
    ".a...aa...a.",
    "..a.awwa.a..",
    "...awccwa...",
    ".aaacwwcaaa.",
    "..acwwwwca..",
    ".aaacwwcaaa.",
    "...awccwa...",
    "..a.awwa.a..",
    ".a...aa...a.",
    "a....aa....a",
    "............",
  ],
  combo: [
    "....aaaa....",
    "..aa....aa..",
    ".a..cccc..a.",
    "a..cc..cc..a",
    "a.c..ww..c.a",
    "a.c..ww..c.a",
    "a..cc..cc..a",
    ".a..cccc..a.",
    "..aa....aa..",
    "....aaaa....",
    "............",
    "............",
  ],
  // Patterny mazlíčků (0.6.0): každý mazlíček má vlastní efekt.
  paw: [
    ".aa..aa..aa.",
    ".aw..aw..aw.",
    ".aa..aa..aa.",
    "............",
    "...aaaaaa...",
    "..aawwwaaa..",
    "..awccccwa..",
    "..awccccwa..",
    "...aaaaaa...",
    "....aaaa....",
    "............",
    "............",
  ],
  bubble: [
    "....aaaa....",
    "..aa....aa..",
    ".a..ww....a.",
    ".a.ww.....a.",
    "a..........a",
    "a....cc....a",
    "a...cccc...a",
    ".a...cc...a.",
    ".a........a.",
    "..aa....aa..",
    "....aaaa....",
    "............",
  ],
  feather: [
    "........aaa.",
    ".......awwa.",
    "......awcca.",
    ".....awcca..",
    "....awcca...",
    "...awcca....",
    "..awcca.....",
    "..acca......",
    ".kca........",
    ".kk.........",
    "kk..........",
    "............",
  ],
  leaf: [
    ".......aaaa.",
    ".....aawwaa.",
    "....awccaa..",
    "...awccca...",
    "..awccca....",
    "..accaa.....",
    ".acca.......",
    ".kca........",
    "kk..........",
    "............",
    "............",
    "............",
  ],
  snowflake: [
    "a....aa....a",
    ".a...aa...a.",
    "..a..aa..a..",
    "...a.aa.a...",
    ".aaaaaaaaaa.",
    "...awwwa....",
    ".aaaaaaaaaa.",
    "...a.aa.a...",
    "..a..aa..a..",
    ".a...aa...a.",
    "a....aa....a",
    "............",
  ],
  eggcrack: [
    "....aaaa....",
    "..aa....aa..",
    ".a........a.",
    ".a..c..c..a.",
    "a....cc....a",
    "a..c....c..a",
    ".a...cc...a.",
    ".a........a.",
    "..aa....aa..",
    "....aaaa....",
    "............",
    "............",
  ],
  // Patterny Rozbřesku (0.7.0)
  sunrise: [
    ".....cc.....",
    "..c..cc..c..",
    "...c.cc.c...",
    "....aaaa....",
    "..aawwwaaa..",
    ".aawccccwaa.",
    "aawccccccwaa",
    "aaaaaaaaaaaa",
    "kkkkkkkkkkkk",
    ".c..c..c..c.",
    "............",
    "............",
  ],
  prism: [
    ".....aa.....",
    "....awwa....",
    "....acca....",
    "...awccwa...",
    "...accaaa...",
    "..awccccwa..",
    "..acccccca..",
    ".awccccccwa.",
    ".aaaaaaaaaa.",
    "c..c....c..c",
    "............",
    "............",
  ],
  comet: [
    ".........aaa",
    "........awwa",
    ".......awcca",
    "......awcc..",
    ".c...awc....",
    "..cc.ac.....",
    "...ccc......",
    "..c..c......",
    ".c..........",
    "............",
    "............",
    "............",
  ],
};

export const FX_SHAPES = Object.keys(FX_PATTERNS);

const P = {
  steel: ["#c9d4e8", "#7d8aa8", "#F2B84B"] as [string, string, string],
  gold: ["#F2B84B", "#B07F24", "#F6D488"] as [string, string, string],
  green: ["#62D6A4", "#1f7a52", "#d8ffb0"] as [string, string, string],
  arcane: ["#9B79D8", "#6E56B8", "#75B9F2"] as [string, string, string],
  fire: ["#F08A45", "#c33d1e", "#F3CB68"] as [string, string, string],
  ice: ["#75B9F2", "#3d7ab8", "#ffffff"] as [string, string, string],
  holy: ["#F6D488", "#c9a227", "#ffffff"] as [string, string, string],
  shadow: ["#4a3a6e", "#131E2B", "#A98AF4"] as [string, string, string],
  poison: ["#8ACB69", "#4a7a2e", "#e8ffb0"] as [string, string, string],
  blood: ["#F06B78", "#8f2436", "#F2A7B5"] as [string, string, string],
  bone: ["#f0ead8", "#b8ab8a", "#8ACB69"] as [string, string, string],
  echo: ["#43DCC2", "#1F7A68", "#8FF0DC"] as [string, string, string],
  pink: ["#EF7B91", "#a83a74", "#ffc4e0"] as [string, string, string],
  blue: ["#63A8E8", "#2b5ea8", "#B9DEF8"] as [string, string, string],
  earth: ["#a8845c", "#6e5230", "#e8d3ae"] as [string, string, string],
  void: ["#5a6bff", "#26265c", "#EF7B91"] as [string, string, string],
};

function def(
  id: string, shape: string, palette: [string, string, string], motion: FxMotion,
  particles: number, duration: number, size: number,
  nameCs: string, nameEn: string, anchor: "target" | "caster" = "target", flip = false,
): FxDef {
  // Časová osa dopadu (1.0.2): poškození, číslo, hit-flash, částice
  // i impact zvuk patří do okamžiku windup + travel. Interval útoku
  // se nemění, takže DPS i hardcore tempo zůstávají stejné.
  const windup = motion === "beam" || motion === "rain" || motion === "smash" ? 0.22
    : motion === "projectile" || motion === "wave" ? 0.12
    : motion === "slash" ? 0.08 : 0.05;
  const travel = motion === "projectile" ? 0.34
    : motion === "wave" ? 0.42
    : motion === "beam" ? 0.16
    : motion === "rain" || motion === "smash" ? 0.30
    : motion === "slash" ? 0.10
    : motion === "ring" || motion === "rise" ? 0.12 : 0.04;
  const shake = motion === "smash" || motion === "beam"
    ? Math.min(0.85, 0.35 + size / 220)
    : motion === "burst" ? Math.min(0.5, size / 220) : Math.min(0.28, size / 360);
  const hitstop = size >= 96 ? 0.065 : size >= 76 ? 0.045 : size >= 62 ? 0.028 : 0;
  return {
    id, shape, palette, motion, particles, duration, size, anchor, flip,
    windup, travel, shake, hitstop,
    nameCs, nameEn,
    descCs: `Efekt: ${nameCs}. Hodnota = počet částic, hodnota 2 = doznění po dopadu; tvar, pohyb, paleta, nápřah, let, měřítko, otřes i hitstop jdou upravit v detailu editoru.`,
    descEn: `Effect: ${nameEn}. Value = particle count, value 2 = afterglow after impact; shape, motion, palette, windup, travel, scale, shake and hitstop are editable in the editor detail.`,
  };
}

// Základní útoky tříd (jména doplní data.ts z CLASS_DEFS, tady pracovní).
const CLASS_FX: [string, string, [string, string, string], FxMotion][] = [
  ["knight", "slash", P.steel, "slash"],
  ["hunter", "arrow", P.green, "projectile"],
  ["mage", "bolt", P.arcane, "projectile"],
  ["cleric", "cross", P.holy, "projectile"],
  ["rogue", "stab", P.shadow, "slash"],
  ["necromancer", "skull", P.poison, "projectile"],
  ["paladin", "hammer", P.holy, "smash"],
  ["warlock", "hell", P.fire, "projectile"],
  ["bard", "note", P.pink, "wave"],
  ["dawnwarden", "sunrise", P.gold, "smash"],
  ["sunseer", "prism", P.holy, "projectile"],
];

// Základní útoky zbraní (podle baseIdx předmětu: meč, sekera, hůl, luk, dýka, kladivo).
const WEAPON_FX: [string, string, string, [string, string, string], FxMotion][] = [
  ["sword", "Meč – seknutí", "Sword slash", P.steel, "slash"],
  ["axe", "Sekera – sek", "Axe chop", P.earth, "slash"],
  ["staff", "Hůl – střela", "Staff bolt", P.arcane, "projectile"],
  ["bow", "Luk – šíp", "Bow arrow", P.green, "projectile"],
  ["dagger", "Dýka – bodnutí", "Dagger stab", P.shadow, "slash"],
  ["hammer", "Kladivo – úder", "Hammer smash", P.gold, "smash"],
];
export const WEAPON_FX_IDS = WEAPON_FX.map(([id]) => "fx-weapon-" + id);
export const WEAPON_CRIT_FX_IDS = WEAPON_FX.map(([id]) => "fx-weapon-" + id + "-crit");

// Schopnosti: [tvar, paleta, pohyb] pro každou ze 4 schopností třídy.
// Jména doplní data.ts z ABILITY_NAMES.
const ABILITY_FX: Record<string, [string, [string, string, string], FxMotion][]> = {
  knight: [
    ["shield", P.steel, "smash"], ["ring", P.gold, "ring"],
    ["aura", P.holy, "rise"], ["wall", P.steel, "ring"],
  ],
  hunter: [
    ["arrow", P.blue, "projectile"], ["volley", P.green, "rain"],
    ["trap", P.earth, "burst"], ["rain", P.green, "rain"],
  ],
  mage: [
    ["fireball", P.fire, "projectile"], ["ice", P.ice, "projectile"],
    ["wave", P.arcane, "wave"], ["meteor", P.fire, "rain"],
  ],
  cleric: [
    ["cross", P.gold, "smash"], ["bless", P.holy, "rise"],
    ["renewal", P.green, "rise"], ["rebirth", P.holy, "burst"],
  ],
  rogue: [
    ["stab", P.blood, "slash"], ["poison", P.poison, "burst"],
    ["shadow", P.shadow, "burst"], ["cuts", P.shadow, "slash"],
  ],
  necromancer: [
    ["rot", P.poison, "burst"], ["drain", P.blood, "wave"],
    ["bone", P.bone, "projectile"], ["ghost", P.echo, "rise"],
  ],
  paladin: [
    ["judgement", P.holy, "beam"], ["aura", P.gold, "ring"],
    ["hammer", P.holy, "smash"], ["dawn", P.gold, "burst"],
  ],
  warlock: [
    ["hell", P.fire, "projectile"], ["sacrifice", P.blood, "burst"],
    ["chaos", P.void, "burst"], ["world", P.void, "smash"],
  ],
  bard: [
    ["note", P.pink, "wave"], ["courage", P.gold, "rise"],
    ["dissonance", P.void, "wave"], ["symphony", P.pink, "ring"],
  ],
  dawnwarden: [
    ["shield", P.gold, "smash"], ["aura", P.holy, "ring"],
    ["heal", P.gold, "rise"], ["sunrise", P.gold, "burst"],
  ],
  sunseer: [
    ["star", P.holy, "projectile"], ["prism", P.arcane, "beam"],
    ["comet", P.gold, "rain"], ["dawn", P.holy, "burst"],
  ],
};

// Ultimátky podle třídy (vlastní cooldown, 1.1.0).
const ULT_FX: Record<string, [string, [string, string, string], FxMotion]> = {
  knight: ["wall", P.gold, "smash"],
  hunter: ["rain", P.gold, "rain"],
  mage: ["meteor", P.arcane, "rain"],
  cleric: ["rebirth", P.holy, "beam"],
  rogue: ["cuts", P.blood, "slash"],
  necromancer: ["ghost", P.poison, "burst"],
  paladin: ["dawn", P.holy, "beam"],
  warlock: ["world", P.fire, "smash"],
  bard: ["symphony", P.echo, "ring"],
  dawnwarden: ["sunrise", P.gold, "beam"],
  sunseer: ["prism", P.holy, "burst"],
};

// Útoky nepřátel podle archetypu.
const ENEMY_FX: [string, string, string, string, [string, string, string], FxMotion][] = [
  ["slime", "Slizoun – plivanec", "Slime spit", "spit", P.green, "projectile"],
  ["beast", "Šelma – drápy", "Beast claws", "claw", P.earth, "slash"],
  ["skeleton", "Kostlivec – rezavý meč", "Skeleton rusty sword", "rusty", P.bone, "slash"],
  ["imp", "Skřet – oheň", "Imp fire", "impfire", P.fire, "projectile"],
  ["golem", "Golem – kámen", "Golem rock", "rock", P.earth, "smash"],
  ["spider", "Pavouk – jed", "Spider venom", "venom", P.poison, "projectile"],
  ["ghost", "Duch – kvílení", "Ghost wail", "wail", P.ice, "wave"],
  ["mushroom", "Houbák – spory", "Shroom spores", "spore", P.pink, "burst"],
];

// Bossové zón a věže: tvar + paleta se střídají, každý má vlastní kombinaci.
const BOSS_SHAPES: [string, FxMotion][] = [
  ["blast", "smash"], ["meteor", "rain"], ["chaos", "burst"], ["judgement", "beam"],
  ["hell", "projectile"], ["shadow", "wave"], ["dawn", "burst"], ["ice", "rain"],
  ["skull", "projectile"], ["fireball", "smash"], ["void" as string, "burst"], ["combo", "ring"],
];
const BOSS_PALETTES = [P.green, P.pink, P.gold, P.ice, P.fire, P.shadow, P.blue, P.arcane, P.bone, P.blood, P.void, P.echo];

export const FX_DEFS: FxDef[] = [
  ...CLASS_FX.map(([cls, shape, pal, motion]) =>
    def(`fx-attack-${cls}`, shape, pal, motion, 10, 0.45, 58, `Útok: ${cls}`, `Attack: ${cls}`)),
  ...WEAPON_FX.map(([id, cs, en, pal, motion]) =>
    def(`fx-weapon-${id}`, id === "sword" ? "slash" : id === "axe" ? "chop" : id === "staff" ? "bolt"
      : id === "bow" ? "arrow" : id === "dagger" ? "stab" : "hammer",
      pal, motion, 10, 0.45, 58, cs, en)),
  ...Object.entries(ABILITY_FX).flatMap(([cls, list]) =>
    list.map(([shape, pal, motion], i) =>
      def(`fx-${cls}-ab${i}`, shape, pal, motion,
        i === 3 ? 30 : 16, i === 3 ? 0.9 : 0.6, i === 3 ? 84 : 64,
        `${cls} schopnost ${i + 1}`, `${cls} ability ${i + 1}`,
        motion === "rise" || motion === "ring" ? "caster" : "target"))),
  ...Object.entries(ULT_FX).map(([cls, [shape, pal, motion]]) =>
    def(`fx-ult-${cls}`, shape, pal, motion, 42, 1.1, 110,
      `Ultimátka: ${cls}`, `Ultimate: ${cls}`)),
  ...ENEMY_FX.map(([arch, cs, en, shape, pal, motion]) =>
    def(`fx-enemy-${arch}`, shape, pal, motion, 9, 0.45, 54, cs, en)),
  ...BOSS_SHAPES.map(([shape, motion], i) =>
    def(`fx-boss-z${i + 1}`, shape === "void" ? "chaos" : shape,
      BOSS_PALETTES[i] ?? P.echo, motion, 26, 0.8, 92,
      `Boss zóny ${i + 1}`, `Zone ${i + 1} boss`)),
  ...Array.from({ length: 8 }, (_, i) => {
    const [shape, motion] = BOSS_SHAPES[(i * 3 + 1) % BOSS_SHAPES.length]!;
    return def(`fx-tower-boss-${i}`, shape === "void" ? "chaos" : shape,
      BOSS_PALETTES[(i * 5 + 2) % BOSS_PALETTES.length] ?? P.echo, motion, 28, 0.85, 96,
      `Boss věže ${i + 1}`, `Tower boss ${i + 1}`);
  }),
  // Mazlíčci (0.6.0): vlastní efekt útoku každého mazlíčka;
  // jména doplní data.ts z PET_DEFS.
  ...([
    ["pet-z1", "paw", P.gold, "burst"], ["pet-z2", "spore", P.pink, "burst"],
    ["pet-z3", "claw", P.earth, "slash"], ["pet-z4", "snowflake", P.ice, "projectile"],
    ["pet-z5", "fireball", P.fire, "projectile"], ["pet-z6", "bubble", P.green, "wave"],
    ["pet-z7", "feather", P.blue, "rain"], ["pet-z8", "gem", P.arcane, "projectile"],
    ["pet-z9", "bone", P.bone, "slash"], ["pet-z10", "hell", P.fire, "wave"],
    ["pet-z11", "star", P.void, "rain"], ["pet-z12", "combo", P.echo, "ring"],
  ] as [string, string, [string, string, string], FxMotion][]).map(([id, shape, pal, motion]) =>
    def(`fx-${id}`, shape, pal, motion, 12, 0.55, 56, `Mazlíček: ${id}`, `Pet: ${id}`)),
  def("fx-egg-hatch", "eggcrack", P.gold, "burst", 22, 0.9, 72, "Vylíhnutí vejce", "Egg hatching", "caster"),
  def("fx-faction", "leaf", P.green, "rise", 16, 0.9, 64, "Reputace frakce", "Faction reputation", "caster"),
  def("fx-event", "star", P.echo, "ring", 24, 1.0, 84, "Událost kalendáře", "Calendar event", "caster"),
  def("fx-challenge", "ghost", P.echo, "wave", 24, 0.8, 88, "Strážce výzvy ozvěn", "Echo challenge warden"),
  def("fx-daily", "blast", P.gold, "smash", 24, 0.8, 88, "Strážce dne", "Guardian of the day"),
  def("fx-hit", "tap", P.steel, "burst", 8, 0.35, 44, "Zásah", "Hit spark"),
  def("fx-crit", "crit", P.gold, "burst", 20, 0.55, 66, "Kritický zásah", "Critical burst"),
  def("fx-combo", "combo", P.echo, "ring", 16, 0.7, 72, "Povýšení comba", "Combo level up"),
  def("fx-tap", "tap", P.echo, "burst", 7, 0.35, 42, "Klepnutí", "Tap spark"),
  def("fx-loot", "gem", P.gold, "rise", 14, 0.9, 54, "Loot", "Loot glow"),
  def("fx-level", "star", P.gold, "rise", 26, 1.1, 72, "Nová úroveň", "Level up", "caster"),
  def("fx-death", "skull", P.shadow, "burst", 22, 0.7, 76, "Smrt nepřítele", "Enemy death"),
  def("fx-heal", "heal", P.green, "rise", 14, 0.8, 56, "Léčení", "Healing", "caster"),
  // Legendární zbraně (0.7.0): vlastní efekt každé zbraně;
  // jména doplní data.ts z LEGENDARY_WEAPONS.
  ...([
    ["leg-dawnblade", "sunrise", P.gold, "slash"], ["leg-echobow", "arrow", P.echo, "projectile"],
    ["leg-stormhammer", "hammer", P.blue, "smash"], ["leg-factionblade", "slash", P.green, "slash"],
    ["leg-voyagestaff", "comet", P.arcane, "projectile"], ["leg-eclipsedagger", "stab", P.void, "slash"],
  ] as [string, string, [string, string, string], FxMotion][]).map(([id, shape, pal, motion]) =>
    def(`fx-${id}`, shape, pal, motion, 18, 0.6, 68, `Legendární zbraň: ${id}`, `Legendary weapon: ${id}`)),
  // Kritické varianty útoků zbraní (0.8.0): každý druh zbraně má
  // vlastní kritický tvar, pohyb i paletu.
  ...([
    ["sword", "crit", P.steel, "slash"], ["axe", "blast", P.earth, "smash"],
    ["staff", "chaos", P.arcane, "burst"], ["bow", "comet", P.green, "projectile"],
    ["dagger", "shadow", P.shadow, "slash"], ["hammer", "blast", P.gold, "smash"],
  ] as [string, string, [string, string, string], FxMotion][]).map(([id, shape, pal, motion]) =>
    def(`fx-weapon-${id}-crit`, shape, pal, motion, 24, 0.65, 80,
      `Kritický zásah zbraně: ${id}`, `Weapon crit: ${id}`)),
  def("fx-gem-socket", "gem", P.echo, "ring", 20, 0.8, 68, "Zasazení gemu", "Gem socketing", "caster"),
  def("fx-weapon-evolve", "prism", P.gold, "burst", 30, 1.0, 88, "Evoluce zbraně", "Weapon evolution", "caster"),
  def("fx-daybreak", "sunrise", P.gold, "burst", 40, 1.2, 104, "Rozbřesk", "Daybreak", "caster"),
  def("fx-expedition", "comet", P.echo, "wave", 24, 0.9, 80, "Návrat expedice", "Expedition return", "caster"),
  def("fx-set", "prism", P.arcane, "ring", 22, 0.9, 76, "Bonus setu", "Set bonus", "caster"),
  // Dopad a ozvěna (1.0.2): telegrafy, nástup, smrt a čitelnost arény.
  def("fx-telegraph", "trap", P.blood, "ring", 18, 0.65, 92, "Telegraf těžkého útoku", "Heavy attack telegraph"),
  def("fx-spawn", "ring", P.echo, "ring", 18, 0.7, 78, "Nástup nepřítele", "Enemy spawn"),
  def("fx-boss-intro", "combo", P.gold, "ring", 38, 1.25, 118, "Představení bosse", "Boss intro"),
  def("fx-low-hp", "heal", P.blood, "rise", 12, 0.8, 62, "Nízké životy hrdiny", "Hero low health", "caster"),
  def("fx-loot-beam", "gem", P.gold, "beam", 20, 1.1, 76, "Paprsek lootu", "Loot beam"),
  def("fx-cast", "aura", P.echo, "rise", 12, 0.55, 58, "Seslání / nápřah", "Cast / windup", "caster"),
  // Dílna schopností (1.6.0): každý z 25 základních typů má vlastní
  // tvar, pohyb a paletu; element vlastní schopnosti paletu přebarví
  // (tint), takže každá kombinace má unikátní vizuální efekt.
  ...ABILITY_CORES.map((core) =>
    def("fx-core-" + core.id, core.fxShape, core.palette, core.fxMotion,
      core.family === "support" ? 16 : 20, 0.7, 68,
      `Jádro schopnosti: ${core.nameCs}`, `Ability core: ${core.nameEn}`,
      core.anchor)),
];

export const FX_BY_ID = new Map(FX_DEFS.map((d) => [d.id, d]));

/** Vykreslí pixel pattern efektu do canvasu (editor náhled i hra).
 * seed mění variantu assetu (prohození vedlejší a akcentní barvy). */
export function drawFxPattern(
  ctx: CanvasRenderingContext2D, fxDef: FxDef, seed: number, size: number,
  paletteOverride?: [string, string, string],
) {
  const pattern = FX_PATTERNS[fxDef.shape] ?? FX_PATTERNS.bolt!;
  const pal = paletteOverride ?? fxDef.palette;
  const variant = Math.abs(seed) % 3;
  const colors: Record<string, string> = {
    a: pal[0],
    b: variant === 1 ? pal[2] : pal[1],
    c: variant === 1 ? pal[1] : pal[2],
    w: "#ffffff",
    k: "#080D14",
  };
  const cell = size / 12;
  for (let y = 0; y < pattern.length; y++) {
    const row = pattern[y] ?? "";
    for (let x = 0; x < row.length; x++) {
      const ch = row[x] ?? ".";
      if (ch === ".") continue;
      ctx.fillStyle = colors[ch] ?? pal[0];
      const px = fxDef.flip ? 11 - x : x;
      ctx.fillRect(px * cell, y * cell, cell + 0.5, cell + 0.5);
    }
  }
}
