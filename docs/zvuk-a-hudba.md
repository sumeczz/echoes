# Zvuk a hudba (Sound and music)

> Ozvěny pixelového království (Echoes of the Pixel Kingdom) · verze 1.7.0 „Kniha království“ · čísla a vzorce jsou výchozí data verze; editor je může změnit. Rozcestník: [README.md](README.md).

## Účel

Hudba a zvukové efekty se syntetizují přímo ve hře: 5 skladeb se skutečným crossfade a dynamickou intenzitou, vlastní zvukový podpis každé schopnosti, archetypu nepřítele, bosse, mazlíčka i legendární zbraně, stereo podle pozice, echo delay pro povýšení comba a ultimátku a ambient arény. Zvuk potvrzuje dopad, ne kliknutí.

## Odemknutí a ovládání

Zvuk se odemkne prvním dotykem nebo kliknutím (pravidlo prohlížeče). V nastavení jsou hlasitosti hudby a zvuků zvlášť, vypnutí hudby a zvuků, ambient a klávesy N (hudba) a V (zvuky). Editor zvuku má náhled skladeb a efektů.

## Pravidla a fungování

- Skladba se vybírá podle kontextu: menu a tvorba postavy, zóna, boss a denní výzva, věž a výzvy, prestige a Rozbřesk panely; přechod je crossfade, panel hudbu ztlumí, ne přepne.
- Zvuk útoku, schopnosti a smrti přichází při dopadu sladěný s FX; těžký útok má zvukové varování telegrafu, boss vstupní podpis, krit a ultimátka echo delay.
- Stereo panoráma podle pozice bojovníka v aréně; důležité zvuky bosse a ultimátky ztlumí ostatní (ducking).

## Čísla a vzorce

| Skladba (Track) | Kontext / popis |
| --- | --- |
| Hudba: menu a tvorba postavy (Music: menu and character creation) | Klidná smyčka generátoru postavy a výběru třídy. |
| Hudba: zóna (Music: zone) | Hlavní bojová smyčka arény; každá zóna zní o stupeň výš a o něco rychleji. |
| Hudba: boss (Music: boss) | Rychlá mollová smyčka bossů zón a denní výzvy. |
| Hudba: Věž ozvěn a výzvy (Music: Echo Tower and challenges) | Ozvěnová smyčka Síní ozvěn – věž i výzvy ozvěn. |
| Hudba: prestige a Rozbřesk (Music: prestige and Daybreak) | Světlá smyčka panelů prestige, Zatmění a Rozbřesku. |

- Zvukových efektů je 139 definic v editoru (kategorie Zvuky), skladeb 5 (kategorie Hudba). Výchozí hlasitosti: hudba 70 %, zvuky 90 %.

## Ceny a měny

Zvuk je zdarma a bez měny; vypnutí zvuku nemění balanc ani odměny.

## Vazby na ostatní systémy

Efekty dopadu (efekty-fx.md), boj a telegrafy (boj-a-arena.md), nastavení a přístupnost (ovladani-nastaveni-pristupnost.md), editor náhledy (editor.md).

## Editor

Kategorie Hudba a Zvuky: parametry syntézy každé skladby a efektu s náhledem. Nový prvek hry dostane zvukový podpis, nebo vědomě použije podpis rodiny.

## Budoucí rozšiřování

Nová skladba musí zapadnout do crossfade kontextů a smyčky; nový zvuk musí mít podpis, panorámu a prioritu duckingu. Externí hudba (například ze Suno) se zapojí jako skladba se smyčkou a crossfade, ne jako jednorázový soubor bez kontextu.

## Známá omezení

Syntetizovaná hudba není nahrávka; bez prvního dotyku prohlížeč zvuk nepustí. Na zařízení bez zvuku hra funguje plně, telegrafy a čísla nesou informaci i vizuálně.
