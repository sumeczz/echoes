// Samostatný web hry (1.1.0) pro sumecz.online: jedno statické HTML
// s přehledem všech funkcí, průvodcem Jak hrát, podrobnou wiki
// každého prvku a systému hry, návody a
// changelogem. Generuje se z dat hry (katalogy + changelog + plán),
// takže vždy odpovídá aktuální verzi. Živé online hráče a rekordy
// ukazuje web přímo ve hře (Muse verze) – statický web na to poctivě
// odkazuje, žádná falešná čísla.
import {
  CATEGORIES, CATEGORY_LABELS, CLASS_DEFS, defaultCatalogs,
  type CatalogItem,
} from "./data";
import { CHANGELOG, GAME_NAME_CS, GAME_NAME_EN, GAME_VERSION } from "./version";
import { ROADMAP } from "./roadmap";
import { FX_DEFS } from "./fx-defs";
import {
  WIKI_SYSTEMS, WIKI_SYSTEM_CATEGORY, WIKI_SYSTEM_LABEL,
  wikiDetail, wikiSearchText,
} from "./wiki-details";

function esc(text: string): string {
  return text
    .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function splitDesc(item: CatalogItem, lang: "cs" | "en") {
  const raw = lang === "cs" ? item.descCs : item.descEn;
  const lines = raw.split("\n").map((l) => l.trim()).filter(Boolean);
  return {
    body: lines.filter((l) => !l.startsWith("•")).join(" "),
    points: lines.filter((l) => l.startsWith("•")).map((l) => l.replace(/^•\s*/, "")),
  };
}

function detailHtml(
  cat: string,
  item: CatalogItem,
  cats: Record<string, CatalogItem[]>,
): string {
  const d = wikiDetail(cat, item, cats);
  const langHtml = (lang: "cs" | "en") => `<div data-lang="${lang}"${lang === "en" ? " hidden" : ""}>
      ${d.sections.map((section) => `<div class="detail-sec">
        <h4>${esc(lang === "cs" ? section.titleCs : section.titleEn)}</h4>
        <p>${esc(lang === "cs" ? section.bodyCs : section.bodyEn)}</p>
      </div>`).join("")}
      <p class="vals">${esc(lang === "cs" ? d.valueLabelCs : d.valueLabelEn)}: <b>${item.value}</b> · ${esc(lang === "cs" ? d.value2LabelCs : d.value2LabelEn)}: <b>${item.value2}</b></p>
    </div>`;
  return langHtml("cs") + langHtml("en");
}

export function websiteHtml(): string {
  const cats = defaultCatalogs();
  const web = [...(cats.web ?? [])].sort((a, b) => a.value - b.value);
  const hero = web.find((w) => w.value2 === 0);
  const features = web.filter((w) => w.value2 === 1);
  const guides = web.filter((w) => w.value2 === 2);
  const totalElements = CATEGORIES.reduce((sum, c) => sum + (cats[c]?.length ?? 0), 0) + WIKI_SYSTEMS.length;

  const featureCards = (lang: "cs" | "en") => features.map((f) => {
    const { body, points } = splitDesc(f, lang);
    return `<article class="card">
      <h3>${esc(lang === "cs" ? f.nameCs : f.nameEn)}</h3>
      <p>${esc(body)}</p>
      ${points.length ? `<ul>${points.map((p) => `<li>${esc(p)}</li>`).join("")}</ul>` : ""}
    </article>`;
  }).join("\n");

  const guideCards = (lang: "cs" | "en") => guides.map((g) => {
    const { body, points } = splitDesc(g, lang);
    return `<article class="card wiki-item" data-cat="guides"
      data-search="${esc(wikiSearchText("web", g, cats))}">
      <h3>${esc(lang === "cs" ? g.nameCs : g.nameEn)}</h3>
      <p>${esc(body)}</p>
      ${points.length ? `<ul>${points.map((p) => `<li>${esc(p)}</li>`).join("")}</ul>` : ""}
    </article>`;
  }).join("\n");

  const wikiEntries: { cat: string; item: CatalogItem }[] = [
    ...WIKI_SYSTEMS.map((item) => ({ cat: WIKI_SYSTEM_CATEGORY, item })),
    ...CATEGORIES.flatMap((cat) => (cats[cat] ?? []).map((item) => ({ cat, item }))),
  ];
  const wikiItems = wikiEntries.map(({ cat, item }) => {
    const label = cat === WIKI_SYSTEM_CATEGORY
      ? WIKI_SYSTEM_LABEL
      : CATEGORY_LABELS[cat] ?? { cs: cat, en: cat };
    return `<article class="card wiki-item" data-cat="${esc(cat)}"
      data-search="${esc((item.id + " " + label.cs + " " + label.en + " " + cat).toLowerCase())}">
      <h3><span data-lang="cs">${esc(item.nameCs)}</span><span data-lang="en" hidden>${esc(item.nameEn)}</span></h3>
      <p class="cat"><span data-lang="cs">${esc(label.cs)}</span><span data-lang="en" hidden>${esc(label.en)}</span> · ${esc(item.id)}</p>
      ${detailHtml(cat, item, cats)}
    </article>`;
  }).join("\n");

  const chips = [
    `<button type="button" class="chip active" data-filter="guides">Návody / Guides (${guides.length})</button>`,
    `<button type="button" class="chip" data-filter="${WIKI_SYSTEM_CATEGORY}">${WIKI_SYSTEM_LABEL.cs} / ${WIKI_SYSTEM_LABEL.en} (${WIKI_SYSTEMS.length})</button>`,
    `<button type="button" class="chip" data-filter="all">Vše / All (${totalElements})</button>`,
    ...CATEGORIES.map((cat) =>
      `<button type="button" class="chip" data-filter="${esc(cat)}">${esc(CATEGORY_LABELS[cat]?.cs ?? cat)} / ${esc(CATEGORY_LABELS[cat]?.en ?? cat)} (${cats[cat]?.length ?? 0})</button>`),
  ].join("\n");

  const changelog = CHANGELOG.map((entry) => `<section class="card">
    <h3>${esc(entry.version)} <span class="dim">${esc(entry.date)}</span></h3>
    <p class="gold" data-lang="cs">${esc(entry.titleCs)}</p>
    <p class="gold" data-lang="en" hidden>${esc(entry.titleEn)}</p>
    <ul data-lang="cs">${entry.itemsCs.map((i) => `<li>${esc(i)}</li>`).join("")}</ul>
    <ul data-lang="en" hidden>${entry.itemsEn.map((i) => `<li>${esc(i)}</li>`).join("")}</ul>
  </section>`).join("\n");

  const roadmap = ROADMAP.map((entry) => `<section class="card">
    <h3>${entry.status === "done" ? "✓" : entry.status === "current" ? "▶" : "○"} ${esc(entry.version)} · <span data-lang="cs">${esc(entry.titleCs)}</span><span data-lang="en" hidden>${esc(entry.titleEn)}</span></h3>
    <ul data-lang="cs">${entry.itemsCs.map((i) => `<li>${esc(i)}</li>`).join("")}</ul>
    <ul data-lang="en" hidden>${entry.itemsEn.map((i) => `<li>${esc(i)}</li>`).join("")}</ul>
  </section>`).join("\n");

  const heroCs = hero ? splitDesc(hero, "cs") : { body: "", points: [] as string[] };
  const heroEn = hero ? splitDesc(hero, "en") : { body: "", points: [] as string[] };

  return `<!doctype html>
<html lang="cs">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
<meta name="color-scheme" content="dark" />
<meta name="description" content="${esc(heroCs.body.slice(0, 300))}" />
<link rel="icon" href="data:," />
<title>${esc(GAME_NAME_CS)} / ${esc(GAME_NAME_EN)} – v${GAME_VERSION}</title>
<style>
  :root { color-scheme: dark; }
  * { box-sizing: border-box; }
  body { margin: 0; background: #080D14; color: #F3F6F8;
    font-family: system-ui, -apple-system, "Segoe UI", Roboto, sans-serif; }
  a { color: #43DCC2; }
  header.top { position: sticky; top: 0; z-index: 10; background: rgba(25,18,51,.96);
    border-bottom: 1px solid #1A2939; padding: 10px 14px;
    display: flex; align-items: center; gap: 10px; flex-wrap: wrap; }
  header.top .title { font-weight: 900; font-size: 15px; flex: 1; min-width: 180px; }
  header.top .title small { display: block; color: #93A7BA; font-size: 11px; }
  nav.tabs { display: flex; gap: 6px; flex-wrap: wrap; }
  button { font: inherit; cursor: pointer; }
  .tab, .chip { border: 2px solid #3B536A; background: #131E2B; color: #B8C5D1;
    border-radius: 999px; padding: 7px 13px; font-weight: 800; font-size: 12.5px; }
  .tab.active, .chip.active { border-color: #43DCC2; background: #173A3A; color: #8FF0DC; }
  .chip { border-width: 1px; padding: 5px 10px; font-size: 11.5px; }
  main { max-width: 980px; margin: 0 auto; padding: 14px 14px 48px; }
  .hero { position: relative; border: 2px solid #3B536A; border-radius: 24px; overflow: hidden; }
  .hero img { display: block; width: 100%; aspect-ratio: 5/4; object-fit: cover; }
  @media (min-width: 640px) { .hero img { aspect-ratio: 16/8; } }
  .hero .overlay { position: absolute; inset: auto 0 0 0; padding: 64px 18px 16px;
    background: linear-gradient(to top, #080D14, rgba(20,16,31,.78), transparent); }
  .hero h1 { margin: 0; font-size: clamp(26px, 5vw, 38px); line-height: 1.1;
    text-shadow: 0 2px 0 #080D14; }
  .hero .sub { color: #43DCC2; font-weight: 900; margin: 6px 0 0; }
  .badge { display: inline-block; background: rgba(0,0,0,.55); color: #F6D488;
    border-radius: 999px; padding: 4px 10px; font-size: 11.5px; font-weight: 900; margin-top: 10px; }
  .lead { max-width: 760px; margin: 18px auto 0; text-align: center;
    color: #B8C5D1; font-size: 15px; line-height: 1.6; }
  .points { display: flex; flex-wrap: wrap; gap: 6px; justify-content: center; margin-top: 12px; }
  .points span { border: 1px solid #3B536A; background: #131E2B; color: #8FF0DC;
    border-radius: 999px; padding: 4px 10px; font-size: 11.5px; font-weight: 700; }
  .strip { display: grid; grid-template-columns: repeat(4, 1fr); gap: 8px; margin-top: 20px; }
  .strip div { border: 1px solid #1A2939; background: #0D1420; border-radius: 16px;
    padding: 10px 6px; text-align: center; }
  .strip b { display: block; color: #F2B84B; font-size: 19px; }
  .strip span { color: #93A7BA; font-size: 10.5px; font-weight: 700; }
  h2 { font-size: 21px; margin: 30px 0 4px; }
  .hint { color: #93A7BA; font-size: 12.5px; line-height: 1.55; }
  .grid { display: grid; gap: 12px; margin-top: 14px; }
  @media (min-width: 640px) { .grid { grid-template-columns: 1fr 1fr; } }
  .card { border: 2px solid #1A2939; background: #131E2B; border-radius: 20px; padding: 16px; }
  .card h3 { margin: 0; font-size: 15.5px; line-height: 1.35; }
  .card p { color: #B8C5D1; font-size: 13px; line-height: 1.6; margin: 8px 0 0; }
  .card ul { margin: 10px 0 0; padding-left: 18px; color: #93A7BA;
    font-size: 12.5px; line-height: 1.55; }
  .card .cat { color: #43DCC2; font-size: 10.5px; font-weight: 800; margin-top: 4px; }
  .card .vals { color: #93A7BA; font-size: 11.5px; }
  .card .vals b { color: #F2B84B; }
  .detail-sec { margin-top: 10px; }
  .detail-sec h4 { margin: 0; color: #43DCC2; font-size: 11px;
    letter-spacing: .04em; text-transform: uppercase; }
  .detail-sec p { margin-top: 3px; }
  .gold { color: #F2B84B !important; font-weight: 800; }
  .dim { color: #93A7BA; font-size: 11px; }
  input[type="search"] { width: 100%; min-height: 46px; border-radius: 16px;
    border: 2px solid #3B536A; background: #0D1420; color: #F3F6F8;
    padding: 0 14px; font-size: 14px; margin-top: 12px; }
  .chips { display: flex; flex-wrap: wrap; gap: 6px; margin-top: 12px; }
  .note { border: 1px solid #3B536A; background: #131E2B; border-radius: 16px;
    padding: 14px 16px; color: #B8C5D1; font-size: 13px; line-height: 1.6; margin-top: 16px; }
  footer { border-top: 1px solid #1A2939; color: #93A7BA; font-size: 12px;
    text-align: center; padding: 20px 14px 34px; line-height: 1.7; }
  [hidden] { display: none !important; }
</style>
</head>
<body>
<header class="top">
  <div class="title">${esc(GAME_NAME_CS)} / ${esc(GAME_NAME_EN)}
    <small>v${GAME_VERSION} · Web a wiki / Website &amp; wiki</small></div>
  <nav class="tabs" aria-label="Web">
    <button type="button" class="tab active" data-tab="overview">Přehled / Overview</button>
    <button type="button" class="tab" data-tab="wiki">Wiki</button>
    <button type="button" class="tab" data-tab="records">Rekordy / Records</button>
    <button type="button" class="tab" data-tab="version">Verze a plán / Version &amp; plan</button>
    <button type="button" class="tab" id="langToggle" aria-label="CS/EN">CS</button>
  </nav>
</header>
<main>
  <section id="tab-overview">
    <div class="hero">
      <img src="cover.webp" alt="${esc(GAME_NAME_CS)}" />
      <div class="overlay">
        <h1><span data-lang="cs">${esc(GAME_NAME_CS)}</span><span data-lang="en" hidden>${esc(GAME_NAME_EN)}</span></h1>
        <p class="sub"><span data-lang="cs">${esc(hero?.nameCs ?? "")}</span><span data-lang="en" hidden>${esc(hero?.nameEn ?? "")}</span></p>
        <span class="badge">v${GAME_VERSION}</span>
      </div>
    </div>
    <p class="lead" data-lang="cs">${esc(heroCs.body)}</p>
    <p class="lead" data-lang="en" hidden>${esc(heroEn.body)}</p>
    <div class="points" data-lang="cs">${heroCs.points.map((p) => `<span>${esc(p)}</span>`).join("")}</div>
    <div class="points" data-lang="en" hidden>${heroEn.points.map((p) => `<span>${esc(p)}</span>`).join("")}</div>
    <div class="strip">
      <div><b>${CLASS_DEFS.length}</b><span>tříd hrdinů / hero classes</span></div>
      <div><b>48</b><span>kombinací zbraň + gem / weapon + gem combos</span></div>
      <div><b>${cats.zones?.length ?? 12}</b><span>zón s bossy / zones with bosses</span></div>
      <div><b>${cats.abilities?.length ?? 0}</b><span>schopností / abilities</span></div>
      <div><b>${FX_DEFS.length}</b><span>FX efektů / FX effects</span></div>
      <div><b>${CATEGORIES.length}</b><span>kategorií editoru / editor categories</span></div>
      <div><b>${totalElements}</b><span>prvků ve wiki / elements in the wiki</span></div>
      <div><b>3</b><span>prestige vrstvy / prestige layers</span></div>
    </div>
    <h2><span data-lang="cs">Všechny funkce hry</span><span data-lang="en" hidden>Every game feature</span></h2>
    <p class="hint"><span data-lang="cs">Detailní popis každého systému. Jednotlivé prvky najdeš ve wiki.</span><span data-lang="en" hidden>A detailed description of every system. Individual elements live in the wiki.</span></p>
    <div class="grid" data-lang="cs">${featureCards("cs")}</div>
    <div class="grid" data-lang="en" hidden>${featureCards("en")}</div>
  </section>

  <section id="tab-wiki" hidden>
    <h2>Wiki</h2>
    <p class="hint"><span data-lang="cs">Průvodce Jak hrát krok za krokem a podrobná wiki úplně každého prvku a systému hry – co dělá, jak funguje, jak ho získat, čísla a synergie.</span><span data-lang="en" hidden>A step-by-step How to play guide and a detailed wiki of every game element and system – what it does, how it works, how to get it, numbers and synergies.</span></p>
    <input type="search" id="wikiSearch" aria-label="Hledat ve wiki / Search the wiki"
      placeholder="Hledat ve wiki (třída, zóna, mazlíček, efekt…) / Search the wiki…" />
    <div class="chips">${chips}</div>
    <p class="hint" id="wikiCount" role="status"></p>
    <div class="grid" id="wikiGrid">
      <div data-lang="cs" style="display:contents">${guideCards("cs")}</div>
      <div data-lang="en" hidden style="display:contents">${guideCards("en")}</div>
      ${wikiItems}
    </div>
  </section>

  <section id="tab-records" hidden>
    <h2><span data-lang="cs">Rekordy a online hráči</span><span data-lang="en" hidden>Records and online players</span></h2>
    <div class="note">
      <p data-lang="cs">Živý ukazatel aktuálně online hráčů, rekordy (nejvyšší patro Věže ozvěn, zóna, úroveň, prestige, čas hraní a další) a žebříčky najdeš přímo ve hře: <b>Více → Web a wiki → Rekordy</b> (klávesa W). Hra tam posílá heartbeat přítomnosti a tvoje nejlepší výkony; ukládají se vždy jen nejlepší hodnoty. Tento statický web žádná čísla nevymýšlí.</p>
      <p data-lang="en" hidden>The live online-players indicator, records (highest Echo Tower floor, zone, level, prestiges, play time and more) and leaderboards live right in the game: <b>More → Website &amp; wiki → Records</b> (W key). The game sends a presence heartbeat and your best performances there; only the best values are kept. This static website invents no numbers.</p>
    </div>
    <div class="grid">
      ${(cats.records ?? []).map((r) => `<article class="card">
        <h3><span data-lang="cs">${esc(r.nameCs)}</span><span data-lang="en" hidden>${esc(r.nameEn)}</span></h3>
        <p data-lang="cs">${esc(r.descCs)}</p>
        <p data-lang="en" hidden>${esc(r.descEn)}</p>
      </article>`).join("\n")}
    </div>
  </section>

  <section id="tab-version" hidden>
    <h2><span data-lang="cs">Plán vývoje</span><span data-lang="en" hidden>Development plan</span></h2>
    <div class="grid">${roadmap}</div>
    <h2>Changelog</h2>
    <div class="grid">${changelog}</div>
  </section>
</main>
<footer>
  ${esc(GAME_NAME_CS)} / ${esc(GAME_NAME_EN)} · v${GAME_VERSION}<br />
  <span data-lang="cs">Idle RPG clicker, kde tvoje minulé běhy bojují po tvém boku jako ozvěny hrdiny.</span>
  <span data-lang="en" hidden>An idle RPG clicker where your past runs fight beside you as hero echoes.</span>
</footer>
<script>
  var lang = "cs";
  function setLang(next) {
    lang = next;
    document.documentElement.lang = lang;
    document.getElementById("langToggle").textContent = lang.toUpperCase();
    document.querySelectorAll("[data-lang]").forEach(function (el) {
      el.hidden = el.getAttribute("data-lang") !== lang;
    });
    applyWiki();
  }
  document.getElementById("langToggle").addEventListener("click", function () {
    setLang(lang === "cs" ? "en" : "cs");
  });
  document.querySelectorAll(".tab[data-tab]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      document.querySelectorAll(".tab[data-tab]").forEach(function (b) {
        b.classList.toggle("active", b === btn);
      });
      ["overview", "wiki", "records", "version"].forEach(function (id) {
        document.getElementById("tab-" + id).hidden = id !== btn.getAttribute("data-tab");
      });
      window.scrollTo(0, 0);
    });
  });
  var filter = "guides";
  function applyWiki() {
    var q = document.getElementById("wikiSearch").value.trim().toLowerCase();
    var shown = 0;
    document.querySelectorAll(".wiki-item").forEach(function (el) {
      var inLang = !el.closest("[data-lang]") ||
        el.closest("[data-lang]").getAttribute("data-lang") === lang;
      var haystack = ((el.getAttribute("data-search") || "") + " " +
        (el.textContent || "")).toLowerCase();
      var tokens = q.split(/\s+/).filter(Boolean);
      var ok = inLang && (q
        ? tokens.every(function (token) { return haystack.indexOf(token) !== -1; })
        : filter === "all" || el.getAttribute("data-cat") === filter);
      el.hidden = !ok;
      if (ok) shown++;
    });
    document.getElementById("wikiCount").textContent =
      shown + (lang === "cs" ? " výsledků" : " results");
  }
  document.getElementById("wikiSearch").addEventListener("input", applyWiki);
  document.querySelectorAll(".chip").forEach(function (chip) {
    chip.addEventListener("click", function () {
      filter = chip.getAttribute("data-filter");
      document.querySelectorAll(".chip").forEach(function (c) {
        c.classList.toggle("active", c === chip);
      });
      document.getElementById("wikiSearch").value = "";
      applyWiki();
    });
  });
  applyWiki();
</script>
</body>
</html>
`;
}
