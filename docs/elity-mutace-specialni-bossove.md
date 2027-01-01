# Elity, mutace, speciální nepřátelé a bossové (Elites, mutations, special enemies and bosses)

> Ozvěny pixelového království (Echoes of the Pixel Kingdom) · verze 1.7.0 „Kniha království“ · čísla a vzorce jsou výchozí data verze; editor je může změnit. Rozcestník: [README.md](README.md).

## Účel

Elity, bossové, mutace a speciální nepřátelé jsou brány a koření cyklu zóny: elita zkouší DPS a přežití uprostřed cyklu, boss uzavírá zónu, mutace mění pravidla každé 5. zóny a speciální nepřítel je vzácná odměnová příležitost.

## Odemknutí a ovládání

Elita se objeví po 5 zabitích v zóně (při lovu elit navíc po 3 a 8), boss po 10. Speciální nepřítel nahrazuje běžný spawn s šancí zóny 0–8 % podle povolených typů. Mutace platí automaticky v zóně 5 a 10 a rotuje ve věži.

## Pravidla a fungování

- Elita: životy ×3, poškození ×1,6, interval o 0,3 s kratší (nejméně 2,6 s), zlato ×5, XP ×4, šance na loot +50 procentních bodů, esence +2, úlomky +2, reputace +5 a šance na vejce mazlíčka zóny.
- Boss: životy podle definice bosse (výchozí ×6,2), poškození ×1,9, zlato ×18, XP ×10, loot zaručený, esence +6, úlomky +5, krystaly a střepy ozvěn navíc, reputace +15, vstupní titulek a telegraf těžkých útoků. Bez enrage a časového limitu.
- Omráčení na elitách a bossech trvá poloviční dobu; Odolnost snižuje jejich poškození navíc k Obraně.

## Čísla a vzorce

| Speciální nepřítel (Special enemy) | Životy × | Poškození × | Interval × | Zlato × | XP × | Loot bonus | Střepy ozvěn | Popis |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Zlatý nepřítel (Golden enemy) | ×0,8 | ×0,8 | ×0,85 | ×6 | ×1,5 | +35 % | 0 | Méně životů a rychlejší útok, ale ×6 zlato a +35 p. b. šance na loot. Lov ho dřív, než tě ukouše. |
| Pancéřovaný nepřítel (Armored enemy) | ×2,2 | ×1,1 | ×1,1 | ×2 | ×2,5 | +50 % | 0 | ×2,2 životů a pomalejší útok; odměna ×2 zlato, ×2,5 XP a +50 p. b. loot. Zkouška DPS jako mini-elita. |
| Rychlý nepřítel (Swift enemy) | ×0,7 | ×1,3 | ×0,65 | ×2,5 | ×2 | +25 % | 0 | Útočí o 35 % rychleji a tvrději, ale má málo životů; odměna ×2,5 zlato a ×2 XP. |
| Ozvěnový nepřítel (Echo-touched enemy) | ×1,4 | ×1,2 | ×0,95 | ×1,5 | ×1,5 | +25 % | 2 | Dotčený ozvěnou: silnější ve všem a po smrti dá +2 střepy ozvěn navíc. Objevuje se až od zóny 4. |

| Mutace (Mutation) | Účinek |
| --- | --- |
| Štítovaní nepřátelé (Shielded enemies) | Nepřátelé mají +40 % životů. |
| Rychlé útoky (Swift attacks) | Nepřátelé útočí o 30 % rychleji. |
| Zlatá horečka (Gold fever) | Dvojnásobné zlato, silnější nepřátelé. |
| Combo pole (Combo field) | Aktivní klepání nabíjí combo bar dvakrát rychleji. |

- Mutace v zónách: zóna 5 Štítovaní nepřátelé (+40 % životů), zóna 10 Rychlé útoky (interval / 1,3, nejméně 2,4 s). Zlatá horečka a Combo pole rotují ve věži a v pravidlech mutací.

## Ceny a měny

Elity a bossové jsou hlavní zdroj esence, úlomků, krystalů, střepů ozvěn a vajec; speciální nepřátelé platí rizikem za násobky odměn v tabulce.

## Vazby na ostatní systémy

Spawnování určuje četnost (spawnovani-nepratel.md), zóny a bossové brány (zony.md), věž používá mutace a týdenní affixy (vez-ozven.md), událost lov elit mění četnost elit (udalosti.md).

## Editor

Kategorie Bossové, Balance (eliteHpMult, eliteDmgMult, bossDmgMult), Pravidla spawnování (šance a typy speciálních) a Mutace věže.

## Budoucí rozšiřování

Nový speciální typ potřebuje násobky, odměny, povolené zóny, prefix jména a vizuální odlišení; nová mutace potřebuje pravidlo pro zóny i věž a záznam zde. Boss bez telegrafu těžkého útoku se nepřidává.

## Známá omezení

Speciální nepřítel se neobjevuje v zóně 1 a ozvěnový až od zóny 4; šance je na běžný spawn, takže ani při 8 % není zaručený v každém cyklu.
