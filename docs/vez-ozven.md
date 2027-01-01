# Věž ozvěn (Echo Tower)

> Ozvěny pixelového království (Echoes of the Pixel Kingdom) · verze 1.7.0 „Kniha království“ · čísla a vzorce jsou výchozí data verze; editor je může změnit. Rozcestník: [README.md](README.md).

## Účel

Věž ozvěn (Síně ozvěn) je nekonečná výzva: každé patro je boss s mutací patra a týdenními affixy, odměnou jsou střepy ozvěn, prach, krystaly, zlato, XP a ozvěnové předměty. Nejvyšší patro je rekord hráče a žebříčková metrika.

## Odemknutí a ovládání

Věž se odemkne dosažením zóny 3. V Síních ozvěn vstoupíš do věže, bojuješ patro po patru a můžeš odejít zpět do zóny; postup pater a nejlepší patro se ukládají. Checkpoint a tituly jsou každých 5 pater.

## Pravidla a fungování

- Boss patra rotuje z 8 bossů věže, mutace patra rotuje Štít, Rychlost, Zlatá horečka a Combo pole. Týdenní affixy věže se mění podle ISO týdne a násobí životy, poškození a odměny i bonusy hrdiny, ozvěn a comba.
- Síla patra škáluje s nejvyšší zónou hráče a patrem; obtížnost a mutace platí jako v zónách. Ozvěnový předmět padá každé 5. patro zaručeně, jinak s šancí 30 %, se silou podle patra.
- Turnaj ozvěn (týdenní událost) násobí střepy ozvěn z věže ×1,5 a poškození ozvěn ve věži ×1,2.

## Čísla a vzorce

| Boss věže (Tower boss) | Násobič životů | Interval (s) |
| --- | --- | --- |
| Strážce prvního patra (Warden of the First Floor) | ×1 | 4,2 |
| Ozvěna rytíře (Echo of the Knight) | ×1,3 | 4,4 |
| Matka střepů (Mother of Shards) | ×1,6 | 4,6 |
| Tichý zvoník (Silent Bellringer) | ×1,9 | 4,2 |
| Pán schodiště (Lord of the Stair) | ×2,2 | 4,4 |
| Dvojník krále (King's Double) | ×2,5 | 4,6 |
| Srdce věže (Heart of the Tower) | ×2,8 | 4,2 |
| Poslední ozvěna (The Last Echo) | ×3,1 | 4,4 |

| Týdenní affix (Weekly affix) | Popis |
| --- | --- |
| Bouře ozvěn (Echo storm) | Ozvěny +30 % poškození, boss +15 % životů. |
| Křehké zdi (Brittle walls) | Boss −20 % životů, +25 % poškození. |
| Combo pole (Combo field) | Aktivní klepání nabíjí combo bar dvakrát rychleji, boss +10 % životů. |
| Chamtivá klenba (Greedy vault) | +50 % odměn, boss +20 % životů i poškození. |
| Hbitý strážce (Swift warden) | Boss útočí o 35 % rychleji. |
| Zkouška hrdiny (Hero trial) | Hrdina +25 % poškození, ozvěny −15 %. |
| Zkouška ozvěn (Echo trial) | Ozvěny +25 % poškození, hrdina −15 %. |
| Železná ozvěna (Iron echo) | Boss +35 % životů, odměny +30 %. |

- Životy patra = 300 × 3,85^(nejvyšší zóna−1, nejvýše 11) × 2,4 × 1,10^(patro−1) × týdenní affixy × mutace × boss × obtížnost. Poškození = 13 × 3,0^(nejvyšší zóna−1) × 2,2 × 1,085^(patro−1) × affixy × obtížnost.
- Odměna patra: střepy ozvěn nejméně 1, jinak (3 + patro × 0,8) × násobek odměn + bonus hledače střepů; prach, krystaly každé 5. patro, zlato a XP podle nejvyšší zóny a patra.
- Aktuální týdenní affixy podle dat hry při generování dokumentace: Křehké zdi, Zkouška hrdiny (mění se každý ISO týden).

## Ceny a měny

Vstup je zdarma; věž vydělává střepy ozvěn na vylepšování ozvěn, prach, krystaly a ozvěnové předměty.

## Vazby na ostatní systémy

Ozvěny a jejich vylepšování (ozveny.md), mutace (elity-mutace-specialni-bossove.md), událost turnaje (udalosti.md), rekordy a žebříčky (web-wiki-rekordy.md), tituly věže (achievementy-tituly-album.md).

## Editor

Kategorie Bossové věže, Affixy věže a Balance. Týdenní výběr affixů je deterministický podle ISO týdne.

## Budoucí rozšiřování

Nový boss věže nebo affix musí zapadnout do rotace a násobků odměn; patro nesmí mít enrage ani časový limit, stejně jako bossové zón.

## Známá omezení

Věž škáluje s nejvyšší zónou, takže po postupu do nové zóny může být stejné patro těžší; nejlepší patro zůstává rekordem i tak. Týdenní affixy mohou patro dočasně ztížit.
