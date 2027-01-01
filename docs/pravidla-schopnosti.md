# Pravidla schopností (Ability rules)

> Ozvěny pixelového království (Echoes of the Pixel Kingdom) · verze 1.7.0 „Kniha království“ · čísla a vzorce jsou výchozí data verze; editor je může změnit. Rozcestník: [README.md](README.md).

## Účel

Pravidla schopností jsou závazné rozpočty pro všechny současné i budoucí schopnosti: kolik smí slot násobit, jak dlouhý smí mít cooldown, jaký DPS rozpočet drží a jak silný smí být vedlejší efekt. Validátor v editoru pravidla kontroluje, takže nová schopnost nemůže potichu rozbít balanc ani hardcore obtížnost.

## Odemknutí a ovládání

Pravidla nejsou hráčský prvek k odemknutí; platí od verze 1.3.0 pro třídní schopnosti, ultimátky i vlastní schopnosti z dílny. V editoru je najdeš v kategorii Pravidla schopností a validátor varuje u každé schopnosti mimo rozpočet.

## Pravidla a fungování

Šablona schopnosti: třída a slot (1–4 nebo ultimátka), název odpovídá efektu (past zpomaluje, jed otravuje), násobek zásahu hrdiny a cooldown podle rozpočtu slotu, jeden vedlejší efekt v rámci stropů, počet zásahů dělí násobek a každý hází krit zvlášť, bonus kritu ≤ +35 p. b. Cíl je vždy aktuální nepřítel (plocha = více zásahů na něj), doba sesílání do dopadu je nápřah+let z FX efektu (0,2–0,8 s). Vylepšení za zlato: +15 % násobiče i efektu za úroveň, trvání a počet zásahů se nemění. Popisek se statistikami generuje engine z dat – nikdy ruční text s čísly. Nová třída dostane 4 schopnosti + ultimátku podle stejných rozpočtů a vlastní FX efekt pro každou.

Synergie: schopnosti neplní combo bar (kromě efektu nabití comba), klepání nezkracuje cooldowny (kromě synergie stromu klikání), ozvěny schopnosti nesesílají a těží jen z buffu ozvěn. Cooldowny běží jen aktivním hraním – žádný offline progres.

- Silnější efekt musí platit delším cooldownem nebo nižším násobkem. Schopnosti neplní combo bar (kromě efektu nabití comba) a klepání nezkracuje cooldowny mimo synergii stromu klikání a Redukci cooldownů.
- Počet zásahů dělí celkový násobič mezi zásahy, bonus kritu má strop +35 procentních bodů a vylepšení přidává +15 % násobiče i efektu za úroveň.
- Vlastní schopnost z dílny má vlastní DPS strop 0,075 zásahu/s včetně řetězu, opakování a vyvolané ozvěny; silnější kombinace platí delším cooldownem.

## Čísla a vzorce

| Slot (Slot) | Role | Násobič | Cooldown | DPS strop |
| --- | --- | --- | --- | --- |
| Schopnost slot 1 (častá) (Ability slot 1 (frequent)) | základní rotace, krátký cooldown, malý efekt | ×0,5–1,6 | 12–26 s | 0,09 |
| Schopnost slot 2 (utility) (Ability slot 2 (utility)) | utility a kontrola, střední cooldown | ×0,4–1,4 | 22–40 s | 0,05 |
| Schopnost slot 3 (silná utility) (Ability slot 3 (strong utility)) | silný efekt nebo burst, delší cooldown | ×0,5–2,1 | 30–52 s | 0,055 |
| Schopnost slot 4 (vrchol) (Ability slot 4 (capstone)) | vrchol sady, velký násobek, dlouhý cooldown | ×1,8–4,8 | 70–110 s | 0,055 |
| Ultimátka (Ultimate) | největší zásah třídy, cooldown řídí Balance/ultCooldown (výchozích 50 s), klepání ji nenabíjí | ×5–9 | 40–70 s | 0,18 |

| Efekt (Effect) | Max. velikost | Max. trvání | Poznámka pravidla |
| --- | --- | --- | --- |
| Bez vedlejšího efektu | 0 | 0 s | čistý zásah platí kritem nebo počtem zásahů |
| Poškození v čase (DoT) | 0,65 | 6 s | DoT tická každou sekundu aktivního hraní, celkový DoT ≤ 3,9× zásahu |
| Zpomalení útoku nepřítele | 0,4 | 6 s | zpomalení prodlužuje interval útoku nepřítele, nestackuje se samo se sebou |
| Omráčení nepřítele | 0 | 1,5 s | omráčení na elitě a bossovi trvá polovinu; boss nikdy nedostane plný stun |
| Zranitelnost nepřítele | 0,3 | 8 s | zranitelnost zvyšuje přijaté poškození, strop +30 % |
| Oslabení poškození nepřítele | 0,25 | 8 s | oslabení snižuje poškození nepřítele, strop −25 % |
| Štít hrdiny | 0,35 | 10 s | štít je podíl max. životů hrdiny, po vypršení mizí |
| Léčení hrdiny | 0,35 | 0 s | léčí jen schopnost, která to říká v popisku; žádné skryté plošné léčení |
| Posílení poškození hrdiny | 0,35 | 10 s | buff poškození hrdiny, strop +35 % |
| Posílení klikání a comba | 0,5 | 10 s | buff klikání a nabíjení comba, strop +50 % |
| Posílení ozvěn | 0,65 | 12 s | buff ozvěn, strop +65 %; ozvěny samy schopnosti nesesílají |
| Vysátí života | 0,8 | 0 s | vysátí je podíl způsobeného poškození, strop 80 % |
| Poprava (bonus proti slabým) | 1 | 0 s | bonus jen pod prahem životů nepřítele 20–40 % (amount2), strop +100 % |
| Okamžité nabití combo baru | 35 | 0 s | okamžité body combo baru, strop 35; combo jinak roste jen klepáním |
| Zkrácení cooldownů schopností | 0,4 | 0 s | zkrátí zbývající cooldowny ostatních schopností, strop 40 %, nikdy ultimátku pod 5 s |
| Oběť životů za sílu | 0,3 | 10 s | bonus poškození za cenu podílu aktuálních životů (amount2 ≤ 15 %), nikdy nezabije hrdinu |

- DPS rozpočet schopnosti = násobič / cooldown; musí být pod stropem slotu. Ultimátka má cooldown z Balance (výchozí 50 s), ne z definice schopnosti.

## Ceny a měny

Pravidla sama nic nestojí; určují ceny v cooldownu a násobiči, které hráč platí časem a volbou slotu.

## Vazby na ostatní systémy

Schopnosti (schopnosti.md), typy a dílna (typy-schopnosti.md, dilna-schopnosti.md), ultimátka (ultimatka.md), editor a validátor (editor.md).

## Editor

Kategorie Pravidla schopností: rozpočty slotů a stropy efektů. Změna rozpočtu okamžitě přehodnotí varování validátoru u všech 55 schopností.

## Budoucí rozšiřování

Nová schopnost, třída i jádro dílny musí vejít do rozpočtu slotu a stropů efektů, nebo se rozpočet vědomě změní v editoru, v tomto dokumentu a ve wiki najednou. Nový efekt bez stropu se nepřidává.

## Známá omezení

Validátor hlídá čísla, ne pocit: schopnost v rozpočtu může být nudná nebo špatně pojmenovaná. Jméno, efekt, FX a zvuk musí sedět lidsky, to žádný validátor nepozná.
