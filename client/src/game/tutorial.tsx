// Interaktivní tutoriál: zvýraznění skutečného prvku hry (spotlight),
// úkolová karta a pokračování po splnění úkolu v App.tsx.
// Overlay neblokuje klikání – prochází všude kromě karty, takže hráč
// hraje skutečnou hru, ne atrapu.
import { useEffect, useState } from "react";
import type { Lang } from "./data";
import { TUTORIAL_STEPS } from "./tutorial-defs";
import { PixelSprite } from "./sprites";
import { t } from "./i18n";
import { ActionButton } from "./action-ui";

interface Rect { x: number; y: number; w: number; h: number }

export function TutorialOverlay({
  step, lang, progress, goal, targetOverride, titleOverride, bodyOverride,
  onSkipStep, onSkipAll, onNext,
}: {
  step: number;
  lang: Lang;
  /** aktuální postup počítacího kroku; null = krok bez počítání */
  progress: number | null;
  goal: number | null;
  /** dynamický cíl (např. zavřít panel před otevřením dalšího) */
  targetOverride?: string | null;
  titleOverride?: string;
  bodyOverride?: string;
  onSkipStep: () => void;
  onSkipAll: () => void;
  /** tlačítko Další/Hotovo pro informační kroky; null = čeká se na úkol */
  onNext: (() => void) | null;
}) {
  const def = TUTORIAL_STEPS[step];
  const [rect, setRect] = useState<Rect | null>(null);
  const target = targetOverride !== undefined ? targetOverride : def?.target ?? null;

  // Zvýrazněný prvek se měří průběžně: aréna se překresluje, panely
  // se otevírají a zavírají, okno se může otočit.
  useEffect(() => {
    if (!target) { setRect(null); return; }
    let raf = 0;
    const measure = () => {
      const el = document.querySelector<HTMLElement>(`[data-tut="${target}"]`);
      const root = document.querySelector<HTMLElement>("[data-game-root]");
      if (el && root) {
        const r = el.getBoundingClientRect();
        const base = root.getBoundingClientRect();
        const next = { x: r.left - base.left, y: r.top - base.top, w: r.width, h: r.height };
        setRect((prev) =>
          prev && Math.abs(prev.x - next.x) < 1 && Math.abs(prev.y - next.y) < 1 &&
          Math.abs(prev.w - next.w) < 1 && Math.abs(prev.h - next.h) < 1 ? prev : next);
      } else {
        setRect(null);
      }
      raf = requestAnimationFrame(measure);
    };
    raf = requestAnimationFrame(measure);
    return () => cancelAnimationFrame(raf);
  }, [target, step]);

  if (!def) return null;
  const title = titleOverride ?? (lang === "cs" ? def.titleCs : def.titleEn);
  const body = bodyOverride ?? (lang === "cs" ? def.bodyCs : def.bodyEn);
  const pad = 6;
  // Karta nahoře, když je cíl dole (navigace, schopnosti), jinak dole.
  const cardTop = rect !== null && rect.y > window.innerHeight * 0.55;

  return (
    <div className="pointer-events-none absolute inset-0 z-[55]" role="dialog" aria-label={t(lang, "tutorial")}>
      {rect && (
        <>
          {/* ztmavení kolem zvýrazněného prvku (spotlight) */}
          <div className="absolute bg-black/55" style={{ left: 0, top: 0, right: 0, height: Math.max(0, rect.y - pad) }} />
          <div className="absolute bg-black/55" style={{ left: 0, top: rect.y + rect.h + pad, right: 0, bottom: 0 }} />
          <div className="absolute bg-black/55" style={{ left: 0, top: rect.y - pad, width: Math.max(0, rect.x - pad), height: rect.h + pad * 2 }} />
          <div className="absolute bg-black/55" style={{ left: rect.x + rect.w + pad, top: rect.y - pad, right: 0, height: rect.h + pad * 2 }} />
          <div
            aria-hidden="true"
            className="tut-highlight absolute rounded-2xl border-[3px] border-[#43DCC2]"
            style={{
              left: rect.x - pad, top: rect.y - pad,
              width: rect.w + pad * 2, height: rect.h + pad * 2,
            }}
          />
        </>
      )}
      {!rect && target && <div className="absolute inset-0 bg-black/35" />}

      <div
        className={`pointer-events-auto absolute left-1/2 w-[min(94%,440px)] -translate-x-1/2 rounded-2xl border-2 border-[#43DCC2] bg-[#131E2B]/97 p-3 shadow-2xl ${
          cardTop ? "top-2 mt-safe" : "bottom-2 mb-safe"
        }`}
      >
        <div className="flex items-center gap-2.5">
          <PixelSprite kind={def.icon} seed={42 + step} size={44} alt="" />
          <div className="min-w-0 flex-1">
            <div className="text-[10px] font-black uppercase tracking-wide text-[#43DCC2]">
              {t(lang, "tutorial")} {step + 1}/{TUTORIAL_STEPS.length}
            </div>
            <h3 className="text-[15px] font-black leading-tight">{title}</h3>
          </div>
          {progress !== null && goal !== null && (
            <span className="rounded-full bg-[#173A3A] px-2.5 py-1 text-[14px] font-black text-[#8FF0DC]"
              aria-label={`${t(lang, "tutProgress")}: ${Math.min(progress, goal)}/${goal}`}>
              {Math.min(progress, goal)}/{goal}
            </span>
          )}
        </div>
        <p className="pt-1.5 text-[13px] leading-snug text-[#B8C5D1]">{body}</p>
        <div className="flex justify-center gap-1.5 py-2" aria-hidden="true">
          {TUTORIAL_STEPS.map((s, i) => (
            <span key={s.id} className="h-2 w-2 rounded-full"
              style={{ background: i === step ? "#43DCC2" : i < step ? "#1F7A68" : "#26384A" }} />
          ))}
        </div>
        <div className="grid grid-cols-2 gap-2">
          <ActionButton action="cancel" lang={lang} full label={t(lang, "skip")}
            tooltipBody={lang === "cs" ? "Ukončí celý tutoriál. Znovu ho najdeš v nastavení." : "Ends the whole tutorial. Find it again in settings."}
            onClick={onSkipAll} />
          {onNext ? (
            <ActionButton action={step >= TUTORIAL_STEPS.length - 1 ? "confirm" : "next"}
              lang={lang} full
              label={step >= TUTORIAL_STEPS.length - 1 ? t(lang, "done") : t(lang, "next")}
              onClick={onNext} />
          ) : (
            <ActionButton action="next" lang={lang} full label={t(lang, "tutSkipStep")}
              tooltipBody={lang === "cs" ? "Přeskočí jen tento krok tutoriálu." : "Skips only this tutorial step."}
              onClick={onSkipStep} />
          )}
        </div>
      </div>
    </div>
  );
}
