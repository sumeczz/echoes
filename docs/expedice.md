# Expedice ozvěn (Echo expeditions)

> Ozvěny pixelového království (Echoes of the Pixel Kingdom) · verze 1.7.0 „Kniha království“ · čísla a vzorce jsou výchozí data verze; editor je může změnit. Rozcestník: [README.md](README.md).

## Účel

Expedice posílají ozvěny na časovanou výpravu za zlatem, prachem, krystaly, střepy ozvěn a šancí na kus setu, vejce a úsvitný krystal. Během expedice ozvěny nebojují v aréně, takže volba družiny je rozhodnutí mezi silou v boji a odměnou výpravy.

## Odemknutí a ovládání

Expedice se odemknou prvním prestige; každá expedice navíc vyžaduje nejvyšší zónu podle cíle. Vybereš expedici a až 4 ozvěny, odešleš je a po doběhnutí aktivního času vyzvedneš odměnu. Současně běží nejvýše 2 expedice.

## Pravidla a fungování

- Doba expedice ubíhá jen aktivním hraním v popředí; mimo hru stojí a po návratu se nic nedopočítává. Hotová expedice zůstane k vyzvednutí.
- Síla družiny vůči cíli a složení rolí určují násobek odměny: každá jiná role +12 %, plná čtveřice +10 %, faktor síly se ořezává na 0,35–1,5.
- Předčasný návrat dá kvadraticky sníženou odměnu (podíl času na druhou), takže farmení vyslání a stažení se nevyplatí. Bonusové hody na set, vejce a úsvitný krystal jsou jen při plném dokončení.

## Čísla a vzorce

| Expedice (Expedition) | Doba aktivního času | Násobek odměn | Od zóny | Šance set / úsvitný krystal / vejce | Popis |
| --- | --- | --- | --- | --- | --- |
| Průzkum luk úsvitu (Dawn Meadows Survey) | 5 min | ×1 | 3 | 5 % / 0 % / 5 % | Krátká výprava po loukách. Zlato a prach pro začátek. |
| Houbový les: sběr spor (Mushroom Forest: Spore Harvest) | 15 min | ×2,2 | 4 | 10 % / 0 % / 8 % | Ozvěny sbírají vzácné spory. Prach a krystaly. |
| Písečné ruiny: hledání pokladu (Sand Ruins: Treasure Hunt) | 45 min | ×5 | 5 | 22 % / 3 % / 10 % | V ruinách leží zlato faraonů a občas kus setu. |
| Krystalové hlubiny: těžba (Crystal Depths: Mining) | 2 h | ×11 | 7 | 35 % / 10 % / 12 % | Těžba krystalů v hlubinách. Střepy ozvěn a krystaly. |
| Dračí hřbet: výstup (Dragonspine Ascent) | 6 h | ×26 | 9 | 55 % / 25 % / 20 % | Nebezpečný výstup. Velké odměny, šance na set i vejce. |
| Srdce ozvěn: pouť rozbřesku (Heart of Echoes: Daybreak Pilgrimage) | 12 h | ×55 | 11 | 80 % / 60 % / 30 % | Pouť k Srdci ozvěn. Největší odměny a úsvitné krystaly. |

- Doporučená DPS cíle = 26 × 3,1^(zóna expedice−1); faktor = 0,35 + 0,65 × (DPS družiny / doporučená DPS), ořezaný na 0,35–1,5. Odměna škáluje s nejvyšší zónou při vyslání, násobkem expedice, faktorem, složením a bonusem expedic z Rozbřesku.

## Ceny a měny

Vyslání je zdarma; expedice vydělávají zlato, prach, krystaly, střepy ozvěn a vzácně úsvitné krystaly, kus setu a vejce.

## Vazby na ostatní systémy

Ozvěny a role (ozveny.md), sety a legendárky (affixy-sety-legendarky.md), Rozbřesk bonus expedic (rozbresk.md), aktivní čas (save-migrace-aktivni-cas.md).

## Editor

Kategorie Expedice (doba a násobek odměn) a Balance (expeditionRewardMult). Zónová brána platí v logice, ne jen v UI.

## Budoucí rozšiřování

Nová expedice potřebuje dobu aktivního času, cílovou zónu, násobek a šance bonusů; offline doběhnutí se nezavádí. Více než 2 současné expedice vyžaduje přepočet síly družiny v aréně.

## Známá omezení

Dlouhé expedice trvají hodiny aktivního hraní, ne reálného času; to je záměr pravidla žádného offline progresu. Ozvěny na expedici chybí v aréně, věži i výzvách.
