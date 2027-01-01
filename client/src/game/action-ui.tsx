// Vizuální komponenty akčních tlačítek (1.4.0): malé ikonové tlačítko
// podle funkce, čipy požadavků (ikona měny/materiálu + číslo + stav
// splněno/nesplněno) a status popisek na hover (PC), fokus (klávesnice)
// a dlouhý stisk (mobil). Popisek se vždy vejde na obrazovku, nezakrývá
// tlačítko a dlouhý stisk nikdy omylem neprovede akci.
import {
  useEffect, useRef, useState, type CSSProperties, type ReactNode,
} from "react";
import { createPortal } from "react-dom";
import { fmt, type Lang } from "./data";
import { PixelSprite } from "./sprites";
import {
  actionUiConfig, requirementIcon, requirementName, requirementSeed, requirementState,
  resolvedAction, type ActionTone, type Requirement,
} from "./action-defs";
import { shortLine } from "./text-rules";
import {
  EffectChip, RingIcon, StatTiles, VersusChips, type DetailRow,
} from "./detail-format";
import type { VersusChip } from "./versus";

export type ActionStatus =
  | "ready" | "locked" | "max" | "active" | "cooldown" | "unaffordable" | "done";

const TONE_STYLE: Record<ActionTone, CSSProperties> = {
  primary: { background: "#43DCC2", borderColor: "#1F7A68", color: "#08131B" },
  gold: { background: "#2E2410", borderColor: "#F2B84B", color: "#F6D488" },
  danger: { background: "#3d1622", borderColor: "#F06B78", color: "#F2A7B5" },
  success: { background: "#14351f", borderColor: "#62D6A4", color: "#b9f4d2" },
  arcane: { background: "#241E3D", borderColor: "#A98AF4", color: "#e2d4ff" },
  neutral: { background: "#131E2B", borderColor: "#3B536A", color: "#F3F6F8" },
  muted: { background: "#0D1420", borderColor: "#26384A", color: "#93A7BA" },
};

const STATUS_BADGE: Record<ActionStatus, { cs: string; en: string; bg: string; fg: string }> = {
  ready: { cs: "✓", en: "✓", bg: "#43DCC2", fg: "#08131B" },
  locked: { cs: "🔒", en: "🔒", bg: "#3B536A", fg: "#F3F6F8" },
  max: { cs: "MAX", en: "MAX", bg: "#F2B84B", fg: "#241A02" },
  active: { cs: "●", en: "●", bg: "#62D6A4", fg: "#0d2b1a" },
  cooldown: { cs: "◷", en: "◷", bg: "#3B536A", fg: "#F3F6F8" },
  unaffordable: { cs: "!", en: "!", bg: "#F06B78", fg: "#2b0a12" },
  done: { cs: "✓", en: "✓", bg: "#62D6A4", fg: "#0d2b1a" },
};

/* ------------------------------------------------------------------ */
/* Čip požadavku: ikona materiálu/měny + číslo + stav                  */
/* ------------------------------------------------------------------ */

export function RequirementChip({ req, lang, compact = false, showOwned = false, hideMissing = false }: {
  req: Requirement;
  lang: Lang;
  compact?: boolean;
  showOwned?: boolean;
  /** kompaktní čip na malém tlačítku: chybějící množství je v popisku */
  hideMissing?: boolean;
}) {
  const { fulfilled, missing } = requirementState(req);
  const name = requirementName(req, lang);
  const amountText = fmt(req.amount) + (req.suffix ?? "");
  const stateText = req.reward
    ? `+${amountText}`
    : fulfilled === null
      ? amountText
      : fulfilled
        ? amountText
        : hideMissing ? amountText : `${amountText} (−${fmt(missing)})`;
  const label = req.reward
    ? `${lang === "cs" ? "Odměna" : "Reward"}: ${name} +${amountText}`
    : fulfilled === null
      ? `${name}: ${amountText}`
      : fulfilled
        ? `${name}: ${amountText} (${lang === "cs" ? "máš" : "you have"} ${fmt(req.owned ?? 0)})`
        : `${name}: ${amountText}, ${lang === "cs" ? "chybí" : "missing"} ${fmt(missing)} (${lang === "cs" ? "máš" : "you have"} ${fmt(req.owned ?? 0)})`;
  const style: CSSProperties = req.reward
    ? { background: "#14351f", borderColor: "#62D6A4", color: "#b9f4d2" }
    : fulfilled === false
      ? { background: "#3d1622", borderColor: "#F06B78", color: "#F2A7B5" }
      : fulfilled === true
        ? { background: "#173A3A", borderColor: "#43DCC2", color: "#8FF0DC" }
        : { background: "rgba(0,0,0,0.45)", borderColor: "#3B536A", color: "#F6D488" };
  return (
    <span
      className="inline-flex items-center gap-1 whitespace-nowrap rounded-full border px-1.5 font-black"
      style={{ ...style, minHeight: compact ? 20 : 24, fontSize: compact ? 10.5 : 11.5 }}
      role="img" aria-label={label} title={label}
    >
      <PixelSprite kind={requirementIcon(req)} seed={requirementSeed(req)} size={compact ? 15 : 18} alt="" />
      <span>{stateText}</span>
      {fulfilled === true && <span aria-hidden="true">✓</span>}
      {fulfilled === false && <span aria-hidden="true">✕</span>}
      {showOwned && req.owned !== undefined && !req.reward && (
        <span className="opacity-75">/ {fmt(req.owned)}</span>
      )}
    </span>
  );
}

export function RequirementList({ reqs, lang, compact = false }: {
  reqs: Requirement[];
  lang: Lang;
  compact?: boolean;
}) {
  if (reqs.length === 0) return null;
  return (
    <span className="inline-flex flex-wrap items-center justify-center gap-1">
      {reqs.map((r, i) => (
        <RequirementChip key={r.kind + "-" + i} req={r} lang={lang} compact={compact} hideMissing={compact} />
      ))}
    </span>
  );
}

/* ------------------------------------------------------------------ */
/* Status popisek (hover / fokus / dlouhý stisk)                       */
/* ------------------------------------------------------------------ */

export interface TipContent {
  title: string;
  body?: string;
  reqs?: Requirement[];
  /** stavový řádek, např. „Chybí 40 zlata“ nebo „MAX“ */
  statusLine?: string;
  statusTone?: "ok" | "bad" | "info";
  /** jednotný formát 2.3.0: ikona vlevo od názvu */
  iconKind?: string;
  iconSeed?: number;
  /** min–max poškození vpravo nahoře (schopnost/předmět) */
  dmgLabel?: string;
  dmgValue?: string;
  /** řádky ikona + název + hodnota (cooldown, efekt, vylepšení) */
  lines?: DetailRow[];
  /** meta řádek pod názvem: ×násobek · CD · DPS (2.4.0) */
  meta?: string;
  /** barevný čip efektu (2.4.0) */
  chip?: { icon?: string; seed?: number; text: string; color?: string };
  /** mřížka dlaždic statistik (2.4.0) */
  tiles?: DetailRow[];
  /** ikona v kruhu s prstencem = schopnost (2.4.0) */
  ring?: boolean;
  /** štítky „proti komu vhodné“ */
  versus?: VersusChip[];
}

interface TipPos { left: number; top: number; width: number; below: boolean }

export function TipWrap({ lang, tip, children, className, style, longPress = true }: {
  lang: Lang;
  tip: TipContent | null;
  children: ReactNode;
  className?: string;
  style?: CSSProperties;
  /** false = dlouhý stisk patří vlastnímu detailu prvku (schopnosti, předměty) */
  longPress?: boolean;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const timer = useRef<number | null>(null);
  const hideTimer = useRef<number | null>(null);
  const suppressClickUntil = useRef(0);
  const [pos, setPos] = useState<TipPos | null>(null);

  const clearTimers = () => {
    if (timer.current !== null) { window.clearTimeout(timer.current); timer.current = null; }
    if (hideTimer.current !== null) { window.clearTimeout(hideTimer.current); hideTimer.current = null; }
  };
  const hide = () => { clearTimers(); setPos(null); };

  const show = () => {
    const el = ref.current;
    if (!el || !tip) return;
    const r = el.getBoundingClientRect();
    const cfg = actionUiConfig();
    const width = Math.min(cfg.tooltipMaxWidth, window.innerWidth - 16);
    const left = Math.min(
      Math.max(8, r.left + r.width / 2 - width / 2),
      window.innerWidth - width - 8,
    );
    // Odhad výšky: nad tlačítkem, když je místo; jinak pod ním.
    const estHeight = 92 + (tip.reqs?.length ?? 0) * 26
      + (tip.lines?.length ?? 0) * 24 + (tip.versus?.length ? 34 : 0)
      + (tip.meta ? 18 : 0) + (tip.chip ? 32 : 0)
      + Math.ceil((tip.tiles?.length ?? 0) / 2) * 46
      + (tip.body ? Math.ceil(shortLine(tip.body).length / 38) * 15 : 0);
    const below = r.top - estHeight - 10 < 8;
    const top = below
      ? Math.min(r.bottom + 8, window.innerHeight - 60)
      : Math.max(8, r.top - estHeight - 8);
    setPos({ left, top, width, below });
  };

  useEffect(() => () => clearTimers(), []);
  // Popisek zmizí při scrollu panelu / otočení, ať nevisí jinde.
  useEffect(() => {
    if (!pos) return;
    const onMove = () => hide();
    window.addEventListener("scroll", onMove, true);
    window.addEventListener("resize", onMove);
    return () => {
      window.removeEventListener("scroll", onMove, true);
      window.removeEventListener("resize", onMove);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pos !== null]);

  if (!tip) {
    return <span className={className} style={style}>{children}</span>;
  }

  const cfg = actionUiConfig();
  return (
    <span
      ref={ref}
      className={className ?? "inline-flex"}
      style={style}
      onMouseEnter={() => {
        clearTimers();
        timer.current = window.setTimeout(show, cfg.hoverDelayMs);
      }}
      onMouseLeave={hide}
      onFocus={() => { clearTimers(); timer.current = window.setTimeout(show, 120); }}
      onBlur={hide}
      onPointerDown={(e) => {
        if (!longPress || e.pointerType === "mouse") return;
        clearTimers();
        timer.current = window.setTimeout(() => {
          suppressClickUntil.current = Date.now() + 700;
          show();
          hideTimer.current = window.setTimeout(hide, 3200);
        }, cfg.longPressMs);
      }}
      onPointerUp={() => {
        if (timer.current !== null && Date.now() >= suppressClickUntil.current) {
          window.clearTimeout(timer.current);
          timer.current = null;
        }
      }}
      onPointerCancel={() => { if (Date.now() >= suppressClickUntil.current) hide(); }}
      onPointerLeave={() => { if (Date.now() >= suppressClickUntil.current) hide(); }}
      onClickCapture={(e) => {
        if (Date.now() < suppressClickUntil.current) {
          e.preventDefault();
          e.stopPropagation();
        } else {
          // Aktivace tlačítka popisek schová, ať nezakrývá otevřený panel.
          clearTimers();
          hide();
        }
      }}
      onContextMenu={(e) => { if (longPress) e.preventDefault(); }}
    >
      {children}
      {pos && createPortal(
        <span
          role="tooltip"
          className="action-tooltip pointer-events-none fixed z-[90] block rounded-2xl border border-[#3B536A] bg-[#131E2B]/98 p-3 text-left shadow-2xl"
          style={{ left: pos.left, top: pos.top, width: pos.width }}
        >
          <span className="flex items-start gap-2">
            {tip.iconKind && (tip.ring
              ? <RingIcon kind={tip.iconKind} seed={tip.iconSeed ?? 1} size={40} alt="" />
              : <PixelSprite kind={tip.iconKind} seed={tip.iconSeed ?? 1}
                  size={36} alt="" />)}
            <span className="min-w-0 flex-1">
              <span className="block text-[13px] font-black leading-tight text-[#F3F6F8]">
                {tip.title}
              </span>
              {tip.meta && (
                <span className="block pt-0.5 text-[11px] font-black tabular-nums leading-snug text-[#93A7BA]">
                  {tip.meta}
                </span>
              )}
            </span>
            {tip.dmgValue && (
              <span className="shrink-0 text-right">
                <span className="block text-[8.5px] font-black uppercase tracking-wide text-[#8496A8]">
                  {tip.dmgLabel}
                </span>
                <span className="block whitespace-nowrap text-[12.5px] font-black tabular-nums text-[#F2B84B]">
                  {tip.dmgValue}
                </span>
              </span>
            )}
          </span>
          {tip.body && (
            <span className="block pt-1 text-[11.5px] leading-snug text-[#B8C5D1]">
              {shortLine(tip.body)}
            </span>
          )}
          {tip.chip && (
            <span className="block">
              <EffectChip icon={tip.chip.icon} seed={tip.chip.seed}
                text={tip.chip.text} color={tip.chip.color} />
            </span>
          )}
          {tip.tiles && tip.tiles.length > 0 && (
            <StatTiles tiles={tip.tiles} minTile={122} />
          )}
          {tip.lines && tip.lines.length > 0 && (
            <span className="grid gap-0.5 pt-1.5">
              {tip.lines.map((row, i) => (
                <span key={row.label + i}
                  className="flex items-center gap-1.5 rounded-md bg-[#0D1420] px-1.5 py-0.5">
                  {row.icon && (
                    <PixelSprite kind={row.icon}
                      seed={row.iconSeed ?? 1} size={16} alt="" />
                  )}
                  <span className="min-w-0 flex-1 truncate text-[11px] font-bold text-[#B8C5D1]">
                    {row.label}
                  </span>
                  <b className="whitespace-nowrap text-[11.5px] font-black tabular-nums"
                    style={{ color: row.valueColor ?? "#F3F6F8" }}>{row.value}</b>
                </span>
              ))}
            </span>
          )}
          {tip.versus && tip.versus.length > 0 && (
            <VersusChips chips={tip.versus} lang={lang} compact />
          )}
          {tip.reqs && tip.reqs.length > 0 && (
            <span className="flex flex-wrap gap-1 pt-1.5">
              {tip.reqs.map((r, i) => (
                <RequirementChip key={r.kind + "-" + i} req={r} lang={lang} showOwned />
              ))}
            </span>
          )}
          {tip.statusLine && (
            <span
              className="block pt-1.5 text-[11.5px] font-black leading-snug"
              style={{
                color: tip.statusTone === "bad" ? "#F06B78"
                  : tip.statusTone === "ok" ? "#62D6A4" : "#F6D488",
              }}
            >
              {tip.statusLine}
            </span>
          )}
        </span>,
        document.body,
      )}
    </span>
  );
}

/** Stavový řádek z požadavků: co chybí a kolik, nebo že je vše splněno. */
export function missingLine(reqs: Requirement[], lang: Lang): string | null {
  const missing = reqs
    .map((r) => ({ r, ...requirementState(r) }))
    .filter((x) => x.fulfilled === false);
  if (missing.length === 0) return null;
  const parts = missing.map(({ r, missing: m }) =>
    `${requirementName(r, lang)} −${fmt(m)}`);
  return (lang === "cs" ? "Chybí: " : "Missing: ") + parts.join(" · ");
}

/* ------------------------------------------------------------------ */
/* Akční tlačítko: ikona funkce + minimum textu + cena jako čip        */
/* ------------------------------------------------------------------ */

export function ActionButton({
  action, lang, label, tooltipTitle, tooltipBody, reqs = [], rewards = [],
  status, statusLine, disabled = false, onClick, className = "", full = false, showPrice,
  iconKind, iconSeed, iconSize = 26, ariaLabel, dataTut, pressed, tone,
}: {
  action: string;
  lang: Lang;
  /** krátký viditelný text; bez něj je tlačítko čistě ikonové */
  label?: string;
  tooltipTitle?: string;
  tooltipBody?: string;
  reqs?: Requirement[];
  rewards?: Requirement[];
  status?: ActionStatus;
  statusLine?: string;
  disabled?: boolean;
  onClick?: () => void;
  className?: string;
  /** tlačítko přes celou šířku detailu/panelu */
  full?: boolean;
  /** cena viditelně na tlačítku – jen hlavní CTA v detailu (2.2.0).
   * Výchozí: cena jen v tooltipu/detailu, na dlaždici jen stav. */
  showPrice?: boolean;
  iconKind?: string;
  iconSeed?: number;
  iconSize?: number;
  ariaLabel?: string;
  dataTut?: string;
  pressed?: boolean;
  /** přepíše tón akce (např. sekundární Web a wiki vedle primárního CTA) */
  tone?: ActionTone;
}) {
  const def = resolvedAction(action);
  const title = tooltipTitle ?? (lang === "cs" ? def.nameCs : def.nameEn);
  const body = tooltipBody ?? (lang === "cs" ? def.descCs : def.descEn);
  const allReqs = [...reqs, ...rewards.map((r) => ({ ...r, reward: true }))];
  const miss = missingLine(reqs, lang);
  const effectiveStatus: ActionStatus | undefined = status
    ?? (miss ? "unaffordable" : undefined);
  const badge = effectiveStatus && effectiveStatus !== "ready"
    ? STATUS_BADGE[effectiveStatus] : null;
  const tip: TipContent = {
    title,
    body,
    reqs: allReqs,
    statusLine: statusLine ?? miss ?? undefined,
    statusTone: miss || effectiveStatus === "locked" ? "bad"
      : effectiveStatus === "max" || effectiveStatus === "done" ? "ok" : "info",
  };
  return (
    <TipWrap lang={lang} tip={tip} className={full ? "flex min-w-0 w-full" : "inline-flex shrink-0"}>
      <button
        type="button"
        disabled={disabled}
        aria-label={(ariaLabel ?? title) + (allReqs.length > 0
          ? " – " + allReqs.map((r) => `${requirementName(r, lang)} ${r.reward ? "+" : ""}${fmt(r.amount)}${r.suffix ?? ""}`).join(", ")
          : "")}
        aria-pressed={pressed}
        data-tut={dataTut}
        onClick={onClick}
        className={`action-btn ui-btn relative inline-flex min-h-[44px] min-w-[44px] items-center justify-center gap-1.5 rounded-xl border-2 px-2 py-1 ${full ? "w-full flex-wrap" : ""} ${disabled ? "opacity-55 saturate-50" : ""} ${className}`}
        style={TONE_STYLE[tone ?? def.tone]}
      >
        <PixelSprite kind={iconKind ?? def.kind} seed={iconSeed ?? def.seed} size={iconSize} alt="" />
        {label && (
          <span className="shrink-0 text-[12px] font-black leading-tight">{label}</span>
        )}
        {allReqs.length > 0 && (showPrice ?? full) && (
          <RequirementList reqs={allReqs} lang={lang} compact />
        )}
        {allReqs.length > 0 && !(showPrice ?? full) && !badge && !miss && !disabled && (
          <span aria-hidden="true" title={lang === "cs" ? "Dostupné" : "Affordable"}
            className="absolute -right-0.5 -top-0.5 h-2 w-2 rounded-full bg-[#62D6A4]" />
        )}
        {badge && (
          <span
            aria-hidden="true"
            className="absolute -right-1 -top-1 rounded-full px-1 text-[9px] font-black leading-[14px]"
            style={{ background: badge.bg, color: badge.fg }}
          >
            {lang === "cs" ? badge.cs : badge.en}
          </span>
        )}
      </button>
    </TipWrap>
  );
}
