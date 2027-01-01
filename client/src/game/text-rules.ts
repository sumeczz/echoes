// Pravidla formátování textu a layoutu (2.2.0 „Krátce a jasně“).
// Závazný dokument: release/pravidla/PRAVIDLA-TEXTU-A-LAYOUTU.md
//
// Vzor (ověřené herní layouty, ne vlastní vynález):
// - WoW / Diablo: action bar dole, inventář = postava + sloty + mřížka,
//   tooltip = název + krátké řádky (label vlevo, hodnota vpravo),
//   žádný vysvětlující odstavec.
// - Melvor Idle / Idle Heroes / AFK Arena: idle panely = ikona +
//   úroveň + stav; cena a požadavky až v detailu nákupu.
// - Hades / Genshin (landscape): v boji minimum textu, jen čísla a ikony.
//
// Pravidla:
// 1. Žádné dlouhé odstavce v panelech, tooltipech ani detailech.
//    Popis = max 1 krátká věta (cca 60–72 znaků) nebo strukturované
//    řádky ikona + název + hodnota. Plné vysvětlení patří do wiki /
//    Jak hrát, kam se dostaneš rozkliknutím.
// 2. Statistika = název + hodnota + účel o 3–5 slovech
//    („Poškození 87 · základní zásah“). Vzorec jen ve wiki.
// 3. Schopnost = název, ×násobek, CD, efekt jedním krátkým řádkem.
//    Žádné návodné věty typu „dlouhý stisk ukáže…“ v UI.
// 4. Zarovnání: labely vlevo, hodnoty vpravo, tabulární čísla,
//    jednotná mřížka, žádné lámání slov, text vždy celý vidět.
// 5. Ceny a množství NEjsou na dlaždicích ani kartách – jen ikona,
//    úroveň a stav (dostupné = jemná tečka, nedostupné = !,
//    zamčeno = zámek, max = MAX). Cena, požadavky a chybějící
//    množství jsou v hover tooltipu (PC), po dlouhém stisku nebo
//    v detailu po rozkliknutí, kde je i potvrzovací tlačítko s cenou.
//    Výjimky: hlavní CTA v detailu, měny v horním HUD (a jeden
//    řádek zdrojů v hlavičce panelu), počet kusů v batohu.

/** Maximální délka popisu v tooltipu/detailu (znaky). */
export const SHORT_TEXT_MAX = 72;

/** Věty, které do UI nepatří (návody na ovládání patří do Jak hrát). */
const UI_NOISE = [
  /\s*Dlouhý stisk ukáže[^.]*\./g,
  /\s*Long-press shows[^.]*\./g,
  /\s*Klepnutí: statistiky a vylepšení\./g,
  /\s*Tap: statistics and upgrade\./g,
  /\s*Klepnutí otevře detail[^.]*\./g,
  /\s*Tap opens the detail[^.]*\./g,
  /\s*Vlastní grafický efekt najdeš[^.]*\./g,
  /\s*Its own graphic effect lives[^.]*\./g,
];

/**
 * Zkrátí popis na jednu krátkou větu pro UI (tooltip/detail).
 * Plný text zůstává ve wiki a editoru – tady se jen zobrazuje krátce.
 * Nikdy neláme slova; když se věta nevejde, řeže na hranici slova + „…“.
 */
export function shortLine(
  text: string | undefined | null,
  max: number = SHORT_TEXT_MAX,
): string {
  if (!text) return "";
  let s = text.replace(/\s+/g, " ").trim();
  for (const re of UI_NOISE) s = s.replace(re, "");
  s = s.trim();
  if (s.length <= max) return s;
  // První věta, pokud je rozumně krátká.
  const firstEnd = s.search(/[.!?](\s|$)/);
  if (firstEnd > 0 && firstEnd + 1 <= max) return s.slice(0, firstEnd + 1);
  // Jinak řez na hranici slova (nebo oddělovače řádků „·“).
  const cut = s.slice(0, max);
  const boundary = Math.max(
    cut.lastIndexOf(" "), cut.lastIndexOf("·"), cut.lastIndexOf(","),
  );
  const head = (boundary > max * 0.5 ? cut.slice(0, boundary) : cut)
    .replace(/[\s·,;:–-]+$/, "");
  return head + "…";
}
