# Pravidla textu a layoutu — Ozvěny pixelového království

Verze pravidel: 2.4.0 „Krásný popis, jednotné ikony“ (2027-01-01),
navazuje na 2.2.0 „Krátce a jasně“. Závazné pro všechny
obrazovky, panely, tooltipy a detaily. Kódová pojistka:
`client/src/game/text-rules.ts` (`shortLine`, max 72 znaků) — každý
tooltip a popis v detailu jí prochází, takže dlouhý odstavec se do UI
nedostane ani z editoru nebo starého savu.

## 1. Ověřený herní layout jako vzor

Nevymýšlíme vlastní layout. Každá obrazovka kopíruje prokázaný vzor:

| Obrazovka | Vzor | Proč |
|---|---|---|
| Aréna + HUD | Hades / Genshin (landscape), WoW action bar | V boji minimum textu: jen ikony, čísla, bary. Schopnosti dole uprostřed, navigace úplně dole, měny nahoře. |
| Tooltip schopnosti/předmětu | WoW / Diablo | Název + krátké řádky (label vlevo, hodnota vpravo). Žádný vysvětlující odstavec. |
| Inventář / batoh | Diablo / WoW | Postava se sloty kolem, batoh jako mřížka ikon s počtem kusů, detail po klepnutí. |
| Talenty, trvalá vylepšení, souhvězdí, strom klikání, uzly | Melvor Idle / Idle Heroes / AFK Arena | Dlaždice = ikona + úroveň + stav. Cena až v detailu nákupu. |
| Obchod, frakční obchod, kovárna, crafting, dílna | Melvor Idle / AFK Arena | Nabídka jako ikony; cena, požadavky a potvrzení v detailu / na hlavním CTA. |
| Statistiky hrdiny | Diablo character sheet | Mřížka ikona + název + hodnota; účel o 3–5 slovech, vzorec jen ve wiki. |
| Wiki / Jak hrát | — (čtecí plocha) | Jediné místo, kam patří dlouhé vysvětlení, vzorce a návody. |

## 2. Pravidla formátování textu

1. **Žádné dlouhé odstavce** v panelech, tooltipech ani detailech.
   Popis = max 1 krátká věta (cca 60–72 znaků) nebo strukturované
   řádky ikona + název + hodnota. Dlouhé vysvětlení jen ve wiki /
   Jak hrát, kam se dostaneš rozkliknutím.
2. **Statistika** = název + hodnota + účel o 3–5 slovech
   (např. „Poškození 87 · základní zásah“, „Štěstí · lepší loot,
   25 bodů = +1 %“). Vzorec a zdroje jen ve wiki.
3. **Schopnost** = název, ×násobek, CD, efekt jedním krátkým řádkem
   (např. „×0,8 zásahu · CD 28 s. Jed/oheň: 28 % zásahu/s · 6 s“).
   Žádné návodné věty v UI („dlouhý stisk ukáže…“, „klepnutí
   otevře…“) — ovládání patří do Jak hrát.
4. **Zarovnání:** labely vlevo, hodnoty vpravo, tabulární čísla,
   jednotná mřížka. Žádné lámání slov ani písmen, text vždy celý
   vidět, žádný ořezaný popisek.
5. **Jeden prvek = jedna informace.** Když dlaždice nese ikonu,
   úroveň, cenu, počet i stav najednou, je špatně — cena a počet
   jdou pryč (viz §3).
6. Platí pro CS i EN. Anglický popis musí být stejně krátký jako
   český, ne překlad odstavce.

## 3. Ceny a dostupné počty

- Na dlaždicích a kartách se **nezobrazují ceny ani množství**.
  Jen ikona, úroveň a stav:
  - dostupné = jemná zelená tečka v rohu,
  - nedostupné = odznak „!“,
  - zamčeno = zámek,
  - maximum = odznak „MAX“.
- Cena, požadavky a přesné chybějící množství jsou:
  - v hover tooltipu (PC) / po dlouhém stisku (mobil), a
  - v detailu po rozkliknutí, kde je i potvrzovací tlačítko s cenou.
  Nákup nikdy neproběhne klepnutím na dlaždici bez viditelné ceny
  (frakční obchod i kovárna proto nejdřív otevřou detail/potvrzení).
- **Výjimky** (cena/množství smí být vidět):
  - hlavní CTA v detailu (potvrzovací tlačítko nákupu/vylepšení),
  - měny v horním HUD arény,
  - jeden řádek zdrojů v hlavičce panelu (např. body talentů,
    materiály kovárny) — je to HUD panelu, ne dlaždice,
  - počet kusů předmětu v batohu (Diablo standard).
- Čtečka obrazovky cenu dostane vždy (aria-label dlaždice ji nese),
  i když vizuálně vidět není.

## 4. Kontrola před vydáním

- [ ] Hrdina/talenty: dlaždice bez cen, jen úroveň + stav.
- [ ] Detail předmětu: ovlivněné statistiky jako řádky, žádný odstavec.
- [ ] Tooltip schopnosti: název, ×násobek, CD, efekt — max 2 řádky.
- [ ] Batoh, dílna, kovárna, obchod: ceny jen v detailu/CTA.
- [ ] Žádný text oříznutý, zalomený po písmenech ani přetékající.
- [ ] CS i EN stejně krátké; plné texty dostupné ve wiki.

## 5. Jednotný formát popisu schopnosti i předmětu (2.3.0)

Stejné pořadí a zalamování všude — hover tooltip, detail po
klepnutí, dílna, wiki náhled (vzor WoW/Diablo tooltip):

1. **Nahoře:** ikona + název + úroveň/vzácnost; vpravo
   **min–max poškození** (schopnost: min bez kritu, max s kritem;
   předmět: síla).
2. **Pod tím jeden řádek:** cooldown (schopnost) / slot, vzácnost
   a zóna (předmět).
3. **Základní popis:** max 1 krátká věta (§2).
4. **Seznam vylepšení/affixů/efektů:** řádky ikona + název vlevo,
   hodnota vpravo (úroveň, další úroveň, cena upgradu, krit,
   zásahy, DoT/léčení, DPS, škálování, cíl).
5. **„Proti komu vhodné“:** grafické štítky typů nepřátel/situací
   (bossové, elity, farmení, rychlí, pancéřovaní, doražení,
   přežití, družina, rotace, krit build, klepání, ekonomika)
   s barevným signálem a silou doporučení (tečky ●●○). Odvozuje
   se z efektu/affixů podle enginu (`versus.ts`), nikdy ručně.

## 6. Velikosti panelů (2.3.0)

- **Tooltip** (hover/dlouhý stisk): malý, šířka ≤ 300 px.
- **Detail** předmětu/schopnosti/uzlu/statistiky/měny: malý
  plovoucí panel, šířka ≤ 380 px, nikdy přes celou obrazovku.
- **Navazující okno akce** (kovárna/rozebrání/prodej/překování
  z detailu předmětu): stejně malý panel s cenou a potvrzením.
- **Plný panel** jen pro velké systémy: batoh, hrdina, ozvěny,
  dílna, kovárna, crafting, strom klikání, souhvězdí, editor,
  web/wiki, nastavení.
- Detail předmětu má **malá tlačítka** Upgrade / Destroy / Sell /
  Překovat / Zamknout; kliknutí otevře navazující okno dané akce,
  akce se nikdy neprovede rovnou z detailu bez ceny a potvrzení.
- Prodej: cena ve zlatě = hodnota rozebrání v prachu (jasně
  označeno), aby prodej nerozbil ekonomiku.

## 7. Drag & drop a ikonka (i) (2.3.0)

- Drag & drop je primární cesta tam, kde dává smysl: inventář
  (nasazení/sundání, gem na gem = spojení), jednoduché **drop
  plochy v batohu** (Kovárna / Spojit gemy / Rozebrat / Prodat)
  místo dalších tlačítek, předmět na kovadlinu v kovárně,
  slot/kvalita na recept v craftingu.
- Platný cíl se při tažení zvýrazní; destruktivní akce
  (rozebrání, prodej) vždy chtějí potvrzení v malém panelu.
- **Klepnutí je vždy plnohodnotná alternativa** (mobil): detail
  předmětu nabízí tytéž akce tlačítky.
- **Ikonka (i)** je všude, kde hráč potřebuje podrobnosti:
  hlavičky panelů, statistiky, schopnosti, detail předmětu,
  měny a materiály, sekce dílen. Klepnutí otevře plný popis a
  vzorce v malém panelu; základní UI zůstává krátké (§2).

## 8. Kontrola před vydáním (doplnění 2.3.0)

- [ ] Tooltip i detail schopnosti: ikona, min–max, CD, popis,
      řádky vylepšení, štítky „Proti“.
- [ ] Detail předmětu malý (≤ 380 px), tlačítka Upgrade / Destroy
      / Sell otevírají navazující okna s cenou a potvrzením.
- [ ] Drop plochy v batohu fungují tažením i klepnutím přes detail;
      gem na gem spojuje, destruktivní akce potvrzují.
- [ ] Ikonka (i) u panelů, statistik, schopností, měn; plný text
      jen v jejím malém panelu.

## 9. Vizuální popis a jednotné ikony (2.4.0)

Vzor popisu = náhled kombinace v Dílně. Platí pro každou schopnost
(hover, detail, ultimátka, výběr třídy, ozvěny, dílna) a obdobně
pro předmět:

1. Nahoře ikona v kruhu s dvojitým prstencem (schopnost) /
   hranatý tile (předmět) + název + úroveň/vzácnost.
2. Meta řádek pod názvem: jen `Cooldown N s` (schopnost, 2.7.0) /
   slot · vzácnost · síla (předmět). Interní kódy (VFX, id) se
   hráči nikdy nezobrazují — místo nich čitelný název efektu.
3. Základní popis max 1 krátká věta (§2).
4. Efekt jako barevný čip ikona + text (např. „Léčení 16 % HP“),
   barva podle typu efektu.
5. Statistiky jako mřížka dlaždic ikona + label + hodnota
   (2.7.0: přesně 4 dlaždice, viz §11).
   V malém panelu 2 sloupce, v širokém náhledu víc. Každá ikonka
   má label a hover/dlouhý stisk vysvětlí její funkci — hráč musí
   ihned vědět, co která ikonka dělá.
6. Dole štítky „Proti“ (§5).

Jednotný styl ikon je závazný a popsaný v `ikony/SEZNAM-IKON.md`
(mřížka 26×26, silný tmavý outline, ploché barvy + jeden highlight,
paleta Nocturne Relics, tvary skupin, velikosti, stavy, prompt pro
generátor). Nová ikona: jedna silueta podle funkce, čitelná ve
24 px, žádný text uvnitř, stejný asset všude (batoh/zem/postava,
statistika v Hrdinovi/detailu/schopnosti) a hned záznam do seznamu
ikon — generátor selže, když ikona v kódu popis nemá.

## 10. Sloupce, badge bodů, editor a mapa (2.6.0)

- Panel Hrdina: statistiky nahoře ve sloupcích podle skupin, jednotné
  řádky ikona + název + hodnota; klik na statistiku = malý panel zdrojů
  (ikona + název + hodnota, součet sedí s enginem). Sekce vylepšení ve
  stejném stylu ve sloupcích, žádný prázdný prostor uprostřed.
- Dostupné body: velký badge u nadpisu sekce (ikona + velké číslo +
  popisek, zlatý rámeček při kladné hodnotě), nikdy malinký čip.
- Spodní lišta arény: combo jen kompaktně vlevo (Lv ×násobič + tenký
  proužek), uprostřed schopnosti s celým názvem pod ikonou (nikdy
  ořezaný kruhem), vpravo aktivní buffy s časem.
- Cennosti: vlevo seznam ikona + název + množství, vpravo „Kde získat“
  a „Kde utratit“ krátkými řádky. Zóna: dlaždice + nepřátelé s podíly
  spawnů + efekty + loot. Mapa světa: cesta zón, zámky s podmínkou,
  aktuální poloha zvýrazněná, lokace jako tlačítka.
- Editor mód: banner + čárkované obrysy editovatelných prvků, klik
  otevře nastavení prvku; v editoru jen pole, která engine reálně čte.

## 11. Jednoduše a jasně (2.7.0)

### Popis schopnosti – pevný formát všude stejně

Pořadí je závazné v hoveru, detailu, dílně i wiki náhledu:

1. Ikona v kruhu + název (+ úroveň vylepšení).
2. Meta řádek: jen `Cooldown N s` (u ultimátky `Ultimátka · Cooldown N s`).
3. Jedna věta, co schopnost dělá.
4. Efekt jako barevný čip (pokud ho schopnost má).
5. Přesně 4 dlaždice v tomto pořadí: **Poškození** (min–max),
   **Cooldown**, **Kritická šance** (jen výsledné %), **Efekt**
   (DoT/léčení/štít/vysátí/zásahy) nebo **Cíl**.

Pravidla textu:

- Každá dlaždice nese právě jednu hodnotu. Žádné řady čísel
  v jedné dlaždici (ne `64,7 % (34,7 % + 30 %) · krit 467 (×2,2)`).
- Položka „Škálování“ v běžném popisu není. Pod (i) je srozumitelně
  a každá informace na vlastním řádku: „Sílu schopnosti určuje tvůj
  zásah.“ / „Inteligence ji dál zvyšuje.“ / rozpad kritické šance.
- Další úroveň a cena vylepšení jen v detailu pod nadpisem
  „Vylepšení“, nikdy v hoveru. Štítky „Proti“ jen v detailu.
- Label i hodnota dlaždice se zalomí celé, nic se neořezává.

### Combo Points a klesání

- Klepání dává Combo Points (základ 1 bod × bonusy nabíjení,
  strop z editoru). Prahy: Lv2 50, Lv3 150, Lv4 350, Lv5 750,
  Lv6 1 500, Lv7 2 750, Lv8 4 500, Lv9 7 000, **Lv10 = 10 000
  bodů (Combo Max)**, násobič kliku = level (×1 až ×10).
- Když hráč 4 sekundy neklepne, body klesají základní rychlostí
  **5 bodů za sekundu**; level i násobič klesají s body.
- Klesání běží jen aktivním hraním v popředí, nikdy offline;
  po načtení savu je klidová doba vynulovaná.
- UI ukazuje level, násobič, body (aktuální/další práh) a při
  klesání červeně `−5/s`. Prahy (editor: Combo levely), klid
  i rychlost (editor: Balance) jdou přepsat.

### Horní panely

- Horní panel: vlevo přehled cenností v jednom bloku (klik =
  detail cennosti), vpravo skupina UI tlačítek mimo hru s popisky
  pod ikonou: Mapa, Chat, Editor, Wiki, Web.
- Pod ním samostatný herní pruh: zóna (ikona + číslo + název),
  postup k bossovi, mutace; vpravo události, expedice, síně.
- Skupiny jsou vizuálně oddělené rámečkem, nic se nepřekrývá.

### Vzácnost předmětů

- Rámeček dlaždice je vždy neutrální – zlatá neznamená
  „všechno je legendární“.
- Vzácnost ukazuje drahokam v levém horním rohu a tečky dole
  v barvě vzácnosti: 1 běžné, 2 vzácné, 3 epické, 4 legendární,
  5 ozvěnové. Záři mají jen legendární (zlatá) a ozvěnové
  (tyrkysová). Název vzácnosti je v detailu, legenda pod (i)
  a ve wiki. Paprsek lootu na zemi má barvu vzácnosti, běžný
  loot paprsek nemá.

## 12. Batoh a wiki grafy (2.8.0)

- Batoh: vlevo výbava a pod ní všech 20 statistik mini
  (jen ikona + hodnota), vpravo kolonky předmětů po celé
  velikosti panelu, 64 slotů v základu (8×8), obsazenost
  nahoře. Žádná prázdná polovina obrazovky.
- Wiki grafy se počítají z dat hry a enginu, nikdy ruční
  řady; logaritmické měřítko je v popisku grafu.
