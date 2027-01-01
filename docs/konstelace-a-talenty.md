# Konstelace a talenty (Constellation and talents)

> Ozvěny pixelového království (Echoes of the Pixel Kingdom) · verze 1.7.0 „Kniha království“ · čísla a vzorce jsou výchozí data verze; editor je může změnit. Rozcestník: [README.md](README.md).

## Účel

Konstelace je trvalý strom 60 uzlů ve 4 větvích za střepy času z prestige; talenty jsou běhové vylepšení za talentové body z úrovní hrdiny. Konstelace tvaruje dlouhodobý build napříč běhy, talenty ladí aktuální běh.

## Odemknutí a ovládání

Konstelace po prvním prestige, talenty od úrovně 5 běhu. Uzly konstelace se kupují popořadě ve větvi klepnutím na uzel a detail; respec vrátí střepy minus 10 %. Talentový bod dostaneš každých 5 úrovní běhu a utratíš ho v panelu Hrdiny; každý talent má nejvýše 10 úrovní.

## Pravidla a fungování

- Větve konstelace: Síla (poškození), Rychlost (rychlost útoku), Štěstí (štěstí na loot a zlato) a Ozvěny (síla ozvěn), každá 15 uzlů.
- Talenty se resetují při prestige; konstelace se resetuje až Zatměním a Rozbřeskem. Talentové body se počítají z úrovně běhu minus utracené, takže po prestige se získávají znovu.
- Atributové talenty přidávají i body atributů: Síla, Hbitost, Vitalita a Inteligence přes talenty, Štěstí 10 bodů za úroveň talentu.

## Čísla a vzorce

| Větev (Branch) | Statistika | Uzlů | Cena prvních uzlů (střepy času) |
| --- | --- | --- | --- |
| Síla (Power) | dmg | 15 | 2, 3, 5, 7, 9 … |
| Rychlost (Speed) | spd | 15 | 3, 4, 6, 8, 11 … |
| Štěstí (Luck) | luck | 15 | 3, 5, 6, 9, 13 … |
| Ozvěny (Echoes) | echo | 15 | 4, 5, 7, 10, 15 … |

| Talent (Talent) | Účinek za úroveň | Max. úrovní |
| --- | --- | --- |
| Síla (Strength) | +4 % poškození za bod talentu. | 10 |
| Hbitost (Agility) | +4 % rychlosti útoku za bod talentu. | 10 |
| Vitalita (Vitality) | +4 % maximálních životů za bod talentu. | 10 |
| Štěstí (Luck) | +0,04 štěstí na loot za bod talentu. | 10 |
| Kombo (Combo) | +8 % clicker poškození a +2 % nabíjení comba za bod talentu. | 10 |
| Vedení (Leadership) | +4 % poškození ozvěn za bod talentu. | 10 |

- Každá úroveň talentu přidává 4 % své statistiky; talent Kombo dává +8 % clicker poškození a +2 % nabíjení comba za úroveň, talent Štěstí +0,04 štěstí na loot (10 bodů Štěstí).

## Ceny a měny

Konstelace stojí střepy času z prestige a achievementů; respec stojí 10 % vrácených střepů. Talenty stojí talentové body z úrovní běhu.

## Vazby na ostatní systémy

Prestige dodává střepy (prestige.md), Zatmění a Rozbřesk konstelaci resetují (zatmeni.md, rozbresk.md), statistiky ukazují součty (statistiky-hrdiny.md).

## Editor

Kategorie Konstelace (hodnota bonusu a cena uzlu) a Talenty (hodnota za úroveň a max. úrovní).

## Budoucí rozšiřování

Nová větev konstelace potřebuje statistiku, 15 uzlů s rostoucí cenou a místo v panelu; nový talent potřebuje běhový účel a strop 10 úrovní. Trvalý talent, který přežije prestige, patří do trvalých vylepšení, ne sem.

## Známá omezení

Uzly větve se kupují popořadě, takže nelze přeskočit slabý uzel k silnému. Respec se vyplatí při změně buildu, ne při každém prestige.
