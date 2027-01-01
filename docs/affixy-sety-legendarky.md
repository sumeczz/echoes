# Affixy, sety a legendární zbraně (Affixes, sets and legendary weapons)

> Ozvěny pixelového království (Echoes of the Pixel Kingdom) · verze 1.7.0 „Kniha království“ · čísla a vzorce jsou výchozí data verze; editor je může změnit. Rozcestník: [README.md](README.md).

## Účel

Affixy tvarují předmět nad rámec síly kusu, sety odměňují skládání 2 a 4 kusů a legendární zbraně jsou pojmenované unikáty s vlastní misí a efektem. Ozvěnové předměty nesou jeden ze 6 unikátních efektů pro ozvěny, věž a combo.

## Odemknutí a ovládání

Affixy padají s lootem podle vzácnosti od startu. Sety se objevují od zóny 4 na epickém a lepším lootu a z expedic; album setů ukazuje nalezené kusy. Legendární zbraň vyzvedneš po splnění její mise v panelu Rozbřesku / alba; každou jen jednou.

## Pravidla a fungování

- 20 typů affixů, každý patří ke slotům a padá váženě podle slotu (3× častěji na svém slotu), bez duplicit na jednom kusu. Překování affixy přehodí za krystaly, jeden affix jde zamknout.
- Set má 4 kusy; bonus za 2 kusy a další za 4 kusy, škálované bonusem setů ze stromu úsvitu. Počítají se unikátní kusy, duplicitní kus bonus nezvedá.
- Legendární zbraň je zamknutá, má sílu podle nejvyšší zóny × násobič legendární vzácnosti × vlastní násobič, 3 affixy, vlastní asset, FX a unikátní efekt do derived výpočtu.
- Ozvěnový efekt kusu: Zesílení ozvěn, Ochrana věže, Vlna comba, Hledač střepů, Život ozvěn a Zhouba věže; každý kus navíc nese 8 bodů souvisejícího atributu.

## Čísla a vzorce

| Affix (Affix) | Statistika | Základní hodnota | Sloty |
| --- | --- | --- | --- |
| Poškození (Damage) | damage | 0,06 | Zbraň, Gem do zbraně, Prsten, Amulet, Rukavice |
| Kritická šance (Crit chance) | critChance | 0,02 | Zbraň, Prsten, Rukavice, Amulet |
| Rychlost útoku (Attack speed) | attackSpeed | 0,06 | Zbraň, Boty, Rukavice, Gem do zbraně |
| Životy (Health) | maxHp | 0,06 | Zbroj, Helma, Štít / kniha, Plášť, Boty |
| Bonus zlata (Gold bonus) | goldBonus | 0,06 | Prsten, Amulet, Plášť, Boty |
| Štěstí (Luck) | luck | 0,06 | Amulet, Plášť, Prsten, Boty |
| Síla klepnutí (Tap power) | tapPower | 0,06 | Zbraň, Rukavice, Prsten, Gem do zbraně |
| Regenerace (Regeneration) | regeneration | 0,06 | Zbroj, Amulet, Štít / kniha, Helma |
| Síla (Strength) | strength | 0,08 | Zbraň, Rukavice, Zbroj, Štít / kniha |
| Obratnost (Dexterity) | dexterity | 0,08 | Zbraň, Boty, Rukavice, Plášť |
| Inteligence (Intellect) | intellect | 0,08 | Zbraň, Helma, Prsten, Amulet, Štít / kniha |
| Vitalita (Vitality) | vitality | 0,08 | Zbroj, Helma, Štít / kniha, Boty |
| Obrana (Defense) | defense | 0,08 | Zbroj, Štít / kniha, Boty, Helma |
| Odolnost (Resistance) | resistance | 0,08 | Plášť, Štít / kniha, Zbroj, Amulet |
| Kritické poškození (Crit damage) | critDamage | 0,08 | Zbraň, Prsten, Rukavice, Amulet |
| Vysátí života (Lifesteal) | lifesteal | 0,012 | Zbraň, Prsten, Rukavice, Amulet |
| Redukce cooldownů (Cooldown reduction) | cooldownReduction | 0,02 | Helma, Amulet, Prsten, Gem do zbraně |
| Bonus zkušeností (XP bonus) | xpBonus | 0,06 | Prsten, Amulet, Helma, Plášť |
| Šance na loot (Loot chance) | lootChance | 0,015 | Boty, Plášť, Prsten, Amulet |
| Štít (Shield) | shield | 0,05 | Štít / kniha, Zbroj, Amulet, Plášť |

| Set (Set) | Kusy | Bonus 2 kusy | Bonus 4 kusy |
| --- | --- | --- | --- |
| Set úsvitu (Dawn Set) | Čepel úsvitu, Zbroj prvního světla, Koruna rozbřesku, Sluneční přívěsek | +12 % poškození | +30 % poškození ultimátky |
| Set ozvěn (Echo Set) | Kniha ozvěn, Róba sboru, Rukavice comba, Prsten první ozvěny | +20 % síly ozvěn | Combo bar se při klepání nabíjí o 50 % rychleji |
| Set bouře (Storm Set) | Bleskový luk, Rukavice hromu, Boty vichřice, Prsten bouře | +6 % kritické šance | +60 % síly kliku |
| Set věčného ledu (Eternal Frost Set) | Štít ledovce, Helma ledové královny, Krunýř mrazu, Boty věčného ledu | +25 % životů | +20 % poškození |
| Set popela (Ash Set) | Kladivo popela, Kápě horníka, Pařáty pece, Talisman žáru | +30 % zlata | +10 % štěstí na loot |
| Set hvězd (Star Set) | Hůl souhvězdí, Róba prázdnoty, Obruč hvězd, Přívěsek novy | +25 % zkušeností | +35 % síly ozvěn |

| Legendární zbraň (Legendary weapon) | Mise | Cíl | Násobič síly | Efekt |
| --- | --- | --- | --- | --- |
| Rozbřesk – čepel prvního světla (Daybreak – Blade of First Light) | Poraz 25 bossů zón. | 25 | ×1,6 | Ultimátka +50 % poškození |
| Sborový luk (Choir Bow) | Dosáhni 10. patra Věže ozvěn. | 10 | ×1,6 | Ozvěny +40 % síly |
| Kladivo comba (Hammer of Combo) | Zasaď 100 povýšení comba. | 100 | ×1,6 | Combo bar se při klepání nabíjí o 80 % rychleji |
| Čepel dvanácti praporů (Blade of Twelve Banners) | Získej celkem 1 000 reputace frakcí. | 1000 | ×1,7 | +50 % zlata |
| Hůl poutníka ozvěn (Staff of the Echo Wanderer) | Dokonči 5 expedic ozvěn. | 5 | ×1,7 | Expedice +60 % odměn |
| Dýka zatmění (Eclipse Dagger) | Proveď 1 Zatmění. | 1 | ×1,8 | +10 % kritické šance |

| Ozvěnový efekt (Echo effect) | Účinek |
| --- | --- |
| Zesílení ozvěn (Echo Amplification) | Ozvěny +15 % poškození. |
| Ochrana věže (Tower Ward) | Ve Věži ozvěn dostáváš −12 % poškození. |
| Vlna comba (Combo Surge) | Combo bar se při klepání nabíjí o 40 % rychleji. |
| Hledač střepů (Shard Finder) | +1 střep ozvěn z bossů věže a výzev. |
| Život ozvěn (Echo Vitality) | Ozvěny mají +30 % životů ve výzvách. |
| Zhouba věže (Tower Bane) | +18 % poškození bossům věže. |

## Ceny a měny

Překování stojí krystaly podle vzácnosti (1/2/3/5/7, zamknutý affix +1). Sety a legendárky se nekupují; legendárka se vyzvedává po misi zdarma.

## Vazby na ostatní systémy

Loot a vzácnost (loot-a-vzacnost.md), inventář a detail (inventar-a-predmety.md), Rozbřesk a strom úsvitu škálují sety (rozbresk.md), expedice dávají kusy setů (expedice.md), album zapisuje nálezy (achievementy-tituly-album.md).

## Editor

Kategorie Affixy, Sety výbavy, Kusy setů, Legendární zbraně a Ozvěnové předměty. Hodnota setu v editoru přepíše bonus 2 kusů, hodnota 2 bonus 4 kusů.

## Budoucí rozšiřování

Nový affix potřebuje statistiku, sloty, základní hodnotu a ikonu statistiky v detailu. Nový set potřebuje 4 kusy, bonusy 2/4 a assety kusů; nová legendárka misi, efekt, asset a FX. Crafting sety ani legendárky nevyrábí ani po rozšíření.

## Známá omezení

Setový bonus se v detailu jednoho kusu ukazuje jako informace o setu; přesný dopad nasazení počítá až porovnání statistik před/po s celou výbavou. Legendární zbraň je jedna na misi a po rozebrání se znovu nevyzvedne.
