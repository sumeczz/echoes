// Panely vydání: changelog (CZ/EN) a příprava balíčku pro itch.io
// (stažení ZIPu, texty stránky, ovládání pro PC). Otevírá se z nastavení.
import { useState } from "react";
import type { Lang } from "./data";
import { t } from "./i18n";
import { CHANGELOG, GAME_VERSION, itchPageText } from "./version";
import { ROADMAP } from "./roadmap";
import { catalogsOf, type GameState } from "./logic";
import { downloadItchPackage, downloadWebsitePackage } from "./zip";
import { PixelSprite } from "./sprites";
import { hashSeed } from "./data";
import { ActionButton } from "./action-ui";

export function ChangelogPanel({ lang }: { lang: Lang }) {
  return (
    <div className="flex flex-1 flex-col">
      <p className="pb-2 text-center text-[12px] font-bold text-[#93A7BA]">
        {t(lang, "version")} <span className="text-[#43DCC2]">{GAME_VERSION}</span>
      </p>
      <div className="panel-scroll min-h-0 flex-1 pr-1" tabIndex={0} aria-label={t(lang, "changelog")}>
        {CHANGELOG.map((entry) => (
          <section key={entry.version} className="pb-4">
            <h3 className="flex items-baseline gap-2 text-[14px] font-black">
              <span className={entry.version === GAME_VERSION ? "text-[#43DCC2]" : "text-[#F3F6F8]"}>
                {entry.version}
              </span>
              <span className="text-[11px] font-bold text-[#93A7BA]">{entry.date}</span>
            </h3>
            <p className="pb-1 text-[12px] font-bold text-[#F2B84B]">
              {lang === "cs" ? entry.titleCs : entry.titleEn}
            </p>
            <ul className="list-disc space-y-1 pl-5 text-[12.5px] leading-snug text-[#B8C5D1]">
              {(lang === "cs" ? entry.itemsCs : entry.itemsEn).map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </div>
  );
}

/** Plán vývoje (Více → Plán vývoje). Klepnutí na verzi rozbalí obsah. */
export function RoadmapPanel({ s, lang }: { s: GameState; lang: Lang }) {
  const cats = catalogsOf(s);
  const [open, setOpen] = useState<string | null>(GAME_VERSION);
  const entries = ROADMAP.map((entry) => {
    const cat = cats.roadmap?.find((i) => i.id === "roadmap-" + entry.version);
    const status = cat
      ? (cat.value >= 2 ? "done" : cat.value >= 1 ? "current" : "planned")
      : entry.status;
    const desc = lang === "cs" ? cat?.descCs : cat?.descEn;
    const items = desc
      ? desc.split("\n").map((line) => line.replace(/^•\s*/, "").trim()).filter(Boolean)
      : (lang === "cs" ? entry.itemsCs : entry.itemsEn);
    return {
      ...entry,
      status,
      title: lang === "cs" ? entry.titleCs : entry.titleEn,
      items,
      seed: cat?.seed ?? hashSeed(entry.version),
    };
  });
  const doneCount = entries.filter((e) => e.status === "done").length;

  return (
    <div className="flex flex-1 flex-col">
      <p className="pb-1 text-center text-[12px] font-bold text-[#93A7BA]">
        {t(lang, "roadmapDesc")}
      </p>
      <div className="flex items-center gap-2 pb-2" aria-label={`${doneCount}/${entries.length}`}>
        <div className="h-2 flex-1 overflow-hidden rounded-full bg-black/55">
          <div className="h-full rounded-full bg-[#43DCC2]"
            style={{ width: `${Math.round(((doneCount + 0.5) / entries.length) * 100)}%` }} />
        </div>
        <span className="text-[11px] font-black text-[#43DCC2]">v{GAME_VERSION}</span>
      </div>
      <div className="panel-scroll min-h-0 flex-1 pr-1" tabIndex={0} aria-label={t(lang, "roadmap")}>
        {entries.map((entry) => {
          const isOpen = open === entry.version;
          const statusLabel = entry.status === "done"
            ? "✓ " + t(lang, "roadmapDone")
            : entry.status === "current"
              ? "▶ " + t(lang, "roadmapCurrent")
              : "○ " + t(lang, "roadmapPlanned");
          return (
            <section key={entry.version} className="pb-2">
              <button type="button" aria-expanded={isOpen}
                aria-label={`${entry.version} – ${entry.title} (${statusLabel})`}
                title={`${entry.version} – ${entry.title} (${statusLabel})`}
                className={`ui-btn flex min-h-[44px] w-full items-center gap-2.5 rounded-2xl border-2 p-2 text-left ${
                  entry.status === "current"
                    ? "border-[#43DCC2] bg-[#173A3A]"
                    : "border-[#3B536A] bg-[#131E2B]"
                } ${entry.status === "planned" ? "opacity-80" : ""}`}
                onClick={() => setOpen(isOpen ? null : entry.version)}>
                <PixelSprite kind="icon:album" seed={entry.seed} size={40} alt="" />
                <span className="min-w-0 flex-1">
                  <span className="block text-[14px] font-black leading-tight">
                    {entry.version} · {entry.title}
                  </span>
                  <span className={`block text-[11px] font-bold ${
                    entry.status === "current" ? "text-[#8FF0DC]" : "text-[#93A7BA]"
                  }`}>
                    {statusLabel}
                  </span>
                </span>
                <span className="text-[14px] font-black text-[#93A7BA]" aria-hidden="true">
                  {isOpen ? "▾" : "▸"}
                </span>
              </button>
              {isOpen && (
                <ul className="list-disc space-y-1 px-5 pb-1 pt-2 text-[12.5px] leading-snug text-[#B8C5D1]">
                  {entry.items.map((item) => <li key={item}>{item}</li>)}
                </ul>
              )}
            </section>
          );
        })}
      </div>
    </div>
  );
}

export function ReleasePanel({ lang, toast, openPanel }: {
  lang: Lang;
  toast: (msg: string) => void;
  openPanel: (p: string) => void;
}) {
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState("");
  const [textLang, setTextLang] = useState<Lang>(lang);
  const [copied, setCopied] = useState(false);
  const pageText = itchPageText(textLang);

  const download = async () => {
    if (busy) return;
    setBusy(true);
    setStatus(t(lang, "downloading"));
    try {
      const fileName = await downloadItchPackage();
      setStatus(`${t(lang, "downloadReady")}: ${fileName}`);
      toast(t(lang, "downloadReady") + " ✓");
    } catch {
      setStatus(t(lang, "downloadFailed"));
    } finally {
      setBusy(false);
    }
  };

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(pageText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast(t(lang, "itchPageText"));
    }
  };

  return (
    <div className="flex flex-1 flex-col gap-2 pr-1">
      <div className="flex items-center justify-center gap-2 pt-1">
        <PixelSprite kind="icon:tower" seed={11} size={44} alt="" />
        <span className="text-[16px] font-black">
          {t(lang, "version")} <span className="text-[#43DCC2]">{GAME_VERSION}</span>
        </span>
      </div>

      <ActionButton action="download" lang={lang} full
        label={busy ? t(lang, "downloading") : t(lang, "downloadItch")}
        status={busy ? "cooldown" : undefined}
        tooltipBody={t(lang, "releaseNote")}
        disabled={busy} onClick={download} />
      {status && (
        <p role="status" className="text-center text-[11.5px] font-bold text-[#F6D488]">{status}</p>
      )}
      <p className="text-[11.5px] leading-snug text-[#93A7BA]">{t(lang, "releaseNote")}</p>

      <ActionButton action="open" lang={lang} full label={`${t(lang, "web")} · v{GAME_VERSION}`}
        iconKind="icon:web" iconSeed={hashSeed("web")}
        onClick={() => openPanel("web")} />

      <ActionButton action="download" lang={lang} full label={t(lang, "downloadWebsite")}
        status={busy ? "cooldown" : undefined}
        tooltipBody={t(lang, "websiteNote")}
        disabled={busy}
        onClick={async () => {
          if (busy) return;
          setBusy(true);
          setStatus(t(lang, "downloading"));
          try {
            const fileName = await downloadWebsitePackage();
            setStatus(`${t(lang, "downloadReady")}: ${fileName}`);
            toast(t(lang, "downloadReady") + " ✓");
          } catch {
            setStatus(t(lang, "downloadFailed"));
          } finally {
            setBusy(false);
          }
        }} />
      <p className="text-[11.5px] leading-snug text-[#93A7BA]">{t(lang, "websiteNote")}</p>

      <ActionButton action="info" lang={lang} full label={`${t(lang, "changelog")} · ${GAME_VERSION}`}
        iconKind="icon:album" iconSeed={hashSeed("changelog")}
        onClick={() => openPanel("changelog")} />

      <div>
        <div className="flex items-center justify-between pb-1">
          <span className="text-[11px] font-bold text-[#93A7BA]">{t(lang, "itchPageText")}</span>
          <span className="flex gap-1">
            {(["cs", "en"] as Lang[]).map((l) => (
              <ActionButton key={l} action="toggle" lang={lang} label={l.toUpperCase()}
                iconKind="icon:web" iconSeed={hashSeed("lang-" + l)}
                ariaLabel={`${t(lang, "itchPageText")} ${l.toUpperCase()}`}
                pressed={textLang === l} status={textLang === l ? "active" : undefined}
                tooltipTitle={`${t(lang, "itchPageText")} ${l.toUpperCase()}`}
                onClick={() => setTextLang(l)} />
            ))}
          </span>
        </div>
        <textarea
          readOnly
          aria-label={t(lang, "itchPageText")}
          value={pageText}
          rows={7}
          className="w-full resize-none rounded-xl border border-[#26384A] bg-[#0D1420] p-2 text-[11px] leading-snug text-[#B8C5D1]"
          onFocus={(e) => e.currentTarget.select()}
        />
        <div className="pt-1.5">
          <ActionButton action="copy" lang={lang} full
            label={copied ? t(lang, "copied") : t(lang, "copyText")}
            status={copied ? "done" : undefined} onClick={copy} />
        </div>
      </div>

      <div className="rounded-xl border border-[#1A2939] bg-[#0D1420] p-2">
        <div className="pb-0.5 text-[11px] font-bold text-[#93A7BA]">{t(lang, "keyboardControls")}</div>
        <p className="text-[11.5px] leading-snug text-[#B8C5D1]">{t(lang, "controlsList")}</p>
      </div>
    </div>
  );
}
