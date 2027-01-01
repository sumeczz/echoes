# Prestige (Prestige)

> Ozvěny pixelového království (Echoes of the Pixel Kingdom) · verze 1.7.0 „Kniha království“ · čísla a vzorce jsou výchozí data verze; editor je může změnit. Rozcestník: [README.md](README.md).

## Účel

Prestige je první prestige vrstva a srdce hry: běh skončí, z hrdiny se stane ozvěna bojující po boku nového hrdiny a získáš střepy času do konstelace. Nový běh začíná s novou třídou a obtížností, ale s družinou, konstelací a všemi trvalými systémy.

## Odemknutí a ovládání

Prestige se odemkne dosažením zóny 5 a vyžaduje běhovou nejvyšší zónu aspoň 5 (porazit bosse zóny 5 v aktuálním běhu). V panelu Prestige vidíš zisk střepů času předem a volíš třídu a obtížnost nového běhu.

## Pravidla a fungování

- Resetuje se: úroveň a XP běhu, zlato, zóna a cyklus, combo level, talenty a vylepšení hrdiny za zlato. Nový hrdina dostane startovní kombinaci zbraň + gem zvolené třídy.
- Zůstává: ozvěny a nová ozvěna z běhu, konstelace, trvalá vylepšení z levelů, strom klikání a jiskry, inventář a výbava mimo startovní kombinaci, měny mimo zlato, mazlíčci, frakce, album, achievementy, editor i nastavení.
- Síla nové ozvěny = nejméně 20, jinak 40 % poškození zásahu v okamžiku prestige; aktivní je, pokud je v družině místo (nejvýše 4).

## Čísla a vzorce

- Střepy času = dolů((běhová zóna − 3)^1,8 × 3,5 + úroveň × 0,5 + bossové běhu × 0,25), na hardcore ×1,5. Pod běhovou zónou 5 je zisk 0.
- Zisk se počítá z aktuálního běhu, ne celoživotního maxima, aby nešlo prestige opakovat bez hraní nového běhu.

## Ceny a měny

Prestige stojí postup běhu a vydělává střepy času do konstelace a novou ozvěnu. Achievementy za prestige vyplácejí další střepy.

## Vazby na ostatní systémy

Ozvěny (ozveny.md), konstelace (konstelace-a-talenty.md), Zatmění po 10 prestige (zatmeni.md), combo reset (combo-klikani.md), trvalá vylepšení, která přežijí (trvala-vylepseni-a-level.md).

## Editor

Kategorie Balance (prestigeZone) a Odemykání (práh prestige). Vzorec zisku je v enginu, aby nešel rozbít jedním číslem.

## Budoucí rozšiřování

Nová prestige vrstva musí jasně říct, co resetuje a co zůstává, a nesmí mazat trvalá vylepšení, strom klikání ani album. Zisk se vždy počítá z aktuálního běhu nebo vrstvy, ne celoživotního maxima.

## Známá omezení

Prestige těsně po odemknutí dá málo střepů; hlubší běh do vyšších zón se vyplatí víc než rychlé opakování zóny 5. Výbava z minulého běhu zůstává v batohu, ale startovní kombinace určí třídu nového běhu.
