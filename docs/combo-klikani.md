# Combo klikání (Combo tapping)

> Ozvěny pixelového království (Echoes of the Pixel Kingdom) · verze 1.7.0 „Kniha království“ · čísla a vzorce jsou výchozí data verze; editor je může změnit. Rozcestník: [README.md](README.md).

## Účel

Combo je aktivní složka boje: klepání na nepřítele dává malé clicker poškození a plní combo bar pod arénou. Při naplnění baru se combo level povýší a poškození klepnutím roste z ×1 přes ×2 a ×3 až na ×10. Combo odměňuje aktivní hraní, ale nenahrazuje družinu – automatický boj běží i bez klepání.

## Odemknutí a ovládání

Combo je dostupné od začátku; tutoriál ho vysvětlí ve druhém kroku. Klepej prstem, myší nebo mezerníkem na nepřítele. Bar ukazuje Combo Lv, násobič, procenta naplnění a zbývající klepnutí do dalšího levelu. Klepnutím na combo bar otevřeš strom klikání.

## Pravidla a fungování

- Combo roste jen tvým aktivním klepáním. Automatické útoky, schopnosti (kromě efektu okamžitého nabití comba), ozvěny ani mazlíček combo bar neplní a mimo hru combo stojí – žádný offline progres.
- Combo drží přes nepřátele i smrt hrdiny a ukládá se do savu. Resetuje se na Lv 1 při prestige, Zatmění a Rozbřesku, protože je to běhová progrese.
- Klepnutí může kritovat (šance a násobič klepnutí včetně stromu klikání) a každé klepnutí zároveň počítá do jisker ozvěn stromu klikání.
- Nabíjení comba zrychlují bonusy: talent Kombo, opálový gem, hůl a kladivo, podpůrné ozvěny (+8 % za každou aktivní), Bard comba (+25 %), Prorok rozbřesku (+20 %), sety, legendárky, ozvěnový efekt Vlna comba, strom klikání, mazlíčci, události a mutace Combo pole (×2). Celkový postup za klepnutí má strop z editoru (Balance: comboChargeCap, výchozí ×4).

## Čísla a vzorce

| Combo Lv | Klepnutí na povýšení | Násobič klepnutí |
| --- | --- | --- |
| 2 | 12 | ×2 |
| 3 | 24 | ×3 |
| 4 | 48 | ×4 |
| 5 | 96 | ×5 |
| 6 | 192 | ×6 |
| 7 | 384 | ×7 |
| 8 | 768 | ×8 |
| 9 | 1536 | ×9 |
| 10 | 3072 | ×10 |

- Požadavky se zdvojnásobují: 12, 24, 48, 96, 192, 384, 768, 1 536 a 3 072 klepnutí, celkem 6 132 bez bonusů nabíjení. Na Lv 10 bar zůstane plný.
- Základní klepnutí = 1,2 % poškození zásahu hrdiny (Balance: clickDamageFraction) před combo násobičem a click bonusy; sílu klepnutí dál násobí affix Síla kliku, vylepšení kliku za zlato (+25 % za úroveň), třída (Bard a Nekromant +15 %), trvalé vylepšení Rychlé prsty, strom klikání a Rozbřesk.

## Ceny a měny

Klepání nic nestojí. Vydělává jiskry ozvěn do stromu klikání: 1 jiskra za každých 20 klepnutí a 5 × nový combo level za povýšení comba (Balance: clickSparkEveryTaps, clickSparkComboLevel).

## Vazby na ostatní systémy

Strom klikání utrácí jiskry z comba (strom-klikani.md), schopnosti s efektem nabití comba a buffem klikání combo podporují (schopnosti.md), ultimátku klepání nenabíjí (ultimatka.md), mutace Combo pole a affix věže nabíjení zdvojnásobují (elity-mutace-specialni-bossove.md, vez-ozven.md).

## Editor

Kategorie Combo levely (požadavky a násobiče jednotlivých levelů), Balance (clickDamageFraction, comboChargeCap, jiskry, bonus hole a kladiva) a Strom klikání.

## Budoucí rozšiřování

Nový zdroj nabíjení comba musí být aktivní činnost hráče a respektovat strop comboChargeCap; automatické zdroje combo plnit nesmí. Nový combo level musí pokračovat ve zdvojnásobování požadavku, nebo dokument i wiki přepíšou křivku.

## Známá omezení

Combo level je běhový, takže před prestige ho nemá smysl šetřit. Požadavek na Lv 10 je bez bonusů dlouhý záměrně; bonusy nabíjení ho zkracují, ale strop za klepnutí brání okamžitému naplnění.
