# Trvalá vylepšení a level-up (Permanent upgrades and level-up)

> Ozvěny pixelového království (Echoes of the Pixel Kingdom) · verze 1.7.0 „Kniha království“ · čísla a vzorce jsou výchozí data verze; editor je může změnit. Rozcestník: [README.md](README.md).

## Účel

Každý level-up hrdiny dá 1 bod trvalého vylepšení. Body se utrácejí do 6 trvalých vylepšení, která stackují a přežijí prestige, Zatmění i Rozbřesk – nikdy se neresetují. Je to pomalá, jistá progrese vedle běhových úrovní.

## Odemknutí a ovládání

První bod dostaneš na úrovni 2 běhu. Popup level-upu jde odložit a body utratit kdykoli v panelu Hrdiny; neutracené body ukazuje badge. Úroveň běhu roste XP ze zabití a resetuje se prestige.

## Pravidla a fungování

- XP na další úroveň roste exponenciálně; level-up vyléčí 15 % maximálních životů a úroveň běhu zvedá poškození i životy o 8 % za úroveň nad první a atributy o 0,25 bodu.
- Strop úrovně běhu je 200. Body trvalého vylepšení se získávají za každý dosažený level-up včetně více úrovní najednou.
- Trvalá vylepšení se sčítají do derived výpočtu a jejich součet ukazuje panel Hrdiny.

## Čísla a vzorce

| Trvalé vylepšení (Permanent upgrade) | Účinek za bod |
| --- | --- |
| Síla ozvěn (Echo Strength) | +0,8 % poškození za každý bod. Trvalé – přežije prestige, Zatmění i Rozbřesk a stackuje se. |
| Vitalita (Vitality) | +0,8 % maximálních životů za každý bod. Trvalé – přežije prestige, Zatmění i Rozbřesk a stackuje se. |
| Přesnost (Precision) | +0,15 procentního bodu šance na kritický zásah za každý bod. Trvalé a stackuje se (strop šance 85 %). |
| Divokost (Ferocity) | +1,5 % kritického poškození za každý bod (kritický násobič +0,015). Trvalé a stackuje se. |
| Štěstí (Fortune) | +1,2 % zlata za každý bod. Trvalé – přežije prestige, Zatmění i Rozbřesk a stackuje se. |
| Rychlé prsty (Quick Fingers) | +2 % clicker poškození a +0,5 % nabíjení comba za každý bod. Trvalé a stackuje se. |

- XP pro úroveň L = dolů(55 × 1,40^(L−1)). Poškození a životy běhu × (1 + (úroveň−1) × 8 %).

## Ceny a měny

Cena je 1 bod za úroveň vylepšení; body vznikají jen level-upy aktivním hraním. Respec trvalých vylepšení není – volba je trvalá jako vylepšení samo.

## Vazby na ostatní systémy

Statistiky ukazují součty (statistiky-hrdiny.md), prestige resetuje úroveň, ne body ani vylepšení (prestige.md), talenty jsou běhová obdoba (konstelace-a-talenty.md).

## Editor

Kategorie Trvalá vylepšení (hodnota za bod, u Rychlých prstů i hodnota 2 pro nabíjení comba) a Combo levely vedle nich.

## Budoucí rozšiřování

Nové trvalé vylepšení musí mít malý stackující účinek, který po stovkách bodů nerozbije balanc, a jasnou statistiku. Respec se nepřidává bez rozhodnutí, že trvalost není identita systému.

## Známá omezení

Body se hromadí pomalu a účinek jednoho bodu je malý záměrně; síla je v součtu přes mnoho běhů. Chybná volba nejde vrátit, proto popup i panel ukazují přesné číslo za bod.
