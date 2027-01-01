# Ozvěny – Nocturne Relics: aktuální stav hry a další kroky

**Verze hry:** 2.8.0 „Batoh na celou obrazovku a wiki s grafy"
**Datum dokumentu:** 1. 1. 2027
**Rozsah:** sekundární verze hry Ozvěny pixelového království v prostoru
`ozveny-nocturne-relics` (vlastní save, původní hra se nemění) a její
samostatný balíček `release/ozveny-nocturne-relics-2.8.0-itch.zip`.

Tento dokument popisuje stav podle skutečných dat a kódu hry, ne podle
odhadů. Zdroje: `client/src/game/version.ts` (verze a changelog),
katalogy prvků v `client/src/game/data.ts` a navazujících `*-defs.ts`,
engine v `client/src/game/logic.ts`, server v `server/src/actions.ts`,
a kontrolní skript `scripts/check-implementation.mjs`, který byl při
psaní tohoto dokumentu znovu spuštěn s výsledkem **17/17 kontrol OK**
(výstup je v `kontrola/IMPLEMENTACE-A-PROPOJENI.md`). Kde něco ověřené
není, je to výslovně napsané v kapitole 5.

---

## 1. Přehled hry

**Žánr a smyčka.** Idle RPG clicker v landscape orientaci. Hrdina bojuje
v aréně proti nepřátelům zóny, hráč klepáním na nepřítele přidává malé
poškození a nabíjí Combo Points (násobič klepnutí ×1 až ×10), používá
4 schopnosti a ultimátku na cooldownu. Zabití dává zlato, zkušenosti a
loot; po 10 zabitích v zóně přichází boss a odemyká další zónu (celkem
12 zón). Prestige běh zanechá **ozvěnu** – kopii hrdiny s jeho buildem –
a družina až čtyř ozvěn pak bojuje po boku nového hrdiny, každý bojovník
na vlastním nezávislém útočném timeru (útoky každých 2,5–4 s, žádné
střídání tahů). Obtížnost je záměrně tvrdá („hra musí být obtížná“):
bez farmení, vylepšování a schopností bossové nepadnou; hardcore smrt
stojí zlato a zónu.

**Zásadní pravidlo: žádný offline progres.** Progres vzniká jen při
zapnuté a aktivní hře v popředí. Po zavření nebo skrytí se herní čas
zastaví a nic se nedopočítává – platí pro boj, cooldowny, expedice,
denní výzvu i klesání comba. Platí od verze 1.0.3 a žádná verze 2.x ho
nezměnila.

**Dvě podoby téže hry.**

- **Online prostor (Muse):** serverový save (postup přežije změnu
  zařízení), přítomnost hráčů (ukazatel online), rekordy a žebříčky na
  webu hry a sdílený online chat. Server má 8 akcí (`loadState`,
  `saveState`, `resetState`, `heartbeat`, `submitRecord`, `webStats`,
  `chatList`, `chatSend`) a 4 tabulky (`saves`, `presence`, `records`,
  `chat_messages`, migrace 0001–0004).
- **Samostatný balíček (itch.io):** statický `index.html` + assets,
  save jen v `localStorage` prohlížeče. Chat, online ukazatel a
  žebříčky tam poctivě hlásí offline stav – žádní falešní hráči.
  Balíček 2.8.0 má 1,8 MB, 70 souborů, cover 630×500 a texty stránky
  CS/EN; **není nahraný** (na itch.io dál běží původní hra 1.7.0).

**Jazyk a ovládání.** Čeština a angličtina v celém UI, wiki i changelogu.
Landscape-first (16:9, podpora 16:10, 3:2, 21:9), na výšku obrazovka
„Otoč zařízení na šířku“ s možností vědomě pokračovat. Dotyk i myš,
hover tooltipy na PC, dlouhý stisk na mobilu, klávesnice, drag & drop
s klepací alternativou všude. Design Nocturne Relics: inkoustově
modro-uhlíkové povrchy, zlato relikvií, tyrkysová ozvěnová energie,
fonty Sora + Inter s českou diakritikou a tabulárními čísly.

**Rozsah kódu a obsahu.** Klient a server mají dohromady zhruba
35 900 řádků TypeScriptu (`App.tsx` 4 036, `logic.ts` 3 925,
`panels.tsx` 3 480). Katalogů prvků je 58 s celkem 1 557 prvky
(kapitola 4). UI má 31 panelů. Dokumentace v balíčku: 48 systémových
dokumentů Knihy království + rozcestník (`docs/`), pravidla textu a
layoutu, seznam schopností, seznam ikon, seznam zvuků a kontrola
implementace. Save je ve verzi **v21** s migracemi bez ztráty postupu.

---

## 2. Verze a historie 2.0.0–2.8.0

Nocturne Relics vznikla forkem hry 1.7.0 „Kniha království“ do vlastního
prostoru se samostatným savem. Mechaniky, balance, ceny a počty
(11 tříd, 20 statistik, 12 zón, 55 schopností) se při forku nezměnily;
verze 2.x mění hlavně design, čitelnost a ovládání, jedinou větší
mechanickou změnou řady 2.x je Combo Points s klesáním (2.7.0) a
kapacita batohu (2.8.0). Všechny verze 2.x mají datum 1. 1. 2027.
Verze **2.5.0 neexistuje** – číslování po 2.4.0 skočilo rovnou na 2.6.0.

| Verze | Název | Co přinesla |
| --- | --- | --- |
| 2.0.0 | Nocturne Relics | Kompletní redesign podle Design System v2.0: paleta, typografie Sora+Inter, jednotné komponenty všech 45 obrazovek, tvary ikon podle skupin. Logika totožná s 1.7.0. |
| 2.1.0 | Landscape First | Široká aréna přes celou šířku, 4 pásma HUD/aréna/combo+navigace, portrait rotate overlay, větší postavy škálující s výškou, batoh s kategoriemi, GPU WebGL shader arény (mlha, paprsek, jiskry, vinětace), seznam zvuků s prompty. |
| 2.2.0 | Krátce a jasně | Závazná pravidla textu/layoutu (`pravidla/…`, hlídaná i kódem, max. jedna krátká věta), ceny pryč z dlaždic (jen stav: tečka/!/zámek/MAX, cena v tooltipu/detailu). |
| 2.3.0 | Malé panely, velký přehled | Jednotný formát popisu schopnosti i předmětu vč. štítků „Proti“, malé plovoucí detaily (tooltip ≤300 px, detail ≤380 px), Upgrade/Destroy/Sell/Překovat s navazujícím oknem, drag & drop drop plochy, ikonka (i) všude, dokument všech schopností. |
| 2.4.0 | Krásný popis, jednotné ikony | Vizuální formát popisu z Dílny všude (ikona v prstenci, meta řádek, čip efektu, dlaždice statistik), sjednocené UI ikony podle funkce, dokument ikon se stylem a prompty. |
| 2.6.0 | Mapa světa, chat a Editor mód | Sjednocený panel Hrdina (20 statistik ve sloupcích, detail zdrojů každé statistiky, velké badge bodů), Editor mód jedním tlačítkem (klik na prvek = jeho nastavení, jen reálně konfigurovatelné prvky, rychlá změna assetu vč. nahrání vlastního obrázku), online chat, combo přesunuté z velkého baru, detail cenností, detail zóny, grafická mapa světa s lokacemi. |
| 2.7.0 | Jednoduše a jasně | Pevný formát popisu schopnosti (4 dlaždice, bez „Škálování“, krit jen výsledné %), **Combo Points**: prahy Lv2 50 … Lv10 = 10 000 bodů, po 4 s klidu klesání 5 bodů/s, horní panely cennosti + UI skupina (Mapa/Chat/Editor/Wiki/Web), vzácnost drahokam + tečky místo zlatého rámu, dokument kontroly implementace. |
| 2.8.0 | Batoh na celou obrazovku a wiki s grafy | Batoh: vlevo výbava + 20 statistik mini, vpravo **64 slotů 8×8**, kapacita z editoru + bonus sloty, plný batoh rozebírá běžný loot a vzácné kusy nikdy nemaže. Web/wiki aktualizované, 6 grafů počítaných enginem. |

Předchozí řada 0.1.0–1.7.0 (základ, tutoriál, živý svět, Rozbřesk,
grafický balík a generátor postavy, zvuk, vydání s webem a rekordy,
FX „Dopad a ozvěna“, zrušení offline progresu, combo klikání, strom
klikání, pravidla, tlačítka, statistiky, dílna schopností, Kniha
království) je popsaná v `CHANGELOG.md`; mechaniky z ní platí dál,
pokud je verze 2.x výslovně nezměnila.

---

## 3. Systémy a mechaniky

### 3.1 Boj a aréna

Hrdina, až 4 ozvěny, mazlíček a nepřítel bojují v aréně, každý
s nezávislým útočným timerem (2,5–4,0 s podle třídy/zbraně). Útok má
společnou časovou osu nápřah → let → dopad → doznění; poškození, číslo,
hit-flash, částice i zvuk nastanou přesně v okamžiku dopadu. Těžké
útoky mají telegrafy, boss intro, hitstop a otřes obrazovky (nastavitelné),
ghost HP, varování při nízkých životech, loot paprsky podle vzácnosti
(běžný loot bez paprsku). Nameplate ukazuje HP a zbývající cooldown
útoku. Spodní lišta: vlevo kompaktní info blok (DPS družiny, cíl a jeho
HP %, postup zóny x/10, combo), uprostřed větší schopnosti s celými
názvy a čitelným cooldownem, vpravo aktivní buffy/debuffy s časem.
Arénu podkresluje WebGL shader (paprsek, záře měsíce, mlha, jiskry
v barvě zóny, vinětace) v polovičním rozlišení, ~30 fps, s automatickým
snížením kvality a statickým snímkem pro reduced motion.

### 3.2 Combo

Klepání na nepřítele dává Combo Points (1 bod × bonusy nabíjení ze
stromu klikání a schopností). Prahy: Lv2 50, Lv3 150, Lv4 350, Lv5 750,
Lv6 1 500, Lv7 2 750, Lv8 4 500, Lv9 7 000, **Combo Max Lv10 = 10 000
bodů**; násobič klepnutí roste ×1 až ×10. Po 4 sekundách bez klepnutí
body klesají základní rychlostí **5 bodů/s** a level i násobič klesají
s nimi; UI ukazuje body i červený stav klesání (−5/s). Klesání běží jen
v aktivním čase, nikdy offline. Prahy, klid i rychlost jsou parametry
editoru (kategorie Combo levely + Balance `comboGraceSec`,
`comboDecayPerSec`). Starý save se na body převedl poměrně bez ztráty
levelu (migrace v20).

### 3.3 Schopnosti a ultimátka

55 schopností: 44 třídních (11 tříd × 4 sloty) + 11 ultimátek, každá
s vlastním násobkem zásahu, cooldownem, efektem (DoT, slow, stun,
zranitelnost, oslabení, štít, léčení, buffy, lifesteal, poprava,
refund cooldownů, oběť…) a VFX. Ultimátka běží jen na vlastním
cooldownu (nabíjení klikáním bylo odstraněno v 1.1.0). Popis má všude
pevný formát: ikona + název, cooldown, jedna věta, čip efektu a přesně
4 dlaždice (Poškození min–max, Cooldown, Kritická šance jen výsledné %,
Efekt/Cíl); podrobnosti a rozpad kritu jsou pod ikonkou (i), další
úroveň a cena vylepšení jen v detailu, štítky „Proti“ (bossové, elity,
farmení, pancéřovaní…) odvozené z efektu podle enginu. Vylepšování za
zlato. Úplný seznam s čísly: `schopnosti/SEZNAM-SCHOPNOSTI.md`.

### 3.4 Dílna schopností

Procedurální tvorba vlastní schopnosti: jádro (25 typů: úder, projektil,
AoE, paprsek, jed, krvácení, popálení, mráz, omráčení, kletba, oslabení,
zranitelnost, poprava, vysátí, léčení, štít, buffy, spěch, vyvolání
ozvěny, řetěz, odraz, odhození, oběť, nova ozvěn) + element + tvar/cíl +
spouštěč + vedlejší efekt + cena/riziko + posílení =
25 × 8 × 6 × 6 × 11 × 4 × 4 = **1 267 200 kombinací**. Kombinace
deterministicky generuje jméno, ikonu, VFX, statistiky i popis; náhled
ukáže poškození, krit, cooldown, efekt, DPS a cenu předem. Vlastní
schopnost se nasadí do slotu 1–4 místo třídní, vylepšuje za zlato,
přepracuje načtením receptu a rozebere za 60 % esence. Platí se esencí
schopností (elita +2, boss +6, jen aktivní hraní) a zlatem; komponenty
se odemykají zónami a prestige. Validátor drží DPS strop 0,075 a stropy
efektů, takže hardcore balanc platí i pro vlastní schopnosti.

### 3.5 Předměty, vzácnost a loot

Loot v 10 slotech výbavy, 42 základních předmětů katalogu, 20 typů
affixů (vč. Síla/Obratnost/Inteligence/Vitalita/Obrana/Odolnost/
Kritické poškození/Vysátí života/Redukce cooldownů/Bonus zkušeností/
Šance na loot/Štít), affixy podle slotu a vzácnosti. Vzácností je 5
(běžné, vzácné, epické, legendární, ozvěnové); rámeček dlaždice je vždy
neutrální a vzácnost ukazuje **drahokam v rohu + tečky 1–5** v barvě
vzácnosti, záři mají jen legendární (zlatá) a ozvěnové (tyrkysová).
6 setů po 4 kusech s bonusy za 2 a 4 kusy, 6 legendárních zbraní
s vlastní misí a unikátním efektem. Detail předmětu přesně ukazuje
ovlivněné statistiky a o kolik (základ slotu, affix, gem, unikátní
efekt) i porovnání celkových statistik před/po nasazení, spočítané
stejným enginem jako hra. Akce Upgrade/Destroy/Sell/Překovat přes malá
tlačítka a navazující okno; prodej dává zlato ve výši hodnoty
rozebrání, ekonomika se tím nemění.

### 3.6 Batoh (64 slotů)

Vlevo výbava hrdiny a pod ní všech 20 statistik v minimální velikosti
(ikona + hodnota), vpravo po celé velikosti **64 slotů 8×8**. Kategorie
Vše/Zbraně/Zbroj a vybavení/Gemy/Materiály/Měny/Ostatní s počty; měny,
materiály a vejce jako položky ikona + množství. Kapacita = parametr
editoru Balance `bagCapacity` (64) + `bagBonusSlots` připravené pro
budoucí upgrady; obsazenost je vidět nahoře. Plný batoh: nový běžný
loot se rovnou rozebere na prach a úlomky a hra to řekne; legendární,
ozvěnové a setové kusy přetečou nad kapacitu a **nikdy nemizí**.
Drag & drop: nasazení/sundání přetažením, drop plochy Kovárna / Spojit
gemy / Rozebrat / Prodat, gem na gem = spojení; destruktivní akce
chtějí potvrzení, klepnutí funguje všude jako alternativa.

### 3.7 Kovárna a crafting

**Kovárna:** rizikové vylepšování +0 až +10, +12 % síly za úroveň,
šance 92 % → 20 %, od +3 úlomky pásma zóny původu, od +5 pokles o 1
při neúspěchu bez ochrany krystaly; předmět nikdy nezmizí. Kovat jde
v kovárně (přetažení na kovadlinu) i v detailu předmětu.
**Crafting:** výroba z receptů (30 receptů katalogu) – slot + cílová
zóna + kvalita ingrediencí (běžné/vzácné/epické), nikdy neselže,
vzácnost podle šancí kvality; sety a unikátní legendární zbraně se
nevyrábí. Materiály: úlomky čtyř pásem zón (měděné 1–3, stříbrné 4–6,
zlaté 7–9, ozvěnové 10–12) z nepřátel a rozebírání. Požadavky a ceny
se všude ukazují jako čip ikona + číslo se stavem splněno/nesplněno
a přesným chybějícím množstvím.

### 3.8 Gemy, zbraně a třídy

Třídu určuje zbraň + gem v ní + sada schopností: 6 druhů zbraní (každý
s vlastním druhem útoku a FX vč. kritických), 8 rodin gemů, 48
kombinací, 11 kanonických tříd (vč. 2 tříd Rozbřesku). Zbraně a gemy
mají vlastní progresi (úrovně, evoluce, sokety, slučování 3 stejných
na vyšší, mistrovství). Generátor základní postavy (tělo, pleť, vlasy,
obličej, oděv) a equip vykreslený vrstvami podle aktuálního lootu na
těle – stejný asset v batohu, na zemi i na postavě.

### 3.9 Statistiky, talenty a vylepšení

**20 statistik hrdiny** ve 4 skupinách (Atributy, Útok, Obrana a
přežití, Ekonomika a užitek), každá s ikonou, krátkým účelem a plným
popisem pod (i). Všechny jsou reálně v enginu (Obrana až −45 %
utrženého poškození, Odolnost až −40 % od elit a bossů, Štěstí 25 bodů
= +1 p. b. šance na loot atd.). Panel Hrdina: statistiky nahoře ve
4 sloupcích, klik na statistiku ukáže **všechny zdroje**, které ji
mění (předměty, buffy, schopnosti, talenty, souhvězdí, mazlíček,
frakce, dočasné buffy) s hodnotami a součet přesně sedí s enginem
(ověřeno testem, max. relativní chyba ~5e-16). Dále: vylepšení za
zlato (6), talenty (6, efekt za bod a max bodů z katalogu), trvalá
vylepšení za body z level-upu (přežijí všechny prestige vrstvy),
schopnosti. Dostupné body jsou velké badge u nadpisů sekcí.

### 3.10 Strom klikání a souhvězdí

**Strom klikání:** 7 větví, 28 uzlů, 88 úrovní za jiskry ozvěn
z aktivního klepání (1 za 20 klepnutí, 5× combo level za povýšení),
respec za −10 %, přežije prestige vrstvy, osmiúhelníkové uzly.
**Souhvězdí:** 60 uzlů za střepy, trvalé bonusy napříč prestige
(resetuje až Rozbřesk).

### 3.11 Prestige, Zatmění, Rozbřesk

Tři prestige vrstvy. **Prestige:** reset běhu za ozvěnu (kopie hrdiny
s buildem do družiny) a měnu vrstvy; exploit opravy z 1.0.1 platí
(prestige se počítá z aktuálního běhu, ne celoživotního maxima).
**Zatmění:** druhá vrstva, vyžaduje 10 prestige od posledního Zatmění,
sluneční jádra. **Rozbřesk:** třetí vrstva nad Zatměním – reset
slunečních jader, souhvězdí a střepů za úsvitné krystaly a strom
úsvitu (3 větve × 4 uzly = 12 uzlů) s trvalými bonusy. Trvalá
vylepšení, strom klikání a vlastní schopnosti z dílny přežívají
všechny vrstvy.

### 3.12 Zóny, mapa světa, nepřátelé

12 zón: Louky úsvitu, Houbový les, Písečné ruiny, Ledové jeskyně,
Lávové doly, Bažiny stínů, Nebeské ostrovy, Krystalové hlubiny,
Nemrtvé pole, Dračí hřbet, Hvězdná prázdnota, Srdce ozvěn. 96
nepřátel katalogu (8 na zónu), 12 bossů, elity, mutace lokace
(např. štítovaní +40 % HP, rychlé útoky +30 %, zlatá horečka),
speciální nepřátelé (zlatý, pancéřovaný, rychlý, ozvěnový) a pravidla
spawnování podle zón (12 záznamů). Detail zóny: verdikt obtížnosti,
postup, boss, elita, zlato/XP, loot, nepřátelé s podíly spawnů,
efekty/mutace, unikátní loot a materiál pásma, frakce, cestování/zámek
s podmínkou. **Mapa světa:** pixelart cesta 12 zón (odemčená část
tyrkysově, zámky s podmínkou, „JSI TADY“), tlačítko pokračování do
další zóny a lokace systémů (tržiště, aréna věže, kovárna, dílna,
crafting, expedice, síně frakcí, souhvězdí, cennosti).

### 3.13 Frakce, obchod, cennosti

12 frakcí (jedna na zónu) s reputací, hodnostmi, bonusem v zóně,
frakčním obchodem (4 nabídky katalogu) a speciálním lootem od bosse.
Obchod/tržiště za zlato. **Cennosti:** 13 měn a materiálů; panel vlevo
seznam ikona + název + množství, po rozkliknutí všechny možnosti, kde
cennost získat a kde utratit, podle skutečných zdrojů enginu. Horní
panel cenností v HUD otevírá detail klepnutím.

### 3.14 Expedice, věž, výzvy, události

**Expedice ozvěn:** 6 časovaných výprav (5 min až 12 h aktivního
hraní) mimo hlavní boj, odměny podle síly a složení rolí družiny;
mimo hru jejich čas stojí. **Věž ozvěn:** nekonečné patra, 8 bossů
věže, 8 týdenních affixů věže. **Výzvy ozvěn** (6, jen pro ozvěny),
**denní výzva**, **události** (8; kalendář s týdenní rotací trh / lov
elit / dvojnásobný prach / turnaj ozvěn a sezónní událost, týdenní cíl
s odměnou).

### 3.15 Ozvěny, mazlíčci, achievementy

Ozvěny z prestige běhů (družina až 4, role, vlastní schopnosti a
předměty ozvěn – 6 položek katalogu). 12 mazlíčků z 12 vajec:
společník po boku družiny s vlastním útočným timerem, FX, pasivním
bonusem a vylepšováním prachem. 126 achievementů, 16 titulů, album
legendárních předmětů, setů a legend.

### 3.16 Tutoriál a odemykání

Interaktivní tutoriál skutečnou hrou (9 kroků: zvýraznění prvku, úkol,
pokračování po splnění, přeskočitelný, znovu spustitelný z nastavení)
a postupné odemykání 26 prvků podle úrovně, zóny a prestige; zamčené
prvky jako ikona se zámkem a podmínkou v detailu, odemčení oznámené
popupem.

### 3.17 Editor a Editor mód

Editor katalogů: 58 kategorií, ale jen prvky s reálnou konfigurací,
která něco změní (prázdné kategorie typu Gemy jen s popiskem byly
v 2.6.0 odstraněny; kategorie označené v kontrole implementace „ne*“
jsou záměrně jen pro wiki/data). **Editor mód** jedním tlačítkem
v HUD: editovatelné prvky dostanou čárkovaný obrys a jedno kliknutí na
prvek (měna, zóna, událost, schopnost, nepřítel, hrdina, statistika,
talent, předmět, uzel souhvězdí…) otevře jeho nastavení. Rychlá změna
grafického assetu: 12 variant, jiný typ assetu s hledáním, nahrání
vlastního obrázku (data URL v savu `assetOverrides`, max. 40), okamžitý
efekt, návrat na původní. Změny editoru se ukládají do savu hráče.

### 3.18 Chat, online, rekordy

Popup chat sdílený všemi online hráči v prostoru: jméno hrdiny, třída,
zóna, čas, historie posledních 50 zpráv, počet online, badge
nepřečtených, polling 4 s otevřený / 15 s zavřený, limit 240 znaků,
cooldown 2 s, duplicita 60 s, historie ořezávaná na 500 zpráv. Server
vrací jen jednosměrný hash odesílatele (`senderId`), nikdy klíč hráče
oprávňující k savu. Přítomnost: heartbeat, online = aktivita
v posledních 90 s. Rekordy (věž, zóna, úroveň, prestige, Zatmění,
Rozbřesk, zabití, čas, denní výzva, combo, výzvy, expedice, ozvěny)
se ukládají jen jako maxima – odeslání rekord nikdy nesníží – a web
z nich skládá 6 žebříčků a komunitní součty. V standalone balíčku chat
ani rekordy nefungují a UI to říká.

### 3.19 Web hry a wiki

Vnitroherní web (záložky přehled/wiki/rekordy/online/verze a plán) a
wiki všech prvků s vyhledáváním, CS/EN. Wiki má **6 grafů počítaných
funkcemi enginu** (XP na úroveň, HP nepřátel podle zóny, prahy Combo
Points, ceny vylepšení schopností, šance vzácnosti lootu, šance
craftingu), takže čísla nemohou zastarat vůči enginu. Horní tlačítka
Wiki a Web otevírají rovnou příslušnou záložku.

### 3.20 Zvuky a hudba

139 SFX + 5 hudebních smyček (menu, zóna, boss, věž, Rozbřesk) +
ambient, vše syntetizované přes WebAudio bez souborů – hraje i offline
v balíčku. Parametrické zvukové podpisy schopností, nepřátel, bossů,
mazlíčků a legendárních zbraní, stereo, echo delay, dynamická hudba
s crossfadem, pooling hlasů, throttle stejných zvuků, hlasitosti
v nastavení. Editor zvuku s náhledem. Seznam všech zvuků s použitím,
spouštěčem a anglickým promptem pro AI generátor:
`zvuky/SEZNAM-ZVUKU.md` (vč. 8 návrhů chybějících zvuků). Skutečné
nahrané skladby (Suno) zatím integrované nejsou – hudba je syntetická.

### 3.21 Grafika a FX

Čistý pixel art kreslený kódem (`sprites.tsx`, cache spritů), jednotný
styl Nocturne Relics: silný tmavý outline, ploché barvy s jedním
highlightem, tvary skupin (předměty hranatý tile, UI zaoblený čtverec,
HUD kruhový medailon, schopnosti kruh s dvojitým prstencem, strom
klikání osmiúhelník), čitelnost ve 24 px, label u každé ikony. 173 FX
definic katalogu, 71 typů assetů v grafickém manuálu, 65 akčních
tlačítek a 22 druhů požadavků. Postavy škálují s výškou viewportu
(hrdina ~32 % výšky, nepřítel ×1,12, boss +25 % proti nepříteli, ozvěny
×0,6, mazlíček ×0,52). Cover 630×500 je generovaný pixelart obrázek.
Kompletní malovaná sada předmětů/nepřátel/lokací zatím neexistuje –
assety jsou procedurální sprity podle manuálu (viz návrhy, kapitola 7).

### 3.22 Save a migrace

Celý `GameState` (v21) se ukládá na server prostoru a zálohuje do
`localStorage`; v standalone jen `localStorage`. Migrace v17–v21
(statistiky, dílna/kovárna/crafting, Kniha království, combo body,
batoh) zachovávají postup, loot, ozvěny, měny, editor i nastavení;
předměty se při migraci nikdy nemažou. Pokračování přerušené hry je
automatické. Editor má export/import katalogů jako JSON; export/import
celého savu hráče jako soubor hra nemá (viz slabiny).

---

## 4. Počty prvků z katalogů

Podle kontroly implementace (`scripts/check-implementation.mjs`,
17/17 OK): **58 kategorií, 1 557 prvků**, každá kategorie čtená
enginem nebo UI, **31 panelů** (každý se vykresluje), **8 server
akcí** (každá volaná klientem).

| Oblast | Počet | Oblast | Počet |
| --- | ---: | --- | ---: |
| Třídy | 11 | Kombinace tříd (zbraň+gem) | 48 |
| Schopnosti (44 třídních + 11 ultimátek) | 55 | Jádra schopností (dílna) | 25 |
| Mody schopností (dílna) | 35 | Kombinace dílny | 1 267 200 |
| Statistiky hrdiny | 20 | Talenty | 6 |
| Vylepšení za zlato | 6 | Trvalá vylepšení (level) | 6 |
| Combo levely (prahy) | 9 | Strom klikání (uzly) | 28 |
| Souhvězdí (uzly) | 60 | Strom úsvitu (uzly) | 12 |
| Zóny | 12 | Nepřátelé | 96 |
| Bossové zón | 12 | Pravidla spawnování | 12 |
| Předměty (základ katalogu) | 42 | Affixy | 20 |
| Vzácnosti | 5 | Sety / kusy setů | 6 / 24 |
| Legendární zbraně | 6 | Druhy zbraní / rodiny gemů | 6 / 8 |
| Slotů batohu v základu | 64 | Recepty craftingu | 30 |
| Pravidla kovárny | 13 | Měny a materiály | 13 |
| Frakce / frakční nabídky | 12 / 4 | Mazlíčci / vejce | 12 / 12 |
| Expedice | 6 | Události | 8 |
| Bossové věže / affixy věže | 8 / 8 | Výzvy ozvěn | 6 |
| Achievementy | 126 | Tituly | 16 |
| Odemykání | 26 | Tutoriál (kroky) | 9 |
| FX definice | 173 | SFX / hudební smyčky | 139 / 5 |
| Akční tlačítka | 65 | Druhy požadavků | 22 |
| Typy assetů (grafický manuál) | 71 | Balance parametry | 35 |
| Web/wiki záznamy katalogu | 50 | Rekordy (druhy) | 14 |
| Panely UI | 31 | Server akce / tabulky | 8 / 4 |
| Systémové dokumenty (`docs/`) | 48 + README | Save verze | v21 |

---

## 5. Co je ověřené a co ne

### Ověřené

- **Propojení systémů:** kontrolní skript 17/17 (combo prahy/decay,
  formát popisu schopností, vzácnost, batoh 64 a přetečení, wiki grafy,
  save v21, katalogy 58/1 557 čtené enginem, 31 panelů, 8 server akcí).
  Skript byl znovu spuštěn při psaní tohoto dokumentu.
- **Součty statistik:** detail zdrojů statistiky sedí s `derived()`
  (max. relativní chyba ~5e-16, test z 2.6.0).
- **Vzhled klíčových obrazovek** v auditních snapshotech (desktop
  i telefonní viewport) a screenshoty v `release/screenshots-2.x/`
  (aréna landscape, portrait overlay, batoh, Hrdina, detail statistiky,
  editor mód, chat, cennosti, zóna, mapa, popis schopnosti, vzácnost,
  wiki grafy).
- **Balíček 2.8.0:** ZIP obsahuje `index.html` v kořenu, bundle,
  cover, changelog, plán, texty itch stránky CS/EN, 49 MD dokumentů
  `docs/` a dokumenty pravidel/schopností/ikon/zvuků/kontroly;
  obsah ověřen výpisem ZIPu (70 souborů před přidáním tohoto dokumentu).
- **Chat a rekordy na serveru:** akce existují a klient je volá;
  historie, limity a hash odesílatele jsou v kódu serveru.

### Neověřené

- **Reálný telefon:** dotykový drag & drop prstem, dlouhý stisk,
  FPS na skutečném zařízení, chování v landscape na konkrétních
  displejích, zvuk na mobilu – ověřeno jen v auditním prohlížeči.
- **Nahrání vlastního obrázku** v editoru přes výběr souboru na
  telefonu (kód existuje, živý test na zařízení chybí).
- **Chat s více skutečnými hráči** současně (spam ochrana a polling
  jsou v kódu, zátěž a moderace v praxi neověřené).
- **Dlouhodobá balance řady 2.x:** combo decay 5 bodů/s proti prahu
  10 000, kapacita batohu 64 a ekonomika po změnách UI nebyly
  ověřeny plným průchodem hry člověkem ani novou simulací celé
  progrese (poslední velké simulace patří verzi 0.9.0/1.x).
- **Standalone balíček v prohlížeči hráče:** save v `localStorage`,
  offline stavy chatu/rekordů a výkon shaderu na slabém zařízení.
- **Anglická verze** po změnách 2.x není jazykově revidovaná
  rodilým mluvčím; české texty prošly pravidly 2.2.0/2.7.0.

---

## 6. Známé slabiny a dluhy

1. **Zastaralý plán vývoje.** `roadmap.ts` (a z něj generovaný
   `PLAN-1.0.md` v balíčku i panel Plán ve hře) končí verzí 1.7.0 jako
   „aktuální“ a 1.8.0 „Komunita a sezóny“ jako plánovanou. Řada
   2.0.0–2.8.0 v plánu chybí, takže hráč i čtenář balíčku vidí
   neaktuální roadmapu.
2. **Zastaralé texty itch stránky.** `ITCH-PAGE-CS/EN.md` popisují combo
   starým způsobem („při 100 % roste… další level vždy vyžaduje
   dvojnásobek klepnutí“), což od 2.7.0 neplatí (Combo Points, prahy
   do 10 000, decay). Chybí i zmínka o mapě světa, chatu, editor módu
   a batohu 64.
3. **Dokumentace `docs/` je z 1.7.0.** 48 systémových dokumentů
   popisuje stav před redesignem; čísla generovaná z dat sedí, ale
   kapitoly o combu, batohu, vzácnosti, horních panelech a editor módu
   neodpovídají 2.8.0. Novější dokumenty (pravidla, schopnosti, ikony,
   zvuky, kontrola) to částečně kryjí, ale nejsou sjednocené.
4. **Grafika je procedurální, ne malovaná sada.** Sprity kreslí kód
   podle grafického manuálu; jednotný styl drží, ale předměty,
   nepřátelé a lokace nemají vlastní malované assety v kvalitě coveru.
   To je hlavní vizuální dluh proti avizovanému cíli (kompletní sada
   předmětů, nepřátel a lokací).
5. **Hudba je syntetická.** 5 smyček generuje WebAudio; skutečné
   skladby (Suno prompty pro 8 stop existují pro původní hru) nejsou
   integrované, takže zvukový dojem zaostává za vizuálem.
6. **Bonus sloty batohu nemají zdroj.** `bagBonusSlots` a kapacita
   z editoru existují, ale žádný upgrade, achievement ani obchod
   bonus sloty zatím nedává – slíbené „zvýšení budoucími upgrady“
   nemá ve hře cestu.
7. **Online jen v prostoru.** Chat, rekordy a žebříčky fungují jen
   v Muse prostoru; standalone balíček je offline. Chat nemá
   moderaci, ztlumení, hlášení ani kanály – při více hráčích to bude
   první problém. Sezónní žebříčky a sdílení buildů (plán 1.8.0)
   nejsou hotové.
8. **Chybí export/import savu hráče.** Editor umí JSON katalogů, ale
   hráč si nemůže zálohovat/přenést celý postup souborem; standalone
   save žije jen v `localStorage` jednoho prohlížeče.
9. **Velké soubory a chybějící testy.** `App.tsx` (4 036 řádků),
   `logic.ts` (3 925) a `panels.tsx` (3 480) nesou většinu hry;
   automatizované testy zastupuje jen kontrolní skript propojení.
   Regrese balance/UI se odhalí až auditem screenshotů.
10. **Balíčkovací skript měl díru.** `scripts/package-itch.mjs`
    ověřuje shodu verze s `package.json`, ale `package.json` pole
    `version` neměl – skript by na konci zahlásil chybu. Při přidání
    tohoto dokumentu do balíčku bylo pole doplněno na 2.8.0 a skript
    rozšířen o složku `stav/` (bez změny verze hry).
11. **Číslování verzí.** Chybějící 2.5.0 a všechny verze 2.x
    s datem jednoho dne působí navenek jako nedokončená řada; changelog
    je poctivý, ale pro hráče na itch.io to chce vysvětlení v textu
    stránky (viz bod 2).
12. **Tutoriál a odemykání** popisují UI před 2.6.0 (horní panely,
    mapa, chat, editor mód v tutoriálu nejsou); nový hráč se nové
    prvky učí jen z (i) ikonek a wiki.

---

## 7. Návrhy dalších kroků a zdokonalení

Seřazeno podle poměru přínos / náročnost. Náročnost: **S** = hodiny,
**M** = jeden větší zásah, **L** = několik fází. U každého návrhu:
co přinese, co obnáší, rizika/limity.

### Přehled

| # | Návrh | Přínos | Náročnost |
| --- | --- | --- | --- |
| 1 | Test na reálném telefonu + oprava nálezů | vysoký | S |
| 2 | Aktualizace roadmapy, textů itch stránky a `docs/` na 2.8.0 | vysoký | S |
| 3 | Nahrání 2.8.0 na itch.io | vysoký | S–M |
| 4 | Bonus sloty batohu jako skutečný upgrade | střední | S |
| 5 | QoL balíček batohu a detailů (řazení, zámek, hromadné akce) | vysoký | M |
| 6 | Kompletní grafická sada: předměty, nepřátelé, lokace | velmi vysoký | L |
| 7 | Hudba ze Suno + integrace stop | vysoký | M |
| 8 | Balance průchod a ladění combo decay / ekonomiky | vysoký | M |
| 9 | Online: moderace chatu, sezónní žebříčky, sdílení buildů | střední–vysoký | M–L |
| 10 | Export/import savu + záloha | střední | S |
| 11 | Zdokonalení hotových mechanik (kovárna, crafting, expedice, věž) | střední | M |
| 12 | Tutoriál 2.x a přístupnost | střední | M |
| 13 | Technický dluh: testy, rozdělení velkých souborů | střední | M–L |
| 14 | Nový obsah (pásmo zón, boss mechaniky, sezóny) | vysoký, až po 6–8 | L |

### 7.1 Test na reálném telefonu (S)

- **Přinese:** jistotu, že landscape, drag & drop prstem, dlouhý stisk,
  FPS a zvuk fungují tam, kde se hra skutečně hraje; odhalí chyby,
  které auditní prohlížeč nevidí (safe-area, gesta prohlížeče, teplo,
  slabý GPU shader).
- **Obnáší:** projít na telefonu arénu, batoh (tažení, drop plochy,
  gem na gem), detail schopnosti/předmětu, editor mód vč. nahrání
  obrázku, chat, mapu a portrait overlay; zaznamenat FPS a nálezy,
  opravit a znovu ověřit stejná místa.
- **Rizika:** nálezy mohou vynutit úpravy layoutu; bez tohoto kroku
  je nahrání na itch.io (7.3) sázka.

### 7.2 Aktualizace roadmapy, itch textů a dokumentace (S)

- **Přinese:** hráč i čtenář balíčku uvidí pravdu o 2.8.0; odstraní
  dluhy 1–3 a 11 z kapitoly 6.
- **Obnáší:** doplnit do `roadmap.ts` verze 2.0.0–2.8.0 jako hotové a
  další plán (grafická sada, hudba, online) jako plánované; přepsat
  combo a novinky v `itchPageText` CS/EN; regenerovat/upravit kapitoly
  `docs/` o combu, batohu, vzácnosti a editor módu. Jde o texty
  a data, ne mechaniky – lze vydat jako 2.8.1 nebo přibalit k dalšímu
  vydání.
- **Rizika:** minimální; pozor na shodu čísel s enginem (generovat
  z dat, ne opisovat).

### 7.3 Nahrání 2.8.0 na itch.io (S–M)

- **Přinese:** hra se dostane k hráčům mimo Muse; zpětná vazba,
  playtest balance a viditelnost. Balíček, cover 630×500, screenshoty
  a texty stránky už existují.
- **Obnáší:** rozhodnutí, zda Nocturne Relics nahradí původní stránku
  (1.7.0), nebo dostane vlastní stránku jako sekundární verze;
  nahrát ZIP, nastavit embed na landscape rozměr, mobilní fullscreen,
  cover a screenshoty z `release/screenshots-2.8.0/` (doplnit arénu
  a mapu), aktualizované texty CS/EN (7.2), devlog o řadě 2.x.
  AI disclosure na původní stránce už je vyplněná (Yes/Code) –
  při nové stránce vyplnit znovu poctivě.
- **Rizika:** standalone save jen v prohlížeči (hráč přijde o postup
  smazáním dat – zmírnit exportem savu 7.10); chat/rekordy offline
  musí stránka říkat rovnou; bez telefonního testu (7.1) hrozí
  špatný první dojem.

### 7.4 Bonus sloty batohu jako upgrade (S)

- **Přinese:** splní slib z 2.8.0 a dá ekonomice nový cíl; kapacita
  64 → např. +8 za stupeň.
- **Obnáší:** zdroj bonus slotů (obchod/frakce/achievement/prestige
  odměna), cena a strop, zobrazení v batohu a cennostech, zápis do
  wiki a editoru. `bagBonusSlots` v savu už existuje, migrace není
  potřeba.
- **Rizika:** příliš levné sloty zruší tlak na rozebírání lootu;
  cenu navázat na pásmo zón.

### 7.5 QoL balíček batohu a detailů (M)

- **Přinese:** méně klikání v nejčastějších činnostech; batoh 64
  slotů bez řazení rychle zaroste.
- **Obnáší:** řazení (síla/vzácnost/slot), hledání, zámek předmětu
  proti rozebrání/prodeji, oblíbené, hromadné rozebrání podle
  vzácnosti s náhledem výtěžku, „sloučit všechny gemy“, porovnání
  schopností vedle sebe, loadouty výbavy a schopností, rychlé
  opakování expedice. Vše v pravidlech textu 2.2.0 (ikony, stav,
  cena v detailu) a s drag & drop alternativou.
- **Rizika:** hromadné akce musí mít potvrzení a zámek jako pojistku;
  nepřidávat text do dlaždic.

### 7.6 Kompletní grafická sada (L) – dříve avizovaný cíl

- **Přinese:** největší vizuální posun: malované pixelart assety
  předmětů, nepřátel a lokací v jednotném stylu Nocturne Relics místo
  procedurálních spritů; hra bude vypadat jako cover.
- **Obnáší:** po fázích podle existujících podkladů (grafický manuál
  71 typů assetů, `ikony/SEZNAM-IKON.md` s prompty, editorová změna
  assetu): (a) pilot – jedna zóna (pozadí, 8 nepřátel, boss) + sada
  předmětů jednoho slotu, ověření stylu a čitelnosti ve 24–70 px;
  (b) předměty všech slotů vč. vzácností a setů, stejný asset
  v batohu, na zemi i vrstvou na postavě; (c) nepřátelé a bossové
  12 zón; (d) lokace/pozadí zón a mapy světa. Každý asset přiřaditelný
  a vyměnitelný v editoru, náhled v katalogu. Čistý pixel art, žádné
  SVG ani vektor převedený na PNG.
- **Rizika:** konzistence stylu napříč stovkami assetů (řeší pilot
  a style bible z manuálu), velikost balíčku a výkon na mobilu
  (atlas/atlasové sprity, cache), čas generování a kurátorování;
  mechaniky se nemění, takže save i balance zůstávají.

### 7.7 Hudba ze Suno (M)

- **Přinese:** skutečné skladby místo syntetických smyček; atmosféra
  zón, bosse, věže a Rozbřesku.
- **Obnáší:** vygenerovat stopy podle promptů (pro původní hru už
  existují prompty na 8 stop; pro Nocturne Relics sladit s 5 stavy
  hry + ambient zón), vybrat smyčkovatelné úseky, integrovat jako
  audio soubory s crossfadem a zálohou syntetické hudby, hlasitosti
  v nastavení, editor stop. Doplnit chybějící SFX podle
  `zvuky/SEZNAM-ZVUKU.md` (8 návrhů).
- **Rizika:** velikost balíčku (komprese, délka smyček), licence
  a AI disclosure na itch.io, smyčky bez cvaknutí; offline balíček
  musí hrát bez sítě.

### 7.8 Balance průchod a ladění (M)

- **Přinese:** ověření, že tvrdá obtížnost, combo decay a ekonomika
  drží pohromadě od zóny 1 po Rozbřesk; podklad pro další obsah.
- **Obnáší:** simulace průchodu (aktivní/idle/hardcore/věž/výzvy/
  ekonomika) jako u 0.9.0, tentokrát s combo body a decay 5 bodů/s,
  batohem 64 a dílnou; lidský playtest aspoň po první prestige;
  doladění prahů/cen v editorových parametrech, ne v kódu.
- **Rizika:** ladění bez dat z reálných hráčů (pomůže itch.io 7.3);
  změny balance = nová minor verze a záznam v changelogu, save
  migrace bez ztráty.

### 7.9 Online prvky (M–L)

- **Přinese:** důvod vracet se a porovnávat: sezónní žebříčky,
  sdílení buildů ozvěn, výzvy mezi hráči (plán 1.8.0), bezpečnější
  chat.
- **Obnáší:** nejdřív moderace chatu (ztlumení, hlášení, filtr,
  kanály), pak sezóny rekordů (server už maxima drží; přidat období),
  export/import buildu jako kód, případně asynchronní výzvy (otisk
  družiny proti otisku jiného hráče – bez realtime serveru).
- **Rizika:** online funguje jen v prostoru, standalone zůstane
  offline; moderace je trvalý závazek; osobní údaje do chatu
  nepatří – držet jen jméno hrdiny/třídu/zónu jako dnes.

### 7.10 Export/import savu (S)

- **Přinese:** zálohu postupu, přenos mezi zařízeními a mezi
  prostorem a itch.io verzí; pojistku před smazáním `localStorage`.
- **Obnáší:** tlačítko v nastavení (stáhnout JSON savu, nahrát JSON
  s potvrzením a kontrolou verze migrace), varování před přepsáním.
- **Rizika:** podvádění úpravou JSON – u single-player idle hry
  přijatelné, rekordy na webu ale brát s rezervou (už dnes jsou
  klientské).

### 7.11 Zdokonalení hotových mechanik (M)

- **Kovárna:** pity systém (po sérii neúspěchů roste šance), náhled
  výsledné síly před kováním. Přinese méně frustrace; riziko
  zlevnění endgame – vyvážit úlomky.
- **Crafting:** cílený affix za příplatek, fronta výroby. Přinese
  smysl materiálům v pozdní hře; riziko obejití lootu – omezit
  vzácnost.
- **Expedice:** rychlé opakování, doporučené složení rolí. Přinese
  méně klikání; čas dál jen aktivní.
- **Věž:** přeskočení vyčištěných pater za cenu, týdenní odměna.
  Přinese tempo; riziko farmení – odměna jen za nové maximum.
- **Dílna:** uložené recepty a porovnání dvou kombinací. Přinese
  experimentování; validátor stropů zůstává.
- **Combo:** vizuální milníky na prahech a zvuk povýšení (už částečně
  je), volitelný „zámek“ levelu za jiskry. Riziko rozbití decay
  ekonomiky – jen po 7.8.

### 7.12 Tutoriál 2.x a přístupnost (M)

- **Přinese:** nový hráč pochopí mapu, chat, editor mód, cennosti
  a batoh 64 bez wiki; hra bude použitelnější pro více lidí.
- **Obnáší:** doplnit kroky tutoriálu a odemykání pro prvky 2.6.0+,
  velikost písma, kontrast, barvoslepost (vzácnost už má tečky –
  rozšířit na elementy), ovládání jen klávesnicí vč. drag & drop
  alternativy.
- **Rizika:** tutoriál nesmí zpomalit zkušeného hráče (přeskočitelný
  zůstává).

### 7.13 Technický dluh (M–L)

- **Přinese:** bezpečnější další vývoj grafické sady a obsahu.
- **Obnáší:** automatizované testy enginu (combo, batoh, statistiky,
  migrace savů ze starých verzí), rozdělení `App.tsx`/`panels.tsx`/
  `logic.ts` do modulů po systémech, kontrola shody verze
  (package.json × GAME_VERSION × changelog) v balíčkovacím skriptu
  už je – rozšířit o kontrolu dokumentů v ZIPu.
- **Rizika:** refaktor bez změny chování chce testy předem; dělat
  po malých krocích mezi vydáními.

### 7.14 Nový obsah (L, až po grafice, hudbě a balance)

- **Přinese:** dlouhodobý cíl po Rozbřesku.
- **Obnáší:** nové pásmo zón (13–15) s vlastními nepřáteli, boss
  mechanikami (fáze, telegrafy), sety a legendami; sezónní události
  s unikátními odměnami; další kombinace tříd. Každý nový prvek
  rovnou do editoru, wiki a dokumentů podle pravidel projektu.
- **Rizika:** obsah bez grafické sady (7.6) a balance průchodu (7.8)
  by prohloubil dluhy; save migrace a hardcore křivka musí zůstat
  poctivé.

### Doporučené pořadí

1. **Telefonní test (7.1)** a opravy nálezů.
2. **Texty a roadmapa (7.2)** + export savu (7.10) + bonus sloty (7.4)
   jako malá verze 2.8.1.
3. **Nahrání na itch.io (7.3)** a sběr zpětné vazby.
4. **Pilot grafické sady (7.6a)** – jedna zóna a jeden slot předmětů –
   schválit styl, pak zbytek sad.
5. **Suno hudba (7.7)** souběžně s grafikou.
6. **QoL balíček (7.5)** a zdokonalení mechanik (7.11).
7. **Balance průchod (7.8)** s daty z itch.io.
8. **Online sezóny a buildy (7.9)**, tutoriál 2.x (7.12).
9. **Nový obsah (7.14)** až na hotovém základu.

---

*Tento dokument je součástí balíčku 2.8.0 ve složce `stav/`. Hra se
jeho přidáním nemění – verze, mechaniky, balance i save zůstávají
2.8.0 / v21.*
