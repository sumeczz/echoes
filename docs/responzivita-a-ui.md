# Responzivita a UI (Responsiveness and UI)

> Ozvěny pixelového království (Echoes of the Pixel Kingdom) · verze 1.7.0 „Kniha království“ · čísla a vzorce jsou výchozí data verze; editor je může změnit. Rozcestník: [README.md](README.md).

## Účel

Jednotné rozložení pro všechny typy zařízení: stejná kompozice na mobilu i PC, prvky dimenzované procentuálně a škálované šířkou kontejneru místo pevných velikostí, všechen text a všechny prvky vždy celé vidět. Hlavní obrazovka je aréna s kompaktním HUD, vše ostatní jsou popup herní okna nad arénou ve stylu MMO UI.

## Odemknutí a ovládání

UI je dostupné od startu a prvky se odemykají postupně. Panely scrollují dotykem i kolečkem, obsah delší než panel se posouvá uvnitř panelu a pozadí se neřetězí. Browser zoom, pan, pull-to-refresh a long-press menu jsou vypnuté ve prospěch herních ovládacích prvků.

## Pravidla a fungování

- Kořen hry je kontejner; písmo a mezery se škálují podle šířky kontejneru (cqw + clamp), prvky jsou procentuální a text se vždy zalomí celý – nikdy se neořezává ani nepřetéká. Pevné minimum zůstává jen pro dotykové cíle (44 px) a čitelnost písma.
- HUD má dvě kompaktní řady, měny jsou malé čipy, aréna je dominantní a ikony schopností jsou čitelné i během cooldownu (průhledný překryv, malé číslo v rohu, připravená schopnost svítí).
- Popisky HP a attack cooldownu nad postavami, čipy aktivních efektů a combo bar jsou součástí arény; panely a detaily se vždy vejdou celé do obrazovky a obsah scrolluje.
- UI efekty: odezva tlačítek, přechody panelů a detailů, zvýraznění výběru, pulzování připravených schopností a čipy efektů; jen transform, opacity a stín, cíl 60 fps, omezený pohyb respektuje nastavení i systém.

## Čísla a vzorce

- Písmo škálované šířkou kontejneru: například text 12 px je clamp(10,5 px, 3,25 cqw, 12 px), takže na 320 px displeji je o něco menší a na desktopu plné, spodní mez drží čitelnost.
- Tlačítka schopností mají šířku clamp(48 px, 15,5 cqw, 64 px) a poměr 1:1; panely mají max. šířku kontejner minus okraj a max. výšku obrazovky.

## Ceny a měny

UI nic nestojí; čipy měn v HUD a požadavků popisuje tlacitka-pozadavky-popisky.md.

## Vazby na ostatní systémy

Tlačítka a popisky (tlacitka-pozadavky-popisky.md), ovládání a nastavení včetně přístupnosti (ovladani-nastaveni-pristupnost.md), efekty UI a arény (efekty-fx.md).

## Editor

Rozložení není katalogový prvek; editorové prvky musí respektovat stejná pravidla textu a velikostí. Popisky nad postavou mají velikost a krytí v Balance.

## Budoucí rozšiřování

Nový panel nebo prvek musí projít šířkami malého mobilu i desktopu s celým textem, scrollováním obsahu a dotykovými cíli aspoň 44 px. Pevná velikost, která na malém displeji ořízne text, je chyba proti pravidlu.

## Známá omezení

Jednotná kompozice znamená, že desktop nevyužívá extra šířku jiným rozložením, jen větší měřítko; hra drží čitelnou šířku uprostřed velkého okna.
