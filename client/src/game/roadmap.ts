// Plán vývoje (0.5.0 → 1.0.0 a dál): viditelný ve hře (Více → Plán vývoje,
// web hry → Verze a plán)
// i jako soubor PLAN-1.0.md v kořenu projektu a v balíčku pro itch.io.
// Položky jdou přepsat v editoru (kategorie Plán do 1.0; hodnota = stav:
// 0 plánováno, 1 aktuální, 2 hotovo).

export type RoadmapStatus = "done" | "current" | "planned";

export interface RoadmapEntry {
  version: string;
  status: RoadmapStatus;
  titleCs: string;
  titleEn: string;
  itemsCs: string[];
  itemsEn: string[];
}

export const ROADMAP: RoadmapEntry[] = [
  {
    version: "0.5.0", status: "done",
    titleCs: "Tutoriál, postupné odemykání a plán do 1.0",
    titleEn: "Tutorial, gradual unlocks and the plan to 1.0",
    itemsCs: [
      "Interaktivní tutoriál skutečnou hrou: zvýraznění prvku, úkol, pokračování po splnění, přeskočitelný a znovu spustitelný z nastavení.",
      "Postupné odemykání všech prvků podle úrovně, zóny a prestige; zamčené prvky jako ikona se zámkem a podmínkou v detailu, odemčení oznámené popupem.",
      "Plán do verze 1.0 ve hře (Více → Plán) i jako soubor PLAN-1.0.md.",
      "Editor rozšířen o kategorie Odemykání, Tutoriál a Plán do 1.0.",
    ],
    itemsEn: [
      "Interactive tutorial through the real game: highlighted element, a task, advance on completion, skippable and replayable from settings.",
      "Gradual unlocking of every element by level, zone and prestige; locked elements as a lock icon with the condition in details, unlocks announced by a popup.",
      "The plan to version 1.0 in game (More → Plan) and as the PLAN-1.0.md file.",
      "Editor extended with Unlocks, Tutorial and Plan to 1.0 categories.",
    ],
  },
  {
    version: "0.6.0", status: "done",
    titleCs: "Fáze B: Živý svět",
    titleEn: "Phase B: Living World",
    itemsCs: [
      "Kalendář událostí: týdenní rotace (trh, lov elit, dvojnásobný prach, turnaj ozvěn) a sezónní událost, týdenní cíl s odměnou, navázané na denní výzvu a týdenní affixy věže.",
      "Frakce zón: reputace a hodnosti u frakcí všech 12 zón, bonus v zóně, frakční obchod a speciální loot od bosse.",
      "Mazlíčci: 12 mazlíčků z vajec, společník po boku družiny s vlastním útočným timerem, FX efektem, pasivním bonusem a vylepšováním prachem.",
      "Nové prvky v editoru včetně grafických assetů a postupného odemykání; balanc ověřený simulací.",
    ],
    itemsEn: [
      "Event calendar: weekly rotation (market, elite hunt, double dust, echo tournament) and a seasonal event, a weekly goal with a reward, tied to the daily challenge and weekly tower affixes.",
      "Zone factions: reputation and ranks with all 12 zone factions, a zone bonus, faction shops and special boss loot.",
      "Pets: 12 pets from eggs, a companion beside the party with its own attack timer, FX effect, passive bonus and dust upgrades.",
      "New elements in the editor including graphic assets and gradual unlocking; balance verified by simulation.",
    ],
  },
  {
    version: "0.7.0", status: "done",
    titleCs: "Fáze C: Rozbřesk",
    titleEn: "Phase C: Daybreak",
    itemsCs: [
      "Třetí prestige vrstva Rozbřesk nad Zatměním: reset slunečních jader, souhvězdí a střepů za úsvitné krystaly, strom úsvitu (3 větve × 4 uzly) s trvalými bonusy.",
      "Expedice ozvěn: 6 časovaných výprav (5 min až 12 h aktivního hraní) mimo hlavní boj, odměny podle síly a složení rolí družiny; mimo hru jejich čas stojí.",
      "6 setů výbavy po 4 kusech s bonusy za 2 a 4 kusy a 6 legendárních zbraní s vlastní misí a unikátním efektem; album rozšířené o sety a legendy.",
      "2 nové třídy Rozbřesku (Strážce úsvitu, Prorok rozbřesku) se schopnostmi a vlastními FX efekty, vše v editoru a s postupným odemykáním.",
    ],
    itemsEn: [
      "The third prestige layer, Daybreak, above Eclipse: reset solar cores, constellation and shards for dawn crystals, plus the Dawn Tree (3 branches × 4 nodes) with permanent bonuses.",
      "Echo expeditions: 6 timed ventures (5 min to 12 h of active play) outside the main fight, rewards by party power and role composition; their clock pauses away from the game.",
      "6 item sets of 4 pieces with 2- and 4-piece bonuses and 6 legendary weapons with their own missions and unique effects; album extended with sets and legends.",
      "2 new Daybreak classes (Dawn Warden, Daybreak Prophet) with abilities and their own FX effects, all in the editor with gradual unlocking.",
    ],
  },
  {
    version: "0.8.0", status: "done",
    titleCs: "Nový grafický balík, generátor postavy a třída podle zbraně a gemu",
    titleEn: "New graphics pack, character generator and class by weapon and gem",
    itemsCs: [
      "Nový grafický balík celé hry: jednotný moderní pixel art, assety 96–128 px, zbraně rozeznatelné podle druhu i rarity, bohatší pozadí zón.",
      "Generátor základní postavy (tělo, pleť, vlasy, obličej, oděv) a veškerý equip vykreslený vrstvami podle aktuálního lootu na těle.",
      "Třídu určuje zbraň + gem v ní + sada schopností: 8 rodin gemů, 48 kombinací, stávající třídy jako kanonické kombinace.",
      "Každý druh zbraně má vlastní druh útoku a FX efekty včetně kritických; progrese zbraní a gemů (úrovně, evoluce, sokety, slučování, mistrovství), vše v editoru.",
      "Endgame a hloubka (nové zóny, boss mechaniky, hardcore milníky) se přesouvá do ladění před vydáním podle playtestu.",
    ],
    itemsEn: [
      "A new graphics pack for the whole game: unified modern pixel art, 96–128 px assets, weapons recognizable by type and rarity, richer zone backgrounds.",
      "A base character generator (body, skin, hair, face, outfit) and all gear drawn in layers from your current loot on the body.",
      "Class set by weapon + its gem + ability set: 8 gem families, 48 combos, existing classes as canonical combos.",
      "Every weapon type has its own attack kind and FX effects including crits; weapon and gem progression (levels, evolution, sockets, merging, mastery), all in the editor.",
      "Endgame and depth (new zones, boss mechanics, hardcore milestones) moves into pre-release tuning based on playtesting.",
    ],
  },
  {
    version: "0.9.0", status: "done",
    titleCs: "Playtest a zvuk",
    titleEn: "Playtest and sound",
    itemsCs: [
      "Balance celé hry ověřená simulací průchodu (aktivní, idle, hardcore, věž, výzvy, ekonomika): zmírněný skok Věže ozvěn a výzev ozvěn, méně spikové elity a bossové, tvrdší hardcore, dražší pozdní vylepšení a víc prachu z rozebírání.",
      "Původní hudba a zvukové efekty syntetizované ve hře (bez souborů, hraje i offline v itch.io balíčku): 5 skladeb podle stavu hry (menu, zóna, boss, věž, Rozbřesk), vlastní zvuk každé zbraně, schopnosti, lootu, UI a prestige; vypnutí a hlasitosti v nastavení, klávesy N a V.",
      "Editor zvuku: kategorie Hudba a Zvukové efekty (celkem 43 kategorií) s náhledem přehrání přímo v editoru; změny tempa, tónu, frekvence i trvání zní hned ve hře.",
      "UI audit všech obrazovek v češtině i angličtině na šířce 390 px, přístupnost (vyšší kontrast, fokus klávesnice, ovládání klávesnicí) a výkon: cache spritů, pooling FX instancí i hlasů zvuku pro 60 fps na mobilu.",
      "Nový balíček pro itch.io ve verzi 0.9.0; postup se zachovává migrací.",
    ],
    itemsEn: [
      "Whole-game balance verified by run simulation (active, idle, hardcore, tower, challenges, economy): a softer Echo Tower and echo-challenge cliff, less spiky elites and bosses, harder hardcore, pricier late upgrades and more dust from salvaging.",
      "Original music and sound effects synthesized in game (no files, plays offline in the itch.io package too): 5 tracks by game state (menu, zone, boss, tower, Daybreak), a unique sound for every weapon, ability, loot, UI action and prestige; toggles and volumes in settings, N and V keys.",
      "Sound editor: Music and Sound effects categories (43 categories in total) with playback preview right in the editor; tempo, root note, frequency and duration changes sound in game immediately.",
      "UI audit of every screen in Czech and English at 390 px width, accessibility (higher contrast, keyboard focus, keyboard controls) and performance: sprite cache, FX instance and audio voice pooling for 60 fps on mobile.",
      "New itch.io package at version 0.9.0; progress is preserved by migration.",
    ],
  },
  {
    version: "1.0.0", status: "done",
    titleCs: "Vydání – web hry s wiki, online hráči a rekordy",
    titleEn: "Release – game website with wiki, online players and records",
    itemsCs: [
      "Finální balanc a obsah: všechny fáze A–C, tutoriál a odemykání doladěné podle playtestu a simulace.",
      "Oficiální webová stránka hry (Více → Web a wiki): detailní přehled všech funkcí, podrobná wiki všech prvků s vyhledáváním a návody; samostatný HTML balíček webu pro sumecz.online.",
      "Živý ukazatel online hráčů, rekordy hráče (věž, zóna, úroveň, prestige, čas…) a žebříčky na webu hry; cover art a texty pro itch.io, balíček 1.0.0.",
      "Kompatibilita uloženého postupu: save z 0.x verzí se převede bez ztráty postupu. Závěrečné QA na mobilu i PC.",
    ],
    itemsEn: [
      "Final balance and content: all phases A–C, tutorial and unlocks tuned from playtesting and simulation.",
      "The official game website (More → Website & wiki): a detailed overview of every feature, a searchable wiki of all elements and guides; a standalone HTML website package for sumecz.online.",
      "A live online-players indicator, player records (tower, zone, level, prestiges, time…) and leaderboards on the game website; cover art and texts for itch.io, package 1.0.0.",
      "Save compatibility: saves from 0.x versions convert without losing progress. Final QA on mobile and PC.",
    ],
  },
  {
    version: "1.0.2", status: "done",
    titleCs: "Dopad a ozvěna",
    titleEn: "Impact and Echo",
    itemsCs: [
      "Společná časová osa útoku: nápřah, let, dopad a doznění; poškození, číslo, hit-flash, částice i zvuk přesně v okamžiku dopadu bez změny DPS.",
      "Telegrafy těžkých útoků, boss intro, hitstop a otřes s nastavením, ghost HP, varování při nízkých životech a živá aréna s loot paprsky.",
      "Parametrické zvukové podpisy schopností, nepřátel, bossů, mazlíčků a legendárních zbraní, stereo, echo delay, ambient a dynamická hudba se skutečným crossfadem.",
      "Editor FX parametrů včetně funkčního přidání, duplikace a mazání; intenzita efektů a reduced motion v nastavení.",
    ],
    itemsEn: [
      "A shared attack timeline: windup, travel, impact and afterglow; damage, number, hit-flash, particles and sound exactly at impact with no DPS change.",
      "Heavy-attack telegraphs, boss intros, hitstop and screen shake settings, ghost HP, low-health warnings and a living arena with loot beams.",
      "Parametric sound signatures for abilities, enemies, bosses, pets and legendary weapons, stereo, echo delay, ambience and dynamic music with a real crossfade.",
      "FX parameter editing with working add, duplicate and delete; effect intensity and reduced motion in settings.",
    ],
  },
  {
    version: "1.0.3", status: "done",
    titleCs: "Jen aktivní hra",
    titleEn: "Active play only",
    itemsCs: [
      "Offline progres úplně odstraněný: progres vzniká jen při zapnuté a aktivní hře v popředí, po zavření nebo skrytí se herní čas zastaví a nic se nedopočítává.",
      "Expedice ozvěn, denní výzva, výzvy ozvěn i cooldowny běží jen na aktivní čas; uložený postup se migruje bez ztráty.",
    ],
    itemsEn: [
      "Offline progress fully removed: progress comes only from the open, active game in the foreground; closing or hiding it stops the game clock with no catch-up.",
      "Echo expeditions, the daily challenge, echo challenges and cooldowns run on active time only; saved progress migrates without loss.",
    ],
  },
  {
    version: "1.1.0", status: "done",
    titleCs: "Combo klikání, trvalá vylepšení a úplný web s wiki",
    titleEn: "Combo tapping, permanent upgrades and the complete website with wiki",
    itemsCs: [
      "Kruh kolem nepřítele a nabíjení ultimátky klikáním jsou odstraněné; ultimátka běží jen na vlastním cooldownu.",
      "Combo klikání: klepnutí dává malé poškození a plní combo bar; při 100 % roste násobič ×2, ×3 … až ×10 na combo Lv 10, další level vyžaduje dvojnásobek klepnutí.",
      "Každý level-up dá 1 bod trvalého vylepšení postavy; body i zvolené bonusy přežijí prestige, Zatmění i Rozbřesk a existující hráči je dostali zpětně.",
      "Úplný web a wiki ve hře: průvodce Jak hrát od prvního spuštění po endgame a detail každého prvku a systému (co dělá, jak funguje, získání, čísla, synergie).",
      "Editor má 47 kategorií včetně combo levelů a trvalých vylepšení; žádný offline progres dál platí.",
    ],
    itemsEn: [
      "The ring around the enemy and tap-charging the ultimate are removed; the ultimate runs only on its own cooldown.",
      "Combo tapping: taps deal small damage and fill the combo bar; at 100% the multiplier grows ×2, ×3 … up to ×10 at combo Lv 10, and each next level needs twice as many taps.",
      "Every level-up grants 1 permanent character upgrade point; points and chosen bonuses survive prestige, Eclipse and Daybreak, and existing players received them retroactively.",
      "The complete in-game website and wiki: a How to play guide from first start to endgame and a detail for every element and system (what it does, how it works, obtaining, numbers, synergies).",
      "The editor has 47 categories including combo levels and permanent upgrades; no offline progress still applies.",
    ],
  },
  {
    version: "1.2.0", status: "done",
    titleCs: "Schopnosti se statistikami, strom klikání, popisky a UI efekty",
    titleEn: "Abilities with statistics, Click Tree, nameplates and UI effects",
    itemsCs: [
      "Audit všech schopností a ultimátek: každá má vlastní násobek, cooldown a efekt podle jména (DoT, slow, stun, zranitelnost, oslabení, štít, léčení, buffy, lifesteal, poprava, combo, refund cooldownů, oběť); skryté plošné léčení a falešný krit ultimátky jsou pryč.",
      "Popisek každé schopnosti ukazuje aktuální poškození s vybavením, základ a škálování, krit, cooldown, dobu sesílání, cíl, efekt a trvání, odhad DPS a další úroveň – v aréně, panelu Hrdiny, výběru třídy, detailu ozvěny, editoru i wiki, čísla generovaná z dat enginu.",
      "Nový strom vylepšení klikání: 7 větví, 28 uzlů, 88 úrovní za jiskry ozvěn z aktivního klepání (1 za 20 klepnutí, 5× combo level za povýšení), respec za −10 %, strom přežije prestige vrstvy a žádný offline progres.",
      "Popisky nad postavami: HP aktuální/maximální a zbývající attack cooldown v sekundách u hrdiny, ozvěn, nepřítele i mazlíčka; vypínatelné v nastavení, velikost a průhlednost v editoru.",
      "Vylepšené UI efekty: přechody panelů a detailů, hover/tap odezva, zvýraznění výběru, pulzování připravených schopností, pop uzlů stromu, čipy aktivních efektů; respektují omezený pohyb.",
      "Editor má 48 kategorií včetně stromu klikání a parametrů efektů schopností; web a wiki aktualizované, save migrace v14 bez ztráty progresu a se zpětnými jiskrami.",
    ],
    itemsEn: [
      "Audit of every ability and ultimate: each has its own multiplier, cooldown and effect matching its name (DoT, slow, stun, vulnerability, weaken, shield, healing, buffs, lifesteal, execute, combo, cooldown refund, sacrifice); the hidden blanket heal and fake ultimate crit are gone.",
      "Every ability tooltip shows current damage with gear, base and scaling, crit, cooldown, cast time, target, effect and duration, estimated DPS and the next level – in the arena, Hero panel, class pick, echo detail, editor and wiki, numbers generated from engine data.",
      "New Click Upgrade Tree: 7 branches, 28 nodes, 88 levels for echo sparks from active tapping (1 per 20 taps, 5× combo level per level-up), respec at −10%, the tree survives prestige layers and no offline progress.",
      "Nameplates above fighters: current/maximum HP and remaining attack cooldown in seconds for hero, echoes, enemy and pet; toggleable in settings, size and opacity in the editor.",
      "Improved UI effects: panel and detail transitions, hover/tap feedback, selection highlighting, ready-ability pulsing, tree-node pops, active-effect chips; reduced motion respected.",
      "The editor has 48 categories including the Click Tree and ability effect parameters; website and wiki updated, save migration v14 without progress loss and with retroactive sparks.",
    ],
  },
  {
    version: "1.3.0", status: "done",
    titleCs: "Pravidla království",
    titleEn: "Rules of the Kingdom",
    itemsCs: [
      "Grafický manuál: přesná definice každého typu assetu (rozměr, paleta, obrys, rámeček, silueta, šablona generování) a barevné kódování UI/předmětů/HUD tvarem rámečku napříč hrou.",
      "Pravidla schopností: rozpočty slotů a ultimátky, stropy efektů, validátor v editoru; všech 55 schopností a ultimátek vyhovuje.",
      "Pravidla spawnování podle zón: vlastní složení a charakter každé zóny, elity, bossové, mutace a speciální nepřátelé (zlatý, pancéřovaný, rychlý, ozvěnový) řízené daty editoru.",
      "Editor má 51 kategorií včetně pravidel assetů, schopností a spawnování; web a wiki mají kapitoly pravidel, save migrace v15 bez ztráty progresu.",
    ],
    itemsEn: [
      "Graphics manual: an exact definition for every asset type (size, palette, outline, frame, silhouette, generation template) and UI/item/HUD colour coding by frame shape across the game.",
      "Ability rules: slot and ultimate budgets, effect caps, an editor validator; all 55 abilities and ultimates comply.",
      "Zone spawn rules: each zone's own composition and character, elites, bosses, mutations and special enemies (golden, armored, swift, echo-touched) driven by editor data.",
      "The editor has 51 categories including asset, ability and spawn rules; website and wiki gain rules chapters, save migration v15 without progress loss.",
    ],
  },
  {
    version: "1.4.0", status: "done",
    titleCs: "Tlačítka, která mluví",
    titleEn: "Buttons That Speak",
    itemsCs: [
      "Všechna tlačítka jako malé ikonové akce podle funkce: 55 akcí s vlastní ikonou, barevným tónem podle důsledku, odznakem stavu a dotykovým cílem aspoň 44 px; minimum textu.",
      "Hover status popisky na PC, dlouhý stisk na mobilu a fokus klávesnice: název akce, co dělá, cena, požadavky a přesně co chybí; popisek nikdy nepřetéká obrazovku ani nezakrývá tlačítko.",
      "Požadavky a ceny vizuálně: ikona materiálu/měny + číslo jako čip se stavem splněno (✓) / nesplněno (✕ + chybějící množství) / odměna (+), všude kde se platí.",
      "Logičtější rozložení HUD a panelů, akce u prvku, kterého se týkají, panel Více seskupený podle funkce; grafický manuál má 64 typů assetů a editor 53 kategorií včetně akčních tlačítek, popisků a požadavků; save migrace v16 bez ztráty progresu.",
    ],
    itemsEn: [
      "Every button as a small icon action matching its function: 55 actions with their own icon, colour tone by consequence, state badge and at least a 44 px touch target; minimal text.",
      "Hover status tooltips on PC, long press on mobile and keyboard focus: action name, what it does, price, requirements and exactly what is missing; the tooltip never overflows the screen or covers the button.",
      "Requirements and prices visual: material/currency icon plus a number chip with fulfilled (✓) / unfulfilled (✕ + missing amount) / reward (+) state, everywhere payment happens.",
      "More logical HUD and panel layout, actions beside the element they affect, the More panel grouped by function; the graphics manual has 64 asset types and the editor 53 categories including action buttons, tooltips and requirements; save migration v16 without progress loss.",
    ],
  },
  {
    version: "1.5.0", status: "done",
    titleCs: "Statistiky na očích",
    titleEn: "Statistics in Plain Sight",
    itemsCs: [
      "20 statistik hrdiny ve 4 skupinách viditelných v charakteru i inventáři, každá s ikonou, hodnotou a popiskem co dělá, co ovlivňuje a jak se počítá.",
      "Detail předmětu přesně ukazuje ovlivněné statistiky a o kolik (základ slotu, affixy, gem, unikátní efekt) a porovnání celkových statistik před/po nasazení proti nasazenému kusu.",
      "12 nových typů affixů a všechny statistiky reálně v enginu (Obrana, Odolnost, Vysátí života, Štít, Redukce cooldownů…), affixy podle slotu a vzácnosti; editor 54 kategorií, manuál 65 typů assetů, save migrace v17.",
      "Kompaktní HUD (měny malé čipy, verze/FPS/jazyk v nastavení, dominantní aréna) a čitelné ikony schopností i během cooldownu.",
    ],
    itemsEn: [
      "20 hero statistics in 4 groups visible in character and inventory, each with an icon, value and a description of what it does, affects and how it is calculated.",
      "Item details show exactly the affected statistics and by how much (slot base, affixes, gem, unique effect) plus a before/after comparison of total statistics against the equipped piece.",
      "12 new affix types and every statistic really in the engine (Defense, Resistance, Lifesteal, Shield, Cooldown reduction…), affixes by slot and rarity; editor 54 categories, manual 65 asset types, save migration v17.",
      "Compact HUD (currencies as small chips, version/FPS/language in settings, dominant arena) and ability icons readable during cooldown.",
    ],
  },
  {
    version: "1.6.0", status: "done",
    titleCs: "Dílna schopností",
    titleEn: "Ability Workshop",
    itemsCs: [
      "25 základních typů schopností (úder, AoE, jed, krvácení, kletba, léčení, štít, buffy, debuffy…) s popisem, efektem, logikou, účelem, ikonou a unikátním VFX.",
      "Procedurální dílna: jádro + element + tvar + spouštěč + vedlejší efekt + riziko + posílení = 1 267 200 kombinací s deterministickým jménem, ikonou, VFX a statistikami; náhled, nasazení do slotu 1–4, přepracování a rozebrání za esenci z elit a bossů.",
      "Kovárna (+0 až +10, riziko poklesu od +5, ochrana krystaly) a crafting z receptů (slot + cílová zóna + kvalita ingrediencí) jako dva další unikátní systémy; úlomky čtyř pásem zón.",
      "Ikony statistik v popisu předmětu i schopnosti; editor 58 kategorií, manuál 71 typů assetů, 61 akcí a 22 požadavků; save migrace v18 bez ztráty progresu.",
    ],
    itemsEn: [
      "25 base ability types (strike, AoE, poison, bleed, curse, heal, shield, buffs, debuffs…) with description, effect, logic, purpose, icon and unique VFX.",
      "Procedural workshop: core + element + shape + trigger + rider + risk + empower = 1,267,200 combinations with deterministic name, icon, VFX and statistics; preview, equip into slot 1–4, rework and dismantle for essence from elites and bosses.",
      "Forge (+0 to +10, drop risk from +5, crystal protection) and recipe crafting (slot + target zone + ingredient quality) as two more unique systems; four zone bands of shards.",
      "Statistic icons in item and ability descriptions; editor 58 categories, manual 71 asset types, 61 actions and 22 requirements; save migration v18 without progress loss.",
    ],
  },
  {
    version: "1.7.0", status: "done",
    titleCs: "Kniha království",
    titleEn: "Book of the Kingdom",
    itemsCs: [
      "48 samostatných MD dokumentů (docs/) – jeden pro každý herní systém a prvek – s účelem, odemknutím, ovládáním, přesnými pravidly, čísly a vzorci podle enginu, cenami, vazbami, editorem, pravidly rozšiřování a známými omezeními; rozcestník README.md.",
      "Tabulky prvků (55 schopností, 25 typů, 20 statistik, 12 zón a spawnování, strom klikání, assety, akce a požadavky…) se generují z dat hry, takže dokumentace sedí s enginem; dokumenty jsou součástí balíčku pro itch.io.",
      "Vnitroherní web/wiki doplněný o chybějící kapitoly systémů CS/EN s odkazem na dokumentaci; save migrace v19 bez ztráty progresu.",
    ],
    itemsEn: [
      "48 standalone MD documents (docs/) – one for every game system and element – with purpose, unlocking, controls, exact rules, engine numbers and formulas, prices, links, editor parameters, expansion rules and known limitations; README.md index.",
      "Element tables (55 abilities, 25 types, 20 statistics, 12 zones and spawning, Click Tree, assets, actions and requirements…) generate from game data, so the documentation matches the engine; the documents ship inside the itch.io package.",
      "In-game website/wiki completed with the missing system chapters in CS/EN linking to the documentation; save migration v19 without progress loss.",
    ],
  },
  {
    version: "2.9.0", status: "current",
    titleCs: "UI vrstva, čistý editor a parametry hry",
    titleEn: "UI Layer, Clean Editor and Game Parameters",
    itemsCs: [
      "Editovatelná UI/HUD vrstva nad hrou: přesun tažením, velikost, popisek a popis, skrytí, reset a export/import rozložení; uložení po dvojím potvrzení.",
      "Editor prvků jen s hodnotami, které engine nebo UI skutečně čte; u každého prvku je napsané, co změna udělá.",
      "Dokument parametrů hry jako základ pro budoucí prvky včetně promptů pro generátor grafiky.",
    ],
    itemsEn: [
      "Editable UI/HUD layer above the game: drag to move, resize, label and description, hide, reset and layout export/import; saving after a double confirmation.",
      "Element editor with only values the engine or UI actually reads; every element says what the change does.",
      "Game parameters document as the foundation for future elements, including graphics-generator prompts.",
    ],
  },
  {
    version: "1.8.0", status: "planned",
    titleCs: "Komunita a sezóny",
    titleEn: "Community and seasons",
    itemsCs: [
      "Sezónní žebříčky rekordů na webu hry a sezónní události s unikátními odměnami.",
      "Sdílení buildů ozvěn a výzvy mezi hráči.",
      "Další jazyky podle ohlasu hráčů.",
    ],
    itemsEn: [
      "Seasonal record leaderboards on the game website and seasonal events with unique rewards.",
      "Sharing echo builds and challenges between players.",
      "More languages based on player feedback.",
    ],
  },
];

export function roadmapMarkdown(currentVersion: string): string {
  const lines: string[] = [
    "# Ozvěny pixelového království / Echoes of the Pixel Kingdom – Plán vývoje / Development plan",
    "",
    `Aktuální verze / Current version: ${currentVersion}`,
    "",
    "Verzování je sémantické (MAJOR.MINOR.PATCH): MINOR = nová fáze obsahu, PATCH = opravy. Plán se může podle playtestu posunout; hotové verze popisuje CHANGELOG.md.",
    "",
    "Versioning is semantic (MAJOR.MINOR.PATCH): MINOR = a new content phase, PATCH = fixes. The plan may shift with playtesting; finished versions are described in CHANGELOG.md.",
    "",
  ];
  for (const entry of ROADMAP) {
    const mark = entry.status === "done" ? "✓" : entry.status === "current" ? "▶" : "○";
    lines.push(`## ${mark} ${entry.version} – ${entry.titleCs} / ${entry.titleEn}`);
    lines.push("");
    lines.push("### CZ");
    lines.push("");
    for (const item of entry.itemsCs) lines.push(`- ${item}`);
    lines.push("");
    lines.push("### EN");
    lines.push("");
    for (const item of entry.itemsEn) lines.push(`- ${item}`);
    lines.push("");
  }
  return lines.join("\n");
}
