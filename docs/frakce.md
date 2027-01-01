# Frakce (Factions)

> Ozvěny pixelového království (Echoes of the Pixel Kingdom) · verze 1.7.0 „Kniha království“ · čísla a vzorce jsou výchozí data verze; editor je může změnit. Rozcestník: [README.md](README.md).

## Účel

Každá z 12 zón má vlastní frakci. Zabíjení v zóně buduje reputaci, hodnost dává bonus poškození a zlata v té zóně a odemyká nabídky frakčního obchodu včetně vejce mazlíčka zóny a legendární truhly.

## Odemknutí a ovládání

Frakce se odemknou dosažením zóny 2. Panel Frakce ukazuje reputaci, hodnost a obchod každé frakce; povýšení hodnosti se ohlásí v aréně a nejvyšší hodnost dá titul Legenda frakce.

## Pravidla a fungování

- Reputace: běžný nepřítel +1, elita +5 (při lovu elit ×2), boss +15, vždy frakci aktuální zóny. Reputace se nikdy neresetuje prestige vrstvami.
- Bonus hodnosti platí jen v zóně frakce: hodnost × 2 % poškození a zlata (editor: hodnota 2 frakce).
- Frakční obchod: nabídky podle hodnosti, ceny škálují s nejvyšší zónou a platí na ně sleva trhu událostí.

## Čísla a vzorce

| Hodnost (Rank) | Potřebná reputace |
| --- | --- |
| 0. Cizinec (Stranger) | 0 |
| 1. Známý (Known) | 50 |
| 2. Přítel (Friend) | 150 |
| 3. Šampion (Champion) | 400 |
| 4. Legenda (Legend) | 1000 |

| Zóna | Frakce (Faction) |
| --- | --- |
| 1. Louky úsvitu | Strážci úsvitu (Dawn Wardens) |
| 2. Houbový les | Houbový kruh (Shroom Circle) |
| 3. Písečné ruiny | Kopáči ruin (Ruin Diggers) |
| 4. Ledové jeskyně | Ledoví kováři (Ice Smiths) |
| 5. Lávové doly | Horníci popela (Ash Miners) |
| 6. Bažiny stínů | Bažinní vědmy (Swamp Seers) |
| 7. Nebeské ostrovy | Nebeská pošta (Sky Post) |
| 8. Krystalové hlubiny | Krystaloví zpěváci (Crystal Singers) |
| 9. Nemrtvé pole | Hrobníci ticha (Silent Gravediggers) |
| 10. Dračí hřbet | Dračí jezdci (Dragon Riders) |
| 11. Hvězdná prázdnota | Hvězdní kartografové (Star Cartographers) |
| 12. Srdce ozvěn | Sbor první ozvěny (Choir of the First Echo) |

| Nabídka (Offer) | Od hodnosti | Základ ceny (zlato, zóna 1) | Popis |
| --- | --- | --- | --- |
| Frakční váček prachu (Faction dust pouch) | 1 | 40 | Prach od frakce, levnější než v obchodě. |
| Frakční krystal (Faction crystal) | 2 | 150 | Krystal na překování affixů od přátel zóny. |
| Vejce mazlíčka zóny (Zone pet egg) | 3 | 400 | Vejce mazlíčka této zóny. Vylíhne se v panelu Mazlíčci. |
| Frakční truhla legend (Faction legend chest) | 4 | 900 | Legendární předmět síly tvé nejvyšší zóny. |

- Cena nabídky = základ × 2,5^(nejvyšší zóna−1) × sleva trhu, nejméně 1 zlato.

## Ceny a měny

Frakční obchod stojí zlato; reputace se kupovat nedá, jen získává bojem v zóně.

## Vazby na ostatní systémy

Zóny určují frakci (zony.md), událost lov elit reputaci zdvojnásobuje (udalosti.md), vejce z obchodu líhne mazlíčka zóny (mazlicci.md), legendární mise počítá celkovou reputaci (affixy-sety-legendarky.md).

## Editor

Kategorie Frakce (reputace za zabití a bonus za hodnost) a Nabídky frakcí (ceny). Prahy hodností jsou v definici frakcí.

## Budoucí rozšiřování

Nová zóna dostane vlastní frakci, mazlíčka a nabídky; nová hodnost musí mít práh, bonus a odemčenou nabídku, jinak se nepřidává.

## Známá omezení

Bonus frakce platí jen v její zóně, takže farmení jedné zóny nepomůže bossovi jiné zóny jinak než lootem a reputací do misí a achievementů.
