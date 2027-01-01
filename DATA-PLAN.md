# Data Plan

## Context provenance
- `Zkus vytvořit sekundární verzi hry s novým grafickým designem podle nahraného dokumentu. Vše musí být přesně podle dokumentu ! Vytvoř pro tuto novou verzi vlastní prostor` (verbatim request)
- Parent handoff: fork celé hry Ozvěny pixelového království v1.7.0 (slug ozveny-pixeloveho-kralovstvi) do nového prostoru, originál neměnit, samostatný save, redesign přesně podle ~/workspace/user/files/ozveny_design_system_v2_nocturne_relics.md (1473 řádků, přečten celý), verze 2.0.0 „Nocturne Relics“, release zip + cover 630×500, nic nenahrávat, screenshoty klíčových obrazovek, akceptační checklist kap. 13 bod po bodu.
- Design dokument: paleta inkoustově modro-uhlíková (#080D14/#0D1420/#131E2B/#1A2939/#223448), text #F3F6F8/#B8C5D1/#8496A8, akcenty ember #F2B84B / echo #43DCC2 / arcane #A98AF4 / sky #75B9F2 / rose #EF7B91, stavové/elementové/měnové/vzácnostní barvy dle tabulek kap. 2; typografie Sora + Inter, tabulární čísla; shell fluidní do ~430 px vycentrovaný, ref 390×844, podpora 320–360; spacing krok 4, radius tokeny; komponenty kap. 5, stavy/animace kap. 9, dotyk min 44×44, hover/dlouhý stisk popisky, reduced motion, WCAG AA, stav nikdy jen barvou; ikonografie čistý pixel art, tvary skupin (předměty hranatý tile, UI zaoblený čtverec, HUD kruhový medailon, schopnosti kruh s dvojitým prstencem, strom klikání osmiúhelník); všech 45 obrazovek kap. 8; fáze A–F kap. 12.
- Herní logika/balance/ceny/počty (11 tříd, 20 statistik, 12 zón, 55 schopností), prestige/Zatmění/Rozbřesk, žádný offline progres, poctivé rekordy/online se nemění (kap. 0.2 dokumentu).

## Tested sources
### Originální hra (fork zdroj)
**Used by**: celý klient, server akce, migrace
**Test command**: `find ~/workspace/ts-spaces/ozveny-pixeloveho-kralovstvi/client/src -type f; wc -l client/src/App.tsx client/src/theme.css client/src/game/*.tsx` (30 662 řádků celkem; App.tsx 3664, panels.tsx 2859, sprites.tsx 1443, theme.css 521)
**Sample output**: client/src/game/* (data, logic, panels, editor, website, workshop…), server/src/actions.ts+schema.ts, drizzle 0001–0003 (saves/presence/records), assets cover-itch.png+cover.webp, docs/ 48 MD, release/ zipy+covery
**Processing**: kopie client/src, server/src, drizzle, docs do nového prostoru; app.db/blobs se NEkopírují (samostatný save, čerstvý start); vlastní space.json/icon zůstávají. Redesign: (1) skriptované přemapování UI hex barev na tokeny dokumentu napříč UI soubory (fialové povrchy→inkoustové, neon tyrkys→#43DCC2, zlato→#F2B84B atd.; pixelart subjekty v sprites.tsx se nemění, jen pozadí/rámečky dlaždic), (2) přepsaný theme.css s tokeny kap. 11, komponentovými styly kap. 5/9, (3) cílené úpravy kompozice obrazovek kap. 8 v App.tsx/panels.tsx/website.tsx/editor.tsx/workshop/click-tree/stats/action-ui, (4) verze 2.0.0 + changelog záznam.

### Fonty Sora + Inter (Google Fonts, OFL)
**Used by**: theme.css @font-face (lokální woff2 v client/src/assets/fonts/, latin + latin-ext pro českou diakritiku)
**Test command**: stažení přes fonts.googleapis.com css2 API při buildu, ověření souborů a diakritiky v auditu
**Processing**: lokální embed (funguje i v standalone itch zipu offline), fallback system-ui.

### Cover 630×500
**Used by**: release/ + assets
**Processing**: generovaný pixelart obrázek v Nocturne Relics stylu (media.image_gen, žádný text v obrázku – název doplní markup/kompozice), ověření rozměru, ořez na 630×500.

## Long-term data behavior
- **Refresh policy**: žádná; hra je lokální + server save/presence/records jako originál.
- **Growth**: save hráče v tomto prostoru samostatný (nová DB), migrace 0001–0003 z originálu.
- **Ordering/Time semantics**: beze změny proti originálu; žádný offline progres.

## Rejected approaches
- **Tried**: přepis hry od nuly podle dokumentu
  **Why rejected**: dokument kap. 0.2 zakazuje měnit mechaniky/balance/počty; fork + redesign zaručuje identickou logiku všech 45 obrazovek.
- **Tried**: kopie app.db originálu
  **Why rejected**: handoff výslovně žádá samostatný save v novém prostoru.

## Update 2.1.0 „Landscape First“ (2027-01-01)
- Nový zdroj: `~/workspace/user/files/ozveny_design_system_v2_1_landscape_first.md` (Design System v2.1, přečten celý) + uživatelův screenshot široké arény `~/workspace/user/media_library/image/image.png`. Nahrazuje v2.0 v orientaci/šířce: landscape-first 16:9 (16:10/3:2/21:9), shell přes celou šířku, čtyři pásma HUD/aréna/combo+schopnosti/navigace, portrait rotate overlay, breakpointy compact/standard/large/wide.
- Batoh: kategorie Vše/Zbraně/Zbroj a vybavení/Gemy/Materiály/Měny/Ostatní s počty, měny/materiály/vejce jako položky ikona+množství, duplicitní statistiky odstraněny (jen zjednodušený souhrn DPS/HP/klepnutí/síla výbavy), plných 20 statistik jen na panelu Hrdina.
- Postavy škálují s výškou viewportu (hrdina ~32 % výšky, nepřítel ×1,12, boss +25 % proti nepříteli, ozvěny ×0,6, mazlíček ×0,52).
- GPU shader: `client/src/game/arena-shader.tsx` WebGL fragment shader (paprsek, záře měsíce, mlha, jiskry v barvě zóny, vinětace), poloviční rozlišení max 960×540, ~30 fps, pauza s panelem/skrytým tabem, auto-snížení kvality, statický snímek pro reduced motion, fallback bez WebGL. Nahrazuje drahé CSS blur vrstvy mlhy/paprsku.
- Zvuky: `scripts/generate-sound-list.mjs` generuje `release/zvuky/SEZNAM-ZVUKU.md` z `audio-defs.ts` (139 SFX + 5 hudebních smyček + ambient, u každého použití v kódu, spouštěč, WebAudio zdroj, délka, anglický prompt pro AI generátor + 8 návrhů chybějících); balíček obsahuje `zvuky/SEZNAM-ZVUKU.md`.
- Release: `release/ozveny-nocturne-relics-2.1.0-itch.zip` + cover 630×500 + `release/screenshots-2.1.0/` (aréna landscape, portrait overlay, batoh kategorie/měny, Hrdina statistiky). Nic nenahráno. Mechaniky/balance/data/save beze změny.

## Update 2.2.0 „Krátce a jasně“ (2027-01-01)
- Závazná pravidla textu/layoutu v `release/pravidla/PRAVIDLA-TEXTU-A-LAYOUTU.md` (součást ZIPu): vzory WoW/Diablo (tooltip, inventář), Melvor Idle / Idle Heroes / AFK Arena (idle dlaždice ikona+úroveň+stav, cena v detailu), Hades/Genshin (landscape HUD minimum textu).
- Kódová pojistka `client/src/game/text-rules.ts` (`shortLine`, max 72 znaků) v každém tooltipu a popisu detailu; statistiky mají krátký účel (`shortCs/shortEn` v stats-defs), plné popisy zůstávají ve wiki/editoru; popisy schopností = ×násobek · CD · efekt jedním řádkem; návodné věty z UI odstraněny.
- Ceny/množství pryč z dlaždic a karet (`IconBtn`, `ActionButton` bez `full`/`showPrice`): jen stav (tečka/!/zámek/MAX), cena v tooltipu/dlouhém stisku/detailu s potvrzovacím CTA; výjimky hlavní CTA detailu, měny v horním HUD, řádek zdrojů v hlavičce panelu, počet kusů v batohu. Frakční obchod a kovárna už nekupují/neko­vají rovnou z dlaždice.
- Mechaniky/balance/data/save beze změny; balíček `release/ozveny-nocturne-relics-2.2.0-itch.zip` vč. pravidel a seznamu zvuků + cover; nic nenahráno.

## Update 2.3.0 „Malé panely, velký přehled“ (2027-01-01)
- Jednotný formát popisu schopnosti i předmětu (`detail-format.tsx`, `versus.ts`, `ability-stats.tsx`, rozšířený `TipContent` v `action-ui.tsx`): ikona+název+úroveň/vzácnost, min–max dmg (min bez kritu, max s kritem), cooldown/slot+síla, popis 1 věta, řádky vylepšení/affixů/efektů, štítky „Proti“ odvozené z efektu/affixů podle enginu. Platí v hoveru, detailu, dílně i wiki náhledu; pravidla doplněna v `release/pravidla/PRAVIDLA-TEXTU-A-LAYOUTU.md` §5–8.
- Malé panely: tooltip ≤300 px, detail ≤380 px (`DetailSheet`, `ItemDetail`, detail schopnosti v aréně), plné panely jen velké systémy. Detail předmětu: malá tlačítka Upgrade/Destroy/Sell/Překovat → navazující okno akce s cenou a potvrzením (`ItemDetailView`, `setItemDetail(item, view)`). Sell = zlato ve výši `salvageValue` (`sellValue` v logic.ts), ekonomika beze změny.
- Drag & drop: batoh drop plochy Kovárna/Spojit gemy/Rozebrat/Prodat + gem na gem (`mergeOneGemGroup` v logic.ts) + potvrzení destruktivních akcí; kovárna předmět na kovadlinu, crafting slot/kvalita na recept (`usePointerDrag`). Tap alternativa všude.
- Ikonka (i) `InfoButton`: hlavičky panelů (`panelInfoText` v App.tsx), statistiky (plný popis+ vzorec), schopnosti, detail předmětu, měny/materiály v batohu, sekce dílen.
- Dokument schopností `release/schopnosti/SEZNAM-SCHOPNOSTI.md` generovaný `scripts/generate-ability-list.mjs` z dat hry (44 třídních + 11 ultimátek + 25 typů dílny, min–max při zásahu 100/kritu ×2,2, CD, efekt, cíl, škálování, cena upgradu, vhodnost); součást ZIPu přes `scripts/package-itch.mjs`. Mechaniky/balance/data/save beze změny.

## Update 2.4.0 „Krásný popis, jednotné ikony“ (2027-01-01)
- Vizuální formát popisu podle náhledu v Dílně všude (`detail-format.tsx`: `RingIcon`, `CardMeta`, `EffectChip`, `StatTiles`; `ability-stats.tsx` meta ×násobek·CD·DPS, čip efektu, dlaždice statistik; `action-ui.tsx` tooltip meta/chip/tiles/ring): hover, detail arény/Hrdiny, ultimátka, výběr třídy, ozvěny, dílna (VFX kód odstraněn, přenos jako čitelná věta), detail předmětu (ovlivněné statistiky jako dlaždice v `stats-ui.tsx`).
- Ikony sjednoceny podle funkce/stylu; štítek Přežití má štít místo duplicitní obrany (`versus.ts`).
- Dokument `release/ikony/SEZNAM-IKON.md` generovaný `scripts/generate-icon-list.mjs` z definic hry (66 UI + 62 akcí + 20 statistik + 22 měn/požadavků + štítky, dílna, vzácnosti, sloty, třídy, zóny, stavy; funkce, použití, EN prompt; úplnost hlídaná proti sprites.tsx); součást ZIPu přes `scripts/package-itch.mjs`. Pravidla doplněna §9. Mechaniky/balance/data/save beze změny; balíček `release/ozveny-nocturne-relics-2.4.0-itch.zip`; nic nenahráno.

## Update 2.6.0 „Mapa světa, chat a Editor mód“ (2027-01-01)
- Panel Hrdina sjednocený: hlavička (postava, třída, DPS/HP, velké badge bodů), všech 20 statistik nahoře ve 4 sloupcích podle skupin (řádky ikona+název+hodnota), klik na statistiku otevře malý panel zdrojů (`stat-sources.ts`: předměty/buffy/schopnosti/talenty/souhvězdí…, řádky ikona+název+hodnota, součet/součin sedí s `derived()` – ověřeno testem, max. rel. chyba ~5e-16; dočasné buffy označené zvlášť). Sekce Vylepšení za zlato/Talenty/Trvalá vylepšení/Schopnosti ve stejném stylu ve sloupcích, dostupné body jako velký badge u nadpisu.
- Editor mód: tlačítko v HUD, banner, čárkované obrysy prvků s `data-editor`, klik na prvek otevře nastavení (`EditorSheet`); katalog ořezán jen na kategorie/pole, která engine reálně čte (gemy a další prázdné kategorie z editoru pryč, data pro wiki zůstávají). Rychlá změna assetu: 12 variant, jiný typ assetu s hledáním, nahrání vlastního obrázku (data URL v savu `assetOverrides`, max 40), okamžitý efekt, návrat na původní. Talentová hodnota nově z katalogu (výchozí +4 %/bod beze změny balance).
- Online chat: migrace `0004_chat_messages`, akce `chatList`/`chatSend` (historie 50, limit 240 znaků, cooldown 2 s, duplicita 60 s, ořez na 500 zpráv, počet online z presence), odpovědi vrací jen hash odesílatele (`senderId`), nikdy `playerKey`. Klient `chat.tsx`: popup, badge nepřečtených, polling 4 s otevřený / 15 s zavřený, jméno hrdiny; standalone balíček ukazuje vysvětlující offline stav, žádní falešní hráči.
- Spodní lišta: combo bar přesunut do kompaktního bloku vlevo (DPS, postup zóny, cíl, combo Lv ×násobič + tenký proužek) a DPS pillu v aréně; uprostřed větší schopnosti s celými názvy pod ikonami a čitelným cooldownem, vpravo aktivní buffy/debuffy s časem.
- Cennosti (`world.tsx`): vlevo seznam všech měn/materiálů ikona+název+množství, vpravo detail „Kde získat“/„Kde utratit“ podle skutečných zdrojů enginu; otevření klikem na měnu v HUD, z panelu Více i z mapy.
- Detail zóny: verdikt obtížnosti, dlaždice (postup, boss, elita, zlato/XP, loot), nepřátelé v lokaci s podíly spawnů ze `spawnParamsOf`, efekty/mutace a speciální nepřátelé, unikátní loot a materiál pásma, frakce, cestování/zámek s podmínkou.
- Mapa světa: pixelart cesta 12 zón (odemčená část tyrkysově, zámky s podmínkou, „JSI TADY“), tlačítko pokračování do další zóny, lokace (tržiště, aréna věže, kovárna, dílna, crafting, expedice, síně frakcí, souhvězdí, cennosti) se zámky, pod mapou detail vybrané zóny.
- Nové ikony `icon:chat/map/elite/mutation`, seznam ikon regenerován (70 UI). Balíček `release/ozveny-nocturne-relics-2.6.0-itch.zip` + cover + `release/screenshots-2.6.0/` (Hrdina, detail statistiky, editor mód/prvek, chat, cennosti, aréna, zóna, mapa). Mechaniky/balance/save beze změny kromě chatu, editoru a asset override v savu. Nic nenahráno.

## Update 2.7.0 „Jednoduše a jasně“ (2027-01-01)
- Popis schopností pevný formát všude: ikona+název, meta jen cooldown, 1 věta, čip efektu, přesně 4 dlaždice (Poškození min–max, Cooldown, Kritická šance jen výsledné %, Efekt/Cíl), každá jedna hodnota, text se zalomí celý. „Škálování“ pryč z běžného popisu; pod (i) `abilityInfoBody` každá informace na vlastním řádku („Sílu schopnosti určuje tvůj zásah. Inteligence ji dál zvyšuje.“ + rozpad kritu). Další úroveň/cena a štítky „Proti“ jen v detailu, ne v hoveru. Pravidla §11 v `release/pravidla/PRAVIDLA-TEXTU-A-LAYOUTU.md`.
- Combo Points: prahy Lv2 50 … Lv10 = 10 000 bodů (`progression-defs.COMBO_THRESHOLDS`), klepání 1 bod × bonusy nabíjení, po 4 s bez klepnutí decay 5 bodů/s (level i násobič klesají), jen aktivní čas, UI body + červený stav klesání, editor prahy (Combo levely) + grace/rychlost (Balance `comboGraceSec`/`comboDecayPerSec`), wiki sys-combo, save v20 migrace poměrně z levelu+postupu.
- Dokument `release/kontrola/IMPLEMENTACE-A-PROPOJENI.md` generovaný `scripts/check-implementation.mjs`: 12 automatických kontrol (combo prahy/decay, popis schopností, vzácnost, 58 katalogů/1 553 prvků čtených enginem, 31 panelů, 8 server akcí), mapa systémů data→engine→UI→editor→wiki→save, poctivé mezery. Součást ZIPu přes `scripts/package-itch.mjs`.
- Horní panely: vlevo blok cenností (klik = detail), vpravo UI skupina Mapa/Chat/Editor/Wiki/Web s popisky (Wiki otevírá WebsitePanel `initialTab="wiki"`), pod nimi samostatný herní pruh zóny s názvem, postupem k bossovi, mutací, událostmi/expedicemi/síněmi.
- Vzácnost: neutrální rámeček dlaždice všude (batoh/výbava/detail/tažení), rohový drahokam + tečky 1–5 v barvě vzácnosti (`RarityMark`), záře jen legendární zlatá/ozvěnové tyrkysová (`rarityGlow`), název vzácnosti + tečky v detailu, legenda pod (i)/katalog rarities/wiki, paprsek lootu podle vzácnosti (běžný bez paprsku).
- Balíček `release/ozveny-nocturne-relics-2.7.0-itch.zip` + cover + `release/screenshots-2.7.0/`. Nic nenahráno.

## Update 2.8.0 „Batoh na celou obrazovku a wiki s grafy“ (2027-01-01)
- Batoh: vlevo výbava + `HeroStatsMini` (všech 20 statistik ikona+hodnota), vpravo 64 slotů 8×8 po celé velikosti, obsazenost/kapacita nahoře, kategorie a drop plochy zachovány. Kapacita = Balance `bagCapacity` (64, editor) + `bagBonusSlots` pro budoucí upgrady; `addItemToBag` – plný batoh rozebere běžný loot na prach+úlomky s hláškou, legendární/ozvěnové/setové přetečou a nikdy nemizí. Save v21.
- Web/wiki aktualizované na aktuální systémy; wiki grafy `wiki-graphs.tsx` (XP, HP zón, Combo Points, ceny vylepšení, šance lootu a craftingu) počítané funkcemi enginu. Balíček `release/ozveny-nocturne-relics-2.8.0-itch.zip` + cover + screenshoty. Nic nenahráno.

## Update: dokument stavu hry (2027-01-01, bez změny verze)
- `release/stav/STAV-HRY-A-DALSI-KROKY.md`: aktuální stav 2.8.0 podle kódu/katalogů (58 kategorií/1 557 prvků, 31 panelů, 8 server akcí, kontrola implementace znovu spuštěna 17/17), historie 2.0.0–2.8.0 (2.5.0 neexistuje), všechny systémy, ověřené/neověřené, slabiny (zastaralá roadmapa 1.7.0/1.8.0, itch texty combo, docs/ z 1.7.0, procedurální grafika, syntetická hudba, bonus sloty bez zdroje) a návrhy dalších kroků podle přínosu/náročnosti vč. grafické sady, itch.io, Suno a online.
- Dokument přibalen do `release/ozveny-nocturne-relics-2.8.0-itch.zip` jako `stav/STAV-HRY-A-DALSI-KROKY.md` (72 souborů, herní bundle hash beze změny); `scripts/package-itch.mjs` složku `stav/` kopíruje a vyžaduje, `package.json` doplněno o `version: 2.8.0` (skript shodu verze ověřoval, pole chybělo). Hra, mechaniky i save v21 beze změny, nic nenahráno.

## Update 2.9.0 „UI vrstva, čistý editor a parametry hry“ (2027-01-01)
- UI/HUD editor vrstva: registr `client/src/game/ui-layout-defs.ts` (HUD bloky, aréna, ikony/texty, panely; nástroje a tlačítko Editor nejdou skrýt), panel `ui-layout.tsx` (výběr kliknutím i ze seznamu, tažení, resize úchytem/posuvníky/šipkami/+/−, popisek a popis CS/EN, skrytí, reset prvku/všeho, export/import JSON do náhledu), náhled nad hrou a uložení do savu až po **dvou potvrzeních** (1/2 souhrn, 2/2 zápis), zahození vrací uložené rozložení. Save v22 (`uiLayout`, migrace ze starších verzí bez změny postupu; opraveno natvrdo `s.v = 19` v sanitize).
- Editor prvků pročištěný: kategorie měn pryč (asset kliknutím v Editor módu + umístění v UI vrstvě), mrtvá pole skrytá (Balance activeProgressOnly, text/asset u balance/fx/music/sfx/spawnRules/abilityRules, per-item pole actionButtons), duplikace/mazání katalogu odstraněné, u každého prvku „Co změna udělá“. Nově engine čte z editoru práh prestige, počet prestige pro Zatmění a časový limit výzev ozvěn.
- Dokument parametrů `release/parametry/PARAMETRY-HRY.md` generovaný `scripts/generate-parameters.mjs` ze skutečných dat (hrdina/zbraně/fáze útoku/třídy/vzácnosti/gemy/unlockables, schopnosti/buffy/debuffy/dílna, nepřátelé/role/prefixy/affixy, zóny/lokace/bonusové části, postup 1–200 a Prestige/Zatmění/Rozbřesk, UI vrstva a editor, checklist; prompty pro generátor u základních prvků; orb a healer/support/buffer role označené jako návrh).
- Dokument převodu na finální assety `release/grafika/PREVOD-NA-FINALNI-ASSETY.md` (inventář ~650–800 kreseb, formáty/velikosti/pojmenování/složky, pipeline, asset registry/editor/fallback/výkon, fáze A–G, akceptace) a závazné pravidlo **PNG tilesetů 5×5** (25 dlaždic, 256×256, list 1280×1280, průhlednost, bez mezer/rámců/textů) v `release/grafika/TILESETY-PROMPTY.md` generovaném `scripts/generate-tileset-prompts.mjs` (24 tilesetů s hotovým anglickým promptem a přesným pořadím dlaždic).
- Balíček `release/ozveny-nocturne-relics-2.9.0-itch.zip` vč. parametry/ a grafika/ + cover + `release/screenshots-2.9.0/`. Kontrola implementace rozšířena na 21 kontrol. Mechaniky/balance beze změny kromě UI vrstvy, editoru a napojení tří editor hodnot na engine. Nic nenahráno.

## Update: kompletní ZIP se zdrojovými soubory 2.9.0 (2027-01-01, bez změny verze)
- `release/ozveny-nocturne-relics-2.9.0-zdrojove-soubory.zip`: kořenová složka `ozveny-nocturne-relics-2.9.0/` s celým klientem, serverem, migracemi, skripty, dokumenty (`docs/` + release dokumenty), assety, coverem a screenshoty všech verzí; bez `node_modules`, `dist/`, databáze, savu/uživatelských dat, auditů a starších itch ZIPů.
- Nový `README.md` v kořenu (struktura, instalace/sestavení přes Bun, standalone balíček pro itch.io, generátory dokumentů, poznámka o `@hatch/space-sdk` lokální cestě mimo Muse) a reprodukovatelný `scripts/package-source.mjs` (ověřuje povinné soubory i zákaz node_modules/dist/app.db v ZIPu, tiskne počet/velikost/SHA-256). `package.json` doplněno o `version: 2.9.0` (vyžaduje `scripts/package-itch.mjs`). Hra, mechaniky i save beze změny.
