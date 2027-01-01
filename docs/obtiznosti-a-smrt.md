# Obtížnosti a smrt (Difficulties and death)

> Ozvěny pixelového království (Echoes of the Pixel Kingdom) · verze 1.7.0 „Kniha království“ · čísla a vzorce jsou výchozí data verze; editor je může změnit. Rozcestník: [README.md](README.md).

## Účel

Dvě obtížnosti, normální a hardcore, a pravidlo smrti drží hardcore ladění hry: hra musí být obtížná, smrt má cenu a hardcore odměňuje riziko vyššími odměnami, ne trestem za čas.

## Odemknutí a ovládání

Obtížnost volíš při tvorbě postavy a mění ji v nastavení; hardcore postava je označená v HUD, rekordech i žebříčcích. Smrt se řeší automaticky bez dialogu, aby idle běh pokračoval.

## Pravidla a fungování

- Smrt hrdiny v zóně: návrat o zónu zpět (nejméně zóna 1), plné životy, cyklus zabití zóny se resetuje, combo level zůstává. Smrt ve věži nebo výzvě ukončí pokus bez odměny patra.
- Hardcore: nepřátelé mají násobek životů a poškození, odměny, střepy a zkušenosti jsou vyšší, interval bosse a výzvy je kratší. Combo bar na hardcore klesá rychleji.
- Léčení po zabití, štít, obrana a odolnost jsou obranné nástroje; žádná obtížnost nemá perma-death ani ztrátu výbavy.

## Čísla a vzorce

| Parametr (Parameter) | Normální | Hardcore |
| --- | --- | --- |
| Životy a poškození nepřátel | ×1 | ×– |
| Odměny a zkušenosti | ×1 | ×– |
| Střepy z prestige | ×1 | ×– |
| Interval bosse zóny | 3,6 s | 3,3 s |
| Interval výzvy ozvěn | 3,7 s | 3,4 s |
| Pokles combo baru | 0,5 %/s po 3 s | 0,75 %/s po 3 s |

## Ceny a měny

Obtížnost nic nestojí; hardcore vydělává víc zlata, zkušeností, střepů a odměn výzev a věže.

## Vazby na ostatní systémy

Boj a smrt v aréně (boj-a-arena.md), combo pokles (combo-klikani.md), prestige střepy (prestige.md), rekordy podle obtížnosti (web-wiki-rekordy.md).

## Editor

Balance parametry hardcoreEnemy, hardcoreReward a hardcoreShards; obtížnost postavy je v savu, ne katalogu.

## Budoucí rozšiřování

Nová obtížnost musí říct násobky nepřátel, odměn a pravidla smrti a oddělit rekordy. Perma-death se nepřidává do existující postavy bez samostatného režimu.

## Známá omezení

Hardcore je násobková obtížnost, ne nové mechaniky nepřátel; speciální nepřátelé a mutace jsou stejné, jen silnější.
