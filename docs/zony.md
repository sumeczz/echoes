# Zóny (Zones)

> Ozvěny pixelového království (Echoes of the Pixel Kingdom) · verze 1.7.0 „Kniha království“ · čísla a vzorce jsou výchozí data verze; editor je může změnit. Rozcestník: [README.md](README.md).

## Účel

Svět má 12 zón od Louk úsvitu po Srdce ozvěn. Každá zóna má vlastní prostředí a paletu, složení nepřátel podle pravidel spawnování, frakci, mazlíčka z vejce, bosse jako bránu a škálování životů, poškození, zlata, XP a síly lootu.

## Odemknutí a ovládání

Další zónu odemkne poražení bosse aktuální zóny. Mezi odemčenými zónami se v panelu Zóny volně vracíš farmit; aktuální zóna určuje nepřátele, frakci a pásmo úlomků, nejvyšší dosažená zóna ceny obchodu a vylepšení.

## Pravidla a fungování

- Cyklus zóny: běžní nepřátelé, elita po 5 zabitích (při lovu elit navíc po 3 a 8) a boss po 10 zabitích. Boss je brána bez enrage a časového limitu; po jeho poražení se cyklus opakuje a další zóna je odemčená.
- Mutace každou 5. zónu: zóna 5 Štítovaní nepřátelé, zóna 10 Rychlé útoky (další mutace v rotaci pro věž). Mutace mění boj, ne odměny mimo své pravidlo.
- Běhová nejvyšší zóna (po poražení bosse v aktuálním běhu) určuje zisk prestige; celoživotní nejvyšší zóna určuje ceny a odemknutí.

## Čísla a vzorce

| Zóna (Zone) | Boss (Boss) | Životy bosse × | Interval bosse (s) | Základ šance na loot |
| --- | --- | --- | --- | --- |
| 1. Louky úsvitu (Dawn Meadows) | Král slizů (Slime King) | ×6,2 | 4,4 | 14 % |
| 2. Houbový les (Mushroom Forest) | Houbová matka (Shroom Mother) | ×6,2 | 4,4 | 14,8 % |
| 3. Písečné ruiny (Sand Ruins) | Faraon ruin (Ruins Pharaoh) | ×6,2 | 4,4 | 15,6 % |
| 4. Ledové jeskyně (Ice Caves) | Ledová královna (Ice Queen) | ×6,2 | 4,4 | 16,4 % |
| 5. Lávové doly (Lava Mines) | Magmový obr (Magma Giant) | ×6,2 | 4,4 | 17,2 % |
| 6. Bažiny stínů (Shadow Swamps) | Stín bažin (Swamp Shadow) | ×6,2 | 4,4 | 18 % |
| 7. Nebeské ostrovy (Sky Isles) | Nebeský strážce (Sky Warden) | ×6,2 | 4,4 | 18,8 % |
| 8. Krystalové hlubiny (Crystal Depths) | Krystalový tyran (Crystal Tyrant) | ×6,2 | 4,4 | 19,6 % |
| 9. Nemrtvé pole (Undead Fields) | Pán mrtvých (Lord of Dead) | ×6,2 | 4,4 | 20,4 % |
| 10. Dračí hřbet (Dragonspine) | Pradrak (Ancient Dragon) | ×6,2 | 4,4 | 21,2 % |
| 11. Hvězdná prázdnota (Star Void) | Požírač hvězd (Star Eater) | ×6,2 | 4,4 | 22 % |
| 12. Srdce ozvěn (Heart of Echoes) | První ozvěna (First Echo) | ×6,2 | 4,4 | 22,8 % |

- Škálování za zónu: životy nepřátel ×3,85, poškození ×3,0, zlato ×2,95, XP ×2,9, síla lootu ×2,42. Uvnitř zóny životy ×1,12 a poškození ×1,10 za každé zabití cyklu.

## Ceny a měny

Vstup do zóny je zdarma; boss dává navíc krystaly (1 + (zóna−1)/4, hardcore +1) a střepy ozvěn (1 + zóna/4 zaokrouhleno nahoru, hardcore +2).

## Vazby na ostatní systémy

Spawnování a složení (spawnovani-nepratel.md), elity, mutace a bossové (elity-mutace-specialni-bossove.md), frakce a mazlíčci zón (frakce.md, mazlicci.md), prestige od běhové zóny 5 (prestige.md).

## Editor

Kategorie Zóny (násobič životů a popisy), Nepřátelé, Bossové, Pravidla spawnování, Loot a Frakce.

## Budoucí rozšiřování

Nová zóna potřebuje prostředí, složení spawnování, frakci, mazlíčka, bosse, loot tabulku a místo v pásmech úlomků; škálovací exponenty se nemění bez přepočtu celé ekonomiky.

## Známá omezení

Zón je 12 a po Srdci ozvěn postup pokračuje prestige vrstvami, věží a výzvami, ne další zónou. Farmení nižší zóny dává slabší loot, ale plnou reputaci a úlomky jejího pásma.
