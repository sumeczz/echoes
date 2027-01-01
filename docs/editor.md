# Editor (Editor)

> Ozvěny pixelového království (Echoes of the Pixel Kingdom) · verze 1.7.0 „Kniha království“ · čísla a vzorce jsou výchozí data verze; editor je může změnit. Rozcestník: [README.md](README.md).

## Účel

Editor umožňuje upravit každý prvek hry: přidat, upravit, duplikovat a smazat prvky, přiřadit jim pixel asset a exportovat a importovat celé nastavení jako JSON. Změny se projeví ve hře okamžitě a postup hráče se zachová.

## Odemknutí a ovládání

Editor se odemkne po 25 zabitích. Najdeš ho ve Více → Editor; kategorie jsou malé ikony, prvek otevře detail s poli podle typu (čísla, texty CS/EN, asset, parametry efektu, spawn pravidla, FX a zvukové parametry). Export a import JSON je v nastavení a editoru.

## Pravidla a fungování

- Editor má 58 kategorií a celkem 1 550 prvků ve výchozích datech. Každý prvek má jméno CS/EN, popis, hodnotu, hodnotu 2, druh assetu a seed; specializované kategorie mají navíc parametry (schopnosti, spawnování, FX, zvuk, pravidla).
- Úpravy hráče se ukládají do savu jako katalogy; migrace nových verzí doplní nové prvky a obnoví texty webu, wiki a plánu, ale vlastní číselné úpravy ostatních kategorií zachová.
- Validátory hlídají pravidla schopností a spawnování; grafický manuál určuje asset každého prvku.

## Čísla a vzorce

| Kategorie editoru (Editor category) | ID | Prvků |
| --- | --- | --- |
| Třídy (Classes) | classes | 11 |
| Schopnosti (Abilities) | abilities | 55 |
| Talenty (Talents) | talents | 6 |
| Combo levely (Combo levels) | comboLevels | 9 |
| Trvalá vylepšení (Permanent upgrades) | levelUpgrades | 6 |
| Strom klikání (Click Tree) | clickTree | 28 |
| Zóny (Zones) | zones | 12 |
| Nepřátelé (Enemies) | enemies | 96 |
| Bossové (Bosses) | bosses | 12 |
| Předměty (Items) | items | 42 |
| Affixy (Affixes) | affixes | 20 |
| Rarity (Rarities) | rarities | 5 |
| Loot tabulky (Loot tables) | loot | 12 |
| Souhvězdí (Constellation) | constellation | 60 |
| Achievementy (Achievements) | achievements | 126 |
| Měny (Currencies) | currencies | 13 |
| Texty (Texts) | texts | 7 |
| FX efekty (FX effects) | fx | 173 |
| Balance (Balance) | balance | 32 |
| Bossové věže (Tower bosses) | towerBosses | 8 |
| Týdenní affixy věže (Weekly tower affixes) | towerAffixes | 8 |
| Výzvy ozvěn (Echo challenges) | echoChallenges | 6 |
| Ozvěnové předměty (Echo items) | echoItems | 6 |
| Tituly (Titles) | titles | 16 |
| Odemykání (Unlocks) | unlocks | 26 |
| Tutoriál (Tutorial) | tutorial | 9 |
| Plán vývoje (Development plan) | roadmap | 16 |
| Události kalendáře (Calendar events) | events | 8 |
| Frakce zón (Zone factions) | factions | 12 |
| Frakční obchod (Faction shop) | factionOffers | 4 |
| Mazlíčci (Pets) | pets | 12 |
| Vejce mazlíčků (Pet eggs) | eggs | 12 |
| Strom úsvitu (Dawn Tree) | dawnTree | 12 |
| Expedice ozvěn (Echo expeditions) | expeditions | 6 |
| Sety výbavy (Item sets) | sets | 6 |
| Kusy setů (Set pieces) | setPieces | 24 |
| Legendární zbraně (Legendary weapons) | legendaryWeapons | 6 |
| Gemy do zbraně (Weapon gems) | gems | 8 |
| Generátor postavy (Character generator) | heroGenerator | 35 |
| Vrstvy equipu (Equipment layers) | equipLayers | 10 |
| Kombinace zbraň + gem (Weapon + gem combos) | classCombos | 48 |
| Zbraně a druhy útoku (Weapons and attack kinds) | weapons | 6 |
| Progrese zbraní (Weapon progression) | weaponProgression | 8 |
| Progrese gemů (Gem progression) | gemProgression | 10 |
| Hudba (Music) | music | 5 |
| Zvukové efekty (Sound effects) | sfx | 139 |
| Web a wiki (Website and wiki) | web | 47 |
| Rekordy a online (Records and online) | records | 14 |
| Pravidla assetů (Asset rules) | assetRules | 71 |
| Pravidla schopností (Ability rules) | abilityRules | 6 |
| Pravidla spawnování (Spawn rules) | spawnRules | 12 |
| Akční tlačítka a popisky (Action buttons and tooltips) | actionButtons | 64 |
| Požadavky a ceny (Requirements and prices) | requirements | 22 |
| Statistiky hrdiny (Hero statistics) | heroStats | 20 |
| Jádra schopností (25 typů) (Ability cores (25 types)) | abilityCores | 25 |
| Komponenty schopností (Ability components) | abilityMods | 35 |
| Recepty craftingu (Crafting recipes) | craftRecipes | 30 |
| Pravidla kovárny a dílny (Forge and workshop rules) | forgeRules | 13 |

## Ceny a měny

Editor je zdarma a úpravy nemění měny hráče; změna ceny v katalogu platí pro další nákupy.

## Vazby na ostatní systémy

Pravidla schopností, spawnování a assetů (pravidla-schopnosti.md, spawnovani-nepratel.md, graficky-manual-assetu.md), save a migrace katalogů (save-migrace-aktivni-cas.md), web a wiki se generují z katalogů (web-wiki-rekordy.md).

## Editor

Tento dokument popisuje editor samotný; kategorie jsou v tabulce výše. Nová kategorie musí mít label CS/EN, výchozí prvky, detail v editoru, wiki generování a migraci doplnění.

## Budoucí rozšiřování

Každý nový herní prvek musí být přidán do editoru tak, aby šel upravit, přidat a nastavit, včetně assetu. Prvek bez editorové kategorie je nedokončený.

## Známá omezení

Editor umí rozbít balanc vlastním nastavením; validátory varují, ale nezakazují. Exportovaný JSON je jediná záloha editorových úprav mimo save.
