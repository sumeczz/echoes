# Efekty (FX) (Effects (FX))

> Ozvěny pixelového království (Echoes of the Pixel Kingdom) · verze 1.7.0 „Kniha království“ · čísla a vzorce jsou výchozí data verze; editor je může změnit. Rozcestník: [README.md](README.md).

## Účel

FX systém dělá dopad čitelným: poškození, čísla, částice a zvuk přicházejí ve stejný okamžik dopadu, těžké útoky mají telegraf, bossové vstupní banner, kořist paprsek podle vzácnosti a měny letí do HUD. Každá schopnost, jádro, element a typ efektu má vlastní vizuální podpis.

## Odemknutí a ovládání

FX běží od startu; nastavení nabízí sílu otřesů, omezený pohyb, čísla poškození a rychlost animací. Editor FX má náhled každé definice.

## Pravidla a fungování

- Zásah: windup a výpad útočníka, hitstop na zlomek sekundy, otřes arény podle síly, číslo poškození a částice v barvě elementu a vzácnosti.
- Telegraf: pulzující kruh pod cílem a žlutá zóna cooldown proužku před těžkým útokem; nízké životy mají vinětaci a pulzující bar.
- Živá aréna: motýlci prachu a jiskry podle zóny, mlha, tráva a paprsky; spawn a smrt mají vlastní animace, smrt ducha, loot paprsek a let měn do HUD.
- UI efekty panelů, tlačítek, uzlů stromu a připravených schopností popisuje responzivita-a-ui.md.

## Čísla a vzorce

- Definic FX je 173 v editoru (kategorie Efekty FX), každá s částicemi, tvarem, pohybem, životností a barvou; rodiny podle elementu a typu efektu drží jednotný jazyk.
- Hitstop a otřes škálují se silou zásahu a kritem; omezený pohyb vypne otřesy, motýlky a pulzování, informace zůstává v číslech a barech.

## Ceny a měny

FX nic nestojí a nemění balanc; vypnutí efektů nemění poškození ani odměny.

## Vazby na ostatní systémy

Boj a telegrafy (boj-a-arena.md), schopnosti a jádra a jejich podpisy (schopnosti.md, typy-schopnosti.md, dilna-schopnosti.md), zvuk dopadu (zvuk-a-hudba.md), grafický manuál barev (graficky-manual-assetu.md).

## Editor

Kategorie Efekty FX: parametry každé definice s náhledem. Nový prvek hry dostane FX definici, nebo vědomě podpis rodiny elementu.

## Budoucí rozšiřování

Nový efekt musí být čitelný na malém displeji, respektovat omezený pohyb a nemaskovat telegraf ani čísla. Efekt, který mění načasování dopadu, je balancová změna, ne kosmetika.

## Známá omezení

Při velkém počtu částic se efekty ořezávají kvůli 60 fps; informace o zásahu nese číslo a bar i bez částic.
