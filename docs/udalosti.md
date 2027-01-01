# Události (Events)

> Ozvěny pixelového království (Echoes of the Pixel Kingdom) · verze 1.7.0 „Kniha království“ · čísla a vzorce jsou výchozí data verze; editor je může změnit. Rozcestník: [README.md](README.md).

## Účel

Kalendář událostí dává hře týdenní rytmus: rotace Trh ozvěn, Lov elit, Dvojnásobný prach a Turnaj ozvěn plus sezónní bonus podle měsíce. Splnění týdenního cíle bodů dá odměnu včetně vejce mazlíčka.

## Odemknutí a ovládání

Události se odemknou dosažením zóny 2. Panel Událostí ukazuje aktivní týdenní a sezónní událost, body, cíl a kalendář dalších týdnů; odměnu vyzvedneš po splnění cíle.

## Pravidla a fungování

- Týdenní událost rotuje každé pondělí podle ISO týdne, stejně jako cíl a vyzvednutí. Nový týden body resetuje a odměna se zpětně nepřipisuje za nepřítomnost.
- Body: běžné zabití 1, elita 3, boss 5, patro věže 3, výzva 5, denní výzva podle zabití, dokončená expedice 5. Cíl je 60 bodů (editor: hodnota 2 události).
- Sezónní událost podle kalendářního měsíce přidává pasivní bonus do derived výpočtu.

## Čísla a vzorce

| Týdenní událost (Weekly event) | Účinek | Síla | Cíl bodů |
| --- | --- | --- | --- |
| Trh ozvěn (Echo Market) | Obchod a frakční obchod mají slevu 25 %. Denní výzva dává o polovinu víc zlata. | 0,25 | 60 |
| Lov elit (Elite Hunt) | Elity se objevují častěji (3., 5. a 8. zabití v zóně) a dávají dvojnásobnou reputaci i šanci na vejce. | 2 | 60 |
| Dvojnásobný prach (Double Dust) | Všechen prach ×2: rozebírání lootu, věž, denní výzva, expedice i váček v obchodě. | 2 | 60 |
| Turnaj ozvěn (Echo Tournament) | Věž ozvěn a výzvy ozvěn dávají o polovinu víc střepů ozvěn, ozvěny tam bijí o 20 % tvrději. | 1,5 | 60 |

| Sezónní událost (Seasonal event) | Měsíce | Účinek | Síla |
| --- | --- | --- | --- |
| Zimní slunovrat (Winter Solstice) | 12, 1, 2 | Dlouhé noci, hluboké ozvěny: +15 % zkušeností po celou zimu. | 0,15 |
| Jarní rozkvět (Spring Bloom) | 3, 4, 5 | Království kvete: +15 % zlata po celé jaro. | 0,15 |
| Letní slavnosti (Summer Festival) | 6, 7, 8 | Slavnosti a trhy: +8 % štěstí na loot po celé léto. | 0,08 |
| Podzimní sklizeň (Autumn Harvest) | 9, 10, 11 | Podzimní sklizeň comba: aktivní klepání nabíjí combo bar o 25 % rychleji po celý podzim. | 0,25 |

- Odměna za cíl: zlato 300 × 2,5^(nejvyšší zóna−1), prach 15 × nejvyšší zóna (× událost prachu), krystaly 1 + nejvyšší zóna/4 (dolů) a vejce mazlíčka z odemčených zón.

## Ceny a měny

Účast je zdarma; události mění ceny obchodu, zdroje prachu, reputaci, šance na vejce a odměny věže a výzev.

## Vazby na ostatní systémy

Obchod a frakce (obchod.md, frakce.md), elity a vejce (elity-mutace-specialni-bossove.md, mazlicci.md), věž a výzvy při turnaji (vez-ozven.md, vyzvy-ozven.md), denní výzva při trhu (denni-vyzva.md).

## Editor

Kategorie Události: síla účinku (hodnota) a cíl bodů (hodnota 2) týdenních i sezónních událostí.

## Budoucí rozšiřování

Nová týdenní událost vstupuje do rotace pondělků a musí mít cíl, odměnu a účinek na existující systém; sezónní událost musí pokrýt měsíce bez překryvu. Odměny za nepřítomnost se nepřidávají.

## Známá omezení

Události běží podle kalendáře zařízení; změna systémového času může týden posunout, ale odměna se vyplácí jen jednou za týdenní klíč.
