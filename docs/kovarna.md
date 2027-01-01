# Kovárna (Forge)

> Ozvěny pixelového království (Echoes of the Pixel Kingdom) · verze 1.7.0 „Kniha království“ · čísla a vzorce jsou výchozí data verze; editor je může změnit. Rozcestník: [README.md](README.md).

## Účel

Kovárna je unikátní systém rizikového vylepšování existujících předmětů +0 až +10. Každá úroveň přidá +12 % síly kusu. Je to jiný systém než crafting (nové předměty), překování affixů (nové affixy za krystaly) a slučování gemů.

## Odemknutí a ovládání

Kovat jde v panelu Kovárna (Více → Progrese) i v detailu předmětu. Před pokusem vidíš šanci na úspěch, cenu v prachu a úlomcích jako čipy požadavků a volitelnou ochranu krystaly; tlačítko má hover / dlouhý stisk popisek.

## Pravidla a fungování

- Pokus stojí magický prach a od +3 i úlomky pásma zóny původu předmětu (měděné zóny 1–3, stříbrné 4–6, zlaté 7–9, ozvěnové 10–12).
- Úspěch zvedne plus o 1, nejvýše na +10. Neúspěch od +5 bez ochrany sníží úroveň o 1; ochrana krystaly poklesu zabrání. Předmět nikdy nezmizí a affixy ani vzácnost se nemění.
- Úlomky padají z nepřátel aktuálního pásma (běžný 35 % +1, elita +2, boss +5) a z rozebírání předmětů podle zóny původu, vzácnosti a plus úrovně.

## Čísla a vzorce

| Aktuální +N | Šance na úspěch | Úlomky pásma | Ochrana (krystaly) | Pokles při neúspěchu bez ochrany |
| --- | --- | --- | --- | --- |
| +0 | 92 % | 0 | není potřeba | ne |
| +1 | 84,5 % | 0 | není potřeba | ne |
| +2 | 77 % | 0 | není potřeba | ne |
| +3 | 69,5 % | 1 | není potřeba | ne |
| +4 | 62 % | 1 | není potřeba | ne |
| +5 | 54,5 % | 2 | 2 | ano, o 1 |
| +6 | 47 % | 2 | 4 | ano, o 1 |
| +7 | 39,5 % | 3 | 6 | ano, o 1 |
| +8 | 32 % | 3 | 8 | ano, o 1 |
| +9 | 24,5 % | 4 | 10 | ano, o 1 |

- Prach za pokus = 4 × 1,62^+N × (1 + zóna původu × 0,22), zaokrouhleno dolů. Šance = nejvýše 92 % na +0, klesá o 7,5 procentního bodu za úroveň na minimum 20 %.

## Ceny a měny

Prach, úlomky pásma původu a volitelně krystaly ochrany. Ceny se ukazují ikonou materiálu a číslem se stavem splněno/nesplněno a chybějícím množstvím.

## Vazby na ostatní systémy

Crafting vyrábí kusy ke kování (crafting.md), rozebrání dodává prach a úlomky (inventar-a-predmety.md), materiály a pásma popisuje meny-a-materialy.md, statistiky ukazují dopad plus úrovně.

## Editor

Kategorie Pravidla kovárny (šance, ceny a ochrana podle úrovně). Změna platí okamžitě pro další pokusy.

## Budoucí rozšiřování

Zvýšení stropu nad +10 musí přepočítat šance, ceny, ochranu a balanc síly kusů a aktualizovat tento dokument i wiki. Zničení předmětu při neúspěchu se nezavádí – předmět nikdy nemizí je pravidlo systému.

## Známá omezení

Kování starého kusu z nízké zóny stojí úlomky jeho pásma, které v pozdních zónách nepadají; je potřeba se vrátit farmit pásmo, nebo kus rozebrat. Šance je nezávislý hod, předchozí neúspěchy ji nezvyšují.
