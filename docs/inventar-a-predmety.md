# Inventář a předměty (Inventory and items)

> Ozvěny pixelového království (Echoes of the Pixel Kingdom) · verze 1.7.0 „Kniha království“ · čísla a vzorce jsou výchozí data verze; editor je může změnit. Rozcestník: [README.md](README.md).

## Účel

Inventář je WoW-style správa výbavy: postava s nasazenými kusy ve slotech okolo, batoh s lootem, drag & drop i klepnutí, detail předmětu s přesně ovlivněnými statistikami a akce nad kusem (nasadit, zamknout, rozebrat, překovat, kovat). Stejný asset předmětu vidíš v batohu, na zemi při dropu i nasazený na postavě.

## Odemknutí a ovládání

Batoh se odemkne po prvním zabití. Předmět přetáhneš na slot postavy nebo klepneš pro detail a nasazení; pravé tlačítko / dlouhý stisk otevře detail. V detailu jsou malé ikonové akce podle funkce s hover / dlouhý stisk popiskem a cenou jako čip požadavku.

## Pravidla a fungování

- 10 slotů: Zbraň, Gem do zbraně, Štít / kniha, Helma, Zbroj, Plášť, Rukavice, Boty, Prsten, Amulet. Zbraň, gem, prsten, amulet a rukavice dávají poškození podle síly kusu, ostatní sloty životy (síla × 6,5) a atributy podle slotu.
- Detail předmětu ukazuje ovlivněné statistiky s ikonami a zdrojem příspěvku (základ slotu, affix, gem, unikátní efekt, ozvěnová vzácnost), setové a legendární bonusy zvlášť a porovnání celkových statistik před/po nasazení.
- Zamknutý předmět se nerozebere hromadnou akcí. Rozebrání dá prach a úlomky pásma zóny původu. Překování za krystaly přehodí affixy; jeden affix jde zamknout za +1 krystal navíc. Kování v kovárně zvedá +N (kovarna.md).
- Síla kusu roste s vylepšením +N o 12 % za úroveň; ozvěnová vzácnost přidává +25 % síly jako poškození a unikátní efekt.

## Čísla a vzorce

| Slot (Slot) | Základních variant | Co dává základ slotu |
| --- | --- | --- |
| Zbraň (Weapon) | 6 | poškození × faktor intervalu zbraně + atribut druhu zbraně |
| Gem do zbraně (Weapon gem) | 8 | poškození podle síly + atribut slotu |
| Štít / kniha (Shield / book) | 4 | životy síla × 6,5 + atributy slotu |
| Helma (Helm) | 4 | životy síla × 6,5 + atributy slotu |
| Zbroj (Armor) | 4 | životy síla × 6,5 + atributy slotu |
| Plášť (Cloak) | 4 | životy síla × 6,5 + atributy slotu |
| Rukavice (Gloves) | 3 | poškození podle síly + atribut slotu |
| Boty (Boots) | 3 | životy síla × 6,5 + atributy slotu |
| Prsten (Ring) | 3 | poškození podle síly + atribut slotu |
| Amulet (Amulet) | 3 | poškození podle síly + atribut slotu |

- Prach z rozebrání = nejméně 1, jinak (3 + zóna původu × 2,2) × násobič vzácnosti^1,4 × (1 + plus × 0,6). Úlomky z rozebrání = 1 + bonus vzácnosti (vzácné +1, epické +2, legendární +3, ozvěnové +4) + plus/3, v pásmu zóny původu.
- Cena překování v krystalech podle vzácnosti: běžné 1, vzácné 2, epické 3, legendární 5, ozvěnové 7; zamknutý affix +1.

## Ceny a měny

Rozebrání vydělává prach a úlomky, překování stojí krystaly, kování prach, úlomky a volitelně krystaly ochrany. Nasazení a zamknutí jsou zdarma.

## Vazby na ostatní systémy

Loot předměty dodává (loot-a-vzacnost.md), affixy, sety a legendárky je tvarují (affixy-sety-legendarky.md), kovárna a crafting je vylepšují a vyrábějí (kovarna.md, crafting.md), statistiky ukazují dopad (statistiky-hrdiny.md).

## Editor

Kategorie Předměty (základní varianty slotů), Affixy, Vzácnosti, Loot, Sety, Legendární zbraně a Akční tlačítka. Vzhled kusu určuje seed a grafický manuál.

## Budoucí rozšiřování

Nový slot potřebuje základ statistiky, affixy podle slotu, asset ve všech třech podobách (batoh, země, postava), místo v postavě inventáře a záznam v tomto dokumentu. Akce nad předmětem musí mít ikonové tlačítko a čip ceny.

## Známá omezení

Batoh nemá tvrdý limit kusů v enginu; přehlednost drží řazení a filtry UI, ne kapacita. Porovnání před/po počítá celkové statistiky, ne pocit z rotace schopností po změně třídy zbraní a gemem.
