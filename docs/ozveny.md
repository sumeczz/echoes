# Ozvěny hrdiny (Hero echoes)

> Ozvěny pixelového království (Echoes of the Pixel Kingdom) · verze 1.7.0 „Kniha království“ · čísla a vzorce jsou výchozí data verze; editor je může změnit. Rozcestník: [README.md](README.md).

## Účel

Ozvěny jsou srdce hry: při prestige se z tvého běhu stane ozvěna s tvou třídou, silou a datem běhu a bojuje po boku nového hrdiny. Skládáš družinu až 4 aktivních ozvěn z vlastních minulých rozhodnutí, každá na vlastním útočném timeru a s rolí své třídy (tank, DPS, léčitel, podpora).

## Odemknutí a ovládání

První ozvěna vznikne prvním prestige (běhová zóna 5). Panel Ozvěny ukazuje družinu a lavičku; ozvěnu aktivuješ, deaktivuješ, vylepšuješ střepy ozvěn a slabou můžeš obětovat. Detail ozvěny ukazuje třídu, sílu, úroveň, DPS a schopnosti její třídy.

## Pravidla a fungování

- Síla nové ozvěny = nejméně 20, jinak 40 % poškození zásahu hrdiny v okamžiku prestige. Ozvěna si drží třídu běhu, ze kterého vznikla.
- Aktivní jsou nejvýše 4 ozvěny; další čekají na lavičce. Ozvěny na expedici v aréně nebojují.
- Tank ozvěna přitahuje útoky nepřítele na sebe, léčitel léčí družinu, podpora zrychluje nabíjení comba (+8 % za každou aktivní podpůrnou ozvěnu), DPS dává poškození. Ozvěny samy schopnosti nesesílají; posiluje je buff ozvěn ze schopností hrdiny.
- Vylepšení ozvěny střepy ozvěn zvedá její úroveň; oběť slabé ozvěny ji odstraní a nejsilnější aktivní ozvěna získá 35 % její síly. Ozvěnu na expedici obětovat ani přepínat nejde.
- Výzvy ozvěn bojují jen ozvěny bez hrdiny (vyzvy-ozven.md), expedice vysílají ozvěny na časovanou výpravu (expedice.md).

## Čísla a vzorce

- DPS ozvěny = síla × (1 + úroveň × 0,16) × násobek ozvěn / interval třídy. Násobek ozvěn sčítá konstelaci Ozvěny, talent, Zatmění, ozvěnový efekt Zesílení ozvěn (+15 % za kus), mazlíčka, Rozbřesk a gem.
- Cena vylepšení ozvěny = 3 + úroveň × 2 + úroveň²/10 střepů ozvěn (zaokrouhleno dolů u kvadratického členu).

## Ceny a měny

Vylepšování stojí střepy ozvěn z bossů, věže, výzev, speciálních ozvěnových nepřátel a obchodu. Oběť je zdarma a sílu přenese na nejsilnější aktivní ozvěnu.

## Vazby na ostatní systémy

Prestige ozvěny vytváří (prestige.md), třídy určují role (tridy-zbrane-gemy.md), konstelace a talenty je posilují (konstelace-a-talenty.md), věž a výzvy je zkoušejí (vez-ozven.md, vyzvy-ozven.md).

## Editor

Kategorie Třídy (interval a role ozvěny), Ozvěnové předměty (unikátní efekty), Konstelace a Balance. Síla konkrétní ozvěny je v savu, ne v katalogu.

## Budoucí rozšiřování

Nová role ozvěny musí mít jasný účel v aréně, výzvách i expedicích a vlastní chování cílení nepřítele. Počet aktivních ozvěn se nezvyšuje bez přepočtu balancu arény a popisků.

## Známá omezení

Ozvěna je kopie síly v okamžiku prestige, ne živý build: pozdější vylepšení hrdiny ji zpětně neposílí, jen vylepšování střepy a globální násobky. Slabé ozvěny z raných běhů časem zaostanou a patří na lavičku nebo na oběť.
