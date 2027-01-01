# Vylepšení hrdiny a schopností za zlato (Hero and ability gold upgrades)

> Ozvěny pixelového království (Echoes of the Pixel Kingdom) · verze 1.7.0 „Kniha království“ · čísla a vzorce jsou výchozí data verze; editor je může změnit. Rozcestník: [README.md](README.md).

## Účel

Zlato běhu se mění na přímou sílu: vylepšení poškození, životů a síly kliku hrdiny a úrovně jednotlivých schopností a ultimátky. Bez vylepšování bossové nepadnou – je to hlavní běhový sink zlata vedle obchodu.

## Odemknutí a ovládání

Vylepšení hrdiny se odemkne na úrovni 2 běhu v panelu Hrdiny. Každé vylepšení je malé ikonové tlačítko s čipem ceny ve zlatě a popiskem účinku a další úrovně.

## Pravidla a fungování

- Vylepšení poškození: +15 % poškození za úroveň. Životy: +20 % maximálních životů za úroveň. Síla kliku: +25 % clicker poškození za úroveň. Všechna se resetují prestige.
- Úroveň schopnosti: +15 % násobiče i velikosti efektu za úroveň, platí i pro ultimátku a vlastní schopnosti z dílny. Úrovně schopností prestige přežijí, protože patří schopnosti, ne běhu.
- Ceny škálují s nejvyšší dosaženou zónou, ne aktuální, aby nešlo nakupovat levně v první zóně za zlato z pozdních zón.

## Čísla a vzorce

- Cena vylepšení hrdiny úrovně L = dolů(45 × 1,82^L × 2,5^(nejvyšší zóna−1)) zlata.
- Cena úrovně schopnosti L = dolů(120 × 2,02^L × 2,5^(nejvyšší zóna−1)) zlata.
- Zlato za zabití roste ×2,95 za zónu, takže ceny a příjmy drží poměr napříč zónami.

## Ceny a měny

Zlato běhu z nepřátel, bossů, obchodu nepřímo a denní výzvy. Při prestige se zlato i vylepšení hrdiny resetují.

## Vazby na ostatní systémy

Schopnosti a jejich popisky další úrovně (schopnosti.md), obchod jako druhý sink zlata (obchod.md), prestige reset (prestige.md), statistiky součtů (statistiky-hrdiny.md).

## Editor

Základy a růsty cen jsou konstanty ekonomiky v enginu (BAL); účinky úrovní jsou v derived výpočtu a popiscích schopností.

## Budoucí rozšiřování

Nové vylepšení za zlato musí říct, jestli přežije prestige, a škálovat cenou s nejvyšší zónou. Běhové a trvalé vylepšení se nesmí míchat v jednom tlačítku.

## Známá omezení

Vylepšení hrdiny se po prestige kupují znovu; to je záměr běhové ekonomiky. Úrovně schopností zůstávají, takže pozdní běhy mají silnější rotaci od startu.
