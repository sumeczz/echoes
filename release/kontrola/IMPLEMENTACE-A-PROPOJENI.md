# Implementace a propojení – kontrola 2.9.0

Generuje `scripts/check-implementation.mjs` (bun). Ověřuje, že
všechny vytvořené a dostupné prvky jsou do hry implementované a
systémy správně propojené: **data → engine → UI → editor → wiki → save**.

## Automatické kontroly (21/21 OK)

- ✅ **Combo Max Lv10 = 10 000 bodů** – prahy 0, 50, 150, 350, 750, 1500, 2750, 4500, 7000, 10000
- ✅ **Combo: povýšení prahy + strop 10 000** – Lv2 při 50 b., Lv10 při 10 000 b., přebytek se ořízne
- ✅ **Combo: grace 4 s, pak −5 bodů/s** – 750 b. → po grace+10 s 700 b. a Lv4; klepnutí idle nuluje
- ✅ **Combo: klesání jen aktivním časem (hlavní smyčka)** – App tick po activeTickDt; sanitize po načtení idle nuluje (žádný offline decay)
- ✅ **Combo: editor parametry (prahy, grace, rychlost)** – Balance: comboGraceSec/comboDecayPerSec; kategorie Combo levely 9 položek
- ✅ **Combo: save migrace v20 (level+postup → body)** – poměrný převod na nové prahy, katalog combo levelů obnoven
- ✅ **Schopnosti: žádná položka Škálování, krit jen výsledné %** – Zákeřný řez: řádky Poškození, Kritická šance, Cooldown, Doba sesílání, Cíl, Odhad DPS, Další úroveň +1; krit = 64,7 %
- ✅ **Schopnosti: pevné 4 dlaždice, vylepšení jen v detailu** – Poškození/Cooldown/Kritická šance/Efekt-Cíl; rozpad kritu pod (i)
- ✅ **Vzácnost: neutrální rámeček + drahokam/tečky + záře jen top** – Běžné 1 teč., Vzácné 2 teč., Epické 3 teč., Legendární 4 teč., Ozvěnové 5 teč.
- ✅ **Batoh: kapacita 64 v základu (editor) + bonus sloty** – Balance bagCapacity=64 + bagBonusSlots pro budoucí upgrady
- ✅ **Batoh: loot nad kapacitu nemizí (rozebrání / přetečení vzácných)** – běžný loot → prach+úlomky s hláškou; legendární/ozvěnové/setové přetečou
- ✅ **Batoh: 20 statistik mini vlevo + 8×8 kolonky vpravo** – výbava + HeroStatsMini vlevo, 64 slotů vpravo
- ✅ **Wiki grafy z enginu (XP/zóny/combo/ceny/šance)** – 6 grafů počítaných funkcemi enginu, zapojené ve wiki záložce
- ✅ **Save v21 (bagBonusSlots + obnova web katalogu)** – migrace v21, předměty se nikdy nemažou
- ✅ **Katalogy: každá kategorie čtená enginem/UI** – 58 kategorií, 1558 prvků
- ✅ **Panely: každý panel z typu Panel se vykresluje** – 31 panelů
- ✅ **Server akce: každá volaná klientem** – loadState, saveState, resetState, heartbeat, submitRecord, webStats, chatList, chatSend
- ✅ **UI vrstva: registr prvků + dvojí potvrzení uložení** – 36 explicitních + generované panely/měny/navigace/sloty, náhled + 2× potvrzení, save v22
- ✅ **Editor: jen pole s funkcí (měny pryč, mrtvá pole skrytá)** – currencies mimo editor, activeProgressOnly skrytý, per-item pole akcí, bez duplikace/mazání
- ✅ **Editor hodnoty napojené na engine (prestige/Zatmění/výzvy)** – Balance prestigeZone/eclipsePrestiges a čas výzvy čte engine
- ✅ **Dokumenty parametrů, assetů a tilesetů 5×5** – PARAMETRY-HRY + PREVOD-NA-FINALNI-ASSETY + TILESETY-PROMPTY v balíčku

## Katalogy prvků (data)

| Kategorie | Prvků | Čte engine/UI v | V editoru |
| --- | ---: | --- | --- |
| classes | 11 | game/website.tsx, game/data.ts, game/logic.ts | ano |
| abilities | 55 | game/website.tsx, game/website-export.ts, game/data.ts | ano |
| talents | 6 | game/data.ts, game/logic.ts, game/stat-sources.ts | ano |
| comboLevels | 9 | game/data.ts, game/logic.ts | ano |
| levelUpgrades | 6 | game/data.ts, game/logic.ts, game/stat-sources.ts | ano |
| clickTree | 28 | game/click-tree-panel.tsx, game/data.ts, game/logic.ts | ano |
| zones | 12 | game/website.tsx, game/website-export.ts, game/data.ts | ano |
| enemies | 96 | game/data.ts, game/world.tsx | ano |
| bosses | 12 | game/data.ts, game/logic.ts, game/world.tsx | ano |
| items | 42 | game/data.ts | ne* |
| affixes | 20 | game/data.ts | ano |
| heroStats | 20 | game/data.ts, game/logic.ts, game/stat-sources.ts | ano |
| rarities | 5 | game/data.ts, game/logic.ts | ano |
| loot | 12 | game/data.ts, game/logic.ts, game/stat-sources.ts | ano |
| constellation | 60 | game/data.ts, game/logic.ts, game/stat-sources.ts | ano |
| achievements | 126 | game/data.ts, game/logic.ts, game/panels.tsx | ano |
| currencies | 13 | game/data.ts, game/world.tsx, App.tsx | ne* |
| texts | 7 | game/data.ts | ne* |
| fx | 173 | game/data.ts, game/logic.ts | ano |
| balance | 35 | game/editor.tsx, game/data.ts, game/logic.ts | ano |
| towerBosses | 8 | game/data.ts, game/logic.ts, game/panels.tsx | ano |
| towerAffixes | 8 | game/data.ts, game/logic.ts, game/panels.tsx | ano |
| echoChallenges | 6 | game/data.ts, game/panels.tsx, game/logic.ts | ano |
| echoItems | 6 | game/data.ts | ne* |
| titles | 16 | game/data.ts | ne* |
| unlocks | 26 | game/data.ts, game/panels.tsx, App.tsx | ano |
| tutorial | 9 | game/data.ts, App.tsx | ne* |
| roadmap | 17 | game/release.tsx, game/website.tsx, game/data.ts | ne* |
| events | 8 | game/data.ts, game/stat-sources.ts, game/panels.tsx | ano |
| factions | 12 | game/data.ts, game/stat-sources.ts, game/world.tsx | ano |
| factionOffers | 4 | game/data.ts, game/panels.tsx, game/logic.ts | ano |
| pets | 12 | game/data.ts, game/stat-sources.ts, game/panels.tsx | ano |
| eggs | 12 | game/data.ts, game/panels.tsx, game/logic.ts | ano |
| dawnTree | 12 | game/dawn-panels.tsx, game/data.ts, game/logic.ts | ano |
| expeditions | 6 | game/dawn-panels.tsx, game/data.ts, game/logic.ts | ano |
| sets | 6 | game/data.ts, game/logic.ts, game/stat-sources.ts | ano |
| setPieces | 24 | game/data.ts, game/logic.ts, game/panels.tsx | ano |
| legendaryWeapons | 6 | game/data.ts, game/logic.ts, game/panels.tsx | ano |
| gems | 8 | game/data.ts | ne* |
| heroGenerator | 35 | game/data.ts | ne* |
| equipLayers | 10 | game/data.ts | ne* |
| classCombos | 48 | game/data.ts | ne* |
| weapons | 6 | game/data.ts | ne* |
| weaponProgression | 8 | game/data.ts | ne* |
| gemProgression | 10 | game/data.ts | ne* |
| music | 5 | game/data.ts | ano |
| sfx | 139 | game/data.ts | ano |
| web | 50 | game/website.tsx, game/website-export.ts, game/data.ts | ne* |
| records | 14 | game/website.tsx, game/website-export.ts, game/data.ts | ne* |
| assetRules | 71 | game/data.ts | ne* |
| abilityRules | 6 | game/editor.tsx, game/data.ts | ano |
| spawnRules | 12 | game/data.ts, game/logic.ts | ano |
| actionButtons | 65 | game/data.ts | ano |
| requirements | 22 | game/data.ts | ne* |
| abilityCores | 25 | game/data.ts, game/logic.ts | ano |
| abilityMods | 35 | game/data.ts, game/logic.ts | ano |
| craftRecipes | 30 | game/data.ts | ne* |
| forgeRules | 13 | game/data.ts | ne* |

\* Kategorie bez editoru jsou záměrně jen pro wiki/data (např.
gemy jako rodiny určuje engine); editovatelné prvky mají v editoru
jen pole, která engine reálně čte (2.6.0).

Celkem **1558 prvků** v 58 kategoriích.

## Systémy a jejich propojení

| Systém | Engine | UI | Editor | Wiki/dokument | Save |
| --- | --- | --- | --- | --- | --- |
| Aréna a boj (hrdina/ozvěny/mazlíček/nepřítel, nezávislé timery) | App.tsx tick + logic.derived | aréna, nameplate, buffy | balance, fx, sfx | sys-combat/wiki | heroHp, zone, killsInZone |
| Klepání + Combo Points + klesání | progression-defs + logic.tickComboDecay | spodní lišta, DPS pill, strom klikání | comboLevels, balance | sys-combo, combo levely | comboPoints, comboIdleSec, comboLevel |
| Schopnosti a ultimátka (55) | ability-defs + ability-stats | spodní lišta, detail, Hrdina, dílna | abilities, abilityRules | schopnosti + SEZNAM-SCHOPNOSTI | abilityLevels |
| Dílna schopností (jádra/mody/recepty) | workshop-defs + workshop-panel | panel Dílna, náhled kombinace | abilityCores, abilityMods, craftRecipes | dílna | workshop (essence, forged) |
| Strom klikání (28 uzlů, jiskry) | click-tree-defs | panel Strom klikání | clickTree, balance | strom klikání | clickTree |
| Předměty, batoh, výbava, drag&drop, vzácnost | logic genItem/equip + panels RarityMark | batoh, detail, drop plochy | items, affixes, rarities, sets, legendaryWeapons | předměty, vzácnosti | inventory, equipped, bagBonusSlots |
| Kovárna a crafting | logic forge/craft + workshop-panel | panel Kovárna/Crafting | forgeRules, craftRecipes | kovárna, crafting | inventory, materiály |
| Gemy a slučování, evoluce zbraně | hero-defs + logic mergeGems | batoh, detail zbraně | gems, gemProgression, weaponProgression | gemy, zbraně | equipped.gem/weapon |
| Třídy (11) ze zbraně+ gemu, tvorba postavy | hero-defs CLASS_COMBOS + character-generator | tvorba, Hrdina, aréna (vrstvy výbavy) | classes, classCombos, heroGenerator, equipLayers | třídy | classId, appearance |
| 20 statistik + zdroje | stats-defs + stat-sources + derived | Hrdina (sloupce, detail zdrojů) | heroStats | statistiky | odvozené, neukládají se |
| Talenty, vylepšení za zlato, trvalá vylepšení | logic + progression-defs | Hrdina (badge bodů) | talents, levelUpgrades | talenty | talents, upgrades, permanent |
| Zóny (12), nepřátelé, bossové, mutace, speciální | data ZONE_DEFS + logic spawn | aréna, detail zóny, mapa světa | zones, enemies, bosses, spawnRules | zóny, nepřátelé | zone, highestZone, killsInZone |
| Mapa světa a lokace | world.tsx | panel Mapa světa + horní tlačítko | zones, unlocks | mapa | zone |
| Cennosti (13 měn/materiálů) | world.tsx CurrencyDetail | horní panel cenností, panel Cennosti | currencies | měny | gold/dust/crystals/… |
| Obchod, tržiště, frakce a nabídky | logic shop/factions + panels/world | panely Obchod/Frakce/Tržiště | factions, factionOffers, currencies | frakce, obchod | gold, factionRep |
| Ozvěny družiny + expedice | logic echoes/expeditions | aréna, panely Ozvěny/Expedice | expeditions, echoItems | ozvěny, expedice | echoes, expeditions |
| Mazlíčci a vejce | living-defs + logic pets | aréna, panel Mazlíčci | pets, eggs | mazlíčci | pets, eggs, activePet |
| Souhvězdí (60 uzlů) | logic constellation | panel Souhvězdí | constellation | souhvězdí | constellation, shards |
| Prestige / Zatmění / Rozbřesk + strom úsvitu | logic prestige/eclipse/daybreak | panely Prestige/Rozbřesk | balance, dawnTree | prestige vrstvy | prestiges, eclipses, dawnbreaks, dawnTree |
| Věž ozvěn, výzvy, denní výzva, události | logic tower/challenge/daily/events | horní herní pruh, síně | towerBosses, towerAffixes, echoChallenges, events | věž, události | tower, daily, eventState |
| Achievementy, tituly, album | logic achievements + panels | panely Achievementy/Tituly | achievements, titles | achievementy | achievements, titles, album |
| Tutoriál a odemykání | tutorial-defs + unlocks | tutoriálové kroky, zámky s podmínkou | tutorial, unlocks | návod | odvozené z postupu |
| Editor + Editor mód + asset override | editor.tsx (klik na prvek) | horní tlačítko Editor, katalog | všechny kategorie s reálnými poli | editor | catalogs, assetOverrides |
| Web hry, wiki, rekordy, online | website.tsx + wiki-graphs + server webStats/heartbeat | horní Wiki/Web, záložky | web, records | wiki (sama) | records + server presence/records |
| Online chat | chat.tsx + server chatList/chatSend | horní tlačítko Chat, popup | — (server tabulka chat_messages) | chat | server DB, ne save |
| Zvuky a hudba (139 SFX + 5 skladeb) | audio-defs + audio.ts | nastavení, FX vrstva | sfx, music | SEZNAM-ZVUKU | settings |
| FX a shader arény | fx-defs + fx.tsx + arena-shader | aréna | fx, assetRules | efekty | settings.fx* |
| Save (server + localStorage záloha standalone) | backend.ts + server loadState/saveState | automatické ukládání, pokračování | — | uložení | celý GameState v21 |

## Panely UI

`hero`, `echoes`, `bag`, `constellation`, `more`, `zones`, `daily`, `achievements`, `album`, `settings`, `stats`, `editor`, `prestige`, `eclipse`, `tower`, `release`, `changelog`, `shop`, `roadmap`, `events`, `factions`, `pets`, `daybreak`, `expeditions`, `web`, `clickTree`, `workshop`, `forge`, `craft`, `currencies`, `worldmap` – každý se vykresluje
v `App.tsx` (kontrola výše).

## Server akce

`loadState`, `saveState`, `resetState`, `heartbeat`, `submitRecord`, `webStats`, `chatList`, `chatSend` – každá volaná klientem
přes `api.*` (kontrola výše). Tabulky: saves, presence, records,
chat_messages (migrace 0001–0004).

## Novinky 2.8.0 v propojení

- **Batoh**: `logic.bagCapacity/addItemToBag` (základ 64 z editoru
  Balance + `bagBonusSlots` pro budoucí upgrady) → všechny zdroje
  lootu (zóna, věž, obchod, frakce, crafting, expedice) → batoh
  8×8 vpravo, výbava + 20 statistik mini (`HeroStatsMini`) vlevo
  → save v21. Plný batoh: běžný loot se rozebere na prach+úlomky
  s hláškou, vzácné kusy přetečou nad kapacitu a nikdy nemizí.
- **Wiki grafy**: `wiki-graphs.tsx` počítá grafy funkcemi enginu
  (`xpForLevel`, `enemyStats`, `COMBO_THRESHOLDS`,
  `abilityUpgradeCost`, šance lootu a craftingu) → záložka wiki
  v `website.tsx`; web texty aktualizované (combo decay, mapa,
  chat, editor mód, cennosti, vzácnost, horní panely, batoh).

## Novinky 2.7.0 v propojení

- **Popis schopností**: `ability-defs.abilityStats` (jedna hodnota
  na řádek, bez Škálování) → `ability-stats` (pevné 4 dlaždice,
  `abilityInfoBody` pod (i)) → hover/detail/dílna/výběr třídy.
  Pravidla v `pravidla/PRAVIDLA-TEXTU-A-LAYOUTU.md` §11.
- **Combo Points**: `progression-defs` (prahy do 10 000, grace 4 s,
  decay 5 bodů/s) → `logic.tickComboDecay` z hlavní smyčky App
  (jen aktivní čas) → UI body + stav klesání → editor (Combo levely
  + Balance) → wiki sys-combo → save v20 s migrací.
- **Horní panely**: cennosti (klik → detail) + UI skupina
  Mapa/Chat/Editor/Wiki/Web; Wiki otevírá `WebsitePanel` rovnou
  na záložce wiki (`initialTab`); herní pruh zóny samostatně.
- **Vzácnost**: `panels.RarityMark/rarityGlow` v batohu, výbavě,
  detailu i při tažení; paprsek lootu v aréně podle vzácnosti;
  legenda v detailu pod (i), katalogu rarities a wiki.

## Nalezené mezery / poctivé poznámky

- Kategorie označené „ne*“ v editoru nejsou mezera, ale záměr
  (2.6.0: jen reálně konfigurovatelné prvky); jejich data dál
  řídí engine a wiki.
- Chat a rekordy fungují jen v online prostoru; standalone
  balíček ukazuje vysvětlující offline stav (žádní falešní hráči).
- Reálný telefon (dotyk, FPS, dlouhý stisk) není ověřený –
  kontrola běží nad kódem a auditními screenshoty.

