# Strom vylepšení klikání (Click Upgrade Tree)

> Ozvěny pixelového království (Echoes of the Pixel Kingdom) · verze 1.7.0 „Kniha království“ · čísla a vzorce jsou výchozí data verze; editor je může změnit. Rozcestník: [README.md](README.md).

## Účel

Strom klikání je samostatný strom jen pro aktivní klepání: 7 větví, 28 uzlů a 88 úrovní za jiskry ozvěn z aktivního klepání. Posiluje sílu klepnutí, combo, kritická klepnutí, ozvěnový odraz, lov bossů, rytmus a synergii se schopnostmi, aniž by klikání nahradilo družinu, schopnosti nebo ozvěny.

## Odemknutí a ovládání

Odemkne se na úrovni 2 běhu. Otevřeš ho klepnutím na combo bar, v panelu Hrdiny nebo ve Více. Nahoře vidíš jiskry, poškození klepnutí, combo násobič, kritickou šanci klepnutí, celkem klepnutí a postup stromem. Klepnutí na uzel ukáže detail s cenou, efektem a nákupem; další uzel větve se odemkne po 1. úrovni předchozího. Reset stromu (respec) vrátí utracené jiskry minus 10 %.

## Pravidla a fungování

- Jiskry ozvěn vznikají jen aktivním hraním: 1 za každých 20 klepnutí a 5 × nový combo level za povýšení comba. Žádný offline progres.
- Strom i jiskry přežijí prestige, Zatmění i Rozbřesk; combo level se při nich resetuje, strom ne.
- Větve: Síla klepnutí, Combo, Kritické klepnutí, Ozvěnový odraz (druhý zásah a přenos přebytku poškození na dalšího nepřítele), Lovec bossů, Rytmus (stacky souvislého klepání, max 25, okno 1,5 s) a Synergie (redukce cooldownů a ultimátky z klepání v mezích stropů).
- Cena každé další úrovně uzlu roste ×1,65; první uzly stojí 3–5 jisker, vrcholy větví 150–180.

## Čísla a vzorce

| Větev | Uzel (Node) | Efekt za úroveň | Max. úrovní | Cena 1. úrovně (jiskry) |
| --- | --- | --- | --- | --- |
| power | Silný prst (Strong Finger) | clickDmg 0,02 | 5 | 3 |
| power | Těžké klepnutí (Heavy Tap) | clickDmg 0,03 | 5 | 12 |
| power | Ozvěnový úder (Echo Strike) | clickDmg 0,04 | 3 | 40 |
| power | Kladivo ozvěn (Hammer of Echoes) | clickDmg 0,1 | 1 | 150 |
| combo | Rychlé nabíjení (Fast Charging) | comboCharge 0,06 | 5 | 3 |
| combo | Druhý dech (Second Wind) | comboCarry 0,15 | 3 | 14 |
| combo | Vysoké combo (High Combo) | comboLevelDmg 0,005 | 3 | 45 |
| combo | Nekonečné combo (Endless Combo) | comboMultBonus 0,1 | 1 | 160 |
| crit | Ostrý nehet (Sharp Nail) | tapCrit 0,01 | 5 | 4 |
| crit | Drtič (Crusher) | tapCritDmg 0,08 | 5 | 14 |
| crit | Kritická vlna (Critical Wave) | critCombo 2 | 3 | 45 |
| crit | Jistá rána (Sure Strike) | critEvery 25 | 1 | 160 |
| splash | Odraz (Echo Hit) | echoHit 0,03 | 5 | 5 |
| splash | Přenos síly (Power Carry) | overkill 0,2 | 3 | 16 |
| splash | Kritický odraz (Critical Echo) | echoHitCrit 1 | 1 | 50 |
| splash | Dvojitá ozvěna (Double Echo) | echoHit 0,15 | 1 | 170 |
| boss | Lov elit (Elite Hunter) | eliteDmg 0,06 | 5 | 4 |
| boss | Zabiják bossů (Boss Slayer) | bossDmg 0,08 | 3 | 15 |
| boss | Tlak na bosse (Boss Pressure) | bossCharge 0,2 | 3 | 48 |
| boss | Poslední klepnutí (Final Tap) | executeTap 0,5 | 1 | 170 |
| rhythm | Drž rytmus (Keep the Beat) | rhythmPerStack 0,0016 | 5 | 4 |
| rhythm | Dlouhý dech (Long Breath) | rhythmWindow 0,3 | 3 | 14 |
| rhythm | Horečka (Fever) | rhythmCharge 0,3 | 3 | 48 |
| rhythm | Trans (Trance) | rhythmCrit 0,05 | 1 | 170 |
| synergy | Pobídka (Nudge) | cdRefundTap 0,03 | 5 | 5 |
| synergy | Odezva schopností (Ability Echo) | abilityCombo 2 | 3 | 16 |
| synergy | Rychlá ultimátka (Swift Ultimate) | ultCd 0,015 | 5 | 50 |
| synergy | Vrchol comba (Combo Peak) | ultRefundCombo 5 | 1 | 180 |

- Cena úrovně = strop(baseCost × 1,65^úroveň) jisker, nejméně 1. Efekt uzlu se sčítá přes úrovně a vstupuje do derived výpočtu klepnutí, kritu klepnutí, nabíjení comba a cooldownu ultimátky (synergie + redukce cooldownů má společný strop 50 % pro ultimátku).

## Ceny a měny

Jediná měna jsou jiskry ozvěn z klepání a povýšení comba. Respec stojí 10 % vrácených jisker.

## Vazby na ostatní systémy

Combo dodává jiskry i násobič (combo-klikani.md), statistika Síla klepnutí ukazuje výsledek (statistiky-hrdiny.md), synergie zkracuje cooldowny schopností a ultimátky (schopnosti.md, ultimatka.md), achievementy sledují úrovně stromu a celkem jisker.

## Editor

Kategorie Strom klikání (efekty, ceny a max. úrovně uzlů) a Balance (získávání jisker). Změna efektu se projeví okamžitě v derived výpočtu.

## Budoucí rozšiřování

Nový uzel patří do existující větve nebo nové větve s jasným účelem; jeho efekt musí být číslo v detailu a nesmí udělat klikání silnější než družinu v simulaci. Nová měna do stromu nepatří – jiskry z aktivního klepání jsou jeho identita.

## Známá omezení

Rytmus vyžaduje souvislé klepání v okně 1,5 s; na pomalém zařízení může být těžší udržet. Strom posiluje jen klepnutí, ne automatické útoky ozvěn.
