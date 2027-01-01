// Jednotný formát popisu schopnosti i předmětu (2.3.0
// „Malé panely, velký přehled“). Závazné pořadí všude – hover
// tooltip, detail, dílna, wiki náhled:
//   1. nahoře ikona + název + úroveň/vzácnost, vedle min–max dmg
//   2. pod tím cooldown (schopnost) / slot a síla (předmět)
//   3. základní popis max 1 krátká věta (pravidla 2.2.0)
//   4. seznam vylepšení/affixů/efektů: ikona + název + hodnota
//   5. grafické štítky „proti komu vhodné“ (versus.ts)
// Podrobnosti (plný text, vzorec) jen přes ikonku (i) v malém
// panelu. Velikosti: tooltip malý (≤300 px), detail malý
// (≤380 px), plné panely jen pro velké systémy.
import { useEffect, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { hashSeed, type Lang } from "./data";
import { PixelSprite } from "./sprites";
import { shortLine } from "./text-rules";
import { VERSUS_DEFS, versusLabel, type VersusChip } from "./versus";

/** Štítky „proti komu vhodné“: ikona + název + síla (tečky). */
export function VersusChips({ chips, lang, compact = false }: {
  chips: VersusChip[];
  lang: Lang;
  compact?: boolean;
}) {
  if (chips.length === 0) return null;
  return (
    <div className="flex flex-wrap items-center gap-1 pt-1.5"
      aria-label={(lang === "cs" ? "Vhodné proti: " : "Good against: ")
        + chips.map((c) => versusLabel(c.id, lang)).join(", ")}>
      <span className="text-[10px] font-black uppercase tracking-wide text-[#8496A8]">
        {lang === "cs" ? "Proti" : "Vs"}
      </span>
      {chips.map((chip) => {
        const def = VERSUS_DEFS[chip.id];
        const label = versusLabel(chip.id, lang);
        const why = lang === "cs" ? def.whyCs : def.whyEn;
        return (
          <span key={chip.id} title={`${label} – ${why}`}
            className="inline-flex items-center gap-1 rounded-full border px-1.5 py-0.5"
            style={{ borderColor: def.color, background: "rgba(13,20,32,0.85)" }}>
            <PixelSprite kind={def.icon} seed={hashSeed("versus-" + chip.id)}
              size={compact ? 15 : 18} alt="" />
            <span className="text-[10.5px] font-black leading-none"
              style={{ color: def.color }}>{label}</span>
            <span aria-hidden="true" className="text-[8px] leading-none tracking-[1px]"
              style={{ color: def.color }}>
              {"●".repeat(chip.strength)}{"○".repeat(3 - chip.strength)}
            </span>
          </span>
        );
      })}
    </div>
  );
}

/** Ikonka (i): podrobný popis v malém panelu. Základní UI zůstává
 * krátké; plný text a vzorce jsou až tady. */
export function InfoButton({ lang, title, body, extra, kind, seed, label }: {
  lang: Lang;
  title: string;
  /** plný text (odstavce oddělené prázdným řádkem) */
  body?: string;
  extra?: ReactNode;
  kind?: string;
  seed?: number;
  label?: string;
}) {
  const [open, setOpen] = useState(false);
  const aria = label
    ?? (lang === "cs" ? `Podrobnosti: ${title}` : `Details: ${title}`);
  return (
    <>
      <button type="button" aria-label={aria} title={aria}
        className="ui-btn inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#3B536A] bg-[#131E2B] text-[15px] font-black italic leading-none text-[#75B9F2]"
        onPointerDown={(e) => e.stopPropagation()}
        onClick={(e) => { e.stopPropagation(); setOpen(true); }}>
        i
      </button>
      {open && createPortal(
        <div className="fixed inset-0 z-[95] flex items-end justify-center bg-black/60 p-2 pb-safe sm:items-center"
          role="dialog" aria-label={title}
          onClick={() => setOpen(false)}>
          <div className="detail-in panel-scroll max-h-[86dvh] w-full max-w-[360px] rounded-2xl border-2 border-[#3B536A] bg-[#131E2B] p-3 text-left shadow-2xl"
            onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center gap-2.5">
              {kind && (
                <PixelSprite kind={kind} seed={seed ?? hashSeed(title)}
                  size={44} alt="" />
              )}
              <h3 className="min-w-0 flex-1 text-[14px] font-black leading-tight text-[#F3F6F8]">
                {title}
              </h3>
              <button type="button"
                aria-label={lang === "cs" ? "Zavřít" : "Close"}
                className="ui-btn inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#3B536A] bg-[#0D1420] text-[15px] font-black text-[#B8C5D1]"
                onClick={() => setOpen(false)}>✕</button>
            </div>
            {body && (
              <div className="whitespace-pre-line pt-2 text-[12.5px] leading-snug text-[#B8C5D1]">
                {body}
              </div>
            )}
            {extra}
          </div>
        </div>,
        document.body,
      )}
    </>
  );
}

/** Hlavička detailu podle jednotného formátu: ikona + název +
 * úroveň/vzácnost a vpravo min–max poškození (nebo síla). */
export function DetailHeader({ kind, seed, title, titleColor, sub, dmgLabel, dmgValue, info, ring }: {
  kind: string;
  seed: number;
  title: string;
  titleColor?: string;
  /** řádek pod názvem: cooldown / slot a síla */
  sub: ReactNode;
  dmgLabel?: string;
  dmgValue?: string;
  info?: ReactNode;
  /** schopnost: ikona v kruhu s dvojitým prstencem (2.4.0) */
  ring?: boolean;
}) {
  return (
    <div className="flex items-start gap-2.5">
      {ring
        ? <RingIcon kind={kind} seed={seed} size={52} alt={title} />
        : (
          <span className="shrink-0 rounded-xl border border-[#26384A] bg-[#0D1420] p-1">
            <PixelSprite kind={kind} seed={seed} size={52} alt={title} />
          </span>
        )}
      <div className="min-w-0 flex-1">
        <div className="text-[15px] font-black leading-tight"
          style={{ color: titleColor ?? "#F3F6F8" }}>{title}</div>
        <div className="pt-0.5 text-[11.5px] font-bold leading-snug text-[#93A7BA]">
          {sub}
        </div>
      </div>
      {dmgValue && (
        <div className="shrink-0 text-right">
          <div className="text-[9.5px] font-black uppercase tracking-wide text-[#8496A8]">
            {dmgLabel}
          </div>
          <div className="whitespace-nowrap text-[14px] font-black tabular-nums text-[#F2B84B]">
            {dmgValue}
          </div>
        </div>
      )}
      {info}
    </div>
  );
}

/** Základní popis: max 1 krátká věta (2.2.0). */
export function ShortDesc({ text }: { text: string }) {
  const line = shortLine(text);
  if (!line) return null;
  return (
    <p className="pt-1.5 text-[12px] leading-snug text-[#B8C5D1]">{line}</p>
  );
}

export interface DetailRow {
  icon?: string;
  iconSeed?: number;
  label: string;
  value: string;
  valueColor?: string;
  title?: string;
}

/** Seznam vylepšení/efektů: ikona + název vlevo, hodnota vpravo. */
export function DetailRows({ rows, heading }: {
  rows: DetailRow[];
  heading?: string;
}) {
  if (rows.length === 0) return null;
  return (
    <div className="pt-2">
      {heading && (
        <div className="px-0.5 pb-1 text-[10px] font-black uppercase tracking-wide text-[#8496A8]">
          {heading}
        </div>
      )}
      <div className="grid gap-1">
        {rows.map((row, i) => (
          <div key={row.label + i} title={row.title}
            className="flex min-h-[32px] items-center gap-2 rounded-lg bg-[#0D1420] px-2 py-1">
            {row.icon && (
              <PixelSprite kind={row.icon}
                seed={row.iconSeed ?? hashSeed(row.label)} size={20} alt="" />
            )}
            <span className="min-w-0 flex-1 truncate text-[11.5px] font-bold text-[#B8C5D1]">
              {row.label}
            </span>
            <b className="whitespace-nowrap text-right text-[12px] font-black tabular-nums"
              style={{ color: row.valueColor ?? "#F3F6F8" }}>{row.value}</b>
          </div>
        ))}
      </div>
    </div>
  );
}


/** Ikona schopnosti v kruhu s dvojitým prstencem (2.4.0 vzor
 * z Dílny): hráč na první pohled pozná, že jde o schopnost. */
export function RingIcon({ kind, seed, size = 48, alt = "", color = "#43DCC2" }: {
  kind: string; seed: number; size?: number; alt?: string; color?: string;
}) {
  return (
    <span className="relative inline-flex shrink-0 items-center justify-center rounded-full bg-[#0D1420]"
      style={{
        width: size + 8, height: size + 8,
        border: `2px solid ${color}`,
        boxShadow: `inset 0 0 0 2px #0D1420, inset 0 0 0 3.5px ${color}66`,
      }}>
      <PixelSprite kind={kind} seed={seed} size={size - 6} alt={alt} />
    </span>
  );
}

/** Meta řádek pod názvem: ×násobek · CD · DPS (2.4.0). */
export function CardMeta({ text }: { text: string }) {
  return (
    <div className="pt-0.5 text-[11.5px] font-black tabular-nums leading-snug text-[#93A7BA]">
      {text}
    </div>
  );
}

/** Barevný čip efektu: ikona + krátký text (např. „Léčení 16 % HP“). */
export function EffectChip({ icon, seed, text, color = "#62D6A4" }: {
  icon?: string; seed?: number; text: string; color?: string;
}) {
  if (!text) return null;
  return (
    <span title={text}
      className="mt-1.5 inline-flex items-center gap-1.5 rounded-full border px-2 py-1"
      style={{ borderColor: color, background: "rgba(13,20,32,0.9)" }}>
      {icon && <PixelSprite kind={icon} seed={seed ?? hashSeed(text)} size={18} alt="" />}
      <span className="text-[11.5px] font-black leading-none" style={{ color }}>
        {text}
      </span>
    </span>
  );
}

/** Mřížka dlaždic statistik (2.4.0 vzor z Dílny): každá dlaždice
 * ikona funkce + label + hodnota. V malém panelu 2 sloupce,
 * v širokém náhledu víc. Hover/dlouhý stisk = title vysvětlení. */
export function StatTiles({ tiles, heading, minTile = 148 }: {
  tiles: DetailRow[];
  heading?: string;
  /** min. šířka dlaždice; tooltip 122 = 2 sloupce i v 280 px */
  minTile?: number;
}) {
  if (tiles.length === 0) return null;
  return (
    <div className="pt-2">
      {heading && (
        <div className="px-0.5 pb-1 text-[10px] font-black uppercase tracking-wide text-[#8496A8]">
          {heading}
        </div>
      )}
      <div className="grid gap-1"
        style={{ gridTemplateColumns: `repeat(auto-fit, minmax(${minTile}px, 1fr))` }}>
        {tiles.map((tile, i) => (
          <div key={tile.label + i} title={tile.title ?? tile.label}
            className="flex min-h-[40px] items-center gap-2 rounded-lg border border-[#1E2F42] bg-[#0D1420] px-2 py-1">
            {tile.icon && (
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-[#131E2B]">
                <PixelSprite kind={tile.icon}
                  seed={tile.iconSeed ?? hashSeed(tile.label)} size={22} alt="" />
              </span>
            )}
            <span className="min-w-0 flex-1">
              <span className="block break-words text-[9.5px] font-black uppercase leading-tight tracking-wide text-[#8496A8]">
                {tile.label}
              </span>
              <b className="block break-words text-[12px] font-black leading-tight tabular-nums"
                style={{ color: tile.valueColor ?? "#F3F6F8" }}>{tile.value}</b>
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

/** Jednoduchá drop plocha v inventáři/panelu (2.3.0): přetáhni sem
 * předmět místo hledání tlačítka. Zvýrazní se při tažení platného
 * předmětu; klepnutí na plochu nic nedělá (tap alternativa je
 * detail předmětu). */
export function DropZone({ dropKey, icon, seed, label, hint, active, valid, danger }: {
  dropKey: string;
  icon: string;
  seed: number;
  label: string;
  hint: string;
  /** právě se táhne předmět */
  active: boolean;
  /** tažený předmět sem patří a kurzor je nad plochou */
  valid: boolean;
  danger?: boolean;
}) {
  const border = valid
    ? (danger ? "#F06B78" : "#43DCC2")
    : active ? "#3B536A" : "#26384A";
  return (
    <div data-drop={dropKey} role="note" aria-label={`${label} – ${hint}`}
      title={`${label} – ${hint}`}
      className="flex min-h-[56px] flex-1 flex-col items-center justify-center gap-0.5 rounded-xl border-2 border-dashed px-1 py-1 text-center transition-colors"
      style={{
        borderColor: border,
        background: valid
          ? (danger ? "rgba(240,107,120,0.14)" : "rgba(67,220,194,0.14)")
          : "rgba(13,20,32,0.7)",
        opacity: active || valid ? 1 : 0.75,
      }}>
      <PixelSprite kind={icon} seed={seed} size={26} alt="" />
      <span className="text-[10.5px] font-black leading-tight text-[#F3F6F8]">
        {label}
      </span>
      <span className="text-[9px] font-bold leading-tight text-[#8496A8]">
        {hint}
      </span>
    </div>
  );
}

/** Pointer drag & drop (dotyk i myš) pro panely mimo batoh:
 * přetáhni prvek na plochu s data-drop, klepnutí zůstává klepnutím.
 * Vrací props pro tažený prvek a stav pro zvýraznění cíle. */

export function usePointerDrag(
  onDrop: (value: string, dropKey: string) => void,
) {
  const [drag, setDrag] = useState<
    { value: string; x: number; y: number; over: string | null } | null>(null);
  const candRef = useRef<
    { value: string; sx: number; sy: number; dragging: boolean } | null>(null);
  const suppressClickUntil = useRef(0);
  const onDropRef = useRef(onDrop);
  onDropRef.current = onDrop;

  useEffect(() => {
    const move = (e: PointerEvent) => {
      const cand = candRef.current;
      if (!cand) return;
      if (!cand.dragging
        && Math.hypot(e.clientX - cand.sx, e.clientY - cand.sy) > 14) {
        cand.dragging = true;
      }
      if (cand.dragging) {
        const el = document.elementFromPoint(e.clientX, e.clientY)
          ?.closest("[data-drop]") as HTMLElement | null;
        setDrag({
          value: cand.value, x: e.clientX, y: e.clientY,
          over: el?.dataset.drop ?? null,
        });
      }
    };
    const up = (e: PointerEvent) => {
      const cand = candRef.current;
      if (cand?.dragging) {
        suppressClickUntil.current = Date.now() + 350;
        const el = document.elementFromPoint(e.clientX, e.clientY)
          ?.closest("[data-drop]") as HTMLElement | null;
        if (el?.dataset.drop) onDropRef.current(cand.value, el.dataset.drop);
      }
      candRef.current = null;
      setDrag(null);
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
    window.addEventListener("pointercancel", up);
    return () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", up);
    };
  }, []);

  const dragProps = (value: string) => ({
    onPointerDown: (e: React.PointerEvent) => {
      candRef.current = { value, sx: e.clientX, sy: e.clientY, dragging: false };
    },
    onClickCapture: (e: React.MouseEvent) => {
      if (Date.now() < suppressClickUntil.current) {
        e.preventDefault();
        e.stopPropagation();
      }
    },
  });
  return { drag, dragProps };
}
