# Achievementy, tituly a album (Achievements, titles and album)

> Ozvěny pixelového království (Echoes of the Pixel Kingdom) · verze 1.7.0 „Kniha království“ · čísla a vzorce jsou výchozí data verze; editor je může změnit. Rozcestník: [README.md](README.md).

## Účel

Achievementy odměňují milníky napříč hrou střepy času, tituly označují zvláštní činy u jména hrdiny a album je sbírka legendárních, ozvěnových a setových kusů, které jsi našel. Spolu dávají dlouhodobé cíle mimo hlavní progresi zón a prestige vrstev.

## Odemknutí a ovládání

Achievementy běží od startu a vyplácejí se automaticky při dosažení metriky, bez vyzvedávání. Album se odemkne po 3 záznamech. Aktivní titul vybíráš v albu / panelu titulů; první získaný titul se nastaví automaticky.

## Pravidla a fungování

- Metriky achievementů: zabití, bossové, nejvyšší zóna, úroveň, klepnutí, combo level a povýšení, loot, prestige, počet ozvěn, celkem zlata, věž, výzvy, mazlíčci, reputace frakcí, události, expedice, Rozbřesky, kusy setů, legendárky, úrovně stromu klikání a celkem jisker.
- Album zapisuje legendární a ozvěnové předměty a kusy setů jazykově nezávislým klíčem, takže přepnutí CS/EN duplicitu nevytvoří. Album setů sleduje nalezené kusy setů zvlášť.
- Tituly se získávají za věž, výzvy, frakce, expedice, sety, legendárky, Rozbřesk a další činy; titul nemá statistický bonus, je to označení.

## Čísla a vzorce

- Achievementů je 126 v editoru; každý má práh metriky (hodnota) a odměnu ve střepech času (hodnota 2). Titulů je 16:

| Titul (Title) | ID |
| --- | --- |
| Adept ozvěn (Echo Adept) | title-echo-adept |
| Sbormistr (Choirmaster) | title-choirmaster |
| Strážce ozvěn (Echo Keeper) | title-echo-keeper |
| Hlas bouře (Voice of the Storm) | title-storm-voice |
| Tichý (The Silent One) | title-silent-one |
| Hlas ozvěn (Voice of Echoes) | title-voice-of-echoes |
| Lezec věže (Tower Climber) | title-tower-5 |
| Strážce schodiště (Stair Warden) | title-tower-10 |
| Pán pater (Lord of Floors) | title-tower-25 |
| Vrchol ozvěn (Summit of Echoes) | title-tower-50 |
| Legenda frakce (Faction Legend) | title-faction-legend |
| Strážce mazlíčků (Pet Keeper) | title-pet-keeper |
| Nositel rozbřesku (Dawnbearer) | title-dawnbreaker |
| Vůdce expedic (Expedition Leader) | title-expedition-leader |
| Sběratel setů (Set Collector) | title-set-collector |
| Nositel legendy (Legend Bearer) | title-legend-bearer |

- Titul sběratele setů je za 12 nalezených kusů setů, titul vůdce expedic za 10 dokončených expedic, titul legendy frakce za hodnost 4 některé frakce.

## Ceny a měny

Achievementy vydělávají střepy času do konstelace; tituly a album nic nestojí ani nevydělávají měnu.

## Vazby na ostatní systémy

Konstelace utrácí střepy (konstelace-a-talenty.md), loot plní album (loot-a-vzacnost.md), věž, výzvy, frakce a expedice dávají tituly.

## Editor

Kategorie Achievementy (práh a odměna), Tituly a Album legend. Metrika achievementu je v druhu prvku.

## Budoucí rozšiřování

Nový achievement potřebuje metriku, kterou engine opravdu sleduje, práh a odměnu; nový titul čin, který jde ověřit v savu. Album zapisuje jen vzácné kusy, ne běžný loot.

## Známá omezení

Achievement se vyplatí jednou; po Zatmění a Rozbřesku se znovu nevydělává. Album je záznam nálezů, ne sklad – rozebraný kus v albu zůstane.
