# Tvorba postavy a generátor hrdiny (Character creation and hero generator)

> Ozvěny pixelového království (Echoes of the Pixel Kingdom) · verze 1.7.0 „Kniha království“ · čísla a vzorce jsou výchozí data verze; editor je může změnit. Rozcestník: [README.md](README.md).

## Účel

Tvorba postavy je první obrazovka hry: jméno, vzhled, zbraň a gem určují třídu a startovní schopnosti. Generátor hrdiny skládá postavu z vrstev, takže vzhled, výbava nasazená na postavě a třída spolu souhlasí.

## Odemknutí a ovládání

Tvorba postavy běží při nové hře a vzhled jde později měnit v charakteru. Volby jsou velké ikony a vzorky, text je celý vidět i na malém displeji a pokračování vede přes zbraň a gem do arény. Jazyk CS/EN se volí už tady.

## Pravidla a fungování

- Zbraň a gem určují jednu z 11 tříd; třída dává 4 schopnosti, ultimátku, atributy, interval útoku a pasivku. Změna zbraně nebo gemu třídu přepočítá.
- Generátor má vrstvy těla, vlasů, očí, oblečení a doplňků a vrstvy nasazené výbavy; stejný asset předmětu je v inventáři, na zemi i na postavě.
- Jméno hrdiny se ukazuje v HUD, rekordech a žebříčcích; obtížnost se volí při tvorbě.

## Čísla a vzorce

- Generátorových prvků je 35, vrstev nasazení 10, kombinací tříd 48, zbraní 6, gemů 8. Třídy a jejich čísla jsou v tridy-zbrane-gemy.md.

| Třída (Class) | Role | Poškození | Interval (s) | Životy | Krit |
| --- | --- | --- | --- | --- | --- |
| Rytíř (Knight) | tank | 40 | 3 | 300 | 8 % |
| Lovec (Hunter) | dps | 54 | 2,7 | 150 | 18 % |
| Mág (Mage) | dps | 64 | 3,9 | 135 | 12 % |
| Klerik (Cleric) | healer | 32 | 3,2 | 210 | 6 % |
| Zloděj (Rogue) | dps | 52 | 2,5 | 145 | 25 % |
| Nekromant (Necromancer) | support | 43 | 3,4 | 150 | 10 % |
| Paladin ozvěn (Echo Paladin) | tank | 60 | 3 | 380 | 12 % |
| Černokněžník (Warlock) | dps | 81 | 3,6 | 160 | 16 % |
| Bard comba (Combo Bard) | support | 51 | 2,8 | 175 | 14 % |
| Strážce úsvitu (Dawn Warden) | tank | 66 | 3,1 | 430 | 12 % |
| Prorok rozbřesku (Daybreak Prophet) | support | 58 | 2,9 | 195 | 16 % |

## Ceny a měny

Tvorba postavy a změna vzhledu jsou zdarma; zbraně a gemy jako předměty řeší inventar-a-predmety.md a affixy-sety-legendarky.md.

## Vazby na ostatní systémy

Třídy, zbraně a gemy (tridy-zbrane-gemy.md), schopnosti třídy (schopnosti.md), grafický manuál postav a vrstev (graficky-manual-assetu.md), obtížnost (obtiznosti-a-smrt.md).

## Editor

Kategorie Generátor hrdiny, Vrstvy nasazení, Kombinace tříd, Zbraně a Gemy. Nová volba vzhledu potřebuje vrstvu, asset a místo v tvorbě postavy.

## Budoucí rozšiřování

Nová zbraň nebo gem mění mapování tříd a potřebuje schopnosti, ultimátku a assety; nový vzhledový prvek nesmí rozbít vrstvy výbavy na postavě.

## Známá omezení

Vzhled nemá statistický účinek; sílu určuje třída, výbava a progrese. Jméno je volný text hráče a v žebříčcích se ukazuje tak, jak je zadané.
