# Tilesety a prompty — Ozvěny pixelového království 2.9.0

Nové grafické assety se generují jako **PNG tilesety**, aby se
zkrátil čas generování. Tento dokument je závazné pravidlo
tilesetů a hotové prompty pro celou hru. Navazuje na
`grafika/PREVOD-NA-FINALNI-ASSETY.md`, `ikony/SEZNAM-IKON.md`
a `parametry/PARAMETRY-HRY.md`.

## 1. Závazné pravidlo tilesetů 5×5

- **Všechny tilesety: 5 řádků × 5 sloupců = 25 dlaždic.**
  Žádný jiný rozměr mřížky, žádné generování po jedné dlaždici.
- **Velikost:** dlaždice 256×256 px, celý list 1280×1280 px,
  PNG s **průhledným pozadím**.
- **Mezery a okraj:** žádný vnější okraj, žádné mezery mezi
  dlaždicemi, mřížka se nekreslí (žádné čáry ani rámečky).
  Subjekt je vycentrovaný v dlaždici s vnitřním odsazením
  ~16 px a nedotýká se okraje dlaždice.
- **Jednotný styl Nocturne Relics:** čistý pixel art, silný tmavý
  outline `#080D14`, ploché barvy, jeden highlight zprava
  nahoře, jeden hluboký stín, paleta ember `#F2B84B`, echo
  `#43DCC2`, arcane `#A98AF4`, sky `#75B9F2`, rose `#EF7B91`.
  Žádné SVG, žádný vektor převedený na PNG, žádné gradienty
  přes celou dlaždici.
- **Stejné měřítko:** všech 25 dlaždic stejná velikost subjektu,
  tloušťka outline a směr světla. Do jednoho tilesetu patří
  jen prvky stejné skupiny a velikosti; nepatří tam pozadí
  zón, mapa světa, cover ani banner (generují se samostatně
  16:9 / 630×500) a nemíchají se postavy s ikonami měn.
- **Žádné texty navíc:** žádné popisky, čísla, názvy, loga ani
  vodoznaky v obrázku; pořadí dlaždic určuje tento dokument.
- **Pojmenování:** soubor `tileset-<skupina>-<cislo>.png`
  (např. `tileset-weapons-01.png`) v `client/src/assets/tilesets/`;
  dlaždice se označuje `r<řádek>c<sloupec>` (řádek i sloupec
  1–5, počítáno zleva nahoře) a v asset registry se mapuje na
  `kind` prvku. Pořadí 25 dlaždic níže je závazné.
- **Rozřezání a napojení:** list se při buildu rozřeže na
  25 PNG 256×256 (uložený asset 96×96 ikony / 128×128 aktéři),
  nebo se použije jako sprite sheet; `PixelSprite` bere asset
  z registry podle `kind`, editor výměna assetu nabízí dlaždice
  stejné skupiny jako varianty, vlastní obrázek má přednost,
  chybějící asset kryje procedurální fallback.
- **Kontrola kvality a konzistence:** každá dlaždice správný
  subjekt podle pořadí, čitelnost v cílové velikosti (ikona
  24 px), outline, paleta, průhlednost, subjekt se nedotýká
  okraje, žádný vektorový vzhled. Vadné dlaždice se sbírají do
  opravného tilesetu 5×5, nikdy se negeneruje jedna dlaždice
  mimo mřížku.

## 2. Seznam tilesetů pro celou hru (24 tilesetů, 600 dlaždic)

| Tileset | Obsah | Fáze |
| --- | --- | --- |
| `tileset-weapons-01.png` | Zbraně a evoluce | viz PREVOD-NA-FINALNI-ASSETY kap. 7 |
| `tileset-armor-01.png` | Zbroj a doplňky podle slotů | viz PREVOD-NA-FINALNI-ASSETY kap. 7 |
| `tileset-gems-currencies-01.png` | Gemy, materiály a měny | viz PREVOD-NA-FINALNI-ASSETY kap. 7 |
| `tileset-characters-01.png` | Třídy hrdiny a mazlíčci | viz PREVOD-NA-FINALNI-ASSETY kap. 7 |
| `tileset-enemies-01.png` | Nepřátelé, prefixy a role | viz PREVOD-NA-FINALNI-ASSETY kap. 7 |
| `tileset-bosses-01.png` | Bossové | viz PREVOD-NA-FINALNI-ASSETY kap. 7 |
| `tileset-abilities-01.png` | Ikony schopností a ultimátek 1/3 | viz PREVOD-NA-FINALNI-ASSETY kap. 7 |
| `tileset-abilities-02.png` | Ikony schopností a ultimátek 2/3 | viz PREVOD-NA-FINALNI-ASSETY kap. 7 |
| `tileset-abilities-03.png` | Ikony schopností a ultimátek 3/3 | viz PREVOD-NA-FINALNI-ASSETY kap. 7 |
| `tileset-workshop-cores-01.png` | Jádra dílny schopností | viz PREVOD-NA-FINALNI-ASSETY kap. 7 |
| `tileset-workshop-mods-01.png` | Komponenty dílny 1/2 | viz PREVOD-NA-FINALNI-ASSETY kap. 7 |
| `tileset-workshop-mods-02.png` | Komponenty dílny 2/2 | viz PREVOD-NA-FINALNI-ASSETY kap. 7 |
| `tileset-ui-01.png` | UI ikony – navigace a nástroje | viz PREVOD-NA-FINALNI-ASSETY kap. 7 |
| `tileset-actions-01.png` | Akční tlačítka 1/3 | viz PREVOD-NA-FINALNI-ASSETY kap. 7 |
| `tileset-actions-02.png` | Akční tlačítka 2/3 | viz PREVOD-NA-FINALNI-ASSETY kap. 7 |
| `tileset-actions-03.png` | Akční tlačítka 3/3 | viz PREVOD-NA-FINALNI-ASSETY kap. 7 |
| `tileset-stats-01.png` | Statistiky hrdiny a požadavky | viz PREVOD-NA-FINALNI-ASSETY kap. 7 |
| `tileset-fx-01.png` | FX efekty 1/3 (klíčové sprity) | viz PREVOD-NA-FINALNI-ASSETY kap. 7 |
| `tileset-fx-02.png` | FX efekty 2/3 (klíčové sprity) | viz PREVOD-NA-FINALNI-ASSETY kap. 7 |
| `tileset-fx-03.png` | FX efekty 3/3 (klíčové sprity) | viz PREVOD-NA-FINALNI-ASSETY kap. 7 |
| `tileset-sets-legendary-01.png` | Sety, legendární zbraně, ozvěnové předměty | viz PREVOD-NA-FINALNI-ASSETY kap. 7 |
| `tileset-legendary-eggs-01.png` | Legendární zbraně, vejce a tituly | viz PREVOD-NA-FINALNI-ASSETY kap. 7 |
| `tileset-locations-01.png` | Lokace, mapa světa a prvky pozadí | viz PREVOD-NA-FINALNI-ASSETY kap. 7 |
| `tileset-events-factions-01.png` | Události, frakce a expedice | viz PREVOD-NA-FINALNI-ASSETY kap. 7 |

Pozadí 12 zón, mapa světa, cover a banner nejsou tilesety —
prompty jsou v `parametry/PARAMETRY-HRY.md` (zóny) a dokumentu
převodu (formáty).

## 3. Hotové prompty (anglicky, kopírovat celé)

### tileset-weapons-01.png — Zbraně a evoluce

Orb je návrh (zatím ve hře není); evoluce = detail navíc, ne jiná silueta.

Dlaždice v pořadí řádků:

- Řádek 1: r1c1 steel longsword with teal pommel gem (plain form); r1c2 heavy battle axe with ember runes (plain form); r1c3 wooden staff with floating violet crystal (plain form); r1c4 curved longbow with glowing teal string (plain form); r1c5 pair of curved shadow daggers (plain form)
- Řádek 2: r2c1 massive war hammer with golden sun emblem (plain form); r2c2 steel longsword with teal pommel gem (honed form, brighter edge); r2c3 heavy battle axe with ember runes (honed form, brighter edge); r2c4 wooden staff with floating violet crystal (honed form, brighter edge); r2c5 curved longbow with glowing teal string (honed form, brighter edge)
- Řádek 3: r3c1 pair of curved shadow daggers (honed form, brighter edge); r3c2 massive war hammer with golden sun emblem (honed form, brighter edge); r3c3 steel longsword with teal pommel gem (runed form, glowing runes); r3c4 heavy battle axe with ember runes (runed form, glowing runes); r3c5 wooden staff with floating violet crystal (runed form, glowing runes)
- Řádek 4: r4c1 curved longbow with glowing teal string (runed form, glowing runes); r4c2 pair of curved shadow daggers (runed form, glowing runes); r4c3 massive war hammer with golden sun emblem (runed form, glowing runes); r4c4 round shield; r4c5 spell book
- Řádek 5: r5c1 levitating orb offhand; r5c2 buckler shield; r5c3 levitating arcane orb weapon with orbiting shards (proposal); r5c4 echo-form sword with teal echo trail; r5c5 echo-form staff with teal echo trail

```text
Create one PNG sprite tileset sheet, exactly 5 rows x 5 columns = 25 tiles, each tile 256x256 px, whole sheet 1280x1280 px, transparent background, no outer border, no gaps between tiles, do not draw grid lines or frames. Subject: hero weapons, single item icon per tile, three-quarter view. Style for every tile: clean pixel art, strong dark outline (#080D14), flat colors, one highlight from top-right, one deep shadow, Nocturne Relics palette (ink navy, ember gold #F2B84B, echo teal #43DCC2, arcane violet #A98AF4, sky #75B9F2, rose #EF7B91), readable at small size. All 25 subjects at the same scale, same outline thickness, same light direction, each centered in its tile with about 16 px inner padding, nothing touching tile edges. No text, no numbers, no labels, no logo, no watermark, no background scenery. Tiles in exact order, row by row:
Row 1: steel longsword with teal pommel gem (plain form); heavy battle axe with ember runes (plain form); wooden staff with floating violet crystal (plain form); curved longbow with glowing teal string (plain form); pair of curved shadow daggers (plain form).
Row 2: massive war hammer with golden sun emblem (plain form); steel longsword with teal pommel gem (honed form, brighter edge); heavy battle axe with ember runes (honed form, brighter edge); wooden staff with floating violet crystal (honed form, brighter edge); curved longbow with glowing teal string (honed form, brighter edge).
Row 3: pair of curved shadow daggers (honed form, brighter edge); massive war hammer with golden sun emblem (honed form, brighter edge); steel longsword with teal pommel gem (runed form, glowing runes); heavy battle axe with ember runes (runed form, glowing runes); wooden staff with floating violet crystal (runed form, glowing runes).
Row 4: curved longbow with glowing teal string (runed form, glowing runes); pair of curved shadow daggers (runed form, glowing runes); massive war hammer with golden sun emblem (runed form, glowing runes); round shield; spell book.
Row 5: levitating orb offhand; buckler shield; levitating arcane orb weapon with orbiting shards (proposal); echo-form sword with teal echo trail; echo-form staff with teal echo trail.
```

### tileset-armor-01.png — Zbroj a doplňky podle slotů

Vzácnost řeší UI drahokam + tečky, asset je bez rámečku.

Dlaždice v pořadí řádků:

- Řádek 1: r1c1 steel helmet; r1c2 hood; r1c3 golden crown; r1c4 circlet; r1c5 plate chest armor
- Řádek 2: r2c1 mage robe; r2c2 carapace armor; r2c3 leather vest; r2c4 travel cloak; r2c5 hooded cloak
- Řádek 3: r3c1 echo cloak; r3c2 shadow wings cloak; r3c3 leather gloves; r3c4 claw gauntlets; r3c5 bracers
- Řádek 4: r4c1 travel boots; r4c2 sandals; r4c3 forged greaves; r4c4 gem ring; r4c5 signet ring
- Řádek 5: r5c1 plain band ring; r5c2 amulet; r5c3 pendant; r5c4 talisman; r5c5 loot chest

```text
Create one PNG sprite tileset sheet, exactly 5 rows x 5 columns = 25 tiles, each tile 256x256 px, whole sheet 1280x1280 px, transparent background, no outer border, no gaps between tiles, do not draw grid lines or frames. Subject: armor and accessory item icons, single item per tile. Style for every tile: clean pixel art, strong dark outline (#080D14), flat colors, one highlight from top-right, one deep shadow, Nocturne Relics palette (ink navy, ember gold #F2B84B, echo teal #43DCC2, arcane violet #A98AF4, sky #75B9F2, rose #EF7B91), readable at small size. All 25 subjects at the same scale, same outline thickness, same light direction, each centered in its tile with about 16 px inner padding, nothing touching tile edges. No text, no numbers, no labels, no logo, no watermark, no background scenery. Tiles in exact order, row by row:
Row 1: steel helmet; hood; golden crown; circlet; plate chest armor.
Row 2: mage robe; carapace armor; leather vest; travel cloak; hooded cloak.
Row 3: echo cloak; shadow wings cloak; leather gloves; claw gauntlets; bracers.
Row 4: travel boots; sandals; forged greaves; gem ring; signet ring.
Row 5: plain band ring; amulet; pendant; talisman; loot chest.
```

### tileset-gems-currencies-01.png — Gemy, materiály a měny

13 měn katalogu vč. 4 materiálů pásem; poslední 4 dlaždice jsou velké verze klíčových měn.

Dlaždice v pořadí řádků:

- Řádek 1: r1c1 Guard Ruby faceted gemstone; r1c2 Wild Emerald faceted gemstone; r1c3 Arcane Sapphire faceted gemstone; r1c4 Light Topaz faceted gemstone; r1c5 Shadow Amethyst faceted gemstone
- Řádek 2: r2c1 Death Onyx faceted gemstone; r2c2 Echo Opal faceted gemstone; r2c3 Sunstone faceted gemstone; r2c4 Gold currency icon; r2c5 Dust currency icon
- Řádek 3: r3c1 Crystals currency icon; r3c2 Time shards currency icon; r3c3 Solar cores currency icon; r3c4 Echo shards currency icon; r3c5 Dawn crystals currency icon
- Řádek 4: r4c1 Echo sparks currency icon; r4c2 Ability essence currency icon; r4c3 Copper Shards currency icon; r4c4 Silver Shards currency icon; r4c5 Golden Shards currency icon
- Řádek 5: r5c1 Echo Shards (material) currency icon; r5c2 echo spark; r5c3 ability essence vial; r5c4 sun core; r5c5 dawn crystal

```text
Create one PNG sprite tileset sheet, exactly 5 rows x 5 columns = 25 tiles, each tile 256x256 px, whole sheet 1280x1280 px, transparent background, no outer border, no gaps between tiles, do not draw grid lines or frames. Subject: faceted gems, materials and currency icons, single item per tile. Style for every tile: clean pixel art, strong dark outline (#080D14), flat colors, one highlight from top-right, one deep shadow, Nocturne Relics palette (ink navy, ember gold #F2B84B, echo teal #43DCC2, arcane violet #A98AF4, sky #75B9F2, rose #EF7B91), readable at small size. All 25 subjects at the same scale, same outline thickness, same light direction, each centered in its tile with about 16 px inner padding, nothing touching tile edges. No text, no numbers, no labels, no logo, no watermark, no background scenery. Tiles in exact order, row by row:
Row 1: Guard Ruby faceted gemstone; Wild Emerald faceted gemstone; Arcane Sapphire faceted gemstone; Light Topaz faceted gemstone; Shadow Amethyst faceted gemstone.
Row 2: Death Onyx faceted gemstone; Echo Opal faceted gemstone; Sunstone faceted gemstone; Gold currency icon; Dust currency icon.
Row 3: Crystals currency icon; Time shards currency icon; Solar cores currency icon; Echo shards currency icon; Dawn crystals currency icon.
Row 4: Echo sparks currency icon; Ability essence currency icon; Copper Shards currency icon; Silver Shards currency icon; Golden Shards currency icon.
Row 5: Echo Shards (material) currency icon; echo spark; ability essence vial; sun core; dawn crystal.
```

### tileset-characters-01.png — Třídy hrdiny a mazlíčci

Ozvěny sdílí asset třídy s průsvitností; vrstvy výbavy se kotví na tělo.

Dlaždice v pořadí řádků:

- Řádek 1: r1c1 Knight hero; r1c2 Hunter hero; r1c3 Mage hero; r1c4 Cleric hero; r1c5 Rogue hero
- Řádek 2: r2c1 Necromancer hero; r2c2 Echo Paladin hero; r2c3 Warlock hero; r2c4 Combo Bard hero; r2c5 Dawn Warden hero
- Řádek 3: r3c1 Daybreak Prophet hero; r3c2 Sun Rabbit pet companion; r3c3 Little Shroom pet companion; r3c4 Desert Fox pet companion; r3c5 Ice Penguin pet companion
- Řádek 4: r4c1 Lava Salamander pet companion; r4c2 Swamp Frog pet companion; r4c3 Cloud Bird pet companion; r4c4 Crystal Bat pet companion; r4c5 Bone Cat pet companion
- Řádek 5: r5c1 Wyrmling pet companion; r5c2 Star Jellyfish pet companion; r5c3 Echo Wolf pet companion; r5c4 base hero body template; r5c5 echo hero translucent teal version

```text
Create one PNG sprite tileset sheet, exactly 5 rows x 5 columns = 25 tiles, each tile 256x256 px, whole sheet 1280x1280 px, transparent background, no outer border, no gaps between tiles, do not draw grid lines or frames. Subject: full-body pixel art characters, side view, heroes facing right, pets facing right. Style for every tile: clean pixel art, strong dark outline (#080D14), flat colors, one highlight from top-right, one deep shadow, Nocturne Relics palette (ink navy, ember gold #F2B84B, echo teal #43DCC2, arcane violet #A98AF4, sky #75B9F2, rose #EF7B91), readable at small size. All 25 subjects at the same scale, same outline thickness, same light direction, each centered in its tile with about 16 px inner padding, nothing touching tile edges. No text, no numbers, no labels, no logo, no watermark, no background scenery. Tiles in exact order, row by row:
Row 1: Knight hero; Hunter hero; Mage hero; Cleric hero; Rogue hero.
Row 2: Necromancer hero; Echo Paladin hero; Warlock hero; Combo Bard hero; Dawn Warden hero.
Row 3: Daybreak Prophet hero; Sun Rabbit pet companion; Little Shroom pet companion; Desert Fox pet companion; Ice Penguin pet companion.
Row 4: Lava Salamander pet companion; Swamp Frog pet companion; Cloud Bird pet companion; Crystal Bat pet companion; Bone Cat pet companion.
Row 5: Wyrmling pet companion; Star Jellyfish pet companion; Echo Wolf pet companion; base hero body template; echo hero translucent teal version.
```

### tileset-enemies-01.png — Nepřátelé, prefixy a role

Varianty zón = paleta + detail; role healer/support/buffer jsou návrh pro skupinový boj.

Dlaždice v pořadí řádků:

- Řádek 1: r1c1 round slime monster; r1c2 wolf-like beast monster; r1c3 skeleton warrior; r1c4 horned fire imp; r1c5 stone golem with crystal core
- Řádek 2: r2c1 giant venom spider; r2c2 floating ghost; r2c3 mushroom monster; r2c4 golden slime variant; r2c5 armored skeleton variant
- Řádek 3: r3c1 swift beast variant; r3c2 echo-touched ghost variant; r3c3 elite crown overlay monster; r3c4 tank role monster with tower shield; r3c5 healer role monster with staff
- Řádek 4: r4c1 damage dealer monster with claws; r4c2 support monster with banner; r4c3 buffer monster with drum; r4c4 summoner monster with portal; r4c5 meadow slime with flower
- Řádek 5: r5c1 ice golem variant; r5c2 lava imp variant; r5c3 crystal spider variant; r5c4 undead skeleton variant; r5c5 void ghost variant

```text
Create one PNG sprite tileset sheet, exactly 5 rows x 5 columns = 25 tiles, each tile 256x256 px, whole sheet 1280x1280 px, transparent background, no outer border, no gaps between tiles, do not draw grid lines or frames. Subject: full-body pixel art monsters, side view facing left. Style for every tile: clean pixel art, strong dark outline (#080D14), flat colors, one highlight from top-right, one deep shadow, Nocturne Relics palette (ink navy, ember gold #F2B84B, echo teal #43DCC2, arcane violet #A98AF4, sky #75B9F2, rose #EF7B91), readable at small size. All 25 subjects at the same scale, same outline thickness, same light direction, each centered in its tile with about 16 px inner padding, nothing touching tile edges. No text, no numbers, no labels, no logo, no watermark, no background scenery. Tiles in exact order, row by row:
Row 1: round slime monster; wolf-like beast monster; skeleton warrior; horned fire imp; stone golem with crystal core.
Row 2: giant venom spider; floating ghost; mushroom monster; golden slime variant; armored skeleton variant.
Row 3: swift beast variant; echo-touched ghost variant; elite crown overlay monster; tank role monster with tower shield; healer role monster with staff.
Row 4: damage dealer monster with claws; support monster with banner; buffer monster with drum; summoner monster with portal; meadow slime with flower.
Row 5: ice golem variant; lava imp variant; crystal spider variant; undead skeleton variant; void ghost variant.
```

### tileset-bosses-01.png — Bossové

Boss +25 % proti běžnému nepříteli, detailnější silueta.

Dlaždice v pořadí řádků:

- Řádek 1: r1c1 Slime King boss; r1c2 Shroom Mother boss; r1c3 Ruins Pharaoh boss; r1c4 Ice Queen boss; r1c5 Magma Giant boss
- Řádek 2: r2c1 Swamp Shadow boss; r2c2 Sky Warden boss; r2c3 Crystal Tyrant boss; r2c4 Lord of Dead boss; r2c5 Ancient Dragon boss
- Řádek 3: r3c1 Star Eater boss; r3c2 First Echo boss; r3c3 Warden of the First Floor tower boss; r3c4 Echo of the Knight tower boss; r3c5 Mother of Shards tower boss
- Řádek 4: r4c1 Silent Bellringer tower boss; r4c2 Lord of the Stair tower boss; r4c3 King's Double tower boss; r4c4 Heart of the Tower boss; r4c5 The Last Echo tower boss
- Řádek 5: r5c1 daily challenge guardian boss; r5c2 echo challenge choir boss; r5c3 echo challenge storm boss; r5c4 echo challenge silent boss; r5c5 final choir boss

```text
Create one PNG sprite tileset sheet, exactly 5 rows x 5 columns = 25 tiles, each tile 256x256 px, whole sheet 1280x1280 px, transparent background, no outer border, no gaps between tiles, do not draw grid lines or frames. Subject: large full-body pixel art boss monsters, side view facing left, unique silhouettes. Style for every tile: clean pixel art, strong dark outline (#080D14), flat colors, one highlight from top-right, one deep shadow, Nocturne Relics palette (ink navy, ember gold #F2B84B, echo teal #43DCC2, arcane violet #A98AF4, sky #75B9F2, rose #EF7B91), readable at small size. All 25 subjects at the same scale, same outline thickness, same light direction, each centered in its tile with about 16 px inner padding, nothing touching tile edges. No text, no numbers, no labels, no logo, no watermark, no background scenery. Tiles in exact order, row by row:
Row 1: Slime King boss; Shroom Mother boss; Ruins Pharaoh boss; Ice Queen boss; Magma Giant boss.
Row 2: Swamp Shadow boss; Sky Warden boss; Crystal Tyrant boss; Lord of Dead boss; Ancient Dragon boss.
Row 3: Star Eater boss; First Echo boss; Warden of the First Floor tower boss; Echo of the Knight tower boss; Mother of Shards tower boss.
Row 4: Silent Bellringer tower boss; Lord of the Stair tower boss; King's Double tower boss; Heart of the Tower boss; The Last Echo tower boss.
Row 5: daily challenge guardian boss; echo challenge choir boss; echo challenge storm boss; echo challenge silent boss; final choir boss.
```

### tileset-abilities-01.png — Ikony schopností a ultimátek 1/3

Kruh s dvojitým prstencem kreslí UI; dlaždice je symbol uvnitř.

Dlaždice v pořadí řádků:

- Řádek 1: r1c1 Shield Slam ability icon; r1c2 Taunt ability icon; r1c3 Resolve ability icon; r1c4 Last Bastion ability icon; r1c5 Knight ultimate ability icon, golden ring
- Řádek 2: r2c1 Piercing Arrow ability icon; r2c2 Volley ability icon; r2c3 Snare ability icon; r2c4 Arrow Rain ability icon; r2c5 Hunter ultimate ability icon, golden ring
- Řádek 3: r3c1 Fireball ability icon; r3c2 Ice Shard ability icon; r3c3 Arcane Wave ability icon; r3c4 Meteor ability icon; r3c5 Mage ultimate ability icon, golden ring
- Řádek 4: r4c1 Holy Strike ability icon; r4c2 Blessing ability icon; r4c3 Renewal ability icon; r4c4 Light Rebirth ability icon; r4c5 Cleric ultimate ability icon, golden ring
- Řádek 5: r5c1 Sneak Cut ability icon; r5c2 Poison ability icon; r5c3 Shadow Step ability icon; r5c4 Thousand Cuts ability icon; r5c5 Rogue ultimate ability icon, golden ring

```text
Create one PNG sprite tileset sheet, exactly 5 rows x 5 columns = 25 tiles, each tile 256x256 px, whole sheet 1280x1280 px, transparent background, no outer border, no gaps between tiles, do not draw grid lines or frames. Subject: ability icons inside a circle with double ring, bold single symbol per tile. Style for every tile: clean pixel art, strong dark outline (#080D14), flat colors, one highlight from top-right, one deep shadow, Nocturne Relics palette (ink navy, ember gold #F2B84B, echo teal #43DCC2, arcane violet #A98AF4, sky #75B9F2, rose #EF7B91), readable at small size. All 25 subjects at the same scale, same outline thickness, same light direction, each centered in its tile with about 16 px inner padding, nothing touching tile edges. No text, no numbers, no labels, no logo, no watermark, no background scenery. Tiles in exact order, row by row:
Row 1: Shield Slam ability icon; Taunt ability icon; Resolve ability icon; Last Bastion ability icon; Knight ultimate ability icon, golden ring.
Row 2: Piercing Arrow ability icon; Volley ability icon; Snare ability icon; Arrow Rain ability icon; Hunter ultimate ability icon, golden ring.
Row 3: Fireball ability icon; Ice Shard ability icon; Arcane Wave ability icon; Meteor ability icon; Mage ultimate ability icon, golden ring.
Row 4: Holy Strike ability icon; Blessing ability icon; Renewal ability icon; Light Rebirth ability icon; Cleric ultimate ability icon, golden ring.
Row 5: Sneak Cut ability icon; Poison ability icon; Shadow Step ability icon; Thousand Cuts ability icon; Rogue ultimate ability icon, golden ring.
```

### tileset-abilities-02.png — Ikony schopností a ultimátek 2/3

Kruh s dvojitým prstencem kreslí UI; dlaždice je symbol uvnitř.

Dlaždice v pořadí řádků:

- Řádek 1: r1c1 Rot Curse ability icon; r1c2 Life Drain ability icon; r1c3 Bone Spear ability icon; r1c4 Army of Dead ability icon; r1c5 Necromancer ultimate ability icon, golden ring
- Řádek 2: r2c1 Judgement ability icon; r2c2 Guard Aura ability icon; r2c3 Holy Hammer ability icon; r2c4 Dawnbreak ability icon; r2c5 Echo Paladin ultimate ability icon, golden ring
- Řádek 3: r3c1 Hell Bolt ability icon; r3c2 Sacrifice ability icon; r3c3 Chaos ability icon; r3c4 World's End ability icon; r3c5 Warlock ultimate ability icon, golden ring
- Řádek 4: r4c1 Chord ability icon; r4c2 Song of Courage ability icon; r4c3 Dissonance ability icon; r4c4 Echo Symphony ability icon; r4c5 Combo Bard ultimate ability icon, golden ring
- Řádek 5: r5c1 Shield Ray ability icon; r5c2 Morning Watch ability icon; r5c3 Light of Hope ability icon; r5c4 Daybreak over the Battlefield ability icon; r5c5 Dawn Warden ultimate ability icon, golden ring

```text
Create one PNG sprite tileset sheet, exactly 5 rows x 5 columns = 25 tiles, each tile 256x256 px, whole sheet 1280x1280 px, transparent background, no outer border, no gaps between tiles, do not draw grid lines or frames. Subject: ability icons inside a circle with double ring, bold single symbol per tile. Style for every tile: clean pixel art, strong dark outline (#080D14), flat colors, one highlight from top-right, one deep shadow, Nocturne Relics palette (ink navy, ember gold #F2B84B, echo teal #43DCC2, arcane violet #A98AF4, sky #75B9F2, rose #EF7B91), readable at small size. All 25 subjects at the same scale, same outline thickness, same light direction, each centered in its tile with about 16 px inner padding, nothing touching tile edges. No text, no numbers, no labels, no logo, no watermark, no background scenery. Tiles in exact order, row by row:
Row 1: Rot Curse ability icon; Life Drain ability icon; Bone Spear ability icon; Army of Dead ability icon; Necromancer ultimate ability icon, golden ring.
Row 2: Judgement ability icon; Guard Aura ability icon; Holy Hammer ability icon; Dawnbreak ability icon; Echo Paladin ultimate ability icon, golden ring.
Row 3: Hell Bolt ability icon; Sacrifice ability icon; Chaos ability icon; World's End ability icon; Warlock ultimate ability icon, golden ring.
Row 4: Chord ability icon; Song of Courage ability icon; Dissonance ability icon; Echo Symphony ability icon; Combo Bard ultimate ability icon, golden ring.
Row 5: Shield Ray ability icon; Morning Watch ability icon; Light of Hope ability icon; Daybreak over the Battlefield ability icon; Dawn Warden ultimate ability icon, golden ring.
```

### tileset-abilities-03.png — Ikony schopností a ultimátek 3/3

Kruh s dvojitým prstencem kreslí UI; dlaždice je symbol uvnitř.

Dlaždice v pořadí řádků:

- Řádek 1: r1c1 Omen ability icon; r1c2 Solar Prophecy ability icon; r1c3 Mirror of Dawn ability icon; r1c4 Prophecy of First Light ability icon; r1c5 Daybreak Prophet ultimate ability icon, golden ring
- Řádek 2: r2c1 ability icons inside a circle with double ring, bold single symbol per tile variant 1; r2c2 ability icons inside a circle with double ring, bold single symbol per tile variant 2; r2c3 ability icons inside a circle with double ring, bold single symbol per tile variant 3; r2c4 ability icons inside a circle with double ring, bold single symbol per tile variant 4; r2c5 ability icons inside a circle with double ring, bold single symbol per tile variant 5
- Řádek 3: r3c1 ability icons inside a circle with double ring, bold single symbol per tile variant 6; r3c2 ability icons inside a circle with double ring, bold single symbol per tile variant 7; r3c3 ability icons inside a circle with double ring, bold single symbol per tile variant 8; r3c4 ability icons inside a circle with double ring, bold single symbol per tile variant 9; r3c5 ability icons inside a circle with double ring, bold single symbol per tile variant 10
- Řádek 4: r4c1 ability icons inside a circle with double ring, bold single symbol per tile variant 11; r4c2 ability icons inside a circle with double ring, bold single symbol per tile variant 12; r4c3 ability icons inside a circle with double ring, bold single symbol per tile variant 13; r4c4 ability icons inside a circle with double ring, bold single symbol per tile variant 14; r4c5 ability icons inside a circle with double ring, bold single symbol per tile variant 15
- Řádek 5: r5c1 ability icons inside a circle with double ring, bold single symbol per tile variant 16; r5c2 ability icons inside a circle with double ring, bold single symbol per tile variant 17; r5c3 ability icons inside a circle with double ring, bold single symbol per tile variant 18; r5c4 ability icons inside a circle with double ring, bold single symbol per tile variant 19; r5c5 ability icons inside a circle with double ring, bold single symbol per tile variant 20

```text
Create one PNG sprite tileset sheet, exactly 5 rows x 5 columns = 25 tiles, each tile 256x256 px, whole sheet 1280x1280 px, transparent background, no outer border, no gaps between tiles, do not draw grid lines or frames. Subject: ability icons inside a circle with double ring, bold single symbol per tile. Style for every tile: clean pixel art, strong dark outline (#080D14), flat colors, one highlight from top-right, one deep shadow, Nocturne Relics palette (ink navy, ember gold #F2B84B, echo teal #43DCC2, arcane violet #A98AF4, sky #75B9F2, rose #EF7B91), readable at small size. All 25 subjects at the same scale, same outline thickness, same light direction, each centered in its tile with about 16 px inner padding, nothing touching tile edges. No text, no numbers, no labels, no logo, no watermark, no background scenery. Tiles in exact order, row by row:
Row 1: Omen ability icon; Solar Prophecy ability icon; Mirror of Dawn ability icon; Prophecy of First Light ability icon; Daybreak Prophet ultimate ability icon, golden ring.
Row 2: ability icons inside a circle with double ring, bold single symbol per tile variant 1; ability icons inside a circle with double ring, bold single symbol per tile variant 2; ability icons inside a circle with double ring, bold single symbol per tile variant 3; ability icons inside a circle with double ring, bold single symbol per tile variant 4; ability icons inside a circle with double ring, bold single symbol per tile variant 5.
Row 3: ability icons inside a circle with double ring, bold single symbol per tile variant 6; ability icons inside a circle with double ring, bold single symbol per tile variant 7; ability icons inside a circle with double ring, bold single symbol per tile variant 8; ability icons inside a circle with double ring, bold single symbol per tile variant 9; ability icons inside a circle with double ring, bold single symbol per tile variant 10.
Row 4: ability icons inside a circle with double ring, bold single symbol per tile variant 11; ability icons inside a circle with double ring, bold single symbol per tile variant 12; ability icons inside a circle with double ring, bold single symbol per tile variant 13; ability icons inside a circle with double ring, bold single symbol per tile variant 14; ability icons inside a circle with double ring, bold single symbol per tile variant 15.
Row 5: ability icons inside a circle with double ring, bold single symbol per tile variant 16; ability icons inside a circle with double ring, bold single symbol per tile variant 17; ability icons inside a circle with double ring, bold single symbol per tile variant 18; ability icons inside a circle with double ring, bold single symbol per tile variant 19; ability icons inside a circle with double ring, bold single symbol per tile variant 20.
```

### tileset-workshop-cores-01.png — Jádra dílny schopností

25 jader = přesně jeden tileset.

Dlaždice v pořadí řádků:

- Řádek 1: r1c1 Strike workshop core icon; r1c2 Projectile workshop core icon; r1c3 AoE Blast workshop core icon; r1c4 Beam workshop core icon; r1c5 Poison workshop core icon
- Řádek 2: r2c1 Bleed workshop core icon; r2c2 Burn workshop core icon; r2c3 Frost workshop core icon; r2c4 Stun workshop core icon; r2c5 Curse workshop core icon
- Řádek 3: r3c1 Weaken workshop core icon; r3c2 Vulnerability workshop core icon; r3c3 Execute workshop core icon; r3c4 Life Drain workshop core icon; r3c5 Heal workshop core icon
- Řádek 4: r4c1 Shield workshop core icon; r4c2 Attack Buff workshop core icon; r4c3 Click Buff workshop core icon; r4c4 Haste workshop core icon; r4c5 Summon Echo workshop core icon
- Řádek 5: r5c1 Chain workshop core icon; r5c2 Splash workshop core icon; r5c3 Knockback workshop core icon; r5c4 Sacrifice workshop core icon; r5c5 Echo Nova workshop core icon

```text
Create one PNG sprite tileset sheet, exactly 5 rows x 5 columns = 25 tiles, each tile 256x256 px, whole sheet 1280x1280 px, transparent background, no outer border, no gaps between tiles, do not draw grid lines or frames. Subject: workshop ability core icons inside a circle with double ring. Style for every tile: clean pixel art, strong dark outline (#080D14), flat colors, one highlight from top-right, one deep shadow, Nocturne Relics palette (ink navy, ember gold #F2B84B, echo teal #43DCC2, arcane violet #A98AF4, sky #75B9F2, rose #EF7B91), readable at small size. All 25 subjects at the same scale, same outline thickness, same light direction, each centered in its tile with about 16 px inner padding, nothing touching tile edges. No text, no numbers, no labels, no logo, no watermark, no background scenery. Tiles in exact order, row by row:
Row 1: Strike workshop core icon; Projectile workshop core icon; AoE Blast workshop core icon; Beam workshop core icon; Poison workshop core icon.
Row 2: Bleed workshop core icon; Burn workshop core icon; Frost workshop core icon; Stun workshop core icon; Curse workshop core icon.
Row 3: Weaken workshop core icon; Vulnerability workshop core icon; Execute workshop core icon; Life Drain workshop core icon; Heal workshop core icon.
Row 4: Shield workshop core icon; Attack Buff workshop core icon; Click Buff workshop core icon; Haste workshop core icon; Summon Echo workshop core icon.
Row 5: Chain workshop core icon; Splash workshop core icon; Knockback workshop core icon; Sacrifice workshop core icon; Echo Nova workshop core icon.
```

### tileset-workshop-mods-01.png — Komponenty dílny 1/2

Element/tvar/spouštěč/rider/riziko; doplňkové dlaždice jsou varianty elementů.

Dlaždice v pořadí řádků:

- Řádek 1: r1c1 Element: Physical workshop component icon; r1c2 Element: Fire workshop component icon; r1c3 Element: Frost workshop component icon; r1c4 Element: Venomous workshop component icon; r1c5 Element: Shadow workshop component icon
- Řádek 2: r2c1 Element: Holy workshop component icon; r2c2 Element: Arcane workshop component icon; r2c3 Element: Echo workshop component icon; r2c4 Shape/target: Single Hit workshop component icon; r2c5 Shape/target: Focused workshop component icon
- Řádek 3: r3c1 Shape/target: Twin workshop component icon; r3c2 Shape/target: Barrage workshop component icon; r3c3 Shape/target: Wide workshop component icon; r3c4 Shape/target: Swift workshop component icon; r3c5 Trigger: Instant workshop component icon
- Řádek 4: r4c1 Trigger: Echo Repeat workshop component icon; r4c2 Trigger: Combo Scaling workshop component icon; r4c3 Trigger: Boss Hunter workshop component icon; r4c4 Trigger: Guardian workshop component icon; r4c5 Trigger: Opener workshop component icon
- Řádek 5: r5c1 Rider: No Rider workshop component icon; r5c2 Rider: Burning Trail (DoT) workshop component icon; r5c3 Rider: Chilling Trail workshop component icon; r5c4 Rider: Exposure workshop component icon; r5c5 Rider: Dampening workshop component icon

```text
Create one PNG sprite tileset sheet, exactly 5 rows x 5 columns = 25 tiles, each tile 256x256 px, whole sheet 1280x1280 px, transparent background, no outer border, no gaps between tiles, do not draw grid lines or frames. Subject: small workshop component icons, single symbol per tile. Style for every tile: clean pixel art, strong dark outline (#080D14), flat colors, one highlight from top-right, one deep shadow, Nocturne Relics palette (ink navy, ember gold #F2B84B, echo teal #43DCC2, arcane violet #A98AF4, sky #75B9F2, rose #EF7B91), readable at small size. All 25 subjects at the same scale, same outline thickness, same light direction, each centered in its tile with about 16 px inner padding, nothing touching tile edges. No text, no numbers, no labels, no logo, no watermark, no background scenery. Tiles in exact order, row by row:
Row 1: Element: Physical workshop component icon; Element: Fire workshop component icon; Element: Frost workshop component icon; Element: Venomous workshop component icon; Element: Shadow workshop component icon.
Row 2: Element: Holy workshop component icon; Element: Arcane workshop component icon; Element: Echo workshop component icon; Shape/target: Single Hit workshop component icon; Shape/target: Focused workshop component icon.
Row 3: Shape/target: Twin workshop component icon; Shape/target: Barrage workshop component icon; Shape/target: Wide workshop component icon; Shape/target: Swift workshop component icon; Trigger: Instant workshop component icon.
Row 4: Trigger: Echo Repeat workshop component icon; Trigger: Combo Scaling workshop component icon; Trigger: Boss Hunter workshop component icon; Trigger: Guardian workshop component icon; Trigger: Opener workshop component icon.
Row 5: Rider: No Rider workshop component icon; Rider: Burning Trail (DoT) workshop component icon; Rider: Chilling Trail workshop component icon; Rider: Exposure workshop component icon; Rider: Dampening workshop component icon.
```

### tileset-workshop-mods-02.png — Komponenty dílny 2/2

Element/tvar/spouštěč/rider/riziko; doplňkové dlaždice jsou varianty elementů.

Dlaždice v pořadí řádků:

- Řádek 1: r1c1 Rider: Warding Trail workshop component icon; r1c2 Rider: Renewing Trail workshop component icon; r1c3 Rider: Furious Trail workshop component icon; r1c4 Rider: Hungry Trail workshop component icon; r1c5 Rider: Sparking Trail workshop component icon
- Řádek 2: r2c1 Rider: Temporal Trail workshop component icon; r2c2 Price/risk: No Risk workshop component icon; r2c3 Price/risk: Blood Price workshop component icon; r2c4 Price/risk: Long Cooldown workshop component icon; r2c5 Price/risk: Glass Cannon workshop component icon
- Řádek 3: r3c1 small workshop component icons, single symbol per tile variant 1; r3c2 small workshop component icons, single symbol per tile variant 2; r3c3 small workshop component icons, single symbol per tile variant 3; r3c4 small workshop component icons, single symbol per tile variant 4; r3c5 small workshop component icons, single symbol per tile variant 5
- Řádek 4: r4c1 small workshop component icons, single symbol per tile variant 6; r4c2 small workshop component icons, single symbol per tile variant 7; r4c3 small workshop component icons, single symbol per tile variant 8; r4c4 small workshop component icons, single symbol per tile variant 9; r4c5 small workshop component icons, single symbol per tile variant 10
- Řádek 5: r5c1 small workshop component icons, single symbol per tile variant 11; r5c2 small workshop component icons, single symbol per tile variant 12; r5c3 small workshop component icons, single symbol per tile variant 13; r5c4 small workshop component icons, single symbol per tile variant 14; r5c5 small workshop component icons, single symbol per tile variant 15

```text
Create one PNG sprite tileset sheet, exactly 5 rows x 5 columns = 25 tiles, each tile 256x256 px, whole sheet 1280x1280 px, transparent background, no outer border, no gaps between tiles, do not draw grid lines or frames. Subject: small workshop component icons, single symbol per tile. Style for every tile: clean pixel art, strong dark outline (#080D14), flat colors, one highlight from top-right, one deep shadow, Nocturne Relics palette (ink navy, ember gold #F2B84B, echo teal #43DCC2, arcane violet #A98AF4, sky #75B9F2, rose #EF7B91), readable at small size. All 25 subjects at the same scale, same outline thickness, same light direction, each centered in its tile with about 16 px inner padding, nothing touching tile edges. No text, no numbers, no labels, no logo, no watermark, no background scenery. Tiles in exact order, row by row:
Row 1: Rider: Warding Trail workshop component icon; Rider: Renewing Trail workshop component icon; Rider: Furious Trail workshop component icon; Rider: Hungry Trail workshop component icon; Rider: Sparking Trail workshop component icon.
Row 2: Rider: Temporal Trail workshop component icon; Price/risk: No Risk workshop component icon; Price/risk: Blood Price workshop component icon; Price/risk: Long Cooldown workshop component icon; Price/risk: Glass Cannon workshop component icon.
Row 3: small workshop component icons, single symbol per tile variant 1; small workshop component icons, single symbol per tile variant 2; small workshop component icons, single symbol per tile variant 3; small workshop component icons, single symbol per tile variant 4; small workshop component icons, single symbol per tile variant 5.
Row 4: small workshop component icons, single symbol per tile variant 6; small workshop component icons, single symbol per tile variant 7; small workshop component icons, single symbol per tile variant 8; small workshop component icons, single symbol per tile variant 9; small workshop component icons, single symbol per tile variant 10.
Row 5: small workshop component icons, single symbol per tile variant 11; small workshop component icons, single symbol per tile variant 12; small workshop component icons, single symbol per tile variant 13; small workshop component icons, single symbol per tile variant 14; small workshop component icons, single symbol per tile variant 15.
```

### tileset-ui-01.png — UI ikony – navigace a nástroje

Dotykový cíl min. 44×44 px řeší UI, ikona se zobrazuje 20–34 px.

Dlaždice v pořadí řádků:

- Řádek 1: r1c1 fight swords icon; r1c2 hero portrait icon; r1c3 echoes icon; r1c4 backpack icon; r1c5 constellation icon
- Řádek 2: r2c1 more menu icon; r2c2 world map icon; r2c3 chat icon; r2c4 editor pencil icon; r2c5 wiki book icon
- Řádek 3: r3c1 website globe icon; r3c2 settings gear icon; r3c3 sound on icon; r3c4 sound off icon; r3c5 music icon
- Řádek 4: r4c1 info i icon; r4c2 lock icon; r4c3 unlock icon; r4c4 check mark icon; r4c5 warning exclamation icon
- Řádek 5: r5c1 star icon; r5c2 trophy icon; r5c3 calendar icon; r5c4 clock icon; r5c5 heart icon

```text
Create one PNG sprite tileset sheet, exactly 5 rows x 5 columns = 25 tiles, each tile 256x256 px, whole sheet 1280x1280 px, transparent background, no outer border, no gaps between tiles, do not draw grid lines or frames. Subject: UI action icons, single bold symbol per tile, rounded-square friendly. Style for every tile: clean pixel art, strong dark outline (#080D14), flat colors, one highlight from top-right, one deep shadow, Nocturne Relics palette (ink navy, ember gold #F2B84B, echo teal #43DCC2, arcane violet #A98AF4, sky #75B9F2, rose #EF7B91), readable at small size. All 25 subjects at the same scale, same outline thickness, same light direction, each centered in its tile with about 16 px inner padding, nothing touching tile edges. No text, no numbers, no labels, no logo, no watermark, no background scenery. Tiles in exact order, row by row:
Row 1: fight swords icon; hero portrait icon; echoes icon; backpack icon; constellation icon.
Row 2: more menu icon; world map icon; chat icon; editor pencil icon; wiki book icon.
Row 3: website globe icon; settings gear icon; sound on icon; sound off icon; music icon.
Row 4: info i icon; lock icon; unlock icon; check mark icon; warning exclamation icon.
Row 5: star icon; trophy icon; calendar icon; clock icon; heart icon.
```

### tileset-actions-01.png — Akční tlačítka 1/3

Tón tlačítka podle funkce kreslí UI, asset je symbol.

Dlaždice v pořadí řádků:

- Řádek 1: r1c1 Attack action icon; r1c2 Cast ability action icon; r1c3 Ultimate action icon; r1c4 Upgrade action icon; r1c5 Upgrade weapon action icon
- Řádek 2: r2c1 Upgrade item action icon; r2c2 Upgrade ability action icon; r2c3 Equip action icon; r2c4 Unequip action icon; r2c5 Salvage action icon
- Řádek 3: r3c1 Sell action icon; r3c2 Salvage weaker action icon; r3c3 Reforge stats action icon; r3c4 Lock action icon; r3c5 Unlock action icon
- Řádek 4: r4c1 Merge gems action icon; r4c2 Equip best action icon; r4c3 Sort action icon; r4c4 Buy action icon; r4c5 Claim action icon
- Řádek 5: r5c1 Travel action icon; r5c2 Enter action icon; r5c3 Start action icon; r5c4 Practice action icon; r5c5 Prestige action icon

```text
Create one PNG sprite tileset sheet, exactly 5 rows x 5 columns = 25 tiles, each tile 256x256 px, whole sheet 1280x1280 px, transparent background, no outer border, no gaps between tiles, do not draw grid lines or frames. Subject: UI action button icons, single bold symbol per tile. Style for every tile: clean pixel art, strong dark outline (#080D14), flat colors, one highlight from top-right, one deep shadow, Nocturne Relics palette (ink navy, ember gold #F2B84B, echo teal #43DCC2, arcane violet #A98AF4, sky #75B9F2, rose #EF7B91), readable at small size. All 25 subjects at the same scale, same outline thickness, same light direction, each centered in its tile with about 16 px inner padding, nothing touching tile edges. No text, no numbers, no labels, no logo, no watermark, no background scenery. Tiles in exact order, row by row:
Row 1: Attack action icon; Cast ability action icon; Ultimate action icon; Upgrade action icon; Upgrade weapon action icon.
Row 2: Upgrade item action icon; Upgrade ability action icon; Equip action icon; Unequip action icon; Salvage action icon.
Row 3: Sell action icon; Salvage weaker action icon; Reforge stats action icon; Lock action icon; Unlock action icon.
Row 4: Merge gems action icon; Equip best action icon; Sort action icon; Buy action icon; Claim action icon.
Row 5: Travel action icon; Enter action icon; Start action icon; Practice action icon; Prestige action icon.
```

### tileset-actions-02.png — Akční tlačítka 2/3

Tón tlačítka podle funkce kreslí UI, asset je symbol.

Dlaždice v pořadí řádků:

- Řádek 1: r1c1 Eclipse action icon; r1c2 Daybreak action icon; r1c3 Send expedition action icon; r1c4 Claim expedition action icon; r1c5 Recall expedition action icon
- Řádek 2: r2c1 Hatch action icon; r2c2 Set active action icon; r2c3 Bench action icon; r2c4 Sacrifice action icon; r2c5 Respec action icon
- Řádek 3: r3c1 Reset progress action icon; r3c2 Confirm action icon; r3c3 Cancel action icon; r3c4 Close action icon; r3c5 Back action icon
- Řádek 4: r4c1 Next action icon; r4c2 Previous action icon; r4c3 Add action icon; r4c4 Duplicate action icon; r4c5 Delete action icon
- Řádek 5: r5c1 Import action icon; r5c2 Export action icon; r5c3 Download action icon; r5c4 Copy action icon; r5c5 Play action icon

```text
Create one PNG sprite tileset sheet, exactly 5 rows x 5 columns = 25 tiles, each tile 256x256 px, whole sheet 1280x1280 px, transparent background, no outer border, no gaps between tiles, do not draw grid lines or frames. Subject: UI action button icons, single bold symbol per tile. Style for every tile: clean pixel art, strong dark outline (#080D14), flat colors, one highlight from top-right, one deep shadow, Nocturne Relics palette (ink navy, ember gold #F2B84B, echo teal #43DCC2, arcane violet #A98AF4, sky #75B9F2, rose #EF7B91), readable at small size. All 25 subjects at the same scale, same outline thickness, same light direction, each centered in its tile with about 16 px inner padding, nothing touching tile edges. No text, no numbers, no labels, no logo, no watermark, no background scenery. Tiles in exact order, row by row:
Row 1: Eclipse action icon; Daybreak action icon; Send expedition action icon; Claim expedition action icon; Recall expedition action icon.
Row 2: Hatch action icon; Set active action icon; Bench action icon; Sacrifice action icon; Respec action icon.
Row 3: Reset progress action icon; Confirm action icon; Cancel action icon; Close action icon; Back action icon.
Row 4: Next action icon; Previous action icon; Add action icon; Duplicate action icon; Delete action icon.
Row 5: Import action icon; Export action icon; Download action icon; Copy action icon; Play action icon.
```

### tileset-actions-03.png — Akční tlačítka 3/3

Tón tlačítka podle funkce kreslí UI, asset je symbol.

Dlaždice v pořadí řádků:

- Řádek 1: r1c1 Stop action icon; r1c2 Open action icon; r1c3 Filter action icon; r1c4 Toggle action icon; r1c5 Randomize action icon
- Řádek 2: r2c1 Info action icon; r2c2 Forge action icon; r2c3 Forge protection action icon; r2c4 Craft action icon; r2c5 Create ability action icon
- Řádek 3: r3c1 Equip to slot action icon; r3c2 Dismantle ability action icon; r3c3 UI action button icons, single bold symbol per tile variant 1; r3c4 UI action button icons, single bold symbol per tile variant 2; r3c5 UI action button icons, single bold symbol per tile variant 3
- Řádek 4: r4c1 UI action button icons, single bold symbol per tile variant 4; r4c2 UI action button icons, single bold symbol per tile variant 5; r4c3 UI action button icons, single bold symbol per tile variant 6; r4c4 UI action button icons, single bold symbol per tile variant 7; r4c5 UI action button icons, single bold symbol per tile variant 8
- Řádek 5: r5c1 UI action button icons, single bold symbol per tile variant 9; r5c2 UI action button icons, single bold symbol per tile variant 10; r5c3 UI action button icons, single bold symbol per tile variant 11; r5c4 UI action button icons, single bold symbol per tile variant 12; r5c5 UI action button icons, single bold symbol per tile variant 13

```text
Create one PNG sprite tileset sheet, exactly 5 rows x 5 columns = 25 tiles, each tile 256x256 px, whole sheet 1280x1280 px, transparent background, no outer border, no gaps between tiles, do not draw grid lines or frames. Subject: UI action button icons, single bold symbol per tile. Style for every tile: clean pixel art, strong dark outline (#080D14), flat colors, one highlight from top-right, one deep shadow, Nocturne Relics palette (ink navy, ember gold #F2B84B, echo teal #43DCC2, arcane violet #A98AF4, sky #75B9F2, rose #EF7B91), readable at small size. All 25 subjects at the same scale, same outline thickness, same light direction, each centered in its tile with about 16 px inner padding, nothing touching tile edges. No text, no numbers, no labels, no logo, no watermark, no background scenery. Tiles in exact order, row by row:
Row 1: Stop action icon; Open action icon; Filter action icon; Toggle action icon; Randomize action icon.
Row 2: Info action icon; Forge action icon; Forge protection action icon; Craft action icon; Create ability action icon.
Row 3: Equip to slot action icon; Dismantle ability action icon; UI action button icons, single bold symbol per tile variant 1; UI action button icons, single bold symbol per tile variant 2; UI action button icons, single bold symbol per tile variant 3.
Row 4: UI action button icons, single bold symbol per tile variant 4; UI action button icons, single bold symbol per tile variant 5; UI action button icons, single bold symbol per tile variant 6; UI action button icons, single bold symbol per tile variant 7; UI action button icons, single bold symbol per tile variant 8.
Row 5: UI action button icons, single bold symbol per tile variant 9; UI action button icons, single bold symbol per tile variant 10; UI action button icons, single bold symbol per tile variant 11; UI action button icons, single bold symbol per tile variant 12; UI action button icons, single bold symbol per tile variant 13.
```

### tileset-stats-01.png — Statistiky hrdiny a požadavky

Stejná ikona v Hrdinovi, batohu, detailu i tooltipu.

Dlaždice v pořadí řádků:

- Řádek 1: r1c1 Strength statistic icon; r1c2 Dexterity statistic icon; r1c3 Intellect statistic icon; r1c4 Vitality statistic icon; r1c5 Luck statistic icon
- Řádek 2: r2c1 Damage statistic icon; r2c2 Crit chance statistic icon; r2c3 Crit damage statistic icon; r2c4 Attack speed statistic icon; r2c5 Tap power statistic icon
- Řádek 3: r3c1 Health (HP) statistic icon; r3c2 Defense statistic icon; r3c3 Resistance statistic icon; r3c4 Lifesteal statistic icon; r3c5 Regeneration statistic icon
- Řádek 4: r4c1 Shield statistic icon; r4c2 Cooldown reduction statistic icon; r4c3 Gold bonus statistic icon; r4c4 XP bonus statistic icon; r4c5 Loot chance statistic icon
- Řádek 5: r5c1 level requirement icon; r5c2 zone requirement icon; r5c3 prestige requirement icon; r5c4 kills requirement icon; r5c5 album requirement icon

```text
Create one PNG sprite tileset sheet, exactly 5 rows x 5 columns = 25 tiles, each tile 256x256 px, whole sheet 1280x1280 px, transparent background, no outer border, no gaps between tiles, do not draw grid lines or frames. Subject: hero statistic icons, single bold symbol per tile. Style for every tile: clean pixel art, strong dark outline (#080D14), flat colors, one highlight from top-right, one deep shadow, Nocturne Relics palette (ink navy, ember gold #F2B84B, echo teal #43DCC2, arcane violet #A98AF4, sky #75B9F2, rose #EF7B91), readable at small size. All 25 subjects at the same scale, same outline thickness, same light direction, each centered in its tile with about 16 px inner padding, nothing touching tile edges. No text, no numbers, no labels, no logo, no watermark, no background scenery. Tiles in exact order, row by row:
Row 1: Strength statistic icon; Dexterity statistic icon; Intellect statistic icon; Vitality statistic icon; Luck statistic icon.
Row 2: Damage statistic icon; Crit chance statistic icon; Crit damage statistic icon; Attack speed statistic icon; Tap power statistic icon.
Row 3: Health (HP) statistic icon; Defense statistic icon; Resistance statistic icon; Lifesteal statistic icon; Regeneration statistic icon.
Row 4: Shield statistic icon; Cooldown reduction statistic icon; Gold bonus statistic icon; XP bonus statistic icon; Loot chance statistic icon.
Row 5: level requirement icon; zone requirement icon; prestige requirement icon; kills requirement icon; album requirement icon.
```

### tileset-fx-01.png — FX efekty 1/3 (klíčové sprity)

Částice dál řídí parametry FX; dlaždice je klíčový sprite efektu.

Dlaždice v pořadí řádků:

- Řádek 1: r1c1 FX attack: Knight spell effect sprite; r1c2 FX attack: Hunter spell effect sprite; r1c3 FX attack: Mage spell effect sprite; r1c4 FX attack: Cleric spell effect sprite; r1c5 FX attack: Rogue spell effect sprite
- Řádek 2: r2c1 FX attack: Necromancer spell effect sprite; r2c2 FX attack: Echo Paladin spell effect sprite; r2c3 FX attack: Warlock spell effect sprite; r2c4 FX attack: Combo Bard spell effect sprite; r2c5 FX attack: Dawn Warden spell effect sprite
- Řádek 3: r3c1 FX attack: Daybreak Prophet spell effect sprite; r3c2 Sword slash spell effect sprite; r3c3 Axe chop spell effect sprite; r3c4 Staff bolt spell effect sprite; r3c5 Bow arrow spell effect sprite
- Řádek 4: r4c1 Dagger stab spell effect sprite; r4c2 Hammer smash spell effect sprite; r4c3 FX: Shield Slam spell effect sprite; r4c4 FX: Taunt spell effect sprite; r4c5 FX: Resolve spell effect sprite
- Řádek 5: r5c1 FX: Last Bastion spell effect sprite; r5c2 FX: Piercing Arrow spell effect sprite; r5c3 FX: Volley spell effect sprite; r5c4 FX: Snare spell effect sprite; r5c5 FX: Arrow Rain spell effect sprite

```text
Create one PNG sprite tileset sheet, exactly 5 rows x 5 columns = 25 tiles, each tile 256x256 px, whole sheet 1280x1280 px, transparent background, no outer border, no gaps between tiles, do not draw grid lines or frames. Subject: pixel art spell effect sprites, glowing center, transparent edges. Style for every tile: clean pixel art, strong dark outline (#080D14), flat colors, one highlight from top-right, one deep shadow, Nocturne Relics palette (ink navy, ember gold #F2B84B, echo teal #43DCC2, arcane violet #A98AF4, sky #75B9F2, rose #EF7B91), readable at small size. All 25 subjects at the same scale, same outline thickness, same light direction, each centered in its tile with about 16 px inner padding, nothing touching tile edges. No text, no numbers, no labels, no logo, no watermark, no background scenery. Tiles in exact order, row by row:
Row 1: FX attack: Knight spell effect sprite; FX attack: Hunter spell effect sprite; FX attack: Mage spell effect sprite; FX attack: Cleric spell effect sprite; FX attack: Rogue spell effect sprite.
Row 2: FX attack: Necromancer spell effect sprite; FX attack: Echo Paladin spell effect sprite; FX attack: Warlock spell effect sprite; FX attack: Combo Bard spell effect sprite; FX attack: Dawn Warden spell effect sprite.
Row 3: FX attack: Daybreak Prophet spell effect sprite; Sword slash spell effect sprite; Axe chop spell effect sprite; Staff bolt spell effect sprite; Bow arrow spell effect sprite.
Row 4: Dagger stab spell effect sprite; Hammer smash spell effect sprite; FX: Shield Slam spell effect sprite; FX: Taunt spell effect sprite; FX: Resolve spell effect sprite.
Row 5: FX: Last Bastion spell effect sprite; FX: Piercing Arrow spell effect sprite; FX: Volley spell effect sprite; FX: Snare spell effect sprite; FX: Arrow Rain spell effect sprite.
```

### tileset-fx-02.png — FX efekty 2/3 (klíčové sprity)

Částice dál řídí parametry FX; dlaždice je klíčový sprite efektu.

Dlaždice v pořadí řádků:

- Řádek 1: r1c1 FX: Fireball spell effect sprite; r1c2 FX: Ice Shard spell effect sprite; r1c3 FX: Arcane Wave spell effect sprite; r1c4 FX: Meteor spell effect sprite; r1c5 FX: Holy Strike spell effect sprite
- Řádek 2: r2c1 FX: Blessing spell effect sprite; r2c2 FX: Renewal spell effect sprite; r2c3 FX: Light Rebirth spell effect sprite; r2c4 FX: Sneak Cut spell effect sprite; r2c5 FX: Poison spell effect sprite
- Řádek 3: r3c1 FX: Shadow Step spell effect sprite; r3c2 FX: Thousand Cuts spell effect sprite; r3c3 FX: Rot Curse spell effect sprite; r3c4 FX: Life Drain spell effect sprite; r3c5 FX: Bone Spear spell effect sprite
- Řádek 4: r4c1 FX: Army of Dead spell effect sprite; r4c2 FX: Judgement spell effect sprite; r4c3 FX: Guard Aura spell effect sprite; r4c4 FX: Holy Hammer spell effect sprite; r4c5 FX: Dawnbreak spell effect sprite
- Řádek 5: r5c1 FX: Hell Bolt spell effect sprite; r5c2 FX: Sacrifice spell effect sprite; r5c3 FX: Chaos spell effect sprite; r5c4 FX: World's End spell effect sprite; r5c5 FX: Chord spell effect sprite

```text
Create one PNG sprite tileset sheet, exactly 5 rows x 5 columns = 25 tiles, each tile 256x256 px, whole sheet 1280x1280 px, transparent background, no outer border, no gaps between tiles, do not draw grid lines or frames. Subject: pixel art spell effect sprites, glowing center, transparent edges. Style for every tile: clean pixel art, strong dark outline (#080D14), flat colors, one highlight from top-right, one deep shadow, Nocturne Relics palette (ink navy, ember gold #F2B84B, echo teal #43DCC2, arcane violet #A98AF4, sky #75B9F2, rose #EF7B91), readable at small size. All 25 subjects at the same scale, same outline thickness, same light direction, each centered in its tile with about 16 px inner padding, nothing touching tile edges. No text, no numbers, no labels, no logo, no watermark, no background scenery. Tiles in exact order, row by row:
Row 1: FX: Fireball spell effect sprite; FX: Ice Shard spell effect sprite; FX: Arcane Wave spell effect sprite; FX: Meteor spell effect sprite; FX: Holy Strike spell effect sprite.
Row 2: FX: Blessing spell effect sprite; FX: Renewal spell effect sprite; FX: Light Rebirth spell effect sprite; FX: Sneak Cut spell effect sprite; FX: Poison spell effect sprite.
Row 3: FX: Shadow Step spell effect sprite; FX: Thousand Cuts spell effect sprite; FX: Rot Curse spell effect sprite; FX: Life Drain spell effect sprite; FX: Bone Spear spell effect sprite.
Row 4: FX: Army of Dead spell effect sprite; FX: Judgement spell effect sprite; FX: Guard Aura spell effect sprite; FX: Holy Hammer spell effect sprite; FX: Dawnbreak spell effect sprite.
Row 5: FX: Hell Bolt spell effect sprite; FX: Sacrifice spell effect sprite; FX: Chaos spell effect sprite; FX: World's End spell effect sprite; FX: Chord spell effect sprite.
```

### tileset-fx-03.png — FX efekty 3/3 (klíčové sprity)

Částice dál řídí parametry FX; dlaždice je klíčový sprite efektu.

Dlaždice v pořadí řádků:

- Řádek 1: r1c1 FX: Song of Courage spell effect sprite; r1c2 FX: Dissonance spell effect sprite; r1c3 FX: Echo Symphony spell effect sprite; r1c4 FX: Shield Ray spell effect sprite; r1c5 FX: Morning Watch spell effect sprite
- Řádek 2: r2c1 FX: Light of Hope spell effect sprite; r2c2 FX: Daybreak over the Battlefield spell effect sprite; r2c3 FX: Omen spell effect sprite; r2c4 FX: Solar Prophecy spell effect sprite; r2c5 FX: Mirror of Dawn spell effect sprite
- Řádek 3: r3c1 FX: Prophecy of First Light spell effect sprite; r3c2 FX ultimate: Knight spell effect sprite; r3c3 FX ultimate: Hunter spell effect sprite; r3c4 FX ultimate: Mage spell effect sprite; r3c5 FX ultimate: Cleric spell effect sprite
- Řádek 4: r4c1 FX ultimate: Rogue spell effect sprite; r4c2 FX ultimate: Necromancer spell effect sprite; r4c3 FX ultimate: Echo Paladin spell effect sprite; r4c4 FX ultimate: Warlock spell effect sprite; r4c5 FX ultimate: Combo Bard spell effect sprite
- Řádek 5: r5c1 FX ultimate: Dawn Warden spell effect sprite; r5c2 FX ultimate: Daybreak Prophet spell effect sprite; r5c3 Slime spit spell effect sprite; r5c4 Beast claws spell effect sprite; r5c5 Skeleton rusty sword spell effect sprite

```text
Create one PNG sprite tileset sheet, exactly 5 rows x 5 columns = 25 tiles, each tile 256x256 px, whole sheet 1280x1280 px, transparent background, no outer border, no gaps between tiles, do not draw grid lines or frames. Subject: pixel art spell effect sprites, glowing center, transparent edges. Style for every tile: clean pixel art, strong dark outline (#080D14), flat colors, one highlight from top-right, one deep shadow, Nocturne Relics palette (ink navy, ember gold #F2B84B, echo teal #43DCC2, arcane violet #A98AF4, sky #75B9F2, rose #EF7B91), readable at small size. All 25 subjects at the same scale, same outline thickness, same light direction, each centered in its tile with about 16 px inner padding, nothing touching tile edges. No text, no numbers, no labels, no logo, no watermark, no background scenery. Tiles in exact order, row by row:
Row 1: FX: Song of Courage spell effect sprite; FX: Dissonance spell effect sprite; FX: Echo Symphony spell effect sprite; FX: Shield Ray spell effect sprite; FX: Morning Watch spell effect sprite.
Row 2: FX: Light of Hope spell effect sprite; FX: Daybreak over the Battlefield spell effect sprite; FX: Omen spell effect sprite; FX: Solar Prophecy spell effect sprite; FX: Mirror of Dawn spell effect sprite.
Row 3: FX: Prophecy of First Light spell effect sprite; FX ultimate: Knight spell effect sprite; FX ultimate: Hunter spell effect sprite; FX ultimate: Mage spell effect sprite; FX ultimate: Cleric spell effect sprite.
Row 4: FX ultimate: Rogue spell effect sprite; FX ultimate: Necromancer spell effect sprite; FX ultimate: Echo Paladin spell effect sprite; FX ultimate: Warlock spell effect sprite; FX ultimate: Combo Bard spell effect sprite.
Row 5: FX ultimate: Dawn Warden spell effect sprite; FX ultimate: Daybreak Prophet spell effect sprite; Slime spit spell effect sprite; Beast claws spell effect sprite; Skeleton rusty sword spell effect sprite.
```

### tileset-sets-legendary-01.png — Sety, legendární zbraně, ozvěnové předměty

24 kusů setů + znak setu; legendární zbraně a ozvěnové předměty jsou v dalším tilesetu.

Dlaždice v pořadí řádků:

- Řádek 1: r1c1 Dawn Blade set piece; r1c2 First Light Armor set piece; r1c3 Daybreak Crown set piece; r1c4 Sun Pendant set piece; r1c5 Book of Echoes set piece
- Řádek 2: r2c1 Choir Robe set piece; r2c2 Combo Gloves set piece; r2c3 Ring of the First Echo set piece; r2c4 Lightning Bow set piece; r2c5 Thunder Gloves set piece
- Řádek 3: r3c1 Gale Boots set piece; r3c2 Storm Ring set piece; r3c3 Glacier Shield set piece; r3c4 Ice Queen Helm set piece; r3c5 Frost Carapace set piece
- Řádek 4: r4c1 Eternal Ice Boots set piece; r4c2 Ash Hammer set piece; r4c3 Miner's Hood set piece; r4c4 Furnace Claws set piece; r4c5 Ember Talisman set piece
- Řádek 5: r5c1 Constellation Staff set piece; r5c2 Void Robe set piece; r5c3 Star Band set piece; r5c4 Nova Pendant set piece; r5c5 set bonus emblem

```text
Create one PNG sprite tileset sheet, exactly 5 rows x 5 columns = 25 tiles, each tile 256x256 px, whole sheet 1280x1280 px, transparent background, no outer border, no gaps between tiles, do not draw grid lines or frames. Subject: legendary item icons, single item per tile, brighter detail. Style for every tile: clean pixel art, strong dark outline (#080D14), flat colors, one highlight from top-right, one deep shadow, Nocturne Relics palette (ink navy, ember gold #F2B84B, echo teal #43DCC2, arcane violet #A98AF4, sky #75B9F2, rose #EF7B91), readable at small size. All 25 subjects at the same scale, same outline thickness, same light direction, each centered in its tile with about 16 px inner padding, nothing touching tile edges. No text, no numbers, no labels, no logo, no watermark, no background scenery. Tiles in exact order, row by row:
Row 1: Dawn Blade set piece; First Light Armor set piece; Daybreak Crown set piece; Sun Pendant set piece; Book of Echoes set piece.
Row 2: Choir Robe set piece; Combo Gloves set piece; Ring of the First Echo set piece; Lightning Bow set piece; Thunder Gloves set piece.
Row 3: Gale Boots set piece; Storm Ring set piece; Glacier Shield set piece; Ice Queen Helm set piece; Frost Carapace set piece.
Row 4: Eternal Ice Boots set piece; Ash Hammer set piece; Miner's Hood set piece; Furnace Claws set piece; Ember Talisman set piece.
Row 5: Constellation Staff set piece; Void Robe set piece; Star Band set piece; Nova Pendant set piece; set bonus emblem.
```

### tileset-legendary-eggs-01.png — Legendární zbraně, vejce a tituly

Vejce podle zóny mazlíčka, tituly jako emblém.

Dlaždice v pořadí řádků:

- Řádek 1: r1c1 Daybreak – Blade of First Light legendary weapon; r1c2 Choir Bow legendary weapon; r1c3 Hammer of Combo legendary weapon; r1c4 Blade of Twelve Banners legendary weapon; r1c5 Staff of the Echo Wanderer legendary weapon
- Řádek 2: r2c1 Eclipse Dagger legendary weapon; r2c2 Echo Amplification echo item; r2c3 Tower Ward echo item; r2c4 Combo Surge echo item; r2c5 Shard Finder echo item
- Řádek 3: r3c1 Echo Vitality echo item; r3c2 Tower Bane echo item; r3c3 Sun Rabbit pet egg; r3c4 Little Shroom pet egg; r3c5 Desert Fox pet egg
- Řádek 4: r4c1 Ice Penguin pet egg; r4c2 Lava Salamander pet egg; r4c3 Swamp Frog pet egg; r4c4 Cloud Bird pet egg; r4c5 Crystal Bat pet egg
- Řádek 5: r5c1 Bone Cat pet egg; r5c2 Wyrmling pet egg; r5c3 Star Jellyfish pet egg; r5c4 Echo Wolf pet egg; r5c5 title emblem banner

```text
Create one PNG sprite tileset sheet, exactly 5 rows x 5 columns = 25 tiles, each tile 256x256 px, whole sheet 1280x1280 px, transparent background, no outer border, no gaps between tiles, do not draw grid lines or frames. Subject: legendary weapon, pet egg and title emblem icons, single item per tile. Style for every tile: clean pixel art, strong dark outline (#080D14), flat colors, one highlight from top-right, one deep shadow, Nocturne Relics palette (ink navy, ember gold #F2B84B, echo teal #43DCC2, arcane violet #A98AF4, sky #75B9F2, rose #EF7B91), readable at small size. All 25 subjects at the same scale, same outline thickness, same light direction, each centered in its tile with about 16 px inner padding, nothing touching tile edges. No text, no numbers, no labels, no logo, no watermark, no background scenery. Tiles in exact order, row by row:
Row 1: Daybreak – Blade of First Light legendary weapon; Choir Bow legendary weapon; Hammer of Combo legendary weapon; Blade of Twelve Banners legendary weapon; Staff of the Echo Wanderer legendary weapon.
Row 2: Eclipse Dagger legendary weapon; Echo Amplification echo item; Tower Ward echo item; Combo Surge echo item; Shard Finder echo item.
Row 3: Echo Vitality echo item; Tower Bane echo item; Sun Rabbit pet egg; Little Shroom pet egg; Desert Fox pet egg.
Row 4: Ice Penguin pet egg; Lava Salamander pet egg; Swamp Frog pet egg; Cloud Bird pet egg; Crystal Bat pet egg.
Row 5: Bone Cat pet egg; Wyrmling pet egg; Star Jellyfish pet egg; Echo Wolf pet egg; title emblem banner.
```

### tileset-locations-01.png — Lokace, mapa světa a prvky pozadí

Celá pozadí zón a mapa se generují samostatně 16:9, ne jako tileset.

Dlaždice v pořadí řádků:

- Řádek 1: r1c1 market stall icon; r1c2 echo tower icon; r1c3 forge anvil icon; r1c4 ability workshop icon; r1c5 crafting table icon
- Řádek 2: r2c1 expedition flag icon; r2c2 faction hall icon; r2c3 constellation shrine icon; r2c4 treasures vault icon; r2c5 world map path node
- Řádek 3: r3c1 locked zone node; r3c2 current zone marker; r3c3 boss gate icon; r3c4 elite marker icon; r3c5 mutation icon
- Řádek 4: r4c1 meadow background prop; r4c2 mushroom forest prop; r4c3 sand ruins prop; r4c4 ice cave prop; r4c5 lava mine prop
- Řádek 5: r5c1 swamp prop; r5c2 sky isle prop; r5c3 crystal depth prop; r5c4 undead field prop; r5c5 echo heart prop

```text
Create one PNG sprite tileset sheet, exactly 5 rows x 5 columns = 25 tiles, each tile 256x256 px, whole sheet 1280x1280 px, transparent background, no outer border, no gaps between tiles, do not draw grid lines or frames. Subject: small location and map element icons, single symbol per tile. Style for every tile: clean pixel art, strong dark outline (#080D14), flat colors, one highlight from top-right, one deep shadow, Nocturne Relics palette (ink navy, ember gold #F2B84B, echo teal #43DCC2, arcane violet #A98AF4, sky #75B9F2, rose #EF7B91), readable at small size. All 25 subjects at the same scale, same outline thickness, same light direction, each centered in its tile with about 16 px inner padding, nothing touching tile edges. No text, no numbers, no labels, no logo, no watermark, no background scenery. Tiles in exact order, row by row:
Row 1: market stall icon; echo tower icon; forge anvil icon; ability workshop icon; crafting table icon.
Row 2: expedition flag icon; faction hall icon; constellation shrine icon; treasures vault icon; world map path node.
Row 3: locked zone node; current zone marker; boss gate icon; elite marker icon; mutation icon.
Row 4: meadow background prop; mushroom forest prop; sand ruins prop; ice cave prop; lava mine prop.
Row 5: swamp prop; sky isle prop; crystal depth prop; undead field prop; echo heart prop.
```

### tileset-events-factions-01.png — Události, frakce a expedice

Znak frakce se používá v detailu zóny, síni frakce i mapě.

Dlaždice v pořadí řádků:

- Řádek 1: r1c1 Echo Market event emblem; r1c2 Elite Hunt event emblem; r1c3 Double Dust event emblem; r1c4 Echo Tournament event emblem; r1c5 Winter Solstice event emblem
- Řádek 2: r2c1 Spring Bloom event emblem; r2c2 Summer Festival event emblem; r2c3 Autumn Harvest event emblem; r2c4 Dawn Wardens faction emblem; r2c5 Shroom Circle faction emblem
- Řádek 3: r3c1 Ruin Diggers faction emblem; r3c2 Ice Smiths faction emblem; r3c3 Ash Miners faction emblem; r3c4 Swamp Seers faction emblem; r3c5 Sky Post faction emblem
- Řádek 4: r4c1 Crystal Singers faction emblem; r4c2 Silent Gravediggers faction emblem; r4c3 Dragon Riders faction emblem; r4c4 Star Cartographers faction emblem; r4c5 Choir of the First Echo faction emblem
- Řádek 5: r5c1 Dawn Meadows Survey expedition icon; r5c2 Mushroom Forest: Spore Harvest expedition icon; r5c3 Sand Ruins: Treasure Hunt expedition icon; r5c4 Crystal Depths: Mining expedition icon; r5c5 Dragonspine Ascent expedition icon

```text
Create one PNG sprite tileset sheet, exactly 5 rows x 5 columns = 25 tiles, each tile 256x256 px, whole sheet 1280x1280 px, transparent background, no outer border, no gaps between tiles, do not draw grid lines or frames. Subject: event, faction and expedition emblem icons, single symbol per tile. Style for every tile: clean pixel art, strong dark outline (#080D14), flat colors, one highlight from top-right, one deep shadow, Nocturne Relics palette (ink navy, ember gold #F2B84B, echo teal #43DCC2, arcane violet #A98AF4, sky #75B9F2, rose #EF7B91), readable at small size. All 25 subjects at the same scale, same outline thickness, same light direction, each centered in its tile with about 16 px inner padding, nothing touching tile edges. No text, no numbers, no labels, no logo, no watermark, no background scenery. Tiles in exact order, row by row:
Row 1: Echo Market event emblem; Elite Hunt event emblem; Double Dust event emblem; Echo Tournament event emblem; Winter Solstice event emblem.
Row 2: Spring Bloom event emblem; Summer Festival event emblem; Autumn Harvest event emblem; Dawn Wardens faction emblem; Shroom Circle faction emblem.
Row 3: Ruin Diggers faction emblem; Ice Smiths faction emblem; Ash Miners faction emblem; Swamp Seers faction emblem; Sky Post faction emblem.
Row 4: Crystal Singers faction emblem; Silent Gravediggers faction emblem; Dragon Riders faction emblem; Star Cartographers faction emblem; Choir of the First Echo faction emblem.
Row 5: Dawn Meadows Survey expedition icon; Mushroom Forest: Spore Harvest expedition icon; Sand Ruins: Treasure Hunt expedition icon; Crystal Depths: Mining expedition icon; Dragonspine Ascent expedition icon.
```

*Generováno z dat hry 2.9.0 – `bun scripts/generate-tileset-prompts.mjs`.*
