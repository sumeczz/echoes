# Statistiky hrdiny (Hero statistics)

> Ozvěny pixelového království (Echoes of the Pixel Kingdom) · verze 1.7.0 „Kniha království“ · čísla a vzorce jsou výchozí data verze; editor je může změnit. Rozcestník: [README.md](README.md).

## Účel

Hrdina má 20 typů statistik ve 4 skupinách (Atributy, Útok, Obrana a přežití, Ekonomika a užitek). Všechny jsou viditelné v charakteru i inventáři s ikonou, aktuální hodnotou a popiskem, co dělají, co ovlivňují a jak se počítají. Ikony statistik se ukazují také v popisu předmětu u každé ovlivněné statistiky a v popisu schopnosti u jejích čísel, vždy s hover / dlouhý stisk popiskem.

## Odemknutí a ovládání

Statistiky jsou vidět od startu v panelu Hrdiny a v inventáři. Klepnutí nebo najetí na statistiku ukáže její popis; kliknutí na předmět ukáže přesně, které statistiky ovlivňuje a o kolik (například meč: Síla +16, Šance na krit +1 %), včetně porovnání celkových statistik před/po nasazení proti nasazenému kusu.

## Pravidla a fungování

- Každá statistika je reálně zapojená do enginu (derived výpočet), ne jen číslo v tabulce. Příspěvky předmětu v detailu počítá stejná funkce, kterou sčítá engine, takže zobrazení sedí s fungováním.
- Atributy: základ třídy + úroveň běhu (+0,25 za úroveň) + talenty + příspěvky nasazených předmětů. Body atributu z předmětu rostou logaritmicky se silou kusu: 13,6 × ln(1 + síla/8), takže meč se silou kolem 18 dá Sílu +16 a kus se silou 1 000 asi +68.
- Štěstí: 25 bodů = +1 procentní bod šance na loot a posun hodu vzácnosti; krit ani zlato nemění. Obrana snižuje utržené poškození až o 45 %, Odolnost poškození od elit, bossů a speciálních nepřátel až o 40 % navíc. Vysátí života strop 12 %, Štít strop +60 %, Redukce cooldownů strop 40 %, kritická šance strop 85 %.

## Čísla a vzorce

| Statistika (Statistic) | Skupina | Koeficient | Strop | Co dělá a jak se počítá |
| --- | --- | --- | --- | --- |
| Síla (Strength) | Atributy | 0,0012 | bez stropu | Hrubá síla paží a zbraně. Každý bod Síly přidá +0,12 % poškození zásahu hrdiny (a tím i schopností a klepnutí, které z něj vycházejí). Sílu dávají hlavně meče, sekery a kladiva, affix Síla a třída s úrovní. Počítá se: poškození × (1 + Síla × 0,12 %). |
| Obratnost (Dexterity) | Atributy | 0,0006 | bez stropu | Přesnost a hbitost. Každý bod Obratnosti přidá +0,06 procentního bodu šance na kritický zásah a +0,04 % rychlosti útoku. Obratnost dávají luky, dýky, rukavice a boty, affix Obratnost a třída s úrovní. Kritická šance má celkový strop 85 %. |
| Inteligence (Intellect) | Atributy | 0,0015 | bez stropu | Síla mysli a arkány. Každý bod Inteligence přidá +0,15 % poškození schopností a ultimátky (ne základního útoku). Inteligenci dávají hole, helmy, prsteny a amulety, affix Inteligence a třída s úrovní. Počítá se: poškození schopnosti × (1 + Inteligence × 0,15 %). |
| Vitalita (Vitality) | Atributy | 0,0012 | bez stropu | Tuhost těla. Každý bod Vitality přidá +0,12 % maximálních životů. Vitalitu dávají zbroje, helmy a štíty, affix Vitalita, třída s úrovní a talent Vitalita. Počítá se: maximální životy × (1 + Vitalita × 0,12 %). |
| Štěstí (Luck) | Atributy | 0,004 | bez stropu | Štěstí na nálezy. Každých 25 bodů Štěstí přidá +1 procentní bod šance na loot z běžného nepřítele a posune hod vzácnosti lootu směrem k lepším kusům (vzácné/epické/legendární/ozvěnové). Štěstí dávají amulety a pláště, affix Štěstí, smaragdový gem, talent Štěstí, souhvězdí a mazlíčci. Štěstí nemění kritickou šanci ani zlato – na to jsou Obratnost a Bonus zlata. |
| Poškození (Damage) | Útok | 1 | bez stropu | Poškození jednoho základního zásahu hrdiny před kritem. Vychází z třídy a síly nasazené výbavy a násobí ho úroveň, vylepšení, Síla, souhvězdí, talenty, trvalá vylepšení, prestige vrstvy a další bonusy. Schopnosti, ultimátka i klepnutí jsou násobky tohoto čísla, takže Poškození zvedá skoro všechno útočné. DPS = Poškození / interval útoku. |
| Šance na krit (Crit chance) | Útok | 1 | 0,85 | Pravděpodobnost, že zásah hrdiny, schopnosti nebo klepnutí bude kritický a dá Kritické poškození navíc. Dává ji třída, Obratnost, affix Kritická šance, safírový gem, mistrovství zbraně a trvalé vylepšení Přesnost. Strop je 85 %; schopnosti si k ní přičítají vlastní bonus kritu z popisku. |
| Kritické poškození (Crit damage) | Útok | 1 | bez stropu | Násobič poškození při kritickém zásahu: ×2,2 znamená, že krit dá 220 % běžného poškození. Základ je ×2,2, zvedá ho affix Kritické poškození a trvalé vylepšení Divokost. Platí pro základní útok, schopnosti, ultimátku i klepnutí (klepnutí má navíc bonusy stromu klikání). |
| Rychlost útoku (Attack speed) | Útok | 1 | bez stropu | Kolikrát hrdina zaútočí za sekundu (útoky/s); převrácená hodnota je interval mezi útoky v sekundách. Základ určuje třída a druh zbraně (2,5–4,0 s), zrychlují ho Obratnost, affix Rychlost útoku, ametystový gem, talent Hbitost a souhvězdí. Interval nikdy neklesne pod 2,2 s, takže rychlost má strop daný zbraní. |
| Síla klepnutí (Tap power) | Útok | 1 | bez stropu | Poškození jednoho tvého klepnutí na nepřítele při aktuálním combo levelu. Základ je 1,2 % Poškození zásahu, násobí ho combo level (×1–×10), affix Síla kliku, strom klikání, trvalá vylepšení a třída. Klepnutí může kritovat a nabíjí combo bar a jiskry; automatické útoky combo nenabíjejí. |
| Životy (HP) (Health (HP)) | Obrana a přežití | 1 | bez stropu | Maximální životy hrdiny. Dává je třída a obranná výbava (štít, helma, zbroj, plášť, boty), násobí je úroveň, Vitalita, vylepšení životů, talent, trvalá vylepšení a prestige vrstvy. Když životy klesnou na nulu, hrdina padne: na normální obtížnosti se cyklus zóny resetuje, na hardcore navíc ztrácí zlato a zónu. Léčení a štíty se často počítají jako podíl maximálních životů. |
| Obrana (Defense) | Obrana a přežití | 220 | 0,45 | Zbroj proti běžným zásahům. Snižuje poškození, které hrdina utrží od nepřátel, podle vzorce Obrana / (Obrana + 220), nejvýš o 45 %. Například 55 bodů Obrany = −20 % utrženého poškození. Obranu dávají zbroje, štíty a boty a affix Obrana. Obrana nesnižuje oběť ani vlastní efekty schopností. |
| Odolnost (Resistance) | Obrana a přežití | 260 | 0,4 | Odolnost proti silným nepřátelům. Snižuje poškození od elit, bossů a speciálních nepřátel podle vzorce Odolnost / (Odolnost + 260), nejvýš o 40 %, a to navíc k Obraně. Odolnost dávají pláště, štíty a zbroje a affix Odolnost. Proti běžným nepřátelům nepomáhá – tam rozhoduje Obrana. |
| Vysátí života (Lifesteal) | Obrana a přežití | 1 | 0,12 | Podíl poškození, které hrdina způsobí základním útokem, schopnostmi, ultimátkou a klepnutím, se mu vrátí jako léčení. Například 3 % při zásahu za 1 000 vyléčí 30 životů. Dává ho affix Vysátí života, strop je 12 %. Poškození ozvěn a mazlíčka neléčí. |
| Regenerace (Regeneration) | Obrana a přežití | 1 | bez stropu | Životy, které se hrdinovi samy obnoví každou sekundu aktivního hraní. Základ je 0,25 % maximálních životů za sekundu, přidává affix Regenerace, topazový gem a mazlíčci. Mimo hru se neregeneruje nic – žádný offline progres. |
| Štít (Shield) | Obrana a přežití | 1 | 0,6 | Síla štítů ze schopností: štít, který schopnost vytvoří, pohltí o tolik procent víc poškození, než říká popisek schopnosti. Například štít 20 % maximálních životů se Štítem +25 % pohltí 25 % maximálních životů. Dávají ho štíty v ruce a affix Štít, strop je +60 %. Štít pohlcuje poškození před životy, dokud nevyprší nebo se nevyčerpá. |
| Redukce cooldownů (Cooldown reduction) | Ekonomika a užitek | 1 | 0,4 | O tolik procent se zkracuje cooldown všech schopností i ultimátky. Například schopnost s cooldownem 30 s se při redukci 10 % nabíjí 27 s. Dává ji affix Redukce cooldownů a strom klikání (synergie), strop je 40 %. Cooldown běží jen aktivním hraním. |
| Bonus zlata (Gold bonus) | Ekonomika a užitek | 1 | bez stropu | O tolik procent víc zlata padá z nepřátel. Sčítá se z affixu Zlato, slunečního kamene, souhvězdí Štěstí, trvalého vylepšení Štěstí na zlato, stromu úsvitu, setů, mazlíčků, událostí a prestige vrstev. Zlato platí vylepšení hrdiny a schopností a obchod. |
| Bonus zkušeností (XP bonus) | Ekonomika a užitek | 1 | bez stropu | O tolik procent víc zkušeností (XP) dostane hrdina za zabití nepřátel, takže rychleji leveluje. Dává ho affix Zkušenosti, strom úsvitu, mazlíčci, události a prestige vrstvy. Každý level zvedá poškození i životy a každý level-up dá bod trvalého vylepšení. |
| Šance na loot (Loot chance) | Ekonomika a užitek | 1 | bez stropu | Šance, že z běžného nepřítele v aktuální zóně vypadne předmět do batohu. Základ určuje zóna, přidává Štěstí (25 bodů = +1 procentní bod), affix Šance na loot a hardcore obtížnost (+12 procentních bodů). Elity mají +50 procentních bodů a boss loot zaručuje. Vzácnost vypadnutého kusu ovlivňuje Štěstí, ne tato šance. |

- Poškození = (třída + výbava) × úroveň × vylepšení × progrese zbraně/gemu × konstelace × talenty × prestige vrstvy × další bonusy × (1 + Síla × 0,12 %). Životy obdobně s Vitalitou. Interval = základ třídy a zbraně / (1 + bonusy rychlosti + Obratnost × 0,04 %), ořezaný na 2,2–4,2 s.
- Obrana: snížení = Obrana / (Obrana + 220), strop 45 %. Odolnost: Odolnost / (Odolnost + 260), strop 40 %. Inteligence: poškození schopností a ultimátky × (1 + Inteligence × 0,15 %).

## Ceny a měny

Statistiky samy nic nestojí; kupují se výbavou, vylepšeními, talenty, konstelací a trvalými vylepšeními, jejichž ceny popisují příslušné dokumenty.

## Vazby na ostatní systémy

Předměty a affixy statistiky dodávají (inventar-a-predmety.md, affixy-sety-legendarky.md), schopnosti z nich škálují (schopnosti.md), třídy dávají základ atributů (tridy-zbrane-gemy.md), tlačítka a popisky drží ikony a hover texty (tlacitka-pozadavky-popisky.md).

## Editor

Kategorie Statistiky hrdiny: název, popis, ikona, koeficient efektu (hodnota) a strop (hodnota 2) každé statistiky. Smazaná kategorie statistiku neruší, chybějící prvek znamená výchozí definici.

## Budoucí rozšiřování

Nová statistika potřebuje ikonu podle manuálu, popis co dělá/co ovlivňuje/jak se počítá, koeficient a strop v editoru, zapojení do derived výpočtu a zobrazení v charakteru, detailu předmětu i schopnosti. Statistika bez vlivu na engine se nepřidává.

## Známá omezení

Příspěvek předmětu ukazuje kus samotný; setové a legendární bonusy závisí na celé výbavě, proto je detail ukazuje zvlášť a přesný dopad nasazení počítá porovnání před/po. Logaritmické atributy znamenají, že pozdní loot přidává atributy pomaleji než ploché poškození.
