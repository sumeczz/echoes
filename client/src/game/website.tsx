// Oficiální webová stránka hry (1.1.0) přímo ve hře (Více → Web a wiki,
// klávesa W): přehled všech funkcí, průvodce Jak hrát, podrobná wiki
// každého prvku a systému hry, živý ukazatel online hráčů, rekordy
// a žebříčky a verze s plánem.
// Texty přehledu a návodů jdou přepsat v editoru (kategorie Web a wiki),
// definice rekordů v kategorii Rekordy a online; wiki se generuje ze
// všech katalogů hry, takže vždy odpovídá aktuálním datům i úpravám.
// Samostatná verze (itch.io) běží bez serveru: online a žebříčky se
// poctivě označí jako nedostupné a ukážou se jen vlastní rekordy.
import { useEffect, useMemo, useState } from "react";
import {
  CATEGORIES, CATEGORY_LABELS, CLASS_DEFS, fmt, hashSeed,
  type CatalogItem, type Lang,
} from "./data";
import { catalogsOf, playerRecords, type GameState } from "./logic";
import type { SaveBackend, WebStats } from "./backend";
import { PixelSprite } from "./sprites";
import { t } from "./i18n";
import { CHANGELOG, GAME_NAME_CS, GAME_NAME_EN, GAME_VERSION } from "./version";
import { ROADMAP } from "./roadmap";
import { FX_DEFS } from "./fx-defs";
import {
  WIKI_SYSTEMS, WIKI_SYSTEM_CATEGORY, WIKI_SYSTEM_LABEL,
  wikiDetail, wikiSearchText,
} from "./wiki-details";
import coverUrl from "../assets/cover.webp";
import { ActionButton, TipWrap } from "./action-ui";
import { WikiGraphs } from "./wiki-graphs";
import { uiStyle, useUiLayout } from "./ui-layout";
import { uiLabel } from "./ui-layout-defs";

type Tab = "overview" | "wiki" | "records" | "version";

function fmtPlayTime(sec: number, _lang: Lang): string {
  const h = Math.floor(sec / 3600);
  const m = Math.floor((sec % 3600) / 60);
  if (h >= 24) return `${Math.floor(h / 24)} d ${h % 24} h`;
  if (h > 0) return `${h} h ${m} min`;
  return `${m} min`;
}

function recordValueText(id: string, value: number, lang: Lang): string {
  if (id === "playSec") return fmtPlayTime(value, lang);
  if (id === "highestZone") return `${value}/12`;
  return fmt(value);
}

export function WebsitePanel({ s, lang: gameLang, backend, update, toast, onClose, initialTab }: {
  s: GameState;
  lang: Lang;
  backend: SaveBackend;
  update: (fn: (st: GameState) => void) => void;
  toast: (msg: string) => void;
  onClose: () => void;
  /** otevři rovnou záložku (horní panel: Wiki / Web, 2.7.0) */
  initialTab?: Tab;
}) {
  const ui = useUiLayout();
  const [lang, setLang] = useState<Lang>(gameLang);
  const [tab, setTab] = useState<Tab>(initialTab ?? "overview");
  const [stats, setStats] = useState<WebStats | null>(null);
  const [statsError, setStatsError] = useState(false);
  const cats = catalogsOf(s);
  const mine = playerRecords(s);

  // Živé statistiky: načti hned a obnovuj každých 15 s.
  useEffect(() => {
    if (backend.standalone) return;
    let cancelled = false;
    const load = () => {
      backend.webStats()
        .then((st) => { if (!cancelled && st) { setStats(st); setStatsError(false); } })
        .catch(() => { if (!cancelled) setStatsError(true); });
    };
    load();
    const iv = setInterval(load, 15000);
    return () => { cancelled = true; clearInterval(iv); };
  }, [backend]);

  const webItems = useMemo(
    () => [...(cats.web ?? [])].sort((a, b) => a.value - b.value),
    [cats],
  );
  const hero = webItems.find((w) => w.value2 === 0);
  const features = webItems.filter((w) => w.value2 === 1);
  const guides = webItems.filter((w) => w.value2 === 2);
  const recordDefs = useMemo(
    () => [...(cats.records ?? [])].sort((a, b) => a.value - b.value),
    [cats],
  );

  const className = (classId: string) => {
    const def = CLASS_DEFS.find((c) => c.id === classId);
    const cat = cats.classes?.find((c) => c.id === classId);
    return lang === "cs" ? (cat?.nameCs ?? def?.cs ?? classId) : (cat?.nameEn ?? def?.en ?? classId);
  };
  const displayName = (heroName: string, classId: string) =>
    heroName.trim() || className(classId);

  const online = stats?.online ?? null;
  const tabs: { id: Tab; icon: string; label: string }[] = [
    { id: "overview", icon: "icon:web", label: t(lang, "webOverview") },
    { id: "wiki", icon: "icon:wiki", label: t(lang, "wiki") },
    { id: "records", icon: "icon:records", label: t(lang, "records") },
    { id: "version", icon: "icon:album", label: t(lang, "webVersion") },
  ];

  const totalElements = CATEGORIES.reduce(
    (sum, cat) => sum + (cats[cat]?.length ?? 0), 0) + WIKI_SYSTEMS.length;

  return (
    <div data-ui-id="panel-web" style={uiStyle(ui.layout, "panel-web", ui.editMode, ui.selectedId)} className="absolute inset-0 z-40 flex flex-col bg-[#080D14] text-[#F3F6F8]">
      {/* horní lišta webu */}
      <header className="z-10 flex items-center gap-2 border-b border-[#1A2939] bg-[#0D1420]/95 px-3 pb-2 pt-safe">
        <PixelSprite kind="icon:web" seed={hashSeed("web")} size={30} alt="" />
        <div className="min-w-0 flex-1 leading-tight">
          <div className="truncate text-[13px] font-black sm:text-[14px]">
            {lang === "cs" ? GAME_NAME_CS : GAME_NAME_EN}
          </div>
          <div className="text-[11px] font-bold text-[#93A7BA]">
            v{GAME_VERSION} · {uiLabel(ui.layout, "panel-web", lang, t(lang, "web"))}
          </div>
        </div>
        {!backend.standalone && (
          <span className="flex items-center gap-1.5 rounded-full bg-black/45 px-2 py-1 text-[11px] font-black"
            aria-label={`${online ?? "…"} ${t(lang, "onlineNow")}`}>
            <span className={`inline-block h-2 w-2 rounded-full ${online !== null && online > 0 ? "bg-[#62D6A4]" : "bg-[#5D6C7A]"}`} />
            {online ?? "…"}<span className="hidden sm:inline"> {t(lang, "onlineNow")}</span>
          </span>
        )}
        <TipWrap lang={lang} className="inline-flex" tip={{
          title: lang === "cs" ? "Jazyk webu / Website language" : "Website language / Jazyk webu",
          body: lang === "cs" ? "Přepne web a wiki mezi češtinou a angličtinou." : "Switches the website and wiki between Czech and English.",
        }}>
          <button type="button" aria-label="CS/EN"
            className="ui-btn flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full bg-black/45 px-2 text-[11px] font-black"
            onClick={() => setLang(lang === "cs" ? "en" : "cs")}>
            {lang.toUpperCase()}
          </button>
        </TipWrap>
        <span data-ui-passthrough=""><ActionButton action="close" lang={lang} ariaLabel={t(lang, "close")} onClick={onClose} /></span>
      </header>

      {/* záložky */}
      <nav className="z-10 flex flex-wrap gap-1.5 border-b border-[#1A2939] bg-[#0D1420]/95 px-3 py-2"
        aria-label={t(lang, "web")}>
        {tabs.map((tb) => (
          <TipWrap key={tb.id} lang={lang} className="inline-flex shrink-0" tip={{
            title: tb.label,
            body: tb.id === "overview" ? (lang === "cs" ? "Přehled funkcí, čísla hry a komunita." : "Feature overview, game numbers and community.")
              : tb.id === "wiki" ? (lang === "cs" ? "Jak hrát a detail každého prvku, akce, požadavku a systému." : "How to play and details of every element, action, requirement and system.")
              : tb.id === "records" ? (lang === "cs" ? "Online hráči, tvoje rekordy a žebříčky." : "Online players, your records and leaderboards.")
              : (lang === "cs" ? "Aktuální verze, plán a changelog." : "Current version, roadmap and changelog."),
            statusLine: tab === tb.id ? (lang === "cs" ? "Otevřená záložka" : "Open tab") : undefined,
            statusTone: "ok",
          }}>
          <button type="button" aria-pressed={tab === tb.id}
            className={`ui-btn flex min-h-[44px] shrink-0 items-center gap-1 rounded-full border-2 px-2.5 py-1.5 text-[12px] font-black sm:gap-1.5 sm:px-3 sm:text-[12.5px] ${
              tab === tb.id
                ? "border-[#43DCC2] bg-[#173A3A] text-[#8FF0DC]"
                : "border-[#3B536A] bg-[#131E2B] text-[#B8C5D1]"
            }`}
            onClick={() => setTab(tb.id)}>
            <PixelSprite kind={tb.icon} seed={hashSeed(tb.id)} size={20} alt="" />
            {tb.label}
          </button>
          </TipWrap>
        ))}
        <span className="ml-auto shrink-0">
          <ActionButton action="play" lang={lang} label={t(lang, "playNow")}
            tooltipBody={lang === "cs" ? "Zavře web a vrátí se do arény." : "Closes the website and returns to the arena."}
            onClick={onClose} />
        </span>
      </nav>

      <div className="panel-scroll min-h-0 flex-1 pb-safe" tabIndex={0}
        aria-label={tabs.find((tb) => tb.id === tab)?.label}>
        <div className="mx-auto w-full max-w-[980px] px-3 pb-8">
          {tab === "overview" && (
            <Overview
              lang={lang} hero={hero} features={features}
              online={online} standalone={backend.standalone}
              stats={stats}
              counts={{
                classes: CLASS_DEFS.length,
                zones: cats.zones?.length ?? 12,
                abilities: cats.abilities?.length ?? 0,
                fx: FX_DEFS.length,
                categories: CATEGORIES.length,
                elements: totalElements,
              }}
              goTab={setTab} onClose={onClose}
            />
          )}
          {tab === "wiki" && (
            <Wiki lang={lang} s={s} cats={cats} guides={guides} />
          )}
          {tab === "records" && (
            <Records
              lang={lang} s={s} backend={backend} stats={stats}
              statsError={statsError} recordDefs={recordDefs}
              mine={mine} className={className} displayName={displayName}
              update={update} toast={toast}
              refreshStats={() => {
                backend.webStats().then((st) => { if (st) setStats(st); }).catch(() => {});
              }}
            />
          )}
          {tab === "version" && <VersionTab lang={lang} cats={cats} />}
        </div>
      </div>
    </div>
  );
}

function splitDesc(item: CatalogItem | undefined, lang: Lang) {
  const raw = (lang === "cs" ? item?.descCs : item?.descEn) ?? "";
  const lines = raw.split("\n").map((l) => l.trim()).filter(Boolean);
  const points = lines.filter((l) => l.startsWith("•")).map((l) => l.replace(/^•\s*/, ""));
  const body = lines.filter((l) => !l.startsWith("•")).join(" ");
  return { body, points };
}

function Overview({ lang, hero, features, online, standalone, stats, counts, goTab, onClose }: {
  lang: Lang;
  hero: CatalogItem | undefined;
  features: CatalogItem[];
  online: number | null;
  standalone: boolean;
  stats: WebStats | null;
  counts: { classes: number; zones: number; abilities: number; fx: number; categories: number; elements: number };
  goTab: (tab: Tab) => void;
  onClose: () => void;
}) {
  const heroText = splitDesc(hero, lang);
  const strip: { value: string; label: string }[] = [
    { value: String(counts.classes), label: lang === "cs" ? "tříd hrdinů" : "hero classes" },
    { value: "48", label: lang === "cs" ? "kombinací zbraň + gem" : "weapon + gem combos" },
    { value: String(counts.zones), label: lang === "cs" ? "zón s bossy" : "zones with bosses" },
    { value: String(counts.abilities), label: lang === "cs" ? "schopností" : "abilities" },
    { value: String(counts.fx), label: lang === "cs" ? "FX efektů" : "FX effects" },
    { value: String(counts.categories), label: lang === "cs" ? "kategorií editoru" : "editor categories" },
    { value: fmt(counts.elements), label: lang === "cs" ? "prvků ve wiki" : "elements in the wiki" },
    { value: "3", label: lang === "cs" ? "prestige vrstvy" : "prestige layers" },
  ];
  return (
    <div>
      {/* hero s cover artem */}
      <section className="relative mt-3 overflow-hidden rounded-3xl border-2 border-[#3B536A]">
        <img src={coverUrl} alt={lang === "cs" ? GAME_NAME_CS : GAME_NAME_EN}
          className="block aspect-[5/4] w-full object-cover sm:aspect-[16/8]" />
        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#080D14] via-[#080D14]/78 to-transparent px-4 pb-4 pt-16">
          <h1 className="text-[26px] font-black leading-tight drop-shadow-[0_2px_0_#080D14] sm:text-[34px]">
            {lang === "cs" ? GAME_NAME_CS : GAME_NAME_EN}
          </h1>
          <p className="pt-1 text-[14px] font-black text-[#43DCC2]">
            {lang === "cs" ? hero?.nameCs : hero?.nameEn}
          </p>
          <div className="flex flex-wrap items-center gap-2 pt-3">
            <ActionButton action="play" lang={lang} label={t(lang, "playNow")} onClick={onClose} />
            <ActionButton action="open" lang={lang} label={t(lang, "wiki")}
              iconKind="icon:wiki" iconSeed={hashSeed("wiki")}
              tooltipBody={lang === "cs" ? "Jak hrát, akční tlačítka, požadavky a každý prvek hry." : "How to play, action buttons, requirements and every game element."}
              onClick={() => goTab("wiki")} />
            <ActionButton action="claim" lang={lang} label={t(lang, "records")}
              iconKind="icon:records" iconSeed={hashSeed("records")}
              tooltipBody={lang === "cs" ? "Online hráči, tvoje rekordy a žebříčky." : "Online players, your records and leaderboards."}
              onClick={() => goTab("records")} />
            <span className="rounded-full bg-black/55 px-2.5 py-1 text-[11.5px] font-black text-[#F6D488]">
              v{GAME_VERSION}
            </span>
            {!standalone && (
              <span className="flex items-center gap-1.5 rounded-full bg-black/55 px-2.5 py-1 text-[11.5px] font-black">
                <span className={`inline-block h-2 w-2 rounded-full ${online !== null && online > 0 ? "bg-[#62D6A4]" : "bg-[#5D6C7A]"}`} />
                {online ?? "…"} {t(lang, "onlineNow")}
              </span>
            )}
          </div>
        </div>
      </section>

      <p className="mx-auto max-w-[760px] pt-4 text-center text-[14.5px] leading-relaxed text-[#B8C5D1]">
        {heroText.body}
      </p>
      {heroText.points.length > 0 && (
        <div className="flex flex-wrap justify-center gap-1.5 pt-3">
          {heroText.points.map((p) => (
            <span key={p} className="rounded-full border border-[#3B536A] bg-[#131E2B] px-2.5 py-1 text-[11.5px] font-bold text-[#8FF0DC]">
              {p}
            </span>
          ))}
        </div>
      )}

      {/* čísla hry */}
      <section className="grid grid-cols-4 gap-2 pt-5" aria-label={lang === "cs" ? "Hra v číslech" : "The game in numbers"}>
        {strip.map((it) => (
          <div key={it.label} className="rounded-2xl border border-[#1A2939] bg-[#0D1420] px-2 py-2.5 text-center">
            <div className="text-[18px] font-black text-[#F2B84B]">{it.value}</div>
            <div className="text-[10.5px] font-bold leading-tight text-[#93A7BA]">{it.label}</div>
          </div>
        ))}
      </section>

      {stats && stats.totalHeroes > 0 && (
        <section className="mt-3 flex flex-wrap items-center justify-center gap-x-5 gap-y-1 rounded-2xl border border-[#1A2939] bg-[#0D1420] px-4 py-3 text-center">
          <span className="text-[12px] font-black text-[#43DCC2]">{t(lang, "communityTotals")}:</span>
          <span className="text-[12.5px] font-bold">{stats.totalHeroes} {lang === "cs" ? "hrdinů" : "heroes"}</span>
          <span className="text-[12.5px] font-bold">{fmt(stats.totals.kills)} {lang === "cs" ? "zabití" : "kills"}</span>
          <span className="text-[12.5px] font-bold">{fmt(stats.totals.prestiges)} prestige</span>
          <span className="text-[12.5px] font-bold">
            {lang === "cs" ? "nejvyšší patro věže" : "highest tower floor"} {stats.totals.towerBest}
          </span>
          <span className="text-[12.5px] font-bold">{fmtPlayTime(stats.totals.playSec, lang)} {lang === "cs" ? "hraní" : "played"}</span>
        </section>
      )}

      {/* všechny funkce */}
      <h2 className="pt-7 text-[20px] font-black">
        {lang === "cs" ? "Všechny funkce hry" : "Every game feature"}
      </h2>
      <p className="pt-1 text-[12.5px] text-[#93A7BA]">
        {lang === "cs"
          ? "Detailní popis každého systému. Jednotlivé prvky (třídy, zóny, loot, mazlíčci, efekty…) najdeš ve wiki."
          : "A detailed description of every system. Individual elements (classes, zones, loot, pets, effects…) live in the wiki."}
      </p>
      <div className="grid gap-3 pt-4 sm:grid-cols-2">
        {features.map((f) => {
          const { body, points } = splitDesc(f, lang);
          return (
            <article key={f.id} className="rounded-3xl border-2 border-[#1A2939] bg-[#131E2B] p-4">
              <div className="flex items-start gap-3">
                <span className="rounded-2xl bg-[#131E2B] p-1.5">
                  <PixelSprite kind={f.kind} seed={f.seed} size={44} alt="" />
                </span>
                <h3 className="min-w-0 flex-1 pt-1 text-[15.5px] font-black leading-snug">
                  {lang === "cs" ? f.nameCs : f.nameEn}
                </h3>
              </div>
              <p className="pt-2.5 text-[13px] leading-relaxed text-[#B8C5D1]">{body}</p>
              {points.length > 0 && (
                <ul className="space-y-1 pt-2.5">
                  {points.map((p) => (
                    <li key={p} className="flex gap-1.5 text-[12px] font-bold text-[#93A7BA]">
                      <span className="text-[#43DCC2]" aria-hidden="true">✓</span>{p}
                    </li>
                  ))}
                </ul>
              )}
            </article>
          );
        })}
      </div>

      <div className="flex flex-wrap justify-center gap-2 pt-7">
        <ActionButton action="play" lang={lang} label={t(lang, "playNow")} onClick={onClose} />
        <ActionButton action="open" lang={lang} label={t(lang, "wiki")}
          iconKind="icon:wiki" iconSeed={hashSeed("wiki")} onClick={() => goTab("wiki")} />
        <ActionButton action="info" lang={lang} label={t(lang, "webVersion")}
          iconKind="icon:album" iconSeed={hashSeed("version")} onClick={() => goTab("version")} />
      </div>
    </div>
  );
}

function Wiki({ lang, s, cats, guides }: {
  lang: Lang;
  s: GameState;
  cats: Record<string, CatalogItem[]>;
  guides: CatalogItem[];
}) {
  const [query, setQuery] = useState("");
  const [cat, setCat] = useState<string>("guides");
  const [shown, setShown] = useState(90);
  const [detail, setDetail] = useState<{ cat: string; item: CatalogItem } | null>(null);

  const q = query.trim().toLowerCase();
  // Hledání prochází názvy, popisy i celý wiki detail každého prvku
  // (co dělá, jak funguje, získání, čísla, synergie) a systémy hry.
  const searchIndex = useMemo(() => {
    const all: { cat: string; item: CatalogItem; text: string }[] = [];
    for (const c of CATEGORIES) {
      for (const item of cats[c] ?? []) {
        all.push({ cat: c, item, text: wikiSearchText(c, item, cats) });
      }
    }
    for (const item of WIKI_SYSTEMS) {
      all.push({
        cat: WIKI_SYSTEM_CATEGORY, item,
        text: wikiSearchText(WIKI_SYSTEM_CATEGORY, item, cats),
      });
    }
    return all;
  }, [cats]);

  const items = useMemo(() => {
    if (q) {
      const tokens = q.split(/\s+/).filter(Boolean);
      return searchIndex
        .filter((entry) => tokens.every((token) => entry.text.includes(token)))
        .map(({ cat: itemCat, item }) => ({ cat: itemCat, item }));
    }
    if (cat === "guides") return guides.map((item) => ({ cat: "web", item }));
    if (cat === WIKI_SYSTEM_CATEGORY) {
      return WIKI_SYSTEMS.map((item) => ({ cat: WIKI_SYSTEM_CATEGORY, item }));
    }
    return (cats[cat] ?? []).map((item) => ({ cat, item }));
  }, [q, cat, cats, guides, searchIndex]);

  const categoryLabel = (c: string) => c === WIKI_SYSTEM_CATEGORY
    ? WIKI_SYSTEM_LABEL[lang]
    : lang === "cs" ? CATEGORY_LABELS[c]?.cs ?? c : CATEGORY_LABELS[c]?.en ?? c;

  const chips: { id: string; label: string; count: number }[] = [
    { id: "guides", label: t(lang, "wikiGuides"), count: guides.length },
    {
      id: WIKI_SYSTEM_CATEGORY, label: WIKI_SYSTEM_LABEL[lang],
      count: WIKI_SYSTEMS.length,
    },
    ...CATEGORIES.map((c) => ({
      id: c,
      label: categoryLabel(c),
      count: cats[c]?.length ?? 0,
    })),
  ];

  return (
    <div className="pt-4">
      <h2 className="text-[20px] font-black">{t(lang, "wiki")}</h2>
      <p className="pt-1 text-[12.5px] leading-relaxed text-[#93A7BA]">
        {lang === "cs"
          ? "Průvodce Jak hrát krok za krokem a podrobná wiki úplně každého prvku a systému hry – co dělá, jak funguje, jak ho získat, čísla a synergie. Data odpovídají aktuální hře včetně úprav z editoru."
          : "A step-by-step How to play guide and a detailed wiki of every game element and system – what it does, how it works, how to get it, numbers and synergies. Data matches the current game, editor changes included."}
      </p>
      <WikiGraphs s={s} lang={lang} />
      <label className="block pt-5">
        <span className="sr-only">{t(lang, "wikiSearch")}</span>
        <input
          type="search" value={query}
          placeholder={t(lang, "wikiSearch")}
          aria-label={t(lang, "wikiSearch")}
          className="min-h-[44px] w-full rounded-2xl border-2 border-[#3B536A] bg-[#0D1420] px-3 text-[14px] text-[#F3F6F8] placeholder:text-[#5D6C7A]"
          onChange={(e) => { setQuery(e.target.value); setShown(90); }}
        />
      </label>
      {!q && (<div className="flex flex-wrap gap-1.5 pt-3" role="group" aria-label={t(lang, "wiki")}>
        {chips.map((chip) => (
          <TipWrap key={chip.id} lang={lang} className="inline-flex" tip={{
            title: chip.label,
            body: lang === "cs" ? `${chip.count} záznamů. Klepnutí filtruje wiki na tuto kategorii.` : `${chip.count} entries. Tap filters the wiki to this category.`,
            statusLine: !q && cat === chip.id ? (lang === "cs" ? "Vybraná kategorie" : "Selected category") : undefined,
            statusTone: "ok",
          }}>
          <button type="button" aria-pressed={!q && cat === chip.id}
            className={`ui-btn flex min-h-[44px] items-center rounded-full border px-2.5 py-1 text-[11.5px] font-black ${
              !q && cat === chip.id
                ? "border-[#43DCC2] bg-[#173A3A] text-[#8FF0DC]"
                : "border-[#26384A] bg-[#131E2B] text-[#B8C5D1]"
            }`}
            onClick={() => { setCat(chip.id); setQuery(""); setShown(90); }}>
            {chip.label} <span className="pl-1 text-[#93A7BA]">{chip.count}</span>
          </button>
          </TipWrap>
        ))}
      </div>)}

      <p className="pt-3 text-[11.5px] font-bold text-[#93A7BA]" role="status">
        {items.length} {t(lang, "wikiResults")}
        {q ? ` · „${query.trim()}“` : ""}
      </p>
      {items.length === 0 ? (
        <p className="rounded-2xl border border-[#1A2939] bg-[#0D1420] px-4 py-6 text-center text-[13px] font-bold text-[#93A7BA]">
          {t(lang, "wikiEmpty")}
        </p>
      ) : (
        <div className="grid gap-2 pt-2 sm:grid-cols-2">
          {items.slice(0, shown).map(({ cat: itemCat, item }) => {
            const { body } = splitDesc(item, lang);
            return (
              <button key={itemCat + ":" + item.id} type="button"
                aria-label={lang === "cs" ? item.nameCs : item.nameEn}
                title={`${lang === "cs" ? item.nameCs : item.nameEn} · ${categoryLabel(itemCat)}`}
                className="ui-btn flex min-h-[44px] items-start gap-3 rounded-2xl border border-[#1A2939] bg-[#131E2B] p-3 text-left"
                onClick={() => setDetail({ cat: itemCat, item })}>
                <span className="rounded-xl bg-[#131E2B] p-1">
                  <PixelSprite kind={item.kind} seed={item.seed} size={40} alt="" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-[13.5px] font-black leading-snug">
                    {lang === "cs" ? item.nameCs : item.nameEn}
                  </span>
                  <span className="block pt-0.5 text-[10.5px] font-bold text-[#43DCC2]">
                    {categoryLabel(itemCat)}
                  </span>
                  {body && (
                    <span className="block pt-1 text-[12px] leading-snug text-[#93A7BA]">
                      {body.length > 150 ? body.slice(0, 150) + "…" : body}
                    </span>
                  )}
                </span>
              </button>
            );
          })}
        </div>
      )}
      {items.length > shown && (
        <div className="flex justify-center pt-4">
          <ActionButton action="next" lang={lang}
            label={`${lang === "cs" ? "Zobrazit další" : "Show more"} (${items.length - shown})`}
            onClick={() => setShown(shown + 90)} />
        </div>
      )}

      {detail && (() => {
        const info = wikiDetail(detail.cat, detail.item, cats);
        const item = detail.item;
        return (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 p-2 pb-safe sm:items-center"
          role="dialog" aria-modal="true"
          aria-label={lang === "cs" ? item.nameCs : item.nameEn}>
          <div className="panel-scroll max-h-[88dvh] w-full max-w-[560px] rounded-3xl border-2 border-[#3B536A] bg-[#131E2B] p-4">
            <div className="flex items-start gap-3">
              <span className="rounded-2xl bg-[#131E2B] p-1.5">
                <PixelSprite kind={item.kind} seed={item.seed} size={56} alt="" />
              </span>
              <div className="min-w-0 flex-1">
                <h3 className="text-[17px] font-black leading-snug">
                  {lang === "cs" ? item.nameCs : item.nameEn}
                </h3>
                <p className="text-[11px] font-bold text-[#43DCC2]">
                  {categoryLabel(detail.cat)}
                </p>
                <p className="text-[11px] font-bold text-[#93A7BA]">
                  {t(lang, "elementId")}: {item.id}
                </p>
              </div>
              <ActionButton action="close" lang={lang} ariaLabel={t(lang, "close")}
                onClick={() => setDetail(null)} />
            </div>
            <div className="space-y-3 pt-3">
              {info.sections.map((section) => (
                <section key={section.titleCs}>
                  <h4 className="text-[12px] font-black uppercase tracking-wide text-[#43DCC2]">
                    {lang === "cs" ? section.titleCs : section.titleEn}
                  </h4>
                  <p className="pt-1 text-[13.5px] leading-relaxed text-[#B8C5D1]">
                    {lang === "cs" ? section.bodyCs : section.bodyEn}
                  </p>
                </section>
              ))}
            </div>
            <div className="grid grid-cols-2 gap-2 pt-4">
              <div className="rounded-2xl bg-[#0D1420] px-3 py-2 text-center">
                <div className="text-[10.5px] font-bold leading-tight text-[#93A7BA]">
                  {lang === "cs" ? info.valueLabelCs : info.valueLabelEn}
                </div>
                <div className="text-[15px] font-black text-[#F2B84B]">{item.value}</div>
              </div>
              <div className="rounded-2xl bg-[#0D1420] px-3 py-2 text-center">
                <div className="text-[10.5px] font-bold leading-tight text-[#93A7BA]">
                  {lang === "cs" ? info.value2LabelCs : info.value2LabelEn}
                </div>
                <div className="text-[15px] font-black text-[#F2B84B]">{item.value2}</div>
              </div>
            </div>
          </div>
        </div>
        );
      })()}
    </div>
  );
}

function Records({ lang, s, backend, stats, statsError, recordDefs, mine, className, displayName, update, toast, refreshStats }: {
  lang: Lang;
  s: GameState;
  backend: SaveBackend;
  stats: WebStats | null;
  statsError: boolean;
  recordDefs: CatalogItem[];
  mine: ReturnType<typeof playerRecords>;
  className: (classId: string) => string;
  displayName: (heroName: string, classId: string) => string;
  update: (fn: (st: GameState) => void) => void;
  toast: (msg: string) => void;
  refreshStats: () => void;
}) {
  const [nameDraft, setNameDraft] = useState(s.records.heroName);
  const [busy, setBusy] = useState(false);
  const myValues: Record<string, number> = {
    towerBest: mine.towerBest, highestZone: mine.highestZone,
    bestLevel: mine.bestLevel, prestiges: mine.prestiges,
    eclipses: mine.eclipses, dawnbreaks: mine.dawnbreaks,
    kills: mine.kills, bossKills: mine.bossKills, playSec: mine.playSec,
    dailyBest: mine.dailyBest, bestCombo: mine.bestCombo,
    challengeWins: mine.challengeWins, expeditionsDone: mine.expeditionsDone,
    echoes: mine.echoes,
  };

  const submit = async () => {
    if (busy) return;
    setBusy(true);
    const name = nameDraft.trim().slice(0, 40);
    update((st) => { st.records.heroName = name; });
    if (backend.standalone) {
      // standalone (itch): jméno se uloží jen lokálně (1.0.1)
      toast(lang === "cs" ? "Jméno uloženo v tomto zařízení ✓" : "Name saved on this device ✓");
      setBusy(false);
      return;
    }
    try {
      await backend.submitRecord({ ...mine, heroName: name });
      toast(t(lang, "recordsSent"));
      refreshStats();
    } catch {
      toast(t(lang, "downloadFailed"));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="pt-4">
      <h2 className="text-[20px] font-black">{t(lang, "records")}</h2>

      {/* online ukazatel */}
      {backend.standalone ? (
        <p className="mt-3 rounded-2xl border border-[#3B536A] bg-[#131E2B] px-4 py-3 text-[12.5px] leading-relaxed text-[#B8C5D1]">
          {t(lang, "webStandaloneNote")}
        </p>
      ) : (
        <section className="mt-3 rounded-3xl border-2 border-[#1A2939] bg-[#131E2B] p-4"
          aria-label={t(lang, "onlinePlayers")}>
          <div className="flex flex-wrap items-center gap-3">
            <PixelSprite kind="icon:online" seed={hashSeed("online")} size={44} alt="" />
            <div>
              <div className="flex items-center gap-2 text-[22px] font-black leading-none">
                <span className={`inline-block h-3 w-3 rounded-full ${stats && stats.online > 0 ? "bg-[#62D6A4]" : "bg-[#5D6C7A]"}`} />
                {stats ? stats.online : "…"}
                <span className="text-[13px] font-bold text-[#93A7BA]">{t(lang, "onlineNow")}</span>
              </div>
              <div className="pt-1 text-[11.5px] font-bold text-[#93A7BA]">
                {stats
                  ? `${stats.totalHeroes} ${t(lang, "totalHeroes").toLowerCase()}`
                  : statsError
                    ? (lang === "cs" ? "Statistiky se nepodařilo načíst." : "Could not load statistics.")
                    : (lang === "cs" ? "Načítám živé statistiky…" : "Loading live statistics…")}
              </div>
            </div>
            {stats && (
              <div className="ml-auto flex flex-wrap gap-x-4 gap-y-1 text-[12px] font-bold text-[#B8C5D1]">
                <span>{fmt(stats.totals.kills)} {lang === "cs" ? "zabití komunity" : "community kills"}</span>
                <span>{fmt(stats.totals.prestiges)} prestige</span>
                <span>{lang === "cs" ? "nejvyšší patro" : "highest floor"} {stats.totals.towerBest}</span>
                <span>{fmtPlayTime(stats.totals.playSec, lang)} {lang === "cs" ? "hraní" : "played"}</span>
              </div>
            )}
          </div>
          {stats && stats.onlinePlayers.length > 0 && (
            <ul className="flex flex-wrap gap-1.5 pt-3" aria-label={t(lang, "onlinePlayers")}>
              {stats.onlinePlayers.map((p, i) => (
                <li key={i} className="flex items-center gap-1.5 rounded-full bg-[#131E2B] py-1 pl-1 pr-2.5 text-[11.5px] font-bold">
                  <PixelSprite kind={"class:" + (p.classId || "knight")} seed={hashSeed(p.classId || "knight")} size={20} alt="" />
                  {displayName(p.heroName, p.classId || "knight")}
                  <span className="text-[#93A7BA]">
                    {lang === "cs" ? "zóna" : "zone"} {p.zone}
                    {p.towerBest > 0 ? ` · ${lang === "cs" ? "věž" : "tower"} ${p.towerBest}` : ""}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>
      )}

      {/* jméno hrdiny + odeslání */}
      <section className="mt-3 rounded-3xl border-2 border-[#1A2939] bg-[#131E2B] p-4">
        <div className="flex items-center gap-3">
          <PixelSprite kind={"class:" + s.classId} seed={hashSeed(s.classId)} size={44} alt="" />
          <div className="min-w-0 flex-1">
            <div className="text-[15px] font-black leading-tight">
              {displayName(mine.heroName, s.classId)}
              <span className="pl-2 text-[11.5px] font-bold text-[#93A7BA]">
                {className(s.classId)}
                {s.difficulty === "hardcore" ? " · HC" : ""}
                {" · "}{t(lang, "since")} {new Date(mine.firstPlayedAt).toLocaleDateString(lang === "cs" ? "cs-CZ" : "en-GB")}
              </span>
            </div>
            <p className="pt-0.5 text-[11.5px] text-[#93A7BA]">{t(lang, "recordsAuto")}</p>
          </div>
        </div>
        <div className="flex flex-wrap items-end gap-2 pt-3">
          <label className="field-label min-w-[200px] flex-1">
            {t(lang, "heroName")}
            <input
              type="text" value={nameDraft} maxLength={40} className="!min-h-[44px]"
              placeholder={className(s.classId)}
              aria-label={t(lang, "heroName")}
              onChange={(e) => setNameDraft(e.target.value)}
            />
          </label>
          <ActionButton action={backend.standalone ? "confirm" : "claim"} lang={lang}
            label={backend.standalone
              ? (lang === "cs" ? "Uložit jméno" : "Save name")
              : t(lang, "submitRecords")}
            status={busy ? "cooldown" : undefined}
            disabled={busy} onClick={submit} />
        </div>
        <p className="pt-1.5 text-[11px] text-[#93A7BA]">{t(lang, "heroNameHint")}</p>
      </section>

      {/* moje rekordy */}
      <h3 className="pt-6 text-[16px] font-black">{t(lang, "yourRecords")}</h3>
      <div className="grid grid-cols-2 gap-2 pt-3 sm:grid-cols-3">
        {recordDefs.map((def) => {
          const id = def.id.replace(/^record-/, "");
          const value = myValues[id] ?? 0;
          return (
            <div key={def.id} className="flex items-center gap-2.5 rounded-2xl border border-[#1A2939] bg-[#0D1420] p-3">
              <PixelSprite kind={def.kind} seed={def.seed} size={36} alt="" />
              <div className="min-w-0">
                <div className="text-[16px] font-black leading-tight text-[#F2B84B]">
                  {recordValueText(id, value, lang)}
                </div>
                <div className="text-[10.5px] font-bold leading-tight text-[#93A7BA]">
                  {lang === "cs" ? def.nameCs : def.nameEn}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* žebříčky */}
      {!backend.standalone && (
        <>
          <h3 className="pt-7 text-[16px] font-black">
            {lang === "cs" ? "Žebříčky rekordů" : "Record leaderboards"}
          </h3>
          {!stats ? (
            <p className="pt-3 text-[12.5px] font-bold text-[#93A7BA]" role="status">
              {statsError
                ? (lang === "cs" ? "Žebříčky se nepodařilo načíst." : "Could not load leaderboards.")
                : (lang === "cs" ? "Načítám žebříčky…" : "Loading leaderboards…")}
            </p>
          ) : stats.totalHeroes === 0 ? (
            <p className="mt-3 rounded-2xl border border-[#1A2939] bg-[#0D1420] px-4 py-6 text-center text-[13px] font-bold text-[#93A7BA]">
              {t(lang, "leaderboardEmptyWeb")}
            </p>
          ) : (
            <div className="grid gap-3 pt-3 lg:grid-cols-2">
              {stats.leaderboards.map((board) => {
                const def = recordDefs.find((d) => d.id === "record-" + board.metric);
                return (
                  <section key={board.metric}
                    className="rounded-3xl border-2 border-[#1A2939] bg-[#131E2B] p-4"
                    aria-label={lang === "cs" ? def?.nameCs ?? board.metric : def?.nameEn ?? board.metric}>
                    <div className="flex items-center gap-2.5">
                      <PixelSprite kind={def?.kind ?? "icon:records"} seed={def?.seed ?? 1} size={34} alt="" />
                      <h4 className="text-[14.5px] font-black leading-tight">
                        {lang === "cs" ? def?.nameCs ?? board.metric : def?.nameEn ?? board.metric}
                      </h4>
                    </div>
                    <ol className="space-y-1 pt-3">
                      {board.entries.map((entry, i) => (
                        <li key={i}
                          className={`flex items-center gap-2 rounded-xl px-2 py-1.5 text-[12.5px] ${
                            i === 0 ? "bg-[#3a2a10] font-black" : "bg-[#131E2B]/60 font-bold"
                          }`}>
                          <span className={`w-6 shrink-0 text-center font-black ${i === 0 ? "text-[#F2B84B]" : "text-[#93A7BA]"}`}>
                            {i + 1}.
                          </span>
                          <PixelSprite kind={"class:" + (entry.classId || "knight")}
                            seed={hashSeed(entry.classId || "knight")} size={24} alt="" />
                          <span className="min-w-0 flex-1 truncate">
                            {displayName(entry.heroName, entry.classId || "knight")}
                            {entry.difficulty === "hardcore" && (
                              <span className="pl-1.5 rounded bg-[#5c2432] px-1 text-[9.5px] font-black text-[#F2A7B5]">HC</span>
                            )}
                            <span className="block text-[10.5px] font-bold text-[#93A7BA]">
                              {entry.heroName.trim()
                                ? className(entry.classId || "knight") + " · "
                                : ""}
                              {lang === "cs" ? "zóna" : "zone"} {entry.highestZone}/12
                              {" · "}{lang === "cs" ? "úroveň" : "level"} {entry.bestLevel}
                              {" · "}{entry.prestiges} prestige
                            </span>
                          </span>
                          <span className="shrink-0 text-[14px] font-black text-[#43DCC2]">
                            {recordValueText(board.metric, entry.value, lang)}
                          </span>
                        </li>
                      ))}
                    </ol>
                  </section>
                );
              })}
            </div>
          )}
        </>
      )}
    </div>
  );
}

function VersionTab({ lang, cats }: { lang: Lang; cats: Record<string, CatalogItem[]> }) {
  const [open, setOpen] = useState<string | null>("changelog-" + GAME_VERSION);
  return (
    <div className="pt-4">
      <h2 className="text-[20px] font-black">
        {t(lang, "version")} <span className="text-[#43DCC2]">{GAME_VERSION}</span>
      </h2>

      <h3 className="pt-5 text-[16px] font-black">{t(lang, "roadmap")}</h3>
      <div className="space-y-2 pt-3">
        {ROADMAP.map((entry) => {
          const cat = cats.roadmap?.find((i) => i.id === "roadmap-" + entry.version);
          const status = cat
            ? (cat.value >= 2 ? "done" : cat.value >= 1 ? "current" : "planned")
            : entry.status;
          const desc = lang === "cs" ? cat?.descCs : cat?.descEn;
          const items = desc
            ? desc.split("\n").map((l) => l.replace(/^•\s*/, "").trim()).filter(Boolean)
            : (lang === "cs" ? entry.itemsCs : entry.itemsEn);
          const isOpen = open === "roadmap-" + entry.version;
          return (
            <section key={entry.version}
              className={`rounded-2xl border-2 ${status === "current" ? "border-[#43DCC2] bg-[#173A3A]" : "border-[#1A2939] bg-[#131E2B]"}`}>
              <button type="button" aria-expanded={isOpen}
                aria-label={`${entry.version} – ${lang === "cs" ? entry.titleCs : entry.titleEn}`}
                className="ui-btn flex min-h-[44px] w-full items-center gap-3 p-3 text-left"
                onClick={() => setOpen(isOpen ? null : "roadmap-" + entry.version)}>
                <PixelSprite kind="icon:album" seed={cat?.seed ?? hashSeed(entry.version)} size={36} alt="" />
                <span className="min-w-0 flex-1">
                  <span className="block text-[14.5px] font-black leading-tight">
                    {entry.version} · {lang === "cs" ? entry.titleCs : entry.titleEn}
                  </span>
                  <span className="block text-[11px] font-bold text-[#93A7BA]">
                    {status === "done" ? "✓ " + t(lang, "roadmapDone")
                      : status === "current" ? "▶ " + t(lang, "roadmapCurrent")
                      : "○ " + t(lang, "roadmapPlanned")}
                  </span>
                </span>
                <span aria-hidden="true" className="font-black text-[#93A7BA]">{isOpen ? "▾" : "▸"}</span>
              </button>
              {isOpen && (
                <ul className="list-disc space-y-1 px-6 pb-3 text-[12.5px] leading-snug text-[#B8C5D1]">
                  {items.map((item) => <li key={item}>{item}</li>)}
                </ul>
              )}
            </section>
          );
        })}
      </div>

      <h3 className="pt-7 text-[16px] font-black">{t(lang, "changelog")}</h3>
      <div className="space-y-2 pt-3">
        {CHANGELOG.map((entry) => {
          const isOpen = open === "changelog-" + entry.version;
          return (
            <section key={entry.version} className="rounded-2xl border-2 border-[#1A2939] bg-[#131E2B]">
              <button type="button" aria-expanded={isOpen}
                aria-label={`${entry.version} – ${lang === "cs" ? entry.titleCs : entry.titleEn}`}
                className="ui-btn flex min-h-[44px] w-full items-center gap-3 p-3 text-left"
                onClick={() => setOpen(isOpen ? null : "changelog-" + entry.version)}>
                <span className={`text-[15px] font-black ${entry.version === GAME_VERSION ? "text-[#43DCC2]" : ""}`}>
                  {entry.version}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[12.5px] font-bold text-[#F2B84B]">
                    {lang === "cs" ? entry.titleCs : entry.titleEn}
                  </span>
                  <span className="block text-[11px] font-bold text-[#93A7BA]">{entry.date}</span>
                </span>
                <span aria-hidden="true" className="font-black text-[#93A7BA]">{isOpen ? "▾" : "▸"}</span>
              </button>
              {isOpen && (
                <ul className="list-disc space-y-1.5 px-6 pb-3 text-[12.5px] leading-snug text-[#B8C5D1]">
                  {(lang === "cs" ? entry.itemsCs : entry.itemsEn).map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              )}
            </section>
          );
        })}
      </div>
    </div>
  );
}
