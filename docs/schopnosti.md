# Schopnosti (Abilities)

> Ozvěny pixelového království (Echoes of the Pixel Kingdom) · verze 1.7.0 „Kniha království“ · čísla a vzorce jsou výchozí data verze; editor je může změnit. Rozcestník: [README.md](README.md).

## Účel

Každá z 11 tříd má 4 schopnosti a vlastní ultimátku, celkem 55 schopností. Každá má vlastní násobič poškození, vlastní cooldown a vedlejší efekt podle jména: poškození v čase, zpomalení, omráčení, zranitelnost, oslabení, štít, léčení, buffy, vysátí života, popravu, nabíjení comba, refund cooldownů nebo oběť. Schopnosti jsou hráčův hlavní zásah do boje vedle klepání.

## Odemknutí a ovládání

Schopnosti se odemykají na úrovních běhu 1, 3, 5 a 8, ultimátka na úrovni 4; v každém běhu znovu. Sesíláš je klepnutím na ikonu pod arénou nebo klávesami 1–4, ultimátku tlačítkem nebo Q. Režim schopností v nastavení: ruční, automatický, nebo jen na bosse. Dlouhý stisk (mobil) / najetí myší (PC) ukáže popisek se statistikami a ikonami statistik. Vlastní schopnost z dílny může nahradit třídní v libovolném slotu 1–4 (dilna-schopnosti.md).

## Pravidla a fungování

- Poškození schopnosti = poškození zásahu hrdiny × násobič × (1 + Inteligence × 0,15 %) × (1 + 15 % za úroveň vylepšení) a dělí se mezi zásahy vícezásahové schopnosti; každý zásah hází krit zvlášť s bonusem kritu schopnosti.
- Popisek každé schopnosti ukazuje aktuální poškození s vybavením, základ a škálování, kritickou šanci a násobič, cooldown po redukci, dobu sesílání do dopadu, cíl, efekt a trvání, odhad DPS a hodnoty další úrovně. Čísla se generují z dat enginu, takže popis vždy sedí s fungováním.
- Efekt se uplatní při dopadu, ne při kliknutí; doba sesílání je nápřah + let z FX parametrů efektu. Cooldown běží jen aktivním hraním a zkracuje ho Redukce cooldownů (strop 40 %).
- Omráčení trvá na elitách a bossech poloviční dobu. DoT tiká každou sekundu aktivního času a zabíjí přes běžné poškození. Štít pohltí poškození před životy a síla štítu roste se statistikou Štít (strop +60 %). Oběť nikdy nesrazí hrdinu pod 1 HP. Léčí jen schopnost, která to říká v popisku – žádné skryté plošné léčení.
- Vylepšení schopnosti za zlato v panelu Hrdiny přidá +15 % násobiče i velikosti efektu za úroveň; trvání, počet zásahů a bonus kritu se úrovní nemění.

## Čísla a vzorce

| Třída | Slot | Schopnost (Ability) | Násobič | Cooldown | Efekt | Velikost | Trvání | Zásahy | Bonus kritu |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Rytíř | 1 | Štítový náraz (Shield Slam) | ×1,2 | 18 s | Omráčení nepřítele | 0 | 0,8 s | 1 | – |
| Rytíř | 2 | Výzva (Taunt) | ×0,7 | 28 s | Oslabení poškození nepřítele | 0,2 | 6 s | 1 | – |
| Rytíř | 3 | Odhodlání (Resolve) | ×0,8 | 35 s | Léčení hrdiny | 0,1 | 0 s | 1 | – |
| Rytíř | 4 | Poslední bašta (Last Bastion) | ×2,6 | 80 s | Štít hrdiny | 0,25 | 8 s | 1 | – |
| Rytíř | ULT | Hradba ozvěn (Echo Rampart) | ×5,5 | 50 s (Balance) | Štít hrdiny | 0,3 | 8 s | 1 | – |
| Lovec | 1 | Průrazný šíp (Piercing Arrow) | ×1,3 | 16 s | Bez vedlejšího efektu | 0 | 0 s | 1 | +25 % |
| Lovec | 2 | Salva (Volley) | ×1,2 | 30 s | Bez vedlejšího efektu | 0 | 0 s | 3 | – |
| Lovec | 3 | Past (Snare) | ×0,8 | 32 s | Zpomalení útoku nepřítele | 0,35 | 5 s | 1 | – |
| Lovec | 4 | Déšť šípů (Arrow Rain) | ×3,4 | 85 s | Bez vedlejšího efektu | 0 | 0 s | 5 | – |
| Lovec | ULT | Poslední šíp (Final Arrow) | ×7,5 | 50 s (Balance) | Bez vedlejšího efektu | 0 | 0 s | 1 | +30 % |
| Mág | 1 | Ohnivá koule (Fireball) | ×1,4 | 20 s | Poškození v čase (DoT) | 0,3 | 4 s | 1 | – |
| Mág | 2 | Ledový střep (Ice Shard) | ×1 | 24 s | Zpomalení útoku nepřítele | 0,3 | 4 s | 1 | – |
| Mág | 3 | Arkánní vlna (Arcane Wave) | ×1,6 | 45 s | Zranitelnost nepřítele | 0,2 | 6 s | 1 | – |
| Mág | 4 | Meteor (Meteor) | ×4,2 | 95 s | Bez vedlejšího efektu | 0 | 0 s | 1 | +15 % |
| Mág | ULT | Srdce bouře (Heart of the Storm) | ×8 | 50 s (Balance) | Poškození v čase (DoT) | 0,5 | 6 s | 1 | – |
| Klerik | 1 | Svatý úder (Holy Strike) | ×0,9 | 18 s | Léčení hrdiny | 0,06 | 0 s | 1 | – |
| Klerik | 2 | Požehnání (Blessing) | ×0,6 | 30 s | Posílení poškození hrdiny | 0,15 | 8 s | 1 | – |
| Klerik | 3 | Obnova (Renewal) | ×0,7 | 40 s | Léčení hrdiny | 0,18 | 0 s | 1 | – |
| Klerik | 4 | Vzkříšení světla (Light Rebirth) | ×2,4 | 85 s | Léčení hrdiny | 0,3 | 0 s | 1 | – |
| Klerik | ULT | Rozsudek světla (Judgement of Light) | ×6 | 50 s (Balance) | Léčení hrdiny | 0,25 | 0 s | 1 | – |
| Zloděj | 1 | Zákeřný řez (Sneak Cut) | ×1,2 | 15 s | Bez vedlejšího efektu | 0 | 0 s | 1 | +30 % |
| Zloděj | 2 | Jed (Poison) | ×0,8 | 28 s | Poškození v čase (DoT) | 0,28 | 6 s | 1 | – |
| Zloděj | 3 | Stínový krok (Shadow Step) | ×1,1 | 35 s | Zkrácení cooldownů schopností | 0,3 | 0 s | 1 | – |
| Zloděj | 4 | Tisíc řezů (Thousand Cuts) | ×3,2 | 80 s | Bez vedlejšího efektu | 0 | 0 s | 8 | – |
| Zloděj | ULT | Stín smrti (Death's Shadow) | ×7 | 50 s (Balance) | Poprava (bonus proti slabým) | 1 | 0 s | 1 | – |
| Nekromant | 1 | Kletba hniloby (Rot Curse) | ×0,9 | 22 s | Zranitelnost nepřítele | 0,25 | 8 s | 1 | – |
| Nekromant | 2 | Vysátí života (Life Drain) | ×1,1 | 26 s | Vysátí života | 0,6 | 0 s | 1 | – |
| Nekromant | 3 | Kostěný oštěp (Bone Spear) | ×1,7 | 40 s | Bez vedlejšího efektu | 0 | 0 s | 1 | +20 % |
| Nekromant | 4 | Armáda mrtvých (Army of Dead) | ×2,8 | 90 s | Posílení ozvěn | 0,4 | 10 s | 1 | – |
| Nekromant | ULT | Král mrtvých (King of the Dead) | ×6,5 | 50 s (Balance) | Posílení ozvěn | 0,6 | 10 s | 1 | – |
| Paladin ozvěn | 1 | Soud (Judgement) | ×1,3 | 20 s | Poprava (bonus proti slabým) | 0,8 | 0 s | 1 | – |
| Paladin ozvěn | 2 | Aura ochrany (Guard Aura) | ×0,7 | 30 s | Štít hrdiny | 0,15 | 8 s | 1 | – |
| Paladin ozvěn | 3 | Svaté kladivo (Holy Hammer) | ×1,6 | 42 s | Omráčení nepřítele | 0 | 1,2 s | 1 | – |
| Paladin ozvěn | 4 | Úsvit (Dawnbreak) | ×3 | 90 s | Léčení hrdiny | 0,2 | 0 s | 1 | – |
| Paladin ozvěn | ULT | Soud úsvitu (Dawn Judgement) | ×7 | 50 s (Balance) | Štít hrdiny | 0,25 | 8 s | 1 | – |
| Černokněžník | 1 | Pekelný šíp (Hell Bolt) | ×1,3 | 18 s | Poškození v čase (DoT) | 0,35 | 5 s | 1 | – |
| Černokněžník | 2 | Oběť (Sacrifice) | ×0,7 | 32 s | Oběť životů za sílu | 0,25 | 8 s | 1 | – |
| Černokněžník | 3 | Chaos (Chaos) | ×1,9 | 45 s | Bez vedlejšího efektu | 0 | 0 s | 1 | +20 % |
| Černokněžník | 4 | Konec světa (World's End) | ×4,5 | 100 s | Poškození v čase (DoT) | 0,6 | 6 s | 1 | – |
| Černokněžník | ULT | Pekelná brána (Hellgate) | ×8,5 | 50 s (Balance) | Zranitelnost nepřítele | 0,3 | 8 s | 1 | – |
| Bard comba | 1 | Akord (Chord) | ×0,9 | 16 s | Okamžité nabití combo baru | 6 | 0 s | 1 | – |
| Bard comba | 2 | Píseň odvahy (Song of Courage) | ×0,6 | 30 s | Posílení klikání a comba | 0,4 | 8 s | 1 | – |
| Bard comba | 3 | Disonance (Dissonance) | ×1,2 | 40 s | Oslabení poškození nepřítele | 0,2 | 6 s | 1 | – |
| Bard comba | 4 | Symfonie ozvěn (Echo Symphony) | ×2,6 | 85 s | Posílení ozvěn | 0,5 | 10 s | 1 | – |
| Bard comba | ULT | Poslední refrén (Final Refrain) | ×6 | 50 s (Balance) | Okamžité nabití combo baru | 30 | 0 s | 1 | – |
| Strážce úsvitu | 1 | Paprsek štítu (Shield Ray) | ×1,1 | 18 s | Štít hrdiny | 0,12 | 6 s | 1 | – |
| Strážce úsvitu | 2 | Ranní hlídka (Morning Watch) | ×0,8 | 30 s | Posílení poškození hrdiny | 0,12 | 8 s | 1 | – |
| Strážce úsvitu | 3 | Světlo naděje (Light of Hope) | ×0,8 | 38 s | Léčení hrdiny | 0,15 | 0 s | 1 | – |
| Strážce úsvitu | 4 | Rozbřesk nad bojištěm (Daybreak over the Battlefield) | ×2,8 | 90 s | Léčení hrdiny | 0,25 | 0 s | 1 | – |
| Strážce úsvitu | ULT | První světlo (First Light) | ×6,5 | 50 s (Balance) | Léčení hrdiny | 0,3 | 0 s | 1 | – |
| Prorok rozbřesku | 1 | Předzvěst (Omen) | ×1 | 16 s | Bez vedlejšího efektu | 0 | 0 s | 1 | +20 % |
| Prorok rozbřesku | 2 | Sluneční věštba (Solar Prophecy) | ×0,7 | 30 s | Posílení klikání a comba | 0,3 | 8 s | 1 | – |
| Prorok rozbřesku | 3 | Zrcadlo úsvitu (Mirror of Dawn) | ×1,4 | 42 s | Zranitelnost nepřítele | 0,2 | 6 s | 1 | – |
| Prorok rozbřesku | 4 | Proroctví prvního světla (Prophecy of First Light) | ×3 | 90 s | Okamžité nabití combo baru | 25 | 0 s | 1 | – |
| Prorok rozbřesku | ULT | Východ slunce (Sunrise) | ×7 | 50 s (Balance) | Posílení poškození hrdiny | 0,3 | 10 s | 1 | – |

- Velikost efektu znamená podle typu: DoT podíl zásahu za sekundu, zpomalení/zranitelnost/oslabení/buffy podíl, štít/léčení podíl maximálních životů, vysátí podíl způsobeného poškození, poprava bonusový podíl pod prahem životů nepřítele, nabití comba body combo baru, refund podíl zbývajících cooldownů, oběť bonus poškození za podíl aktuálních životů.
- Cena vylepšení schopnosti = 120 × 2,02^úroveň × 2,5^(nejvyšší zóna−1) zlata (viz vylepseni-hrdiny-za-zlato.md).

## Ceny a měny

Seslání je zdarma, platí se cooldownem. Vylepšení stojí zlato; vlastní schopnosti z dílny stojí esenci a zlato při tvorbě a pak se vylepšují stejně.

## Vazby na ostatní systémy

Pravidla a rozpočty slotů drží pravidla-schopnosti.md, 25 základních typů a procedurální tvorbu typy-schopnosti.md a dilna-schopnosti.md, ultimátku ultimatka.md, statistiky Inteligence a Redukce cooldownů statistiky-hrdiny.md, efekty a zvuk dopadu efekty-fx.md a zvuk-a-hudba.md.

## Editor

Kategorie Schopnosti: hodnota = násobič, hodnota 2 = cooldown, v detailu prvku efekt, velikost, práh, trvání, počet zásahů a bonus kritu. Popisky, wiki i validátor pravidel se přepočítají okamžitě.

## Budoucí rozšiřování

Nová třída dostane 4 schopnosti a ultimátku podle rozpočtů slotů v pravidla-schopnosti.md; jméno musí odpovídat efektu a každá schopnost potřebuje vlastní FX a zvukový podpis. Nový typ efektu musí nejdřív dostat strop v pravidlech a řádek v tomto dokumentu.

## Známá omezení

Schopnosti cílí na aktuálního nepřítele nebo hrdinu/družinu; volba cíle ve vícečlenném boji neexistuje, protože aréna má jednoho nepřítele. Automatický režim sesílá hned po nabití, takže nemusí trefit ideální okamžik na bosse – proto existuje režim jen na bosse.
