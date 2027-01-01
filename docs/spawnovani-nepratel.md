# Spawnování nepřátel (Enemy spawning)

> Ozvěny pixelového království (Echoes of the Pixel Kingdom) · verze 1.7.0 „Kniha království“ · čísla a vzorce jsou výchozí data verze; editor je může změnit. Rozcestník: [README.md](README.md).

## Účel

Pravidla spawnování řídí, jací nepřátelé se objevují v jednotlivých zónách: složení osmi archetypů s vahami četnosti, elitu a bosse podle cyklu, speciální nepřátele podle šance a povolených typů zóny a škálování charakteru zóny. Spawnování řídí data pravidel v editoru, ne pevný kód, takže každá zóna má vlastní charakter a budoucí zóny zapadnou do systému.

## Odemknutí a ovládání

Spawnování běží automaticky v aréně od první zóny. Hráč ho neovládá; složení zóny vidí v detailu zóny a v kategorii Pravidla spawnování editoru.

## Pravidla a fungování

Cyklus zóny má 11 spawnů: 10 běžných nepřátel (elita je 6. spawn, po 5 zabitích; týdenní lov elit přidá elity po 3 a 8 zabitích) a boss po 10 zabitích. Po porážce bosse se zóna odemkne dál a cyklus běží znovu; farmení stejné zóny opakuje stejná pravidla. Boss zóny nemá enrage ani časový limit – bránou je DPS a životy družiny, na hardcore navíc násobky životů a poškození z Balance. Mutace platí každou 5. zónu (5 Štít, 10 Rychlost) a ve Věži ozvěn rotují všechny čtyři po patrech.

Speciální nepřítel nahrazuje běžný spawn s šancí podle zóny (0 % v zóně 1 až 8 % v zóně 12), nikdy na místě elity ani bosse a nikdy jako první nepřítel zóny. Typ se losuje z povolených typů zóny; výsledek je deterministický pro daný slot cyklu a prestige vrstvu, takže přepínáním zón nejde přelosovat. Odměny: zlatý ×6 zlato, pancéřovaný ×2,5 XP, rychlý ×2,5 zlato, ozvěnový +2 střepy ozvěn.

Škálování: životy rostou ×3,85 za zónu a ×1,12 za každé zabití uvnitř zóny, poškození ×3,0 za zónu a ×1,10 uvnitř zóny (editor Balance), interval útoku podle archetypu 2,8–4,0 s. Elita má ×3 životů a ×1,6 poškození, boss ×6,2 životů a ×1,9 poškození. Škálování zóny v pravidlech spawnování (hp/dmg/interval) ladí charakter zóny v rozmezí ±10 %, nikdy nenahrazuje základní křivku. Prestige vrstvy (prestige, Zatmění, Rozbřesk) spawn pravidla nemění – mění sílu hráče a odměny; hluboké opakování zóny 12 drží stejné složení a roste jen přes hardcore a mutace věže.

- Archetypy: slime (odolný: nízké poškození, pomalý útok (3,8 s), drží tempo zóny); beast (rychlý: rychlejší útok (3,1 s), tlak na životy hrdiny); skeleton (vyvážený: střední životy i poškození (3,5 s), páteř pozdních zón); imp (útočník: nejrychlejší útok (2,8 s), málo životů, vysoké poškození); golem (tank: nejvíc životů, nejpomalejší útok (4,0 s), zkouška DPS); spider (rychlý / jed: rychlý útok (3,0 s), častý v lesních a bažinných zónách); ghost (nepolapitelný: pomalý útok (3,6 s), vysoké životy, téma nemrtvých a prázdnoty); mushroom (podpora: nejpomalejší běžný útok (3,9 s), hodně životů, lesní téma).
- Výsledek spawnu je pevný pro slot cyklu a prestige vrstvu (deterministický seed z prestige, Zatmění a Rozbřesku), takže přepínání zón výsledek nepřelosuje.
- Speciální nepřítel nikdy nenahradí elitu ani bosse a nikdy není první nepřítel cyklu; v denní výzvě speciální nepřátelé nejsou.

## Čísla a vzorce

| Zóna | Téma složení | Váhy archetypů | Elita po | Speciální šance | Speciální typy | HP × | Poškození × | Interval × |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1. Louky úsvitu (Dawn Meadows) | Louky úsvitu: klidný úvod, hlavně slizouni a šelmy, žádní speciální nepřátelé. | 34/24/8/6/4/8/2/14 | 5 zabitích | 0 % | žádné | 0,95 | 0,95 | 1 |
| 2. Houbový les (Mushroom Forest) | Houbový les: houbáci a pavouci ovládají les, první zlatí nepřátelé. | 14/14/8/8/6/20/4/26 | 5 zabitích | 4 % | Zlatý nepřítel | 1 | 1 | 1 |
| 3. Písečné ruiny (Sand Ruins) | Písečné ruiny: kostlivci a golemové stráží ruiny, pomalejší a tvrdší boje. | 10/10/26/10/20/8/6/10 | 5 zabitích | 5 % | Zlatý nepřítel, Pancéřovaný nepřítel | 1,08 | 1 | 1,03 |
| 4. Ledové jeskyně (Ice Caves) | Ledové jeskyně: duchové a golemové, boje delší, první ozvěnoví nepřátelé. | 12/8/16/8/22/6/20/8 | 5 zabitích | 5 % | Zlatý nepřítel, Pancéřovaný nepřítel, Ozvěnový nepřítel | 1,1 | 0,98 | 1,05 |
| 5. Lávové doly (Lava Mines) | Lávové doly (mutace Štít): skřeti a golemové, štítovaní nepřátelé +40 % životů. | 8/12/14/24/22/6/6/8 | 5 zabitích | 5 % | Zlatý nepřítel, Pancéřovaný nepřítel, Rychlý nepřítel, Ozvěnový nepřítel | 1 | 1,05 | 1 |
| 6. Bažiny stínů (Shadow Swamps) | Bažiny stínů: pavouci, duchové a houbáci, rychlé útoky z mlhy. | 12/10/10/10/8/24/16/10 | 5 zabitích | 6 % | Zlatý nepřítel, Rychlý nepřítel, Ozvěnový nepřítel | 0,98 | 1,03 | 0,97 |
| 7. Nebeské ostrovy (Sky Isles) | Nebeské ostrovy: šelmy a skřeti, nejrychlejší zóna, tlak na životy. | 6/26/10/24/8/10/10/6 | 5 zabitích | 6 % | Zlatý nepřítel, Rychlý nepřítel, Ozvěnový nepřítel | 0,95 | 1,06 | 0,94 |
| 8. Krystalové hlubiny (Crystal Depths) | Krystalové hlubiny: golemové a kostlivci, pancéřovaní speciálové častější. | 8/8/22/10/26/6/12/8 | 5 zabitích | 6 % | Zlatý nepřítel, Pancéřovaný nepřítel, Ozvěnový nepřítel | 1,1 | 1 | 1,02 |
| 9. Nemrtvé pole (Undead Fields) | Nemrtvé pole: kostlivci a duchové, dlouhé boje, ozvěnoví nepřátelé. | 6/8/30/8/12/6/24/6 | 5 zabitích | 6 % | Zlatý nepřítel, Pancéřovaný nepřítel, Ozvěnový nepřítel | 1,05 | 1,02 | 1,03 |
| 10. Dračí hřbet (Dragonspine) | Dračí hřbet (mutace Rychlost): šelmy a skřeti útočí o 30 % rychleji. | 6/24/14/24/14/8/6/4 | 5 zabitích | 7 % | Zlatý nepřítel, Pancéřovaný nepřítel, Rychlý nepřítel, Ozvěnový nepřítel | 1 | 1,05 | 0,96 |
| 11. Hvězdná prázdnota (Star Void) | Hvězdná prázdnota: duchové a skřeti, nepředvídatelné složení. | 8/10/14/20/12/8/22/6 | 5 zabitích | 7 % | Zlatý nepřítel, Rychlý nepřítel, Ozvěnový nepřítel | 1,02 | 1,05 | 0,98 |
| 12. Srdce ozvěn (Heart of Echoes) | Srdce ozvěn: vyvážený mix všeho, nejvyšší šance speciálních nepřátel. | 12/14/16/14/14/10/12/8 | 5 zabitích | 8 % | Zlatý nepřítel, Pancéřovaný nepřítel, Rychlý nepřítel, Ozvěnový nepřítel | 1,05 | 1,05 | 1 |

- Váhy jsou četnosti archetypů v pořadí: slime, beast, skeleton, imp, golem, spider, ghost, mushroom. Životy a poškození dál škálují podle zony.md; boss spawn škálování zóny nedostává, jeho sílu drží kategorie Bossové a Balance.

## Ceny a měny

Spawnování nic nestojí; určuje odměny přes typ nepřítele, elitu, bosse a speciální typ (elity-mutace-specialni-bossove.md).

## Vazby na ostatní systémy

Zóny (zony.md), elity a speciální nepřátelé (elity-mutace-specialni-bossove.md), boj a odměny (boj-a-arena.md), editor pravidel (editor.md).

## Editor

Kategorie Pravidla spawnování: váhy archetypů, elita po kolika zabitích, šance speciálního nepřítele a škálování životů, poškození a intervalu každé zóny. Simulace spawnů v pravidlech ověřuje složení a četnosti.

## Budoucí rozšiřování

Nový archetyp potřebuje roli, profil, interval, asset, zvuk a váhy ve všech zónách; nový speciální typ potřebuje povolené zóny, násobky a odměny. Nová zóna bez spawn pravidla se nepřidává.

## Známá omezení

Deterministický spawn znamená, že stejný slot cyklu ve stejné prestige vrstvě dá stejný typ; farmení konkrétního speciálního nepřítele přepínáním zón nefunguje záměrně.
