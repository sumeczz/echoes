# Kniha království (Echoes of the Pixel Kingdom documentation)

> Ozvěny pixelového království (Echoes of the Pixel Kingdom) · verze 1.7.0 · vlastní MD dokument pro každý herní systém a prvek.

Kniha království podrobně vysvětluje kompletní fungování každého systému a prvku hry: účel, odemknutí, ovládání, přesná pravidla, čísla a vzorce, ceny a měny, vazby na ostatní systémy, parametry editoru, pravidla pro budoucí rozšiřování a známá omezení. Dokumentů je 48 plus tento rozcestník. Tabulky prvků se generují z dat hry (scripts/generate-docs.ts), takže čísla sedí s výchozími daty verze 1.7.0; úpravy v editoru mohou hodnoty změnit. Stejný obsah stručně CS/EN je ve vnitroherním webu a wiki (Více → Web a wiki).

## Boj

- [Boj a aréna](boj-a-arena.md) (Combat and the arena)
- [Combo klikání](combo-klikani.md) (Combo tapping)
- [Strom vylepšení klikání](strom-klikani.md) (Click Upgrade Tree)
- [Obtížnosti a smrt](obtiznosti-a-smrt.md) (Difficulties and death)

## Schopnosti

- [Schopnosti](schopnosti.md) (Abilities)
- [Pravidla schopností](pravidla-schopnosti.md) (Ability rules)
- [25 základních typů schopností](typy-schopnosti.md) (25 base ability types)
- [Dílna schopností](dilna-schopnosti.md) (Ability Workshop)
- [Ultimátka](ultimatka.md) (Ultimate)

## Postava a družina

- [Ozvěny hrdiny](ozveny.md) (Hero echoes)
- [Třídy, zbraně a gemy](tridy-zbrane-gemy.md) (Classes, weapons and gems)
- [Statistiky hrdiny](statistiky-hrdiny.md) (Hero statistics)

## Předměty

- [Inventář a předměty](inventar-a-predmety.md) (Inventory and items)
- [Loot a vzácnost](loot-a-vzacnost.md) (Loot and rarity)
- [Affixy, sety a legendární zbraně](affixy-sety-legendarky.md) (Affixes, sets and legendary weapons)
- [Kovárna](kovarna.md) (Forge)
- [Crafting](crafting.md) (Crafting)

## Ekonomika

- [Obchod](obchod.md) (Shop)
- [Frakce](frakce.md) (Factions)
- [Měny a materiály](meny-a-materialy.md) (Currencies and materials)

## Svět

- [Zóny](zony.md) (Zones)
- [Spawnování nepřátel](spawnovani-nepratel.md) (Enemy spawning)
- [Elity, mutace, speciální nepřátelé a bossové](elity-mutace-specialni-bossove.md) (Elites, mutations, special enemies and bosses)

## Progrese

- [Prestige](prestige.md) (Prestige)
- [Zatmění](zatmeni.md) (Eclipse)
- [Rozbřesk a strom úsvitu](rozbresk.md) (Daybreak and the Dawn Tree)
- [Konstelace a talenty](konstelace-a-talenty.md) (Constellation and talents)
- [Trvalá vylepšení a level-up](trvala-vylepseni-a-level.md) (Permanent upgrades and level-up)
- [Vylepšení hrdiny a schopností za zlato](vylepseni-hrdiny-za-zlato.md) (Hero and ability gold upgrades)

## Výzvy

- [Věž ozvěn](vez-ozven.md) (Echo Tower)
- [Výzvy ozvěn](vyzvy-ozven.md) (Echo challenges)
- [Expedice ozvěn](expedice.md) (Echo expeditions)
- [Denní výzva](denni-vyzva.md) (Daily challenge)

## Živý svět

- [Události](udalosti.md) (Events)
- [Mazlíčci](mazlicci.md) (Pets)

## Meta

- [Achievementy, tituly a album](achievementy-tituly-album.md) (Achievements, titles and album)
- [Editor](editor.md) (Editor)
- [Grafický manuál assetů](graficky-manual-assetu.md) (Graphics asset manual)
- [Tlačítka, požadavky a status popisky](tlacitka-pozadavky-popisky.md) (Buttons, requirements and status tooltips)
- [Responzivita a UI](responzivita-a-ui.md) (Responsiveness and UI)
- [Zvuk a hudba](zvuk-a-hudba.md) (Sound and music)
- [Efekty (FX)](efekty-fx.md) (Effects (FX))
- [Save, migrace a aktivní čas](save-migrace-aktivni-cas.md) (Save, migrations and active time)
- [Web hry, wiki a rekordy](web-wiki-rekordy.md) (Game website, wiki and records)
- [Verze, changelog a plán](verze-changelog-roadmapa.md) (Version, changelog and roadmap)
- [Tutoriál a odemykání](tutorial-a-odemykani.md) (Tutorial and unlocks)
- [Tvorba postavy a generátor hrdiny](tvorba-postavy.md) (Character creation and hero generator)
- [Ovládání, nastavení a přístupnost](ovladani-nastaveni-pristupnost.md) (Controls, settings and accessibility)

## Systémy, které ve hře nejsou

Tyto systémy hra vědomě nemá, proto pro ně dokument neexistuje:

- PvP a souboje hráč proti hráči – boj je proti nepřátelům, bossům a výzvám.
- Guildy, klany a společné pokladnice.
- Volný pohyb po mapě a open world – boj probíhá v aréně zóny, postup je po zónách.
- Questový systém s NPC dialogy – cíle dávají zóny, výzvy, události a achievementy.
- Počasí a střídání dne a noci jako herní systém – aréna má živé efekty podle zóny, ne počasí.
- Housing a vlastní dům.
- Rybaření a další sběratelské minihry mimo boj.
- Offline progres – progres jen při zapnuté a aktivní hře v popředí (viz [save-migrace-aktivni-cas.md](save-migrace-aktivni-cas.md)).
- Nákupy za reálné peníze – žádná měna se nekupuje.
- Sdílený multiplayer svět – hráči sdílejí jen rekordy, žebříčky a online indikátor (viz [web-wiki-rekordy.md](web-wiki-rekordy.md)).

## Jak dokumentaci udržovat

Při změně systému uprav prose v scripts/generate-docs.ts a spusť bun run docs; tabulky se přegenerují z dat. Nový systém potřebuje vlastní dokument, kapitolu wiki CS/EN a záznam v tomto rozcestníku. Dokumentace, která popisuje staré chování, je chyba verze.
