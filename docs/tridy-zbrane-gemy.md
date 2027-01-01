# Třídy, zbraně a gemy (Classes, weapons and gems)

> Ozvěny pixelového království (Echoes of the Pixel Kingdom) · verze 1.7.0 „Kniha království“ · čísla a vzorce jsou výchozí data verze; editor je může změnit. Rozcestník: [README.md](README.md).

## Účel

Třída určuje roli, základní poškození, životy, interval útoku, krit a sadu 4 schopností s ultimátkou. Ve hře třídu neurčuje volba v menu, ale nasazená zbraň a gem v ní: 6 druhů zbraní × 8 gemů dává 48 kombinací, z nichž každá mapuje na jednu z 11 tříd. Objevené kombinace se zapisují a nová kombinace se ohlásí při zabití.

## Odemknutí a ovládání

6 základních tříd je od startu, Paladin ozvěn, Černokněžník a Bard comba po prvním Zatmění, Strážce úsvitu a Prorok rozbřesku po Rozbřesku. Při tvorbě postavy a při prestige volíš startovní kombinaci zbraň + gem; během běhu třídu měníš nasazením jiné zbraně nebo gemu v inventáři.

## Pravidla a fungování

| Třída (Class) | Role | Poškození | Interval (s) | Životy | Krit |
| --- | --- | --- | --- | --- | --- |
| Rytíř (Knight) | tank | 40 | 3 | 300 | 8 % |
| Lovec (Hunter) | dps | 54 | 2,7 | 150 | 18 % |
| Mág (Mage) | dps | 64 | 3,9 | 135 | 12 % |
| Klerik (Cleric) | healer | 32 | 3,2 | 210 | 6 % |
| Zloděj (Rogue) | dps | 52 | 2,5 | 145 | 25 % |
| Nekromant (Necromancer) | support | 43 | 3,4 | 150 | 10 % |
| Paladin ozvěn (Echo Paladin) | tank | 60 | 3 | 380 | 12 % |
| Černokněžník (Warlock) | dps | 81 | 3,6 | 160 | 16 % |
| Bard comba (Combo Bard) | support | 51 | 2,8 | 175 | 14 % |
| Strážce úsvitu (Dawn Warden) | tank | 66 | 3,1 | 430 | 12 % |
| Prorok rozbřesku (Daybreak Prophet) | support | 58 | 2,9 | 195 | 16 % |

- 6 druhů zbraní má vlastní interval faktor, útok a FX: pomalejší zbraň bije tvrději (síla × faktor intervalu), takže DPS drží a pocit se mění. Sekera dává +18 % proti elitám a bossům, hůl +10 % nabíjení comba, kladivo +20 % nabíjení comba, meč a další druhy mají vlastní bonus kritu a druhý zásah podle definice útoku zbraně.
- Zbraň má úroveň z používání, evoluci ve stupních a mistrovství druhu zbraně ze zabíjení (boss a elita počítají víc); evoluce a mistrovství přidávají procenta poškození a kritu v derived výpočtu.
- Gem má rodinu podle typu (životy, štěstí, krit, regenerace, rychlost, zlato, ozvěny, combo), úroveň a sokety; gemy jdou slučovat do vyšší úrovně. Nasazený gem dává malý bonus své rodiny navíc k síle kusu.
- Atributy třídy (Síla, Obratnost, Inteligence, Vitalita, Štěstí) jsou základ statistik hrdiny a rostou s úrovní běhu o 0,25 bodu za úroveň.

## Čísla a vzorce

| Zbraň (Weapon) | Útok | Druhý zásah | Proti elitám/bossům | Bonus kritu | Nabíjení comba | Popis |
| --- | --- | --- | --- | --- | --- | --- |
| Meč (Sword) | Oblouk čepele | – | – | +2 % | – | Vyvážený obloukový sek na blízko. Kritický zásah: zářivý křížový řez. |
| Sekera (Axe) | Štípací sek | – | +18 % | – | – | Těžký sek, který štípe zbroj elit a bossů (+18 %). Kritický zásah: rozštípnutí. |
| Hůl (Staff) | Arkánní projektil | – | – | +1 % | +10 % | Projektil z krystalu hole na dálku. Aktivní klepání nabíjí combo o 10 % rychleji. Kritický zásah: arkánní exploze. |
| Luk (Bow) | Průrazný šíp | – | +8 % | +4 % | – | Rychlý průrazný šíp na dálku, vyšší kritická šance. Kritický zásah: šíp do slabiny. |
| Dýka (Dagger) | Dvojité bodnutí | 35 % poškození | – | +6 % | – | Nejrychlejší útok: druhý zásah za 35 % poškození, vysoká kritická šance. Kritický zásah: zákeřný řez. |
| Kladivo (Hammer) | Plošný otřes | – | +12 % | – | +20 % | Pomalý plošný otřes: drtí bossy (+12 %). Aktivní klepání nabíjí combo o 20 % rychleji. Kritický zásah: zemětřesení. |

| Gem (Gem) | Rodina statistiky | Popis |
| --- | --- | --- |
| Rubín stráže (Guard Ruby) | hp | Ochranný gem. Se zbraní určuje třídu, přidává životy. |
| Smaragd divočiny (Wild Emerald) | luck | Gem divočiny. Se zbraní určuje třídu, přidává štěstí na loot. |
| Safír arkány (Arcane Sapphire) | crit | Arkánní gem. Se zbraní určuje třídu, přidává kritickou šanci. |
| Topaz světla (Light Topaz) | regen | Svatý gem. Se zbraní určuje třídu, přidává regeneraci. |
| Ametyst stínu (Shadow Amethyst) | spd | Stínový gem. Se zbraní určuje třídu, zrychluje útoky. |
| Onyx smrti (Death Onyx) | echo | Gem mrtvých. Se zbraní určuje třídu, posiluje ozvěny. |
| Opál ozvěn (Echo Opal) | combo | Gem comba. Se zbraní určuje třídu a zrychluje nabíjení combo baru při klepání. |
| Sluneční kámen (Sunstone) | gold | Gem rozbřesku. Se zbraní určuje třídu, přidává zlato. |

| Evoluce zbraně (Evolution) | Od úrovně zbraně |
| --- | --- |
| Běžná podoba (Plain form) | 1 |
| Vybroušená (Honed) | 5 |
| Runová (Runed) | 12 |
| Ozvěnová forma (Echo form) | 25 |

- Progrese zbraně a gemu v derived výpočtu: násobek = (1 + (úroveň zbraně−1) × 2 % + stupeň evoluce × 8 % + mistrovství × 1,5 %) × (1 + (úroveň gemu−1) × 6 % × soketový násobek), kde soketový násobek = 1 + (sokety−1) × 0,5.
- Kombinací zbraň + gem je 6 záznamů mapování; startovní kombinace každé třídy je v datech hry (STARTER_COMBOS).

## Ceny a měny

Zbraň a gem jsou předměty z lootu, obchodu (gem) a craftingu; slučování gemů a vylepšování kusů popisuje inventar-a-predmety.md a kovarna.md.

## Vazby na ostatní systémy

Schopnosti třídy (schopnosti.md), statistiky a atributy (statistiky-hrdiny.md), inventář a loot (inventar-a-predmety.md, loot-a-vzacnost.md), ozvěny drží třídu běhu (ozveny.md).

## Editor

Kategorie Třídy, Zbraně, Progrese zbraní, Gemy, Progrese gemů, Kombinace tříd a Generátor hrdiny. Změna mapování kombinace okamžitě změní třídu nasazené kombinace.

## Budoucí rozšiřování

Nová třída potřebuje roli, atributy, 4 schopnosti a ultimátku podle pravidel, startovní kombinaci a odemknutí; nový druh zbraně nebo gem přepočítá počet kombinací a mapování na třídy. Bez vlastní sady schopností se třída nepřidává.

## Známá omezení

Třída se mění výbavou, takže omylem nasazená zbraň změní sadu schopností uprostřed běhu; detail předmětu a porovnání statistik to ukazují předem. Některé kombinace mapují na stejnou třídu, takže 48 kombinací neznamená 48 tříd.
