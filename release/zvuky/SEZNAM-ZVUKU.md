# Seznam zvuků hry – Ozvěny pixelového království (Nocturne Relics 2.9.0)

Všechny zvuky, které hra skutečně používá: zvukové efekty (SFX), hudba a ambient.
U každého zvuku je název/ID, kde se používá, spouštěč, současný zdroj, délka
a anglický prompt pro AI generátor zvuku (nový zvuk ve stejném duchu).

**Současný zdroj všech zvuků:** žádný externí soubor – vše se syntetizuje
v prohlížeči přes WebAudio (`client/src/game/audio.ts` + definice
`client/src/game/audio-defs.ts`), takže balíček pro itch.io hraje i offline.
Parametry (frekvence, délka, vlna…) jdou přepsat v herním editoru
(kategorie Zvukové efekty / Hudba). Nově vygenerované soubory by se
zapojily jako náhrada syntézy pod stejným ID.

Celkem: **139 SFX** + **5 hudebních smyček** + **1 ambientní vrstva zóny**.

## Přehled SFX

| ID | Název | Kategorie | Délka | Spouštěč (popis) |
|---|---|---|---|---|
| `sfx-ui-click` | UI: klepnutí | UI a ovládání | 0.06 s | Krátké klepnutí na tlačítko. |
| `sfx-ui-open` | UI: otevření panelu | UI a ovládání | 0.12 s | Otevření herního okna. |
| `sfx-ui-close` | UI: zavření panelu | UI a ovládání | 0.10 s | Zavření herního okna. |
| `sfx-ui-error` | UI: nelze / nedostatek | UI a ovládání | 0.16 s | Akce nejde provést (nedostatek měny, plná družina…). |
| `sfx-ui-buy` | UI: nákup | UI a ovládání | 0.18 s | Cinknutí mincí při nákupu. |
| `sfx-ui-equip` | UI: nasazení předmětu | UI a ovládání | 0.14 s | Kovové cvaknutí nasazené výbavy. |
| `sfx-ui-salvage` | UI: rozebrání na prach | UI a ovládání | 0.22 s | Rozpad předmětu na prach. |
| `sfx-ui-upgrade` | UI: vylepšení | UI a ovládání | 0.24 s | Úspěšné vylepšení (+1, talent, uzel…). |
| `sfx-ui-locked` | UI: zamčený prvek | UI a ovládání | 0.14 s | Klepnutí na zámek. |
| `sfx-tap` | Klepnutí na nepřítele | Boj a ostatní | 0.05 s | Obyčejné klepnutí mimo rytmus. |
| `sfx-combo-up` | Povýšení comba | Combo a klikání | 0.14 s | Combo bar je plný – clicker poškození stoupá na další násobič. |
| `sfx-crit` | Kritický zásah | Boj a ostatní | 0.12 s | Ostrý kritický zásah. |
| `sfx-weapon-sword` | Útok: meč | Zbraně (útok podle druhu zbraně) | 0.16 s | Obloukový sek meče. |
| `sfx-weapon-axe` | Útok: sekera | Zbraně (útok podle druhu zbraně) | 0.22 s | Těžké štípnutí sekery. |
| `sfx-weapon-staff` | Útok: hůl | Zbraně (útok podle druhu zbraně) | 0.30 s | Arkánní projektil hole. |
| `sfx-weapon-bow` | Útok: luk | Zbraně (útok podle druhu zbraně) | 0.14 s | Tětiva a průrazný šíp. |
| `sfx-weapon-dagger` | Útok: dýka | Zbraně (útok podle druhu zbraně) | 0.09 s | Rychlé dvojité bodnutí dýky. |
| `sfx-weapon-hammer` | Útok: kladivo | Zbraně (útok podle druhu zbraně) | 0.34 s | Plošný otřes kladiva. |
| `sfx-echo-attack` | Útok ozvěny | Ozvěny | 0.18 s | Tichý průhledný útok ozvěny. |
| `sfx-pet-attack` | Útok mazlíčka | Mazlíčci | 0.10 s | Kousnutí / škrábnutí mazlíčka. |
| `sfx-ability` | Schopnost | Boj a ostatní | 0.20 s | Seslání schopnosti; výška roste s pořadím schopnosti. |
| `sfx-ability-heal` | Schopnost: léčení | Schopnosti a elementy | 0.32 s | Léčivá schopnost. |
| `sfx-ult` | Ultimátka | Ultimátka | 0.55 s | Ultimátka třídy po cooldownu. |
| `sfx-enemy-attack` | Útok nepřítele | Nepřátelé | 0.16 s | Zásah nepřítele do družiny. |
| `sfx-enemy-death` | Smrt nepřítele | Nepřátelé | 0.18 s | Nepřítel padá. |
| `sfx-boss-death` | Smrt bosse | Bossové | 0.60 s | Boss zóny / věže poražen. |
| `sfx-hero-hurt` | Hrdina zraněn | Boj a ostatní | 0.12 s | Hrdina dostal zásah. |
| `sfx-hero-death` | Smrt hrdiny | Boj a ostatní | 0.70 s | Hrdina padl. |
| `sfx-loot` | Loot | Loot a odměny | 0.16 s | Padl loot; vzácnější rarita zní výš. |
| `sfx-loot-legendary` | Loot: legendární / ozvěnový | Loot a odměny | 0.45 s | Legendární nebo ozvěnový předmět. |
| `sfx-gem-socket` | Zasazení gemu / kombinace | Gemy | 0.28 s | Gem zapadl do patice, nová kombinace objevena. |
| `sfx-gem-merge` | Sloučení gemů | Gemy | 0.30 s | Tři gemy se sloučily do vyššího stupně. |
| `sfx-weapon-evolve` | Evoluce zbraně | Zbraně (útok podle druhu zbraně) | 0.50 s | Zbraň evolvovala do nové formy. |
| `sfx-egg` | Vejce mazlíčka | Boj a ostatní | 0.22 s | Nalezeno / vylíhnuto vejce mazlíčka. |
| `sfx-level-up` | Nová úroveň | Level-up | 0.35 s | Hrdina postoupil na novou úroveň. |
| `sfx-unlock` | Nové odemčení | Boj a ostatní | 0.35 s | Popup nového odemčeného prvku. |
| `sfx-achievement` | Achievement / titul | Boj a ostatní | 0.40 s | Achievement nebo nový titul. |
| `sfx-prestige` | Prestige | Prestige vrstvy | 0.80 s | Prestige běh – nová ozvěna se rodí. |
| `sfx-eclipse` | Zatmění | Prestige vrstvy | 0.90 s | Druhá prestige vrstva: Zatmění. |
| `sfx-daybreak` | Rozbřesk | Prestige vrstvy | 0.90 s | Třetí prestige vrstva: Rozbřesk. |
| `sfx-expedition` | Expedice se vrátila | Boj a ostatní | 0.30 s | Expedice ozvěn je zpět, odměna čeká. |
| `sfx-challenge-win` | Výzva / patro splněno | Boj a ostatní | 0.45 s | Výzva ozvěn nebo patro věže dobyto. |
| `sfx-cast` | Seslání / nápřah | Boj a ostatní | 0.24 s | Krátké nabíjení před letem útoku; dopad zní zvlášť. |
| `sfx-travel` | Let projektilu / vlny | Boj a ostatní | 0.22 s | Švih letícího efektu se stereem podle směru. |
| `sfx-impact` | Dopad zásahu | Boj a ostatní | 0.11 s | Krátký dopad synchronizovaný s poškozením, číslem a částicemi. |
| `sfx-telegraph` | Telegraf těžkého útoku | Boj a ostatní | 0.34 s | Varovné cue elity nebo bosse před těžkým zásahem. |
| `sfx-boss-intro` | Představení bosse | Bossové | 0.85 s | Krátký nástup bosse s ozvěnou. |
| `sfx-low-hp` | Nízké životy hrdiny | Boj a ostatní | 0.42 s | Tepové varování při poklesu pod 30 % životů. |
| `sfx-loot-fly` | Loot letí do HUD | Loot a odměny | 0.28 s | Krátký let lootu nebo zlata k HUD. |
| `sfx-ability-knight-ab0` | Schopnost: Rytíř 1 | Schopnosti a elementy | 0.27 s | Parametrický zvukový podpis prvku: vlastní vlna, intervaly, stereo pozice, ozvěna a detune varianty. Frekvence a trvání jdou přepsat v editoru. |
| `sfx-ability-knight-ab1` | Schopnost: Rytíř 2 | Schopnosti a elementy | 0.27 s | Parametrický zvukový podpis prvku: vlastní vlna, intervaly, stereo pozice, ozvěna a detune varianty. Frekvence a trvání jdou přepsat v editoru. |
| `sfx-ability-knight-ab2` | Schopnost: Rytíř 3 | Schopnosti a elementy | 0.27 s | Parametrický zvukový podpis prvku: vlastní vlna, intervaly, stereo pozice, ozvěna a detune varianty. Frekvence a trvání jdou přepsat v editoru. |
| `sfx-ability-knight-ab3` | Schopnost: Rytíř 4 | Schopnosti a elementy | 0.27 s | Parametrický zvukový podpis prvku: vlastní vlna, intervaly, stereo pozice, ozvěna a detune varianty. Frekvence a trvání jdou přepsat v editoru. |
| `sfx-ability-hunter-ab0` | Schopnost: Lovec 1 | Schopnosti a elementy | 0.30 s | Parametrický zvukový podpis prvku: vlastní vlna, intervaly, stereo pozice, ozvěna a detune varianty. Frekvence a trvání jdou přepsat v editoru. |
| `sfx-ability-hunter-ab1` | Schopnost: Lovec 2 | Schopnosti a elementy | 0.30 s | Parametrický zvukový podpis prvku: vlastní vlna, intervaly, stereo pozice, ozvěna a detune varianty. Frekvence a trvání jdou přepsat v editoru. |
| `sfx-ability-hunter-ab2` | Schopnost: Lovec 3 | Schopnosti a elementy | 0.30 s | Parametrický zvukový podpis prvku: vlastní vlna, intervaly, stereo pozice, ozvěna a detune varianty. Frekvence a trvání jdou přepsat v editoru. |
| `sfx-ability-hunter-ab3` | Schopnost: Lovec 4 | Schopnosti a elementy | 0.30 s | Parametrický zvukový podpis prvku: vlastní vlna, intervaly, stereo pozice, ozvěna a detune varianty. Frekvence a trvání jdou přepsat v editoru. |
| `sfx-ability-mage-ab0` | Schopnost: Mág 1 | Schopnosti a elementy | 0.16 s | Parametrický zvukový podpis prvku: vlastní vlna, intervaly, stereo pozice, ozvěna a detune varianty. Frekvence a trvání jdou přepsat v editoru. |
| `sfx-ability-mage-ab1` | Schopnost: Mág 2 | Schopnosti a elementy | 0.16 s | Parametrický zvukový podpis prvku: vlastní vlna, intervaly, stereo pozice, ozvěna a detune varianty. Frekvence a trvání jdou přepsat v editoru. |
| `sfx-ability-mage-ab2` | Schopnost: Mág 3 | Schopnosti a elementy | 0.16 s | Parametrický zvukový podpis prvku: vlastní vlna, intervaly, stereo pozice, ozvěna a detune varianty. Frekvence a trvání jdou přepsat v editoru. |
| `sfx-ability-mage-ab3` | Schopnost: Mág 4 | Schopnosti a elementy | 0.16 s | Parametrický zvukový podpis prvku: vlastní vlna, intervaly, stereo pozice, ozvěna a detune varianty. Frekvence a trvání jdou přepsat v editoru. |
| `sfx-ability-cleric-ab0` | Schopnost: Klerik 1 | Schopnosti a elementy | 0.20 s | Parametrický zvukový podpis prvku: vlastní vlna, intervaly, stereo pozice, ozvěna a detune varianty. Frekvence a trvání jdou přepsat v editoru. |
| `sfx-ability-cleric-ab1` | Schopnost: Klerik 2 | Schopnosti a elementy | 0.20 s | Parametrický zvukový podpis prvku: vlastní vlna, intervaly, stereo pozice, ozvěna a detune varianty. Frekvence a trvání jdou přepsat v editoru. |
| `sfx-ability-cleric-ab2` | Schopnost: Klerik 3 | Schopnosti a elementy | 0.20 s | Parametrický zvukový podpis prvku: vlastní vlna, intervaly, stereo pozice, ozvěna a detune varianty. Frekvence a trvání jdou přepsat v editoru. |
| `sfx-ability-cleric-ab3` | Schopnost: Klerik 4 | Schopnosti a elementy | 0.20 s | Parametrický zvukový podpis prvku: vlastní vlna, intervaly, stereo pozice, ozvěna a detune varianty. Frekvence a trvání jdou přepsat v editoru. |
| `sfx-ability-rogue-ab0` | Schopnost: Zloděj 1 | Schopnosti a elementy | 0.23 s | Parametrický zvukový podpis prvku: vlastní vlna, intervaly, stereo pozice, ozvěna a detune varianty. Frekvence a trvání jdou přepsat v editoru. |
| `sfx-ability-rogue-ab1` | Schopnost: Zloděj 2 | Schopnosti a elementy | 0.23 s | Parametrický zvukový podpis prvku: vlastní vlna, intervaly, stereo pozice, ozvěna a detune varianty. Frekvence a trvání jdou přepsat v editoru. |
| `sfx-ability-rogue-ab2` | Schopnost: Zloděj 3 | Schopnosti a elementy | 0.23 s | Parametrický zvukový podpis prvku: vlastní vlna, intervaly, stereo pozice, ozvěna a detune varianty. Frekvence a trvání jdou přepsat v editoru. |
| `sfx-ability-rogue-ab3` | Schopnost: Zloděj 4 | Schopnosti a elementy | 0.23 s | Parametrický zvukový podpis prvku: vlastní vlna, intervaly, stereo pozice, ozvěna a detune varianty. Frekvence a trvání jdou přepsat v editoru. |
| `sfx-ability-necromancer-ab0` | Schopnost: Nekromant 1 | Schopnosti a elementy | 0.27 s | Parametrický zvukový podpis prvku: vlastní vlna, intervaly, stereo pozice, ozvěna a detune varianty. Frekvence a trvání jdou přepsat v editoru. |
| `sfx-ability-necromancer-ab1` | Schopnost: Nekromant 2 | Schopnosti a elementy | 0.27 s | Parametrický zvukový podpis prvku: vlastní vlna, intervaly, stereo pozice, ozvěna a detune varianty. Frekvence a trvání jdou přepsat v editoru. |
| `sfx-ability-necromancer-ab2` | Schopnost: Nekromant 3 | Schopnosti a elementy | 0.27 s | Parametrický zvukový podpis prvku: vlastní vlna, intervaly, stereo pozice, ozvěna a detune varianty. Frekvence a trvání jdou přepsat v editoru. |
| `sfx-ability-necromancer-ab3` | Schopnost: Nekromant 4 | Schopnosti a elementy | 0.27 s | Parametrický zvukový podpis prvku: vlastní vlna, intervaly, stereo pozice, ozvěna a detune varianty. Frekvence a trvání jdou přepsat v editoru. |
| `sfx-ability-paladin-ab0` | Schopnost: Paladin 1 | Schopnosti a elementy | 0.30 s | Parametrický zvukový podpis prvku: vlastní vlna, intervaly, stereo pozice, ozvěna a detune varianty. Frekvence a trvání jdou přepsat v editoru. |
| `sfx-ability-paladin-ab1` | Schopnost: Paladin 2 | Schopnosti a elementy | 0.30 s | Parametrický zvukový podpis prvku: vlastní vlna, intervaly, stereo pozice, ozvěna a detune varianty. Frekvence a trvání jdou přepsat v editoru. |
| `sfx-ability-paladin-ab2` | Schopnost: Paladin 3 | Schopnosti a elementy | 0.30 s | Parametrický zvukový podpis prvku: vlastní vlna, intervaly, stereo pozice, ozvěna a detune varianty. Frekvence a trvání jdou přepsat v editoru. |
| `sfx-ability-paladin-ab3` | Schopnost: Paladin 4 | Schopnosti a elementy | 0.30 s | Parametrický zvukový podpis prvku: vlastní vlna, intervaly, stereo pozice, ozvěna a detune varianty. Frekvence a trvání jdou přepsat v editoru. |
| `sfx-ability-warlock-ab0` | Schopnost: Černokněžník 1 | Schopnosti a elementy | 0.16 s | Parametrický zvukový podpis prvku: vlastní vlna, intervaly, stereo pozice, ozvěna a detune varianty. Frekvence a trvání jdou přepsat v editoru. |
| `sfx-ability-warlock-ab1` | Schopnost: Černokněžník 2 | Schopnosti a elementy | 0.16 s | Parametrický zvukový podpis prvku: vlastní vlna, intervaly, stereo pozice, ozvěna a detune varianty. Frekvence a trvání jdou přepsat v editoru. |
| `sfx-ability-warlock-ab2` | Schopnost: Černokněžník 3 | Schopnosti a elementy | 0.16 s | Parametrický zvukový podpis prvku: vlastní vlna, intervaly, stereo pozice, ozvěna a detune varianty. Frekvence a trvání jdou přepsat v editoru. |
| `sfx-ability-warlock-ab3` | Schopnost: Černokněžník 4 | Schopnosti a elementy | 0.16 s | Parametrický zvukový podpis prvku: vlastní vlna, intervaly, stereo pozice, ozvěna a detune varianty. Frekvence a trvání jdou přepsat v editoru. |
| `sfx-ability-bard-ab0` | Schopnost: Bard 1 | Schopnosti a elementy | 0.20 s | Parametrický zvukový podpis prvku: vlastní vlna, intervaly, stereo pozice, ozvěna a detune varianty. Frekvence a trvání jdou přepsat v editoru. |
| `sfx-ability-bard-ab1` | Schopnost: Bard 2 | Schopnosti a elementy | 0.20 s | Parametrický zvukový podpis prvku: vlastní vlna, intervaly, stereo pozice, ozvěna a detune varianty. Frekvence a trvání jdou přepsat v editoru. |
| `sfx-ability-bard-ab2` | Schopnost: Bard 3 | Schopnosti a elementy | 0.20 s | Parametrický zvukový podpis prvku: vlastní vlna, intervaly, stereo pozice, ozvěna a detune varianty. Frekvence a trvání jdou přepsat v editoru. |
| `sfx-ability-bard-ab3` | Schopnost: Bard 4 | Schopnosti a elementy | 0.20 s | Parametrický zvukový podpis prvku: vlastní vlna, intervaly, stereo pozice, ozvěna a detune varianty. Frekvence a trvání jdou přepsat v editoru. |
| `sfx-ability-dawnwarden-ab0` | Schopnost: Strážce úsvitu 1 | Schopnosti a elementy | 0.23 s | Parametrický zvukový podpis prvku: vlastní vlna, intervaly, stereo pozice, ozvěna a detune varianty. Frekvence a trvání jdou přepsat v editoru. |
| `sfx-ability-dawnwarden-ab1` | Schopnost: Strážce úsvitu 2 | Schopnosti a elementy | 0.23 s | Parametrický zvukový podpis prvku: vlastní vlna, intervaly, stereo pozice, ozvěna a detune varianty. Frekvence a trvání jdou přepsat v editoru. |
| `sfx-ability-dawnwarden-ab2` | Schopnost: Strážce úsvitu 3 | Schopnosti a elementy | 0.23 s | Parametrický zvukový podpis prvku: vlastní vlna, intervaly, stereo pozice, ozvěna a detune varianty. Frekvence a trvání jdou přepsat v editoru. |
| `sfx-ability-dawnwarden-ab3` | Schopnost: Strážce úsvitu 4 | Schopnosti a elementy | 0.23 s | Parametrický zvukový podpis prvku: vlastní vlna, intervaly, stereo pozice, ozvěna a detune varianty. Frekvence a trvání jdou přepsat v editoru. |
| `sfx-ability-sunseer-ab0` | Schopnost: Prorok rozbřesku 1 | Schopnosti a elementy | 0.27 s | Parametrický zvukový podpis prvku: vlastní vlna, intervaly, stereo pozice, ozvěna a detune varianty. Frekvence a trvání jdou přepsat v editoru. |
| `sfx-ability-sunseer-ab1` | Schopnost: Prorok rozbřesku 2 | Schopnosti a elementy | 0.27 s | Parametrický zvukový podpis prvku: vlastní vlna, intervaly, stereo pozice, ozvěna a detune varianty. Frekvence a trvání jdou přepsat v editoru. |
| `sfx-ability-sunseer-ab2` | Schopnost: Prorok rozbřesku 3 | Schopnosti a elementy | 0.27 s | Parametrický zvukový podpis prvku: vlastní vlna, intervaly, stereo pozice, ozvěna a detune varianty. Frekvence a trvání jdou přepsat v editoru. |
| `sfx-ability-sunseer-ab3` | Schopnost: Prorok rozbřesku 4 | Schopnosti a elementy | 0.27 s | Parametrický zvukový podpis prvku: vlastní vlna, intervaly, stereo pozice, ozvěna a detune varianty. Frekvence a trvání jdou přepsat v editoru. |
| `sfx-enemy-slime` | Nepřítel: Slizoun | Nepřátelé | 0.20 s | Parametrický zvukový podpis prvku: vlastní vlna, intervaly, stereo pozice, ozvěna a detune varianty. Frekvence a trvání jdou přepsat v editoru. |
| `sfx-enemy-beast` | Nepřítel: Šelma | Nepřátelé | 0.30 s | Parametrický zvukový podpis prvku: vlastní vlna, intervaly, stereo pozice, ozvěna a detune varianty. Frekvence a trvání jdou přepsat v editoru. |
| `sfx-enemy-skeleton` | Nepřítel: Kostlivec | Nepřátelé | 0.23 s | Parametrický zvukový podpis prvku: vlastní vlna, intervaly, stereo pozice, ozvěna a detune varianty. Frekvence a trvání jdou přepsat v editoru. |
| `sfx-enemy-imp` | Nepřítel: Skřet | Nepřátelé | 0.16 s | Parametrický zvukový podpis prvku: vlastní vlna, intervaly, stereo pozice, ozvěna a detune varianty. Frekvence a trvání jdou přepsat v editoru. |
| `sfx-enemy-golem` | Nepřítel: Golem | Nepřátelé | 0.27 s | Parametrický zvukový podpis prvku: vlastní vlna, intervaly, stereo pozice, ozvěna a detune varianty. Frekvence a trvání jdou přepsat v editoru. |
| `sfx-enemy-spider` | Nepřítel: Pavouk | Nepřátelé | 0.20 s | Parametrický zvukový podpis prvku: vlastní vlna, intervaly, stereo pozice, ozvěna a detune varianty. Frekvence a trvání jdou přepsat v editoru. |
| `sfx-enemy-ghost` | Nepřítel: Duch | Nepřátelé | 0.30 s | Parametrický zvukový podpis prvku: vlastní vlna, intervaly, stereo pozice, ozvěna a detune varianty. Frekvence a trvání jdou přepsat v editoru. |
| `sfx-enemy-mushroom` | Nepřítel: Houbák | Nepřátelé | 0.23 s | Parametrický zvukový podpis prvku: vlastní vlna, intervaly, stereo pozice, ozvěna a detune varianty. Frekvence a trvání jdou přepsat v editoru. |
| `sfx-boss-z1` | Boss zóny 1 | Bossové | 0.20 s | Parametrický zvukový podpis prvku: vlastní vlna, intervaly, stereo pozice, ozvěna a detune varianty. Frekvence a trvání jdou přepsat v editoru. |
| `sfx-boss-z2` | Boss zóny 2 | Bossové | 0.27 s | Parametrický zvukový podpis prvku: vlastní vlna, intervaly, stereo pozice, ozvěna a detune varianty. Frekvence a trvání jdou přepsat v editoru. |
| `sfx-boss-z3` | Boss zóny 3 | Bossové | 0.16 s | Parametrický zvukový podpis prvku: vlastní vlna, intervaly, stereo pozice, ozvěna a detune varianty. Frekvence a trvání jdou přepsat v editoru. |
| `sfx-boss-z4` | Boss zóny 4 | Bossové | 0.23 s | Parametrický zvukový podpis prvku: vlastní vlna, intervaly, stereo pozice, ozvěna a detune varianty. Frekvence a trvání jdou přepsat v editoru. |
| `sfx-boss-z5` | Boss zóny 5 | Bossové | 0.30 s | Parametrický zvukový podpis prvku: vlastní vlna, intervaly, stereo pozice, ozvěna a detune varianty. Frekvence a trvání jdou přepsat v editoru. |
| `sfx-boss-z6` | Boss zóny 6 | Bossové | 0.20 s | Parametrický zvukový podpis prvku: vlastní vlna, intervaly, stereo pozice, ozvěna a detune varianty. Frekvence a trvání jdou přepsat v editoru. |
| `sfx-boss-z7` | Boss zóny 7 | Bossové | 0.27 s | Parametrický zvukový podpis prvku: vlastní vlna, intervaly, stereo pozice, ozvěna a detune varianty. Frekvence a trvání jdou přepsat v editoru. |
| `sfx-boss-z8` | Boss zóny 8 | Bossové | 0.16 s | Parametrický zvukový podpis prvku: vlastní vlna, intervaly, stereo pozice, ozvěna a detune varianty. Frekvence a trvání jdou přepsat v editoru. |
| `sfx-boss-z9` | Boss zóny 9 | Bossové | 0.23 s | Parametrický zvukový podpis prvku: vlastní vlna, intervaly, stereo pozice, ozvěna a detune varianty. Frekvence a trvání jdou přepsat v editoru. |
| `sfx-boss-z10` | Boss zóny 10 | Bossové | 0.30 s | Parametrický zvukový podpis prvku: vlastní vlna, intervaly, stereo pozice, ozvěna a detune varianty. Frekvence a trvání jdou přepsat v editoru. |
| `sfx-boss-z11` | Boss zóny 11 | Bossové | 0.20 s | Parametrický zvukový podpis prvku: vlastní vlna, intervaly, stereo pozice, ozvěna a detune varianty. Frekvence a trvání jdou přepsat v editoru. |
| `sfx-boss-z12` | Boss zóny 12 | Bossové | 0.27 s | Parametrický zvukový podpis prvku: vlastní vlna, intervaly, stereo pozice, ozvěna a detune varianty. Frekvence a trvání jdou přepsat v editoru. |
| `sfx-tower-boss-0` | Boss věže 1 | Boj a ostatní | 0.23 s | Parametrický zvukový podpis prvku: vlastní vlna, intervaly, stereo pozice, ozvěna a detune varianty. Frekvence a trvání jdou přepsat v editoru. |
| `sfx-tower-boss-1` | Boss věže 2 | Boj a ostatní | 0.20 s | Parametrický zvukový podpis prvku: vlastní vlna, intervaly, stereo pozice, ozvěna a detune varianty. Frekvence a trvání jdou přepsat v editoru. |
| `sfx-tower-boss-2` | Boss věže 3 | Boj a ostatní | 0.16 s | Parametrický zvukový podpis prvku: vlastní vlna, intervaly, stereo pozice, ozvěna a detune varianty. Frekvence a trvání jdou přepsat v editoru. |
| `sfx-tower-boss-3` | Boss věže 4 | Boj a ostatní | 0.30 s | Parametrický zvukový podpis prvku: vlastní vlna, intervaly, stereo pozice, ozvěna a detune varianty. Frekvence a trvání jdou přepsat v editoru. |
| `sfx-tower-boss-4` | Boss věže 5 | Boj a ostatní | 0.27 s | Parametrický zvukový podpis prvku: vlastní vlna, intervaly, stereo pozice, ozvěna a detune varianty. Frekvence a trvání jdou přepsat v editoru. |
| `sfx-tower-boss-5` | Boss věže 6 | Boj a ostatní | 0.23 s | Parametrický zvukový podpis prvku: vlastní vlna, intervaly, stereo pozice, ozvěna a detune varianty. Frekvence a trvání jdou přepsat v editoru. |
| `sfx-tower-boss-6` | Boss věže 7 | Boj a ostatní | 0.20 s | Parametrický zvukový podpis prvku: vlastní vlna, intervaly, stereo pozice, ozvěna a detune varianty. Frekvence a trvání jdou přepsat v editoru. |
| `sfx-tower-boss-7` | Boss věže 8 | Boj a ostatní | 0.16 s | Parametrický zvukový podpis prvku: vlastní vlna, intervaly, stereo pozice, ozvěna a detune varianty. Frekvence a trvání jdou přepsat v editoru. |
| `sfx-pet-z1` | Mazlíček zóny 1 | Mazlíčci | 0.20 s | Parametrický zvukový podpis prvku: vlastní vlna, intervaly, stereo pozice, ozvěna a detune varianty. Frekvence a trvání jdou přepsat v editoru. |
| `sfx-pet-z2` | Mazlíček zóny 2 | Mazlíčci | 0.27 s | Parametrický zvukový podpis prvku: vlastní vlna, intervaly, stereo pozice, ozvěna a detune varianty. Frekvence a trvání jdou přepsat v editoru. |
| `sfx-pet-z3` | Mazlíček zóny 3 | Mazlíčci | 0.16 s | Parametrický zvukový podpis prvku: vlastní vlna, intervaly, stereo pozice, ozvěna a detune varianty. Frekvence a trvání jdou přepsat v editoru. |
| `sfx-pet-z4` | Mazlíček zóny 4 | Mazlíčci | 0.23 s | Parametrický zvukový podpis prvku: vlastní vlna, intervaly, stereo pozice, ozvěna a detune varianty. Frekvence a trvání jdou přepsat v editoru. |
| `sfx-pet-z5` | Mazlíček zóny 5 | Mazlíčci | 0.30 s | Parametrický zvukový podpis prvku: vlastní vlna, intervaly, stereo pozice, ozvěna a detune varianty. Frekvence a trvání jdou přepsat v editoru. |
| `sfx-pet-z6` | Mazlíček zóny 6 | Mazlíčci | 0.20 s | Parametrický zvukový podpis prvku: vlastní vlna, intervaly, stereo pozice, ozvěna a detune varianty. Frekvence a trvání jdou přepsat v editoru. |
| `sfx-pet-z7` | Mazlíček zóny 7 | Mazlíčci | 0.27 s | Parametrický zvukový podpis prvku: vlastní vlna, intervaly, stereo pozice, ozvěna a detune varianty. Frekvence a trvání jdou přepsat v editoru. |
| `sfx-pet-z8` | Mazlíček zóny 8 | Mazlíčci | 0.16 s | Parametrický zvukový podpis prvku: vlastní vlna, intervaly, stereo pozice, ozvěna a detune varianty. Frekvence a trvání jdou přepsat v editoru. |
| `sfx-pet-z9` | Mazlíček zóny 9 | Mazlíčci | 0.23 s | Parametrický zvukový podpis prvku: vlastní vlna, intervaly, stereo pozice, ozvěna a detune varianty. Frekvence a trvání jdou přepsat v editoru. |
| `sfx-pet-z10` | Mazlíček zóny 10 | Mazlíčci | 0.30 s | Parametrický zvukový podpis prvku: vlastní vlna, intervaly, stereo pozice, ozvěna a detune varianty. Frekvence a trvání jdou přepsat v editoru. |
| `sfx-pet-z11` | Mazlíček zóny 11 | Mazlíčci | 0.20 s | Parametrický zvukový podpis prvku: vlastní vlna, intervaly, stereo pozice, ozvěna a detune varianty. Frekvence a trvání jdou přepsat v editoru. |
| `sfx-pet-z12` | Mazlíček zóny 12 | Mazlíčci | 0.27 s | Parametrický zvukový podpis prvku: vlastní vlna, intervaly, stereo pozice, ozvěna a detune varianty. Frekvence a trvání jdou přepsat v editoru. |
| `sfx-leg-dawnblade` | Legendární zbraň: Rozbřesk – čepel prvního světla | Boj a ostatní | 0.27 s | Parametrický zvukový podpis prvku: vlastní vlna, intervaly, stereo pozice, ozvěna a detune varianty. Frekvence a trvání jdou přepsat v editoru. |
| `sfx-leg-echobow` | Legendární zbraň: Sborový luk | Boj a ostatní | 0.20 s | Parametrický zvukový podpis prvku: vlastní vlna, intervaly, stereo pozice, ozvěna a detune varianty. Frekvence a trvání jdou přepsat v editoru. |
| `sfx-leg-stormhammer` | Legendární zbraň: Kladivo comba | Boj a ostatní | 0.30 s | Parametrický zvukový podpis prvku: vlastní vlna, intervaly, stereo pozice, ozvěna a detune varianty. Frekvence a trvání jdou přepsat v editoru. |
| `sfx-leg-factionblade` | Legendární zbraň: Čepel dvanácti praporů | Boj a ostatní | 0.23 s | Parametrický zvukový podpis prvku: vlastní vlna, intervaly, stereo pozice, ozvěna a detune varianty. Frekvence a trvání jdou přepsat v editoru. |
| `sfx-leg-voyagestaff` | Legendární zbraň: Hůl poutníka ozvěn | Boj a ostatní | 0.16 s | Parametrický zvukový podpis prvku: vlastní vlna, intervaly, stereo pozice, ozvěna a detune varianty. Frekvence a trvání jdou přepsat v editoru. |
| `sfx-leg-eclipsedagger` | Legendární zbraň: Dýka zatmění | Boj a ostatní | 0.27 s | Parametrický zvukový podpis prvku: vlastní vlna, intervaly, stereo pozice, ozvěna a detune varianty. Frekvence a trvání jdou přepsat v editoru. |

## SFX – detail a prompty

### UI a ovládání

#### `sfx-ui-click` – UI: klepnutí / UI: click

- **Kde se používá:** client/src/game/click-tree-panel.tsx (1×), client/src/App.tsx (1×)
- **Spouštěč:** Krátké klepnutí na tlačítko.
- **Současný zdroj:** WebAudio syntéza – vlna triangle, základní frekvence 720 Hz, skluz ×1.25, šum 5 %, stereo pan 0, echo 0, throttle 45 ms
- **Délka:** 0.06 s, loop: ne
- **Prompt pro generátor:**

```text
Pixel-fantasy RPG sound effect, click: Short button tap. Retro chiptune character, warm triangle-wave chiptune tone around 720 Hz, pitch rising, clean, almost no noise. Duration 0.06 s, one-shot, no loop, no voice, no music. Export: WAV 44.1 kHz, 16-bit, mono, trimmed, peak -3 dBFS.
```

#### `sfx-ui-open` – UI: otevření panelu / UI: open panel

- **Kde se používá:** client/src/game/dawn-panels.tsx (1×), client/src/App.tsx (1×)
- **Spouštěč:** Otevření herního okna.
- **Současný zdroj:** WebAudio syntéza – vlna triangle, základní frekvence 440 Hz, skluz ×1.5, šum 0 %, arpeggio 0/7, stereo pan 0, echo 0, throttle 80 ms
- **Délka:** 0.12 s, loop: ne
- **Prompt pro generátor:**

```text
Pixel-fantasy RPG sound effect, open panel: Opening a game window. Retro chiptune character, warm triangle-wave chiptune tone around 440 Hz, pitch rising, a quick 2-note arpeggio (0, 7 semitones), clean, almost no noise. Duration 0.12 s, one-shot, no loop, no voice, no music. Export: WAV 44.1 kHz, 16-bit, mono, trimmed, peak -3 dBFS.
```

#### `sfx-ui-close` – UI: zavření panelu / UI: close panel

- **Kde se používá:** client/src/game/click-tree-panel.tsx (1×), client/src/game/panels.tsx (1×), client/src/App.tsx (1×)
- **Spouštěč:** Zavření herního okna.
- **Současný zdroj:** WebAudio syntéza – vlna triangle, základní frekvence 660 Hz, skluz ×0.67, šum 0 %, arpeggio 0/-5, stereo pan 0, echo 0, throttle 80 ms
- **Délka:** 0.10 s, loop: ne
- **Prompt pro generátor:**

```text
Pixel-fantasy RPG sound effect, close panel: Closing a game window. Retro chiptune character, warm triangle-wave chiptune tone around 660 Hz, pitch falling, a quick 2-note arpeggio (0, -5 semitones), clean, almost no noise. Duration 0.10 s, one-shot, no loop, no voice, no music. Export: WAV 44.1 kHz, 16-bit, mono, trimmed, peak -3 dBFS.
```

#### `sfx-ui-error` – UI: nelze / nedostatek / UI: cannot / not enough

- **Kde se používá:** client/src/game/dawn-panels.tsx (2×), client/src/game/click-tree-panel.tsx (2×), client/src/game/workshop-panel.tsx (4×), client/src/game/panels.tsx (20×)
- **Spouštěč:** Akce nejde provést (nedostatek měny, plná družina…).
- **Současný zdroj:** WebAudio syntéza – vlna square, základní frekvence 196 Hz, skluz ×0.8, šum 0 %, arpeggio 0/0, stereo pan 0, echo 0, throttle 160 ms
- **Délka:** 0.16 s, loop: ne
- **Prompt pro generátor:**

```text
Pixel-fantasy RPG sound effect, cannot / not enough: The action cannot be done (not enough currency, full party…). Retro chiptune character, bright square-wave chiptune tone around 196 Hz, pitch falling, a quick 2-note arpeggio (0, 0 semitones), clean, almost no noise. Duration 0.16 s, one-shot, no loop, no voice, no music. Export: WAV 44.1 kHz, 16-bit, mono, trimmed, peak -3 dBFS.
```

#### `sfx-ui-buy` – UI: nákup / UI: purchase

- **Kde se používá:** client/src/game/panels.tsx (2×)
- **Spouštěč:** Cinknutí mincí při nákupu.
- **Současný zdroj:** WebAudio syntéza – vlna triangle, základní frekvence 880 Hz, skluz ×1.5, šum 8 %, arpeggio 0/4/7/12, stereo pan 0, echo 0, throttle 90 ms
- **Délka:** 0.18 s, loop: ne
- **Prompt pro generátor:**

```text
Pixel-fantasy RPG sound effect, purchase: Coin chime on purchase. Retro chiptune character, warm triangle-wave chiptune tone around 880 Hz, pitch rising, a quick 4-note arpeggio (0, 4, 7, 12 semitones), clean, almost no noise. Duration 0.18 s, one-shot, no loop, no voice, no music. Export: WAV 44.1 kHz, 16-bit, mono, trimmed, peak -3 dBFS.
```

#### `sfx-ui-equip` – UI: nasazení předmětu / UI: equip item

- **Kde se používá:** client/src/game/workshop-panel.tsx (2×), client/src/game/panels.tsx (3×)
- **Spouštěč:** Kovové cvaknutí nasazené výbavy.
- **Současný zdroj:** WebAudio syntéza – vlna triangle, základní frekvence 520 Hz, skluz ×1.33, šum 25 %, arpeggio 0/5, stereo pan 0, echo 0, throttle 90 ms
- **Délka:** 0.14 s, loop: ne
- **Prompt pro generátor:**

```text
Pixel-fantasy RPG sound effect, equip item: Metallic click of equipped gear. Retro chiptune character, warm triangle-wave chiptune tone around 520 Hz, pitch rising, a quick 2-note arpeggio (0, 5 semitones), with a light noise layer. Duration 0.14 s, one-shot, no loop, no voice, no music. Export: WAV 44.1 kHz, 16-bit, mono, trimmed, peak -3 dBFS.
```

#### `sfx-ui-salvage` – UI: rozebrání na prach / UI: salvage to dust

- **Kde se používá:** client/src/game/workshop-panel.tsx (1×), client/src/game/panels.tsx (5×)
- **Spouštěč:** Rozpad předmětu na prach.
- **Současný zdroj:** WebAudio syntéza – vlna sawtooth, základní frekvence 900 Hz, skluz ×0.35, šum 70 %, stereo pan 0, echo 0, throttle 90 ms
- **Délka:** 0.22 s, loop: ne
- **Prompt pro generátor:**

```text
Pixel-fantasy RPG sound effect, salvage to dust: An item crumbling into dust. Retro chiptune character, gritty sawtooth chiptune tone around 900 Hz, pitch falling, with a strong noise burst (whoosh/impact). Duration 0.22 s, one-shot, no loop, no voice, no music. Export: WAV 44.1 kHz, 16-bit, mono, trimmed, peak -3 dBFS.
```

#### `sfx-ui-upgrade` – UI: vylepšení / UI: upgrade

- **Kde se používá:** client/src/game/dawn-panels.tsx (1×), client/src/game/click-tree-panel.tsx (1×), client/src/game/workshop-panel.tsx (3×), client/src/game/panels.tsx (7×), client/src/App.tsx (1×)
- **Spouštěč:** Úspěšné vylepšení (+1, talent, uzel…).
- **Současný zdroj:** WebAudio syntéza – vlna triangle, základní frekvence 587 Hz, skluz ×1.5, šum 10 %, arpeggio 0/4/7, stereo pan 0, echo 0, throttle 90 ms
- **Délka:** 0.24 s, loop: ne
- **Prompt pro generátor:**

```text
Pixel-fantasy RPG sound effect, upgrade: Successful upgrade (+1, talent, node…). Retro chiptune character, warm triangle-wave chiptune tone around 587 Hz, pitch rising, a quick 3-note arpeggio (0, 4, 7 semitones), clean, almost no noise. Duration 0.24 s, one-shot, no loop, no voice, no music. Export: WAV 44.1 kHz, 16-bit, mono, trimmed, peak -3 dBFS.
```

#### `sfx-ui-locked` – UI: zamčený prvek / UI: locked element

- **Kde se používá:** client/src/App.tsx (1×)
- **Spouštěč:** Klepnutí na zámek.
- **Současný zdroj:** WebAudio syntéza – vlna square, základní frekvence 262 Hz, skluz ×0.94, šum 15 %, arpeggio 0/-2, stereo pan 0, echo 0, throttle 140 ms
- **Délka:** 0.14 s, loop: ne
- **Prompt pro generátor:**

```text
Pixel-fantasy RPG sound effect, locked element: Tapping a lock. Retro chiptune character, bright square-wave chiptune tone around 262 Hz, steady pitch, a quick 2-note arpeggio (0, -2 semitones), clean, almost no noise. Duration 0.14 s, one-shot, no loop, no voice, no music. Export: WAV 44.1 kHz, 16-bit, mono, trimmed, peak -3 dBFS.
```

### Boj a ostatní

#### `sfx-tap` – Klepnutí na nepřítele / Tap on enemy

- **Kde se používá:** client/src/App.tsx (1×)
- **Spouštěč:** Obyčejné klepnutí mimo rytmus.
- **Současný zdroj:** WebAudio syntéza – vlna square, základní frekvence 700 Hz, skluz ×0.9, šum 30 %, stereo pan 0, echo 0, throttle 40 ms
- **Délka:** 0.05 s, loop: ne
- **Prompt pro generátor:**

```text
Pixel-fantasy RPG sound effect, tap on enemy: A plain tap off the rhythm. Retro chiptune character, bright square-wave chiptune tone around 700 Hz, steady pitch, with a light noise layer. Duration 0.05 s, one-shot, no loop, no voice, no music. Export: WAV 44.1 kHz, 16-bit, mono, trimmed, peak -3 dBFS.
```

#### `sfx-crit` – Kritický zásah / Critical hit

- **Kde se používá:** client/src/App.tsx (4×)
- **Spouštěč:** Ostrý kritický zásah.
- **Současný zdroj:** WebAudio syntéza – vlna square, základní frekvence 1320 Hz, skluz ×0.6, šum 45 %, stereo pan 0, echo 0, throttle 70 ms
- **Délka:** 0.12 s, loop: ne
- **Prompt pro generátor:**

```text
Pixel-fantasy RPG sound effect, critical hit: A sharp critical hit. Retro chiptune character, bright square-wave chiptune tone around 1320 Hz, pitch falling, with a light noise layer. Duration 0.12 s, one-shot, no loop, no voice, no music. Export: WAV 44.1 kHz, 16-bit, mono, trimmed, peak -3 dBFS.
```

#### `sfx-ability` – Schopnost / Ability cast

- **Kde se používá:** přes katalog/editor (dynamické ID z dat prvku)
- **Spouštěč:** Seslání schopnosti; výška roste s pořadím schopnosti.
- **Současný zdroj:** WebAudio syntéza – vlna triangle, základní frekvence 660 Hz, skluz ×1.4, šum 12 %, arpeggio 0/4/9, stereo pan -0.18, echo 0, throttle 80 ms
- **Délka:** 0.20 s, loop: ne
- **Prompt pro generátor:**

```text
Pixel-fantasy RPG sound effect, ability cast: Casting an ability; pitch rises with the ability's slot. Retro chiptune character, warm triangle-wave chiptune tone around 660 Hz, pitch rising, a quick 3-note arpeggio (0, 4, 9 semitones), clean, almost no noise. Duration 0.20 s, one-shot, no loop, no voice, no music. Export: WAV 44.1 kHz, 16-bit, mono, trimmed, peak -3 dBFS.
```

#### `sfx-hero-hurt` – Hrdina zraněn / Hero hurt

- **Kde se používá:** client/src/App.tsx (1×)
- **Spouštěč:** Hrdina dostal zásah.
- **Současný zdroj:** WebAudio syntéza – vlna square, základní frekvence 392 Hz, skluz ×0.75, šum 20 %, stereo pan 0, echo 0, throttle 160 ms
- **Délka:** 0.12 s, loop: ne
- **Prompt pro generátor:**

```text
Pixel-fantasy RPG sound effect, hero hurt: The hero took a hit. Retro chiptune character, bright square-wave chiptune tone around 392 Hz, pitch falling, with a light noise layer. Duration 0.12 s, one-shot, no loop, no voice, no music. Export: WAV 44.1 kHz, 16-bit, mono, trimmed, peak -3 dBFS.
```

#### `sfx-hero-death` – Smrt hrdiny / Hero death

- **Kde se používá:** client/src/App.tsx (2×)
- **Spouštěč:** Hrdina padl.
- **Současný zdroj:** WebAudio syntéza – vlna sawtooth, základní frekvence 330 Hz, skluz ×0.35, šum 30 %, arpeggio 0/-4/-9/-12, stereo pan 0, echo 0, throttle 250 ms
- **Délka:** 0.70 s, loop: ne
- **Prompt pro generátor:**

```text
Pixel-fantasy RPG sound effect, hero death: The hero fell. Retro chiptune character, gritty sawtooth chiptune tone around 330 Hz, pitch falling, a quick 4-note arpeggio (0, -4, -9, -12 semitones), with a light noise layer. Duration 0.70 s, one-shot, no loop, no voice, no music. Export: WAV 44.1 kHz, 16-bit, mono, trimmed, peak -3 dBFS.
```

#### `sfx-egg` – Vejce mazlíčka / Pet egg

- **Kde se používá:** client/src/game/panels.tsx (2×), client/src/App.tsx (1×)
- **Spouštěč:** Nalezeno / vylíhnuto vejce mazlíčka.
- **Současný zdroj:** WebAudio syntéza – vlna triangle, základní frekvence 1175 Hz, skluz ×1.2, šum 10 %, arpeggio 0/4/9, stereo pan 0, echo 0, throttle 150 ms
- **Délka:** 0.22 s, loop: ne
- **Prompt pro generátor:**

```text
Pixel-fantasy RPG sound effect, pet egg: A pet egg found / hatched. Retro chiptune character, warm triangle-wave chiptune tone around 1175 Hz, pitch rising, a quick 3-note arpeggio (0, 4, 9 semitones), clean, almost no noise. Duration 0.22 s, one-shot, no loop, no voice, no music. Export: WAV 44.1 kHz, 16-bit, mono, trimmed, peak -3 dBFS.
```

#### `sfx-unlock` – Nové odemčení / New unlock

- **Kde se používá:** client/src/App.tsx (3×)
- **Spouštěč:** Popup nového odemčeného prvku.
- **Současný zdroj:** WebAudio syntéza – vlna triangle, základní frekvence 880 Hz, skluz ×1.33, šum 0 %, arpeggio 0/5/9/12, stereo pan 0, echo 0, throttle 150 ms
- **Délka:** 0.35 s, loop: ne
- **Prompt pro generátor:**

```text
Pixel-fantasy RPG sound effect, new unlock: A newly unlocked element popup. Retro chiptune character, warm triangle-wave chiptune tone around 880 Hz, pitch rising, a quick 4-note arpeggio (0, 5, 9, 12 semitones), clean, almost no noise. Duration 0.35 s, one-shot, no loop, no voice, no music. Export: WAV 44.1 kHz, 16-bit, mono, trimmed, peak -3 dBFS.
```

#### `sfx-achievement` – Achievement / titul / Achievement / title

- **Kde se používá:** client/src/game/panels.tsx (1×), client/src/App.tsx (1×)
- **Spouštěč:** Achievement nebo nový titul.
- **Současný zdroj:** WebAudio syntéza – vlna triangle, základní frekvence 784 Hz, skluz ×1.33, šum 0 %, arpeggio 0/4/7/12/16, stereo pan 0, echo 0, throttle 150 ms
- **Délka:** 0.40 s, loop: ne
- **Prompt pro generátor:**

```text
Pixel-fantasy RPG sound effect, achievement / title: An achievement or a new title. Retro chiptune character, warm triangle-wave chiptune tone around 784 Hz, pitch rising, a quick 5-note arpeggio (0, 4, 7, 12, 16 semitones), clean, almost no noise. Duration 0.40 s, one-shot, no loop, no voice, no music. Export: WAV 44.1 kHz, 16-bit, mono, trimmed, peak -3 dBFS.
```

#### `sfx-expedition` – Expedice se vrátila / Expedition returned

- **Kde se používá:** client/src/game/dawn-panels.tsx (1×), client/src/App.tsx (1×)
- **Spouštěč:** Expedice ozvěn je zpět, odměna čeká.
- **Současný zdroj:** WebAudio syntéza – vlna triangle, základní frekvence 1040 Hz, skluz ×1.25, šum 0 %, arpeggio 0/7/12, stereo pan 0, echo 0, throttle 180 ms
- **Délka:** 0.30 s, loop: ne
- **Prompt pro generátor:**

```text
Pixel-fantasy RPG sound effect, expedition returned: An echo expedition is back; the reward waits. Retro chiptune character, warm triangle-wave chiptune tone around 1040 Hz, pitch rising, a quick 3-note arpeggio (0, 7, 12 semitones), clean, almost no noise. Duration 0.30 s, one-shot, no loop, no voice, no music. Export: WAV 44.1 kHz, 16-bit, mono, trimmed, peak -3 dBFS.
```

#### `sfx-challenge-win` – Výzva / patro splněno / Challenge / floor cleared

- **Kde se používá:** client/src/App.tsx (2×)
- **Spouštěč:** Výzva ozvěn nebo patro věže dobyto.
- **Současný zdroj:** WebAudio syntéza – vlna triangle, základní frekvence 659 Hz, skluz ×1.5, šum 5 %, arpeggio 0/4/7/12, stereo pan 0, echo 0, throttle 180 ms
- **Délka:** 0.45 s, loop: ne
- **Prompt pro generátor:**

```text
Pixel-fantasy RPG sound effect, challenge / floor cleared: An echo challenge or tower floor cleared. Retro chiptune character, warm triangle-wave chiptune tone around 659 Hz, pitch rising, a quick 4-note arpeggio (0, 4, 7, 12 semitones), clean, almost no noise. Duration 0.45 s, one-shot, no loop, no voice, no music. Export: WAV 44.1 kHz, 16-bit, mono, trimmed, peak -3 dBFS.
```

#### `sfx-cast` – Seslání / nápřah / Cast / windup

- **Kde se používá:** client/src/App.tsx (1×)
- **Spouštěč:** Krátké nabíjení před letem útoku; dopad zní zvlášť.
- **Současný zdroj:** WebAudio syntéza – vlna sine, základní frekvence 520 Hz, skluz ×1.65, šum 4 %, arpeggio 0/7, stereo pan 0, echo 0, throttle 70 ms
- **Délka:** 0.24 s, loop: ne
- **Prompt pro generátor:**

```text
Pixel-fantasy RPG sound effect, cast / windup: A short charge before the attack travels; impact sounds separately. Retro chiptune character, soft sine tone around 520 Hz, pitch rising, a quick 2-note arpeggio (0, 7 semitones), clean, almost no noise. Duration 0.24 s, one-shot, no loop, no voice, no music. Export: WAV 44.1 kHz, 16-bit, mono, trimmed, peak -3 dBFS.
```

#### `sfx-travel` – Let projektilu / vlny / Projectile / wave travel

- **Kde se používá:** client/src/App.tsx (1×)
- **Spouštěč:** Švih letícího efektu se stereem podle směru.
- **Současný zdroj:** WebAudio syntéza – vlna triangle, základní frekvence 980 Hz, skluz ×0.72, šum 38 %, stereo pan 0, echo 0, throttle 70 ms
- **Délka:** 0.22 s, loop: ne
- **Prompt pro generátor:**

```text
Pixel-fantasy RPG sound effect, projectile / wave travel: The whoosh of a travelling effect, panned by direction. Retro chiptune character, warm triangle-wave chiptune tone around 980 Hz, pitch falling, with a light noise layer. Duration 0.22 s, one-shot, no loop, no voice, no music. Export: WAV 44.1 kHz, 16-bit, mono, trimmed, peak -3 dBFS.
```

#### `sfx-impact` – Dopad zásahu / Hit impact

- **Kde se používá:** client/src/App.tsx (8×)
- **Spouštěč:** Krátký dopad synchronizovaný s poškozením, číslem a částicemi.
- **Současný zdroj:** WebAudio syntéza – vlna square, základní frekvence 360 Hz, skluz ×0.55, šum 55 %, stereo pan 0, echo 0, throttle 55 ms
- **Délka:** 0.11 s, loop: ne
- **Prompt pro generátor:**

```text
Pixel-fantasy RPG sound effect, hit impact: A short impact synchronized with damage, the number and particles. Retro chiptune character, bright square-wave chiptune tone around 360 Hz, pitch falling, with a strong noise burst (whoosh/impact). Duration 0.11 s, one-shot, no loop, no voice, no music. Export: WAV 44.1 kHz, 16-bit, mono, trimmed, peak -3 dBFS.
```

#### `sfx-telegraph` – Telegraf těžkého útoku / Heavy attack telegraph

- **Kde se používá:** client/src/App.tsx (1×)
- **Spouštěč:** Varovné cue elity nebo bosse před těžkým zásahem.
- **Současný zdroj:** WebAudio syntéza – vlna square, základní frekvence 196 Hz, skluz ×1.5, šum 8 %, arpeggio 0/0/7, stereo pan 0, echo 0, throttle 220 ms
- **Délka:** 0.34 s, loop: ne
- **Prompt pro generátor:**

```text
Pixel-fantasy RPG sound effect, heavy attack telegraph: An elite or boss warning cue before a heavy hit. Retro chiptune character, bright square-wave chiptune tone around 196 Hz, pitch rising, a quick 3-note arpeggio (0, 0, 7 semitones), clean, almost no noise. Duration 0.34 s, one-shot, no loop, no voice, no music. Export: WAV 44.1 kHz, 16-bit, mono, trimmed, peak -3 dBFS.
```

#### `sfx-low-hp` – Nízké životy hrdiny / Hero low health

- **Kde se používá:** client/src/App.tsx (1×)
- **Spouštěč:** Tepové varování při poklesu pod 30 % životů.
- **Současný zdroj:** WebAudio syntéza – vlna sine, základní frekvence 220 Hz, skluz ×0.82, šum 0 %, arpeggio 0/0, stereo pan 0, echo 0, throttle 900 ms
- **Délka:** 0.42 s, loop: ne
- **Prompt pro generátor:**

```text
Pixel-fantasy RPG sound effect, hero low health: A heartbeat warning when health drops below 30%. Retro chiptune character, soft sine tone around 220 Hz, pitch falling, a quick 2-note arpeggio (0, 0 semitones), clean, almost no noise. Duration 0.42 s, one-shot, no loop, no voice, no music. Export: WAV 44.1 kHz, 16-bit, mono, trimmed, peak -3 dBFS.
```

#### `sfx-tower-boss-0` – Boss věže 1 / Tower boss 1

- **Kde se používá:** přes katalog/editor (dynamické ID z dat prvku)
- **Spouštěč:** Parametrický zvukový podpis prvku: vlastní vlna, intervaly, stereo pozice, ozvěna a detune varianty. Frekvence a trvání jdou přepsat v editoru.
- **Současný zdroj:** WebAudio syntéza – vlna sawtooth, základní frekvence 147 Hz, skluz ×1.42, šum 45 %, arpeggio 0/7/12, stereo pan 0.45, echo 0.48, throttle 85 ms
- **Délka:** 0.23 s, loop: ne
- **Prompt pro generátor:**

```text
Pixel-fantasy RPG sound effect, tower boss 1: Parametric sound signature for this element: its own wave, intervals, stereo position, echo and detune variants. Frequency and duration are editable in the editor. Retro chiptune character, gritty sawtooth chiptune tone around 147 Hz, pitch rising, a quick 3-note arpeggio (0, 7, 12 semitones), with a light noise layer, with a short magical echo tail. Duration 0.23 s, one-shot, no loop, no voice, no music. Export: WAV 44.1 kHz, 16-bit, mono, trimmed, peak -3 dBFS.
```

#### `sfx-tower-boss-1` – Boss věže 2 / Tower boss 2

- **Kde se používá:** přes katalog/editor (dynamické ID z dat prvku)
- **Spouštěč:** Parametrický zvukový podpis prvku: vlastní vlna, intervaly, stereo pozice, ozvěna a detune varianty. Frekvence a trvání jdou přepsat v editoru.
- **Současný zdroj:** WebAudio syntéza – vlna sine, základní frekvence 156 Hz, skluz ×0.94, šum 34 %, arpeggio 0/3/10, stereo pan 0.45, echo 0.48, throttle 85 ms
- **Délka:** 0.20 s, loop: ne
- **Prompt pro generátor:**

```text
Pixel-fantasy RPG sound effect, tower boss 2: Parametric sound signature for this element: its own wave, intervals, stereo position, echo and detune variants. Frequency and duration are editable in the editor. Retro chiptune character, soft sine tone around 156 Hz, steady pitch, a quick 3-note arpeggio (0, 3, 10 semitones), with a light noise layer, with a short magical echo tail. Duration 0.20 s, one-shot, no loop, no voice, no music. Export: WAV 44.1 kHz, 16-bit, mono, trimmed, peak -3 dBFS.
```

#### `sfx-tower-boss-2` – Boss věže 3 / Tower boss 3

- **Kde se používá:** přes katalog/editor (dynamické ID z dat prvku)
- **Spouštěč:** Parametrický zvukový podpis prvku: vlastní vlna, intervaly, stereo pozice, ozvěna a detune varianty. Frekvence a trvání jdou přepsat v editoru.
- **Současný zdroj:** WebAudio syntéza – vlna square, základní frekvence 165 Hz, skluz ×0.62, šum 23 %, arpeggio 0/5/12, stereo pan 0.45, echo 0.48, throttle 85 ms
- **Délka:** 0.16 s, loop: ne
- **Prompt pro generátor:**

```text
Pixel-fantasy RPG sound effect, tower boss 3: Parametric sound signature for this element: its own wave, intervals, stereo position, echo and detune variants. Frequency and duration are editable in the editor. Retro chiptune character, bright square-wave chiptune tone around 165 Hz, pitch falling, a quick 3-note arpeggio (0, 5, 12 semitones), with a light noise layer, with a short magical echo tail. Duration 0.16 s, one-shot, no loop, no voice, no music. Export: WAV 44.1 kHz, 16-bit, mono, trimmed, peak -3 dBFS.
```

#### `sfx-tower-boss-3` – Boss věže 4 / Tower boss 4

- **Kde se používá:** přes katalog/editor (dynamické ID z dat prvku)
- **Spouštěč:** Parametrický zvukový podpis prvku: vlastní vlna, intervaly, stereo pozice, ozvěna a detune varianty. Frekvence a trvání jdou přepsat v editoru.
- **Současný zdroj:** WebAudio syntéza – vlna triangle, základní frekvence 175 Hz, skluz ×1.42, šum 12 %, arpeggio 0/-4/7, stereo pan 0.45, echo 0.48, throttle 85 ms
- **Délka:** 0.30 s, loop: ne
- **Prompt pro generátor:**

```text
Pixel-fantasy RPG sound effect, tower boss 4: Parametric sound signature for this element: its own wave, intervals, stereo position, echo and detune variants. Frequency and duration are editable in the editor. Retro chiptune character, warm triangle-wave chiptune tone around 175 Hz, pitch rising, a quick 3-note arpeggio (0, -4, 7 semitones), clean, almost no noise, with a short magical echo tail. Duration 0.30 s, one-shot, no loop, no voice, no music. Export: WAV 44.1 kHz, 16-bit, mono, trimmed, peak -3 dBFS.
```

#### `sfx-tower-boss-4` – Boss věže 5 / Tower boss 5

- **Kde se používá:** přes katalog/editor (dynamické ID z dat prvku)
- **Spouštěč:** Parametrický zvukový podpis prvku: vlastní vlna, intervaly, stereo pozice, ozvěna a detune varianty. Frekvence a trvání jdou přepsat v editoru.
- **Současný zdroj:** WebAudio syntéza – vlna sawtooth, základní frekvence 185 Hz, skluz ×0.94, šum 45 %, arpeggio 0/9/16, stereo pan 0.45, echo 0.48, throttle 85 ms
- **Délka:** 0.27 s, loop: ne
- **Prompt pro generátor:**

```text
Pixel-fantasy RPG sound effect, tower boss 5: Parametric sound signature for this element: its own wave, intervals, stereo position, echo and detune variants. Frequency and duration are editable in the editor. Retro chiptune character, gritty sawtooth chiptune tone around 185 Hz, steady pitch, a quick 3-note arpeggio (0, 9, 16 semitones), with a light noise layer, with a short magical echo tail. Duration 0.27 s, one-shot, no loop, no voice, no music. Export: WAV 44.1 kHz, 16-bit, mono, trimmed, peak -3 dBFS.
```

#### `sfx-tower-boss-5` – Boss věže 6 / Tower boss 6

- **Kde se používá:** přes katalog/editor (dynamické ID z dat prvku)
- **Spouštěč:** Parametrický zvukový podpis prvku: vlastní vlna, intervaly, stereo pozice, ozvěna a detune varianty. Frekvence a trvání jdou přepsat v editoru.
- **Současný zdroj:** WebAudio syntéza – vlna sine, základní frekvence 196 Hz, skluz ×0.62, šum 34 %, arpeggio 0/4/9, stereo pan 0.45, echo 0.48, throttle 85 ms
- **Délka:** 0.23 s, loop: ne
- **Prompt pro generátor:**

```text
Pixel-fantasy RPG sound effect, tower boss 6: Parametric sound signature for this element: its own wave, intervals, stereo position, echo and detune variants. Frequency and duration are editable in the editor. Retro chiptune character, soft sine tone around 196 Hz, pitch falling, a quick 3-note arpeggio (0, 4, 9 semitones), with a light noise layer, with a short magical echo tail. Duration 0.23 s, one-shot, no loop, no voice, no music. Export: WAV 44.1 kHz, 16-bit, mono, trimmed, peak -3 dBFS.
```

#### `sfx-tower-boss-6` – Boss věže 7 / Tower boss 7

- **Kde se používá:** přes katalog/editor (dynamické ID z dat prvku)
- **Spouštěč:** Parametrický zvukový podpis prvku: vlastní vlna, intervaly, stereo pozice, ozvěna a detune varianty. Frekvence a trvání jdou přepsat v editoru.
- **Současný zdroj:** WebAudio syntéza – vlna square, základní frekvence 208 Hz, skluz ×1.42, šum 23 %, arpeggio 0/7/12, stereo pan 0.45, echo 0.48, throttle 85 ms
- **Délka:** 0.20 s, loop: ne
- **Prompt pro generátor:**

```text
Pixel-fantasy RPG sound effect, tower boss 7: Parametric sound signature for this element: its own wave, intervals, stereo position, echo and detune variants. Frequency and duration are editable in the editor. Retro chiptune character, bright square-wave chiptune tone around 208 Hz, pitch rising, a quick 3-note arpeggio (0, 7, 12 semitones), with a light noise layer, with a short magical echo tail. Duration 0.20 s, one-shot, no loop, no voice, no music. Export: WAV 44.1 kHz, 16-bit, mono, trimmed, peak -3 dBFS.
```

#### `sfx-tower-boss-7` – Boss věže 8 / Tower boss 8

- **Kde se používá:** přes katalog/editor (dynamické ID z dat prvku)
- **Spouštěč:** Parametrický zvukový podpis prvku: vlastní vlna, intervaly, stereo pozice, ozvěna a detune varianty. Frekvence a trvání jdou přepsat v editoru.
- **Současný zdroj:** WebAudio syntéza – vlna triangle, základní frekvence 220 Hz, skluz ×0.94, šum 12 %, arpeggio 0/3/10, stereo pan 0.45, echo 0.48, throttle 85 ms
- **Délka:** 0.16 s, loop: ne
- **Prompt pro generátor:**

```text
Pixel-fantasy RPG sound effect, tower boss 8: Parametric sound signature for this element: its own wave, intervals, stereo position, echo and detune variants. Frequency and duration are editable in the editor. Retro chiptune character, warm triangle-wave chiptune tone around 220 Hz, steady pitch, a quick 3-note arpeggio (0, 3, 10 semitones), clean, almost no noise, with a short magical echo tail. Duration 0.16 s, one-shot, no loop, no voice, no music. Export: WAV 44.1 kHz, 16-bit, mono, trimmed, peak -3 dBFS.
```

#### `sfx-leg-dawnblade` – Legendární zbraň: Rozbřesk – čepel prvního světla / Legendary weapon: Daybreak – Blade of First Light

- **Kde se používá:** přes katalog/editor (dynamické ID z dat prvku)
- **Spouštěč:** Parametrický zvukový podpis prvku: vlastní vlna, intervaly, stereo pozice, ozvěna a detune varianty. Frekvence a trvání jdou přepsat v editoru.
- **Současný zdroj:** WebAudio syntéza – vlna sawtooth, základní frekvence 806 Hz, skluz ×0.94, šum 45 %, arpeggio 0/9/16, stereo pan -0.22, echo 0.46, throttle 85 ms
- **Délka:** 0.27 s, loop: ne
- **Prompt pro generátor:**

```text
Pixel-fantasy RPG sound effect, daybreak – blade of first light: Parametric sound signature for this element: its own wave, intervals, stereo position, echo and detune variants. Frequency and duration are editable in the editor. Retro chiptune character, gritty sawtooth chiptune tone around 806 Hz, steady pitch, a quick 3-note arpeggio (0, 9, 16 semitones), with a light noise layer, with a short magical echo tail. Duration 0.27 s, one-shot, no loop, no voice, no music. Export: WAV 44.1 kHz, 16-bit, mono, trimmed, peak -3 dBFS.
```

#### `sfx-leg-echobow` – Legendární zbraň: Sborový luk / Legendary weapon: Choir Bow

- **Kde se používá:** přes katalog/editor (dynamické ID z dat prvku)
- **Spouštěč:** Parametrický zvukový podpis prvku: vlastní vlna, intervaly, stereo pozice, ozvěna a detune varianty. Frekvence a trvání jdou přepsat v editoru.
- **Současný zdroj:** WebAudio syntéza – vlna sine, základní frekvence 640 Hz, skluz ×1.42, šum 34 %, arpeggio 0/-4/7, stereo pan -0.22, echo 0.46, throttle 85 ms
- **Délka:** 0.20 s, loop: ne
- **Prompt pro generátor:**

```text
Pixel-fantasy RPG sound effect, choir bow: Parametric sound signature for this element: its own wave, intervals, stereo position, echo and detune variants. Frequency and duration are editable in the editor. Retro chiptune character, soft sine tone around 640 Hz, pitch rising, a quick 3-note arpeggio (0, -4, 7 semitones), with a light noise layer, with a short magical echo tail. Duration 0.20 s, one-shot, no loop, no voice, no music. Export: WAV 44.1 kHz, 16-bit, mono, trimmed, peak -3 dBFS.
```

#### `sfx-leg-stormhammer` – Legendární zbraň: Kladivo comba / Legendary weapon: Hammer of Combo

- **Kde se používá:** přes katalog/editor (dynamické ID z dat prvku)
- **Spouštěč:** Parametrický zvukový podpis prvku: vlastní vlna, intervaly, stereo pozice, ozvěna a detune varianty. Frekvence a trvání jdou přepsat v editoru.
- **Současný zdroj:** WebAudio syntéza – vlna square, základní frekvence 508 Hz, skluz ×0.62, šum 23 %, arpeggio 0/5/12, stereo pan -0.22, echo 0.46, throttle 85 ms
- **Délka:** 0.30 s, loop: ne
- **Prompt pro generátor:**

```text
Pixel-fantasy RPG sound effect, hammer of combo: Parametric sound signature for this element: its own wave, intervals, stereo position, echo and detune variants. Frequency and duration are editable in the editor. Retro chiptune character, bright square-wave chiptune tone around 508 Hz, pitch falling, a quick 3-note arpeggio (0, 5, 12 semitones), with a light noise layer, with a short magical echo tail. Duration 0.30 s, one-shot, no loop, no voice, no music. Export: WAV 44.1 kHz, 16-bit, mono, trimmed, peak -3 dBFS.
```

#### `sfx-leg-factionblade` – Legendární zbraň: Čepel dvanácti praporů / Legendary weapon: Blade of Twelve Banners

- **Kde se používá:** přes katalog/editor (dynamické ID z dat prvku)
- **Spouštěč:** Parametrický zvukový podpis prvku: vlastní vlna, intervaly, stereo pozice, ozvěna a detune varianty. Frekvence a trvání jdou přepsat v editoru.
- **Současný zdroj:** WebAudio syntéza – vlna triangle, základní frekvence 678 Hz, skluz ×0.94, šum 12 %, arpeggio 0/3/10, stereo pan -0.22, echo 0.46, throttle 85 ms
- **Délka:** 0.23 s, loop: ne
- **Prompt pro generátor:**

```text
Pixel-fantasy RPG sound effect, blade of twelve banners: Parametric sound signature for this element: its own wave, intervals, stereo position, echo and detune variants. Frequency and duration are editable in the editor. Retro chiptune character, warm triangle-wave chiptune tone around 678 Hz, steady pitch, a quick 3-note arpeggio (0, 3, 10 semitones), clean, almost no noise, with a short magical echo tail. Duration 0.23 s, one-shot, no loop, no voice, no music. Export: WAV 44.1 kHz, 16-bit, mono, trimmed, peak -3 dBFS.
```

#### `sfx-leg-voyagestaff` – Legendární zbraň: Hůl poutníka ozvěn / Legendary weapon: Staff of the Echo Wanderer

- **Kde se používá:** přes katalog/editor (dynamické ID z dat prvku)
- **Spouštěč:** Parametrický zvukový podpis prvku: vlastní vlna, intervaly, stereo pozice, ozvěna a detune varianty. Frekvence a trvání jdou přepsat v editoru.
- **Současný zdroj:** WebAudio syntéza – vlna sawtooth, základní frekvence 538 Hz, skluz ×1.42, šum 45 %, arpeggio 0/7/12, stereo pan -0.22, echo 0.46, throttle 85 ms
- **Délka:** 0.16 s, loop: ne
- **Prompt pro generátor:**

```text
Pixel-fantasy RPG sound effect, staff of the echo wanderer: Parametric sound signature for this element: its own wave, intervals, stereo position, echo and detune variants. Frequency and duration are editable in the editor. Retro chiptune character, gritty sawtooth chiptune tone around 538 Hz, pitch rising, a quick 3-note arpeggio (0, 7, 12 semitones), with a light noise layer, with a short magical echo tail. Duration 0.16 s, one-shot, no loop, no voice, no music. Export: WAV 44.1 kHz, 16-bit, mono, trimmed, peak -3 dBFS.
```

#### `sfx-leg-eclipsedagger` – Legendární zbraň: Dýka zatmění / Legendary weapon: Eclipse Dagger

- **Kde se používá:** přes katalog/editor (dynamické ID z dat prvku)
- **Spouštěč:** Parametrický zvukový podpis prvku: vlastní vlna, intervaly, stereo pozice, ozvěna a detune varianty. Frekvence a trvání jdou přepsat v editoru.
- **Současný zdroj:** WebAudio syntéza – vlna sine, základní frekvence 718 Hz, skluz ×0.62, šum 34 %, arpeggio 0/4/9, stereo pan -0.22, echo 0.46, throttle 85 ms
- **Délka:** 0.27 s, loop: ne
- **Prompt pro generátor:**

```text
Pixel-fantasy RPG sound effect, eclipse dagger: Parametric sound signature for this element: its own wave, intervals, stereo position, echo and detune variants. Frequency and duration are editable in the editor. Retro chiptune character, soft sine tone around 718 Hz, pitch falling, a quick 3-note arpeggio (0, 4, 9 semitones), with a light noise layer, with a short magical echo tail. Duration 0.27 s, one-shot, no loop, no voice, no music. Export: WAV 44.1 kHz, 16-bit, mono, trimmed, peak -3 dBFS.
```

### Combo a klikání

#### `sfx-combo-up` – Povýšení comba / Combo level up

- **Kde se používá:** client/src/game/logic.ts (1×), client/src/App.tsx (1×)
- **Spouštěč:** Combo bar je plný – clicker poškození stoupá na další násobič.
- **Současný zdroj:** WebAudio syntéza – vlna triangle, základní frekvence 1180 Hz, skluz ×1.5, šum 5 %, arpeggio 0/12, stereo pan 0, echo 0.55, throttle 60 ms
- **Délka:** 0.14 s, loop: ne
- **Prompt pro generátor:**

```text
Pixel-fantasy RPG sound effect, combo level up: The combo bar is full – clicker damage rises to the next multiplier. Retro chiptune character, warm triangle-wave chiptune tone around 1180 Hz, pitch rising, a quick 2-note arpeggio (0, 12 semitones), clean, almost no noise, with a short magical echo tail. Duration 0.14 s, one-shot, no loop, no voice, no music. Export: WAV 44.1 kHz, 16-bit, mono, trimmed, peak -3 dBFS.
```

### Zbraně (útok podle druhu zbraně)

#### `sfx-weapon-sword` – Útok: meč / Attack: sword

- **Kde se používá:** client/src/App.tsx (2×)
- **Spouštěč:** Obloukový sek meče.
- **Současný zdroj:** WebAudio syntéza – vlna sawtooth, základní frekvence 1500 Hz, skluz ×0.4, šum 75 %, stereo pan -0.18, echo 0, throttle 90 ms
- **Délka:** 0.16 s, loop: ne
- **Prompt pro generátor:**

```text
Pixel-fantasy RPG sound effect, sword: The sword's arc slash. Retro chiptune character, gritty sawtooth chiptune tone around 1500 Hz, pitch falling, with a strong noise burst (whoosh/impact). Duration 0.16 s, one-shot, no loop, no voice, no music. Export: WAV 44.1 kHz, 16-bit, mono, trimmed, peak -3 dBFS.
```

#### `sfx-weapon-axe` – Útok: sekera / Attack: axe

- **Kde se používá:** přes katalog/editor (dynamické ID z dat prvku)
- **Spouštěč:** Těžké štípnutí sekery.
- **Současný zdroj:** WebAudio syntéza – vlna sawtooth, základní frekvence 700 Hz, skluz ×0.35, šum 80 %, stereo pan -0.18, echo 0, throttle 90 ms
- **Délka:** 0.22 s, loop: ne
- **Prompt pro generátor:**

```text
Pixel-fantasy RPG sound effect, axe: The axe's heavy cleave. Retro chiptune character, gritty sawtooth chiptune tone around 700 Hz, pitch falling, with a strong noise burst (whoosh/impact). Duration 0.22 s, one-shot, no loop, no voice, no music. Export: WAV 44.1 kHz, 16-bit, mono, trimmed, peak -3 dBFS.
```

#### `sfx-weapon-staff` – Útok: hůl / Attack: staff

- **Kde se používá:** přes katalog/editor (dynamické ID z dat prvku)
- **Spouštěč:** Arkánní projektil hole.
- **Současný zdroj:** WebAudio syntéza – vlna sine, základní frekvence 880 Hz, skluz ×1.8, šum 8 %, arpeggio 0/7/12, stereo pan -0.18, echo 0, throttle 90 ms
- **Délka:** 0.30 s, loop: ne
- **Prompt pro generátor:**

```text
Pixel-fantasy RPG sound effect, staff: The staff's arcane projectile. Retro chiptune character, soft sine tone around 880 Hz, pitch rising, a quick 3-note arpeggio (0, 7, 12 semitones), clean, almost no noise. Duration 0.30 s, one-shot, no loop, no voice, no music. Export: WAV 44.1 kHz, 16-bit, mono, trimmed, peak -3 dBFS.
```

#### `sfx-weapon-bow` – Útok: luk / Attack: bow

- **Kde se používá:** přes katalog/editor (dynamické ID z dat prvku)
- **Spouštěč:** Tětiva a průrazný šíp.
- **Současný zdroj:** WebAudio syntéza – vlna triangle, základní frekvence 1900 Hz, skluz ×0.55, šum 55 %, stereo pan -0.18, echo 0, throttle 90 ms
- **Délka:** 0.14 s, loop: ne
- **Prompt pro generátor:**

```text
Pixel-fantasy RPG sound effect, bow: Bowstring and a piercing arrow. Retro chiptune character, warm triangle-wave chiptune tone around 1900 Hz, pitch falling, with a strong noise burst (whoosh/impact). Duration 0.14 s, one-shot, no loop, no voice, no music. Export: WAV 44.1 kHz, 16-bit, mono, trimmed, peak -3 dBFS.
```

#### `sfx-weapon-dagger` – Útok: dýka / Attack: dagger

- **Kde se používá:** client/src/App.tsx (1×)
- **Spouštěč:** Rychlé dvojité bodnutí dýky.
- **Současný zdroj:** WebAudio syntéza – vlna square, základní frekvence 1700 Hz, skluz ×0.7, šum 50 %, arpeggio 0/3, stereo pan -0.18, echo 0, throttle 70 ms
- **Délka:** 0.09 s, loop: ne
- **Prompt pro generátor:**

```text
Pixel-fantasy RPG sound effect, dagger: The dagger's fast double stab. Retro chiptune character, bright square-wave chiptune tone around 1700 Hz, pitch falling, a quick 2-note arpeggio (0, 3 semitones), with a strong noise burst (whoosh/impact). Duration 0.09 s, one-shot, no loop, no voice, no music. Export: WAV 44.1 kHz, 16-bit, mono, trimmed, peak -3 dBFS.
```

#### `sfx-weapon-hammer` – Útok: kladivo / Attack: hammer

- **Kde se používá:** přes katalog/editor (dynamické ID z dat prvku)
- **Spouštěč:** Plošný otřes kladiva.
- **Současný zdroj:** WebAudio syntéza – vlna sine, základní frekvence 160 Hz, skluz ×0.45, šum 65 %, stereo pan -0.18, echo 0, throttle 110 ms
- **Délka:** 0.34 s, loop: ne
- **Prompt pro generátor:**

```text
Pixel-fantasy RPG sound effect, hammer: The hammer's area shockwave. Retro chiptune character, soft sine tone around 160 Hz, pitch falling, with a strong noise burst (whoosh/impact). Duration 0.34 s, one-shot, no loop, no voice, no music. Export: WAV 44.1 kHz, 16-bit, mono, trimmed, peak -3 dBFS.
```

#### `sfx-weapon-evolve` – Evoluce zbraně / Weapon evolution

- **Kde se používá:** přes katalog/editor (dynamické ID z dat prvku)
- **Spouštěč:** Zbraň evolvovala do nové formy.
- **Současný zdroj:** WebAudio syntéza – vlna triangle, základní frekvence 523 Hz, skluz ×2, šum 15 %, arpeggio 0/7/12/24, stereo pan -0.18, echo 0, throttle 200 ms
- **Délka:** 0.50 s, loop: ne
- **Prompt pro generátor:**

```text
Pixel-fantasy RPG sound effect, weapon evolution: Your weapon evolved into a new form. Retro chiptune character, warm triangle-wave chiptune tone around 523 Hz, pitch rising, a quick 4-note arpeggio (0, 7, 12, 24 semitones), clean, almost no noise. Duration 0.50 s, one-shot, no loop, no voice, no music. Export: WAV 44.1 kHz, 16-bit, mono, trimmed, peak -3 dBFS.
```

### Ozvěny

#### `sfx-echo-attack` – Útok ozvěny / Echo attack

- **Kde se používá:** client/src/App.tsx (1×)
- **Spouštěč:** Tichý průhledný útok ozvěny.
- **Současný zdroj:** WebAudio syntéza – vlna sine, základní frekvence 990 Hz, skluz ×0.8, šum 5 %, arpeggio 0/-12, stereo pan 0, echo 0.55, throttle 140 ms
- **Délka:** 0.18 s, loop: ne
- **Prompt pro generátor:**

```text
Pixel-fantasy RPG sound effect, echo attack: An echo's quiet translucent attack. Retro chiptune character, soft sine tone around 990 Hz, pitch falling, a quick 2-note arpeggio (0, -12 semitones), clean, almost no noise, with a short magical echo tail. Duration 0.18 s, one-shot, no loop, no voice, no music. Export: WAV 44.1 kHz, 16-bit, mono, trimmed, peak -3 dBFS.
```

### Mazlíčci

#### `sfx-pet-attack` – Útok mazlíčka / Pet attack

- **Kde se používá:** přes katalog/editor (dynamické ID z dat prvku)
- **Spouštěč:** Kousnutí / škrábnutí mazlíčka.
- **Současný zdroj:** WebAudio syntéza – vlna triangle, základní frekvence 1040 Hz, skluz ×1.3, šum 20 %, arpeggio 0/5, stereo pan 0, echo 0, throttle 120 ms
- **Délka:** 0.10 s, loop: ne
- **Prompt pro generátor:**

```text
Pixel-fantasy RPG sound effect, pet attack: Your pet's bite or scratch. Retro chiptune character, warm triangle-wave chiptune tone around 1040 Hz, pitch rising, a quick 2-note arpeggio (0, 5 semitones), with a light noise layer. Duration 0.10 s, one-shot, no loop, no voice, no music. Export: WAV 44.1 kHz, 16-bit, mono, trimmed, peak -3 dBFS.
```

#### `sfx-pet-z1` – Mazlíček zóny 1 / Zone 1 pet

- **Kde se používá:** přes katalog/editor (dynamické ID z dat prvku)
- **Spouštěč:** Parametrický zvukový podpis prvku: vlastní vlna, intervaly, stereo pozice, ozvěna a detune varianty. Frekvence a trvání jdou přepsat v editoru.
- **Současný zdroj:** WebAudio syntéza – vlna square, základní frekvence 805 Hz, skluz ×0.94, šum 23 %, arpeggio 0/9/16, stereo pan -0.38, echo 0.12, throttle 85 ms
- **Délka:** 0.20 s, loop: ne
- **Prompt pro generátor:**

```text
Pixel-fantasy RPG sound effect, zone 1 pet: Parametric sound signature for this element: its own wave, intervals, stereo position, echo and detune variants. Frequency and duration are editable in the editor. Retro chiptune character, bright square-wave chiptune tone around 805 Hz, steady pitch, a quick 3-note arpeggio (0, 9, 16 semitones), with a light noise layer, with a short magical echo tail. Duration 0.20 s, one-shot, no loop, no voice, no music. Export: WAV 44.1 kHz, 16-bit, mono, trimmed, peak -3 dBFS.
```

#### `sfx-pet-z2` – Mazlíček zóny 2 / Zone 2 pet

- **Kde se používá:** přes katalog/editor (dynamické ID z dat prvku)
- **Spouštěč:** Parametrický zvukový podpis prvku: vlastní vlna, intervaly, stereo pozice, ozvěna a detune varianty. Frekvence a trvání jdou přepsat v editoru.
- **Současný zdroj:** WebAudio syntéza – vlna triangle, základní frekvence 717 Hz, skluz ×0.62, šum 12 %, arpeggio 0/4/9, stereo pan -0.38, echo 0.12, throttle 85 ms
- **Délka:** 0.27 s, loop: ne
- **Prompt pro generátor:**

```text
Pixel-fantasy RPG sound effect, zone 2 pet: Parametric sound signature for this element: its own wave, intervals, stereo position, echo and detune variants. Frequency and duration are editable in the editor. Retro chiptune character, warm triangle-wave chiptune tone around 717 Hz, pitch falling, a quick 3-note arpeggio (0, 4, 9 semitones), clean, almost no noise, with a short magical echo tail. Duration 0.27 s, one-shot, no loop, no voice, no music. Export: WAV 44.1 kHz, 16-bit, mono, trimmed, peak -3 dBFS.
```

#### `sfx-pet-z3` – Mazlíček zóny 3 / Zone 3 pet

- **Kde se používá:** přes katalog/editor (dynamické ID z dat prvku)
- **Spouštěč:** Parametrický zvukový podpis prvku: vlastní vlna, intervaly, stereo pozice, ozvěna a detune varianty. Frekvence a trvání jdou přepsat v editoru.
- **Současný zdroj:** WebAudio syntéza – vlna sawtooth, základní frekvence 639 Hz, skluz ×1.42, šum 45 %, arpeggio 0/7/12, stereo pan -0.38, echo 0.12, throttle 85 ms
- **Délka:** 0.16 s, loop: ne
- **Prompt pro generátor:**

```text
Pixel-fantasy RPG sound effect, zone 3 pet: Parametric sound signature for this element: its own wave, intervals, stereo position, echo and detune variants. Frequency and duration are editable in the editor. Retro chiptune character, gritty sawtooth chiptune tone around 639 Hz, pitch rising, a quick 3-note arpeggio (0, 7, 12 semitones), with a light noise layer, with a short magical echo tail. Duration 0.16 s, one-shot, no loop, no voice, no music. Export: WAV 44.1 kHz, 16-bit, mono, trimmed, peak -3 dBFS.
```

#### `sfx-pet-z4` – Mazlíček zóny 4 / Zone 4 pet

- **Kde se používá:** přes katalog/editor (dynamické ID z dat prvku)
- **Spouštěč:** Parametrický zvukový podpis prvku: vlastní vlna, intervaly, stereo pozice, ozvěna a detune varianty. Frekvence a trvání jdou přepsat v editoru.
- **Současný zdroj:** WebAudio syntéza – vlna sine, základní frekvence 958 Hz, skluz ×0.94, šum 34 %, arpeggio 0/3/10, stereo pan -0.38, echo 0.12, throttle 85 ms
- **Délka:** 0.23 s, loop: ne
- **Prompt pro generátor:**

```text
Pixel-fantasy RPG sound effect, zone 4 pet: Parametric sound signature for this element: its own wave, intervals, stereo position, echo and detune variants. Frequency and duration are editable in the editor. Retro chiptune character, soft sine tone around 958 Hz, steady pitch, a quick 3-note arpeggio (0, 3, 10 semitones), with a light noise layer, with a short magical echo tail. Duration 0.23 s, one-shot, no loop, no voice, no music. Export: WAV 44.1 kHz, 16-bit, mono, trimmed, peak -3 dBFS.
```

#### `sfx-pet-z5` – Mazlíček zóny 5 / Zone 5 pet

- **Kde se používá:** přes katalog/editor (dynamické ID z dat prvku)
- **Spouštěč:** Parametrický zvukový podpis prvku: vlastní vlna, intervaly, stereo pozice, ozvěna a detune varianty. Frekvence a trvání jdou přepsat v editoru.
- **Současný zdroj:** WebAudio syntéza – vlna square, základní frekvence 853 Hz, skluz ×0.62, šum 23 %, arpeggio 0/5/12, stereo pan -0.38, echo 0.12, throttle 85 ms
- **Délka:** 0.30 s, loop: ne
- **Prompt pro generátor:**

```text
Pixel-fantasy RPG sound effect, zone 5 pet: Parametric sound signature for this element: its own wave, intervals, stereo position, echo and detune variants. Frequency and duration are editable in the editor. Retro chiptune character, bright square-wave chiptune tone around 853 Hz, pitch falling, a quick 3-note arpeggio (0, 5, 12 semitones), with a light noise layer, with a short magical echo tail. Duration 0.30 s, one-shot, no loop, no voice, no music. Export: WAV 44.1 kHz, 16-bit, mono, trimmed, peak -3 dBFS.
```

#### `sfx-pet-z6` – Mazlíček zóny 6 / Zone 6 pet

- **Kde se používá:** přes katalog/editor (dynamické ID z dat prvku)
- **Spouštěč:** Parametrický zvukový podpis prvku: vlastní vlna, intervaly, stereo pozice, ozvěna a detune varianty. Frekvence a trvání jdou přepsat v editoru.
- **Současný zdroj:** WebAudio syntéza – vlna triangle, základní frekvence 760 Hz, skluz ×1.42, šum 12 %, arpeggio 0/-4/7, stereo pan -0.38, echo 0.12, throttle 85 ms
- **Délka:** 0.20 s, loop: ne
- **Prompt pro generátor:**

```text
Pixel-fantasy RPG sound effect, zone 6 pet: Parametric sound signature for this element: its own wave, intervals, stereo position, echo and detune variants. Frequency and duration are editable in the editor. Retro chiptune character, warm triangle-wave chiptune tone around 760 Hz, pitch rising, a quick 3-note arpeggio (0, -4, 7 semitones), clean, almost no noise, with a short magical echo tail. Duration 0.20 s, one-shot, no loop, no voice, no music. Export: WAV 44.1 kHz, 16-bit, mono, trimmed, peak -3 dBFS.
```

#### `sfx-pet-z7` – Mazlíček zóny 7 / Zone 7 pet

- **Kde se používá:** přes katalog/editor (dynamické ID z dat prvku)
- **Spouštěč:** Parametrický zvukový podpis prvku: vlastní vlna, intervaly, stereo pozice, ozvěna a detune varianty. Frekvence a trvání jdou přepsat v editoru.
- **Současný zdroj:** WebAudio syntéza – vlna sawtooth, základní frekvence 677 Hz, skluz ×0.94, šum 45 %, arpeggio 0/9/16, stereo pan -0.38, echo 0.12, throttle 85 ms
- **Délka:** 0.27 s, loop: ne
- **Prompt pro generátor:**

```text
Pixel-fantasy RPG sound effect, zone 7 pet: Parametric sound signature for this element: its own wave, intervals, stereo position, echo and detune variants. Frequency and duration are editable in the editor. Retro chiptune character, gritty sawtooth chiptune tone around 677 Hz, steady pitch, a quick 3-note arpeggio (0, 9, 16 semitones), with a light noise layer, with a short magical echo tail. Duration 0.27 s, one-shot, no loop, no voice, no music. Export: WAV 44.1 kHz, 16-bit, mono, trimmed, peak -3 dBFS.
```

#### `sfx-pet-z8` – Mazlíček zóny 8 / Zone 8 pet

- **Kde se používá:** přes katalog/editor (dynamické ID z dat prvku)
- **Spouštěč:** Parametrický zvukový podpis prvku: vlastní vlna, intervaly, stereo pozice, ozvěna a detune varianty. Frekvence a trvání jdou přepsat v editoru.
- **Současný zdroj:** WebAudio syntéza – vlna sine, základní frekvence 603 Hz, skluz ×0.62, šum 34 %, arpeggio 0/4/9, stereo pan -0.38, echo 0.12, throttle 85 ms
- **Délka:** 0.16 s, loop: ne
- **Prompt pro generátor:**

```text
Pixel-fantasy RPG sound effect, zone 8 pet: Parametric sound signature for this element: its own wave, intervals, stereo position, echo and detune variants. Frequency and duration are editable in the editor. Retro chiptune character, soft sine tone around 603 Hz, pitch falling, a quick 3-note arpeggio (0, 4, 9 semitones), with a light noise layer, with a short magical echo tail. Duration 0.16 s, one-shot, no loop, no voice, no music. Export: WAV 44.1 kHz, 16-bit, mono, trimmed, peak -3 dBFS.
```

#### `sfx-pet-z9` – Mazlíček zóny 9 / Zone 9 pet

- **Kde se používá:** přes katalog/editor (dynamické ID z dat prvku)
- **Spouštěč:** Parametrický zvukový podpis prvku: vlastní vlna, intervaly, stereo pozice, ozvěna a detune varianty. Frekvence a trvání jdou přepsat v editoru.
- **Současný zdroj:** WebAudio syntéza – vlna square, základní frekvence 904 Hz, skluz ×1.42, šum 23 %, arpeggio 0/7/12, stereo pan -0.38, echo 0.12, throttle 85 ms
- **Délka:** 0.23 s, loop: ne
- **Prompt pro generátor:**

```text
Pixel-fantasy RPG sound effect, zone 9 pet: Parametric sound signature for this element: its own wave, intervals, stereo position, echo and detune variants. Frequency and duration are editable in the editor. Retro chiptune character, bright square-wave chiptune tone around 904 Hz, pitch rising, a quick 3-note arpeggio (0, 7, 12 semitones), with a light noise layer, with a short magical echo tail. Duration 0.23 s, one-shot, no loop, no voice, no music. Export: WAV 44.1 kHz, 16-bit, mono, trimmed, peak -3 dBFS.
```

#### `sfx-pet-z10` – Mazlíček zóny 10 / Zone 10 pet

- **Kde se používá:** přes katalog/editor (dynamické ID z dat prvku)
- **Spouštěč:** Parametrický zvukový podpis prvku: vlastní vlna, intervaly, stereo pozice, ozvěna a detune varianty. Frekvence a trvání jdou přepsat v editoru.
- **Současný zdroj:** WebAudio syntéza – vlna triangle, základní frekvence 805 Hz, skluz ×0.94, šum 12 %, arpeggio 0/3/10, stereo pan -0.38, echo 0.12, throttle 85 ms
- **Délka:** 0.30 s, loop: ne
- **Prompt pro generátor:**

```text
Pixel-fantasy RPG sound effect, zone 10 pet: Parametric sound signature for this element: its own wave, intervals, stereo position, echo and detune variants. Frequency and duration are editable in the editor. Retro chiptune character, warm triangle-wave chiptune tone around 805 Hz, steady pitch, a quick 3-note arpeggio (0, 3, 10 semitones), clean, almost no noise, with a short magical echo tail. Duration 0.30 s, one-shot, no loop, no voice, no music. Export: WAV 44.1 kHz, 16-bit, mono, trimmed, peak -3 dBFS.
```

#### `sfx-pet-z11` – Mazlíček zóny 11 / Zone 11 pet

- **Kde se používá:** přes katalog/editor (dynamické ID z dat prvku)
- **Spouštěč:** Parametrický zvukový podpis prvku: vlastní vlna, intervaly, stereo pozice, ozvěna a detune varianty. Frekvence a trvání jdou přepsat v editoru.
- **Současný zdroj:** WebAudio syntéza – vlna sawtooth, základní frekvence 717 Hz, skluz ×0.62, šum 45 %, arpeggio 0/5/12, stereo pan -0.38, echo 0.12, throttle 85 ms
- **Délka:** 0.20 s, loop: ne
- **Prompt pro generátor:**

```text
Pixel-fantasy RPG sound effect, zone 11 pet: Parametric sound signature for this element: its own wave, intervals, stereo position, echo and detune variants. Frequency and duration are editable in the editor. Retro chiptune character, gritty sawtooth chiptune tone around 717 Hz, pitch falling, a quick 3-note arpeggio (0, 5, 12 semitones), with a light noise layer, with a short magical echo tail. Duration 0.20 s, one-shot, no loop, no voice, no music. Export: WAV 44.1 kHz, 16-bit, mono, trimmed, peak -3 dBFS.
```

#### `sfx-pet-z12` – Mazlíček zóny 12 / Zone 12 pet

- **Kde se používá:** přes katalog/editor (dynamické ID z dat prvku)
- **Spouštěč:** Parametrický zvukový podpis prvku: vlastní vlna, intervaly, stereo pozice, ozvěna a detune varianty. Frekvence a trvání jdou přepsat v editoru.
- **Současný zdroj:** WebAudio syntéza – vlna sine, základní frekvence 639 Hz, skluz ×1.42, šum 34 %, arpeggio 0/-4/7, stereo pan -0.38, echo 0.5, throttle 85 ms
- **Délka:** 0.27 s, loop: ne
- **Prompt pro generátor:**

```text
Pixel-fantasy RPG sound effect, zone 12 pet: Parametric sound signature for this element: its own wave, intervals, stereo position, echo and detune variants. Frequency and duration are editable in the editor. Retro chiptune character, soft sine tone around 639 Hz, pitch rising, a quick 3-note arpeggio (0, -4, 7 semitones), with a light noise layer, with a short magical echo tail. Duration 0.27 s, one-shot, no loop, no voice, no music. Export: WAV 44.1 kHz, 16-bit, mono, trimmed, peak -3 dBFS.
```

### Schopnosti a elementy

#### `sfx-ability-heal` – Schopnost: léčení / Ability: heal

- **Kde se používá:** client/src/App.tsx (1×)
- **Spouštěč:** Léčivá schopnost.
- **Současný zdroj:** WebAudio syntéza – vlna sine, základní frekvence 784 Hz, skluz ×1.25, šum 0 %, arpeggio 0/4/7/12, stereo pan -0.18, echo 0, throttle 120 ms
- **Délka:** 0.32 s, loop: ne
- **Prompt pro generátor:**

```text
Pixel-fantasy RPG sound effect, heal: A healing ability. Retro chiptune character, soft sine tone around 784 Hz, pitch rising, a quick 4-note arpeggio (0, 4, 7, 12 semitones), clean, almost no noise. Duration 0.32 s, one-shot, no loop, no voice, no music. Export: WAV 44.1 kHz, 16-bit, mono, trimmed, peak -3 dBFS.
```

#### `sfx-ability-knight-ab0` – Schopnost: Rytíř 1 / Ability: Knight 1

- **Kde se používá:** přes katalog/editor (dynamické ID z dat prvku)
- **Spouštěč:** Parametrický zvukový podpis prvku: vlastní vlna, intervaly, stereo pozice, ozvěna a detune varianty. Frekvence a trvání jdou přepsat v editoru.
- **Současný zdroj:** WebAudio syntéza – vlna sawtooth, základní frekvence 491 Hz, skluz ×0.62, šum 45 %, arpeggio 0/5/12, stereo pan -0.28, echo 0.16, throttle 85 ms
- **Délka:** 0.27 s, loop: ne
- **Prompt pro generátor:**

```text
Pixel-fantasy RPG sound effect, knight 1: Parametric sound signature for this element: its own wave, intervals, stereo position, echo and detune variants. Frequency and duration are editable in the editor. Retro chiptune character, gritty sawtooth chiptune tone around 491 Hz, pitch falling, a quick 3-note arpeggio (0, 5, 12 semitones), with a light noise layer, with a short magical echo tail. Duration 0.27 s, one-shot, no loop, no voice, no music. Export: WAV 44.1 kHz, 16-bit, mono, trimmed, peak -3 dBFS.
```

#### `sfx-ability-knight-ab1` – Schopnost: Rytíř 2 / Ability: Knight 2

- **Kde se používá:** přes katalog/editor (dynamické ID z dat prvku)
- **Spouštěč:** Parametrický zvukový podpis prvku: vlastní vlna, intervaly, stereo pozice, ozvěna a detune varianty. Frekvence a trvání jdou přepsat v editoru.
- **Současný zdroj:** WebAudio syntéza – vlna triangle, základní frekvence 775 Hz, skluz ×0.94, šum 12 %, arpeggio 0/3/10, stereo pan -0.18000000000000002, echo 0.16, throttle 85 ms
- **Délka:** 0.27 s, loop: ne
- **Prompt pro generátor:**

```text
Pixel-fantasy RPG sound effect, knight 2: Parametric sound signature for this element: its own wave, intervals, stereo position, echo and detune variants. Frequency and duration are editable in the editor. Retro chiptune character, warm triangle-wave chiptune tone around 775 Hz, steady pitch, a quick 3-note arpeggio (0, 3, 10 semitones), clean, almost no noise, with a short magical echo tail. Duration 0.27 s, one-shot, no loop, no voice, no music. Export: WAV 44.1 kHz, 16-bit, mono, trimmed, peak -3 dBFS.
```

#### `sfx-ability-knight-ab2` – Schopnost: Rytíř 3 / Ability: Knight 3

- **Kde se používá:** přes katalog/editor (dynamické ID z dat prvku)
- **Spouštěč:** Parametrický zvukový podpis prvku: vlastní vlna, intervaly, stereo pozice, ozvěna a detune varianty. Frekvence a trvání jdou přepsat v editoru.
- **Současný zdroj:** WebAudio syntéza – vlna square, základní frekvence 710 Hz, skluz ×1.42, šum 23 %, arpeggio 0/7/12, stereo pan -0.08000000000000002, echo 0.16, throttle 85 ms
- **Délka:** 0.27 s, loop: ne
- **Prompt pro generátor:**

```text
Pixel-fantasy RPG sound effect, knight 3: Parametric sound signature for this element: its own wave, intervals, stereo position, echo and detune variants. Frequency and duration are editable in the editor. Retro chiptune character, bright square-wave chiptune tone around 710 Hz, pitch rising, a quick 3-note arpeggio (0, 7, 12 semitones), with a light noise layer, with a short magical echo tail. Duration 0.27 s, one-shot, no loop, no voice, no music. Export: WAV 44.1 kHz, 16-bit, mono, trimmed, peak -3 dBFS.
```

#### `sfx-ability-knight-ab3` – Schopnost: Rytíř 4 / Ability: Knight 4

- **Kde se používá:** přes katalog/editor (dynamické ID z dat prvku)
- **Spouštěč:** Parametrický zvukový podpis prvku: vlastní vlna, intervaly, stereo pozice, ozvěna a detune varianty. Frekvence a trvání jdou přepsat v editoru.
- **Současný zdroj:** WebAudio syntéza – vlna sine, základní frekvence 639 Hz, skluz ×0.62, šum 34 %, arpeggio 0/4/9, stereo pan 0.020000000000000018, echo 0.42, throttle 85 ms
- **Délka:** 0.27 s, loop: ne
- **Prompt pro generátor:**

```text
Pixel-fantasy RPG sound effect, knight 4: Parametric sound signature for this element: its own wave, intervals, stereo position, echo and detune variants. Frequency and duration are editable in the editor. Retro chiptune character, soft sine tone around 639 Hz, pitch falling, a quick 3-note arpeggio (0, 4, 9 semitones), with a light noise layer, with a short magical echo tail. Duration 0.27 s, one-shot, no loop, no voice, no music. Export: WAV 44.1 kHz, 16-bit, mono, trimmed, peak -3 dBFS.
```

#### `sfx-ability-hunter-ab0` – Schopnost: Lovec 1 / Ability: Hunter 1

- **Kde se používá:** přes katalog/editor (dynamické ID z dat prvku)
- **Spouštěč:** Parametrický zvukový podpis prvku: vlastní vlna, intervaly, stereo pozice, ozvěna a detune varianty. Frekvence a trvání jdou přepsat v editoru.
- **Současný zdroj:** WebAudio syntéza – vlna sine, základní frekvence 551 Hz, skluz ×0.94, šum 34 %, arpeggio 0/3/10, stereo pan -0.28, echo 0.16, throttle 85 ms
- **Délka:** 0.30 s, loop: ne
- **Prompt pro generátor:**

```text
Pixel-fantasy RPG sound effect, hunter 1: Parametric sound signature for this element: its own wave, intervals, stereo position, echo and detune variants. Frequency and duration are editable in the editor. Retro chiptune character, soft sine tone around 551 Hz, steady pitch, a quick 3-note arpeggio (0, 3, 10 semitones), with a light noise layer, with a short magical echo tail. Duration 0.30 s, one-shot, no loop, no voice, no music. Export: WAV 44.1 kHz, 16-bit, mono, trimmed, peak -3 dBFS.
```

#### `sfx-ability-hunter-ab1` – Schopnost: Lovec 2 / Ability: Hunter 2

- **Kde se používá:** přes katalog/editor (dynamické ID z dat prvku)
- **Spouštěč:** Parametrický zvukový podpis prvku: vlastní vlna, intervaly, stereo pozice, ozvěna a detune varianty. Frekvence a trvání jdou přepsat v editoru.
- **Současný zdroj:** WebAudio syntéza – vlna sawtooth, základní frekvence 517 Hz, skluz ×1.42, šum 45 %, arpeggio 0/7/12, stereo pan -0.18000000000000002, echo 0.16, throttle 85 ms
- **Délka:** 0.30 s, loop: ne
- **Prompt pro generátor:**

```text
Pixel-fantasy RPG sound effect, hunter 2: Parametric sound signature for this element: its own wave, intervals, stereo position, echo and detune variants. Frequency and duration are editable in the editor. Retro chiptune character, gritty sawtooth chiptune tone around 517 Hz, pitch rising, a quick 3-note arpeggio (0, 7, 12 semitones), with a light noise layer, with a short magical echo tail. Duration 0.30 s, one-shot, no loop, no voice, no music. Export: WAV 44.1 kHz, 16-bit, mono, trimmed, peak -3 dBFS.
```

#### `sfx-ability-hunter-ab2` – Schopnost: Lovec 3 / Ability: Hunter 3

- **Kde se používá:** přes katalog/editor (dynamické ID z dat prvku)
- **Spouštěč:** Parametrický zvukový podpis prvku: vlastní vlna, intervaly, stereo pozice, ozvěna a detune varianty. Frekvence a trvání jdou přepsat v editoru.
- **Současný zdroj:** WebAudio syntéza – vlna triangle, základní frekvence 797 Hz, skluz ×0.62, šum 12 %, arpeggio 0/4/9, stereo pan -0.08000000000000002, echo 0.16, throttle 85 ms
- **Délka:** 0.30 s, loop: ne
- **Prompt pro generátor:**

```text
Pixel-fantasy RPG sound effect, hunter 3: Parametric sound signature for this element: its own wave, intervals, stereo position, echo and detune variants. Frequency and duration are editable in the editor. Retro chiptune character, warm triangle-wave chiptune tone around 797 Hz, pitch falling, a quick 3-note arpeggio (0, 4, 9 semitones), clean, almost no noise, with a short magical echo tail. Duration 0.30 s, one-shot, no loop, no voice, no music. Export: WAV 44.1 kHz, 16-bit, mono, trimmed, peak -3 dBFS.
```

#### `sfx-ability-hunter-ab3` – Schopnost: Lovec 4 / Ability: Hunter 4

- **Kde se používá:** přes katalog/editor (dynamické ID z dat prvku)
- **Spouštěč:** Parametrický zvukový podpis prvku: vlastní vlna, intervaly, stereo pozice, ozvěna a detune varianty. Frekvence a trvání jdou přepsat v editoru.
- **Současný zdroj:** WebAudio syntéza – vlna square, základní frekvence 717 Hz, skluz ×0.94, šum 23 %, arpeggio 0/9/16, stereo pan 0.020000000000000018, echo 0.42, throttle 85 ms
- **Délka:** 0.30 s, loop: ne
- **Prompt pro generátor:**

```text
Pixel-fantasy RPG sound effect, hunter 4: Parametric sound signature for this element: its own wave, intervals, stereo position, echo and detune variants. Frequency and duration are editable in the editor. Retro chiptune character, bright square-wave chiptune tone around 717 Hz, steady pitch, a quick 3-note arpeggio (0, 9, 16 semitones), with a light noise layer, with a short magical echo tail. Duration 0.30 s, one-shot, no loop, no voice, no music. Export: WAV 44.1 kHz, 16-bit, mono, trimmed, peak -3 dBFS.
```

#### `sfx-ability-mage-ab0` – Schopnost: Mág 1 / Ability: Mage 1

- **Kde se používá:** přes katalog/editor (dynamické ID z dat prvku)
- **Spouštěč:** Parametrický zvukový podpis prvku: vlastní vlna, intervaly, stereo pozice, ozvěna a detune varianty. Frekvence a trvání jdou přepsat v editoru.
- **Současný zdroj:** WebAudio syntéza – vlna square, základní frekvence 618 Hz, skluz ×1.42, šum 23 %, arpeggio 0/7/12, stereo pan -0.28, echo 0.16, throttle 85 ms
- **Délka:** 0.16 s, loop: ne
- **Prompt pro generátor:**

```text
Pixel-fantasy RPG sound effect, mage 1: Parametric sound signature for this element: its own wave, intervals, stereo position, echo and detune variants. Frequency and duration are editable in the editor. Retro chiptune character, bright square-wave chiptune tone around 618 Hz, pitch rising, a quick 3-note arpeggio (0, 7, 12 semitones), with a light noise layer, with a short magical echo tail. Duration 0.16 s, one-shot, no loop, no voice, no music. Export: WAV 44.1 kHz, 16-bit, mono, trimmed, peak -3 dBFS.
```

#### `sfx-ability-mage-ab1` – Schopnost: Mág 2 / Ability: Mage 2

- **Kde se používá:** přes katalog/editor (dynamické ID z dat prvku)
- **Spouštěč:** Parametrický zvukový podpis prvku: vlastní vlna, intervaly, stereo pozice, ozvěna a detune varianty. Frekvence a trvání jdou přepsat v editoru.
- **Současný zdroj:** WebAudio syntéza – vlna sine, základní frekvence 580 Hz, skluz ×0.62, šum 34 %, arpeggio 0/4/9, stereo pan -0.18000000000000002, echo 0.16, throttle 85 ms
- **Délka:** 0.16 s, loop: ne
- **Prompt pro generátor:**

```text
Pixel-fantasy RPG sound effect, mage 2: Parametric sound signature for this element: its own wave, intervals, stereo position, echo and detune variants. Frequency and duration are editable in the editor. Retro chiptune character, soft sine tone around 580 Hz, pitch falling, a quick 3-note arpeggio (0, 4, 9 semitones), with a light noise layer, with a short magical echo tail. Duration 0.16 s, one-shot, no loop, no voice, no music. Export: WAV 44.1 kHz, 16-bit, mono, trimmed, peak -3 dBFS.
```

#### `sfx-ability-mage-ab2` – Schopnost: Mág 3 / Ability: Mage 3

- **Kde se používá:** přes katalog/editor (dynamické ID z dat prvku)
- **Spouštěč:** Parametrický zvukový podpis prvku: vlastní vlna, intervaly, stereo pozice, ozvěna a detune varianty. Frekvence a trvání jdou přepsat v editoru.
- **Současný zdroj:** WebAudio syntéza – vlna sawtooth, základní frekvence 895 Hz, skluz ×0.94, šum 45 %, arpeggio 0/9/16, stereo pan -0.08000000000000002, echo 0.16, throttle 85 ms
- **Délka:** 0.16 s, loop: ne
- **Prompt pro generátor:**

```text
Pixel-fantasy RPG sound effect, mage 3: Parametric sound signature for this element: its own wave, intervals, stereo position, echo and detune variants. Frequency and duration are editable in the editor. Retro chiptune character, gritty sawtooth chiptune tone around 895 Hz, steady pitch, a quick 3-note arpeggio (0, 9, 16 semitones), with a light noise layer, with a short magical echo tail. Duration 0.16 s, one-shot, no loop, no voice, no music. Export: WAV 44.1 kHz, 16-bit, mono, trimmed, peak -3 dBFS.
```

#### `sfx-ability-mage-ab3` – Schopnost: Mág 4 / Ability: Mage 4

- **Kde se používá:** přes katalog/editor (dynamické ID z dat prvku)
- **Spouštěč:** Parametrický zvukový podpis prvku: vlastní vlna, intervaly, stereo pozice, ozvěna a detune varianty. Frekvence a trvání jdou přepsat v editoru.
- **Současný zdroj:** WebAudio syntéza – vlna triangle, základní frekvence 805 Hz, skluz ×1.42, šum 12 %, arpeggio 0/-4/7, stereo pan 0.020000000000000018, echo 0.42, throttle 85 ms
- **Délka:** 0.16 s, loop: ne
- **Prompt pro generátor:**

```text
Pixel-fantasy RPG sound effect, mage 4: Parametric sound signature for this element: its own wave, intervals, stereo position, echo and detune variants. Frequency and duration are editable in the editor. Retro chiptune character, warm triangle-wave chiptune tone around 805 Hz, pitch rising, a quick 3-note arpeggio (0, -4, 7 semitones), clean, almost no noise, with a short magical echo tail. Duration 0.16 s, one-shot, no loop, no voice, no music. Export: WAV 44.1 kHz, 16-bit, mono, trimmed, peak -3 dBFS.
```

#### `sfx-ability-cleric-ab0` – Schopnost: Klerik 1 / Ability: Cleric 1

- **Kde se používá:** přes katalog/editor (dynamické ID z dat prvku)
- **Spouštěč:** Parametrický zvukový podpis prvku: vlastní vlna, intervaly, stereo pozice, ozvěna a detune varianty. Frekvence a trvání jdou přepsat v editoru.
- **Současný zdroj:** WebAudio syntéza – vlna triangle, základní frekvence 413 Hz, skluz ×0.62, šum 12 %, arpeggio 0/4/9, stereo pan -0.28, echo 0.16, throttle 85 ms
- **Délka:** 0.20 s, loop: ne
- **Prompt pro generátor:**

```text
Pixel-fantasy RPG sound effect, cleric 1: Parametric sound signature for this element: its own wave, intervals, stereo position, echo and detune variants. Frequency and duration are editable in the editor. Retro chiptune character, warm triangle-wave chiptune tone around 413 Hz, pitch falling, a quick 3-note arpeggio (0, 4, 9 semitones), clean, almost no noise, with a short magical echo tail. Duration 0.20 s, one-shot, no loop, no voice, no music. Export: WAV 44.1 kHz, 16-bit, mono, trimmed, peak -3 dBFS.
```

#### `sfx-ability-cleric-ab1` – Schopnost: Klerik 2 / Ability: Cleric 2

- **Kde se používá:** přes katalog/editor (dynamické ID z dat prvku)
- **Spouštěč:** Parametrický zvukový podpis prvku: vlastní vlna, intervaly, stereo pozice, ozvěna a detune varianty. Frekvence a trvání jdou přepsat v editoru.
- **Současný zdroj:** WebAudio syntéza – vlna square, základní frekvence 652 Hz, skluz ×0.94, šum 23 %, arpeggio 0/9/16, stereo pan -0.18000000000000002, echo 0.16, throttle 85 ms
- **Délka:** 0.20 s, loop: ne
- **Prompt pro generátor:**

```text
Pixel-fantasy RPG sound effect, cleric 2: Parametric sound signature for this element: its own wave, intervals, stereo position, echo and detune variants. Frequency and duration are editable in the editor. Retro chiptune character, bright square-wave chiptune tone around 652 Hz, steady pitch, a quick 3-note arpeggio (0, 9, 16 semitones), with a light noise layer, with a short magical echo tail. Duration 0.20 s, one-shot, no loop, no voice, no music. Export: WAV 44.1 kHz, 16-bit, mono, trimmed, peak -3 dBFS.
```

#### `sfx-ability-cleric-ab2` – Schopnost: Klerik 3 / Ability: Cleric 3

- **Kde se používá:** přes katalog/editor (dynamické ID z dat prvku)
- **Spouštěč:** Parametrický zvukový podpis prvku: vlastní vlna, intervaly, stereo pozice, ozvěna a detune varianty. Frekvence a trvání jdou přepsat v editoru.
- **Současný zdroj:** WebAudio syntéza – vlna sine, základní frekvence 597 Hz, skluz ×1.42, šum 34 %, arpeggio 0/-4/7, stereo pan -0.08000000000000002, echo 0.16, throttle 85 ms
- **Délka:** 0.20 s, loop: ne
- **Prompt pro generátor:**

```text
Pixel-fantasy RPG sound effect, cleric 3: Parametric sound signature for this element: its own wave, intervals, stereo position, echo and detune variants. Frequency and duration are editable in the editor. Retro chiptune character, soft sine tone around 597 Hz, pitch rising, a quick 3-note arpeggio (0, -4, 7 semitones), with a light noise layer, with a short magical echo tail. Duration 0.20 s, one-shot, no loop, no voice, no music. Export: WAV 44.1 kHz, 16-bit, mono, trimmed, peak -3 dBFS.
```

#### `sfx-ability-cleric-ab3` – Schopnost: Klerik 4 / Ability: Cleric 4

- **Kde se používá:** přes katalog/editor (dynamické ID z dat prvku)
- **Spouštěč:** Parametrický zvukový podpis prvku: vlastní vlna, intervaly, stereo pozice, ozvěna a detune varianty. Frekvence a trvání jdou přepsat v editoru.
- **Současný zdroj:** WebAudio syntéza – vlna sawtooth, základní frekvence 904 Hz, skluz ×0.62, šum 45 %, arpeggio 0/5/12, stereo pan 0.020000000000000018, echo 0.42, throttle 85 ms
- **Délka:** 0.20 s, loop: ne
- **Prompt pro generátor:**

```text
Pixel-fantasy RPG sound effect, cleric 4: Parametric sound signature for this element: its own wave, intervals, stereo position, echo and detune variants. Frequency and duration are editable in the editor. Retro chiptune character, gritty sawtooth chiptune tone around 904 Hz, pitch falling, a quick 3-note arpeggio (0, 5, 12 semitones), with a light noise layer, with a short magical echo tail. Duration 0.20 s, one-shot, no loop, no voice, no music. Export: WAV 44.1 kHz, 16-bit, mono, trimmed, peak -3 dBFS.
```

#### `sfx-ability-rogue-ab0` – Schopnost: Zloděj 1 / Ability: Rogue 1

- **Kde se používá:** přes katalog/editor (dynamické ID z dat prvku)
- **Spouštěč:** Parametrický zvukový podpis prvku: vlastní vlna, intervaly, stereo pozice, ozvěna a detune varianty. Frekvence a trvání jdou přepsat v editoru.
- **Současný zdroj:** WebAudio syntéza – vlna sawtooth, základní frekvence 463 Hz, skluz ×0.94, šum 45 %, arpeggio 0/9/16, stereo pan -0.28, echo 0.16, throttle 85 ms
- **Délka:** 0.23 s, loop: ne
- **Prompt pro generátor:**

```text
Pixel-fantasy RPG sound effect, rogue 1: Parametric sound signature for this element: its own wave, intervals, stereo position, echo and detune variants. Frequency and duration are editable in the editor. Retro chiptune character, gritty sawtooth chiptune tone around 463 Hz, steady pitch, a quick 3-note arpeggio (0, 9, 16 semitones), with a light noise layer, with a short magical echo tail. Duration 0.23 s, one-shot, no loop, no voice, no music. Export: WAV 44.1 kHz, 16-bit, mono, trimmed, peak -3 dBFS.
```

#### `sfx-ability-rogue-ab1` – Schopnost: Zloděj 2 / Ability: Rogue 2

- **Kde se používá:** přes katalog/editor (dynamické ID z dat prvku)
- **Spouštěč:** Parametrický zvukový podpis prvku: vlastní vlna, intervaly, stereo pozice, ozvěna a detune varianty. Frekvence a trvání jdou přepsat v editoru.
- **Současný zdroj:** WebAudio syntéza – vlna triangle, základní frekvence 731 Hz, skluz ×1.42, šum 12 %, arpeggio 0/-4/7, stereo pan -0.18000000000000002, echo 0.16, throttle 85 ms
- **Délka:** 0.23 s, loop: ne
- **Prompt pro generátor:**

```text
Pixel-fantasy RPG sound effect, rogue 2: Parametric sound signature for this element: its own wave, intervals, stereo position, echo and detune variants. Frequency and duration are editable in the editor. Retro chiptune character, warm triangle-wave chiptune tone around 731 Hz, pitch rising, a quick 3-note arpeggio (0, -4, 7 semitones), clean, almost no noise, with a short magical echo tail. Duration 0.23 s, one-shot, no loop, no voice, no music. Export: WAV 44.1 kHz, 16-bit, mono, trimmed, peak -3 dBFS.
```

#### `sfx-ability-rogue-ab2` – Schopnost: Zloděj 3 / Ability: Rogue 3

- **Kde se používá:** přes katalog/editor (dynamické ID z dat prvku)
- **Spouštěč:** Parametrický zvukový podpis prvku: vlastní vlna, intervaly, stereo pozice, ozvěna a detune varianty. Frekvence a trvání jdou přepsat v editoru.
- **Současný zdroj:** WebAudio syntéza – vlna square, základní frekvence 670 Hz, skluz ×0.62, šum 23 %, arpeggio 0/5/12, stereo pan -0.08000000000000002, echo 0.16, throttle 85 ms
- **Délka:** 0.23 s, loop: ne
- **Prompt pro generátor:**

```text
Pixel-fantasy RPG sound effect, rogue 3: Parametric sound signature for this element: its own wave, intervals, stereo position, echo and detune variants. Frequency and duration are editable in the editor. Retro chiptune character, bright square-wave chiptune tone around 670 Hz, pitch falling, a quick 3-note arpeggio (0, 5, 12 semitones), with a light noise layer, with a short magical echo tail. Duration 0.23 s, one-shot, no loop, no voice, no music. Export: WAV 44.1 kHz, 16-bit, mono, trimmed, peak -3 dBFS.
```

#### `sfx-ability-rogue-ab3` – Schopnost: Zloděj 4 / Ability: Rogue 4

- **Kde se používá:** přes katalog/editor (dynamické ID z dat prvku)
- **Spouštěč:** Parametrický zvukový podpis prvku: vlastní vlna, intervaly, stereo pozice, ozvěna a detune varianty. Frekvence a trvání jdou přepsat v editoru.
- **Současný zdroj:** WebAudio syntéza – vlna sine, základní frekvence 1014 Hz, skluz ×0.94, šum 34 %, arpeggio 0/3/10, stereo pan 0.020000000000000018, echo 0.42, throttle 85 ms
- **Délka:** 0.23 s, loop: ne
- **Prompt pro generátor:**

```text
Pixel-fantasy RPG sound effect, rogue 4: Parametric sound signature for this element: its own wave, intervals, stereo position, echo and detune variants. Frequency and duration are editable in the editor. Retro chiptune character, soft sine tone around 1014 Hz, steady pitch, a quick 3-note arpeggio (0, 3, 10 semitones), with a light noise layer, with a short magical echo tail. Duration 0.23 s, one-shot, no loop, no voice, no music. Export: WAV 44.1 kHz, 16-bit, mono, trimmed, peak -3 dBFS.
```

#### `sfx-ability-necromancer-ab0` – Schopnost: Nekromant 1 / Ability: Necromancer 1

- **Kde se používá:** přes katalog/editor (dynamické ID z dat prvku)
- **Spouštěč:** Parametrický zvukový podpis prvku: vlastní vlna, intervaly, stereo pozice, ozvěna a detune varianty. Frekvence a trvání jdou přepsat v editoru.
- **Současný zdroj:** WebAudio syntéza – vlna sine, základní frekvence 520 Hz, skluz ×1.42, šum 34 %, arpeggio 0/-4/7, stereo pan -0.28, echo 0.16, throttle 85 ms
- **Délka:** 0.27 s, loop: ne
- **Prompt pro generátor:**

```text
Pixel-fantasy RPG sound effect, necromancer 1: Parametric sound signature for this element: its own wave, intervals, stereo position, echo and detune variants. Frequency and duration are editable in the editor. Retro chiptune character, soft sine tone around 520 Hz, pitch rising, a quick 3-note arpeggio (0, -4, 7 semitones), with a light noise layer, with a short magical echo tail. Duration 0.27 s, one-shot, no loop, no voice, no music. Export: WAV 44.1 kHz, 16-bit, mono, trimmed, peak -3 dBFS.
```

#### `sfx-ability-necromancer-ab1` – Schopnost: Nekromant 2 / Ability: Necromancer 2

- **Kde se používá:** přes katalog/editor (dynamické ID z dat prvku)
- **Spouštěč:** Parametrický zvukový podpis prvku: vlastní vlna, intervaly, stereo pozice, ozvěna a detune varianty. Frekvence a trvání jdou přepsat v editoru.
- **Současný zdroj:** WebAudio syntéza – vlna sawtooth, základní frekvence 488 Hz, skluz ×0.62, šum 45 %, arpeggio 0/5/12, stereo pan -0.18000000000000002, echo 0.16, throttle 85 ms
- **Délka:** 0.27 s, loop: ne
- **Prompt pro generátor:**

```text
Pixel-fantasy RPG sound effect, necromancer 2: Parametric sound signature for this element: its own wave, intervals, stereo position, echo and detune variants. Frequency and duration are editable in the editor. Retro chiptune character, gritty sawtooth chiptune tone around 488 Hz, pitch falling, a quick 3-note arpeggio (0, 5, 12 semitones), with a light noise layer, with a short magical echo tail. Duration 0.27 s, one-shot, no loop, no voice, no music. Export: WAV 44.1 kHz, 16-bit, mono, trimmed, peak -3 dBFS.
```

#### `sfx-ability-necromancer-ab2` – Schopnost: Nekromant 3 / Ability: Necromancer 3

- **Kde se používá:** přes katalog/editor (dynamické ID z dat prvku)
- **Spouštěč:** Parametrický zvukový podpis prvku: vlastní vlna, intervaly, stereo pozice, ozvěna a detune varianty. Frekvence a trvání jdou přepsat v editoru.
- **Současný zdroj:** WebAudio syntéza – vlna triangle, základní frekvence 752 Hz, skluz ×0.94, šum 12 %, arpeggio 0/3/10, stereo pan -0.08000000000000002, echo 0.16, throttle 85 ms
- **Délka:** 0.27 s, loop: ne
- **Prompt pro generátor:**

```text
Pixel-fantasy RPG sound effect, necromancer 3: Parametric sound signature for this element: its own wave, intervals, stereo position, echo and detune variants. Frequency and duration are editable in the editor. Retro chiptune character, warm triangle-wave chiptune tone around 752 Hz, steady pitch, a quick 3-note arpeggio (0, 3, 10 semitones), clean, almost no noise, with a short magical echo tail. Duration 0.27 s, one-shot, no loop, no voice, no music. Export: WAV 44.1 kHz, 16-bit, mono, trimmed, peak -3 dBFS.
```

#### `sfx-ability-necromancer-ab3` – Schopnost: Nekromant 4 / Ability: Necromancer 4

- **Kde se používá:** přes katalog/editor (dynamické ID z dat prvku)
- **Spouštěč:** Parametrický zvukový podpis prvku: vlastní vlna, intervaly, stereo pozice, ozvěna a detune varianty. Frekvence a trvání jdou přepsat v editoru.
- **Současný zdroj:** WebAudio syntéza – vlna square, základní frekvence 677 Hz, skluz ×1.42, šum 23 %, arpeggio 0/7/12, stereo pan 0.020000000000000018, echo 0.42, throttle 85 ms
- **Délka:** 0.27 s, loop: ne
- **Prompt pro generátor:**

```text
Pixel-fantasy RPG sound effect, necromancer 4: Parametric sound signature for this element: its own wave, intervals, stereo position, echo and detune variants. Frequency and duration are editable in the editor. Retro chiptune character, bright square-wave chiptune tone around 677 Hz, pitch rising, a quick 3-note arpeggio (0, 7, 12 semitones), with a light noise layer, with a short magical echo tail. Duration 0.27 s, one-shot, no loop, no voice, no music. Export: WAV 44.1 kHz, 16-bit, mono, trimmed, peak -3 dBFS.
```

#### `sfx-ability-paladin-ab0` – Schopnost: Paladin 1 / Ability: Paladin 1

- **Kde se používá:** přes katalog/editor (dynamické ID z dat prvku)
- **Spouštěč:** Parametrický zvukový podpis prvku: vlastní vlna, intervaly, stereo pozice, ozvěna a detune varianty. Frekvence a trvání jdou přepsat v editoru.
- **Současný zdroj:** WebAudio syntéza – vlna square, základní frekvence 584 Hz, skluz ×0.62, šum 23 %, arpeggio 0/5/12, stereo pan -0.28, echo 0.16, throttle 85 ms
- **Délka:** 0.30 s, loop: ne
- **Prompt pro generátor:**

```text
Pixel-fantasy RPG sound effect, paladin 1: Parametric sound signature for this element: its own wave, intervals, stereo position, echo and detune variants. Frequency and duration are editable in the editor. Retro chiptune character, bright square-wave chiptune tone around 584 Hz, pitch falling, a quick 3-note arpeggio (0, 5, 12 semitones), with a light noise layer, with a short magical echo tail. Duration 0.30 s, one-shot, no loop, no voice, no music. Export: WAV 44.1 kHz, 16-bit, mono, trimmed, peak -3 dBFS.
```

#### `sfx-ability-paladin-ab1` – Schopnost: Paladin 2 / Ability: Paladin 2

- **Kde se používá:** přes katalog/editor (dynamické ID z dat prvku)
- **Spouštěč:** Parametrický zvukový podpis prvku: vlastní vlna, intervaly, stereo pozice, ozvěna a detune varianty. Frekvence a trvání jdou přepsat v editoru.
- **Současný zdroj:** WebAudio syntéza – vlna sine, základní frekvence 548 Hz, skluz ×0.94, šum 34 %, arpeggio 0/3/10, stereo pan -0.18000000000000002, echo 0.16, throttle 85 ms
- **Délka:** 0.30 s, loop: ne
- **Prompt pro generátor:**

```text
Pixel-fantasy RPG sound effect, paladin 2: Parametric sound signature for this element: its own wave, intervals, stereo position, echo and detune variants. Frequency and duration are editable in the editor. Retro chiptune character, soft sine tone around 548 Hz, steady pitch, a quick 3-note arpeggio (0, 3, 10 semitones), with a light noise layer, with a short magical echo tail. Duration 0.30 s, one-shot, no loop, no voice, no music. Export: WAV 44.1 kHz, 16-bit, mono, trimmed, peak -3 dBFS.
```

#### `sfx-ability-paladin-ab2` – Schopnost: Paladin 3 / Ability: Paladin 3

- **Kde se používá:** přes katalog/editor (dynamické ID z dat prvku)
- **Spouštěč:** Parametrický zvukový podpis prvku: vlastní vlna, intervaly, stereo pozice, ozvěna a detune varianty. Frekvence a trvání jdou přepsat v editoru.
- **Současný zdroj:** WebAudio syntéza – vlna sawtooth, základní frekvence 844 Hz, skluz ×1.42, šum 45 %, arpeggio 0/7/12, stereo pan -0.08000000000000002, echo 0.16, throttle 85 ms
- **Délka:** 0.30 s, loop: ne
- **Prompt pro generátor:**

```text
Pixel-fantasy RPG sound effect, paladin 3: Parametric sound signature for this element: its own wave, intervals, stereo position, echo and detune variants. Frequency and duration are editable in the editor. Retro chiptune character, gritty sawtooth chiptune tone around 844 Hz, pitch rising, a quick 3-note arpeggio (0, 7, 12 semitones), with a light noise layer, with a short magical echo tail. Duration 0.30 s, one-shot, no loop, no voice, no music. Export: WAV 44.1 kHz, 16-bit, mono, trimmed, peak -3 dBFS.
```

#### `sfx-ability-paladin-ab3` – Schopnost: Paladin 4 / Ability: Paladin 4

- **Kde se používá:** přes katalog/editor (dynamické ID z dat prvku)
- **Spouštěč:** Parametrický zvukový podpis prvku: vlastní vlna, intervaly, stereo pozice, ozvěna a detune varianty. Frekvence a trvání jdou přepsat v editoru.
- **Současný zdroj:** WebAudio syntéza – vlna triangle, základní frekvence 760 Hz, skluz ×0.62, šum 12 %, arpeggio 0/4/9, stereo pan 0.020000000000000018, echo 0.42, throttle 85 ms
- **Délka:** 0.30 s, loop: ne
- **Prompt pro generátor:**

```text
Pixel-fantasy RPG sound effect, paladin 4: Parametric sound signature for this element: its own wave, intervals, stereo position, echo and detune variants. Frequency and duration are editable in the editor. Retro chiptune character, warm triangle-wave chiptune tone around 760 Hz, pitch falling, a quick 3-note arpeggio (0, 4, 9 semitones), clean, almost no noise, with a short magical echo tail. Duration 0.30 s, one-shot, no loop, no voice, no music. Export: WAV 44.1 kHz, 16-bit, mono, trimmed, peak -3 dBFS.
```

#### `sfx-ability-warlock-ab0` – Schopnost: Černokněžník 1 / Ability: Warlock 1

- **Kde se používá:** přes katalog/editor (dynamické ID z dat prvku)
- **Spouštěč:** Parametrický zvukový podpis prvku: vlastní vlna, intervaly, stereo pozice, ozvěna a detune varianty. Frekvence a trvání jdou přepsat v editoru.
- **Současný zdroj:** WebAudio syntéza – vlna triangle, základní frekvence 655 Hz, skluz ×0.94, šum 12 %, arpeggio 0/3/10, stereo pan -0.28, echo 0.16, throttle 85 ms
- **Délka:** 0.16 s, loop: ne
- **Prompt pro generátor:**

```text
Pixel-fantasy RPG sound effect, warlock 1: Parametric sound signature for this element: its own wave, intervals, stereo position, echo and detune variants. Frequency and duration are editable in the editor. Retro chiptune character, warm triangle-wave chiptune tone around 655 Hz, steady pitch, a quick 3-note arpeggio (0, 3, 10 semitones), clean, almost no noise, with a short magical echo tail. Duration 0.16 s, one-shot, no loop, no voice, no music. Export: WAV 44.1 kHz, 16-bit, mono, trimmed, peak -3 dBFS.
```

#### `sfx-ability-warlock-ab1` – Schopnost: Černokněžník 2 / Ability: Warlock 2

- **Kde se používá:** přes katalog/editor (dynamické ID z dat prvku)
- **Spouštěč:** Parametrický zvukový podpis prvku: vlastní vlna, intervaly, stereo pozice, ozvěna a detune varianty. Frekvence a trvání jdou přepsat v editoru.
- **Současný zdroj:** WebAudio syntéza – vlna square, základní frekvence 615 Hz, skluz ×1.42, šum 23 %, arpeggio 0/7/12, stereo pan -0.18000000000000002, echo 0.16, throttle 85 ms
- **Délka:** 0.16 s, loop: ne
- **Prompt pro generátor:**

```text
Pixel-fantasy RPG sound effect, warlock 2: Parametric sound signature for this element: its own wave, intervals, stereo position, echo and detune variants. Frequency and duration are editable in the editor. Retro chiptune character, bright square-wave chiptune tone around 615 Hz, pitch rising, a quick 3-note arpeggio (0, 7, 12 semitones), with a light noise layer, with a short magical echo tail. Duration 0.16 s, one-shot, no loop, no voice, no music. Export: WAV 44.1 kHz, 16-bit, mono, trimmed, peak -3 dBFS.
```

#### `sfx-ability-warlock-ab2` – Schopnost: Černokněžník 3 / Ability: Warlock 3

- **Kde se používá:** přes katalog/editor (dynamické ID z dat prvku)
- **Spouštěč:** Parametrický zvukový podpis prvku: vlastní vlna, intervaly, stereo pozice, ozvěna a detune varianty. Frekvence a trvání jdou přepsat v editoru.
- **Současný zdroj:** WebAudio syntéza – vlna sine, základní frekvence 564 Hz, skluz ×0.62, šum 34 %, arpeggio 0/4/9, stereo pan -0.08000000000000002, echo 0.16, throttle 85 ms
- **Délka:** 0.16 s, loop: ne
- **Prompt pro generátor:**

```text
Pixel-fantasy RPG sound effect, warlock 3: Parametric sound signature for this element: its own wave, intervals, stereo position, echo and detune variants. Frequency and duration are editable in the editor. Retro chiptune character, soft sine tone around 564 Hz, pitch falling, a quick 3-note arpeggio (0, 4, 9 semitones), with a light noise layer, with a short magical echo tail. Duration 0.16 s, one-shot, no loop, no voice, no music. Export: WAV 44.1 kHz, 16-bit, mono, trimmed, peak -3 dBFS.
```

#### `sfx-ability-warlock-ab3` – Schopnost: Černokněžník 4 / Ability: Warlock 4

- **Kde se používá:** přes katalog/editor (dynamické ID z dat prvku)
- **Spouštěč:** Parametrický zvukový podpis prvku: vlastní vlna, intervaly, stereo pozice, ozvěna a detune varianty. Frekvence a trvání jdou přepsat v editoru.
- **Současný zdroj:** WebAudio syntéza – vlna sawtooth, základní frekvence 853 Hz, skluz ×0.94, šum 45 %, arpeggio 0/9/16, stereo pan 0.020000000000000018, echo 0.42, throttle 85 ms
- **Délka:** 0.16 s, loop: ne
- **Prompt pro generátor:**

```text
Pixel-fantasy RPG sound effect, warlock 4: Parametric sound signature for this element: its own wave, intervals, stereo position, echo and detune variants. Frequency and duration are editable in the editor. Retro chiptune character, gritty sawtooth chiptune tone around 853 Hz, steady pitch, a quick 3-note arpeggio (0, 9, 16 semitones), with a light noise layer, with a short magical echo tail. Duration 0.16 s, one-shot, no loop, no voice, no music. Export: WAV 44.1 kHz, 16-bit, mono, trimmed, peak -3 dBFS.
```

#### `sfx-ability-bard-ab0` – Schopnost: Bard 1 / Ability: Bard 1

- **Kde se používá:** přes katalog/editor (dynamické ID z dat prvku)
- **Spouštěč:** Parametrický zvukový podpis prvku: vlastní vlna, intervaly, stereo pozice, ozvěna a detune varianty. Frekvence a trvání jdou přepsat v editoru.
- **Současný zdroj:** WebAudio syntéza – vlna sawtooth, základní frekvence 437 Hz, skluz ×1.42, šum 45 %, arpeggio 0/7/12, stereo pan -0.28, echo 0.16, throttle 85 ms
- **Délka:** 0.20 s, loop: ne
- **Prompt pro generátor:**

```text
Pixel-fantasy RPG sound effect, bard 1: Parametric sound signature for this element: its own wave, intervals, stereo position, echo and detune variants. Frequency and duration are editable in the editor. Retro chiptune character, gritty sawtooth chiptune tone around 437 Hz, pitch rising, a quick 3-note arpeggio (0, 7, 12 semitones), with a light noise layer, with a short magical echo tail. Duration 0.20 s, one-shot, no loop, no voice, no music. Export: WAV 44.1 kHz, 16-bit, mono, trimmed, peak -3 dBFS.
```

#### `sfx-ability-bard-ab1` – Schopnost: Bard 2 / Ability: Bard 2

- **Kde se používá:** přes katalog/editor (dynamické ID z dat prvku)
- **Spouštěč:** Parametrický zvukový podpis prvku: vlastní vlna, intervaly, stereo pozice, ozvěna a detune varianty. Frekvence a trvání jdou přepsat v editoru.
- **Současný zdroj:** WebAudio syntéza – vlna triangle, základní frekvence 690 Hz, skluz ×0.62, šum 12 %, arpeggio 0/4/9, stereo pan -0.18000000000000002, echo 0.16, throttle 85 ms
- **Délka:** 0.20 s, loop: ne
- **Prompt pro generátor:**

```text
Pixel-fantasy RPG sound effect, bard 2: Parametric sound signature for this element: its own wave, intervals, stereo position, echo and detune variants. Frequency and duration are editable in the editor. Retro chiptune character, warm triangle-wave chiptune tone around 690 Hz, pitch falling, a quick 3-note arpeggio (0, 4, 9 semitones), clean, almost no noise, with a short magical echo tail. Duration 0.20 s, one-shot, no loop, no voice, no music. Export: WAV 44.1 kHz, 16-bit, mono, trimmed, peak -3 dBFS.
```

#### `sfx-ability-bard-ab2` – Schopnost: Bard 3 / Ability: Bard 3

- **Kde se používá:** přes katalog/editor (dynamické ID z dat prvku)
- **Spouštěč:** Parametrický zvukový podpis prvku: vlastní vlna, intervaly, stereo pozice, ozvěna a detune varianty. Frekvence a trvání jdou přepsat v editoru.
- **Současný zdroj:** WebAudio syntéza – vlna square, základní frekvence 633 Hz, skluz ×0.94, šum 23 %, arpeggio 0/9/16, stereo pan -0.08000000000000002, echo 0.16, throttle 85 ms
- **Délka:** 0.20 s, loop: ne
- **Prompt pro generátor:**

```text
Pixel-fantasy RPG sound effect, bard 3: Parametric sound signature for this element: its own wave, intervals, stereo position, echo and detune variants. Frequency and duration are editable in the editor. Retro chiptune character, bright square-wave chiptune tone around 633 Hz, steady pitch, a quick 3-note arpeggio (0, 9, 16 semitones), with a light noise layer, with a short magical echo tail. Duration 0.20 s, one-shot, no loop, no voice, no music. Export: WAV 44.1 kHz, 16-bit, mono, trimmed, peak -3 dBFS.
```

#### `sfx-ability-bard-ab3` – Schopnost: Bard 4 / Ability: Bard 4

- **Kde se používá:** přes katalog/editor (dynamické ID z dat prvku)
- **Spouštěč:** Parametrický zvukový podpis prvku: vlastní vlna, intervaly, stereo pozice, ozvěna a detune varianty. Frekvence a trvání jdou přepsat v editoru.
- **Současný zdroj:** WebAudio syntéza – vlna sine, základní frekvence 957 Hz, skluz ×1.42, šum 34 %, arpeggio 0/-4/7, stereo pan 0.020000000000000018, echo 0.42, throttle 85 ms
- **Délka:** 0.20 s, loop: ne
- **Prompt pro generátor:**

```text
Pixel-fantasy RPG sound effect, bard 4: Parametric sound signature for this element: its own wave, intervals, stereo position, echo and detune variants. Frequency and duration are editable in the editor. Retro chiptune character, soft sine tone around 957 Hz, pitch rising, a quick 3-note arpeggio (0, -4, 7 semitones), with a light noise layer, with a short magical echo tail. Duration 0.20 s, one-shot, no loop, no voice, no music. Export: WAV 44.1 kHz, 16-bit, mono, trimmed, peak -3 dBFS.
```

#### `sfx-ability-dawnwarden-ab0` – Schopnost: Strážce úsvitu 1 / Ability: Dawn Warden 1

- **Kde se používá:** přes katalog/editor (dynamické ID z dat prvku)
- **Spouštěč:** Parametrický zvukový podpis prvku: vlastní vlna, intervaly, stereo pozice, ozvěna a detune varianty. Frekvence a trvání jdou přepsat v editoru.
- **Současný zdroj:** WebAudio syntéza – vlna sine, základní frekvence 491 Hz, skluz ×0.62, šum 34 %, arpeggio 0/4/9, stereo pan -0.28, echo 0.16, throttle 85 ms
- **Délka:** 0.23 s, loop: ne
- **Prompt pro generátor:**

```text
Pixel-fantasy RPG sound effect, dawn warden 1: Parametric sound signature for this element: its own wave, intervals, stereo position, echo and detune variants. Frequency and duration are editable in the editor. Retro chiptune character, soft sine tone around 491 Hz, pitch falling, a quick 3-note arpeggio (0, 4, 9 semitones), with a light noise layer, with a short magical echo tail. Duration 0.23 s, one-shot, no loop, no voice, no music. Export: WAV 44.1 kHz, 16-bit, mono, trimmed, peak -3 dBFS.
```

#### `sfx-ability-dawnwarden-ab1` – Schopnost: Strážce úsvitu 2 / Ability: Dawn Warden 2

- **Kde se používá:** přes katalog/editor (dynamické ID z dat prvku)
- **Spouštěč:** Parametrický zvukový podpis prvku: vlastní vlna, intervaly, stereo pozice, ozvěna a detune varianty. Frekvence a trvání jdou přepsat v editoru.
- **Současný zdroj:** WebAudio syntéza – vlna sawtooth, základní frekvence 775 Hz, skluz ×0.94, šum 45 %, arpeggio 0/9/16, stereo pan -0.18000000000000002, echo 0.16, throttle 85 ms
- **Délka:** 0.23 s, loop: ne
- **Prompt pro generátor:**

```text
Pixel-fantasy RPG sound effect, dawn warden 2: Parametric sound signature for this element: its own wave, intervals, stereo position, echo and detune variants. Frequency and duration are editable in the editor. Retro chiptune character, gritty sawtooth chiptune tone around 775 Hz, steady pitch, a quick 3-note arpeggio (0, 9, 16 semitones), with a light noise layer, with a short magical echo tail. Duration 0.23 s, one-shot, no loop, no voice, no music. Export: WAV 44.1 kHz, 16-bit, mono, trimmed, peak -3 dBFS.
```

#### `sfx-ability-dawnwarden-ab2` – Schopnost: Strážce úsvitu 3 / Ability: Dawn Warden 3

- **Kde se používá:** přes katalog/editor (dynamické ID z dat prvku)
- **Spouštěč:** Parametrický zvukový podpis prvku: vlastní vlna, intervaly, stereo pozice, ozvěna a detune varianty. Frekvence a trvání jdou přepsat v editoru.
- **Současný zdroj:** WebAudio syntéza – vlna triangle, základní frekvence 710 Hz, skluz ×1.42, šum 12 %, arpeggio 0/-4/7, stereo pan -0.08000000000000002, echo 0.16, throttle 85 ms
- **Délka:** 0.23 s, loop: ne
- **Prompt pro generátor:**

```text
Pixel-fantasy RPG sound effect, dawn warden 3: Parametric sound signature for this element: its own wave, intervals, stereo position, echo and detune variants. Frequency and duration are editable in the editor. Retro chiptune character, warm triangle-wave chiptune tone around 710 Hz, pitch rising, a quick 3-note arpeggio (0, -4, 7 semitones), clean, almost no noise, with a short magical echo tail. Duration 0.23 s, one-shot, no loop, no voice, no music. Export: WAV 44.1 kHz, 16-bit, mono, trimmed, peak -3 dBFS.
```

#### `sfx-ability-dawnwarden-ab3` – Schopnost: Strážce úsvitu 4 / Ability: Dawn Warden 4

- **Kde se používá:** přes katalog/editor (dynamické ID z dat prvku)
- **Spouštěč:** Parametrický zvukový podpis prvku: vlastní vlna, intervaly, stereo pozice, ozvěna a detune varianty. Frekvence a trvání jdou přepsat v editoru.
- **Současný zdroj:** WebAudio syntéza – vlna square, základní frekvence 639 Hz, skluz ×0.62, šum 23 %, arpeggio 0/5/12, stereo pan 0.020000000000000018, echo 0.42, throttle 85 ms
- **Délka:** 0.23 s, loop: ne
- **Prompt pro generátor:**

```text
Pixel-fantasy RPG sound effect, dawn warden 4: Parametric sound signature for this element: its own wave, intervals, stereo position, echo and detune variants. Frequency and duration are editable in the editor. Retro chiptune character, bright square-wave chiptune tone around 639 Hz, pitch falling, a quick 3-note arpeggio (0, 5, 12 semitones), with a light noise layer, with a short magical echo tail. Duration 0.23 s, one-shot, no loop, no voice, no music. Export: WAV 44.1 kHz, 16-bit, mono, trimmed, peak -3 dBFS.
```

#### `sfx-ability-sunseer-ab0` – Schopnost: Prorok rozbřesku 1 / Ability: Daybreak Prophet 1

- **Kde se používá:** přes katalog/editor (dynamické ID z dat prvku)
- **Spouštěč:** Parametrický zvukový podpis prvku: vlastní vlna, intervaly, stereo pozice, ozvěna a detune varianty. Frekvence a trvání jdou přepsat v editoru.
- **Současný zdroj:** WebAudio syntéza – vlna square, základní frekvence 551 Hz, skluz ×0.94, šum 23 %, arpeggio 0/9/16, stereo pan -0.28, echo 0.16, throttle 85 ms
- **Délka:** 0.27 s, loop: ne
- **Prompt pro generátor:**

```text
Pixel-fantasy RPG sound effect, daybreak prophet 1: Parametric sound signature for this element: its own wave, intervals, stereo position, echo and detune variants. Frequency and duration are editable in the editor. Retro chiptune character, bright square-wave chiptune tone around 551 Hz, steady pitch, a quick 3-note arpeggio (0, 9, 16 semitones), with a light noise layer, with a short magical echo tail. Duration 0.27 s, one-shot, no loop, no voice, no music. Export: WAV 44.1 kHz, 16-bit, mono, trimmed, peak -3 dBFS.
```

#### `sfx-ability-sunseer-ab1` – Schopnost: Prorok rozbřesku 2 / Ability: Daybreak Prophet 2

- **Kde se používá:** přes katalog/editor (dynamické ID z dat prvku)
- **Spouštěč:** Parametrický zvukový podpis prvku: vlastní vlna, intervaly, stereo pozice, ozvěna a detune varianty. Frekvence a trvání jdou přepsat v editoru.
- **Současný zdroj:** WebAudio syntéza – vlna sine, základní frekvence 517 Hz, skluz ×1.42, šum 34 %, arpeggio 0/-4/7, stereo pan -0.18000000000000002, echo 0.16, throttle 85 ms
- **Délka:** 0.27 s, loop: ne
- **Prompt pro generátor:**

```text
Pixel-fantasy RPG sound effect, daybreak prophet 2: Parametric sound signature for this element: its own wave, intervals, stereo position, echo and detune variants. Frequency and duration are editable in the editor. Retro chiptune character, soft sine tone around 517 Hz, pitch rising, a quick 3-note arpeggio (0, -4, 7 semitones), with a light noise layer, with a short magical echo tail. Duration 0.27 s, one-shot, no loop, no voice, no music. Export: WAV 44.1 kHz, 16-bit, mono, trimmed, peak -3 dBFS.
```

#### `sfx-ability-sunseer-ab2` – Schopnost: Prorok rozbřesku 3 / Ability: Daybreak Prophet 3

- **Kde se používá:** přes katalog/editor (dynamické ID z dat prvku)
- **Spouštěč:** Parametrický zvukový podpis prvku: vlastní vlna, intervaly, stereo pozice, ozvěna a detune varianty. Frekvence a trvání jdou přepsat v editoru.
- **Současný zdroj:** WebAudio syntéza – vlna sawtooth, základní frekvence 797 Hz, skluz ×0.62, šum 45 %, arpeggio 0/5/12, stereo pan -0.08000000000000002, echo 0.16, throttle 85 ms
- **Délka:** 0.27 s, loop: ne
- **Prompt pro generátor:**

```text
Pixel-fantasy RPG sound effect, daybreak prophet 3: Parametric sound signature for this element: its own wave, intervals, stereo position, echo and detune variants. Frequency and duration are editable in the editor. Retro chiptune character, gritty sawtooth chiptune tone around 797 Hz, pitch falling, a quick 3-note arpeggio (0, 5, 12 semitones), with a light noise layer, with a short magical echo tail. Duration 0.27 s, one-shot, no loop, no voice, no music. Export: WAV 44.1 kHz, 16-bit, mono, trimmed, peak -3 dBFS.
```

#### `sfx-ability-sunseer-ab3` – Schopnost: Prorok rozbřesku 4 / Ability: Daybreak Prophet 4

- **Kde se používá:** přes katalog/editor (dynamické ID z dat prvku)
- **Spouštěč:** Parametrický zvukový podpis prvku: vlastní vlna, intervaly, stereo pozice, ozvěna a detune varianty. Frekvence a trvání jdou přepsat v editoru.
- **Současný zdroj:** WebAudio syntéza – vlna triangle, základní frekvence 717 Hz, skluz ×0.94, šum 12 %, arpeggio 0/3/10, stereo pan 0.020000000000000018, echo 0.42, throttle 85 ms
- **Délka:** 0.27 s, loop: ne
- **Prompt pro generátor:**

```text
Pixel-fantasy RPG sound effect, daybreak prophet 4: Parametric sound signature for this element: its own wave, intervals, stereo position, echo and detune variants. Frequency and duration are editable in the editor. Retro chiptune character, warm triangle-wave chiptune tone around 717 Hz, steady pitch, a quick 3-note arpeggio (0, 3, 10 semitones), clean, almost no noise, with a short magical echo tail. Duration 0.27 s, one-shot, no loop, no voice, no music. Export: WAV 44.1 kHz, 16-bit, mono, trimmed, peak -3 dBFS.
```

### Ultimátka

#### `sfx-ult` – Ultimátka / Ultimate

- **Kde se používá:** client/src/App.tsx (1×)
- **Spouštěč:** Ultimátka třídy po cooldownu.
- **Současný zdroj:** WebAudio syntéza – vlna sawtooth, základní frekvence 220 Hz, skluz ×2.2, šum 35 %, arpeggio 0/7/12/19, stereo pan 0, echo 0.55, throttle 200 ms
- **Délka:** 0.55 s, loop: ne
- **Prompt pro generátor:**

```text
Pixel-fantasy RPG sound effect, ultimate: The class ultimate after its cooldown. Retro chiptune character, gritty sawtooth chiptune tone around 220 Hz, pitch rising, a quick 4-note arpeggio (0, 7, 12, 19 semitones), with a light noise layer, with a short magical echo tail. Duration 0.55 s, one-shot, no loop, no voice, no music. Export: WAV 44.1 kHz, 16-bit, mono, trimmed, peak -3 dBFS.
```

### Nepřátelé

#### `sfx-enemy-attack` – Útok nepřítele / Enemy attack

- **Kde se používá:** client/src/App.tsx (1×)
- **Spouštěč:** Zásah nepřítele do družiny.
- **Současný zdroj:** WebAudio syntéza – vlna sawtooth, základní frekvence 320 Hz, skluz ×0.6, šum 40 %, stereo pan 0.35, echo 0, throttle 130 ms
- **Délka:** 0.16 s, loop: ne
- **Prompt pro generátor:**

```text
Pixel-fantasy RPG sound effect, enemy attack: An enemy hitting the party. Retro chiptune character, gritty sawtooth chiptune tone around 320 Hz, pitch falling, with a light noise layer. Duration 0.16 s, one-shot, no loop, no voice, no music. Export: WAV 44.1 kHz, 16-bit, mono, trimmed, peak -3 dBFS.
```

#### `sfx-enemy-death` – Smrt nepřítele / Enemy death

- **Kde se používá:** client/src/App.tsx (1×)
- **Spouštěč:** Nepřítel padá.
- **Současný zdroj:** WebAudio syntéza – vlna sawtooth, základní frekvence 240 Hz, skluz ×0.4, šum 50 %, stereo pan 0.35, echo 0, throttle 80 ms
- **Délka:** 0.18 s, loop: ne
- **Prompt pro generátor:**

```text
Pixel-fantasy RPG sound effect, enemy death: An enemy falls. Retro chiptune character, gritty sawtooth chiptune tone around 240 Hz, pitch falling, with a strong noise burst (whoosh/impact). Duration 0.18 s, one-shot, no loop, no voice, no music. Export: WAV 44.1 kHz, 16-bit, mono, trimmed, peak -3 dBFS.
```

#### `sfx-enemy-slime` – Nepřítel: Slizoun / Enemy: Slime

- **Kde se používá:** přes katalog/editor (dynamické ID z dat prvku)
- **Spouštěč:** Parametrický zvukový podpis prvku: vlastní vlna, intervaly, stereo pozice, ozvěna a detune varianty. Frekvence a trvání jdou přepsat v editoru.
- **Současný zdroj:** WebAudio syntéza – vlna square, základní frekvence 267 Hz, skluz ×0.94, šum 23 %, arpeggio 0/9/16, stereo pan 0.42, echo 0.08, throttle 85 ms
- **Délka:** 0.20 s, loop: ne
- **Prompt pro generátor:**

```text
Pixel-fantasy RPG sound effect, slime: Parametric sound signature for this element: its own wave, intervals, stereo position, echo and detune variants. Frequency and duration are editable in the editor. Retro chiptune character, bright square-wave chiptune tone around 267 Hz, steady pitch, a quick 3-note arpeggio (0, 9, 16 semitones), with a light noise layer, with a short magical echo tail. Duration 0.20 s, one-shot, no loop, no voice, no music. Export: WAV 44.1 kHz, 16-bit, mono, trimmed, peak -3 dBFS.
```

#### `sfx-enemy-beast` – Nepřítel: Šelma / Enemy: Beast

- **Kde se používá:** přes katalog/editor (dynamické ID z dat prvku)
- **Spouštěč:** Parametrický zvukový podpis prvku: vlastní vlna, intervaly, stereo pozice, ozvěna a detune varianty. Frekvence a trvání jdou přepsat v editoru.
- **Současný zdroj:** WebAudio syntéza – vlna sine, základní frekvence 337 Hz, skluz ×0.62, šum 34 %, arpeggio 0/4/9, stereo pan 0.42, echo 0.08, throttle 85 ms
- **Délka:** 0.30 s, loop: ne
- **Prompt pro generátor:**

```text
Pixel-fantasy RPG sound effect, beast: Parametric sound signature for this element: its own wave, intervals, stereo position, echo and detune variants. Frequency and duration are editable in the editor. Retro chiptune character, soft sine tone around 337 Hz, pitch falling, a quick 3-note arpeggio (0, 4, 9 semitones), with a light noise layer, with a short magical echo tail. Duration 0.30 s, one-shot, no loop, no voice, no music. Export: WAV 44.1 kHz, 16-bit, mono, trimmed, peak -3 dBFS.
```

#### `sfx-enemy-skeleton` – Nepřítel: Kostlivec / Enemy: Skeleton

- **Kde se používá:** přes katalog/editor (dynamické ID z dat prvku)
- **Spouštěč:** Parametrický zvukový podpis prvku: vlastní vlna, intervaly, stereo pozice, ozvěna a detune varianty. Frekvence a trvání jdou přepsat v editoru.
- **Současný zdroj:** WebAudio syntéza – vlna sawtooth, základní frekvence 252 Hz, skluz ×1.42, šum 45 %, arpeggio 0/7/12, stereo pan 0.42, echo 0.08, throttle 85 ms
- **Délka:** 0.23 s, loop: ne
- **Prompt pro generátor:**

```text
Pixel-fantasy RPG sound effect, skeleton: Parametric sound signature for this element: its own wave, intervals, stereo position, echo and detune variants. Frequency and duration are editable in the editor. Retro chiptune character, gritty sawtooth chiptune tone around 252 Hz, pitch rising, a quick 3-note arpeggio (0, 7, 12 semitones), with a light noise layer, with a short magical echo tail. Duration 0.23 s, one-shot, no loop, no voice, no music. Export: WAV 44.1 kHz, 16-bit, mono, trimmed, peak -3 dBFS.
```

#### `sfx-enemy-imp` – Nepřítel: Skřet / Enemy: Imp

- **Kde se používá:** přes katalog/editor (dynamické ID z dat prvku)
- **Spouštěč:** Parametrický zvukový podpis prvku: vlastní vlna, intervaly, stereo pozice, ozvěna a detune varianty. Frekvence a trvání jdou přepsat v editoru.
- **Současný zdroj:** WebAudio syntéza – vlna triangle, základní frekvence 318 Hz, skluz ×0.94, šum 12 %, arpeggio 0/3/10, stereo pan 0.42, echo 0.08, throttle 85 ms
- **Délka:** 0.16 s, loop: ne
- **Prompt pro generátor:**

```text
Pixel-fantasy RPG sound effect, imp: Parametric sound signature for this element: its own wave, intervals, stereo position, echo and detune variants. Frequency and duration are editable in the editor. Retro chiptune character, warm triangle-wave chiptune tone around 318 Hz, steady pitch, a quick 3-note arpeggio (0, 3, 10 semitones), clean, almost no noise, with a short magical echo tail. Duration 0.16 s, one-shot, no loop, no voice, no music. Export: WAV 44.1 kHz, 16-bit, mono, trimmed, peak -3 dBFS.
```

#### `sfx-enemy-golem` – Nepřítel: Golem / Enemy: Golem

- **Kde se používá:** přes katalog/editor (dynamické ID z dat prvku)
- **Spouštěč:** Parametrický zvukový podpis prvku: vlastní vlna, intervaly, stereo pozice, ozvěna a detune varianty. Frekvence a trvání jdou přepsat v editoru.
- **Současný zdroj:** WebAudio syntéza – vlna square, základní frekvence 238 Hz, skluz ×0.62, šum 23 %, arpeggio 0/5/12, stereo pan 0.42, echo 0.08, throttle 85 ms
- **Délka:** 0.27 s, loop: ne
- **Prompt pro generátor:**

```text
Pixel-fantasy RPG sound effect, golem: Parametric sound signature for this element: its own wave, intervals, stereo position, echo and detune variants. Frequency and duration are editable in the editor. Retro chiptune character, bright square-wave chiptune tone around 238 Hz, pitch falling, a quick 3-note arpeggio (0, 5, 12 semitones), with a light noise layer, with a short magical echo tail. Duration 0.27 s, one-shot, no loop, no voice, no music. Export: WAV 44.1 kHz, 16-bit, mono, trimmed, peak -3 dBFS.
```

#### `sfx-enemy-spider` – Nepřítel: Pavouk / Enemy: Spider

- **Kde se používá:** přes katalog/editor (dynamické ID z dat prvku)
- **Spouštěč:** Parametrický zvukový podpis prvku: vlastní vlna, intervaly, stereo pozice, ozvěna a detune varianty. Frekvence a trvání jdou přepsat v editoru.
- **Současný zdroj:** WebAudio syntéza – vlna sine, základní frekvence 300 Hz, skluz ×1.42, šum 34 %, arpeggio 0/-4/7, stereo pan 0.42, echo 0.08, throttle 85 ms
- **Délka:** 0.20 s, loop: ne
- **Prompt pro generátor:**

```text
Pixel-fantasy RPG sound effect, spider: Parametric sound signature for this element: its own wave, intervals, stereo position, echo and detune variants. Frequency and duration are editable in the editor. Retro chiptune character, soft sine tone around 300 Hz, pitch rising, a quick 3-note arpeggio (0, -4, 7 semitones), with a light noise layer, with a short magical echo tail. Duration 0.20 s, one-shot, no loop, no voice, no music. Export: WAV 44.1 kHz, 16-bit, mono, trimmed, peak -3 dBFS.
```

#### `sfx-enemy-ghost` – Nepřítel: Duch / Enemy: Ghost

- **Kde se používá:** přes katalog/editor (dynamické ID z dat prvku)
- **Spouštěč:** Parametrický zvukový podpis prvku: vlastní vlna, intervaly, stereo pozice, ozvěna a detune varianty. Frekvence a trvání jdou přepsat v editoru.
- **Současný zdroj:** WebAudio syntéza – vlna sawtooth, základní frekvence 378 Hz, skluz ×0.94, šum 45 %, arpeggio 0/9/16, stereo pan 0.42, echo 0.5, throttle 85 ms
- **Délka:** 0.30 s, loop: ne
- **Prompt pro generátor:**

```text
Pixel-fantasy RPG sound effect, ghost: Parametric sound signature for this element: its own wave, intervals, stereo position, echo and detune variants. Frequency and duration are editable in the editor. Retro chiptune character, gritty sawtooth chiptune tone around 378 Hz, steady pitch, a quick 3-note arpeggio (0, 9, 16 semitones), with a light noise layer, with a short magical echo tail. Duration 0.30 s, one-shot, no loop, no voice, no music. Export: WAV 44.1 kHz, 16-bit, mono, trimmed, peak -3 dBFS.
```

#### `sfx-enemy-mushroom` – Nepřítel: Houbák / Enemy: Shroom

- **Kde se používá:** přes katalog/editor (dynamické ID z dat prvku)
- **Spouštěč:** Parametrický zvukový podpis prvku: vlastní vlna, intervaly, stereo pozice, ozvěna a detune varianty. Frekvence a trvání jdou přepsat v editoru.
- **Současný zdroj:** WebAudio syntéza – vlna triangle, základní frekvence 283 Hz, skluz ×0.62, šum 12 %, arpeggio 0/4/9, stereo pan 0.42, echo 0.08, throttle 85 ms
- **Délka:** 0.23 s, loop: ne
- **Prompt pro generátor:**

```text
Pixel-fantasy RPG sound effect, shroom: Parametric sound signature for this element: its own wave, intervals, stereo position, echo and detune variants. Frequency and duration are editable in the editor. Retro chiptune character, warm triangle-wave chiptune tone around 283 Hz, pitch falling, a quick 3-note arpeggio (0, 4, 9 semitones), clean, almost no noise, with a short magical echo tail. Duration 0.23 s, one-shot, no loop, no voice, no music. Export: WAV 44.1 kHz, 16-bit, mono, trimmed, peak -3 dBFS.
```

### Bossové

#### `sfx-boss-death` – Smrt bosse / Boss death

- **Kde se používá:** client/src/App.tsx (1×)
- **Spouštěč:** Boss zóny / věže poražen.
- **Současný zdroj:** WebAudio syntéza – vlna sawtooth, základní frekvence 180 Hz, skluz ×0.3, šum 60 %, arpeggio 0/-5/-12, stereo pan 0.35, echo 0, throttle 200 ms
- **Délka:** 0.60 s, loop: ne
- **Prompt pro generátor:**

```text
Pixel-fantasy RPG sound effect, boss death: A zone / tower boss defeated. Retro chiptune character, gritty sawtooth chiptune tone around 180 Hz, pitch falling, a quick 3-note arpeggio (0, -5, -12 semitones), with a strong noise burst (whoosh/impact). Duration 0.60 s, one-shot, no loop, no voice, no music. Export: WAV 44.1 kHz, 16-bit, mono, trimmed, peak -3 dBFS.
```

#### `sfx-boss-intro` – Představení bosse / Boss intro

- **Kde se používá:** client/src/App.tsx (1×)
- **Spouštěč:** Krátký nástup bosse s ozvěnou.
- **Současný zdroj:** WebAudio syntéza – vlna sawtooth, základní frekvence 147 Hz, skluz ×1.5, šum 18 %, arpeggio 0/3/7/12, stereo pan 0.35, echo 0, throttle 300 ms
- **Délka:** 0.85 s, loop: ne
- **Prompt pro generátor:**

```text
Pixel-fantasy RPG sound effect, boss intro: A short boss entrance with echo. Retro chiptune character, gritty sawtooth chiptune tone around 147 Hz, pitch rising, a quick 4-note arpeggio (0, 3, 7, 12 semitones), clean, almost no noise. Duration 0.85 s, one-shot, no loop, no voice, no music. Export: WAV 44.1 kHz, 16-bit, mono, trimmed, peak -3 dBFS.
```

#### `sfx-boss-z1` – Boss zóny 1 / Zone 1 boss

- **Kde se používá:** přes katalog/editor (dynamické ID z dat prvku)
- **Spouštěč:** Parametrický zvukový podpis prvku: vlastní vlna, intervaly, stereo pozice, ozvěna a detune varianty. Frekvence a trvání jdou přepsat v editoru.
- **Současný zdroj:** WebAudio syntéza – vlna sawtooth, základní frekvence 190 Hz, skluz ×1.42, šum 45 %, arpeggio 0/7/12, stereo pan 0.45, echo 0.34, throttle 85 ms
- **Délka:** 0.20 s, loop: ne
- **Prompt pro generátor:**

```text
Pixel-fantasy RPG sound effect, zone 1 boss: Parametric sound signature for this element: its own wave, intervals, stereo position, echo and detune variants. Frequency and duration are editable in the editor. Retro chiptune character, gritty sawtooth chiptune tone around 190 Hz, pitch rising, a quick 3-note arpeggio (0, 7, 12 semitones), with a light noise layer, with a short magical echo tail. Duration 0.20 s, one-shot, no loop, no voice, no music. Export: WAV 44.1 kHz, 16-bit, mono, trimmed, peak -3 dBFS.
```

#### `sfx-boss-z2` – Boss zóny 2 / Zone 2 boss

- **Kde se používá:** přes katalog/editor (dynamické ID z dat prvku)
- **Spouštěč:** Parametrický zvukový podpis prvku: vlastní vlna, intervaly, stereo pozice, ozvěna a detune varianty. Frekvence a trvání jdou přepsat v editoru.
- **Současný zdroj:** WebAudio syntéza – vlna triangle, základní frekvence 179 Hz, skluz ×0.62, šum 12 %, arpeggio 0/4/9, stereo pan 0.45, echo 0.34, throttle 85 ms
- **Délka:** 0.27 s, loop: ne
- **Prompt pro generátor:**

```text
Pixel-fantasy RPG sound effect, zone 2 boss: Parametric sound signature for this element: its own wave, intervals, stereo position, echo and detune variants. Frequency and duration are editable in the editor. Retro chiptune character, warm triangle-wave chiptune tone around 179 Hz, pitch falling, a quick 3-note arpeggio (0, 4, 9 semitones), clean, almost no noise, with a short magical echo tail. Duration 0.27 s, one-shot, no loop, no voice, no music. Export: WAV 44.1 kHz, 16-bit, mono, trimmed, peak -3 dBFS.
```

#### `sfx-boss-z3` – Boss zóny 3 / Zone 3 boss

- **Kde se používá:** přes katalog/editor (dynamické ID z dat prvku)
- **Spouštěč:** Parametrický zvukový podpis prvku: vlastní vlna, intervaly, stereo pozice, ozvěna a detune varianty. Frekvence a trvání jdou přepsat v editoru.
- **Současný zdroj:** WebAudio syntéza – vlna square, základní frekvence 169 Hz, skluz ×0.94, šum 23 %, arpeggio 0/9/16, stereo pan 0.45, echo 0.34, throttle 85 ms
- **Délka:** 0.16 s, loop: ne
- **Prompt pro generátor:**

```text
Pixel-fantasy RPG sound effect, zone 3 boss: Parametric sound signature for this element: its own wave, intervals, stereo position, echo and detune variants. Frequency and duration are editable in the editor. Retro chiptune character, bright square-wave chiptune tone around 169 Hz, steady pitch, a quick 3-note arpeggio (0, 9, 16 semitones), with a light noise layer, with a short magical echo tail. Duration 0.16 s, one-shot, no loop, no voice, no music. Export: WAV 44.1 kHz, 16-bit, mono, trimmed, peak -3 dBFS.
```

#### `sfx-boss-z4` – Boss zóny 4 / Zone 4 boss

- **Kde se používá:** přes katalog/editor (dynamické ID z dat prvku)
- **Spouštěč:** Parametrický zvukový podpis prvku: vlastní vlna, intervaly, stereo pozice, ozvěna a detune varianty. Frekvence a trvání jdou přepsat v editoru.
- **Současný zdroj:** WebAudio syntéza – vlna sine, základní frekvence 160 Hz, skluz ×1.42, šum 34 %, arpeggio 0/-4/7, stereo pan 0.45, echo 0.34, throttle 85 ms
- **Délka:** 0.23 s, loop: ne
- **Prompt pro generátor:**

```text
Pixel-fantasy RPG sound effect, zone 4 boss: Parametric sound signature for this element: its own wave, intervals, stereo position, echo and detune variants. Frequency and duration are editable in the editor. Retro chiptune character, soft sine tone around 160 Hz, pitch rising, a quick 3-note arpeggio (0, -4, 7 semitones), with a light noise layer, with a short magical echo tail. Duration 0.23 s, one-shot, no loop, no voice, no music. Export: WAV 44.1 kHz, 16-bit, mono, trimmed, peak -3 dBFS.
```

#### `sfx-boss-z5` – Boss zóny 5 / Zone 5 boss

- **Kde se používá:** přes katalog/editor (dynamické ID z dat prvku)
- **Spouštěč:** Parametrický zvukový podpis prvku: vlastní vlna, intervaly, stereo pozice, ozvěna a detune varianty. Frekvence a trvání jdou přepsat v editoru.
- **Současný zdroj:** WebAudio syntéza – vlna sawtooth, základní frekvence 151 Hz, skluz ×0.62, šum 45 %, arpeggio 0/5/12, stereo pan 0.45, echo 0.34, throttle 85 ms
- **Délka:** 0.30 s, loop: ne
- **Prompt pro generátor:**

```text
Pixel-fantasy RPG sound effect, zone 5 boss: Parametric sound signature for this element: its own wave, intervals, stereo position, echo and detune variants. Frequency and duration are editable in the editor. Retro chiptune character, gritty sawtooth chiptune tone around 151 Hz, pitch falling, a quick 3-note arpeggio (0, 5, 12 semitones), with a light noise layer, with a short magical echo tail. Duration 0.30 s, one-shot, no loop, no voice, no music. Export: WAV 44.1 kHz, 16-bit, mono, trimmed, peak -3 dBFS.
```

#### `sfx-boss-z6` – Boss zóny 6 / Zone 6 boss

- **Kde se používá:** přes katalog/editor (dynamické ID z dat prvku)
- **Spouštěč:** Parametrický zvukový podpis prvku: vlastní vlna, intervaly, stereo pozice, ozvěna a detune varianty. Frekvence a trvání jdou přepsat v editoru.
- **Současný zdroj:** WebAudio syntéza – vlna triangle, základní frekvence 239 Hz, skluz ×0.94, šum 12 %, arpeggio 0/3/10, stereo pan 0.45, echo 0.34, throttle 85 ms
- **Délka:** 0.20 s, loop: ne
- **Prompt pro generátor:**

```text
Pixel-fantasy RPG sound effect, zone 6 boss: Parametric sound signature for this element: its own wave, intervals, stereo position, echo and detune variants. Frequency and duration are editable in the editor. Retro chiptune character, warm triangle-wave chiptune tone around 239 Hz, steady pitch, a quick 3-note arpeggio (0, 3, 10 semitones), clean, almost no noise, with a short magical echo tail. Duration 0.20 s, one-shot, no loop, no voice, no music. Export: WAV 44.1 kHz, 16-bit, mono, trimmed, peak -3 dBFS.
```

#### `sfx-boss-z7` – Boss zóny 7 / Zone 7 boss

- **Kde se používá:** přes katalog/editor (dynamické ID z dat prvku)
- **Spouštěč:** Parametrický zvukový podpis prvku: vlastní vlna, intervaly, stereo pozice, ozvěna a detune varianty. Frekvence a trvání jdou přepsat v editoru.
- **Současný zdroj:** WebAudio syntéza – vlna square, základní frekvence 226 Hz, skluz ×1.42, šum 23 %, arpeggio 0/7/12, stereo pan 0.45, echo 0.34, throttle 85 ms
- **Délka:** 0.27 s, loop: ne
- **Prompt pro generátor:**

```text
Pixel-fantasy RPG sound effect, zone 7 boss: Parametric sound signature for this element: its own wave, intervals, stereo position, echo and detune variants. Frequency and duration are editable in the editor. Retro chiptune character, bright square-wave chiptune tone around 226 Hz, pitch rising, a quick 3-note arpeggio (0, 7, 12 semitones), with a light noise layer, with a short magical echo tail. Duration 0.27 s, one-shot, no loop, no voice, no music. Export: WAV 44.1 kHz, 16-bit, mono, trimmed, peak -3 dBFS.
```

#### `sfx-boss-z8` – Boss zóny 8 / Zone 8 boss

- **Kde se používá:** přes katalog/editor (dynamické ID z dat prvku)
- **Spouštěč:** Parametrický zvukový podpis prvku: vlastní vlna, intervaly, stereo pozice, ozvěna a detune varianty. Frekvence a trvání jdou přepsat v editoru.
- **Současný zdroj:** WebAudio syntéza – vlna sine, základní frekvence 213 Hz, skluz ×0.62, šum 34 %, arpeggio 0/4/9, stereo pan 0.45, echo 0.34, throttle 85 ms
- **Délka:** 0.16 s, loop: ne
- **Prompt pro generátor:**

```text
Pixel-fantasy RPG sound effect, zone 8 boss: Parametric sound signature for this element: its own wave, intervals, stereo position, echo and detune variants. Frequency and duration are editable in the editor. Retro chiptune character, soft sine tone around 213 Hz, pitch falling, a quick 3-note arpeggio (0, 4, 9 semitones), with a light noise layer, with a short magical echo tail. Duration 0.16 s, one-shot, no loop, no voice, no music. Export: WAV 44.1 kHz, 16-bit, mono, trimmed, peak -3 dBFS.
```

#### `sfx-boss-z9` – Boss zóny 9 / Zone 9 boss

- **Kde se používá:** přes katalog/editor (dynamické ID z dat prvku)
- **Spouštěč:** Parametrický zvukový podpis prvku: vlastní vlna, intervaly, stereo pozice, ozvěna a detune varianty. Frekvence a trvání jdou přepsat v editoru.
- **Současný zdroj:** WebAudio syntéza – vlna sawtooth, základní frekvence 201 Hz, skluz ×0.94, šum 45 %, arpeggio 0/9/16, stereo pan 0.45, echo 0.34, throttle 85 ms
- **Délka:** 0.23 s, loop: ne
- **Prompt pro generátor:**

```text
Pixel-fantasy RPG sound effect, zone 9 boss: Parametric sound signature for this element: its own wave, intervals, stereo position, echo and detune variants. Frequency and duration are editable in the editor. Retro chiptune character, gritty sawtooth chiptune tone around 201 Hz, steady pitch, a quick 3-note arpeggio (0, 9, 16 semitones), with a light noise layer, with a short magical echo tail. Duration 0.23 s, one-shot, no loop, no voice, no music. Export: WAV 44.1 kHz, 16-bit, mono, trimmed, peak -3 dBFS.
```

#### `sfx-boss-z10` – Boss zóny 10 / Zone 10 boss

- **Kde se používá:** přes katalog/editor (dynamické ID z dat prvku)
- **Spouštěč:** Parametrický zvukový podpis prvku: vlastní vlna, intervaly, stereo pozice, ozvěna a detune varianty. Frekvence a trvání jdou přepsat v editoru.
- **Současný zdroj:** WebAudio syntéza – vlna triangle, základní frekvence 190 Hz, skluz ×1.42, šum 12 %, arpeggio 0/-4/7, stereo pan 0.45, echo 0.34, throttle 85 ms
- **Délka:** 0.30 s, loop: ne
- **Prompt pro generátor:**

```text
Pixel-fantasy RPG sound effect, zone 10 boss: Parametric sound signature for this element: its own wave, intervals, stereo position, echo and detune variants. Frequency and duration are editable in the editor. Retro chiptune character, warm triangle-wave chiptune tone around 190 Hz, pitch rising, a quick 3-note arpeggio (0, -4, 7 semitones), clean, almost no noise, with a short magical echo tail. Duration 0.30 s, one-shot, no loop, no voice, no music. Export: WAV 44.1 kHz, 16-bit, mono, trimmed, peak -3 dBFS.
```

#### `sfx-boss-z11` – Boss zóny 11 / Zone 11 boss

- **Kde se používá:** přes katalog/editor (dynamické ID z dat prvku)
- **Spouštěč:** Parametrický zvukový podpis prvku: vlastní vlna, intervaly, stereo pozice, ozvěna a detune varianty. Frekvence a trvání jdou přepsat v editoru.
- **Současný zdroj:** WebAudio syntéza – vlna square, základní frekvence 179 Hz, skluz ×0.62, šum 23 %, arpeggio 0/5/12, stereo pan 0.45, echo 0.34, throttle 85 ms
- **Délka:** 0.20 s, loop: ne
- **Prompt pro generátor:**

```text
Pixel-fantasy RPG sound effect, zone 11 boss: Parametric sound signature for this element: its own wave, intervals, stereo position, echo and detune variants. Frequency and duration are editable in the editor. Retro chiptune character, bright square-wave chiptune tone around 179 Hz, pitch falling, a quick 3-note arpeggio (0, 5, 12 semitones), with a light noise layer, with a short magical echo tail. Duration 0.20 s, one-shot, no loop, no voice, no music. Export: WAV 44.1 kHz, 16-bit, mono, trimmed, peak -3 dBFS.
```

#### `sfx-boss-z12` – Boss zóny 12 / Zone 12 boss

- **Kde se používá:** přes katalog/editor (dynamické ID z dat prvku)
- **Spouštěč:** Parametrický zvukový podpis prvku: vlastní vlna, intervaly, stereo pozice, ozvěna a detune varianty. Frekvence a trvání jdou přepsat v editoru.
- **Současný zdroj:** WebAudio syntéza – vlna sine, základní frekvence 169 Hz, skluz ×0.94, šum 34 %, arpeggio 0/3/10, stereo pan 0.45, echo 0.34, throttle 85 ms
- **Délka:** 0.27 s, loop: ne
- **Prompt pro generátor:**

```text
Pixel-fantasy RPG sound effect, zone 12 boss: Parametric sound signature for this element: its own wave, intervals, stereo position, echo and detune variants. Frequency and duration are editable in the editor. Retro chiptune character, soft sine tone around 169 Hz, steady pitch, a quick 3-note arpeggio (0, 3, 10 semitones), with a light noise layer, with a short magical echo tail. Duration 0.27 s, one-shot, no loop, no voice, no music. Export: WAV 44.1 kHz, 16-bit, mono, trimmed, peak -3 dBFS.
```

### Loot a odměny

#### `sfx-loot` – Loot / Loot drop

- **Kde se používá:** client/src/App.tsx (1×)
- **Spouštěč:** Padl loot; vzácnější rarita zní výš.
- **Současný zdroj:** WebAudio syntéza – vlna triangle, základní frekvence 1040 Hz, skluz ×1.33, šum 5 %, arpeggio 0/7, stereo pan 0, echo 0, throttle 90 ms
- **Délka:** 0.16 s, loop: ne
- **Prompt pro generátor:**

```text
Pixel-fantasy RPG sound effect, loot drop: Loot dropped; rarer loot sounds higher. Retro chiptune character, warm triangle-wave chiptune tone around 1040 Hz, pitch rising, a quick 2-note arpeggio (0, 7 semitones), clean, almost no noise. Duration 0.16 s, one-shot, no loop, no voice, no music. Export: WAV 44.1 kHz, 16-bit, mono, trimmed, peak -3 dBFS.
```

#### `sfx-loot-legendary` – Loot: legendární / ozvěnový / Loot: legendary / echo

- **Kde se používá:** client/src/game/panels.tsx (1×), client/src/App.tsx (1×)
- **Spouštěč:** Legendární nebo ozvěnový předmět.
- **Současný zdroj:** WebAudio syntéza – vlna triangle, základní frekvence 880 Hz, skluz ×1.5, šum 5 %, arpeggio 0/4/7/12/16, stereo pan 0, echo 0, throttle 150 ms
- **Délka:** 0.45 s, loop: ne
- **Prompt pro generátor:**

```text
Pixel-fantasy RPG sound effect, legendary / echo: A legendary or echo item. Retro chiptune character, warm triangle-wave chiptune tone around 880 Hz, pitch rising, a quick 5-note arpeggio (0, 4, 7, 12, 16 semitones), clean, almost no noise. Duration 0.45 s, one-shot, no loop, no voice, no music. Export: WAV 44.1 kHz, 16-bit, mono, trimmed, peak -3 dBFS.
```

#### `sfx-loot-fly` – Loot letí do HUD / Loot flies to HUD

- **Kde se používá:** client/src/App.tsx (2×)
- **Spouštěč:** Krátký let lootu nebo zlata k HUD.
- **Současný zdroj:** WebAudio syntéza – vlna triangle, základní frekvence 1175 Hz, skluz ×1.5, šum 3 %, arpeggio 0/12, stereo pan 0, echo 0, throttle 120 ms
- **Délka:** 0.28 s, loop: ne
- **Prompt pro generátor:**

```text
Pixel-fantasy RPG sound effect, loot flies to hud: A short flight of loot or gold toward the HUD. Retro chiptune character, warm triangle-wave chiptune tone around 1175 Hz, pitch rising, a quick 2-note arpeggio (0, 12 semitones), clean, almost no noise. Duration 0.28 s, one-shot, no loop, no voice, no music. Export: WAV 44.1 kHz, 16-bit, mono, trimmed, peak -3 dBFS.
```

### Gemy

#### `sfx-gem-socket` – Zasazení gemu / kombinace / Gem socketed / combo

- **Kde se používá:** client/src/App.tsx (1×)
- **Spouštěč:** Gem zapadl do patice, nová kombinace objevena.
- **Současný zdroj:** WebAudio syntéza – vlna sine, základní frekvence 1318 Hz, skluz ×1.25, šum 0 %, arpeggio 0/7/12, stereo pan 0, echo 0, throttle 120 ms
- **Délka:** 0.28 s, loop: ne
- **Prompt pro generátor:**

```text
Pixel-fantasy RPG sound effect, gem socketed / combo: A gem clicks into the socket; a new combo discovered. Retro chiptune character, soft sine tone around 1318 Hz, pitch rising, a quick 3-note arpeggio (0, 7, 12 semitones), clean, almost no noise. Duration 0.28 s, one-shot, no loop, no voice, no music. Export: WAV 44.1 kHz, 16-bit, mono, trimmed, peak -3 dBFS.
```

#### `sfx-gem-merge` – Sloučení gemů / Gem merge

- **Kde se používá:** client/src/game/panels.tsx (3×)
- **Spouštěč:** Tři gemy se sloučily do vyššího stupně.
- **Současný zdroj:** WebAudio syntéza – vlna sine, základní frekvence 988 Hz, skluz ×1.5, šum 5 %, arpeggio 0/4/7/12, stereo pan 0, echo 0, throttle 120 ms
- **Délka:** 0.30 s, loop: ne
- **Prompt pro generátor:**

```text
Pixel-fantasy RPG sound effect, gem merge: Three gems merged into a higher tier. Retro chiptune character, soft sine tone around 988 Hz, pitch rising, a quick 4-note arpeggio (0, 4, 7, 12 semitones), clean, almost no noise. Duration 0.30 s, one-shot, no loop, no voice, no music. Export: WAV 44.1 kHz, 16-bit, mono, trimmed, peak -3 dBFS.
```

### Level-up

#### `sfx-level-up` – Nová úroveň / Level up

- **Kde se používá:** client/src/App.tsx (1×)
- **Spouštěč:** Hrdina postoupil na novou úroveň.
- **Současný zdroj:** WebAudio syntéza – vlna triangle, základní frekvence 659 Hz, skluz ×1.5, šum 0 %, arpeggio 0/4/7/12, stereo pan 0, echo 0, throttle 150 ms
- **Délka:** 0.35 s, loop: ne
- **Prompt pro generátor:**

```text
Pixel-fantasy RPG sound effect, level up: The hero gained a level. Retro chiptune character, warm triangle-wave chiptune tone around 659 Hz, pitch rising, a quick 4-note arpeggio (0, 4, 7, 12 semitones), clean, almost no noise. Duration 0.35 s, one-shot, no loop, no voice, no music. Export: WAV 44.1 kHz, 16-bit, mono, trimmed, peak -3 dBFS.
```

### Prestige vrstvy

#### `sfx-prestige` – Prestige / Prestige

- **Kde se používá:** client/src/game/panels.tsx (1×), client/src/App.tsx (1×)
- **Spouštěč:** Prestige běh – nová ozvěna se rodí.
- **Současný zdroj:** WebAudio syntéza – vlna sine, základní frekvence 440 Hz, skluz ×2, šum 10 %, arpeggio 0/7/12/19/24, stereo pan 0, echo 0.55, throttle 250 ms
- **Délka:** 0.80 s, loop: ne
- **Prompt pro generátor:**

```text
Pixel-fantasy RPG sound effect, prestige: A prestige run – a new echo is born. Retro chiptune character, soft sine tone around 440 Hz, pitch rising, a quick 5-note arpeggio (0, 7, 12, 19, 24 semitones), clean, almost no noise, with a short magical echo tail. Duration 0.80 s, one-shot, no loop, no voice, no music. Export: WAV 44.1 kHz, 16-bit, mono, trimmed, peak -3 dBFS.
```

#### `sfx-eclipse` – Zatmění / Eclipse

- **Kde se používá:** client/src/game/panels.tsx (1×)
- **Spouštěč:** Druhá prestige vrstva: Zatmění.
- **Současný zdroj:** WebAudio syntéza – vlna sine, základní frekvence 330 Hz, skluz ×0.5, šum 15 %, arpeggio 12/7/3/0/-12, stereo pan 0, echo 0.55, throttle 250 ms
- **Délka:** 0.90 s, loop: ne
- **Prompt pro generátor:**

```text
Pixel-fantasy RPG sound effect, eclipse: The second prestige layer: Eclipse. Retro chiptune character, soft sine tone around 330 Hz, pitch falling, a quick 5-note arpeggio (12, 7, 3, 0, -12 semitones), clean, almost no noise, with a short magical echo tail. Duration 0.90 s, one-shot, no loop, no voice, no music. Export: WAV 44.1 kHz, 16-bit, mono, trimmed, peak -3 dBFS.
```

#### `sfx-daybreak` – Rozbřesk / Daybreak

- **Kde se používá:** client/src/game/dawn-panels.tsx (1×)
- **Spouštěč:** Třetí prestige vrstva: Rozbřesk.
- **Současný zdroj:** WebAudio syntéza – vlna triangle, základní frekvence 523 Hz, skluz ×2, šum 5 %, arpeggio 0/4/7/12/16/19, stereo pan 0, echo 0.55, throttle 250 ms
- **Délka:** 0.90 s, loop: ne
- **Prompt pro generátor:**

```text
Pixel-fantasy RPG sound effect, daybreak: The third prestige layer: Daybreak. Retro chiptune character, warm triangle-wave chiptune tone around 523 Hz, pitch rising, a quick 6-note arpeggio (0, 4, 7, 12, 16, 19 semitones), clean, almost no noise, with a short magical echo tail. Duration 0.90 s, one-shot, no loop, no voice, no music. Export: WAV 44.1 kHz, 16-bit, mono, trimmed, peak -3 dBFS.
```

## Hudba – smyčky

### `music-menu` – Hudba: menu a tvorba postavy / Music: menu and character creation

- **Kde se používá:** client/src/App.tsx (1×)
- **Spouštěč:** Klidná smyčka generátoru postavy a výběru třídy.
- **Současný zdroj:** WebAudio syntéza – tempo 72 BPM, základní tón MIDI 57, stupnice 0/2/4/7/9/12/14/16, akordy 0/-3/5/-5, lead vlna triangle, intenzita 0/2
- **Délka:** smyčka 4 takty (~3.3 s), loop: ano
- **Prompt pro generátor:**

```text
Seamless loopable pixel-fantasy RPG music track, menu and character creation: A calm loop for the character generator and class pick. calm and gentle, 72 BPM, chiptune lead (triangle wave) over soft bass and light percussion, dark nocturne fantasy mood with warm gold accents, no vocals. Duration 30-60 s, perfect loop (loop: yes), no fade in/out. Export: WAV or OGG 44.1 kHz stereo, peak -6 dBFS.
```

### `music-zone` – Hudba: zóna / Music: zone

- **Kde se používá:** client/src/game/audio.ts (3×), client/src/App.tsx (1×)
- **Spouštěč:** Hlavní bojová smyčka arény; každá zóna zní o stupeň výš a o něco rychleji.
- **Současný zdroj:** WebAudio syntéza – tempo 96 BPM, základní tón MIDI 50, stupnice 0/2/3/7/9/12/14/15, akordy 0/0/-4/-2, lead vlna square, intenzita 1/2
- **Délka:** smyčka 4 takty (~2.5 s), loop: ano
- **Prompt pro generátor:**

```text
Seamless loopable pixel-fantasy RPG music track, zone: The arena's main battle loop; each zone sounds a step higher and slightly faster. driving but not aggressive, 96 BPM, chiptune lead (square wave) over soft bass and light percussion, dark nocturne fantasy mood with warm gold accents, no vocals. Duration 30-60 s, perfect loop (loop: yes), no fade in/out. Export: WAV or OGG 44.1 kHz stereo, peak -6 dBFS.
```

### `music-boss` – Hudba: boss / Music: boss

- **Kde se používá:** client/src/App.tsx (1×)
- **Spouštěč:** Rychlá mollová smyčka bossů zón a denní výzvy.
- **Současný zdroj:** WebAudio syntéza – tempo 128 BPM, základní tón MIDI 45, stupnice 0/1/3/5/7/8/12/13, akordy 0/0/1/-2, lead vlna sawtooth, intenzita 2/2
- **Délka:** smyčka 4 takty (~1.9 s), loop: ano
- **Prompt pro generátor:**

```text
Seamless loopable pixel-fantasy RPG music track, boss: A fast minor loop for zone bosses and the daily challenge. intense and urgent, 128 BPM, chiptune lead (sawtooth wave) over soft bass and light percussion, dark nocturne fantasy mood with warm gold accents, no vocals. Duration 30-60 s, perfect loop (loop: yes), no fade in/out. Export: WAV or OGG 44.1 kHz stereo, peak -6 dBFS.
```

### `music-tower` – Hudba: Věž ozvěn a výzvy / Music: Echo Tower and challenges

- **Kde se používá:** client/src/App.tsx (1×)
- **Spouštěč:** Ozvěnová smyčka Síní ozvěn – věž i výzvy ozvěn.
- **Současný zdroj:** WebAudio syntéza – tempo 104 BPM, základní tón MIDI 48, stupnice 0/3/5/7/10/12/15/17, akordy 0/-2/3/-4, lead vlna triangle, intenzita 1/2
- **Délka:** smyčka 4 takty (~2.3 s), loop: ano
- **Prompt pro generátor:**

```text
Seamless loopable pixel-fantasy RPG music track, echo tower and challenges: The echoing loop of the Halls of Echoes – tower and echo challenges. driving but not aggressive, 104 BPM, chiptune lead (triangle wave) over soft bass and light percussion, dark nocturne fantasy mood with warm gold accents, no vocals. Duration 30-60 s, perfect loop (loop: yes), no fade in/out. Export: WAV or OGG 44.1 kHz stereo, peak -6 dBFS.
```

### `music-dawn` – Hudba: prestige a Rozbřesk / Music: prestige and Daybreak

- **Kde se používá:** client/src/App.tsx (1×)
- **Spouštěč:** Světlá smyčka panelů prestige, Zatmění a Rozbřesku.
- **Současný zdroj:** WebAudio syntéza – tempo 84 BPM, základní tón MIDI 53, stupnice 0/2/4/7/9/12/14/16, akordy 0/5/-3/7, lead vlna triangle, intenzita 0/2
- **Délka:** smyčka 4 takty (~2.9 s), loop: ano
- **Prompt pro generátor:**

```text
Seamless loopable pixel-fantasy RPG music track, prestige and daybreak: A bright loop for the prestige, Eclipse and Daybreak panels. calm and gentle, 84 BPM, chiptune lead (triangle wave) over soft bass and light percussion, dark nocturne fantasy mood with warm gold accents, no vocals. Duration 30-60 s, perfect loop (loop: yes), no fade in/out. Export: WAV or OGG 44.1 kHz stereo, peak -6 dBFS.
```

## Ambient zóny

### `ambient-zone` – Ambient arény podle zóny

- **Kde se používá:** `client/src/game/audio.ts` (setAmbient), přepíná se se zónou a bossem
- **Spouštěč:** běží pod hudbou v aréně, ladění a barva se mění podle aktuální zóny (1–12), u bosse zhoustne
- **Současný zdroj:** WebAudio syntéza – filtrovaný šum + pomalé tóny, gain podle nastavení ambientu
- **Délka:** průběžná vrstva, loop: ano
- **Prompt pro generátor:**

```text
Seamless loopable dark pixel-fantasy ambient bed for a night arena: soft wind, distant crickets, very low warm pad tones and occasional faint echoing chimes, no melody, no rhythm, no voices. Duration 60 s, perfect loop (loop: yes). Export: WAV or OGG 44.1 kHz stereo, peak -12 dBFS, quiet enough to sit under music and combat sounds.
```

## Návrhy chybějících zvuků

Zvuky, které hra zatím nemá a hodily by se (každý s promptem):

### `sfx-rotate-hint` – Nápověda otočení na šířku (portrait overlay) (návrh)

```text
Gentle pixel-fantasy UI chime suggesting rotation: two soft triangle notes rising a fourth with a tiny whoosh, friendly and calm. Duration 0.35 s, one-shot, no loop, no voice. Export: WAV 44.1 kHz mono, peak -3 dBFS.
```

### `sfx-bag-category` – Přepnutí kategorie v batohu (návrh)

```text
Short pixel-fantasy inventory tab switch: soft leather-and-parchment rustle with a tiny wooden click. Duration 0.12 s, one-shot, no loop. Export: WAV 44.1 kHz mono, peak -3 dBFS.
```

### `sfx-currency-pickup` – Sebrání měny do HUD (letící loot) (návrh)

```text
Bright pixel-fantasy coin pickup sparkle: quick ascending arpeggio of three sine notes with a metallic glint, cheerful. Duration 0.25 s, one-shot, no loop. Export: WAV 44.1 kHz mono, peak -3 dBFS.
```

### `sfx-egg-hatch` – Vylíhnutí mazlíčka z vejce (návrh)

```text
Pixel-fantasy egg hatching: soft shell cracks, then a warm magical pop and a cute tiny chirp, wonder and reward. Duration 0.8 s, one-shot, no loop, no voice. Export: WAV 44.1 kHz mono, peak -3 dBFS.
```

### `sfx-tower-enter` – Vstup do Věže ozvěn (návrh)

```text
Dark pixel-fantasy tower entrance: deep stone door rumble with an echoing bell tone and cold wind gust. Duration 1.2 s, one-shot, no loop. Export: WAV 44.1 kHz stereo, peak -3 dBFS.
```

### `sfx-daily-win` – Výhra denní výzvy (návrh)

```text
Triumphant pixel-fantasy fanfare sting: chiptune brass-like arpeggio rising to a shining major chord with sparkle tail. Duration 1.0 s, one-shot, no loop. Export: WAV 44.1 kHz stereo, peak -3 dBFS.
```

### `ambient-boss-heartbeat` – Tlukot srdce při nízkém HP hrdiny (návrh)

```text
Subtle low heartbeat loop for low-health tension: deep soft thump-thump at 55 BPM, felt more than heard, no melody. Duration 4 s, perfect loop (loop: yes). Export: WAV 44.1 kHz mono, peak -9 dBFS.
```

### `music-shop` – Hudba obchodu a kovárny (návrh)

```text
Seamless loopable cozy pixel-fantasy shop music: warm plucked chiptune melody, soft bass, gentle 84 BPM, friendly merchant mood, no vocals. Duration 30-60 s, perfect loop (loop: yes). Export: WAV or OGG 44.1 kHz stereo, peak -6 dBFS.
```

---

Vygenerováno skriptem `scripts/generate-sound-list.mjs` z definic hry 2.9.0 – po přidání zvuku do audio-defs.ts stačí skript spustit znovu.
