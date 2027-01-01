# Mazlíčci (Pets)

> Ozvěny pixelového království (Echoes of the Pixel Kingdom) · verze 1.7.0 „Kniha království“ · čísla a vzorce jsou výchozí data verze; editor je může změnit. Rozcestník: [README.md](README.md).

## Účel

Mazlíček je spolubojovník z vejce zóny: útočí vlastním timerem, má vlastní efekt a pasivní bonus podle úrovně. Aktivní je vždy jeden, takže volba mazlíčka je součást buildu.

## Odemknutí a ovládání

Mazlíčci se odemknou dosažením zóny 3. Vejce padá z bosse a elity příslušné zóny, z frakčního obchodu, událostí a expedic. V panelu Mazlíčci vejce vylíhneš, aktivního mazlíčka vybereš a vylepšuješ prachem.

## Pravidla a fungování

- Každá z 12 zón má jednoho mazlíčka. Šance na vejce z bosse je podle definice mazlíčka, z elity 40 % této šance; lov elit šanci z elit zdvojnásobuje.
- Aktivní mazlíček útočí na nepřítele vlastním intervalem; jeho poškození je podíl poškození hrdiny a roste s úrovní. Pasivka se sčítá do derived výpočtu podle statistiky mazlíčka.
- Mazlíček nebojuje ve výzvách ozvěn jako náhrada ozvěny a neplní combo bar.

## Čísla a vzorce

| Mazlíček (Pet) | Zóna | Podíl poškození hrdiny | Interval (s) | Pasivka za úroveň | Šance na vejce z bosse |
| --- | --- | --- | --- | --- | --- |
| Sluneční králík (Sun Rabbit) | 1 | 16 % | 2,8 | +3 % zlata za úroveň | 10 % |
| Houbáček (Little Shroom) | 2 | 17 % | 3,4 | +regenerace za úroveň | 10 % |
| Pouštní liška (Desert Fox) | 3 | 18 % | 2,6 | +1,5 % štěstí na loot za úroveň | 9 % |
| Ledový tučňák (Ice Penguin) | 4 | 19 % | 3,2 | +0,8 % kritické šance za úroveň | 9 % |
| Lávový salamandr (Lava Salamander) | 5 | 21 % | 3,6 | +2,5 % poškození za úroveň | 8 % |
| Bažinná žába (Swamp Frog) | 6 | 20 % | 3 | +5 % nabíjení comba za úroveň | 8 % |
| Oblačný ptáček (Cloud Bird) | 7 | 22 % | 2,9 | +3 % zkušeností za úroveň | 7 % |
| Krystalový netopýr (Crystal Bat) | 8 | 23 % | 2,7 | +3 % síly ozvěn za úroveň | 7 % |
| Kostěný kocour (Bone Cat) | 9 | 24 % | 3,1 | +3 % životů za úroveň | 6 % |
| Dráček (Wyrmling) | 10 | 27 % | 3,8 | +3,5 % poškození za úroveň | 6 % |
| Hvězdná medúza (Star Jellyfish) | 11 | 26 % | 3,5 | +6 % síly kliku za úroveň | 5 % |
| Ozvěnový vlk (Echo Wolf) | 12 | 30 % | 3,3 | +5 % síly ozvěn za úroveň | 5 % |

- Poškození mazlíčka = poškození hrdiny × podíl × (1 + (úroveň−1) × 12 %). Pasivka = hodnota za úroveň × úroveň. Cena úrovně v prachu = 20 × 1,55^(úroveň−1), zaokrouhleno dolů.

## Ceny a měny

Vylíhnutí je zdarma z vejce, vylepšování stojí prach. Vejce z frakčního obchodu stojí zlato podle hodnosti a nejvyšší zóny.

## Vazby na ostatní systémy

Zóny a vejce (zony.md, elity-mutace-specialni-bossove.md), frakční obchod (frakce.md), expedice a události jako zdroj vajec (expedice.md, udalosti.md), statistiky pasivky (statistiky-hrdiny.md).

## Editor

Kategorie Mazlíčci (podíl poškození a interval) a Vejce (šance na drop). Pasivka a její velikost jsou v definici mazlíčka.

## Budoucí rozšiřování

Nový mazlíček potřebuje zónu nebo zdroj vejce, útok, efekt, pasivku, asset a zvuk; pasivka musí být existující statistika nebo nový záznam ve statistikách.

## Známá omezení

Aktivní je jeden mazlíček; sbírka ostatních dává jen achievement a volbu buildu, ne součet pasivek. Vejce zóny padá jen z jejího bosse a elity, ne z běžných nepřátel.
