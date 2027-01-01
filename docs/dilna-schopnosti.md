# Dílna schopností (Ability Workshop)

> Ozvěny pixelového království (Echoes of the Pixel Kingdom) · verze 1.7.0 „Kniha království“ · čísla a vzorce jsou výchozí data verze; editor je může změnit. Rozcestník: [README.md](README.md).

## Účel

Dílna schopností je procedurální tvorba vlastní schopnosti s téměř neomezenými kombinacemi: jádro + element + tvar/cíl + spouštěč + vedlejší efekt + cena/riziko + posílení. Každá kombinace deterministicky generuje jméno, ikonu, VFX, statistiky i popisek, takže stejná kombinace je vždy tatáž schopnost a náhled před vytvořením ukáže přesně, co dostaneš.

## Odemknutí a ovládání

Dílnu najdeš ve Více → Progrese. Komponenty se odemykají nejvyšší dosaženou zónou a prestige; zamčené ukazují podmínku. V náhledu vidíš poškození, krit, cooldown, škálování, efekt, DPS a cenu s ikonami statistik. Vytvořenou schopnost nasadíš do libovolného slotu 1–4 místo třídní (odemčení slotu úrovní běhu platí), vylepšuješ za zlato jako ostatní, přepracuješ načtením receptu a rozebereš za 60 % esence zpět.

## Pravidla a fungování

- Kombinací je 25 jader × 8 elementů × 6 tvarů × 6 spouštěčů × 11 vedlejších efektů × 4 rizika × 4 posílení = 1 267 200 kombinací.
- Deterministické generování: jméno, ikona (tvar jádra v paletě elementu), VFX (tvar a pohyb jádra, paleta elementu) i statistiky vycházejí z receptu, ne z náhody při vytvoření.
- DPS rozpočet vlastní schopnosti je strop 0,075 zásahu/s včetně řetězu, opakování a vyvolané ozvěny; silnější kombinace platí delším cooldownem. Stropy efektů hlídá validátor pravidel schopností, takže hardcore balanc drží.
- Posílení (empower) má 4 úrovně 0–3: každá přidá +12 % násobiče a +10 % velikosti efektu za +4 % cooldownu a vyšší cenu v esenci.
- Přepracování stojí rozdíl ceny (nejméně 2 esence) a polovinu zlata nové kombinace; úroveň vylepšení a nasazení zůstávají. Rozebrání vrátí 60 % esence a uvolní slot.
- Dílna je záměrně jiný systém než kovárna (rizikové vylepšování existujících předmětů) a crafting (výroba nových předmětů z receptů).

## Čísla a vzorce

Elementy (Elements):

| Komponenta (Component) | Popis | Násobič | Cooldown × | Efekt × | Krit | Esence | Odemknutí |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Fyzický (Physical) | Bez elementu: +5 % násobiče, paleta jádra. | ×1,05 | ×1 | ×1 | – | 0 | zóna 1 |
| Ohnivý (Fire) | +10 % násobiče, +6 % cooldownu. Oranžový efekt. | ×1,1 | ×1,06 | ×1 | – | 2 | zóna 1 |
| Ledový (Frost) | Efekt o 15 % silnější, −5 % násobiče. Ledový efekt. | ×0,95 | ×1 | ×1,15 | – | 2 | zóna 2 |
| Jedovatý (Venomous) | Efekt o 20 % silnější, +8 % cooldownu. Zelený efekt. | ×1 | ×1,08 | ×1,2 | – | 3 | zóna 3 |
| Stínový (Shadow) | +8 p. b. kritu, −4 % násobiče. Fialový efekt. | ×0,96 | ×1 | ×1 | +8 % | 3 | zóna 4 |
| Světelný (Holy) | Efekt o 12 % silnější a −6 % cooldownu, −6 % násobiče. Zlatý efekt. | ×0,94 | ×0,94 | ×1,12 | – | 3 | zóna 4 |
| Arkánní (Arcane) | +14 % násobiče, +12 % cooldownu. Růžový efekt. | ×1,14 | ×1,12 | ×1 | – | 5 | zóna 6 |
| Ozvěnový (Echo) | +8 % násobiče i efektu, +10 % cooldownu. Tyrkysový efekt. | ×1,08 | ×1,1 | ×1,08 | – | 6 | zóna 7, prestige 1 |

Tvary a cíle (Shapes):

| Komponenta (Component) | Popis | Násobič | Cooldown × | Efekt × | Krit | Esence | Odemknutí |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Jeden zásah (Single Hit) | Celý násobič v jednom zásahu. | ×1 | ×1 | ×1 | – | 0 | zóna 1 |
| Soustředěný (Focused) | +12 p. b. kritu, +8 % cooldownu. | ×1 | ×1,08 | ×1 | +12 % | 3 | zóna 2 |
| Dvojitý (Twin) | 2 zásahy (násobič se dělí), každý hází krit. +6 % násobiče. | ×1,06 | ×1 | ×1 | – | 4 | zóna 3 |
| Salva (Barrage) | 4 zásahy (násobič se dělí), +14 % násobiče, +15 % cooldownu. | ×1,14 | ×1,15 | ×1 | – | 7 | zóna 5 |
| Plošný (Wide) | Přenese 45 % přebytku po zabití na dalšího nepřítele. −5 % násobiče. | ×0,95 | ×1 | ×1 | – | 5 | zóna 4 |
| Rychlý (Swift) | −22 % cooldownu, −16 % násobiče a efektu. | ×0,84 | ×0,78 | ×0,84 | – | 4 | zóna 3 |

Spouštěče (Triggers):

| Komponenta (Component) | Popis | Násobič | Cooldown × | Efekt × | Krit | Esence | Odemknutí |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Okamžitý (Instant) | Efekt platí hned při dopadu, bez podmínky. | ×1 | ×1 | ×1 | – | 0 | zóna 1 |
| Ozvěnové opakování (Echo Repeat) | Po 1 s se schopnost zopakuje na 40 % síly. +18 % cooldownu. | ×1 | ×1,18 | ×1 | – | 8 | zóna 6, prestige 1 |
| Combo škálování (Combo Scaling) | +4 % násobiče za každý combo level nad 1 (max +36 %). −8 % základu. | ×0,92 | ×1 | ×1 | – | 6 | zóna 4 |
| Lovec bossů (Boss Hunter) | +45 % proti elitám a bossům, −15 % proti běžným nepřátelům. | ×1 | ×1 | ×1 | – | 6 | zóna 5 |
| Strážce (Guardian) | Pod 40 % životů hrdiny +50 % násobiče i efektu; jinak −10 %. | ×0,9 | ×1 | ×0,9 | – | 5 | zóna 3 |
| Zahajovač (Opener) | +40 % proti nepříteli nad 70 % životů, −12 % pod nimi. | ×1 | ×1 | ×1 | – | 5 | zóna 4 |

Vedlejší efekty (Riders):

| Komponenta (Component) | Popis | Násobič | Cooldown × | Efekt × | Krit | Esence | Odemknutí |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Bez vedlejšího efektu (No Rider) | Jen efekt jádra, žádný přídavek ani cena navíc. | ×1 | ×1 | ×1 | – | 0 | zóna 1 |
| Hořící stopa (DoT) (Burning Trail (DoT)) | Navíc DoT 18 % zásahu/s na 4 s. | ×1 | ×1 | ×1 | – | 5 | zóna 2 |
| Mrazivá stopa (Chilling Trail) | Navíc zpomalení útoku o 20 % na 4 s. | ×1 | ×1 | ×1 | – | 4 | zóna 2 |
| Odhalení (Exposure) | Navíc +12 % přijatého poškození na 5 s. | ×1 | ×1 | ×1 | – | 5 | zóna 3 |
| Útlum (Dampening) | Navíc −12 % poškození nepřítele na 5 s. | ×1 | ×1 | ×1 | – | 4 | zóna 3 |
| Ochranná stopa (Warding Trail) | Navíc štít 10 % max. životů na 6 s. | ×1 | ×1 | ×1 | – | 5 | zóna 3 |
| Obnovující stopa (Renewing Trail) | Navíc vyléčí 8 % max. životů. | ×1 | ×1 | ×1 | – | 5 | zóna 3 |
| Zuřivá stopa (Furious Trail) | Navíc +10 % poškození hrdiny na 6 s. | ×1 | ×1 | ×1 | – | 6 | zóna 4 |
| Hladová stopa (Hungry Trail) | Navíc vysaje 30 % způsobeného poškození. | ×1 | ×1 | ×1 | – | 6 | zóna 4 |
| Jiskřivá stopa (Sparking Trail) | Navíc +8 bodů combo baru. | ×1 | ×1 | ×1 | – | 4 | zóna 2 |
| Časová stopa (Temporal Trail) | Navíc zkrátí ostatní cooldowny o 15 %. | ×1 | ×1 | ×1 | – | 7 | zóna 6 |

Cena a riziko (Risk):

| Komponenta (Component) | Popis | Násobič | Cooldown × | Efekt × | Krit | Esence | Odemknutí |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Bez rizika (No Risk) | Žádná cena navíc, čistý efekt jádra. | ×1 | ×1 | ×1 | – | 0 | zóna 1 |
| Krvavá cena (Blood Price) | Seslání stojí 6 % aktuálních životů, +22 % násobiče i efektu. Nikdy nezabije. | ×1,22 | ×1 | ×1,22 | – | 4 | zóna 4 |
| Dlouhý cooldown (Long Cooldown) | +45 % cooldownu, +30 % násobiče a +20 % efektu. | ×1,3 | ×1,45 | ×1,2 | – | 3 | zóna 2 |
| Skleněné dělo (Glass Cannon) | +35 % násobiče, ale hrdina při seslání utrží poškození 4 % max. životů (štít ho pohltí). | ×1,35 | ×1 | ×1 | – | 6 | zóna 6, prestige 1 |

- Cena vytvoření = esence jádra a komponent a zlato podle síly kombinace; přesnou cenu vždy ukáže náhled před zaplacením. Esence: elita +2, boss +6, jen aktivní hraní.

## Ceny a měny

Esence schopností a zlato při vytvoření a přepracování, zlato při vylepšování úrovní. Rozebrání vrací 60 % esence.

## Vazby na ostatní systémy

Jádra popisuje typy-schopnosti.md, stropy pravidla-schopnosti.md, sloty a popisky schopnosti.md, esenci a materiály meny-a-materialy.md, ikonu a VFX graficky-manual-assetu.md a efekty-fx.md.

## Editor

Kategorie Jádra schopností a Komponenty schopností (síla komponent); změny přepočítají náhled i existující vlastní schopnosti okamžitě.

## Budoucí rozšiřování

Nová komponenta musí mít popis, logiku, cenu, odemknutí a místo v DPS rozpočtu; počet kombinací se přepočítá všude, kde se uvádí. Nový slot pro vlastní schopnost se nepřidává bez pravidel slotů.

## Známá omezení

Vlastní schopnost nahrazuje třídní v slotu, takže silná kombinace může vytlačit identitu třídy; DPS strop a cooldown to drží v mezích, ale volba je na hráči. Spouštěče se hodnotí v boji, ne v náhledu – náhled ukazuje základní statistiky.
