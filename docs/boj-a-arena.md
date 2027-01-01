# Boj a aréna (Combat and the arena)

> Ozvěny pixelového království (Echoes of the Pixel Kingdom) · verze 1.7.0 „Kniha království“ · čísla a vzorce jsou výchozí data verze; editor je může změnit. Rozcestník: [README.md](README.md).

## Účel

Aréna je hlavní obrazovka hry a místo, kde se odehrává veškerý boj: hrdina, až 4 aktivní ozvěny a aktivní mazlíček útočí automaticky na jednoho nepřítele, každý na vlastním útočném timeru. Žádné tahy a žádné střídání – pomalé těžké útoky každých 2,5–4,0 s znamenají, že každý zásah je vidět, má nápřah, let, dopad a doznění a poškození, číslo, částice i zvuk přicházejí přesně při dopadu. Hráč do boje zasahuje klepáním (combo), schopnostmi a ultimátkou.

## Odemknutí a ovládání

Boj běží od prvního spuštění, bez odemykání. Klepnutí nebo klik na nepřítele (nebo mezerník) je aktivní klepnutí comba, tlačítka schopností a ultimátky jsou pod arénou, panely se otevírají jako popup okna nad arénou a boj s otevřeným panelem běží dál, dokud je hra v popředí. Popisky nad postavami (nameplates) ukazují jméno, HP aktuální/maximální a zbývající attack cooldown v sekundách s plnícími se bary; žlutá zóna baru je nápřah před dopadem. Popisky jdou vypnout v nastavení, velikost a krytí pozadí nastavit v editoru (Balance: nameplateScale, nameplateOpacity).

## Pravidla a fungování

- Každý bojovník má vlastní timer: hrdina podle třídy a zbraně, ozvěna podle své třídy, mazlíček podle své definice, nepřítel podle archetypu (2,8–4,0 s), elita o 0,3 s rychleji (nejméně 2,6 s), boss podle definice bosse (výchozí 4,4 s).
- Nepřítel útočí na tank ozvěnu, pokud je aktivní a v boji; jinak na hrdinu. Těžký útok nepřítele ohlásí červený telegraf pod postavou a zvukové varování.
- Poškození hrdiny se počítá v derived výpočtu (logic.ts): (třída + výbava) × úroveň × vylepšení × progrese zbraně/gemu × konstelace × talenty × prestige vrstvy × mazlíček/frakce/sezóna/Rozbřesk × trvalá vylepšení × (1 + Síla × 0,12 %). Krit násobí kritickým násobičem (základ ×2,2).
- Utržené poškození hrdiny snižuje Obrana (až −45 %) a proti elitám, bossům a speciálním nepřátelům navíc Odolnost (až −40 %); štít ze schopností pohlcuje před životy. Oběť ani vlastní efekty Obrana nesnižuje.
- Aktivní efekty schopností (DoT, zpomalení, zranitelnost, oslabení, buffy, štít) vidíš jako čipy nahoře v aréně se zbývajícím časem; efekty běží jen aktivním časem a nestackují se samy se sebou nad stropy pravidel schopností.
- Léčení po zabití drží tempo: běžný nepřítel vyléčí 3 % maximálních životů (Balance: healOnKill), elita 10 %, boss doplní životy celé. Regenerace a vysátí života léčí průběžně (viz statistiky-hrdiny.md).
- Smrt hrdiny a obtížnosti popisuje obtiznosti-a-smrt.md; spawnování dalšího nepřítele spawnovani-nepratel.md.

## Čísla a vzorce

- Základní interval hrdiny = interval třídy × faktor zbraně, ořezaný na 2,5–4,0 s; po bonusech rychlosti nejméně 2,2 s a nejvýše 4,2 s. DPS = poškození zásahu / interval.
- Životy nepřítele = 300 × 3,85^(zóna−1) × 1,12^(zabití v zóně) × násobky archetypu/elity/bosse/mutace/spawn škálování/speciálního typu/obtížnosti. Poškození nepřítele = 13 × 3,0^(zóna−1) × 1,10^(zabití v zóně) × tytéž násobky. Základy a růsty jsou v editoru (Balance: enemyHpBase, enemyHpGrowth, enemyDmgBase, enemyDmgGrowth).
- Kritická šance má strop 85 %, kritický násobič začíná na ×2,2 a zvedá ho affix Kritické poškození a trvalé vylepšení Divokost.
- Odměny za zabití: zlato = 9 × 2,95^(zóna−1) × bonus zlata × obtížnost × násobky elity (×5), bosse (×18), mutace a speciálního typu, s náhodným rozptylem; XP = 13 × 2,9^(zóna−1) × bonus XP × obtížnost × elita ×4 / boss ×10.

## Ceny a měny

Samotný boj nic nestojí. Z boje padá zlato, XP, loot, esence a úlomky (elity a bossové), reputace frakce, body událostí a z bosse navíc krystaly a střepy ozvěn. Přehled měn je v meny-a-materialy.md.

## Vazby na ostatní systémy

Combo a strom klikání (combo-klikani.md, strom-klikani.md), schopnosti a ultimátka (schopnosti.md, ultimatka.md), ozvěny a mazlíčci jako spolubojovníci (ozveny.md, mazlicci.md), zóny a spawnování (zony.md, spawnovani-nepratel.md), věž, výzvy a denní výzva jako zvláštní režimy boje (vez-ozven.md, vyzvy-ozven.md, denni-vyzva.md), efekty a zvuk dopadu (efekty-fx.md, zvuk-a-hudba.md).

## Editor

Kategorie Balance (základy a růsty nepřátel, léčení po zabití, popisky), Třídy, Zóny, Nepřátelé, Bossové, Pravidla spawnování, FX efekty a Zvuky. Změna čísla se projeví okamžitě v dalším spawnu a popiscích.

## Budoucí rozšiřování

Nový režim boje musí používat tytéž timery, derived výpočet a aktivní čas; nesmí zavést tahy, offline dopočet ani skryté léčení. Nový bojovník potřebuje vlastní timer, popisek nad postavou, FX dopadu a záznam v tomto dokumentu.

## Známá omezení

V aréně je vždy jeden nepřítel; plošné schopnosti proto cílí na něj a jejich plošnost se projevuje efektem a VFX, ne více cíli. Přesné pořadí dopadů při stejném čase určuje herní smyčka, ne hráč.
