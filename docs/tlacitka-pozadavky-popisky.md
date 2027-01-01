# Tlačítka, požadavky a status popisky (Buttons, requirements and status tooltips)

> Ozvěny pixelového království (Echoes of the Pixel Kingdom) · verze 1.7.0 „Kniha království“ · čísla a vzorce jsou výchozí data verze; editor je může změnit. Rozcestník: [README.md](README.md).

## Účel

Všechna tlačítka jsou malé ikonové akce, jejichž vzhled odpovídá funkci: vylepšení zbraně, úpravy předmětů a další akce poznáš podle ikony a barevného tónu, ne podle dlouhého textu. Požadavky a ceny se ukazují vizuálně ikonou materiálu nebo měny a číslem. Hover na PC a dlouhý stisk na mobilu ukáže status popisek akce, ceny a požadavků.

## Odemknutí a ovládání

Tlačítka jsou všude od startu; zamčené prvky ukazují zámek a podmínku. Dotykový cíl je nejméně 44 px, akce jsou logicky umístěné u prvku, kterého se týkají, a hlavní obrazovka drží minimum textu.

## Pravidla a fungování

- 61 akcí má vlastní ikonu, kategorii a barevný tón; stav se nikdy nepozná jen barvou – odznak v rohu a značka splněno/nesplněno na čipu požadavku.
- Čip požadavku ukazuje ikonu, potřebné množství, vlastněné množství a chybějící množství, když požadavek není splněný. Cena, kterou si nemůžeš dovolit, tlačítko zakáže a popisek řekne proč.
- Status popisek obsahuje název akce, popis funkce, cenu a požadavky a aktuální stav; u předmětů a schopností navíc statistiky s ikonami statistik.

## Čísla a vzorce

| Akce (Action) | Kategorie | Tón | Popisek |
| --- | --- | --- | --- |
| Útok (Attack) | combat | primary | Klepni na nepřítele: hrdina udeří, combo roste a násobí poškození klepnutí. |
| Seslat schopnost (Cast ability) | combat | arcane | Sesílá připravenou schopnost. Dlouhý stisk ukáže její statistiky. |
| Ultimátka (Ultimate) | combat | gold | Nejsilnější útok třídy. Nabíjí se jen časem (cooldown). |
| Vylepšit (Upgrade) | upgrade | primary | Zvýší úroveň o 1. Cena a účinek jsou na tlačítku a v popisku. |
| Vylepšit zbraň (Upgrade weapon) | upgrade | primary | Kovářské vylepšení zbraně o +1. Šance na úspěch roste s kvalitou; při neúspěchu materiál propadne. |
| Vylepšit předmět (Upgrade item) | upgrade | primary | Vylepšení předmětu o +1 za magický prach. Šance na úspěch je uvedená u tlačítka. |
| Vylepšit schopnost (Upgrade ability) | upgrade | arcane | Zvýší úroveň schopnosti: větší poškození a silnější efekt. |
| Nasadit (Equip) | item | success | Nasadi předmět do příslušného slotu. Původní kus se vrátí do batohu. |
| Sundat (Unequip) | item | neutral | Sundá předmět ze slotu zpět do batohu. |
| Rozebrat (Salvage) | item | danger | Rozebere předmět na magický prach a případně krystaly. Nevratné. |
| Rozebrat slabší (Salvage weaker) | item | danger | Rozebere všechny nenasazené předměty slabší než nasazené. Zamčené kusy zůstanou. |
| Překovat staty (Reforge stats) | item | arcane | Znovu hodí bonusové staty předmětu za krystaly. Zamčený stat zůstane. |
| Zamknout (Lock) | item | gold | Zamčený předmět ani stat nejde omylem rozebrat ani překovat. |
| Odemknout (Unlock) | item | neutral | Odemkne předmět nebo stat pro rozebrání a překování. |
| Sloučit gemy (Merge gems) | item | arcane | Sloučí tři stejné gemy do jednoho o úroveň vyššího. |
| Nasadit nejlepší (Equip best) | item | success | Automaticky nasadí nejsilnější kus do každého slotu. |
| Seřadit (Sort) | item | neutral | Seřadí batoh podle síly předmětů. |
| Koupit (Buy) | economy | gold | Koupí nabídku za uvedenou cenu. Chybějící množství je vidět červeně. |
| Vyzvednout (Claim) | economy | gold | Vyzvedne připravenou odměnu. |
| Cestovat (Travel) | navigation | primary | Přesune hrdinu do vybrané zóny. |
| Vstoupit (Enter) | navigation | primary | Vstoupí do vybraného režimu nebo patra. |
| Spustit (Start) | combat | primary | Spustí vybraný režim, výzvu nebo pokus. |
| Trénink (Practice) | combat | neutral | Tréninkový pokus bez bodování a bez odměny. |
| Prestige (Prestige) | progression | gold | Ukončí běh: získáš střepy času a ozvěnu hrdiny, úroveň i zlato začínají znovu. |
| Zatmění (Eclipse) | progression | arcane | Druhá prestige vrstva za sluneční jádra. Resetuje i střepy času a souhvězdí. |
| Rozbřesk (Daybreak) | progression | gold | Třetí prestige vrstva za krystaly rozbřesku. Resetuje předchozí vrstvy. |
| Vyslat expedici (Send expedition) | party | primary | Vysílá vybrané ozvěny na expedici. Běží jen při aktivní hře. |
| Vyzvednout expedici (Claim expedition) | party | gold | Vyzvedne odměny z dokončené expedice. |
| Stáhnout expedici (Recall expedition) | party | danger | Předčasně stáhne expedici zpět; odměna je jen poměrná část podle uplynulého času. |
| Vylíhnout (Hatch) | party | success | Vylíhne nového mazlíčka z vejce. |
| Aktivovat (Set active) | party | success | Zařadí ozvěnu nebo mazlíčka do aktivní družiny. |
| Odložit (Bench) | party | neutral | Vyřadí ozvěnu nebo mazlíčka z aktivní družiny. |
| Obětovat (Sacrifice) | danger | danger | Obětuje ozvěnu za střepy ozvěn. Nevratné. |
| Resetovat body (Respec) | progression | danger | Vrátí všechny utracené body zpět k novému rozdělení. |
| Smazat postup (Reset progress) | danger | danger | Smaže celý postup a začne úplně od začátku. Nevratné. |
| Potvrdit (Confirm) | navigation | success | Potvrdí akci. |
| Zrušit (Cancel) | navigation | neutral | Zruší akci bez změny. |
| Zavřít (Close) | navigation | neutral | Zavře panel nebo detail. |
| Zpět (Back) | navigation | neutral | Vrátí se na předchozí obrazovku. |
| Další (Next) | navigation | primary | Pokračuje na další krok nebo stránku. |
| Předchozí (Previous) | navigation | neutral | Vrátí se na předchozí stránku. |
| Přidat (Add) | system | success | Přidá nový prvek do katalogu editoru. |
| Duplikovat (Duplicate) | system | neutral | Vytvoří kopii vybraného prvku. |
| Smazat (Delete) | danger | danger | Smaže vybraný prvek z katalogu. |
| Importovat (Import) | system | arcane | Načte katalog nebo data z JSON textu. |
| Exportovat (Export) | system | neutral | Vypíše katalog jako JSON k záloze nebo sdílení. |
| Stáhnout (Download) | system | gold | Stáhne připravený balíček do zařízení. |
| Kopírovat (Copy) | system | neutral | Zkopíruje text do schránky. |
| Přehrát / hrát (Play) | system | success | Přehráje náhled nebo spustí hru. |
| Zastavit (Stop) | system | danger | Zastaví přehrávaný náhled. |
| Otevřít (Open) | navigation | primary | Otevře vybraný panel, detail nebo sekci. |
| Filtr (Filter) | system | neutral | Zobrazí jen předměty vybraného typu. |
| Přepnout (Toggle) | system | neutral | Zapne nebo vypne nastavení. |
| Náhodně (Randomize) | system | arcane | Vybere náhodnou kombinaci vzhledu. |
| Informace (Info) | system | neutral | Zobrazí podrobnosti o prvku. |
| Kovat v kovárně (Forge) | upgrade | gold | Kovárna: vylepší předmět o +1 za prach a úlomky. Šance na úspěch je u tlačítka; od +5 neúspěch bez ochrany sníží úroveň o 1. |
| Ochrana kovárny (Forge protection) | upgrade | arcane | Zapne ochranu krystaly: neúspěch v kovárně od +5 nesníží úroveň předmětu. |
| Vyrobit (crafting) (Craft) | economy | gold | Crafting: vyrobí nový předmět zvoleného slotu a zóny z úlomků, zlata a prachu. Nikdy neselže; kvalita ingrediencí určuje vzácnost. |
| Vytvořit schopnost (Create ability) | progression | arcane | Dílna schopností: vytvoří vlastní schopnost ze zvolených komponent za esenci a zlato. Náhled ukazuje statistiky před vytvořením. |
| Nasadit do slotu (Equip to slot) | combat | arcane | Nasadí vlastní schopnost do slotu 1–4 místo třídní schopnosti. |
| Rozebrat schopnost (Dismantle ability) | danger | danger | Rozebere vlastní schopnost a vrátí 60 % esence. Nevratné. |

| Požadavek (Requirement) | Popis |
| --- | --- |
| Zlato (Gold) | Základní měna z nepřátel a bossů. Platí se jí vylepšení hrdiny, schopností i obchod. |
| Magický prach (Magic dust) | Z rozebírání předmětů. Platí se jím vylepšování předmětů a mazlíčků. |
| Krystaly (Crystals) | Vzácné krystaly z elit a rozebírání. Platí se jimi překování statů. |
| Střepy času (Time shards) | Měna prestige. Platí se jimi souhvězdí a ozvěny. |
| Sluneční jádra (Solar cores) | Měna Zatmění. Platí se jimi hluboké bonusy druhé prestige vrstvy. |
| Střepy ozvěn (Echo shards) | Z obětování ozvěn a denní výzvy. Platí se jimi vylepšení ozvěn. |
| Jiskry ozvěn (Echo sparks) | Z aktivního klepání a combo milníků. Platí se jimi strom klikání. |
| Krystaly rozbřesku (Dawn crystals) | Měna Rozbřesku. Platí se jimi strom rozbřesku. |
| Talentové body (Talent points) | Body za úrovně hrdiny pro talentový strom třídy. |
| Trvalé body (Permanent points) | Jeden trvalý bod za každou úroveň; volba zůstává i po prestige. |
| Reputace (Reputation) | Pověst u frakce zóny. Vyšší hodnost odemyká lepší nabídky. |
| Zóna (Zone) | Požadovaná nebo odemčená zóna království. |
| Úroveň (Level) | Požadovaná úroveň hrdiny nebo prvku. |
| Prestige (Prestige) | Počet dokončených prestige běhů. |
| Zatmění (Eclipse) | Počet dokončených Zatmění. |
| Rozbřesk (Daybreak) | Počet dokončených Rozbřesků. |
| Předmět (Item) | Požadovaný předmět nebo počet kusů v batohu. |
| Ozvěna (Echo) | Požadovaná aktivní ozvěna v družině. |
| Šance (Chance) | Pravděpodobnost úspěchu akce v procentech. |
| Čas (Time) | Doba trvání nebo zbývající čas. |
| Esence schopností (Ability essence) | Z elit (+2) a bossů (+6) při aktivním hraní. Platí se jí tvorba vlastních schopností v dílně. |
| Úlomky zón (Zone shards) | Materiál z nepřátel podle pásma zón (měděné 1–3, stříbrné 4–6, zlaté 7–9, ozvěnové 10–12). Platí se jím crafting a kovárna. |

- Druhů požadavků je 22; každý má ikonu, barvu a popis v editoru.

## Ceny a měny

Tento systém ceny zobrazuje, neurčuje je; konkrétní ceny jsou v dokumentech akcí (kovarna.md, crafting.md, obchod.md a další).

## Vazby na ostatní systémy

Grafický manuál definuje ikony akcí a čipů (graficky-manual-assetu.md), responzivita drží velikosti a text (responzivita-a-ui.md), editor upravuje akce a požadavky (editor.md).

## Editor

Kategorie Akční tlačítka a popisky a Požadavky a ceny: název, popis, ikona a tón každé akce a požadavku.

## Budoucí rozšiřování

Nová akce potřebuje ikonové tlačítko podle funkce, tón, popisek a čipy požadavků; textové tlačítko bez ikony se přidává jen tam, kde je text nutný, a vždy s hover popiskem.

## Známá omezení

Dlouhý stisk na mobilu a hover na PC nejsou totéž; popisek musí jít vyvolat oběma způsoby a nesmí zakrýt tlačítko, které popisuje, déle než je nutné.
