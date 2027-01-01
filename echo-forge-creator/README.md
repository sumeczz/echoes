# ECHO FORGE — Kingdom Development Studio

Foundation workspace 0.6.0 pro zdrojovou základnu Ozvěny 2.9.0.

## Spuštění
Otevři `index.html` v moderním prohlížeči. Katalog se načítá z `source-catalog-2.9.0.js`. Pracovní stav, auditní log a undo/redo se ukládají do localStorage daného prohlížeče.

## Auditní log a Undo/Redo
- Zaznamenává otevření sekcí, kategorií a Inspectoru, změny katalogu, import/export, GitHub operace a přípravu itch.io releasu.
- Události mají ISO timestamp, ID, akci a předmět; log je omezen na posledních 5 000 událostí.
- Undo/Redo používá snapshoty před a po změně; zásobník drží posledních 300 změn.
- Pracovní katalog a historie přetrvají restart prohlížeče. Vymazání dat webu odstraní lokální historii.
- Undo/Redo se vztahuje na změny pracovního katalogu, nikoli na vzdálené Git commity nebo uploady.

## GitHub
V sekci GitHub & itch.io nastav owner, repository, branch a GitHub fine-grained PAT s Contents Read/Write pro cílový repozitář. Token je uložen pouze v localStorage prohlížeče; nepoužívej Forge na sdíleném počítači. Ověření spojení načte repozitář. Commit vytvoří/aktualizuje pouze `echo-forge/source-catalog-2.9.0.json` a nikdy nepřepisuje herní zdrojové soubory. Každý vzdálený commit vyžaduje potvrzení.

## itch.io
Forge připraví přesný příkaz `butler push` pro uživatelský účet, slug hry a channel. Nahrávání buildu vyžaduje lokální Butler CLI; statická browser aplikace jej nemůže bezpečně spouštět. Příkaz se zobrazí ke kontrole a ručnímu spuštění. Dokumentace: https://itch.io/docs/butler/

## Zdrojová data
Katalog generuje `../scripts/export-forge-catalogs.ts` z `defaultCatalogs()`, `CATEGORIES` a `CATEGORY_LABELS` v `client/src/game/data.ts`.
- 58 kategorií
- 1 558 runtime položek

## Bezpečnost a omezení
Úpravy zůstávají v pracovním snapshotu. Runtime hry, save soubory a databáze se nemění. GitHub token je lokální browser storage, nikoli šifrovaný vault. Přímý zápis do runtime vyžaduje validaci přes `sanitizeCatalogs()`, kontrolu vazeb, zálohu a integrační testy.

## Editor Studio 0.6
- Samostatný Engine-aware Editor Studio vychází z reálného `client/src/game/editor.tsx`.
- Editor Studio nyní zpřístupňuje všech 58 kategorií a 1 558 záznamů. Gameplay kategorie vycházejí ze skutečného herního editoru; podpůrné katalogy (web, texty, recepty, pravidla, metadata a další) jsou dostupné v odděleně označeném režimu DATA / SUPPORT.
- Kategorie mají vlastní názvy a popisky hodnot, společná pole pro CS/EN názvy a popisy, číselné parametry, asset kind a seed.
- Specializované editory: FX Composer (motion, shape, anchor, windup, travel, scale, shake, hitstop, palette), Audio Synth (wave, slide, gain, noise, pan, echo, detune, notes), Ability Designer (effect, amount, amount2, duration, hits, critBonus) a Spawn Designer (archetype weights, elite, special chance, HP/damage/interval scaling).
- Rozšířená data jsou dostupná v JSON panelu.
- Stabilní ID je uzamčeno. Mazání a libovolné duplikování není povoleno, protože herní engine spoléhá na pevné identifikátory a neznámé položky by nemusel načíst.
- Změny jsou ukládány do pracovního snapshotu a procházejí Undo/Redo a auditním logem.

## Relation Engine 1.0
- forge-engine.js builds an in-memory dependency graph over the working catalog. It does not write to runtime files.
- Inspector uses a two-column layout: editable definition on the left, relation map on the right.
- The relation map separates outgoing structured references, incoming dependencies, textual mentions, and unresolved explicit targets. Text mentions are not treated as confirmed runtime links.
- Spawn-rule weight slots are mapped to enemy archetypes (including Golem), so each enemy exposes the spawn rules that can select it.
- Validation Center checks duplicate IDs, missing bilingual names, non-finite numeric values, and recognized unresolved references.
- The smoke test covers the 58-category / 1,558-node source catalog, Golem spawn dependencies, duplicate IDs, and broken FX references.

### Verification boundary
A clean catalog smoke test is not a publication approval. Asset-file existence, actual sprite/texture loading, full runtime call graph, gameplay simulation, persistence, and packaged build tests still need dedicated validation. The runtime adapter is now wired into defaultCatalogs(), but the generated override module remains empty until a validated Forge export is explicitly applied.

## Asset Integrity + Runtime Dependency Graph 1.1
- `runtime-manifest-2.9.0.js` is generated from `sprites.tsx`, `rules-defs.ts`, `fx-defs.ts`, and `audio-defs.ts`; source SHA-256 fingerprints are included.
- `asset-integrity.js` checks each visual catalog kind against the real renderer dispatch and the `assetRuleForKind` mapping, and checks FX/SFX/music catalog IDs against the exported runtime registries.
- Data-only categories (`talents`, `rarities`, `loot`, `texts`, `balance`) are explicitly excluded from sprite coverage; they are not false-positive missing-renderer errors.
- Every visual catalog item is linked in the relation graph to its corresponding `assetRules` record. Incoming dependency navigation now opens the actual source node (e.g. spawn rule), not the inspected enemy itself.
- Asset Integrity and Validation Center are available as separate views.

### Repeatable checks
- `bun run verify:forge` regenerates catalog + runtime manifest, then runs graph/asset smoke tests and a real `sanitizeCatalogs()` round-trip test.
- `bun run verify:forge:browser` runs Edge/Chrome headless browser E2E for all 58 editor categories, data/support Inspector, Runtime Adapter UI, Asset Integrity, Golem relation navigation, spawn-rule navigation, Inspector save, Undo/Redo, and Validation Center.
- Last verified: 58 categories, 1,558 nodes, 3,251 relation edges, 1,422/1,422 visual catalog elements covered by renderer + asset rules, 71 rule examples checked against renderer types, 65 data-only records, 0 current graph/asset errors. `sanitizeCatalogs()` preserved all 1,558 IDs.

### Still not a publication approval
The asset check verifies renderer kind and rule mapping, not pixel-level visual quality or image decode success for every user-supplied override. Full gameplay simulations, packaged production build, and server integration tests remain separate gates. The workspace currently has no `node_modules`, so the full TypeScript typecheck and production build were not run in this pass.

## Runtime Usage Inspector 1.0
- scripts/export-forge-runtime-usage.mjs skenuje TypeScript/JavaScript zdroje v client/src a server/src (55 souborů při posledním běhu).
- Vyhledává přesné quoted string literály shodné s ID katalogových položek a zaznamenává soubor, řádek a roli runtime / definition.
- Výsledný runtime-usage-2.9.0.js se načítá v Editor Studio a Inspectoru zobrazuje zdrojové reference vybraného prvku.
- Doslovná zmínka není důkaz vykonání kódu. Nenalezená zmínka není automaticky osiřelý prvek: engine může položku vybírat datově, přes mapování, index nebo dynamický resolver.
- Poslední běh: 55 souborů, 1 558 katalogových záznamů, 405 položek s alespoň jednou přesnou citací, 2 163 nalezených citací.

### Rozšířená kontrola editoru
- Browser E2E ověřuje, že Editor Studio zobrazuje všech 58 kategorií.
- Testuje otevření a uložení položky v podpůrné kategorii web, Undo a zachování původního katalogu.
- Základní pole value, value2, kind a seed se zobrazují pouze tehdy, když jsou v daném záznamu definována; textové hodnoty se nepřevádějí násilně na čísla.
- Stabilní ID zůstává uzamčeno. Vytváření/mazání runtime prvků je záměrně blokováno, dokud nebude k dispozici bezpečný generátor ID a důkaz, že je runtime skutečně umí načíst.

## Runtime Adapter 1.0
- The game imports client/src/game/forge-catalog-overrides.ts from defaultCatalogs(). The generated module is empty by default, so the baseline game data is unchanged until an explicit apply operation.
- Export a working catalog from Forge, then run: bun run forge:check -- PATH_TO_FORGE_EXPORT.json. This performs the real runtime sanitizeCatalogs() validation and rejects category, count, or stable-ID changes.
- Only after a successful check, run: bun run forge:apply -- PATH_TO_FORGE_EXPORT.json --apply. The previous override module is backed up before replacement.
- The runtime adapter overlays only existing IDs and preserves canonical category membership and order. It does not create or delete runtime records.
- Existing player saves with non-null GameState.catalogs retain their saved catalog overrides; the new Forge baseline is used for fresh games and saves without catalog overrides. No player save is migrated or overwritten by this adapter.
- After applying, run bun run verify:forge, bun run verify:forge:browser, bun run typecheck, and bun run build before publication. Typecheck/build are still pending because dependencies are not installed in this workspace.

## Gameplay Editors — Enemy Loot + Combat Attacks
- **Enemy Loot Designer** is available for every record in the `enemies` catalog. Set `dropChance` from 0 to 1 (for example `0.27` = 27%). An empty field removes the per-enemy override and falls back to the existing global/zone-derived loot chance.
- The enemy override is consumed by the actual kill reward path in `client/src/App.tsx`. It changes the chance to generate the normal item drop; it does not yet define a fixed item-specific loot table or weighted list of named item IDs.
- **Combat Attack Designer** is available in the new `weapons` category for all six base weapon attacks. `value` controls elite/boss damage multiplier, `value2` controls weapon critical chance bonus, and `attack.secondHit` controls the real additional damage hit. `attack.comboCharge` controls the staff/hammer combo charge bonus and is read by `derived()`.
- Weapon FX/SFX continue to use the existing FX and audio registries; change their referenced FX/SFX catalog entries in the relevant editors.
- Both editors write to the same canonical catalog records used by the game. In-game Editor Sheet changes update the current game state; ECHO FORGE changes are exported and then applied through the validated Runtime Adapter workflow.
- Browser E2E now edits and saves a per-enemy drop override and a weapon second-hit parameter, then verifies Undo restores each previous value.
