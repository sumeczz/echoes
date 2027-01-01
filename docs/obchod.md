# Obchod (Shop)

> Ozvěny pixelového království (Echoes of the Pixel Kingdom) · verze 1.7.0 „Kniha království“ · čísla a vzorce jsou výchozí data verze; editor je může změnit. Rozcestník: [README.md](README.md).

## Účel

Obchod mění zlato běhu na truhlu lootu, prach, krystal, gem a střep ozvěn. Je to zkratka, ne hlavní zdroj: ceny škálují s nejvyšší dosaženou zónou, aby nešlo nakupovat levně v první zóně za zlato z pozdních zón.

## Odemknutí a ovládání

Obchod se odemkne dosažením zóny 2. Nabídky jsou malé ikonové akce s čipem ceny ve zlatě a hover / dlouhý stisk popiskem, co koupíš a kolik toho dostaneš.

## Pravidla a fungování

- Truhla dá náhodný předmět síly nejvyšší zóny, váček prachu množství podle nejvyšší zóny a události prachu, krystal a střep ozvěn po jednom kusu, gem náhodný gem, který se zbraní určuje třídu.
- Týdenní událost Trh ozvěn dává slevu 25 % na obchod i frakční obchod. Frakční obchod má vlastní nabídky podle hodnosti (frakce.md).

## Čísla a vzorce

| Nabídka (Offer) | Popis | Základ ceny (zlato, zóna 1) |
| --- | --- | --- |
| Truhla lootu (Loot chest) | Náhodný předmět síly tvé nejvyšší zóny. | 160 |
| Váček prachu (Pouch of dust) | Prach na vylepšování předmětů (+1 až +10). | 60 |
| Krystal (Crystal) | Krystal na překování affixů. | 220 |
| Gem do zbraně (Weapon gem) | Náhodný gem. Se zbraní určuje tvou třídu a sadu schopností. | 300 |
| Střep ozvěn (Echo shard) | Střep ozvěn na vylepšení ozvěny. Drahá zkratka. | 550 |

- Cena = základ × 2,5^(nejvyšší zóna−1), po slevě trhu × 0,75, nejméně 1 zlato. Váček prachu dá 10 × nejvyšší zóna prachu, při události dvojnásobného prachu dvakrát tolik.

## Ceny a měny

Platí se zlatem běhu, které se při prestige resetuje; nakoupené měny a předměty prestige přežijí.

## Vazby na ostatní systémy

Měny popisuje meny-a-materialy.md, události slevu (udalosti.md), frakce vlastní obchod (frakce.md), loot truhly (loot-a-vzacnost.md).

## Editor

Nabídky obchodu jsou v enginu (SHOP_OFFERS), síla slevy trhu v kategorii Události. Nová nabídka potřebuje akci, čip ceny a záznam zde.

## Budoucí rozšiřování

Nová nabídka nesmí prodávat prestige měny levněji, než je jejich herní zdroj; střep ozvěn v obchodě je záměrně drahá zkratka. Prodej za reálné peníze ve hře není a nepřidává se bez rozhodnutí majitele hry.

## Známá omezení

Obchod nemá denní rotaci ani slevové akce mimo týdenní trh; nabídka je stálá a ceny rostou jen s nejvyšší zónou.
