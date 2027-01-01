# Převod hry na finální grafické assety — Ozvěny pixelového království

Kompletní plán převodu hry z procedurálního canvas sprite systému
(`client/src/game/sprites.tsx`, kreslení podle `kind` + `seed`) na
finální grafické assety v jednotném stylu **Nocturne Relics**.
Dokument navazuje na:

- `ikony/SEZNAM-IKON.md` — jednotný styl ikon a prompt ke každé ikoně,
- `parametry/PARAMETRY-HRY.md` — parametry prvků a prompty základních
  prvků (postavy, předměty, schopnosti, nepřátelé, zóny),
- `schopnosti/SEZNAM-SCHOPNOSTI.md` — schopnosti a jejich FX,
- `pravidla/PRAVIDLA-TEXTU-A-LAYOUTU.md` — text, layout, tvary skupin.

Cíl: každý viditelný prvek hry má vlastní malovaný pixelart asset,
stejný asset se používá všude (inventář, země, postava, detail,
wiki), hra drží 60 fps na mobilu a balíček zůstane rozumně velký.
**Žádné SVG a žádný vektor převedený na PNG** — uživatel to pozná
a odmítá; asset musí být skutečný pixel art (generovaný nebo
kreslený po pixelech).

## 1. Současný stav (odkud převádíme)

- Vše kreslí canvas: `drawSprite(ctx, kind, seed, size)` s cache
  podle `kind:seed:size`; `PixelSprite` komponenta bere `kind`,
  `seed`, `size`, `flip`, `alt`. Aktéři (class/enemy/boss/pet/
  legendary) se kreslí na 128 px, ostatní na 96 px, zobrazují se
  škálovaně podle výšky obrazovky.
- Katalog má **1 558 prvků a 533 unikátních `kind`**; seed dává
  procedurální varianty (palety, detaily), takže stejný `kind`
  vypadá pokaždé trochu jinak — to finální assety nahradí pevnou
  sadou variant.
- Pozadí zón kreslí `ZoneBackground` (vrstvy obloha/střed/země
  z barev zóny) + WebGL shader mlhy/paprsku/jisker nad ním.
- Editor už umí výměnu assetu: 12 variant, jiný typ assetu
  s hledáním, nahrání vlastního obrázku (data URL v savu
  `assetOverrides`, max 40) s okamžitým efektem. Převod na finální
  assety tento mechanismus zobecní na asset registry (kapitola 5),
  chování editoru se nemění.
- Cover 630×500 existuje (`client/src/assets/cover-itch.png`),
  screenshoty se dělají z auditu každé verze.

## 2. Jednotný styl (závazný pro všechny assety)

- Čistý pixel art, silný tmavý outline `#080D14`, ploché barvy,
  jeden highlight zprava nahoře, jeden hluboký stín, žádné
  gradienty přes celou ikonu, žádný text/čísla/logo/vodoznak
  uvnitř assetu.
- Paleta Nocturne Relics: pozadí `#080D14` / `#0D1420` / `#131E2B`,
  text `#F3F6F8` / `#B8C5D1`, ember `#F2B84B`, echo `#43DCC2`,
  arcane `#A98AF4`, sky `#75B9F2`, rose `#EF7B91`.
- Tvary skupin: předměty hranatý tile, UI akce zaoblený čtverec,
  HUD měny kruhový medailon, schopnosti kruh s dvojitým prstencem,
  strom klikání osmiúhelník, statistiky malý čtvercový rámeček.
- Vzácnost: neutrální rámeček + rohový drahokam a tečky 1–5
  v barvě vzácnosti; záře jen legendární (zlatá) a ozvěnové
  (tyrkysová). Rámeček/tečky/zář kreslí UI, ne asset předmětu —
  asset předmětu je bez rámečku, aby šel použít všude.
- Stav nikdy jen barvou: zámek, MAX, ✓, !, tečky a štítky kreslí UI.
- Postavy celé, čitelné proti zemi; hrdina zleva (pohled vpravo),
  nepřítel zprava (pohled vlevo, nebo flip), boss +25 % proti
  nepříteli, ozvěny ×0,6, mazlíček ×0,52 výšky hrdiny.

## 3. Inventář všech assetů

Počty jsou z dat hry 2.9.0. „Varianty“ = pevné varianty místo
procedurálního seedu; kde stačí paleta (vzácnost, zóna), asset se
nekreslí znovu, jen se přebarví podle pravidel v kapitole 4.

### 3.1 Postavy, ozvěny, mazlíčci

| Skupina | Počet | Poznámka |
| --- | ---: | --- |
| Třídy hrdiny | 11 | každá vlastní silueta + kanonická zbraň a gem; prompty v PARAMETRY-HRY 2.1 |
| Generátor postavy | tělo × vlasy × obličej | vrstvy: tělo (6 tónů kůže), vlasy (styly × 8 barev), obličej; přebarvení paletou, ne nové kresby |
| Vrstvy výbavy na těle | 10 slotů × základy | stejný asset jako v inventáři, kotvený na tělo (kapitola 5) |
| Ozvěny | 11 (sdílí třídy) | průsvitná echo verze třídy + tyrkysová stopa; stačí shader/opacity nad assetem třídy |
| Mazlíčci | 12 | každý vlastní asset + vejce (12) |
| NPC / frakce | 12 frakcí | znak frakce; portrét vůdce jen pokud přibude dialog |

### 3.2 Nepřátelé, prefixy, bossové

| Skupina | Počet | Poznámka |
| --- | ---: | --- |
| Archetypy | 8 | slime, beast, skeleton, imp, golem, spider, ghost, mushroom |
| Varianty zón | 8 × 12 = 96 | přídavné jméno zóny = paleta + 1 detail (led, láva, krystal…); kreslí se 8 základů + 12 palet/detailů |
| Prefixy (speciální) | 4 | zlatý, pancéřovaný, rychlý, ozvěnový — overlay vrstva nad archetypem |
| Elita | 1 overlay | koruna/štít + záře nad libovolným archetypem |
| Bossové zón | 12 | unikátní silueta a jméno, větší detail |
| Bossové věže | 8 | rotují po patrech |
| Strážce denní výzvy, bossové výzev | 1 + 6 | může sdílet boss assety s paletou |
| Role návrh (tank/healer/DD/support/buffer) | 6 ikon rolí | až se skupinovým bojem; ikona nad nameplate |

### 3.3 Předměty, zbraně, gemy, materiály, měny

| Skupina | Počet | Poznámka |
| --- | ---: | --- |
| Základy předmětů | 42 | weapon 6, gem 8, cloak 4, offhand 4, helm 4, armor 4, gloves 3, boots 3, ring 3, amulet 3 |
| Vzácnosti | 5 palet | běžné/vzácné/epické/legendární/ozvěnové = paleta + UI drahokam/tečky, ne 5 kreseb |
| Zbraně podle typu | 6 (+ orb návrh) | meč, sekera, hůl, luk, dýka, kladivo; evoluce 4 stupně = detail/runy overlay |
| Gemy | 8 rodin × úrovně | úroveň = velikost/brus detail, paleta rodiny |
| Sety | 6 setů × 4 kusy = 24 | vlastní vzhled kusu + znak setu |
| Legendární zbraně | 6 | unikátní asset + FX podpis |
| Ozvěnové předměty | 6 | efekty echoAmp, towerWard, comboSurge, shardFinder, echoVitality, towerBane |
| Materiály pásem | 4 | měděné/stříbrné/zlaté/ozvěnové úlomky |
| Měny | 13 | zlato, prach, krystaly, střepy času, sluneční jádra, střepy ozvěn, úsvitné krystaly, jiskry, esence + 4 materiály |
| Truhla, vejce, loot paprsek | 3 + 5 | paprsek podle vzácnosti kreslí UI/FX |

### 3.4 Schopnosti, efekty, FX

| Skupina | Počet | Poznámka |
| --- | ---: | --- |
| Ikony třídních schopností | 44 | kruh s dvojitým prstencem |
| Ikony ultimátek | 11 | větší detail, zlatý prstenec |
| Jádra dílny | 25 | ikona + FX tvar/pohyb/paleta z definice jádra |
| Komponenty dílny | 35 | element/tvar/spouštěč/rider/riziko ikony |
| FX efekty katalogu | 173 | útoky zbraní, schopnosti, bossové, mazlíčci, UI feedback; sprite sheet nebo částice podle kapitoly 4 |
| Buff/debuff ikony | 16 efektů | čipy aktivních efektů v HUD |
| Combo, klik, jiskry | 10 levelů + 3 | combo medailony Lv1–10 |

### 3.5 UI ikony, panely, rámce

| Skupina | Počet | Poznámka |
| --- | ---: | --- |
| UI ikony | ~70 | navigace, nástroje (mapa/chat/editor/wiki/web), panely; seznam v SEZNAM-IKON |
| Akční tlačítka | 65 | ikona + tón podle funkce |
| Statistiky | 20 | stejná ikona v Hrdinovi, batohu, detailu i tooltipu |
| Požadavky/měny v cenách | 22 | ikona měny/materiálu + číslo kreslí UI |
| Panely a rámce | sada | rámečky skupin, detail sheet, tooltip, badge, zámek, MAX, tečky vzácnosti, progress bary — kreslí CSS/UI, asset jen textury rohů pokud potřeba |
| Mapa světa | 1 + 12 uzlů | cesta zón, lokace (tržiště, věž, kovárna, dílna, crafting, expedice, síně frakcí, souhvězdí, cennosti), zámky, „JSI TADY“ |
| Pozadí lokací | ~9 | tržiště, věž, kovárna, dílna, crafting, expedice, síně, souhvězdí, cennosti (malé hlavičky panelů) |

### 3.6 Pozadí zón, marketing

| Skupina | Počet | Poznámka |
| --- | ---: | --- |
| Pozadí zón | 12 | vrstvy obloha/střed/země zvlášť kvůli paralaxu a shaderu; prompty v PARAMETRY-HRY 5.4 |
| Cover itch.io | 1 | 630×500 s názvem hry (text v kompozici, ne v generovaném obrázku) |
| Banner / pozadí stránky | 1 + 1 | široký banner, tmavé pozadí stránky |
| Screenshoty | 6–10 | aréna, Hrdina, batoh, dílna, mapa, UI vrstva; z auditu po převodu |
| Ikona prostoru | 1 | řeší runtime, neměnit ručně |

### 3.7 Odhad celkového počtu

- Unikátních kreseb: přibližně **650–800** (postavy a vrstvy ~90,
  nepřátelé a bossové ~140, předměty a měny ~120, schopnosti a FX
  ~300, UI ~160, pozadí a mapa ~25, marketing ~12).
- S paletovými variantami (zóny, vzácnosti, gemy) hra zobrazí
  přes 1 500 prvků katalogu bez kreslení každého zvlášť.
- FX částice se negenerují jako obrázky, ale jako parametry
  (tvar, pohyb, paleta, počet, trvání) — obrázek jen pro ikonu
  a klíčový sprite efektu.

## 4. Formáty, velikosti, pojmenování, složky

### 4.1 Závazné pravidlo: PNG tilesety 5×5

Nové grafické assety se generují jako **PNG tilesety**, aby se
zkrátil čas generování: **všechny tilesety mají 5 řádků × 5 sloupců
= 25 dlaždic**. Hotové prompty a seznam tilesetů pro celou hru jsou
v `grafika/TILESETY-PROMPTY.md`. Pravidla:

- Dlaždice 256×256 px, celý list 1280×1280 px, průhledné pozadí,
  žádný okraj ani mezery mezi dlaždicemi (mřížka je jen pomyslná,
  nekreslí se), subjekt vycentrovaný s vnitřním odsazením ~16 px.
- Všech 25 dlaždic stejné měřítko, styl, outline a světlo; do
  jednoho tilesetu patří jen prvky stejné skupiny a velikosti
  (ne postava + ikona měny). Žádné texty, čísla, rámečky ani
  popisky v obrázku.
- Pojmenování: soubor `tileset-<skupina>-<cislo>.png`, dlaždice
  `r<řádek>c<sloupec>` (1–5) mapovaná v asset registry na `kind`
  prvku; pořadí dlaždic je závazné podle TILESETY-PROMPTY.md.
- Po vygenerování se list rozřeže na 25 PNG (nebo se použije jako
  sprite sheet s background-position) a každá dlaždice projde
  kontrolou kvality (kapitola 6). Vadná dlaždice se přegeneruje
  v opravném tilesetu, ne jednotlivě mimo mřížku.

### 4.2 Formát a velikosti jednotlivých assetů

| Skupina | Zdroj (tileset dlaždice) | Uložený asset | Zobrazení |
| --- | --- | --- | --- |
| Ikony UI/statistik/měn | 256×256 | 96×96 PNG | 15–52 px |
| Předměty, gemy, materiály | 256×256 | 96×96 PNG | 34–72 px, na postavě vrstva |
| Schopnosti/FX ikony | 256×256 | 96×96 PNG | 64–72 px v aréně |
| Postavy, nepřátelé, bossové, peti | 256×256 | 128×128 PNG | škáluje s výškou obrazovky |
| Pozadí zón | samostatně | 1600×900 PNG/WebP na vrstvu | celá aréna 16:9 |
| Mapa světa | samostatně | 1600×900 PNG | panel mapy |
| Cover | samostatně | 630×500 PNG | itch.io |
| Banner | samostatně | 1920×480 PNG | stránka hry |

- Formát: **PNG s průhledností** pro vše kromě pozadí (WebP/PNG bez
  průhlednosti). Žádné AVIF (sdílení ho odmítá), žádné SVG.
- Pixelart měřítko: kreslit na mřížce dlaždice, zobrazovat
  s `image-rendering: pixelated`, škálovat jen celočíselně tam, kde
  to layout dovolí; nikdy nerozmazávat.
- Paletové varianty (vzácnost, zóna, tón kůže, barva vlasů) se
  dělají přebarvením definovaných paletových slotů, ne novou
  kresbou; asset musí mít oddělitelné plochy (hlavní barva, světlo,
  stín, akcent).

### 4.3 Pojmenování a složky

```text
client/src/assets/
  tilesets/            zdrojové listy 5×5 (1280×1280)
    tileset-weapons-01.png
    tileset-enemies-01.png
  sprites/             rozřezané finální assety
    class/knight.png
    enemy/slime.png
    boss/z01-slime-king.png
    item/weapon-sword.png
    gem/ruby.png
    currency/gold.png
    ability/knight-ab0.png
    fx/fx-knight-ab0.png
    icon/map.png
    stat/strength.png
  backgrounds/
    zone-01-sky.png  zone-01-mid.png  zone-01-ground.png
    world-map.png
  cover-itch.png
```

- Název souboru = `kind` prvku bez prefixu skupiny, malá písmena,
  pomlčky; stejné ID jako v katalogu/editoru/wiki.
- Asset registry (kapitola 5) je jediný zdroj pravdy mapování
  `kind → soubor / tileset dlaždice / paleta / kotva vrstvy`.

## 5. Napojení do hry

1. **Asset registry** (`client/src/game/asset-registry.ts`, nový):
   záznam pro každý `kind`: soubor nebo tileset + řádek/sloupec,
   paletové varianty, kotva a měřítko vrstvy na těle, flip,
   fallback. Generuje se ze seznamu v TILESETY-PROMPTY.md, ručně
   se upravují jen výjimky.
2. **PixelSprite** zůstává API pro celou hru (`kind`, `seed`,
   `size`): uvnitř nejdřív hledá finální asset v registry, pak
   override z editoru, pak procedurální canvas jako fallback.
   Seed dál vybírá paletovou variantu, ne jinou kresbu.
3. **Editor výměna assetu** beze změny chování: varianty = palety
   a dlaždice stejné skupiny z registry, jiný typ assetu s hledáním
   prochází registry, vlastní obrázek (data URL) má přednost před
   finálním assetem, návrat na původní = finální asset.
4. **Načítání**: assety se importují jako soubory klienta (vlastní
   byty, žádné vzdálené URL); velké listy se řežou při buildu na
   jednotlivé PNG, aby prohlížeč nenačítal celé tilesety kvůli
   jedné ikoně. Pozadí zón se načítá jen aktuální + sousední zóna.
5. **Výkon/FPS**: obrázky místo canvas kreslení = méně práce na
   frame; cache zůstává pro fallback. Cíl 60 fps na mobilu,
   shader arény beze změny. Velikost balíčku: ikony 96×96 PNG
   ~5–20 kB, aktéři 128×128 ~15–40 kB, pozadí ~200–500 kB;
   odhad celého balíčku +8–15 MB proti současnému, ZIP itch.io
   musí zůstat pod limitem platformy — kontrolovat při balení.
6. **Fallback**: chybějící asset nikdy nesmí rozbít hru — ukáže se
   procedurální sprite a v konzoli/editoru varování s `kind`.

## 6. Pipeline generování a kontrola kvality

1. Prompt se bere z `TILESETY-PROMPTY.md` (tilesety) nebo
   `PARAMETRY-HRY.md` / `SEZNAM-IKON.md` (jednotlivé prvky);
   stylová část promptu se nemění, mění se jen seznam dlaždic.
2. Generuje se po dávkách podle fází (kapitola 7), vždy celý
   tileset 5×5 najednou kvůli konzistenci stylu a měřítka.
3. Kontrola každé dlaždice: správný subjekt podle pořadí, čitelnost
   v cílové velikosti (ikona 24 px, aktér na telefonu), outline,
   paleta, průhlednost, žádný text/rámec/vodoznak, žádný vektorový
   vzhled, subjekt se nedotýká okraje dlaždice.
4. Konzistence sady: stejná tloušťka outline, směr světla, měřítko
   postav proti sobě (hrdina vs nepřítel vs boss), barvy skupin.
5. Vadné dlaždice se sbírají do opravného tilesetu 5×5 (i když je
   vadných méně než 25, zbytek vyplní varianty), nikdy se
   negeneruje jedna dlaždice mimo mřížku.
6. Po schválení: rozřezání, pojmenování, zápis do registry,
   screenshoty klíčových obrazovek a porovnání před/po.

## 7. Pořadí fází

| Fáze | Obsah | Tilesetů | Přínos |
| --- | --- | ---: | --- |
| A | UI ikony, akce, statistiky, měny | 6–7 | vidět na každé obrazovce |
| B | Zbraně, předměty podle slotů, gemy, sety, legendárky | 6–7 | batoh, detail, postava |
| C | Třídy, vrstvy výbavy, peti | 3–4 | aréna a panel Hrdina |
| D | Nepřátelé, prefixy, bossové | 4–5 | aréna |
| E | Schopnosti, ultimátky, dílna, FX ikony | 8–10 | spodní lišta, dílna, tooltipy |
| F | Pozadí 12 zón, mapa světa, lokace | samostatně | aréna a mapa |
| G | Cover, banner, screenshoty, opravné tilesety | 2–3 | vydání |

Každá fáze končí buildem, auditem a screenshoty; hra musí být
hratelná po každé fázi (fallback kryje zbytek).

## 8. Akceptační kritéria a kontrolní seznam

- [ ] Každý `kind` z katalogu má záznam v asset registry nebo
      vědomý procedurální fallback s důvodem.
- [ ] Všechny tilesety 5×5, dlaždice podle závazného pořadí,
      průhledné pozadí, žádné texty/rámce navíc.
- [ ] Jednotný styl: outline, světlo, paleta, tvary skupin,
      vzácnost drahokam + tečky, stav nikdy jen barvou.
- [ ] Stejný asset v inventáři, na zemi, na postavě, v detailu
      i wiki; vrstvy výbavy sedí na těle všech tříd.
- [ ] Čitelnost: ikony poznatelné bez popisku ve 24 px, postavy
      čitelné proti pozadí každé zóny, text UI se vejde celý.
- [ ] Editor: výměna assetu, varianty, vlastní obrázek i návrat
      na původní fungují nad finálními assety.
- [ ] Výkon: 60 fps na mobilu v aréně, žádný zásek při otevření
      panelů, balíček v limitu velikosti.
- [ ] Žádné SVG/vektor-do-PNG, žádné vzdálené URL assetů, vlastní
      byty v `client/src/assets/`.
- [ ] Screenshoty před/po pro arénu, Hrdinu, batoh, dílnu, mapu;
      cover a banner aktualizované.
- [ ] Changelog CS/EN, seznamy ikon/schopností a parametry
      aktualizované, nic nenahráno bez pokynu uživatele.
