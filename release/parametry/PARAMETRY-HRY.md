# Parametry hry — Ozvěny pixelového království 2.9.0

Tento dokument definuje parametry hry a slouží jako **základ pro
budoucí nové prvky**: každá nová zbraň, schopnost, nepřítel, zóna
nebo systém se navrhuje podle pravidel a číselných pásem odsud.
Dokument se generuje z dat hry (`scripts/generate-parameters.mjs`),
takže seznamy a čísla sedí s enginem.

## Jak dokument číst

- **Stav ve hře** = prvek je implementovaný a čísla platí.
- **Návrh** = definice pro budoucí prvek; ve hře zatím není a
  nesmí se tvářit, že funguje. Návrh se implementuje až po schválení.
- **Prompt pro generátor** je u každého základního prvku (postavy,
  předměty, schopnosti, nepřátelé, zóny) v angličtině, protože
  generátory obrázků anglickým promptům rozumí nejlépe. Styl je
  vždy jednotný (kapitola 1), mění se jen subjekt a paleta.
- Hodnoty označené *(editor)* jdou přepsat v editoru prvků ve hře;
  dokument popisuje výchozí hodnoty.

## 0. Pravidla pro každý nový prvek

1. **ID** je stabilní, malými písmeny s pomlčkami (`nova-zbran`),
   nikdy se nemění po vydání – save, editor i wiki se na něj vážou.
2. **Název a popis CS + EN**; popis v UI je jedna krátká věta,
   podrobnosti patří pod ikonku (i) a do wiki (pravidla textu
   a layoutu, `pravidla/PRAVIDLA-TEXTU-A-LAYOUTU.md`).
3. **Čísla v pásmu**: nový prvek drží číselné pásmo své kategorie
   (kapitoly níže). Silnější prvek musí mít cenu: delší cooldown,
   pozdější odemčení, riziko nebo měnu.
4. **Editor**: každá hodnota, kterou engine čte, je v editoru
   prvků; pole jen s popiskem do editoru nepatří. U prvku je
   napsané, co změna udělá.
5. **Asset**: vlastní pixelart podle jednotného stylu (kapitola 1),
   stejný asset v inventáři, na zemi i na postavě; tvar rámečku
   podle skupiny (předmět hranatý tile, UI zaoblený čtverec, HUD
   kruhový medailon, schopnost kruh s dvojitým prstencem, strom
   klikání osmiúhelník).
6. **Wiki a dokumentace**: prvek se přidá do wiki, seznamu ikon /
   schopností / zvuků a sem, pokud mění parametry kategorie.
7. **Save**: nový stav se přidává s migrací; starý save nikdy
   nepřijde o postup. Žádný offline progres – čas běží jen při
   aktivní hře v popředí.
8. **UI vrstva**: nový prvek rozhraní dostane `data-ui-id` a záznam
   v registru UI vrstvy (kapitola 7), aby šel přesouvat, měnit
   velikost a popisek přímo ve hře.

## 1. Jednotný grafický styl (Nocturne Relics)

- Čistý pixel art, silný tmavý outline, ploché barvy, jeden
  highlight, čitelnost i v malé velikosti. Žádné SVG a žádný
  vektor převedený na PNG.
- Paleta: inkoustově modro-uhlíkové pozadí `#080D14` / `#0D1420` /
  `#131E2B`, text `#F3F6F8` / `#B8C5D1`, akcenty ember `#F2B84B`,
  echo `#43DCC2`, arcane `#A98AF4`, sky `#75B9F2`, rose `#EF7B91`.
- Vzácnost nikdy jen barvou rámu: neutrální rámeček + rohový
  drahokam a tečky 1–5 v barvě vzácnosti, záře jen legendární
  (zlatá) a ozvěnové (tyrkysová).
- Postavy se kreslí celé, čitelné proti zemi; hrdina zleva,
  nepřítel zprava, oba škálují s výškou obrazovky.

Základní šablony promptů (subjekt se dosadí):

```text
POSTAVA: <subject>, full body side view facing right, heroic idle pose, clean pixel art, strong dark outline, flat colors, one highlight, readable at small size, Nocturne Relics palette (ink blue-black background tones, ember gold #F2B84B, echo teal #43DCC2, arcane violet #A98AF4), no text, no logo, no watermark, transparent background, 128x128
```

```text
PŘEDMĚT: <subject>, single item icon centered, three-quarter view, clean pixel art, strong dark outline, flat colors, one highlight, readable at small size, Nocturne Relics palette (ink blue-black background tones, ember gold #F2B84B, echo teal #43DCC2, arcane violet #A98AF4), no text, no logo, no watermark, transparent background, 96x96
```

```text
EFEKT: <subject>, pixel art spell effect sprite, palette <palette>, clean pixel art, strong dark outline, flat colors, one highlight, readable at small size, Nocturne Relics palette (ink blue-black background tones, ember gold #F2B84B, echo teal #43DCC2, arcane violet #A98AF4), no text, no logo, no watermark, transparent background, 96x96
```

```text
ZÓNA: <subject>, wide landscape game background 16:9, layered depth (sky, midground, ground), clean pixel art, strong dark outline, flat colors, one highlight, readable at small size, Nocturne Relics palette (ink blue-black background tones, ember gold #F2B84B, echo teal #43DCC2, arcane violet #A98AF4), no text, no logo, no watermark, no characters, no UI, no text
```

## 2. Hrdina

### 2.1 Třídy a základní statistiky (stav ve hře)

Hra má **11 tříd**: 6 základních, 3 odemčené Zatměním (Paladin
ozvěn, Černokněžník, Bard comba) a 2 Rozbřeskem (Strážce úsvitu,
Prorok rozbřesku). Třídu určuje kombinace **typu zbraně + rodiny
gemu** (2.3), takže změna zbraně nebo gemu mění třídu i schopnosti.
Zásah = poškození jednoho útoku, interval = sekundy mezi útoky
(pásmo 2,5–4,0 s, pomalé těžké útoky), DPS = zásah / interval.
Hodnoty jdou přepsat v editoru (kategorie Třídy).

| Třída | Role | Zásah | Interval (s) | DPS | Životy | Krit | Kanonická kombinace |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Rytíř | tank | 40 | 3 | 13,333 | 300 | 8 % | Meč + Rubín stráže |
| Lovec | dps | 54 | 2,7 | 20 | 150 | 18 % | Luk + Smaragd divočiny |
| Mág | dps | 64 | 3,9 | 16,41 | 135 | 12 % | Hůl + Safír arkány |
| Klerik | healer | 32 | 3,2 | 10 | 210 | 6 % | Kladivo + Topaz světla |
| Zloděj | dps | 52 | 2,5 | 20,8 | 145 | 25 % | Dýka + Ametyst stínu |
| Nekromant | support | 43 | 3,4 | 12,647 | 150 | 10 % | Hůl + Onyx smrti |
| Paladin ozvěn | tank | 60 | 3 | 20 | 380 | 12 % | Meč + Topaz světla |
| Černokněžník | dps | 81 | 3,6 | 22,5 | 160 | 16 % | Hůl + Rubín stráže |
| Bard comba | support | 51 | 2,8 | 18,214 | 175 | 14 % | Luk + Opál ozvěn |
| Strážce úsvitu | tank | 66 | 3,1 | 21,29 | 430 | 12 % | Kladivo + Sluneční kámen |
| Prorok rozbřesku | support | 58 | 2,9 | 20 | 195 | 16 % | Hůl + Sluneční kámen |

- **Rytíř** (tank): Tank. Drží nepřítele a chrání družinu.
- **Lovec** (dps): Těžké šípy, vysoký kritický zásah.
- **Mág** (dps): Nejpomalejší, ale drtivá kouzla.
- **Klerik** (healer): Léčí družinu při každém útoku.
- **Zloděj** (dps): Nejrychlejší útoky, štěstí na loot.
- **Nekromant** (support): Kletby oslabují nepřítele. Pasivně +15 % clicker poškození.
- **Paladin ozvěn** (tank): Odemčeno Zatmění. Tank a léčitel.
- **Černokněžník** (dps): Odemčeno Zatmění. Čistá destrukce.
- **Bard comba** (support): Odemčeno Zatmění. Pasivně +25 % nabíjení comba a +15 % clicker poškození.
- **Strážce úsvitu** (tank): Odemčeno Rozbřesk. Tank, který léčí světlem.
- **Prorok rozbřesku** (support): Odemčeno Rozbřesk. Vidí příští úsvit; pasivně +20 % nabíjení comba.

Prompt pro generátor – postava každé třídy:

- Rytíř:
```text
knight hero with sword and shield, steel plate armor, teal cloak, full body side view facing right, heroic idle pose, clean pixel art, strong dark outline, flat colors, one highlight, readable at small size, Nocturne Relics palette (ink blue-black background tones, ember gold #F2B84B, echo teal #43DCC2, arcane violet #A98AF4), no text, no logo, no watermark, transparent background, 128x128
```

- Lovec:
```text
hunter hero with long bow, leather armor, green hood, full body side view facing right, heroic idle pose, clean pixel art, strong dark outline, flat colors, one highlight, readable at small size, Nocturne Relics palette (ink blue-black background tones, ember gold #F2B84B, echo teal #43DCC2, arcane violet #A98AF4), no text, no logo, no watermark, transparent background, 128x128
```

- Mág:
```text
mage hero with crystal staff, violet robe, pointed hat, full body side view facing right, heroic idle pose, clean pixel art, strong dark outline, flat colors, one highlight, readable at small size, Nocturne Relics palette (ink blue-black background tones, ember gold #F2B84B, echo teal #43DCC2, arcane violet #A98AF4), no text, no logo, no watermark, transparent background, 128x128
```

- Klerik:
```text
cleric hero with golden hammer and holy book, white-gold robe, full body side view facing right, heroic idle pose, clean pixel art, strong dark outline, flat colors, one highlight, readable at small size, Nocturne Relics palette (ink blue-black background tones, ember gold #F2B84B, echo teal #43DCC2, arcane violet #A98AF4), no text, no logo, no watermark, transparent background, 128x128
```

- Zloděj:
```text
rogue hero with two daggers, dark hood, shadow cloak, full body side view facing right, heroic idle pose, clean pixel art, strong dark outline, flat colors, one highlight, readable at small size, Nocturne Relics palette (ink blue-black background tones, ember gold #F2B84B, echo teal #43DCC2, arcane violet #A98AF4), no text, no logo, no watermark, transparent background, 128x128
```

- Nekromant:
```text
necromancer hero with bone staff, dark robe, skull shoulder pad, full body side view facing right, heroic idle pose, clean pixel art, strong dark outline, flat colors, one highlight, readable at small size, Nocturne Relics palette (ink blue-black background tones, ember gold #F2B84B, echo teal #43DCC2, arcane violet #A98AF4), no text, no logo, no watermark, transparent background, 128x128
```

- Paladin ozvěn:
```text
echo paladin hero with radiant sword and tower shield, gold-white armor, full body side view facing right, heroic idle pose, clean pixel art, strong dark outline, flat colors, one highlight, readable at small size, Nocturne Relics palette (ink blue-black background tones, ember gold #F2B84B, echo teal #43DCC2, arcane violet #A98AF4), no text, no logo, no watermark, transparent background, 128x128
```

- Černokněžník:
```text
warlock hero with ember staff, black-red robe, horned circlet, full body side view facing right, heroic idle pose, clean pixel art, strong dark outline, flat colors, one highlight, readable at small size, Nocturne Relics palette (ink blue-black background tones, ember gold #F2B84B, echo teal #43DCC2, arcane violet #A98AF4), no text, no logo, no watermark, transparent background, 128x128
```

- Bard comba:
```text
combo bard hero with lute and bow, colorful teal-gold outfit, full body side view facing right, heroic idle pose, clean pixel art, strong dark outline, flat colors, one highlight, readable at small size, Nocturne Relics palette (ink blue-black background tones, ember gold #F2B84B, echo teal #43DCC2, arcane violet #A98AF4), no text, no logo, no watermark, transparent background, 128x128
```

- Strážce úsvitu:
```text
dawn warden hero with sun hammer and shield, dawn-gold armor, full body side view facing right, heroic idle pose, clean pixel art, strong dark outline, flat colors, one highlight, readable at small size, Nocturne Relics palette (ink blue-black background tones, ember gold #F2B84B, echo teal #43DCC2, arcane violet #A98AF4), no text, no logo, no watermark, transparent background, 128x128
```

- Prorok rozbřesku:
```text
daybreak prophet hero with sun staff, orange-white robe, sun circlet, full body side view facing right, heroic idle pose, clean pixel art, strong dark outline, flat colors, one highlight, readable at small size, Nocturne Relics palette (ink blue-black background tones, ember gold #F2B84B, echo teal #43DCC2, arcane violet #A98AF4), no text, no logo, no watermark, transparent background, 128x128
```

Vzhled hrdiny (generátor postavy) mění tělo, vlasy, obličej,
barvu kůže, vlasů a akcentu; vzhled nemá herní vliv a nesmí
zakrývat nasazenou výbavu – výbava se kreslí vrstvami na těle a
stejný asset předmětu je v inventáři, na zemi i na postavě.

### 2.2 Typy zbraní a typy útoků (stav ve hře + návrh orb)

Ve hře je **6 typů zbraní**. Každý má unikátní typ útoku, vizuál,
faktor intervalu (rychlejší zbraň = slabší zásah, DPS zůstává
srovnatelné) a vlastní bonus. Interval třídy × faktor zbraně se
drží v pásmu 2,5–4,0 s.

| Zbraň | Typ útoku | Faktor intervalu | Proti elitám/bossům | Krit bonus | Druhý zásah | Combo nabíjení |
| --- | --- | --- | --- | --- | --- | --- |
| Meč | Oblouk čepele | 1 | ×1 | +2 p. b. | — | — |
| Sekera | Štípací sek | 1,12 | ×1,18 | — | — | — |
| Hůl | Arkánní projektil | 1,08 | ×1 | +1 p. b. | — | +10 % |
| Luk | Průrazný šíp | 0,92 | ×1,08 | +4 p. b. | — | — |
| Dýka | Dvojité bodnutí | 0,84 | ×0,95 | +6 p. b. | 35 % | — |
| Kladivo | Plošný otřes | 1,18 | ×1,12 | — | — | +20 % |

- **Meč – Oblouk čepele**: Vyvážený obloukový sek na blízko. Kritický zásah: zářivý křížový řez.
- **Sekera – Štípací sek**: Těžký sek, který štípe zbroj elit a bossů (+18 %). Kritický zásah: rozštípnutí.
- **Hůl – Arkánní projektil**: Projektil z krystalu hole na dálku. Aktivní klepání nabíjí combo o 10 % rychleji. Kritický zásah: arkánní exploze.
- **Luk – Průrazný šíp**: Rychlý průrazný šíp na dálku, vyšší kritická šance. Kritický zásah: šíp do slabiny.
- **Dýka – Dvojité bodnutí**: Nejrychlejší útok: druhý zásah za 35 % poškození, vysoká kritická šance. Kritický zásah: zákeřný řez.
- **Kladivo – Plošný otřes**: Pomalý plošný otřes: drtí bossy (+12 %). Aktivní klepání nabíjí combo o 20 % rychleji. Kritický zásah: zemětřesení.

**Návrh – orb (zatím ve hře není):** levitující koule nad dlaní,
typ útoku „orbitální střela“: orb obkrouží hrdinu a vystřelí
paprsek; faktor intervalu 0,96, krit bonus +3 p. b., proti
elitám/bossům ×1,0, combo nabíjení +15 %. Kritický zásah:
rozštěpení orbu na tři střely. Orb by byl 7. řádek tabulky
kombinací zbraň+gem a potřebuje vlastní asset, FX, zvuk a
legendární zbraň; do té doby se v UI nenabízí.

Prompt pro generátor – zbraň každého typu (ikona i na postavě):

- Meč:
```text
steel longsword with teal gem in the pommel, single item icon centered, three-quarter view, clean pixel art, strong dark outline, flat colors, one highlight, readable at small size, Nocturne Relics palette (ink blue-black background tones, ember gold #F2B84B, echo teal #43DCC2, arcane violet #A98AF4), no text, no logo, no watermark, transparent background, 96x96
```

- Sekera:
```text
heavy battle axe with ember-orange edge runes, single item icon centered, three-quarter view, clean pixel art, strong dark outline, flat colors, one highlight, readable at small size, Nocturne Relics palette (ink blue-black background tones, ember gold #F2B84B, echo teal #43DCC2, arcane violet #A98AF4), no text, no logo, no watermark, transparent background, 96x96
```

- Hůl:
```text
wooden staff with floating violet crystal, single item icon centered, three-quarter view, clean pixel art, strong dark outline, flat colors, one highlight, readable at small size, Nocturne Relics palette (ink blue-black background tones, ember gold #F2B84B, echo teal #43DCC2, arcane violet #A98AF4), no text, no logo, no watermark, transparent background, 96x96
```

- Luk:
```text
curved longbow with glowing teal string, single item icon centered, three-quarter view, clean pixel art, strong dark outline, flat colors, one highlight, readable at small size, Nocturne Relics palette (ink blue-black background tones, ember gold #F2B84B, echo teal #43DCC2, arcane violet #A98AF4), no text, no logo, no watermark, transparent background, 96x96
```

- Dýka:
```text
pair of curved shadow daggers with violet gems, single item icon centered, three-quarter view, clean pixel art, strong dark outline, flat colors, one highlight, readable at small size, Nocturne Relics palette (ink blue-black background tones, ember gold #F2B84B, echo teal #43DCC2, arcane violet #A98AF4), no text, no logo, no watermark, transparent background, 96x96
```

- Kladivo:
```text
massive war hammer with golden sun emblem, single item icon centered, three-quarter view, clean pixel art, strong dark outline, flat colors, one highlight, readable at small size, Nocturne Relics palette (ink blue-black background tones, ember gold #F2B84B, echo teal #43DCC2, arcane violet #A98AF4), no text, no logo, no watermark, transparent background, 96x96
```

- Orb (návrh):
```text
levitating arcane orb with orbiting teal shards (proposal), single item icon centered, three-quarter view, clean pixel art, strong dark outline, flat colors, one highlight, readable at small size, Nocturne Relics palette (ink blue-black background tones, ember gold #F2B84B, echo teal #43DCC2, arcane violet #A98AF4), no text, no logo, no watermark, transparent background, 96x96
```

### 2.3 Fáze útoku

Každý útok (hrdina, ozvěna, mazlíček, nepřítel, schopnost) má
čtyři fáze a poškození, číslo, částice i zvuk přicházejí přesně
při dopadu – nikdy dřív:

| Fáze | Co se děje | Vizuál | Zvuk |
| --- | --- | --- | --- |
| 1. Nápřah (windup) | Postava se napřahuje; u těžkých útoků telegraf a varování | Póza nápřahu, záře zbraně, u bosse titulek/telegraf | Napnutí, nádech, varovný tón |
| 2. Let / švih (travel) | Projektil letí nebo čepel opisuje oblouk; doba podle vzdálenosti | Projektil/oblouk v barvě zbraně a elementu, stopa částic | Svištění / let projektilu |
| 3. Dopad (impact) | Poškození, krit, efekty, číslo poškození – vše v jeden okamžik | Záblesk, částice, otřes u kladiva, paprsek lootu podle vzácnosti | Dopad podle typu zbraně a kritu, stereo podle pozice |
| 4. Doznění (recovery) | Postava se vrací do postoje, efekt doznívá, cooldown běží dál | Doznívající částice, echo stopa u ozvěn | Echo delay u comba a ultimátky |

Unikátní vizuál podle zbraně: meč = oblouk čepele a křížový řez
při kritu; sekera = štípací sek a rozštípnutí; hůl = arkánní
projektil z krystalu a exploze; luk = průrazný šíp a zásah
slabiny; dýka = dvojité bodnutí a zákeřný řez; kladivo = plošný
otřes a zemětřesení. Orb (návrh) = orbitální střela a rozštěpení.
Nový typ zbraně musí definovat všechny čtyři fáze, krit vizuál,
zvuk dopadu a FX záznam v editoru (kategorie FX).

### 2.4 Gemy a kombinace zbraň + gem

**8 rodin gemů**; gem v soketu zbraně spolu s typem zbraně určuje
třídu a přidává vlastní bonus. Sokety: základní gem + další podle
vzácnosti a evoluce zbraně; každý soket navíc zesiluje bonus gemu
o polovinu.

| Gem | Bonus | Barva | Popis |
| --- | --- | --- | --- |
| Rubín stráže | hp | #F06B78 | Ochranný gem. Se zbraní určuje třídu, přidává životy. |
| Smaragd divočiny | luck | #62D6A4 | Gem divočiny. Se zbraní určuje třídu, přidává štěstí na loot. |
| Safír arkány | crit | #63A8E8 | Arkánní gem. Se zbraní určuje třídu, přidává kritickou šanci. |
| Topaz světla | regen | #F2B84B | Svatý gem. Se zbraní určuje třídu, přidává regeneraci. |
| Ametyst stínu | spd | #9B79D8 | Stínový gem. Se zbraní určuje třídu, zrychluje útoky. |
| Onyx smrti | echo | #5a6b8a | Gem mrtvých. Se zbraní určuje třídu, posiluje ozvěny. |
| Opál ozvěn | combo | #43DCC2 | Gem comba. Se zbraní určuje třídu a zrychluje nabíjení combo baru při klepání. |
| Sluneční kámen | gold | #F08A45 | Gem rozbřesku. Se zbraní určuje třídu, přidává zlato. |

Tabulka kombinací (řádek = zbraň, sloupec = gem v pořadí výše):

| Zbraň | Rubín | Smaragd | Safír | Topaz | Ametyst | Onyx | Opál | Sluneční |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Meč | Rytíř | Lovec | Mág | Paladin ozvěn | Zloděj | Nekromant | Bard comba | Strážce úsvitu |
| Sekera | Rytíř | Lovec | Černokněžník | Paladin ozvěn | Zloděj | Nekromant | Bard comba | Strážce úsvitu |
| Hůl | Černokněžník | Klerik | Mág | Klerik | Černokněžník | Nekromant | Bard comba | Prorok rozbřesku |
| Luk | Lovec | Lovec | Mág | Klerik | Zloděj | Nekromant | Bard comba | Prorok rozbřesku |
| Dýka | Zloděj | Lovec | Mág | Klerik | Zloděj | Nekromant | Bard comba | Zloděj |
| Kladivo | Rytíř | Rytíř | Černokněžník | Klerik | Nekromant | Nekromant | Bard comba | Strážce úsvitu |

Kombinace mířící na zamčenou třídu (Zatmění/Rozbřesk) spadne na
základní třídu podle samotné zbraně, dokud se vrstva neodemkne.
Gemy se spojují (3 stejné → vyšší úroveň) a mají vlastní
progresi; prompt pro generátor:

- Rubín stráže:
```text
faceted guard ruby gemstone, #F06B78 with #F0A58F highlight, single item icon centered, three-quarter view, clean pixel art, strong dark outline, flat colors, one highlight, readable at small size, Nocturne Relics palette (ink blue-black background tones, ember gold #F2B84B, echo teal #43DCC2, arcane violet #A98AF4), no text, no logo, no watermark, transparent background, 96x96
```

- Smaragd divočiny:
```text
faceted wild emerald gemstone, #62D6A4 with #a8f0c8 highlight, single item icon centered, three-quarter view, clean pixel art, strong dark outline, flat colors, one highlight, readable at small size, Nocturne Relics palette (ink blue-black background tones, ember gold #F2B84B, echo teal #43DCC2, arcane violet #A98AF4), no text, no logo, no watermark, transparent background, 96x96
```

- Safír arkány:
```text
faceted arcane sapphire gemstone, #63A8E8 with #B9DEF8 highlight, single item icon centered, three-quarter view, clean pixel art, strong dark outline, flat colors, one highlight, readable at small size, Nocturne Relics palette (ink blue-black background tones, ember gold #F2B84B, echo teal #43DCC2, arcane violet #A98AF4), no text, no logo, no watermark, transparent background, 96x96
```

- Topaz světla:
```text
faceted light topaz gemstone, #F2B84B with #F6D488 highlight, single item icon centered, three-quarter view, clean pixel art, strong dark outline, flat colors, one highlight, readable at small size, Nocturne Relics palette (ink blue-black background tones, ember gold #F2B84B, echo teal #43DCC2, arcane violet #A98AF4), no text, no logo, no watermark, transparent background, 96x96
```

- Ametyst stínu:
```text
faceted shadow amethyst gemstone, #9B79D8 with #C4AEE8 highlight, single item icon centered, three-quarter view, clean pixel art, strong dark outline, flat colors, one highlight, readable at small size, Nocturne Relics palette (ink blue-black background tones, ember gold #F2B84B, echo teal #43DCC2, arcane violet #A98AF4), no text, no logo, no watermark, transparent background, 96x96
```

- Onyx smrti:
```text
faceted death onyx gemstone, #5a6b8a with #c9d4e8 highlight, single item icon centered, three-quarter view, clean pixel art, strong dark outline, flat colors, one highlight, readable at small size, Nocturne Relics palette (ink blue-black background tones, ember gold #F2B84B, echo teal #43DCC2, arcane violet #A98AF4), no text, no logo, no watermark, transparent background, 96x96
```

- Opál ozvěn:
```text
faceted echo opal gemstone, #43DCC2 with #8FF0DC highlight, single item icon centered, three-quarter view, clean pixel art, strong dark outline, flat colors, one highlight, readable at small size, Nocturne Relics palette (ink blue-black background tones, ember gold #F2B84B, echo teal #43DCC2, arcane violet #A98AF4), no text, no logo, no watermark, transparent background, 96x96
```

- Sluneční kámen:
```text
faceted sunstone gemstone, #F08A45 with #F6D488 highlight, single item icon centered, three-quarter view, clean pixel art, strong dark outline, flat colors, one highlight, readable at small size, Nocturne Relics palette (ink blue-black background tones, ember gold #F2B84B, echo teal #43DCC2, arcane violet #A98AF4), no text, no logo, no watermark, transparent background, 96x96
```

### 2.5 Vzácnosti zbraní a předmětů

| Vzácnost | Násobič síly | Affixů | Barva drahokamu/teček | Záře |
| --- | --- | --- | --- | --- |
| Běžné | ×1 | 0 | #9AA6B2 | žádná |
| Vzácné | ×1,5 | 1 | #63A8E8 | žádná |
| Epické | ×2,2 | 2 | #A98AF4 | žádná |
| Legendární | ×3,2 | 3 | #F2B84B | zlatá |
| Ozvěnové | ×4,5 | 4 | #43DCC2 | tyrkysová |

Označení: neutrální rámeček dlaždice + rohový drahokam a tečky
1–5 v barvě vzácnosti (běžné 1 … ozvěnové 5); název vzácnosti
s tečkami je v detailu předmětu. Paprsek lootu v aréně podle
vzácnosti, běžný loot bez paprsku. Síla předmětu roste se zónou
(×2,42 za zónu) a úrovní předmětu; vzácnost násobí základ.
Sokety zbraně podle vzácnosti/evoluce: Běžné 1–2, Vzácné 1–2, Epické 2–3, Legendární 2–3, Ozvěnové 2–3.

Evoluce zbraně podle její úrovně:

| Stupeň | Od úrovně zbraně | Podoba |
| --- | --- | --- |
| 0 | 1 | Běžná podoba |
| 1 | 5 | Vybroušená |
| 2 | 12 | Runová |
| 3 | 25 | Ozvěnová forma |

### 2.6 Sloty výbavy a affixy

**10 slotů**: Zbraň, Gem do zbraně, Štít / kniha, Helma, Zbroj, Plášť, Rukavice, Boty, Prsten, Amulet.
Každý slot má vlastní základy předmětů a váhy affixů; affix míří
vždy na jednu z 20 statistik hrdiny (2.7). Skutečná hodnota
affixu na lootu = základ × náhoda × (1 + zóna × 6 %).

| Affix | Statistika | Základ | Časté sloty (váha ×3) |
| --- | --- | --- | --- |
| Poškození | damage | 0,06 | Zbraň, Gem do zbraně, Prsten, Amulet, Rukavice |
| Kritická šance | critChance | 0,02 | Zbraň, Prsten, Rukavice, Amulet |
| Rychlost útoku | attackSpeed | 0,06 | Zbraň, Boty, Rukavice, Gem do zbraně |
| Životy | maxHp | 0,06 | Zbroj, Helma, Štít / kniha, Plášť, Boty |
| Bonus zlata | goldBonus | 0,06 | Prsten, Amulet, Plášť, Boty |
| Štěstí | luck | 0,06 | Amulet, Plášť, Prsten, Boty |
| Síla klepnutí | tapPower | 0,06 | Zbraň, Rukavice, Prsten, Gem do zbraně |
| Regenerace | regeneration | 0,06 | Zbroj, Amulet, Štít / kniha, Helma |
| Síla | strength | 0,08 | Zbraň, Rukavice, Zbroj, Štít / kniha |
| Obratnost | dexterity | 0,08 | Zbraň, Boty, Rukavice, Plášť |
| Inteligence | intellect | 0,08 | Zbraň, Helma, Prsten, Amulet, Štít / kniha |
| Vitalita | vitality | 0,08 | Zbroj, Helma, Štít / kniha, Boty |
| Obrana | defense | 0,08 | Zbroj, Štít / kniha, Boty, Helma |
| Odolnost | resistance | 0,08 | Plášť, Štít / kniha, Zbroj, Amulet |
| Kritické poškození | critDamage | 0,08 | Zbraň, Prsten, Rukavice, Amulet |
| Vysátí života | lifesteal | 0,012 | Zbraň, Prsten, Rukavice, Amulet |
| Redukce cooldownů | cooldownReduction | 0,02 | Helma, Amulet, Prsten, Gem do zbraně |
| Bonus zkušeností | xpBonus | 0,06 | Prsten, Amulet, Helma, Plášť |
| Šance na loot | lootChance | 0,015 | Boty, Plášť, Prsten, Amulet |
| Štít | shield | 0,05 | Štít / kniha, Zbroj, Amulet, Plášť |

Prompt pro generátor – základ předmětu každého slotu:

- Zbraň:
```text
hero weapon (sword/axe/staff/bow/dagger/hammer) with socketed gem, single item icon centered, three-quarter view, clean pixel art, strong dark outline, flat colors, one highlight, readable at small size, Nocturne Relics palette (ink blue-black background tones, ember gold #F2B84B, echo teal #43DCC2, arcane violet #A98AF4), no text, no logo, no watermark, transparent background, 96x96
```

- Gem do zbraně:
```text
faceted socket gem, single item icon centered, three-quarter view, clean pixel art, strong dark outline, flat colors, one highlight, readable at small size, Nocturne Relics palette (ink blue-black background tones, ember gold #F2B84B, echo teal #43DCC2, arcane violet #A98AF4), no text, no logo, no watermark, transparent background, 96x96
```

- Štít / kniha:
```text
shield, spell book, orb or buckler offhand item, single item icon centered, three-quarter view, clean pixel art, strong dark outline, flat colors, one highlight, readable at small size, Nocturne Relics palette (ink blue-black background tones, ember gold #F2B84B, echo teal #43DCC2, arcane violet #A98AF4), no text, no logo, no watermark, transparent background, 96x96
```

- Helma:
```text
helmet, hood, crown or circlet, single item icon centered, three-quarter view, clean pixel art, strong dark outline, flat colors, one highlight, readable at small size, Nocturne Relics palette (ink blue-black background tones, ember gold #F2B84B, echo teal #43DCC2, arcane violet #A98AF4), no text, no logo, no watermark, transparent background, 96x96
```

- Zbroj:
```text
chest armor, robe, carapace or vest, single item icon centered, three-quarter view, clean pixel art, strong dark outline, flat colors, one highlight, readable at small size, Nocturne Relics palette (ink blue-black background tones, ember gold #F2B84B, echo teal #43DCC2, arcane violet #A98AF4), no text, no logo, no watermark, transparent background, 96x96
```

- Plášť:
```text
cloak, hooded cloak or shadow wings, single item icon centered, three-quarter view, clean pixel art, strong dark outline, flat colors, one highlight, readable at small size, Nocturne Relics palette (ink blue-black background tones, ember gold #F2B84B, echo teal #43DCC2, arcane violet #A98AF4), no text, no logo, no watermark, transparent background, 96x96
```

- Rukavice:
```text
gloves, claws or bracers, single item icon centered, three-quarter view, clean pixel art, strong dark outline, flat colors, one highlight, readable at small size, Nocturne Relics palette (ink blue-black background tones, ember gold #F2B84B, echo teal #43DCC2, arcane violet #A98AF4), no text, no logo, no watermark, transparent background, 96x96
```

- Boty:
```text
boots, sandals or greaves, single item icon centered, three-quarter view, clean pixel art, strong dark outline, flat colors, one highlight, readable at small size, Nocturne Relics palette (ink blue-black background tones, ember gold #F2B84B, echo teal #43DCC2, arcane violet #A98AF4), no text, no logo, no watermark, transparent background, 96x96
```

- Prsten:
```text
ring or signet ring with gem, single item icon centered, three-quarter view, clean pixel art, strong dark outline, flat colors, one highlight, readable at small size, Nocturne Relics palette (ink blue-black background tones, ember gold #F2B84B, echo teal #43DCC2, arcane violet #A98AF4), no text, no logo, no watermark, transparent background, 96x96
```

- Amulet:
```text
amulet, pendant or talisman, single item icon centered, three-quarter view, clean pixel art, strong dark outline, flat colors, one highlight, readable at small size, Nocturne Relics palette (ink blue-black background tones, ember gold #F2B84B, echo teal #43DCC2, arcane violet #A98AF4), no text, no logo, no watermark, transparent background, 96x96
```

### 2.7 Dvacet statistik hrdiny

Statistiky jsou vidět na panelu Hrdina (4 sloupce podle skupin),
mini v batohu a v detailu předmětu jako ovlivněné dlaždice.
Klik na statistiku ukáže všechny zdroje (předměty, buffy,
schopnosti, talenty, souhvězdí…) s hodnotami; součet/součin sedí
s enginem. Koeficient a strop jdou přepsat v editoru
(kategorie Statistiky hrdiny).

#### Atributy

| Statistika | Krátký účel | Koeficient | Strop |
| --- | --- | --- | --- |
| Síla | +0,12 % poškození / bod | 0,001 | — |
| Obratnost | +krit a rychlost útoku | 0,001 | — |
| Inteligence | +0,15 % schopností / bod | 0,002 | — |
| Vitalita | +0,12 % životů / bod | 0,001 | — |
| Štěstí | lepší loot, 25 bodů = +1 % | 0,004 | — |

#### Útok

| Statistika | Krátký účel | Koeficient | Strop |
| --- | --- | --- | --- |
| Poškození | základní zásah | 1 | — |
| Šance na krit | šance na kritický zásah | 1 | 0,85 |
| Kritické poškození | násobič kritického zásahu | 1 | — |
| Rychlost útoku | útoky za sekundu | 1 | — |
| Síla klepnutí | poškození klepnutí | 1 | — |

#### Obrana a přežití

| Statistika | Krátký účel | Koeficient | Strop |
| --- | --- | --- | --- |
| Životy (HP) | maximální životy | 1 | — |
| Obrana | − utržené poškození, max −45 % | 220 | 0,45 |
| Odolnost | − poškození elit a bossů | 260 | 0,4 |
| Vysátí života | léčení z poškození | 1 | 0,12 |
| Regenerace | životy za sekundu | 1 | — |
| Štít | síla štítů ze schopností | 1 | 0,6 |

#### Ekonomika a užitek

| Statistika | Krátký účel | Koeficient | Strop |
| --- | --- | --- | --- |
| Redukce cooldownů | kratší cooldowny, max −40 % | 1 | 0,4 |
| Bonus zlata | více zlata z nepřátel | 1 | — |
| Bonus zkušeností | více zkušeností | 1 | — |
| Šance na loot | šance na předmět | 1 | — |

### 2.8 Prvky propojené s postavou

- **Výbava a batoh**: 10 slotů, batoh 64 slotů v základu
  *(editor: Balance/bagCapacity)* + bonusové sloty z upgradů;
  plný batoh rozebere běžný loot na prach a úlomky, legendární/
  ozvěnové/setové kusy nikdy nemizí. Drag & drop: nasazení,
  kovárna, spojení gemů, rozebrání, prodej; klepnutí je alternativa.
- **Kovárna**: vylepšení +0 až +10, šance +0→+1 92 %, +3→+4 69,5 %, +5→+6 54,5 %, +8→+9 32 %, +9→+10 24,5 %; od +5 neúspěch bez ochrany krystaly snižuje úroveň o 1,
  předmět nikdy nezmizí. Překování affixů za krystaly.
- **Crafting**: recepty z materiálů pásma zóny (4 pásma po
  3 zónách) a zlata; kvalita ingrediencí řídí šance vzácnosti.
- **Sety**: 6 setů po 4 kusech, bonus za 2 a 4 kusy; **legendární
  zbraně**: 6 zbraní s misí a unikátním efektem.
- **Talenty** (6, body z úrovní), **trvalá vylepšení** (bod za
  každý level-up, přežijí všechny prestige vrstvy), **vylepšení
  za zlato** (poškození/životy/klik, cena škáluje s nejvyšší zónou).
- **Souhvězdí** (60 uzlů za střepy času), **strom úsvitu**
  (3 větve × 4 uzly za úsvitné krystaly), **strom klikání**
  (7 větví, 28 uzlů, 88 úrovní za jiskry ozvěn).
- **Ozvěny**: až 4 aktivní kopie minulých běhů, vlastní útočný
  timer podle třídy, síla z prestige běhu; **mazlíčci**: 12 z vajec,
  vlastní útok, FX a pasivní bonus, vylepšení prachem.
- **Combo**: klepání sbírá Combo Points, Lv10 = 10 000 bodů,
  násobič klepnutí ×1 až ×10; po 4 s bez klepnutí decay
  5 bodů/s *(editor)*, jen aktivní čas.
- **Měny**: zlato, prach, krystaly, střepy času, střepy ozvěn,
  sluneční jádra, úsvitné krystaly, jiskry ozvěn, esence
  schopností + materiály pásem. Detail Cennosti ukazuje, kde
  každou získat a utratit, podle skutečných zdrojů enginu.

### 2.9 Unlockables a hodnoty pro odemykání

Prvky se odemykají postupně; zamčený prvek je ikona se zámkem a
podmínkou v detailu, odemčení oznámí popup právě jednou. Práh
jde přepsat v editoru (kategorie Odemykání). Metriky: úroveň
běhu (resetuje se s prestige), úroveň celkem, nejvyšší zóna,
prestige, zabití, zatmění, album, editor.

| Prvek | Podmínka | Vliv na postavu / hru |
| --- | --- | --- |
| První schopnost | úroveň běhu ≥ 1 | První schopnost tvé třídy. Spouštěj ji ručně, když je připravená – vlastní efekt, vlastní cooldown. |
| Druhá schopnost | úroveň běhu ≥ 3 | Další schopnost třídy do rotace. V každém běhu se schopnosti odemykají znovu, po prestige rychleji. |
| Třetí schopnost | úroveň běhu ≥ 5 | Silnější schopnost s delším cooldownem. Šetři si ji na elity a bossy. |
| Čtvrtá schopnost | úroveň běhu ≥ 8 | Nejsilnější schopnost třídy. Dlouhý cooldown, drtivý zásah. |
| Ultimátka a combo | úroveň běhu ≥ 4 | Ultimátka tvé třídy na vlastním cooldownu. Klepání na nepřítele mezitím nabíjí combo bar a zvyšuje clicker poškození až na ×10. |
| Strom vylepšení klikání | úroveň běhu ≥ 2 | Aktivním klepáním získáváš jiskry ozvěn a utrácíš je ve stromu klikání: síla klepnutí, combo, kritické klepnutí, ozvěnový odraz, lov bossů, rytmus a synergie se schopnostmi. Strom přežije prestige a jiskry vznikají jen aktivním hraním. |
| Vylepšení hrdiny | úroveň běhu ≥ 2 | Za zlato vylepšuj poškození, životy a sílu kliku. Bez vylepšování bossové nepadnou. |
| Talenty | úroveň ≥ 5 | Každých 5 úrovní získáš bod talentu. Talenty se resetují při prestige. |
| Batoh a inventář | zabití ≥ 1 | Loot z nepřátel nasazuj na postavu (drag & drop), slabší rozebírej na prach. |
| Obchod | nejvyšší zóna ≥ 2 | Zlato za truhlu lootu, prach, krystaly a střepy ozvěn. Ceny rostou s nejvyšší zónou. |
| Denní výzva | nejvyšší zóna ≥ 2 | 30 sekund proti strážci dne. Jeden bodovaný pokus denně, odměna podle zabití. |
| Editor | editor ≥ 25 | Uprav si každý prvek hry: třídy, zóny, nepřátele, loot, efekty, odemykání i balanc. Export a import JSON. |
| Síně ozvěn – Věž ozvěn | nejvyšší zóna ≥ 3 | Nekonečná věž: každé patro boss s mutací, checkpoint každých 5 pater, týdenní affixy, ozvěnové předměty a tituly. |
| Album legend | album ≥ 3 | Sbírka legendárních a ozvěnových předmětů, které jsi našel. |
| Prestige | nejvyšší zóna ≥ 5 | Reset úrovní a zlata. Získáš střepy času a novou ozvěnu z tohoto běhu, která bude bojovat po tvém boku. |
| Ozvěny | prestige ≥ 1 | Družina až 4 ozvěn z tvých minulých prestige běhů. Každá útočí na vlastním timeru. |
| Souhvězdí | prestige ≥ 1 | 60 uzlů ve 4 větvích za střepy času z prestige. Trvalé bonusy napříč běhy. |
| Výzvy ozvěn | prestige ≥ 1 | Bojují jen tvoje ozvěny, hrdina přihlíží. Odměnou střepy ozvěn a tituly. Najdeš je v Síních ozvěn. |
| Kalendář událostí | nejvyšší zóna ≥ 2 | Týdenní rotace událostí (trh, lov elit, dvojnásobný prach, turnaj ozvěn) a sezónní bonus. Splň týdenní cíl a vyzvedni odměnu včetně vejce mazlíčka. |
| Frakce zón | nejvyšší zóna ≥ 2 | Každá zóna má frakci. Zabíjením v zóně získáváš reputaci, hodnosti dávají bonus v zóně a odemykají frakční obchod. |
| Mazlíčci z vajec | nejvyšší zóna ≥ 3 | Bossové a elity upouštějí vejce, další koupíš u frakcí a získáš z událostí. Mazlíček bojuje po tvém boku na vlastním timeru a dává pasivní bonus. |
| Expedice ozvěn | prestige ≥ 1 | Pošli 1–4 ozvěny na časovanou výpravu mimo hlavní boj. Odměna podle síly a složení družiny (role tank/DPS/léčitel/podpora). Čas výpravy ubíhá jen aktivním hraním, mimo hru stojí. |
| Sety výbavy | nejvyšší zóna ≥ 4 | 6 setů po 4 kusech. Kusy padají z elit, bossů, věže a expedic; bonus za 2 a za 4 nasazené kusy. Sbírku najdeš v albu. |
| Legendární zbraně | nejvyšší zóna ≥ 6 | 6 pojmenovaných zbraní, každá s vlastní misí a unikátním efektem. Mise a vyzvednutí najdeš v albu. |
| Zatmění | prestige ≥ 10 | Druhá prestige vrstva: reset souhvězdí a střepů za sluneční jádra (+12 % všeho za jádro) a 3 nové třídy. |
| Rozbřesk | zatmění ≥ 1 | Třetí prestige vrstva nad Zatměním: reset slunečních jader, souhvězdí a střepů za úsvitné krystaly. Krystaly utrať ve stromu úsvitu a odemkni 2 nové třídy. |

Další prahy: prestige od zóny běhu 5 *(editor: Balance/
prestigeZone)*, Zatmění po 10 prestige od posledního Zatmění
*(editor: Balance/eclipsePrestiges)*, Rozbřesk za 5 slunečních
jader *(editor: Balance/daybreakCoreReq)*, třídy Zatmění po
prvním Zatmění a třídy Rozbřesku po prvním Rozbřesku, komponenty
dílny podle nejvyšší zóny a prestige (kapitola 3), zóny poražením
bosse předchozí zóny (kapitola 5).

## 3. Schopnosti

### 3.1 Druhy, třídy a sloty

- **Třídní schopnosti**: 11 tříd × 4 = 44; odemykají se v běhu na
  úrovních 1 / 3 / 5 / 8, po prestige rychleji. Slot 4 je
  nejsilnější s nejdelším cooldownem.
- **Ultimátky**: 11, jedna na třídu; cooldown řídí Balance/
  ultCooldown (výchozích 50 s), ne hodnota prvku.
- **Vlastní schopnosti z dílny**: 25 základních typů (jader) a
  procedurální tvorba z komponent – 1 267 200 kombinací.
- **Druhy podle cíle**: jednotlivý cíl, plocha (AoE, přebytek
  přejde na dalšího nepřítele), více zásahů (hits), řetězení,
  na hrdinu (buff/štít/léčení), na ozvěny, na combo/cooldowny.
- **Elementy** (dílna): fyzický, oheň, led, jed, stín, světlo,
  arkána, ozvěna, krev, příroda, zlato – element mění paletu,
  násobič, cooldown a sílu efektu, ne základní logiku jádra.

Popis schopnosti v UI má pevný formát všude stejně: ikona + název,
meta jen cooldown, jedna věta, čip efektu a přesně 4 dlaždice
(Poškození min–max, Cooldown, Kritická šance jen výsledné %,
Efekt/Cíl). Další úroveň, cena a štítky „Proti komu vhodné“ jen
v detailu; rozpad čísel pod (i).

### 3.2 Jak schopnost přesně funguje

- Poškození = **násobič × zásah hrdiny**; Inteligence ho dál
  zvyšuje (+0,15 %/bod). Min = bez kritu, max = s kritem
  (základní kritický násobič ×2,2). Více zásahů: celkový násobič
  se dělí mezi zásahy, každý může kritovat zvlášť.
- Úroveň vylepšení škáluje násobič i sílu efektu o **+15 % za
  úroveň**; trvání, počet zásahů a krit bonus se nemění. Cena
  vylepšení roste ×2,02 za úroveň a s nejvyšší zónou.
- Cooldown běží jen v aktivním čase a zkracuje ho redukce
  cooldownů ze statistik a synergie stromu klikání.
- Magické střely a projektily mají fáze útoku (2.3): dopad až
  po letu; bomby/AoE výbuchy přenášejí přebytečné poškození na
  dalšího nepřítele; magie s DoT tiká po sekundách aktivního času.
- Vliv na sílu hrdiny: schopnosti vycházejí ze zásahu hrdiny,
  takže zbraň, Síla, affixy a vylepšení posilují i schopnosti;
  buffy (buffDmg/buffClick/echoBuff) násobí poškození po dobu
  trvání a sčítají se podle pravidel buffů v detailu statistiky.

### 3.3 Buffy, debuffy a vedlejší efekty (16)

| Efekt | Význam parametrů | Druh |
| --- | --- | --- |
| Bez vedlejšího efektu | jen poškození, celá síla v zásahu | — |
| Poškození v čase (DoT) | amount = podíl zásahu hrdiny za sekundu po dobu trvání | debuff / útok |
| Zpomalení útoku nepřítele | amount = podíl zpomalení intervalu útoku nepřítele | debuff / útok |
| Omráčení nepřítele | nepřítel po dobu trvání neútočí (trvání = délka omráčení) | debuff / útok |
| Zranitelnost nepřítele | amount = podíl zranitelnosti, nepřítel bere o tolik víc poškození | debuff / útok |
| Oslabení poškození nepřítele | amount = podíl oslabení poškození nepřítele | debuff / útok |
| Štít hrdiny | amount = podíl max. životů jako štít po dobu trvání | buff (hrdina/družina) |
| Léčení hrdiny | amount = podíl max. životů okamžitého léčení | buff (hrdina/družina) |
| Posílení poškození hrdiny | amount = podíl posílení poškození hrdiny po dobu trvání | buff (hrdina/družina) |
| Posílení klikání a comba | amount = podíl posílení klepnutí a nabíjení comba | buff (hrdina/družina) |
| Posílení ozvěn | amount = podíl posílení poškození ozvěn po dobu trvání | buff (hrdina/družina) |
| Vysátí života | amount = podíl způsobeného poškození vrácený jako životy | buff (hrdina/družina) |
| Poprava (bonus proti slabým) | amount = bonusový podíl poškození, amount2 = práh životů nepřítele | debuff / útok |
| Okamžité nabití combo baru | amount = okamžité Combo Points | buff (hrdina/družina) |
| Zkrácení cooldownů schopností | amount = podíl zkrácení zbývajících cooldownů schopností | buff (hrdina/družina) |
| Oběť životů za sílu | amount = bonus poškození, amount2 = cena v podílu aktuálních životů | debuff / útok |

### 3.4 Všechny základní schopnosti a ultimátky

Násobič a cooldown jdou přepsat v editoru (kategorie Schopnosti),
parametry efektu v detailu prvku. Prompt pro generátor je u každé
schopnosti: ikona v kruhu s dvojitým prstencem + FX efekt.

#### Rytíř

| Schopnost | Násobič | Cooldown | Efekt | Extra |
| --- | --- | --- | --- | --- |
| Štítový náraz | ×1,2 | 18 s | Omráčení · 0,8 s | — |
| Výzva | ×0,7 | 28 s | Oslabení −20 % · 6 s | — |
| Odhodlání | ×0,8 | 35 s | Léčení 10 % HP | — |
| Poslední bašta | ×2,6 | 80 s | Štít 25 % HP · 8 s | — |
| Ultimátka: Hradba ozvěn | ×5,5 | 50 s (Balance) | Štít 30 % HP · 8 s | — |

- Štítový náraz:
```text
shield slam shockwave, pixel art spell effect sprite, palette class accent colors, clean pixel art, strong dark outline, flat colors, one highlight, readable at small size, Nocturne Relics palette (ink blue-black background tones, ember gold #F2B84B, echo teal #43DCC2, arcane violet #A98AF4), no text, no logo, no watermark, transparent background, 96x96
```

- Výzva:
```text
taunting war banner, pixel art spell effect sprite, palette class accent colors, clean pixel art, strong dark outline, flat colors, one highlight, readable at small size, Nocturne Relics palette (ink blue-black background tones, ember gold #F2B84B, echo teal #43DCC2, arcane violet #A98AF4), no text, no logo, no watermark, transparent background, 96x96
```

- Odhodlání:
```text
golden resolve aura, pixel art spell effect sprite, palette class accent colors, clean pixel art, strong dark outline, flat colors, one highlight, readable at small size, Nocturne Relics palette (ink blue-black background tones, ember gold #F2B84B, echo teal #43DCC2, arcane violet #A98AF4), no text, no logo, no watermark, transparent background, 96x96
```

- Poslední bašta:
```text
echo rampart fortress shield, pixel art spell effect sprite, palette class accent colors, clean pixel art, strong dark outline, flat colors, one highlight, readable at small size, Nocturne Relics palette (ink blue-black background tones, ember gold #F2B84B, echo teal #43DCC2, arcane violet #A98AF4), no text, no logo, no watermark, transparent background, 96x96
```

- Ultimátka Hradba ozvěn:
```text
echo rampart fortress shield ultimate version, larger and brighter, pixel art spell effect sprite, palette gold and echo teal, clean pixel art, strong dark outline, flat colors, one highlight, readable at small size, Nocturne Relics palette (ink blue-black background tones, ember gold #F2B84B, echo teal #43DCC2, arcane violet #A98AF4), no text, no logo, no watermark, transparent background, 96x96
```

#### Lovec

| Schopnost | Násobič | Cooldown | Efekt | Extra |
| --- | --- | --- | --- | --- |
| Průrazný šíp | ×1,3 | 16 s | Bez vedlejšího efektu | +25 p. b. kritu |
| Salva | ×1,2 | 30 s | Bez vedlejšího efektu | 3 zásahů |
| Past | ×0,8 | 32 s | Zpomalení −35 % · 5 s | — |
| Déšť šípů | ×3,4 | 85 s | Bez vedlejšího efektu | 5 zásahů |
| Ultimátka: Poslední šíp | ×7,5 | 50 s (Balance) | Bez vedlejšího efektu | +30 p. b. kritu |

- Průrazný šíp:
```text
piercing glowing arrow, pixel art spell effect sprite, palette class accent colors, clean pixel art, strong dark outline, flat colors, one highlight, readable at small size, Nocturne Relics palette (ink blue-black background tones, ember gold #F2B84B, echo teal #43DCC2, arcane violet #A98AF4), no text, no logo, no watermark, transparent background, 96x96
```

- Salva:
```text
volley of arrows, pixel art spell effect sprite, palette class accent colors, clean pixel art, strong dark outline, flat colors, one highlight, readable at small size, Nocturne Relics palette (ink blue-black background tones, ember gold #F2B84B, echo teal #43DCC2, arcane violet #A98AF4), no text, no logo, no watermark, transparent background, 96x96
```

- Past:
```text
thorn snare trap, pixel art spell effect sprite, palette class accent colors, clean pixel art, strong dark outline, flat colors, one highlight, readable at small size, Nocturne Relics palette (ink blue-black background tones, ember gold #F2B84B, echo teal #43DCC2, arcane violet #A98AF4), no text, no logo, no watermark, transparent background, 96x96
```

- Déšť šípů:
```text
arrow rain from the sky, pixel art spell effect sprite, palette class accent colors, clean pixel art, strong dark outline, flat colors, one highlight, readable at small size, Nocturne Relics palette (ink blue-black background tones, ember gold #F2B84B, echo teal #43DCC2, arcane violet #A98AF4), no text, no logo, no watermark, transparent background, 96x96
```

- Ultimátka Poslední šíp:
```text
arrow rain from the sky ultimate version, larger and brighter, pixel art spell effect sprite, palette gold and echo teal, clean pixel art, strong dark outline, flat colors, one highlight, readable at small size, Nocturne Relics palette (ink blue-black background tones, ember gold #F2B84B, echo teal #43DCC2, arcane violet #A98AF4), no text, no logo, no watermark, transparent background, 96x96
```

#### Mág

| Schopnost | Násobič | Cooldown | Efekt | Extra |
| --- | --- | --- | --- | --- |
| Ohnivá koule | ×1,4 | 20 s | Jed/oheň: 30 % zásahu/s · 4 s | — |
| Ledový střep | ×1 | 24 s | Zpomalení −30 % · 4 s | — |
| Arkánní vlna | ×1,6 | 45 s | Zranitelnost +20 % · 6 s | — |
| Meteor | ×4,2 | 95 s | Bez vedlejšího efektu | +15 p. b. kritu |
| Ultimátka: Srdce bouře | ×8 | 50 s (Balance) | Jed/oheň: 50 % zásahu/s · 6 s | — |

- Ohnivá koule:
```text
fireball with ember trail, pixel art spell effect sprite, palette class accent colors, clean pixel art, strong dark outline, flat colors, one highlight, readable at small size, Nocturne Relics palette (ink blue-black background tones, ember gold #F2B84B, echo teal #43DCC2, arcane violet #A98AF4), no text, no logo, no watermark, transparent background, 96x96
```

- Ledový střep:
```text
ice shard crystal, pixel art spell effect sprite, palette class accent colors, clean pixel art, strong dark outline, flat colors, one highlight, readable at small size, Nocturne Relics palette (ink blue-black background tones, ember gold #F2B84B, echo teal #43DCC2, arcane violet #A98AF4), no text, no logo, no watermark, transparent background, 96x96
```

- Arkánní vlna:
```text
arcane wave ring, pixel art spell effect sprite, palette class accent colors, clean pixel art, strong dark outline, flat colors, one highlight, readable at small size, Nocturne Relics palette (ink blue-black background tones, ember gold #F2B84B, echo teal #43DCC2, arcane violet #A98AF4), no text, no logo, no watermark, transparent background, 96x96
```

- Meteor:
```text
falling meteor, pixel art spell effect sprite, palette class accent colors, clean pixel art, strong dark outline, flat colors, one highlight, readable at small size, Nocturne Relics palette (ink blue-black background tones, ember gold #F2B84B, echo teal #43DCC2, arcane violet #A98AF4), no text, no logo, no watermark, transparent background, 96x96
```

- Ultimátka Srdce bouře:
```text
falling meteor ultimate version, larger and brighter, pixel art spell effect sprite, palette gold and echo teal, clean pixel art, strong dark outline, flat colors, one highlight, readable at small size, Nocturne Relics palette (ink blue-black background tones, ember gold #F2B84B, echo teal #43DCC2, arcane violet #A98AF4), no text, no logo, no watermark, transparent background, 96x96
```

#### Klerik

| Schopnost | Násobič | Cooldown | Efekt | Extra |
| --- | --- | --- | --- | --- |
| Svatý úder | ×0,9 | 18 s | Léčení 6 % HP | — |
| Požehnání | ×0,6 | 30 s | Poškození +15 % · 8 s | — |
| Obnova | ×0,7 | 40 s | Léčení 18 % HP | — |
| Vzkříšení světla | ×2,4 | 85 s | Léčení 30 % HP | — |
| Ultimátka: Rozsudek světla | ×6 | 50 s (Balance) | Léčení 25 % HP | — |

- Svatý úder:
```text
holy light strike, pixel art spell effect sprite, palette class accent colors, clean pixel art, strong dark outline, flat colors, one highlight, readable at small size, Nocturne Relics palette (ink blue-black background tones, ember gold #F2B84B, echo teal #43DCC2, arcane violet #A98AF4), no text, no logo, no watermark, transparent background, 96x96
```

- Požehnání:
```text
blessing light rays, pixel art spell effect sprite, palette class accent colors, clean pixel art, strong dark outline, flat colors, one highlight, readable at small size, Nocturne Relics palette (ink blue-black background tones, ember gold #F2B84B, echo teal #43DCC2, arcane violet #A98AF4), no text, no logo, no watermark, transparent background, 96x96
```

- Obnova:
```text
renewal healing leaves, pixel art spell effect sprite, palette class accent colors, clean pixel art, strong dark outline, flat colors, one highlight, readable at small size, Nocturne Relics palette (ink blue-black background tones, ember gold #F2B84B, echo teal #43DCC2, arcane violet #A98AF4), no text, no logo, no watermark, transparent background, 96x96
```

- Vzkříšení světla:
```text
light rebirth phoenix glow, pixel art spell effect sprite, palette class accent colors, clean pixel art, strong dark outline, flat colors, one highlight, readable at small size, Nocturne Relics palette (ink blue-black background tones, ember gold #F2B84B, echo teal #43DCC2, arcane violet #A98AF4), no text, no logo, no watermark, transparent background, 96x96
```

- Ultimátka Rozsudek světla:
```text
light rebirth phoenix glow ultimate version, larger and brighter, pixel art spell effect sprite, palette gold and echo teal, clean pixel art, strong dark outline, flat colors, one highlight, readable at small size, Nocturne Relics palette (ink blue-black background tones, ember gold #F2B84B, echo teal #43DCC2, arcane violet #A98AF4), no text, no logo, no watermark, transparent background, 96x96
```

#### Zloděj

| Schopnost | Násobič | Cooldown | Efekt | Extra |
| --- | --- | --- | --- | --- |
| Zákeřný řez | ×1,2 | 15 s | Bez vedlejšího efektu | +30 p. b. kritu |
| Jed | ×0,8 | 28 s | Jed/oheň: 28 % zásahu/s · 6 s | — |
| Stínový krok | ×1,1 | 35 s | Cooldowny −30 % | — |
| Tisíc řezů | ×3,2 | 80 s | Bez vedlejšího efektu | 8 zásahů |
| Ultimátka: Stín smrti | ×7 | 50 s (Balance) | Poprava +100 % pod 30 % HP | — |

- Zákeřný řez:
```text
sneak dagger cut, pixel art spell effect sprite, palette class accent colors, clean pixel art, strong dark outline, flat colors, one highlight, readable at small size, Nocturne Relics palette (ink blue-black background tones, ember gold #F2B84B, echo teal #43DCC2, arcane violet #A98AF4), no text, no logo, no watermark, transparent background, 96x96
```

- Jed:
```text
poison vial splash, pixel art spell effect sprite, palette class accent colors, clean pixel art, strong dark outline, flat colors, one highlight, readable at small size, Nocturne Relics palette (ink blue-black background tones, ember gold #F2B84B, echo teal #43DCC2, arcane violet #A98AF4), no text, no logo, no watermark, transparent background, 96x96
```

- Stínový krok:
```text
shadow step afterimage, pixel art spell effect sprite, palette class accent colors, clean pixel art, strong dark outline, flat colors, one highlight, readable at small size, Nocturne Relics palette (ink blue-black background tones, ember gold #F2B84B, echo teal #43DCC2, arcane violet #A98AF4), no text, no logo, no watermark, transparent background, 96x96
```

- Tisíc řezů:
```text
thousand dagger cuts, pixel art spell effect sprite, palette class accent colors, clean pixel art, strong dark outline, flat colors, one highlight, readable at small size, Nocturne Relics palette (ink blue-black background tones, ember gold #F2B84B, echo teal #43DCC2, arcane violet #A98AF4), no text, no logo, no watermark, transparent background, 96x96
```

- Ultimátka Stín smrti:
```text
thousand dagger cuts ultimate version, larger and brighter, pixel art spell effect sprite, palette gold and echo teal, clean pixel art, strong dark outline, flat colors, one highlight, readable at small size, Nocturne Relics palette (ink blue-black background tones, ember gold #F2B84B, echo teal #43DCC2, arcane violet #A98AF4), no text, no logo, no watermark, transparent background, 96x96
```

#### Nekromant

| Schopnost | Násobič | Cooldown | Efekt | Extra |
| --- | --- | --- | --- | --- |
| Kletba hniloby | ×0,9 | 22 s | Zranitelnost +25 % · 8 s | — |
| Vysátí života | ×1,1 | 26 s | Vysátí 60 % poškození | — |
| Kostěný oštěp | ×1,7 | 40 s | Bez vedlejšího efektu | +20 p. b. kritu |
| Armáda mrtvých | ×2,8 | 90 s | Ozvěny +40 % · 10 s | — |
| Ultimátka: Král mrtvých | ×6,5 | 50 s (Balance) | Ozvěny +60 % · 10 s | — |

- Kletba hniloby:
```text
rot curse skull, pixel art spell effect sprite, palette class accent colors, clean pixel art, strong dark outline, flat colors, one highlight, readable at small size, Nocturne Relics palette (ink blue-black background tones, ember gold #F2B84B, echo teal #43DCC2, arcane violet #A98AF4), no text, no logo, no watermark, transparent background, 96x96
```

- Vysátí života:
```text
life drain soul stream, pixel art spell effect sprite, palette class accent colors, clean pixel art, strong dark outline, flat colors, one highlight, readable at small size, Nocturne Relics palette (ink blue-black background tones, ember gold #F2B84B, echo teal #43DCC2, arcane violet #A98AF4), no text, no logo, no watermark, transparent background, 96x96
```

- Kostěný oštěp:
```text
bone spear, pixel art spell effect sprite, palette class accent colors, clean pixel art, strong dark outline, flat colors, one highlight, readable at small size, Nocturne Relics palette (ink blue-black background tones, ember gold #F2B84B, echo teal #43DCC2, arcane violet #A98AF4), no text, no logo, no watermark, transparent background, 96x96
```

- Armáda mrtvých:
```text
army of skeleton echoes, pixel art spell effect sprite, palette class accent colors, clean pixel art, strong dark outline, flat colors, one highlight, readable at small size, Nocturne Relics palette (ink blue-black background tones, ember gold #F2B84B, echo teal #43DCC2, arcane violet #A98AF4), no text, no logo, no watermark, transparent background, 96x96
```

- Ultimátka Král mrtvých:
```text
army of skeleton echoes ultimate version, larger and brighter, pixel art spell effect sprite, palette gold and echo teal, clean pixel art, strong dark outline, flat colors, one highlight, readable at small size, Nocturne Relics palette (ink blue-black background tones, ember gold #F2B84B, echo teal #43DCC2, arcane violet #A98AF4), no text, no logo, no watermark, transparent background, 96x96
```

#### Paladin ozvěn

| Schopnost | Násobič | Cooldown | Efekt | Extra |
| --- | --- | --- | --- | --- |
| Soud | ×1,3 | 20 s | Poprava +80 % pod 30 % HP | — |
| Aura ochrany | ×0,7 | 30 s | Štít 15 % HP · 8 s | — |
| Svaté kladivo | ×1,6 | 42 s | Omráčení · 1,2 s | — |
| Úsvit | ×3 | 90 s | Léčení 20 % HP | — |
| Ultimátka: Soud úsvitu | ×7 | 50 s (Balance) | Štít 25 % HP · 8 s | — |

- Soud:
```text
judgement holy hammer, pixel art spell effect sprite, palette class accent colors, clean pixel art, strong dark outline, flat colors, one highlight, readable at small size, Nocturne Relics palette (ink blue-black background tones, ember gold #F2B84B, echo teal #43DCC2, arcane violet #A98AF4), no text, no logo, no watermark, transparent background, 96x96
```

- Aura ochrany:
```text
guard aura shield dome, pixel art spell effect sprite, palette class accent colors, clean pixel art, strong dark outline, flat colors, one highlight, readable at small size, Nocturne Relics palette (ink blue-black background tones, ember gold #F2B84B, echo teal #43DCC2, arcane violet #A98AF4), no text, no logo, no watermark, transparent background, 96x96
```

- Svaté kladivo:
```text
holy hammer impact, pixel art spell effect sprite, palette class accent colors, clean pixel art, strong dark outline, flat colors, one highlight, readable at small size, Nocturne Relics palette (ink blue-black background tones, ember gold #F2B84B, echo teal #43DCC2, arcane violet #A98AF4), no text, no logo, no watermark, transparent background, 96x96
```

- Úsvit:
```text
dawnbreak sun rays, pixel art spell effect sprite, palette class accent colors, clean pixel art, strong dark outline, flat colors, one highlight, readable at small size, Nocturne Relics palette (ink blue-black background tones, ember gold #F2B84B, echo teal #43DCC2, arcane violet #A98AF4), no text, no logo, no watermark, transparent background, 96x96
```

- Ultimátka Soud úsvitu:
```text
dawnbreak sun rays ultimate version, larger and brighter, pixel art spell effect sprite, palette gold and echo teal, clean pixel art, strong dark outline, flat colors, one highlight, readable at small size, Nocturne Relics palette (ink blue-black background tones, ember gold #F2B84B, echo teal #43DCC2, arcane violet #A98AF4), no text, no logo, no watermark, transparent background, 96x96
```

#### Černokněžník

| Schopnost | Násobič | Cooldown | Efekt | Extra |
| --- | --- | --- | --- | --- |
| Pekelný šíp | ×1,3 | 18 s | Jed/oheň: 35 % zásahu/s · 5 s | — |
| Oběť | ×0,7 | 32 s | Oběť 10 % HP · poškození +25 % | — |
| Chaos | ×1,9 | 45 s | Bez vedlejšího efektu | +20 p. b. kritu |
| Konec světa | ×4,5 | 100 s | Jed/oheň: 60 % zásahu/s · 6 s | — |
| Ultimátka: Pekelná brána | ×8,5 | 50 s (Balance) | Zranitelnost +30 % · 8 s | — |

- Pekelný šíp:
```text
hell bolt fire, pixel art spell effect sprite, palette class accent colors, clean pixel art, strong dark outline, flat colors, one highlight, readable at small size, Nocturne Relics palette (ink blue-black background tones, ember gold #F2B84B, echo teal #43DCC2, arcane violet #A98AF4), no text, no logo, no watermark, transparent background, 96x96
```

- Oběť:
```text
blood sacrifice ritual, pixel art spell effect sprite, palette class accent colors, clean pixel art, strong dark outline, flat colors, one highlight, readable at small size, Nocturne Relics palette (ink blue-black background tones, ember gold #F2B84B, echo teal #43DCC2, arcane violet #A98AF4), no text, no logo, no watermark, transparent background, 96x96
```

- Chaos:
```text
chaos arcane explosion, pixel art spell effect sprite, palette class accent colors, clean pixel art, strong dark outline, flat colors, one highlight, readable at small size, Nocturne Relics palette (ink blue-black background tones, ember gold #F2B84B, echo teal #43DCC2, arcane violet #A98AF4), no text, no logo, no watermark, transparent background, 96x96
```

- Konec světa:
```text
world end hellgate, pixel art spell effect sprite, palette class accent colors, clean pixel art, strong dark outline, flat colors, one highlight, readable at small size, Nocturne Relics palette (ink blue-black background tones, ember gold #F2B84B, echo teal #43DCC2, arcane violet #A98AF4), no text, no logo, no watermark, transparent background, 96x96
```

- Ultimátka Pekelná brána:
```text
world end hellgate ultimate version, larger and brighter, pixel art spell effect sprite, palette gold and echo teal, clean pixel art, strong dark outline, flat colors, one highlight, readable at small size, Nocturne Relics palette (ink blue-black background tones, ember gold #F2B84B, echo teal #43DCC2, arcane violet #A98AF4), no text, no logo, no watermark, transparent background, 96x96
```

#### Bard comba

| Schopnost | Násobič | Cooldown | Efekt | Extra |
| --- | --- | --- | --- | --- |
| Akord | ×0,9 | 16 s | Combo +6 | — |
| Píseň odvahy | ×0,6 | 30 s | Klepnutí +40 % · 8 s | — |
| Disonance | ×1,2 | 40 s | Oslabení −20 % · 6 s | — |
| Symfonie ozvěn | ×2,6 | 85 s | Ozvěny +50 % · 10 s | — |
| Ultimátka: Poslední refrén | ×6 | 50 s (Balance) | Combo +30 | — |

- Akord:
```text
musical chord notes, pixel art spell effect sprite, palette class accent colors, clean pixel art, strong dark outline, flat colors, one highlight, readable at small size, Nocturne Relics palette (ink blue-black background tones, ember gold #F2B84B, echo teal #43DCC2, arcane violet #A98AF4), no text, no logo, no watermark, transparent background, 96x96
```

- Píseň odvahy:
```text
song of courage notes, pixel art spell effect sprite, palette class accent colors, clean pixel art, strong dark outline, flat colors, one highlight, readable at small size, Nocturne Relics palette (ink blue-black background tones, ember gold #F2B84B, echo teal #43DCC2, arcane violet #A98AF4), no text, no logo, no watermark, transparent background, 96x96
```

- Disonance:
```text
dissonance sound wave, pixel art spell effect sprite, palette class accent colors, clean pixel art, strong dark outline, flat colors, one highlight, readable at small size, Nocturne Relics palette (ink blue-black background tones, ember gold #F2B84B, echo teal #43DCC2, arcane violet #A98AF4), no text, no logo, no watermark, transparent background, 96x96
```

- Symfonie ozvěn:
```text
echo symphony orchestra glow, pixel art spell effect sprite, palette class accent colors, clean pixel art, strong dark outline, flat colors, one highlight, readable at small size, Nocturne Relics palette (ink blue-black background tones, ember gold #F2B84B, echo teal #43DCC2, arcane violet #A98AF4), no text, no logo, no watermark, transparent background, 96x96
```

- Ultimátka Poslední refrén:
```text
echo symphony orchestra glow ultimate version, larger and brighter, pixel art spell effect sprite, palette gold and echo teal, clean pixel art, strong dark outline, flat colors, one highlight, readable at small size, Nocturne Relics palette (ink blue-black background tones, ember gold #F2B84B, echo teal #43DCC2, arcane violet #A98AF4), no text, no logo, no watermark, transparent background, 96x96
```

#### Strážce úsvitu

| Schopnost | Násobič | Cooldown | Efekt | Extra |
| --- | --- | --- | --- | --- |
| Paprsek štítu | ×1,1 | 18 s | Štít 12 % HP · 6 s | — |
| Ranní hlídka | ×0,8 | 30 s | Poškození +12 % · 8 s | — |
| Světlo naděje | ×0,8 | 38 s | Léčení 15 % HP | — |
| Rozbřesk nad bojištěm | ×2,8 | 90 s | Léčení 25 % HP | — |
| Ultimátka: První světlo | ×6,5 | 50 s (Balance) | Léčení 30 % HP | — |

- Paprsek štítu:
```text
shield ray of dawn, pixel art spell effect sprite, palette class accent colors, clean pixel art, strong dark outline, flat colors, one highlight, readable at small size, Nocturne Relics palette (ink blue-black background tones, ember gold #F2B84B, echo teal #43DCC2, arcane violet #A98AF4), no text, no logo, no watermark, transparent background, 96x96
```

- Ranní hlídka:
```text
morning watch lantern, pixel art spell effect sprite, palette class accent colors, clean pixel art, strong dark outline, flat colors, one highlight, readable at small size, Nocturne Relics palette (ink blue-black background tones, ember gold #F2B84B, echo teal #43DCC2, arcane violet #A98AF4), no text, no logo, no watermark, transparent background, 96x96
```

- Světlo naděje:
```text
hope light beacon, pixel art spell effect sprite, palette class accent colors, clean pixel art, strong dark outline, flat colors, one highlight, readable at small size, Nocturne Relics palette (ink blue-black background tones, ember gold #F2B84B, echo teal #43DCC2, arcane violet #A98AF4), no text, no logo, no watermark, transparent background, 96x96
```

- Rozbřesk nad bojištěm:
```text
daybreak over battlefield, pixel art spell effect sprite, palette class accent colors, clean pixel art, strong dark outline, flat colors, one highlight, readable at small size, Nocturne Relics palette (ink blue-black background tones, ember gold #F2B84B, echo teal #43DCC2, arcane violet #A98AF4), no text, no logo, no watermark, transparent background, 96x96
```

- Ultimátka První světlo:
```text
daybreak over battlefield ultimate version, larger and brighter, pixel art spell effect sprite, palette gold and echo teal, clean pixel art, strong dark outline, flat colors, one highlight, readable at small size, Nocturne Relics palette (ink blue-black background tones, ember gold #F2B84B, echo teal #43DCC2, arcane violet #A98AF4), no text, no logo, no watermark, transparent background, 96x96
```

#### Prorok rozbřesku

| Schopnost | Násobič | Cooldown | Efekt | Extra |
| --- | --- | --- | --- | --- |
| Předzvěst | ×1 | 16 s | Bez vedlejšího efektu | +20 p. b. kritu |
| Sluneční věštba | ×0,7 | 30 s | Klepnutí +30 % · 8 s | — |
| Zrcadlo úsvitu | ×1,4 | 42 s | Zranitelnost +20 % · 6 s | — |
| Proroctví prvního světla | ×3 | 90 s | Combo +25 | — |
| Ultimátka: Východ slunce | ×7 | 50 s (Balance) | Poškození +30 % · 10 s | — |

- Předzvěst:
```text
omen sun sign, pixel art spell effect sprite, palette class accent colors, clean pixel art, strong dark outline, flat colors, one highlight, readable at small size, Nocturne Relics palette (ink blue-black background tones, ember gold #F2B84B, echo teal #43DCC2, arcane violet #A98AF4), no text, no logo, no watermark, transparent background, 96x96
```

- Sluneční věštba:
```text
solar prophecy orb, pixel art spell effect sprite, palette class accent colors, clean pixel art, strong dark outline, flat colors, one highlight, readable at small size, Nocturne Relics palette (ink blue-black background tones, ember gold #F2B84B, echo teal #43DCC2, arcane violet #A98AF4), no text, no logo, no watermark, transparent background, 96x96
```

- Zrcadlo úsvitu:
```text
dawn mirror reflection, pixel art spell effect sprite, palette class accent colors, clean pixel art, strong dark outline, flat colors, one highlight, readable at small size, Nocturne Relics palette (ink blue-black background tones, ember gold #F2B84B, echo teal #43DCC2, arcane violet #A98AF4), no text, no logo, no watermark, transparent background, 96x96
```

- Proroctví prvního světla:
```text
first light prophecy rays, pixel art spell effect sprite, palette class accent colors, clean pixel art, strong dark outline, flat colors, one highlight, readable at small size, Nocturne Relics palette (ink blue-black background tones, ember gold #F2B84B, echo teal #43DCC2, arcane violet #A98AF4), no text, no logo, no watermark, transparent background, 96x96
```

- Ultimátka Východ slunce:
```text
first light prophecy rays ultimate version, larger and brighter, pixel art spell effect sprite, palette gold and echo teal, clean pixel art, strong dark outline, flat colors, one highlight, readable at small size, Nocturne Relics palette (ink blue-black background tones, ember gold #F2B84B, echo teal #43DCC2, arcane violet #A98AF4), no text, no logo, no watermark, transparent background, 96x96
```

### 3.5 Dílna schopností – přesný postup tvorby

1. **Jádro** (25 typů v 6 rodinách: poškození, DoT, kontrola,
   debuff, podpora, speciální) určuje základní násobič, cooldown,
   efekt, cíl, tvar FX a paletu. Jádra se odemykají nejvyšší
   zónou a prestige a platí se esencí schopností.
2. **Element** mění paletu a faktory násobiče/cooldownu/efektu.
3. **Tvar/cíl** mění počet zásahů a rozložení poškození.
4. **Spouštěč** mění podmínky seslání a faktory.
5. **Vedlejší efekt (rider)** přidá jeden z efektů 3.3.
6. **Riziko/cena** vymění nevýhodu za sílu (např. oběť životů).
7. **Posílení 0–3** stupňuje sílu za esenci.
8. Výsledek se ořízne stropy: DPS strop vlastní schopnosti
   7,5 % zásahu/s, násobič max ×3,4, cooldown 10–110 s; validátor
   v editoru (kategorie Pravidla schopností) hlídá rozpočty slotů.
9. Stejná kombinace = stejná schopnost (stabilní id z receptu),
   vlastní jméno, ikona, VFX a statistiky se generují z receptu;
   náhled v dílně ukazuje stejný formát popisu jako hra.

Rodiny jader: Poškození, Poškození v čase, Kontrola, Oslabení nepřítele, Podpora, Speciální.

| Jádro | Rodina | Násobič | Cooldown | Efekt | Odemčení | Esence | Popis |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Úder | Poškození | ×1,3 | 16 s | Bez vedlejšího efektu | zóna 1 | 4 | Jeden těžký zásah zblízka. Základ každé rotace. |
| Projektil | Poškození | ×1,25 | 15 s | Bez vedlejšího efektu | zóna 1 | 4 | Rychlý projektil na dálku s vyšším kritem. |
| AoE výbuch | Poškození | ×1,7 | 34 s | Bez vedlejšího efektu | zóna 2 | 8 | Plošný výbuch: přebytečné poškození po zabití přejde na dalšího nepřítele. |
| Paprsek | Poškození | ×1,9 | 42 s | Zranitelnost nepřítele | zóna 3 | 10 | Soustředěný paprsek, který cíl zároveň odhalí zranitelným místům. |
| Jed | Poškození v čase | ×0,8 | 26 s | Poškození v čase (DoT) | zóna 1 | 6 | Jed, který se stackuje: každé další seslání na stejný cíl jed zesílí. |
| Krvácení | Poškození v čase | ×0,85 | 30 s | Poškození v čase (DoT) | zóna 2 | 8 | Hluboká rána: krvácení škáluje i s maximálními životy nepřítele. |
| Popálení | Poškození v čase | ×1 | 28 s | Poškození v čase (DoT) | zóna 2 | 8 | Krátké, prudké hoření: většina poškození padne hned na začátku. |
| Mráz | Kontrola | ×0,9 | 26 s | Zpomalení útoku nepřítele | zóna 1 | 6 | Ledový zásah, který výrazně zpomalí útoky nepřítele. |
| Omráčení | Kontrola | ×0,9 | 30 s | Omráčení nepřítele | zóna 3 | 10 | Tupý náraz, který nepříteli zastaví útočný timer. |
| Kletba | Oslabení nepřítele | ×0,7 | 36 s | Zranitelnost nepřítele | zóna 4 | 12 | Kletba spojuje zranitelnost a oslabení v jednom seslání. |
| Oslabení | Oslabení nepřítele | ×0,75 | 30 s | Oslabení poškození nepřítele | zóna 2 | 8 | Nepřítel dává citelně menší poškození. |
| Zranitelnost | Oslabení nepřítele | ×0,7 | 32 s | Zranitelnost nepřítele | zóna 3 | 10 | Odhalí slabé místo: cíl dostává víc poškození ze všech zdrojů. |
| Poprava | Poškození | ×1,1 | 28 s | Poprava (bonus proti slabým) | zóna 4 | 12 | Doražení slabého nepřítele drtivým bonusem. |
| Vysátí života | Podpora | ×1,1 | 26 s | Vysátí života | zóna 3 | 10 | Poškození, které se z velké části vrací jako léčení. |
| Léčení | Podpora | ×0,6 | 32 s | Léčení hrdiny | zóna 1 | 6 | Přímé vyléčení hrdiny a menší zásah na nepřítele. |
| Štít | Podpora | ×0,7 | 34 s | Štít hrdiny | zóna 2 | 8 | Magický štít pohltí poškození dřív než životy. |
| Posílení útoku | Podpora | ×0,6 | 36 s | Posílení poškození hrdiny | zóna 3 | 10 | Dočasné posílení veškerého poškození hrdiny. |
| Posílení klikání | Podpora | ×0,6 | 32 s | Posílení klikání a comba | zóna 2 | 8 | Klepání a nabíjení comba dočasně zesílí. |
| Spěch | Podpora | ×0,8 | 38 s | Zkrácení cooldownů schopností | zóna 5 | 14 | Zkrátí zbývající cooldowny ostatních schopností. |
| Vyvolání ozvěny | Speciální | ×0,8 | 44 s | Posílení ozvěn | zóna 5 + 1× prestige | 16 | Ozvěna okamžitě udeří a družina dočasně zesílí. |
| Řetěz | Poškození | ×1,5 | 36 s | Bez vedlejšího efektu | zóna 5 | 14 | Blesk přeskočí: tři zásahy s klesající silou na stejný cíl. |
| Odraz | Poškození | ×1,2 | 30 s | Bez vedlejšího efektu | zóna 4 | 12 | Dva zásahy a část přebytku se odrazí na dalšího nepřítele. |
| Odhození | Kontrola | ×1 | 34 s | Zpomalení útoku nepřítele | zóna 6 | 14 | Odhodí nepřítele: jeho útočný timer se vrátí zpět. |
| Oběť | Speciální | ×1,4 | 40 s | Oběť životů za sílu | zóna 6 + 1× prestige | 16 | Zaplať životy, získej sílu. Rizikový, ale drtivý typ. |
| Nova ozvěn | Speciální | ×2,2 | 55 s | Okamžité nabití combo baru | zóna 7 + 1× prestige | 20 | Výbuch ozvěn: velký zásah, přenos přebytku a nabití comba. |

Prompt pro generátor – FX každého jádra dílny:

- Úder (tvar slash, pohyb slash):
```text
strike spell effect, slash shape, slash motion, pixel art spell effect sprite, palette #E4ECF2, #93a5c4, #F2B84B, clean pixel art, strong dark outline, flat colors, one highlight, readable at small size, Nocturne Relics palette (ink blue-black background tones, ember gold #F2B84B, echo teal #43DCC2, arcane violet #A98AF4), no text, no logo, no watermark, transparent background, 96x96
```

- Projektil (tvar arrow, pohyb projectile):
```text
projectile spell effect, arrow shape, projectile motion, pixel art spell effect sprite, palette #62D6A4, #14704e, #baffd9, clean pixel art, strong dark outline, flat colors, one highlight, readable at small size, Nocturne Relics palette (ink blue-black background tones, ember gold #F2B84B, echo teal #43DCC2, arcane violet #A98AF4), no text, no logo, no watermark, transparent background, 96x96
```

- AoE výbuch (tvar blast, pohyb smash):
```text
aoe blast spell effect, blast shape, smash motion, pixel art spell effect sprite, palette #F08A45, #c2410c, #ffe0a8, clean pixel art, strong dark outline, flat colors, one highlight, readable at small size, Nocturne Relics palette (ink blue-black background tones, ember gold #F2B84B, echo teal #43DCC2, arcane violet #A98AF4), no text, no logo, no watermark, transparent background, 96x96
```

- Paprsek (tvar judgement, pohyb beam):
```text
beam spell effect, judgement shape, beam motion, pixel art spell effect sprite, palette #F6D488, #d9a441, #ffffff, clean pixel art, strong dark outline, flat colors, one highlight, readable at small size, Nocturne Relics palette (ink blue-black background tones, ember gold #F2B84B, echo teal #43DCC2, arcane violet #A98AF4), no text, no logo, no watermark, transparent background, 96x96
```

- Jed (tvar poison, pohyb projectile):
```text
poison spell effect, poison shape, projectile motion, pixel art spell effect sprite, palette #8ACB69, #2e7a35, #d8ffb0, clean pixel art, strong dark outline, flat colors, one highlight, readable at small size, Nocturne Relics palette (ink blue-black background tones, ember gold #F2B84B, echo teal #43DCC2, arcane violet #A98AF4), no text, no logo, no watermark, transparent background, 96x96
```

- Krvácení (tvar stab, pohyb slash):
```text
bleed spell effect, stab shape, slash motion, pixel art spell effect sprite, palette #F06B78, #8f1d2c, #ffb3ba, clean pixel art, strong dark outline, flat colors, one highlight, readable at small size, Nocturne Relics palette (ink blue-black background tones, ember gold #F2B84B, echo teal #43DCC2, arcane violet #A98AF4), no text, no logo, no watermark, transparent background, 96x96
```

- Popálení (tvar fireball, pohyb projectile):
```text
burn spell effect, fireball shape, projectile motion, pixel art spell effect sprite, palette #F08A45, #c2410c, #ffe0a8, clean pixel art, strong dark outline, flat colors, one highlight, readable at small size, Nocturne Relics palette (ink blue-black background tones, ember gold #F2B84B, echo teal #43DCC2, arcane violet #A98AF4), no text, no logo, no watermark, transparent background, 96x96
```

- Mráz (tvar ice, pohyb projectile):
```text
frost spell effect, ice shape, projectile motion, pixel art spell effect sprite, palette #75B9F2, #2b7ea8, #ffffff, clean pixel art, strong dark outline, flat colors, one highlight, readable at small size, Nocturne Relics palette (ink blue-black background tones, ember gold #F2B84B, echo teal #43DCC2, arcane violet #A98AF4), no text, no logo, no watermark, transparent background, 96x96
```

- Omráčení (tvar hammer, pohyb smash):
```text
stun spell effect, hammer shape, smash motion, pixel art spell effect sprite, palette #F2B84B, #B07F24, #F6D488, clean pixel art, strong dark outline, flat colors, one highlight, readable at small size, Nocturne Relics palette (ink blue-black background tones, ember gold #F2B84B, echo teal #43DCC2, arcane violet #A98AF4), no text, no logo, no watermark, transparent background, 96x96
```

- Kletba (tvar rot, pohyb wave):
```text
curse spell effect, rot shape, wave motion, pixel art spell effect sprite, palette #9B79D8, #4c1d95, #CDBBF0, clean pixel art, strong dark outline, flat colors, one highlight, readable at small size, Nocturne Relics palette (ink blue-black background tones, ember gold #F2B84B, echo teal #43DCC2, arcane violet #A98AF4), no text, no logo, no watermark, transparent background, 96x96
```

- Oslabení (tvar shadow, pohyb wave):
```text
weaken spell effect, shadow shape, wave motion, pixel art spell effect sprite, palette #9B79D8, #4c1d95, #CDBBF0, clean pixel art, strong dark outline, flat colors, one highlight, readable at small size, Nocturne Relics palette (ink blue-black background tones, ember gold #F2B84B, echo teal #43DCC2, arcane violet #A98AF4), no text, no logo, no watermark, transparent background, 96x96
```

- Zranitelnost (tvar star, pohyb burst):
```text
vulnerability spell effect, star shape, burst motion, pixel art spell effect sprite, palette #EF7B91, #9e2f68, #ffd0e6, clean pixel art, strong dark outline, flat colors, one highlight, readable at small size, Nocturne Relics palette (ink blue-black background tones, ember gold #F2B84B, echo teal #43DCC2, arcane violet #A98AF4), no text, no logo, no watermark, transparent background, 96x96
```

- Poprava (tvar cuts, pohyb slash):
```text
execute spell effect, cuts shape, slash motion, pixel art spell effect sprite, palette #F06B78, #8f1d2c, #ffb3ba, clean pixel art, strong dark outline, flat colors, one highlight, readable at small size, Nocturne Relics palette (ink blue-black background tones, ember gold #F2B84B, echo teal #43DCC2, arcane violet #A98AF4), no text, no logo, no watermark, transparent background, 96x96
```

- Vysátí života (tvar drain, pohyb wave):
```text
life drain spell effect, drain shape, wave motion, pixel art spell effect sprite, palette #F06B78, #8f1d2c, #ffb3ba, clean pixel art, strong dark outline, flat colors, one highlight, readable at small size, Nocturne Relics palette (ink blue-black background tones, ember gold #F2B84B, echo teal #43DCC2, arcane violet #A98AF4), no text, no logo, no watermark, transparent background, 96x96
```

- Léčení (tvar heal, pohyb rise):
```text
heal spell effect, heal shape, rise motion, pixel art spell effect sprite, palette #62D6A4, #14704e, #baffd9, clean pixel art, strong dark outline, flat colors, one highlight, readable at small size, Nocturne Relics palette (ink blue-black background tones, ember gold #F2B84B, echo teal #43DCC2, arcane violet #A98AF4), no text, no logo, no watermark, transparent background, 96x96
```

- Štít (tvar shield, pohyb ring):
```text
shield spell effect, shield shape, ring motion, pixel art spell effect sprite, palette #75B9F2, #2b7ea8, #ffffff, clean pixel art, strong dark outline, flat colors, one highlight, readable at small size, Nocturne Relics palette (ink blue-black background tones, ember gold #F2B84B, echo teal #43DCC2, arcane violet #A98AF4), no text, no logo, no watermark, transparent background, 96x96
```

- Posílení útoku (tvar bless, pohyb rise):
```text
attack buff spell effect, bless shape, rise motion, pixel art spell effect sprite, palette #F2B84B, #B07F24, #F6D488, clean pixel art, strong dark outline, flat colors, one highlight, readable at small size, Nocturne Relics palette (ink blue-black background tones, ember gold #F2B84B, echo teal #43DCC2, arcane violet #A98AF4), no text, no logo, no watermark, transparent background, 96x96
```

- Posílení klikání (tvar combo, pohyb ring):
```text
click buff spell effect, combo shape, ring motion, pixel art spell effect sprite, palette #43DCC2, #14705e, #8FF0DC, clean pixel art, strong dark outline, flat colors, one highlight, readable at small size, Nocturne Relics palette (ink blue-black background tones, ember gold #F2B84B, echo teal #43DCC2, arcane violet #A98AF4), no text, no logo, no watermark, transparent background, 96x96
```

- Spěch (tvar feather, pohyb wave):
```text
haste spell effect, feather shape, wave motion, pixel art spell effect sprite, palette #43DCC2, #14705e, #8FF0DC, clean pixel art, strong dark outline, flat colors, one highlight, readable at small size, Nocturne Relics palette (ink blue-black background tones, ember gold #F2B84B, echo teal #43DCC2, arcane violet #A98AF4), no text, no logo, no watermark, transparent background, 96x96
```

- Vyvolání ozvěny (tvar ghost, pohyb burst):
```text
summon echo spell effect, ghost shape, burst motion, pixel art spell effect sprite, palette #9B79D8, #4c1d95, #CDBBF0, clean pixel art, strong dark outline, flat colors, one highlight, readable at small size, Nocturne Relics palette (ink blue-black background tones, ember gold #F2B84B, echo teal #43DCC2, arcane violet #A98AF4), no text, no logo, no watermark, transparent background, 96x96
```

- Řetěz (tvar bolt, pohyb projectile):
```text
chain spell effect, bolt shape, projectile motion, pixel art spell effect sprite, palette #75B9F2, #2b7ea8, #ffffff, clean pixel art, strong dark outline, flat colors, one highlight, readable at small size, Nocturne Relics palette (ink blue-black background tones, ember gold #F2B84B, echo teal #43DCC2, arcane violet #A98AF4), no text, no logo, no watermark, transparent background, 96x96
```

- Odraz (tvar wave, pohyb wave):
```text
splash spell effect, wave shape, wave motion, pixel art spell effect sprite, palette #43DCC2, #14705e, #8FF0DC, clean pixel art, strong dark outline, flat colors, one highlight, readable at small size, Nocturne Relics palette (ink blue-black background tones, ember gold #F2B84B, echo teal #43DCC2, arcane violet #A98AF4), no text, no logo, no watermark, transparent background, 96x96
```

- Odhození (tvar wall, pohyb smash):
```text
knockback spell effect, wall shape, smash motion, pixel art spell effect sprite, palette #E4ECF2, #93a5c4, #F2B84B, clean pixel art, strong dark outline, flat colors, one highlight, readable at small size, Nocturne Relics palette (ink blue-black background tones, ember gold #F2B84B, echo teal #43DCC2, arcane violet #A98AF4), no text, no logo, no watermark, transparent background, 96x96
```

- Oběť (tvar sacrifice, pohyb burst):
```text
sacrifice spell effect, sacrifice shape, burst motion, pixel art spell effect sprite, palette #F06B78, #8f1d2c, #ffb3ba, clean pixel art, strong dark outline, flat colors, one highlight, readable at small size, Nocturne Relics palette (ink blue-black background tones, ember gold #F2B84B, echo teal #43DCC2, arcane violet #A98AF4), no text, no logo, no watermark, transparent background, 96x96
```

- Nova ozvěn (tvar symphony, pohyb ring):
```text
echo nova spell effect, symphony shape, ring motion, pixel art spell effect sprite, palette #43DCC2, #14705e, #8FF0DC, clean pixel art, strong dark outline, flat colors, one highlight, readable at small size, Nocturne Relics palette (ink blue-black background tones, ember gold #F2B84B, echo teal #43DCC2, arcane violet #A98AF4), no text, no logo, no watermark, transparent background, 96x96
```

#### Komponenta: Element

| Komponenta | Popis | ×násobič | ×cooldown | ×efekt | Odemčení | Esence |
| --- | --- | --- | --- | --- | --- | --- |
| Fyzický | Bez elementu: +5 % násobiče, paleta jádra. | 1,05 | 1 | 1 | zóna 1 | 0 |
| Ohnivý | +10 % násobiče, +6 % cooldownu. Oranžový efekt. | 1,1 | 1,06 | 1 | zóna 1 | 2 |
| Ledový | Efekt o 15 % silnější, −5 % násobiče. Ledový efekt. | 0,95 | 1 | 1,15 | zóna 2 | 2 |
| Jedovatý | Efekt o 20 % silnější, +8 % cooldownu. Zelený efekt. | 1 | 1,08 | 1,2 | zóna 3 | 3 |
| Stínový | +8 p. b. kritu, −4 % násobiče. Fialový efekt. | 0,96 | 1 | 1 | zóna 4 | 3 |
| Světelný | Efekt o 12 % silnější a −6 % cooldownu, −6 % násobiče. Zlatý efekt. | 0,94 | 0,94 | 1,12 | zóna 4 | 3 |
| Arkánní | +14 % násobiče, +12 % cooldownu. Růžový efekt. | 1,14 | 1,12 | 1 | zóna 6 | 5 |
| Ozvěnový | +8 % násobiče i efektu, +10 % cooldownu. Tyrkysový efekt. | 1,08 | 1,1 | 1,08 | zóna 7 + 1× prestige | 6 |

#### Komponenta: Tvar / cíl

| Komponenta | Popis | ×násobič | ×cooldown | ×efekt | Odemčení | Esence |
| --- | --- | --- | --- | --- | --- | --- |
| Jeden zásah | Celý násobič v jednom zásahu. | 1 | 1 | 1 | zóna 1 | 0 |
| Soustředěný | +12 p. b. kritu, +8 % cooldownu. | 1 | 1,08 | 1 | zóna 2 | 3 |
| Dvojitý | 2 zásahy (násobič se dělí), každý hází krit. +6 % násobiče. | 1,06 | 1 | 1 | zóna 3 | 4 |
| Salva | 4 zásahy (násobič se dělí), +14 % násobiče, +15 % cooldownu. | 1,14 | 1,15 | 1 | zóna 5 | 7 |
| Plošný | Přenese 45 % přebytku po zabití na dalšího nepřítele. −5 % násobiče. | 0,95 | 1 | 1 | zóna 4 | 5 |
| Rychlý | −22 % cooldownu, −16 % násobiče a efektu. | 0,84 | 0,78 | 0,84 | zóna 3 | 4 |

#### Komponenta: Spouštěč

| Komponenta | Popis | ×násobič | ×cooldown | ×efekt | Odemčení | Esence |
| --- | --- | --- | --- | --- | --- | --- |
| Okamžitý | Efekt platí hned při dopadu, bez podmínky. | 1 | 1 | 1 | zóna 1 | 0 |
| Ozvěnové opakování | Po 1 s se schopnost zopakuje na 40 % síly. +18 % cooldownu. | 1 | 1,18 | 1 | zóna 6 + 1× prestige | 8 |
| Combo škálování | +4 % násobiče za každý combo level nad 1 (max +36 %). −8 % základu. | 0,92 | 1 | 1 | zóna 4 | 6 |
| Lovec bossů | +45 % proti elitám a bossům, −15 % proti běžným nepřátelům. | 1 | 1 | 1 | zóna 5 | 6 |
| Strážce | Pod 40 % životů hrdiny +50 % násobiče i efektu; jinak −10 %. | 0,9 | 1 | 0,9 | zóna 3 | 5 |
| Zahajovač | +40 % proti nepříteli nad 70 % životů, −12 % pod nimi. | 1 | 1 | 1 | zóna 4 | 5 |

#### Komponenta: Vedlejší efekt

| Komponenta | Popis | ×násobič | ×cooldown | ×efekt | Odemčení | Esence |
| --- | --- | --- | --- | --- | --- | --- |
| Bez vedlejšího efektu | Jen efekt jádra, žádný přídavek ani cena navíc. | 1 | 1 | 1 | zóna 1 | 0 |
| Hořící stopa (DoT) | Navíc DoT 18 % zásahu/s na 4 s. | 1 | 1 | 1 | zóna 2 | 5 |
| Mrazivá stopa | Navíc zpomalení útoku o 20 % na 4 s. | 1 | 1 | 1 | zóna 2 | 4 |
| Odhalení | Navíc +12 % přijatého poškození na 5 s. | 1 | 1 | 1 | zóna 3 | 5 |
| Útlum | Navíc −12 % poškození nepřítele na 5 s. | 1 | 1 | 1 | zóna 3 | 4 |
| Ochranná stopa | Navíc štít 10 % max. životů na 6 s. | 1 | 1 | 1 | zóna 3 | 5 |
| Obnovující stopa | Navíc vyléčí 8 % max. životů. | 1 | 1 | 1 | zóna 3 | 5 |
| Zuřivá stopa | Navíc +10 % poškození hrdiny na 6 s. | 1 | 1 | 1 | zóna 4 | 6 |
| Hladová stopa | Navíc vysaje 30 % způsobeného poškození. | 1 | 1 | 1 | zóna 4 | 6 |
| Jiskřivá stopa | Navíc +8 bodů combo baru. | 1 | 1 | 1 | zóna 2 | 4 |
| Časová stopa | Navíc zkrátí ostatní cooldowny o 15 %. | 1 | 1 | 1 | zóna 6 | 7 |

#### Komponenta: Riziko / cena

| Komponenta | Popis | ×násobič | ×cooldown | ×efekt | Odemčení | Esence |
| --- | --- | --- | --- | --- | --- | --- |
| Bez rizika | Žádná cena navíc, čistý efekt jádra. | 1 | 1 | 1 | zóna 1 | 0 |
| Krvavá cena | Seslání stojí 6 % aktuálních životů, +22 % násobiče i efektu. Nikdy nezabije. | 1,22 | 1 | 1,22 | zóna 4 | 4 |
| Dlouhý cooldown | +45 % cooldownu, +30 % násobiče a +20 % efektu. | 1,3 | 1,45 | 1,2 | zóna 2 | 3 |
| Skleněné dělo | +35 % násobiče, ale hrdina při seslání utrží poškození 4 % max. životů (štít ho pohltí). | 1,35 | 1 | 1 | zóna 6 + 1× prestige | 6 |

Nová komponenta dílny musí mít faktory v pásmu 0,7–1,4, cenu
v esenci podle síly, odemčení zónou/prestige a popis jednou
větou; nesmí obejít stropy DPS/násobiče/cooldownu.

## 4. Nepřátelé

### 4.1 Archetypy, rasy a role (stav ve hře)

Bojuje se vždy proti **jednomu nepříteli**; družina hrdiny a ozvěn
útočí na něj, on útočí na hrdinu. **8 archetypů** (ras/druhů) má
vlastní interval útoku, profil životů/poškození a roli; jméno
v zóně vzniká z přídavného jména zóny + archetypu. Životy a
poškození škálují zónou (kapitola 5) a jdou přepsat v editoru
(kategorie Nepřátelé, Bossové).

| Archetyp | Role | Interval (s) | Profil / chování |
| --- | --- | --- | --- |
| Slizoun | odolný | 3,8 | nízké poškození, pomalý útok (3,8 s), drží tempo zóny |
| Šelma | rychlý | 3,1 | rychlejší útok (3,1 s), tlak na životy hrdiny |
| Kostlivec | vyvážený | 3,5 | střední životy i poškození (3,5 s), páteř pozdních zón |
| Skřet | útočník | 2,8 | nejrychlejší útok (2,8 s), málo životů, vysoké poškození |
| Golem | tank | 4 | nejvíc životů, nejpomalejší útok (4,0 s), zkouška DPS |
| Pavouk | rychlý / jed | 3 | rychlý útok (3,0 s), častý v lesních a bažinných zónách |
| Duch | nepolapitelný | 3,6 | pomalý útok (3,6 s), vysoké životy, téma nemrtvých a prázdnoty |
| Houbák | podpora | 3,9 | nejpomalejší běžný útok (3,9 s), hodně životů, lesní téma |

Prompt pro generátor – nepřítel každého archetypu:

- Slizoun:
```text
round slime monster with crown-like droplet, full body side view facing left, heroic idle pose, clean pixel art, strong dark outline, flat colors, one highlight, readable at small size, Nocturne Relics palette (ink blue-black background tones, ember gold #F2B84B, echo teal #43DCC2, arcane violet #A98AF4), no text, no logo, no watermark, transparent background, 128x128
```

- Šelma:
```text
wild wolf-like beast monster, full body side view facing left, heroic idle pose, clean pixel art, strong dark outline, flat colors, one highlight, readable at small size, Nocturne Relics palette (ink blue-black background tones, ember gold #F2B84B, echo teal #43DCC2, arcane violet #A98AF4), no text, no logo, no watermark, transparent background, 128x128
```

- Kostlivec:
```text
skeleton warrior with rusty sword, full body side view facing left, heroic idle pose, clean pixel art, strong dark outline, flat colors, one highlight, readable at small size, Nocturne Relics palette (ink blue-black background tones, ember gold #F2B84B, echo teal #43DCC2, arcane violet #A98AF4), no text, no logo, no watermark, transparent background, 128x128
```

- Skřet:
```text
small horned imp with fire claws, full body side view facing left, heroic idle pose, clean pixel art, strong dark outline, flat colors, one highlight, readable at small size, Nocturne Relics palette (ink blue-black background tones, ember gold #F2B84B, echo teal #43DCC2, arcane violet #A98AF4), no text, no logo, no watermark, transparent background, 128x128
```

- Golem:
```text
stone golem with glowing crystal core, full body side view facing left, heroic idle pose, clean pixel art, strong dark outline, flat colors, one highlight, readable at small size, Nocturne Relics palette (ink blue-black background tones, ember gold #F2B84B, echo teal #43DCC2, arcane violet #A98AF4), no text, no logo, no watermark, transparent background, 128x128
```

- Pavouk:
```text
giant spider with venom fangs, full body side view facing left, heroic idle pose, clean pixel art, strong dark outline, flat colors, one highlight, readable at small size, Nocturne Relics palette (ink blue-black background tones, ember gold #F2B84B, echo teal #43DCC2, arcane violet #A98AF4), no text, no logo, no watermark, transparent background, 128x128
```

- Duch:
```text
floating ghost with torn cloak, full body side view facing left, heroic idle pose, clean pixel art, strong dark outline, flat colors, one highlight, readable at small size, Nocturne Relics palette (ink blue-black background tones, ember gold #F2B84B, echo teal #43DCC2, arcane violet #A98AF4), no text, no logo, no watermark, transparent background, 128x128
```

- Houbák:
```text
mushroom monster with spore cap, full body side view facing left, heroic idle pose, clean pixel art, strong dark outline, flat colors, one highlight, readable at small size, Nocturne Relics palette (ink blue-black background tones, ember gold #F2B84B, echo teal #43DCC2, arcane violet #A98AF4), no text, no logo, no watermark, transparent background, 128x128
```

### 4.2 Role tank / healer / damage dealer / support / buffer

**Stav ve hře:** role nepřátel jsou profily archetypů výše
(golem = tank, skřet = damage dealer/striker, houbák = podpora
profilem). Nepřítel nebojuje jako družina, neléčí spojence a
nebuffuje je – v aréně je vždy jeden cíl.

**Návrh rolí pro budoucí skupinové souboje** (každá s vlastní
inteligencí a chováním; implementace až se skupinovým bojem):

| Role | Inteligence a chování (návrh) | Číselné pásmo (návrh) |
| --- | --- | --- |
| Tank | Drží hrozbu: přesměruje útoky družiny na sebe, taunt při poklesu HP spojence, štít při 50 % HP | Životy ×2,2 archetypu, poškození ×0,7, interval +10 % |
| Healer | Léčí nejzraněnějšího spojence, kouzlí jen když má koho léčit, přerušitelný stunem | Životy ×0,8, léčení 4 % max HP spojence / 6 s, poškození ×0,5 |
| Damage dealer | Cílí na hrdinu, po 30 s enrage +20 % poškození, slabý proti execute | Poškození ×1,3, životy ×0,85, interval −10 % |
| Support | Střídá debuff na hrdinu (slow/weaken) a štít na spojence podle cooldownů | Životy ×1,0, poškození ×0,8, efekt 15–25 % / 5–8 s |
| Buffer | Na začátku a každých 20 s buffuje spojence (+poškození/rychlost), sám slabý | Životy ×0,9, buff +15 % / 10 s, poškození ×0,6 |
| Summoner | Vyvolává slabé posily do stropu 3, po smrti posily zmizí | Životy ×0,9, posila 25 % životů archetypu / 12 s |

Pravidla návrhu: role se pozná podle siluety a ikony nad
nameplate, nikdy jen barvou; healer/buffer se nesmí objevit
sám bez spojenců; odměna roste s počtem rolí ve skupině.

### 4.3 Prefixy – speciální nepřátelé (stav ve hře)

Prefix nahrazuje běžný spawn s šancí podle zóny (0 % v zóně 1 až
8 % v zóně 12), nikdy na místě elity/bosse a nikdy jako první
nepřítel zóny. Typ se losuje z povolených typů zóny (kapitola 5);
výsledek je deterministický pro slot cyklu a prestige vrstvu.

| Prefix | Životy | Poškození | Interval | Zlato | XP | Loot bonus | Popis |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Zlatý | ×0,8 | ×0,8 | ×0,85 | ×6 | ×1,5 | +35 p. b. | Méně životů a rychlejší útok, ale ×6 zlato a +35 p. b. šance na loot. Lov ho dřív, než tě ukouše. |
| Pancéřovaný | ×2,2 | ×1,1 | ×1,1 | ×2 | ×2,5 | +50 p. b. | ×2,2 životů a pomalejší útok; odměna ×2 zlato, ×2,5 XP a +50 p. b. loot. Zkouška DPS jako mini-elita. |
| Rychlý | ×0,7 | ×1,3 | ×0,65 | ×2,5 | ×2 | +25 p. b. | Útočí o 35 % rychleji a tvrději, ale má málo životů; odměna ×2,5 zlato a ×2 XP. |
| Ozvěnový | ×1,4 | ×1,2 | ×0,95 | ×1,5 | ×1,5 | +25 p. b. | Dotčený ozvěnou: silnější ve všem a po smrti dá +2 střepy ozvěn navíc. Objevuje se až od zóny 4. |

Elita: ×3 životů a ×1,6 poškození *(editor: Balance)*, 6. spawn
cyklu zóny. Boss: ×6,2 životů a ×1,9 poškození, po 10 zabitích.

### 4.4 Affixy nepřátel

**Stav ve hře:** affixy mají Věž ozvěn (týdenní dvojice, kapitola
5), mutace zón a prefixy výše. Obecný affix na běžném nepříteli
zatím není.

**Návrh affixů** (mohou se objevit náhodně, jen v určitém čase,
eventu nebo zóně; vždy max 1 affix na běžném nepříteli, 2 na
elitě, boss jen z affixů věže/mutací):

| Affix (návrh) | Podmínka výskytu | Efekt | Odměna navíc |
| --- | --- | --- | --- |
| Ohnivý | zóny 5, 10; event Trh ohně | DoT na hrdinu 2 % max HP / s po zásahu | +25 % zlata |
| Ledový | zóna 4; zimní sezóna | Zpomalí interval hrdiny o 15 % | +25 % XP |
| Jedovatý | zóny 2, 6 | Jed stackuje −1 % poškození hrdiny (max 5) | +20 p. b. loot |
| Štítovaný | mutace Štít / věž | +40 % životů (jako mutace) | +30 % zlata |
| Zuřivý | hardcore; event Lov elit | Pod 30 % HP +40 % poškození | +1 střep ozvěn |
| Ozvěnový II | zóny 9–12 po 1. prestige | Po smrti vyvolá slabou kopii (30 % HP) | +2 střepy ozvěn |
| Zlatonosný | event Zlatá horečka | Utíká: po 20 s zmizí bez odměny | ×8 zlata |
| Noční | jen 22:00–06:00 místního času | +20 % životů i poškození | +50 % XP a loot |

Pravidla návrhu: affix je vidět v názvu i ikonou, podmínka
výskytu je napsaná v detailu zóny a wiki, časové affixy nikdy
neblokují postup (jen bonus) a odměna odpovídá riziku.

### 4.5 Bossové

12 bossů zón (jeden na zónu, unikátní silueta a jméno), 8 bossů
Věže ozvěn rotujících po patrech, strážce denní výzvy a bossové
výzev ozvěn. Boss nemá enrage ani časový limit – bránou je DPS
a životy družiny. Prompt pro generátor:

```text
zone boss monster, larger and more detailed than normal enemies, unique silhouette, full body side view facing left, heroic idle pose, clean pixel art, strong dark outline, flat colors, one highlight, readable at small size, Nocturne Relics palette (ink blue-black background tones, ember gold #F2B84B, echo teal #43DCC2, arcane violet #A98AF4), no text, no logo, no watermark, transparent background, 128x128
```

## 5. Zóny a lokace

### 5.1 Počet zón a přehled

**12 zón** v lineární cestě na mapě světa. Cyklus zóny: 10 běžných
nepřátel (elita 6. spawn) a boss po 10 zabitích; poražením bosse
se odemkne další zóna a cyklus běží znovu (farmení). Škálování:
životy ×3,85 za zónu a ×1,12 za zabití uvnitř zóny, poškození
×3,0 za zónu a ×1,10 uvnitř *(editor: Balance)*; zlato ×2,95,
XP ×2,9, síla lootu ×2,42 za zónu. Každá zóna má frakci,
materiál pásma (4 pásma po 3 zónách), unikátní loot a mazlíčka
z vejce.

| Zóna | Název | Téma a složení | Speciální prefixy | Šance speciálního | Materiál |
| --- | --- | --- | --- | --- | --- |
| 1 | Louky úsvitu | Louky úsvitu: klidný úvod, hlavně slizouni a šelmy, žádní speciální nepřátelé. | žádné | 0 % | Měděné úlomky |
| 2 | Houbový les | Houbový les: houbáci a pavouci ovládají les, první zlatí nepřátelé. | Zlatý | 4 % | Měděné úlomky |
| 3 | Písečné ruiny | Písečné ruiny: kostlivci a golemové stráží ruiny, pomalejší a tvrdší boje. | Zlatý, Pancéřovaný | 4,5 % | Měděné úlomky |
| 4 | Ledové jeskyně | Ledové jeskyně: duchové a golemové, boje delší, první ozvěnoví nepřátelé. | Zlatý, Pancéřovaný, Ozvěnový | 5 % | Stříbrné úlomky |
| 5 | Lávové doly | Lávové doly (mutace Štít): skřeti a golemové, štítovaní nepřátelé +40 % životů. | Zlatý, Pancéřovaný, Rychlý, Ozvěnový | 5 % | Stříbrné úlomky |
| 6 | Bažiny stínů | Bažiny stínů: pavouci, duchové a houbáci, rychlé útoky z mlhy. | Zlatý, Rychlý, Ozvěnový | 5,5 % | Stříbrné úlomky |
| 7 | Nebeské ostrovy | Nebeské ostrovy: šelmy a skřeti, nejrychlejší zóna, tlak na životy. | Zlatý, Rychlý, Ozvěnový | 5,5 % | Zlaté úlomky |
| 8 | Krystalové hlubiny | Krystalové hlubiny: golemové a kostlivci, pancéřovaní speciálové častější. | Zlatý, Pancéřovaný, Ozvěnový | 6 % | Zlaté úlomky |
| 9 | Nemrtvé pole | Nemrtvé pole: kostlivci a duchové, dlouhé boje, ozvěnoví nepřátelé. | Zlatý, Pancéřovaný, Ozvěnový | 6 % | Zlaté úlomky |
| 10 | Dračí hřbet | Dračí hřbet (mutace Rychlost): šelmy a skřeti útočí o 30 % rychleji. | Zlatý, Pancéřovaný, Rychlý, Ozvěnový | 6,5 % | Ozvěnové úlomky |
| 11 | Hvězdná prázdnota | Hvězdná prázdnota: duchové a skřeti, nepředvídatelné složení. | Zlatý, Rychlý, Ozvěnový | 7 % | Ozvěnové úlomky |
| 12 | Srdce ozvěn | Srdce ozvěn: vyvážený mix všeho, nejvyšší šance speciálních nepřátel. | Zlatý, Pancéřovaný, Rychlý, Ozvěnový | 8 % | Ozvěnové úlomky |

Váhy archetypů (pořadí: Slizoun, Šelma, Kostlivec, Skřet, Golem, Pavouk, Duch, Houbák) a škálování
zóny jdou přepsat v editoru (kategorie Pravidla spawnování):

| Zóna | Váhy archetypů | HP škálování | DMG škálování | Interval škálování |
| --- | --- | --- | --- | --- |
| 1 | 34 / 24 / 8 / 6 / 4 / 8 / 2 / 14 | ×0,95 | ×0,95 | ×1 |
| 2 | 14 / 14 / 8 / 8 / 6 / 20 / 4 / 26 | ×1 | ×1 | ×1 |
| 3 | 10 / 10 / 26 / 10 / 20 / 8 / 6 / 10 | ×1,08 | ×1 | ×1,03 |
| 4 | 12 / 8 / 16 / 8 / 22 / 6 / 20 / 8 | ×1,1 | ×0,98 | ×1,05 |
| 5 | 8 / 12 / 14 / 24 / 22 / 6 / 6 / 8 | ×1 | ×1,05 | ×1 |
| 6 | 12 / 10 / 10 / 10 / 8 / 24 / 16 / 10 | ×0,98 | ×1,03 | ×0,97 |
| 7 | 6 / 26 / 10 / 24 / 8 / 10 / 10 / 6 | ×0,95 | ×1,06 | ×0,94 |
| 8 | 8 / 8 / 22 / 10 / 26 / 6 / 12 / 8 | ×1,1 | ×1 | ×1,02 |
| 9 | 6 / 8 / 30 / 8 / 12 / 6 / 24 / 6 | ×1,05 | ×1,02 | ×1,03 |
| 10 | 6 / 24 / 14 / 24 / 14 / 8 / 6 / 4 | ×1 | ×1,05 | ×0,96 |
| 11 | 8 / 10 / 14 / 20 / 12 / 8 / 22 / 6 | ×1,02 | ×1,05 | ×0,98 |
| 12 | 12 / 14 / 16 / 14 / 14 / 10 / 12 / 8 | ×1,05 | ×1,05 | ×1 |

Cyklus zóny má 11 spawnů: 10 běžných nepřátel (elita je 6. spawn, po 5 zabitích; týdenní lov elit přidá elity po 3 a 8 zabitích) a boss po 10 zabitích. Po porážce bosse se zóna odemkne dál a cyklus běží znovu; farmení stejné zóny opakuje stejná pravidla. Boss zóny nemá enrage ani časový limit – bránou je DPS a životy družiny, na hardcore navíc násobky životů a poškození z Balance. Mutace platí každou 5. zónu (5 Štít, 10 Rychlost) a ve Věži ozvěn rotují všechny čtyři po patrech.

Speciální nepřítel nahrazuje běžný spawn s šancí podle zóny (0 % v zóně 1 až 8 % v zóně 12), nikdy na místě elity ani bosse a nikdy jako první nepřítel zóny. Typ se losuje z povolených typů zóny; výsledek je deterministický pro daný slot cyklu a prestige vrstvu, takže přepínáním zón nejde přelosovat. Odměny: zlatý ×6 zlato, pancéřovaný ×2,5 XP, rychlý ×2,5 zlato, ozvěnový +2 střepy ozvěn.

Škálování: životy rostou ×3,85 za zónu a ×1,12 za každé zabití uvnitř zóny, poškození ×3,0 za zónu a ×1,10 uvnitř zóny (editor Balance), interval útoku podle archetypu 2,8–4,0 s. Elita má ×3 životů a ×1,6 poškození, boss ×6,2 životů a ×1,9 poškození. Škálování zóny v pravidlech spawnování (hp/dmg/interval) ladí charakter zóny v rozmezí ±10 %, nikdy nenahrazuje základní křivku. Prestige vrstvy (prestige, Zatmění, Rozbřesk) spawn pravidla nemění – mění sílu hráče a odměny; hluboké opakování zóny 12 drží stejné složení a roste jen přes hardcore a mutace věže.

### 5.2 Mutace a affixy zón

| Mutace | Efekt | Kde platí |
| --- | --- | --- |
| Štítovaní nepřátelé | Nepřátelé mají +40 % životů. | zóna 5 + věž |
| Rychlé útoky | Nepřátelé útočí o 30 % rychleji. | zóna 10 + věž |
| Zlatá horečka | Dvojnásobné zlato, silnější nepřátelé. | věž (rotace po patrech) |
| Combo pole | Aktivní klepání nabíjí combo bar dvakrát rychleji. | věž (rotace po patrech) |

Affixy Věže ozvěn (týdenní dvojice podle kalendáře):

| Affix věže | Efekt |
| --- | --- |
| Bouře ozvěn | Ozvěny +30 % poškození, boss +15 % životů. |
| Křehké zdi | Boss −20 % životů, +25 % poškození. |
| Combo pole | Aktivní klepání nabíjí combo bar dvakrát rychleji, boss +10 % životů. |
| Chamtivá klenba | +50 % odměn, boss +20 % životů i poškození. |
| Hbitý strážce | Boss útočí o 35 % rychleji. |
| Zkouška hrdiny | Hrdina +25 % poškození, ozvěny −15 %. |
| Zkouška ozvěn | Ozvěny +25 % poškození, hrdina −15 %. |
| Železná ozvěna | Boss +35 % životů, odměny +30 %. |

Prefixy/affixy podle zóny jsou v tabulce 5.1 (povolené speciální
typy) a návrh affixů v 4.4; nová zóna definuje povolené prefixy,
mutaci (každá 5. zóna) a škálování v ±10 % základní křivky.

### 5.3 Lokace na mapě světa a bonusové části

Mapa světa ukazuje cestu 12 zón (odemčená část tyrkysově, zámky
s podmínkou, „JSI TADY“), tlačítko pokračování do další zóny a
lokace; pod mapou je detail vybrané zóny. Pravidla vstupu:

| Lokace / bonusová část | Pravidlo vstupu | Co tam hráč získá |
| --- | --- | --- |
| Další zóna | Porazit bosse aktuální zóny (10 zabití + boss) | Vyšší odměny, loot, materiál, frakce |
| Tržiště (obchod) | Odemyká se postupem (kapitola 2.9) | Truhla lootu, prach, krystaly za zlato |
| Věž ozvěn (aréna) | Odemyká se postupem; patra bez stropu, týdenní affixy | Střepy ozvěn, prach, krystaly, ozvěnové předměty |
| Výzvy ozvěn | Ozvěny v družině; časový limit výzvy *(editor)* | Střepy ozvěn, tituly |
| Denní výzva | Jeden bodovaný pokus denně, další pokusy tréninkové | Zlato, prach, krystaly, střepy ozvěn |
| Expedice ozvěn | Volné ozvěny; čas běží jen aktivním hraním (5 min–12 h) | Odměny podle síly a složení rolí družiny |
| Události | Týdenní rotace + sezónní událost, týdenní cíl | Bonusy měn, odměna za cíl |
| Síně frakcí | Reputace zabitími v zóně frakce | Bonus v zóně, frakční obchod, speciální loot |
| Kovárna / Dílna / Crafting | Odemyká se postupem; suroviny podle pásma zóny | Vylepšení +1 až +10, vlastní schopnosti, recepty |
| Souhvězdí | Střepy času z prestige | Trvalé bonusy 60 uzlů |
| Cennosti | Vždy (klik na měnu v HUD) | Přehled kde získat / kde utratit |

Bonusová část nikdy nesmí být povinná pro hlavní postup a její
čas běží jen při aktivní hře (žádný offline progres).

### 5.4 Prompt pro generátor – pozadí každé zóny

- Zóna 1 Louky úsvitu (barvy obloha #2b3a67, střed #3f6b4f, země #274435, akcent #ffd98a):
```text
dawn meadows with soft hills and first sunlight, wide landscape game background 16:9, layered depth (sky, midground, ground), clean pixel art, strong dark outline, flat colors, one highlight, readable at small size, Nocturne Relics palette (ink blue-black background tones, ember gold #F2B84B, echo teal #43DCC2, arcane violet #A98AF4), no text, no logo, no watermark, no characters, no UI, no text
```

- Zóna 2 Houbový les (barvy obloha #1e2b3a, střed #2e5d4b, země #1d3a2e, akcent #ff9d76):
```text
mushroom forest with giant glowing mushrooms, wide landscape game background 16:9, layered depth (sky, midground, ground), clean pixel art, strong dark outline, flat colors, one highlight, readable at small size, Nocturne Relics palette (ink blue-black background tones, ember gold #F2B84B, echo teal #43DCC2, arcane violet #A98AF4), no text, no logo, no watermark, no characters, no UI, no text
```

- Zóna 3 Písečné ruiny (barvy obloha #4a3550, střed #8a6a45, země #5d4630, akcent #ffcf7d):
```text
sand ruins with broken pillars and dunes, wide landscape game background 16:9, layered depth (sky, midground, ground), clean pixel art, strong dark outline, flat colors, one highlight, readable at small size, Nocturne Relics palette (ink blue-black background tones, ember gold #F2B84B, echo teal #43DCC2, arcane violet #A98AF4), no text, no logo, no watermark, no characters, no UI, no text
```

- Zóna 4 Ledové jeskyně (barvy obloha #16283f, střed #3d6a8a, země #274b63, akcent #B9DEF8):
```text
ice caves with crystal icicles, wide landscape game background 16:9, layered depth (sky, midground, ground), clean pixel art, strong dark outline, flat colors, one highlight, readable at small size, Nocturne Relics palette (ink blue-black background tones, ember gold #F2B84B, echo teal #43DCC2, arcane violet #A98AF4), no text, no logo, no watermark, no characters, no UI, no text
```

- Zóna 5 Lávové doly (barvy obloha #33151c, střed #6e2b25, země #47201d, akcent #F08A45):
```text
lava mines with molten rivers and mine carts, wide landscape game background 16:9, layered depth (sky, midground, ground), clean pixel art, strong dark outline, flat colors, one highlight, readable at small size, Nocturne Relics palette (ink blue-black background tones, ember gold #F2B84B, echo teal #43DCC2, arcane violet #A98AF4), no text, no logo, no watermark, no characters, no UI, no text
```

- Zóna 6 Bažiny stínů (barvy obloha #1c2433, střed #33473c, země #22302a, akcent #8ACB69):
```text
shadow swamps with mist and dead trees, wide landscape game background 16:9, layered depth (sky, midground, ground), clean pixel art, strong dark outline, flat colors, one highlight, readable at small size, Nocturne Relics palette (ink blue-black background tones, ember gold #F2B84B, echo teal #43DCC2, arcane violet #A98AF4), no text, no logo, no watermark, no characters, no UI, no text
```

- Zóna 7 Nebeské ostrovy (barvy obloha #35507e, střed #5d7fa8, země #3c5a7d, akcent #ffffff):
```text
sky isles floating above clouds, wide landscape game background 16:9, layered depth (sky, midground, ground), clean pixel art, strong dark outline, flat colors, one highlight, readable at small size, Nocturne Relics palette (ink blue-black background tones, ember gold #F2B84B, echo teal #43DCC2, arcane violet #A98AF4), no text, no logo, no watermark, no characters, no UI, no text
```

- Zóna 8 Krystalové hlubiny (barvy obloha #241a3d, střed #4b3573, země #31234e, akcent #D58BEF):
```text
crystal depths with violet crystal clusters, wide landscape game background 16:9, layered depth (sky, midground, ground), clean pixel art, strong dark outline, flat colors, one highlight, readable at small size, Nocturne Relics palette (ink blue-black background tones, ember gold #F2B84B, echo teal #43DCC2, arcane violet #A98AF4), no text, no logo, no watermark, no characters, no UI, no text
```

- Zóna 9 Nemrtvé pole (barvy obloha #23272b, střed #41483f, země #2c312a, akcent #cfe8a8):
```text
undead fields with gravestones and pale moon, wide landscape game background 16:9, layered depth (sky, midground, ground), clean pixel art, strong dark outline, flat colors, one highlight, readable at small size, Nocturne Relics palette (ink blue-black background tones, ember gold #F2B84B, echo teal #43DCC2, arcane violet #A98AF4), no text, no logo, no watermark, no characters, no UI, no text
```

- Zóna 10 Dračí hřbet (barvy obloha #3a2030, střed #6b3a3a, země #47272c, akcent #F0B85A):
```text
dragonspine mountain ridge with dragon silhouettes, wide landscape game background 16:9, layered depth (sky, midground, ground), clean pixel art, strong dark outline, flat colors, one highlight, readable at small size, Nocturne Relics palette (ink blue-black background tones, ember gold #F2B84B, echo teal #43DCC2, arcane violet #A98AF4), no text, no logo, no watermark, no characters, no UI, no text
```

- Zóna 11 Hvězdná prázdnota (barvy obloha #0d0d26, střed #26265c, země #17173d, akcent #75B9F2):
```text
star void with floating rocks and nebula, wide landscape game background 16:9, layered depth (sky, midground, ground), clean pixel art, strong dark outline, flat colors, one highlight, readable at small size, Nocturne Relics palette (ink blue-black background tones, ember gold #F2B84B, echo teal #43DCC2, arcane violet #A98AF4), no text, no logo, no watermark, no characters, no UI, no text
```

- Zóna 12 Srdce ozvěn (barvy obloha #1a1030, střed #3d2566, země #261743, akcent #43DCC2):
```text
heart of echoes, teal crystal heart chamber, wide landscape game background 16:9, layered depth (sky, midground, ground), clean pixel art, strong dark outline, flat colors, one highlight, readable at small size, Nocturne Relics palette (ink blue-black background tones, ember gold #F2B84B, echo teal #43DCC2, arcane violet #A98AF4), no text, no logo, no watermark, no characters, no UI, no text
```

Šablona budoucí zóny: téma a 4 barvy pozadí, dominantní 2 archetypy (≥20 % váhy), jeden vzácný archetyp (≤6 %), povolené speciální typy, škálování v ±10 %, boss s unikátní siluetou a jménem, frakce a mazlíček zóny, loot tabulka. Šablona budoucího nepřítele: archetyp a role, silueta podle grafického manuálu, interval 2,6–4,2 s, životy v pásmu archetypu, váha aspoň v jedné zóně, popis ve wiki. Nový archetyp navíc potřebuje kreslicí funkci, roli a váhy ve všech zónách.

## 6. Postup hráče od úrovně 1 po maximální úroveň

### 6.1 Úrovně a zkušenosti

Maximální úroveň hrdiny je **200**. XP na další úroveň:
`floor(55 × 1,40^(úroveň−1))`, XP z nepřátel roste ×2,9 za zónu,
elita ×4 XP, boss ×10 XP. Každý level-up dá **bod trvalého
vylepšení**, které přežije všechny prestige vrstvy:

| Trvalé vylepšení | Efekt za bod | Strop bodů |
| --- | --- | --- |
|  | +0,8 % poškození za každý bod. Trvalé – přežije prestige, Zatmění i Rozbřesk a stackuje se. | — |
|  | +0,8 % maximálních životů za každý bod. Trvalé – přežije prestige, Zatmění i Rozbřesk a stackuje se. | — |
|  | +0,15 procentního bodu šance na kritický zásah za každý bod. Trvalé a stackuje se (strop šance 85 %). | — |
|  | +1,5 % kritického poškození za každý bod (kritický násobič +0,015). Trvalé a stackuje se. | — |
|  | +1,2 % zlata za každý bod. Trvalé – přežije prestige, Zatmění i Rozbřesk a stackuje se. | — |
|  | +2 % clicker poškození a +0,5 % nabíjení comba za každý bod. Trvalé a stackuje se. | — |

Milníky XP:

| Úroveň | XP na další úroveň | Co se v běhu odemyká |
| --- | --- | --- |
| 1 | 55 | 1. schopnost |
| 2 | 77 | strom klikání |
| 3 | 107 | 2. schopnost |
| 4 | 150 | ultimátka a combo |
| 5 | 211 | 3. schopnost |
| 8 | 579 | 4. schopnost |
| 10 | 1 136 | — |
| 15 | 6 111 | — |
| 20 | 32 869 | — |
| 30 | 950 770 | — |
| 50 | 795 493 137 | — |
| 75 | 3 579 623 328 139 | — |
| 100 | 16 107 873 920 481 764 | — |
| 150 | 326 166 989 816 519 000 000 000 | — |
| 199 | 4 717 520 040 693 392 700 000 000 000 000 | — |

Combo prahy (Combo Points → level a násobič klepnutí):

| Combo level | Body celkem | Násobič klepnutí |
| --- | --- | --- |
| 1 | 0 | ×1 |
| 2 | 50 | ×2 |
| 3 | 150 | ×3 |
| 4 | 350 | ×4 |
| 5 | 750 | ×5 |
| 6 | 1 500 | ×6 |
| 7 | 2 750 | ×7 |
| 8 | 4 500 | ×8 |
| 9 | 7 000 | ×9 |
| 10 | 10 000 | ×10 |

### 6.2 Doporučená cesta prvním během

1. **Úrovně 1–4, zóna 1**: naučit se klepání, combo a 1. schopnost;
   vylepšovat hrdinu za zlato, nasazovat loot, plnit tutoriál.
2. **Úrovně 5–8, zóny 2–3**: 3. a 4. schopnost, strom klikání,
   kovárna/crafting, první gem spojení, frakce a mazlíček.
3. **Zóny 4–5**: první ozvěnoví nepřátelé, mutace Štít v zóně 5;
   od zóny běhu 5 jde prestige – první prestige se vyplatí,
   když boss zóny 5 padá pomalu a střepy času koupí souhvězdí.
4. **Po 1. prestige**: ozvěna prvního běhu bojuje po boku,
   schopnosti se v běhu odemykají rychleji, souhvězdí zrychlí
   návrat; cíl zóny 6–8, věž a výzvy ozvěn pro střepy ozvěn.
5. **Po 2. a dalších prestige**: každá prestige přidá ozvěnu
   (max 4 aktivní) a střepy času podle zóny běhu, úrovně a
   bossů běhu; doporučený rytmus je prestige, když další zóna
   trvá výrazně déle než předchozí a zisk střepů roste pomalu.
6. **Po 10 prestige → Zatmění**: reset souhvězdí a střepů času
   za sluneční jádra, odemknou se 3 třídy Zatmění; další
   Zatmění dávají jádra podle střepů a prestige od posledního.
7. **Rozbřesk za 5 slunečních jader**: reset jader, souhvězdí a
   střepů za úsvitné krystaly, strom úsvitu a 2 třídy Rozbřesku.
8. **Endgame**: zóna 12, hluboká věž, výzvy, sety a legendární
   zbraně, hardcore pro ×1,5 odměn; úroveň 200 je dlouhodobý cíl
   napříč běhy, ne jednoho běhu.

### 6.3 Prestige, Zatmění, Rozbřesk – co se resetuje a co zůstává

| Vrstva | Podmínka | Zisk | Resetuje | Zůstává |
| --- | --- | --- | --- | --- |
| Prestige | zóna běhu ≥ 5 *(editor)* | střepy času = floor((zóna běhu−3)^1,8 × 3,5 + úroveň × 0,5 + bossové běhu × 0,25), hardcore ×1,5; nová ozvěna | úroveň běhu, zlato běhu, zóna běhu, schopnosti běhu se odemykají znovu | ozvěny, souhvězdí, trvalá vylepšení, strom klikání a jiskry, album, achievementy, UI rozložení, editor data |
| Zatmění | 10 prestige od posledního Zatmění *(editor)* | sluneční jádra = 1 + floor(střepy/350) + floor(prestige od Zatmění/10); 3 nové třídy | souhvězdí, střepy času, combo běhu | ozvěny, trvalá vylepšení, strom klikání, album, UI rozložení |
| Rozbřesk | 5 slunečních jader *(editor)* | úsvitné krystaly, strom úsvitu, 2 nové třídy | sluneční jádra, souhvězdí, střepy času | ozvěny, trvalá vylepšení, strom klikání, album, UI rozložení |

Po x-té prestige se postup opakuje rychleji díky ozvěnám,
souhvězdí a trvalým vylepšením; hra je těžká schválně – bez
farmení, vylepšování a schopností bossové nepadnou. Žádný
offline progres: po zavření/skrytí hry se čas zastaví a nic se
nedopočítává.

## 7. UI/HUD vrstva a editor prvků

### 7.1 Editovatelná UI vrstva (2.9.0)

Celé rozhraní jde upravit přímo ve hře místo oprav v kódu:
Editor mód → **UI vrstva**. Kliknutí vybere prvek (tyrkysový
čárkovaný obrys), tažení ho přesune, úchyt ⤡ / posuvníky /
šipky / klávesy +/− mění velikost, panel UI vrstvy mění popisek
a popis do tooltipu (CS i EN), skrytí, reset prvku i všeho a
export/import rozložení jako JSON. Změny jsou nejdřív **náhled**
nad hrou; uložení do savu vyžaduje **dvě potvrzení** (1/2 souhrn
změn, 2/2 zápis do savu) a zahození náhledu vrátí uložené
rozložení. Limity: posun ±400 px, velikost 50–160 %, popisek
max 60 znaků, popis max 300 znaků; nástroje a tlačítko Editor
nejdou skrýt, aby šla vrstva vždy znovu otevřít.

#### HUD bloky (8)

| ID prvku | Výchozí popisek | Skrýt lze |
| --- | --- | --- |
| `hud-currencies` |  | ano |
| `hud-tools` |  | ne |
| `hud-zone-strip` |  | ano |
| `hud-dps-combo` |  | ano |
| `hud-bottom-info` |  | ano |
| `hud-abilities` |  | ano |
| `hud-buffs` |  | ano |
| `hud-nav` |  | ano |

#### Aréna (3)

| ID prvku | Výchozí popisek | Skrýt lze |
| --- | --- | --- |
| `arena-hero` |  | ano |
| `arena-enemy` |  | ano |
| `arena-pet` |  | ano |

#### Ikony a texty (25)

| ID prvku | Výchozí popisek | Skrýt lze |
| --- | --- | --- |
| `tool-map` |  | ano |
| `tool-chat` |  | ano |
| `tool-editor` |  | ne |
| `tool-wiki` |  | ano |
| `tool-web` |  | ano |
| `nav-fight` |  | ano |
| `nav-hero` |  | ano |
| `nav-echoes` |  | ano |
| `nav-bag` |  | ano |
| `nav-constellation` |  | ano |
| `nav-more` |  | ano |
| `currency-gold` |  | ano |
| `currency-dust` |  | ano |
| `currency-crystals` |  | ano |
| `currency-shards` |  | ano |
| `currency-echoShards` |  | ano |
| `currency-sparks` |  | ano |
| `currency-essence` |  | ano |
| `currency-cores` |  | ano |
| `currency-dawnCrystals` |  | ano |
| `ability-slot-0` |  | ano |
| `ability-slot-1` |  | ano |
| `ability-slot-2` |  | ano |
| `ability-slot-3` |  | ano |
| `ability-ult` |  | ano |

#### Panely (32)

| ID prvku | Výchozí popisek | Skrýt lze |
| --- | --- | --- |
| `panel-hero` |  | ano |
| `panel-echoes` |  | ano |
| `panel-bag` |  | ano |
| `panel-constellation` |  | ano |
| `panel-more` |  | ano |
| `panel-zones` |  | ano |
| `panel-worldmap` |  | ano |
| `panel-currencies` |  | ano |
| `panel-clickTree` |  | ano |
| `panel-workshop` |  | ano |
| `panel-forge` |  | ano |
| `panel-craft` |  | ano |
| `panel-shop` |  | ano |
| `panel-tower` |  | ano |
| `panel-prestige` |  | ano |
| `panel-eclipse` |  | ano |
| `panel-daybreak` |  | ano |
| `panel-expeditions` |  | ano |
| `panel-events` |  | ano |
| `panel-factions` |  | ano |
| `panel-pets` |  | ano |
| `panel-daily` |  | ano |
| `panel-achievements` |  | ano |
| `panel-album` |  | ano |
| `panel-stats` |  | ano |
| `panel-settings` |  | ano |
| `panel-editor` |  | ano |
| `panel-web` |  | ano |
| `panel-release` |  | ano |
| `panel-changelog` |  | ano |
| `panel-roadmap` |  | ano |
| `panel-chat` |  | ano |

Nový prvek rozhraní: přidat `data-ui-id`, záznam do registru
`ui-layout-defs.ts`, styl přes `uiStyle`, popisek přes `uiLabel`
a popis přes `uiDesc`; zavírací/info tlačítka panelů patří do
`data-ui-passthrough`, aby šly ovládat i v UI vrstvě.

### 7.2 Editor prvků

Editor nabízí jen prvky a pole, která engine nebo UI skutečně
čte; u každého prvku je napsané, co změna udělá. Kategorie jen
s popiskem (měny, gemy, texty) v editoru nejsou – měna se
upravuje jako asset kliknutím v Editor módu a umístěním v UI
vrstvě. Duplikace a mazání prvků katalogu není k dispozici,
protože kopii s novým id engine nikdy nepoužije. Export/import
celého katalogu jako JSON zůstává. Rychlá změna assetu: 12 variant,
jiný typ assetu s hledáním, nahrání vlastního obrázku (data URL
v savu, max 40), okamžitý efekt, návrat na původní.

## 8. Kontrolní seznam nového prvku

- [ ] ID, název a popis CS/EN, popis jednou větou, detail pod (i)
- [ ] Čísla v pásmu kategorie, cena/riziko za sílu, odemčení
- [ ] Asset podle jednotného stylu + prompt v tomto dokumentu
- [ ] Editor: jen pole s funkcí + text „co změna udělá“
- [ ] Wiki, seznam ikon/schopností/zvuků, changelog CS/EN
- [ ] Save migrace, starý postup zachovaný, žádný offline progres
- [ ] UI prvek v registru UI vrstvy, ovládání i v UI vrstvě
- [ ] Ověření ve hře: hover/dlouhý stisk, detail, drag & drop,
      telefon landscape, text se vejde celý bez ořezu

*Generováno z dat hry 2.9.0 – `bun scripts/generate-parameters.mjs`.*
