# Měny a materiály (Currencies and materials)

> Ozvěny pixelového království (Echoes of the Pixel Kingdom) · verze 1.7.0 „Kniha království“ · čísla a vzorce jsou výchozí data verze; editor je může změnit. Rozcestník: [README.md](README.md).

## Účel

Každá měna má vlastní zdroj a vlastní použití, aby žádná jediná měna nekoupila celý postup: zlato běhu, prach a krystaly na předměty, střepy času na konstelaci, sluneční jádra na Zatmění, střepy ozvěn na ozvěny, úsvitné krystaly na strom úsvitu, jiskry na strom klikání, esence na dílnu a úlomky čtyř pásem na kovárnu a crafting.

## Odemknutí a ovládání

Měny se ukazují jako malé čipy v HUD a jako čipy požadavků u akcí: ikona materiálu nebo měny, číslo a stav splněno/nesplněno s chybějícím množstvím. Nová měna se objeví, když ji poprvé získáš nebo když se odemkne její systém.

## Pravidla a fungování

| Měna / materiál (Currency) | Získání a použití |
| --- | --- |
| Zlato (Gold) | Měna běhu z nepřátel a bossů. Platí vylepšení hrdiny, schopnosti a obchod; při prestige se resetuje. |
| Prach (Dust) | Z rozkladu lootu a obchodu. Platí vylepšování předmětů (+1, +2 …). |
| Krystaly (Crystals) | Z bossů a obchodu. Platí překování (reforging) affixů předmětů. |
| Střepy času (Time shards) | Z prestige běhů. Platí uzly souhvězdí; Rozbřesk je resetuje. |
| Sluneční jádra (Solar cores) | Ze Zatmění po 10 prestige. 5 jader odemkne Rozbřesk. |
| Střepy ozvěn (Echo shards) | Z bossů, věže, výzev, expedic a obchodu. Platí vylepšení ozvěn. |
| Úsvitné krystaly (Dawn crystals) | Z Rozbřesku. Platí uzly stromu úsvitu, které zůstávají napořád. |
| Jiskry ozvěn (Echo sparks) | Z aktivního klepání: 1 za každých 20 klepnutí a 5× nový level za povýšení comba. Platí uzly stromu klikání; přežijí prestige, Zatmění i Rozbřesk a mimo hru nevznikají. |
| Esence schopností (Ability essence) | Z elit (+2) a bossů (+6) při aktivním hraní. Platí tvorbu vlastních schopností v dílně; rozebrání vrátí 60 %. Mimo hru nevzniká. |
| Měděné úlomky (Copper Shards) | Úlomky z nepřátel zón 1–3. Surovina pro crafting a kovárnu raných předmětů. Pásmo: Zóny 1–3. Padá z nepřátel (35 % +1, elita 2, boss 5) a z rozebírání předmětů daného pásma. |
| Stříbrné úlomky (Silver Shards) | Úlomky z nepřátel zón 4–6. Surovina pro crafting a kovárnu středních předmětů. Pásmo: Zóny 4–6. Padá z nepřátel (35 % +1, elita 2, boss 5) a z rozebírání předmětů daného pásma. |
| Zlaté úlomky (Golden Shards) | Úlomky z nepřátel zón 7–9. Surovina pro crafting a kovárnu silných předmětů. Pásmo: Zóny 7–9. Padá z nepřátel (35 % +1, elita 2, boss 5) a z rozebírání předmětů daného pásma. |
| Ozvěnové úlomky (Echo Shards (material)) | Úlomky z nepřátel zón 10–12. Surovina pro crafting a kovárnu endgame předmětů. Pásmo: Zóny 10–12. Padá z nepřátel (35 % +1, elita 2, boss 5) a z rozebírání předmětů daného pásma. |

| Materiál (Material) | Pásmo zón | Popis |
| --- | --- | --- |
| Měděné úlomky (Copper Shards) | Zóny 1–3 | Úlomky z nepřátel zón 1–3. Surovina pro crafting a kovárnu raných předmětů. |
| Stříbrné úlomky (Silver Shards) | Zóny 4–6 | Úlomky z nepřátel zón 4–6. Surovina pro crafting a kovárnu středních předmětů. |
| Zlaté úlomky (Golden Shards) | Zóny 7–9 | Úlomky z nepřátel zón 7–9. Surovina pro crafting a kovárnu silných předmětů. |
| Ozvěnové úlomky (Echo Shards (material)) | Zóny 10–12 | Úlomky z nepřátel zón 10–12. Surovina pro crafting a kovárnu endgame předmětů. |

- Zlato a úroveň běhu resetuje prestige; prach, krystaly, střepy ozvěn, jiskry, esence, úlomky, mazlíčci, frakce a album prestige přežijí. Střepy času resetuje Zatmění, sluneční jádra a střepy resetuje Rozbřesk.
- Všechny měny vznikají jen aktivním hraním; žádný offline progres a žádné dopočítávání po návratu.

## Čísla a vzorce

- Zlato za zabití roste ×2,95 za zónu, ceny obchodu a vylepšení ×2,5 za nejvyšší zónu, síla lootu ×2,42 za zónu; křivky drží ekonomiku konzistentní napříč měnami (konstanty BAL v logic.ts).
- Úlomky: běžný nepřítel 35 % +1, elita +2, boss +5, vždy pásmo aktuální zóny; rozebrání dá úlomky pásma zóny původu kusu. Esence: elita +2, boss +6. Jiskry: 1 za 20 klepnutí a 5 × nový combo level.

## Ceny a měny

Tento dokument je přehled cenových měn; konkrétní ceny jsou v dokumentech systémů, které je utrácejí (kovarna.md, crafting.md, dilna-schopnosti.md, obchod.md, konstelace-a-talenty.md, rozbresk.md).

## Vazby na ostatní systémy

Ekonomika odměn boje (boj-a-arena.md), prestige vrstvy (prestige.md, zatmeni.md, rozbresk.md), požadavky a čipy cen (tlacitka-pozadavky-popisky.md).

## Editor

Kategorie Měny a materiály (názvy, popisy, ikony) a Balance (základy odměn). Zdroje a použití měn jsou v enginu.

## Budoucí rozšiřování

Nová měna potřebuje vlastní zdroj, vlastní použití, ikonu podle manuálu, čip požadavku, pravidlo resetu při prestige vrstvách a záznam zde i ve wiki. Měna bez použití se nepřidává.

## Známá omezení

Měn je hodně záměrně, ale každá má jeden hlavní účel; když hráč neví, kam měna patří, čip požadavku u akce a popisek měny v HUD to musí říct bez hledání v dokumentaci.
