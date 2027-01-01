# 25 základních typů schopností (25 base ability types)

> Ozvěny pixelového království (Echoes of the Pixel Kingdom) · verze 1.7.0 „Kniha království“ · čísla a vzorce jsou výchozí data verze; editor je může změnit. Rozcestník: [README.md](README.md).

## Účel

25 základních typů (jader) je stavebnice procedurální dílny: útok, projektil, AoE, paprsek, DoT, kontrola, debuffy, podpora i speciální typy. Každý typ má základní popis, efekt, logiku, cíl, jasný účel, ikonu podle grafického manuálu a unikátní vizuální efekt (tvar a pohyb jádra v paletě elementu), takže každá kombinace v dílně vypadá a chová se podle svého jádra.

## Odemknutí a ovládání

Jádra se odemykají nejvyšší dosaženou zónou a počtem prestige; zamčená vidíš v dílně s podmínkou. Samotné jádro se nesesílá – sesílá se až vlastní schopnost složená v dílně (dilna-schopnosti.md).

## Pravidla a fungování

- Rodiny typů: poškození, DoT, kontrola, debuff, podpora a speciální. Heal, shield a buff jsou podpora; debuff, curse, poison, DoT a AoE mají vlastní jádra, ne jen přebarvený úder.
- Každé jádro nese násobič, cooldown, parametry efektu, cenu v esenci a odemknutí; komponenty dílny je dál upravují v mezích DPS stropu a stropů efektů.
- Logika a účel každého jádra jsou součástí jeho definice a ukazují se v dílně i wiki; tabulka níže je generovaná z týchž dat.

## Čísla a vzorce

| Typ (Core) | Rodina | Násobič | Cooldown | Cíl | Účel | Odemknutí | Esence |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Úder (Strike) | damage | ×1,3 | 16 s | Aktuální nepřítel | Spolehlivé poškození bez podmínek; dobrý základ pro kritické a combo buildy. | zóna 1 | 4 |
| Projektil (Projectile) | damage | ×1,25 | 15 s | Aktuální nepřítel | Časté sesílání a kritické buildy; synergie se stromem klikání (refund cooldownů). | zóna 1 | 4 |
| AoE výbuch (AoE Blast) | damage | ×1,7 | 34 s | Aktuální nepřítel | Farmení zón: výbuch neztrácí sílu na slabých nepřátelích a zrychluje cyklus k elitě a bossovi. | zóna 2 | 8 |
| Paprsek (Beam) | damage | ×1,9 | 42 s | Aktuální nepřítel | Burst okno pro družinu: paprsek otevře, ozvěny a ultimátka dokončí. | zóna 3 | 10 |
| Jed (Poison) | dot | ×0,8 | 26 s | Aktuální nepřítel | Dlouhé boje s bossy a elitami, kde se stackování stihne vyplatit. | zóna 1 | 6 |
| Krvácení (Bleed) | dot | ×0,85 | 30 s | Aktuální nepřítel | Tankové a golemové s obrovskými životy; krvácení roste s cílem, ne jen s hrdinou. | zóna 2 | 8 |
| Popálení (Burn) | dot | ×1 | 28 s | Aktuální nepřítel | Rychlé doražení a tlak na elity; opačný rytmus než jed a krvácení. | zóna 2 | 8 |
| Mráz (Frost) | control | ×0,9 | 26 s | Aktuální nepřítel | Přežití proti rychlým útočníkům a bossům; dává čas na léčení a cooldowny. | zóna 1 | 6 |
| Omráčení (Stun) | control | ×0,9 | 30 s | Aktuální nepřítel | Přerušení těžkého útoku a záchrana při nízkých životech; načasování je vše. | zóna 3 | 10 |
| Kletba (Curse) | debuff | ×0,7 | 36 s | Aktuální nepřítel | Jeden slot místo dvou debuffů; ideální proti bossům, kde záleží na obojím. | zóna 4 | 12 |
| Oslabení (Weaken) | debuff | ×0,75 | 30 s | Aktuální nepřítel | Hardcore přežití a dlouhé boje, kde hrdina nestíhá léčit. | zóna 2 | 8 |
| Zranitelnost (Vulnerability) | debuff | ×0,7 | 32 s | Aktuální nepřítel | Násobič celé družiny; nejsilnější s mnoha ozvěnami a vysokým combo levelem. | zóna 3 | 10 |
| Poprava (Execute) | damage | ×1,1 | 28 s | Aktuální nepřítel | Zkracuje nebezpečnou koncovku bosse a šetří životy hrdiny. | zóna 4 | 12 |
| Vysátí života (Life Drain) | support | ×1,1 | 26 s | Hrdina (a zásah na nepřítele) | Udržení v boji bez léčitele; škáluje s poškozením, ne s životy. | zóna 3 | 10 |
| Léčení (Heal) | support | ×0,6 | 32 s | Hrdina (a zásah na nepřítele) | Záchrana po těžkém zásahu a hardcore běhy bez léčitelské třídy. | zóna 1 | 6 |
| Štít (Shield) | support | ×0,7 | 34 s | Hrdina (a zásah na nepřítele) | Prevence místo léčení: seslat před telegrafovaným těžkým útokem. | zóna 2 | 8 |
| Posílení útoku (Attack Buff) | support | ×0,6 | 36 s | Hrdina (a zásah na nepřítele) | Burst okno před ultimátkou a bossem; kombinuj se zranitelností. | zóna 3 | 10 |
| Posílení klikání (Click Buff) | support | ×0,6 | 32 s | Hrdina (a zásah na nepřítele) | Aktivní hráči a strom klikání; nejvíc při vysokém combo levelu. | zóna 2 | 8 |
| Spěch (Haste) | support | ×0,8 | 38 s | Hrdina (a zásah na nepřítele) | Rotace s dlouhými cooldowny; spěch vrací silné schopnosti do hry dřív. | zóna 5 | 14 |
| Vyvolání ozvěny (Summon Echo) | special | ×0,8 | 44 s | Aktuální nepřítel | Buildy postavené na družině ozvěn po prestige; hodnota roste s počtem ozvěn. | zóna 5, prestige 1 | 16 |
| Řetěz (Chain) | damage | ×1,5 | 36 s | Aktuální nepřítel | Kritické buildy a spolehlivý součet bez jednoho obřího hodu. | zóna 5 | 14 |
| Odraz (Splash) | damage | ×1,2 | 30 s | Aktuální nepřítel | Plynulé farmení a čištění cyklu bez plýtvání přebytkem. | zóna 4 | 12 |
| Odhození (Knockback) | control | ×1 | 34 s | Aktuální nepřítel | Získání času před těžkým útokem; kontrola tempa boje bez stunu. | zóna 6 | 14 |
| Oběť (Sacrifice) | special | ×1,4 | 40 s | Aktuální nepřítel | Hráči s léčením a štíty, kteří cenu oběti umí pokrýt. | zóna 6, prestige 1 | 16 |
| Nova ozvěn (Echo Nova) | special | ×2,2 | 55 s | Aktuální nepřítel | Vrchol vlastní sady: jeden slot, který dělá poškození, plocha i combo. | zóna 7, prestige 1 | 20 |

- Základní DPS jádra = násobič / cooldown; finální vlastní schopnost musí po komponentách vejít do DPS stropu 0,075 a stropů efektů z pravidla-schopnosti.md.

## Ceny a měny

Cena jádra v esenci schopností je část ceny vytvoření vlastní schopnosti; esence padá z elit (+2) a bossů (+6) jen aktivním hraním.

## Vazby na ostatní systémy

Dílna skládá jádro s komponentami (dilna-schopnosti.md), pravidla hlídají stropy (pravidla-schopnosti.md), grafický manuál definuje ikonu jádra a elementu (graficky-manual-assetu.md), FX definuje tvar a pohyb efektu (efekty-fx.md).

## Editor

Kategorie Jádra schopností (násobič a cooldown jádra) a Komponenty schopností; změny platí okamžitě pro náhled i existující vlastní schopnosti.

## Budoucí rozšiřování

Nové jádro potřebuje rodinu, popis, logiku, účel, cíl, ikonu, unikátní FX tvar/pohyb, cenu, odemknutí a místo v DPS rozpočtu; bez unikátního účelu se nepřidává. Počet kombinací dílny se přepočítá a dokumentace i wiki se aktualizují.

## Známá omezení

Jádro samo neurčuje finální sílu – komponenty, úroveň vylepšení a statistiky hrdiny rozhodují o výsledku. Některá jádra jsou situační (poprava, oběť, odhození) a mimo svou situaci slabá záměrně.
