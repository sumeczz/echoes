# Ozvěny – Nocturne Relics 2.9.0

Kompletní zdrojové soubory idle RPG hry **Ozvěny pixelového království**
ve verzi **2.9.0 „UI vrstva, čistý editor a parametry hry“**
(landscape-first, čeština + angličtina, žádný offline progres – postup
vzniká jen při zapnuté a aktivní hře).

Tento ZIP (`ozveny-nocturne-relics-2.9.0-zdrojove-soubory.zip`) obsahuje
celý zdrojový kód, herní data, dokumenty a grafické assety. Neobsahuje
`node_modules`, sestavené bundly (`dist/`), databázi ani žádný save /
uživatelská data a neobsahuje starší vydané balíčky pro itch.io
(ty jdou ze zdrojů kdykoliv znovu sestavit, viz níže).

## Struktura projektu

| Složka / soubor | Co obsahuje |
| --- | --- |
| `client/src/App.tsx` | Hlavní herní obrazovka (aréna, HUD, panely) |
| `client/src/game/` | Herní moduly: data a katalogy (`data.ts`, `*-defs.ts`), engine (`logic.ts`), panely, editor prvků, editovatelná UI vrstva (`ui-layout*`), dílna schopností, mapa světa a cennosti (`world.tsx`), chat, web/wiki, zvuk (`audio.ts`), pixelart sprity (`sprites.tsx`), verze a changelog (`version.ts`) |
| `client/src/theme.css` | Design system Nocturne Relics (tokeny, komponenty, stavy) |
| `client/src/assets/` | Cover hry a lokálně vložené fonty Sora + Inter (woff2, latin + latin-ext) |
| `client/index.html`, `client/build.mjs` | Vstupní HTML a sestavení klienta |
| `server/src/actions.ts` | Serverové akce: save, přítomnost online hráčů, rekordy, online chat |
| `server/src/schema.ts`, `drizzle/` | Databázové schéma a SQL migrace (saves, presence, records, chat) |
| `scripts/` | Generátory dokumentů a balíčkovací skripty (viz níže) |
| `docs/` | Kniha království – dokumentace všech herních systémů (49 MD souborů) |
| `release/parametry/` | Parametry hry – základ pro budoucí prvky |
| `release/grafika/` | Plán převodu na finální assety + závazné pravidlo PNG tilesetů 5×5 s prompty |
| `release/ikony/`, `release/schopnosti/`, `release/zvuky/` | Seznamy všech ikon, schopností a zvuků včetně promptů pro generátor |
| `release/pravidla/` | Závazná pravidla textu a layoutu |
| `release/kontrola/` | Kontrola implementace a propojení systémů |
| `release/stav/` | Popis stavu hry a návrhy dalších kroků |
| `release/screenshots-*/` | Screenshoty jednotlivých verzí |
| `release/ozveny-nocturne-relics-2.9.0-cover-630x500.png` | Cover pro itch.io (630×500) |
| `CHANGELOG.md`, `PLAN-1.0.md` | Historie verzí a plán hry |
| `space.json`, `AGENTS.md`, `DATA-PLAN.md` | Metadata Muse prostoru, ve kterém hra vznikla |

## Požadavky

- [Bun](https://bun.sh) 1.3.10 nebo novější (`packageManager` v `package.json`)
- Příkazy `zip` a `unzip` (jen pro balíčkovací skripty)

## Instalace a sestavení

```sh
bun install
bun run typecheck   # kontrola typů klienta i serveru
bun run build       # sestaví server (server/dist) a klienta (client/dist)
```

> **Poznámka k závislosti `@hatch/space-sdk`:** hra vznikla jako Muse
> prostor a `package.json` odkazuje SDK lokální cestou
> `file:/opt/hatch/skills/spaces/ts-runtime/dist/space-sdk.tgz`, která
> existuje jen v prostředí Muse. SDK dodává sestavení klienta
> (`@hatch/space-sdk/build` v `client/build.mjs`), React Query klienta a
> RPC klienta serverových akcí (`client/src/api.ts`, `client/src/main.tsx`)
> a definici serverových akcí (`server/src/actions.ts`). Mimo Muse je
> potřeba SDK nahradit vlastní implementací těchto tří rozhraní; samotná
> herní logika, data a UI na SDK nezávisí. Samostatná verze pro itch.io
> (níže) server vůbec nepoužívá – postup ukládá do `localStorage`
> prohlížeče a online chat/žebříčky v ní poctivě nejsou dostupné.

## Samostatný balíček pro itch.io

Po sestavení klienta (`bun run build`) vytvoří balíčkovací skript
statický balíček s `index.html` v kořenu, dokumentací a texty pro stránku
hry:

```sh
bun scripts/package-itch.mjs
# výstup: release/itch/ (rozbalený balíček)
#         release/ozveny-nocturne-relics-<verze>-itch.zip
#         release/ozveny-nocturne-relics-<verze>-cover-630x500.png
```

Verze v `package.json` musí odpovídat `GAME_VERSION`
v `client/src/game/version.ts`, jinak skript skončí chybou.

## Generátory dokumentů

Dokumenty v `release/` a `docs/` se generují ze skutečných dat hry,
neopisují se ručně:

```sh
bun scripts/generate-ability-list.mjs    # release/schopnosti/SEZNAM-SCHOPNOSTI.md
bun scripts/generate-icon-list.mjs       # release/ikony/SEZNAM-IKON.md
bun scripts/generate-sound-list.mjs      # release/zvuky/SEZNAM-ZVUKU.md
bun scripts/generate-parameters.mjs      # release/parametry/PARAMETRY-HRY.md
bun scripts/generate-tileset-prompts.mjs # release/grafika/TILESETY-PROMPTY.md
bun scripts/check-implementation.mjs     # release/kontrola/IMPLEMENTACE-A-PROPOJENI.md
```

## Tento ZIP znovu

```sh
bun scripts/package-source.mjs
# výstup: release/ozveny-nocturne-relics-<verze>-zdrojove-soubory.zip
```

Skript balí klient, server, migrace, skripty, dokumenty, assety a
screenshoty pod jednu kořenovou složku `ozveny-nocturne-relics-<verze>/`,
ověří povinné soubory a to, že v ZIPu není `node_modules`, `dist/`,
databáze ani save, a vypíše počet souborů, velikost a SHA-256.

## Data a save

- V Muse prostoru se postup ukládá serverovou akcí `saveState` do
  databáze prostoru (tabulka `saves`) a zároveň lokálně do
  `localStorage` jako záloha. Server dále drží přítomnost hráčů
  (`presence`), rekordy pro web hry (`records`) a zprávy online chatu
  (`chat_messages`) – schéma je v `server/src/schema.ts`, migrace
  v `drizzle/`.
- V samostatné verzi (itch.io) žádný server není: save je jen
  v `localStorage` prohlížeče daného hráče.
- Žádná z těchto dat nejsou součástí tohoto ZIPu.
# echoes
