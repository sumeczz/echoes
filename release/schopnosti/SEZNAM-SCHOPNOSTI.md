# Seznam základních schopností — Ozvěny pixelového království 2.9.0

Všechny základní schopnosti hry: **44 třídních** (11 tříd × 4),
**11 ultimátek** a **25 základních typů dílny schopností**.
Dokument se generuje z dat hry (`scripts/generate-ability-list.mjs`),
takže čísla sedí s enginem. Ve hře se popis zobrazuje jednotně:
ikona + název, cooldown, jedna věta co dělá, čip efektu a 4 dlaždice (Poškození, Cooldown, Kritická šance, Efekt/Cíl)
popis jednou větou, seznam vylepšení a štítky „Proti komu vhodné“.

## Jak čísla číst

- **Násobič** = kolikrát zásah hrdiny schopnost způsobí.
- **Min–max poškození** je příklad při zásahu hrdiny 100:
  min = zásah bez kritu, max = kritický zásah (základní krit ×2,2).
  Ve hře se počítá z aktuálního zásahu, kritu a bonusů.
- **Cooldown** běží jen při aktivní hře; zkracuje ho redukce
  cooldownů. Ultimátka má základní cooldown 50 s.
- **Cíl** je vždy 1 aktuální nepřítel (podpůrné efekty míří na
  hrdinu/družinu, zásah přesto padne na nepřítele).
- **Co určuje sílu:** tvůj zásah; Inteligence ji dál zvyšuje.
  léčení a štíty škálují z max. životů hrdiny.
- **Vylepšení** (třídní schopnosti i ultimátka): +15 % násobiče
  i velikosti efektu za úroveň. Cena ve zlatě:
  `floor(120 × 2,02^úroveň × 2,5^(nejvyšší zóna − 1))`,
  např. +0→+1 v zóně 1 stojí 120 zlata.
- **Vhodné proti** se odvozuje z efektu podle enginu (stejná
  pravidla jako štítky ve hře); ●●● = nejsilnější doporučení.

## Třídní schopnosti a ultimátky

### Rytíř (Knight)

Tank. Drží nepřítele a chrání družinu. Základní zásah 40, interval 3 s, životy 300, krit 8 %.

| Schopnost | Min–max dmg* | Násobič | Cooldown | Efekt | Vhodné proti |
|---|---|---|---|---|---|
| Štítový náraz (Shield Slam) | 120–264 | ×1,2 | 18 s | Omráčení · 0,8 s | Rychlí ●●●, Elity ●●○, Farmení ●●○, Bossové ●○○ |
| Výzva (Taunt) | 70–154 | ×0,7 | 28 s | Oslabení −20 % · 6 s | Přežití ●●●, Bossové ●●○, Elity ●●○ |
| Odhodlání (Resolve) | 80–176 | ×0,8 | 35 s | Léčení 10 % HP | Přežití ●●●, Bossové ●●○ |
| Poslední bašta (Last Bastion) | 260–572 | ×2,6 | 80 s | Štít 25 % HP · 8 s | Přežití ●●●, Bossové ●●○ |
| **Ultimátka: Hradba ozvěn** (Echo Rampart) | 550–1210 | ×5,5 | 50 s | Štít 30 % HP · 8 s | Přežití ●●●, Bossové ●●●, Elity ●●○ |

### Lovec (Hunter)

Těžké šípy, vysoký kritický zásah. Základní zásah 54, interval 2,7 s, životy 150, krit 18 %.

| Schopnost | Min–max dmg* | Násobič | Cooldown | Efekt | Vhodné proti |
|---|---|---|---|---|---|
| Průrazný šíp (Piercing Arrow) | 130–286 | ×1,3 | 16 s | +25 p. b. kritu | Krit build ●●●, Bossové ●●○, Farmení ●●○ |
| Salva (Volley) | 120–264 | ×1,2 | 30 s | 3 zásahů | Krit build ●●○, Farmení ●●○ |
| Past (Snare) | 80–176 | ×0,8 | 32 s | Zpomalení −35 % · 5 s | Rychlí ●●●, Přežití ●●○ |
| Déšť šípů (Arrow Rain) | 340–748 | ×3,4 | 85 s | 5 zásahů | Bossové ●●●, Krit build ●●○, Farmení ●●○, Elity ●●○ |
| **Ultimátka: Poslední šíp** (Final Arrow) | 750–1650 | ×7,5 | 50 s | +30 p. b. kritu | Krit build ●●●, Bossové ●●●, Elity ●●○ |

### Mág (Mage)

Nejpomalejší, ale drtivá kouzla. Základní zásah 64, interval 3,9 s, životy 135, krit 12 %.

| Schopnost | Min–max dmg* | Násobič | Cooldown | Efekt | Vhodné proti |
|---|---|---|---|---|---|
| Ohnivá koule (Fireball) | 140–308 | ×1,4 | 20 s | Jed/oheň: 30 % zásahu/s · 4 s | Bossové ●●●, Elity ●●○, Pancéřovaní ●●○, Farmení ●●○ |
| Ledový střep (Ice Shard) | 100–220 | ×1 | 24 s | Zpomalení −30 % · 4 s | Rychlí ●●●, Přežití ●●○ |
| Arkánní vlna (Arcane Wave) | 160–352 | ×1,6 | 45 s | Zranitelnost +20 % · 6 s | Bossové ●●●, Družina ●●● |
| Meteor (Meteor) | 420–924 | ×4,2 | 95 s | +15 p. b. kritu | Krit build ●●●, Bossové ●●●, Elity ●●○ |
| **Ultimátka: Srdce bouře** (Heart of the Storm) | 800–1760 | ×8 | 50 s | Jed/oheň: 50 % zásahu/s · 6 s | Bossové ●●●, Elity ●●○, Pancéřovaní ●●○ |

### Klerik (Cleric)

Léčí družinu při každém útoku. Základní zásah 32, interval 3,2 s, životy 210, krit 6 %.

| Schopnost | Min–max dmg* | Násobič | Cooldown | Efekt | Vhodné proti |
|---|---|---|---|---|---|
| Svatý úder (Holy Strike) | 90–198 | ×0,9 | 18 s | Léčení 6 % HP | Přežití ●●●, Bossové ●●○ |
| Požehnání (Blessing) | 60–132 | ×0,6 | 30 s | Poškození +15 % · 8 s | Bossové ●●○, Družina ●●○ |
| Obnova (Renewal) | 70–154 | ×0,7 | 40 s | Léčení 18 % HP | Přežití ●●●, Bossové ●●○ |
| Vzkříšení světla (Light Rebirth) | 240–528 | ×2,4 | 85 s | Léčení 30 % HP | Přežití ●●●, Bossové ●●○ |
| **Ultimátka: Rozsudek světla** (Judgement of Light) | 600–1320 | ×6 | 50 s | Léčení 25 % HP | Přežití ●●●, Bossové ●●●, Elity ●●○ |

### Zloděj (Rogue)

Nejrychlejší útoky, štěstí na loot. Základní zásah 52, interval 2,5 s, životy 145, krit 25 %.

| Schopnost | Min–max dmg* | Násobič | Cooldown | Efekt | Vhodné proti |
|---|---|---|---|---|---|
| Zákeřný řez (Sneak Cut) | 120–264 | ×1,2 | 15 s | +30 p. b. kritu | Krit build ●●●, Bossové ●●○, Farmení ●●○ |
| Jed (Poison) | 80–176 | ×0,8 | 28 s | Jed/oheň: 28 % zásahu/s · 6 s | Bossové ●●●, Elity ●●○, Pancéřovaní ●●○ |
| Stínový krok (Shadow Step) | 110–242 | ×1,1 | 35 s | Cooldowny −30 % | Rotace ●●●, Farmení ●●○ |
| Tisíc řezů (Thousand Cuts) | 320–704 | ×3,2 | 80 s | 8 zásahů | Bossové ●●●, Krit build ●●○, Farmení ●●○, Elity ●●○ |
| **Ultimátka: Stín smrti** (Death's Shadow) | 700–1540 | ×7 | 50 s | Poprava +100 % pod 30 % HP | Doražení ●●●, Bossové ●●●, Elity ●●○ |

### Nekromant (Necromancer)

Kletby oslabují nepřítele. Pasivně +15 % clicker poškození. Základní zásah 43, interval 3,4 s, životy 150, krit 10 %.

| Schopnost | Min–max dmg* | Násobič | Cooldown | Efekt | Vhodné proti |
|---|---|---|---|---|---|
| Kletba hniloby (Rot Curse) | 90–198 | ×0,9 | 22 s | Zranitelnost +25 % · 8 s | Bossové ●●●, Družina ●●● |
| Vysátí života (Life Drain) | 110–242 | ×1,1 | 26 s | Vysátí 60 % poškození | Přežití ●●●, Elity ●●○ |
| Kostěný oštěp (Bone Spear) | 170–374 | ×1,7 | 40 s | +20 p. b. kritu | Krit build ●●●, Bossové ●●○ |
| Armáda mrtvých (Army of Dead) | 280–616 | ×2,8 | 90 s | Ozvěny +40 % · 10 s | Družina ●●●, Bossové ●●○ |
| **Ultimátka: Král mrtvých** (King of the Dead) | 650–1430 | ×6,5 | 50 s | Ozvěny +60 % · 10 s | Družina ●●●, Bossové ●●●, Elity ●●○ |

### Paladin ozvěn (Echo Paladin)

Odemčeno Zatmění. Tank a léčitel. Základní zásah 60, interval 3 s, životy 380, krit 12 %.

| Schopnost | Min–max dmg* | Násobič | Cooldown | Efekt | Vhodné proti |
|---|---|---|---|---|---|
| Soud (Judgement) | 130–286 | ×1,3 | 20 s | Poprava +80 % pod 30 % HP | Doražení ●●●, Bossové ●●○, Farmení ●●○ |
| Aura ochrany (Guard Aura) | 70–154 | ×0,7 | 30 s | Štít 15 % HP · 8 s | Přežití ●●●, Bossové ●●○ |
| Svaté kladivo (Holy Hammer) | 160–352 | ×1,6 | 42 s | Omráčení · 1,2 s | Rychlí ●●●, Elity ●●○, Bossové ●○○ |
| Úsvit (Dawnbreak) | 300–660 | ×3 | 90 s | Léčení 20 % HP | Přežití ●●●, Bossové ●●●, Elity ●●○ |
| **Ultimátka: Soud úsvitu** (Dawn Judgement) | 700–1540 | ×7 | 50 s | Štít 25 % HP · 8 s | Přežití ●●●, Bossové ●●●, Elity ●●○ |

### Černokněžník (Warlock)

Odemčeno Zatmění. Čistá destrukce. Základní zásah 81, interval 3,6 s, životy 160, krit 16 %.

| Schopnost | Min–max dmg* | Násobič | Cooldown | Efekt | Vhodné proti |
|---|---|---|---|---|---|
| Pekelný šíp (Hell Bolt) | 130–286 | ×1,3 | 18 s | Jed/oheň: 35 % zásahu/s · 5 s | Bossové ●●●, Elity ●●○, Pancéřovaní ●●○, Farmení ●●○ |
| Oběť (Sacrifice) | 70–154 | ×0,7 | 32 s | Oběť 10 % HP · poškození +25 % | Bossové ●●○, Družina ●○○ |
| Chaos (Chaos) | 190–418 | ×1,9 | 45 s | +20 p. b. kritu | Krit build ●●●, Bossové ●●○ |
| Konec světa (World's End) | 450–990 | ×4,5 | 100 s | Jed/oheň: 60 % zásahu/s · 6 s | Bossové ●●●, Elity ●●○, Pancéřovaní ●●○ |
| **Ultimátka: Pekelná brána** (Hellgate) | 850–1870 | ×8,5 | 50 s | Zranitelnost +30 % · 8 s | Bossové ●●●, Družina ●●●, Elity ●●○ |

### Bard comba (Combo Bard)

Odemčeno Zatmění. Pasivně +25 % nabíjení comba a +15 % clicker poškození. Základní zásah 51, interval 2,8 s, životy 175, krit 14 %.

| Schopnost | Min–max dmg* | Násobič | Cooldown | Efekt | Vhodné proti |
|---|---|---|---|---|---|
| Akord (Chord) | 90–198 | ×0,9 | 16 s | Combo +6 | Klepání ●●●, Farmení ●●○ |
| Píseň odvahy (Song of Courage) | 60–132 | ×0,6 | 30 s | Klepnutí +40 % · 8 s | Klepání ●●●, Farmení ●●○ |
| Disonance (Dissonance) | 120–264 | ×1,2 | 40 s | Oslabení −20 % · 6 s | Přežití ●●●, Bossové ●●○, Elity ●●○ |
| Symfonie ozvěn (Echo Symphony) | 260–572 | ×2,6 | 85 s | Ozvěny +50 % · 10 s | Družina ●●●, Bossové ●●○ |
| **Ultimátka: Poslední refrén** (Final Refrain) | 600–1320 | ×6 | 50 s | Combo +30 | Klepání ●●●, Bossové ●●●, Farmení ●●○, Elity ●●○ |

### Strážce úsvitu (Dawn Warden)

Odemčeno Rozbřesk. Tank, který léčí světlem. Základní zásah 66, interval 3,1 s, životy 430, krit 12 %.

| Schopnost | Min–max dmg* | Násobič | Cooldown | Efekt | Vhodné proti |
|---|---|---|---|---|---|
| Paprsek štítu (Shield Ray) | 110–242 | ×1,1 | 18 s | Štít 12 % HP · 6 s | Přežití ●●●, Bossové ●●○ |
| Ranní hlídka (Morning Watch) | 80–176 | ×0,8 | 30 s | Poškození +12 % · 8 s | Bossové ●●○, Družina ●●○ |
| Světlo naděje (Light of Hope) | 80–176 | ×0,8 | 38 s | Léčení 15 % HP | Přežití ●●●, Bossové ●●○ |
| Rozbřesk nad bojištěm (Daybreak over the Battlefield) | 280–616 | ×2,8 | 90 s | Léčení 25 % HP | Přežití ●●●, Bossové ●●○ |
| **Ultimátka: První světlo** (First Light) | 650–1430 | ×6,5 | 50 s | Léčení 30 % HP | Přežití ●●●, Bossové ●●●, Elity ●●○ |

### Prorok rozbřesku (Daybreak Prophet)

Odemčeno Rozbřesk. Vidí příští úsvit; pasivně +20 % nabíjení comba. Základní zásah 58, interval 2,9 s, životy 195, krit 16 %.

| Schopnost | Min–max dmg* | Násobič | Cooldown | Efekt | Vhodné proti |
|---|---|---|---|---|---|
| Předzvěst (Omen) | 100–220 | ×1 | 16 s | +20 p. b. kritu | Krit build ●●●, Bossové ●●○, Farmení ●●○ |
| Sluneční věštba (Solar Prophecy) | 70–154 | ×0,7 | 30 s | Klepnutí +30 % · 8 s | Klepání ●●●, Farmení ●●○ |
| Zrcadlo úsvitu (Mirror of Dawn) | 140–308 | ×1,4 | 42 s | Zranitelnost +20 % · 6 s | Bossové ●●●, Družina ●●● |
| Proroctví prvního světla (Prophecy of First Light) | 300–660 | ×3 | 90 s | Combo +25 | Klepání ●●●, Bossové ●●●, Farmení ●●○, Elity ●●○ |
| **Ultimátka: Východ slunce** (Sunrise) | 700–1540 | ×7 | 50 s | Poškození +30 % · 10 s | Bossové ●●●, Družina ●●○, Elity ●●○ |

\* Min–max při zásahu hrdiny 100 a kritu ×2,2; ve hře živě z aktuálních statů.

## Základní typy dílny schopností (25)

Z těchto typů (jader) si v dílně skládáš vlastní schopnost:
jádro + element + tvar/cíl + spouštěč + vedlejší efekt +
cena/riziko + posílení (1 267 200 kombinací). Cena jádra je
základní cena v esenci schopností; komponenty cenu násobí.
Vylepšení vlastní schopnosti: +15 % za úroveň jako u třídních.

### Poškození (Damage)

| Typ | Min–max dmg* | Násobič | Cooldown | Efekt | Esence | Odemčení | Vhodné proti |
|---|---|---|---|---|---|---|---|
| Úder (Strike) | 130–286 | ×1,3 | 16 s | +10 p. b. kritu | 4 | zóna 1 | Krit build ●●○, Farmení ●●○ |
| Projektil (Projectile) | 125–275 | ×1,3 | 15 s | +15 p. b. kritu | 4 | zóna 1 | Krit build ●●●, Bossové ●●○, Farmení ●●○ |
| AoE výbuch (AoE Blast) | 170–374 | ×1,7 | 34 s | — | 8 | zóna 2 | Farmení ●○○, Elity ●○○ |
| Paprsek (Beam) | 190–418 | ×1,9 | 42 s | Zranitelnost +15 % · 5 s | 10 | zóna 3 | Bossové ●●●, Družina ●●● |
| Poprava (Execute) | 110–242 | ×1,1 | 28 s | Poprava +90 % pod 30 % HP | 12 | zóna 4 | Doražení ●●●, Bossové ●●○ |
| Řetěz (Chain) | 150–330 | ×1,5 | 36 s | — | 14 | zóna 5 | Farmení ●○○, Elity ●○○ |
| Odraz (Splash) | 120–264 | ×1,2 | 30 s | 2 zásahů | 12 | zóna 4 | Farmení ●○○, Elity ●○○ |

- **Úder** — Jeden těžký zásah zblízka. Základ každé rotace. Cíl: aktuální nepřítel. Škáluje zásahem hrdiny, +10 p. b. kritu. Žádný vedlejší efekt – celá síla je v zásahu. Účel: Spolehlivé poškození bez podmínek; dobrý základ pro kritické a combo buildy. Cíl: Aktuální nepřítel.
- **Projektil** — Rychlý projektil na dálku s vyšším kritem. Cíl: aktuální nepřítel, dopad po letu projektilu. +15 p. b. kritu, nejkratší cooldown z útočných jader. Účel: Časté sesílání a kritické buildy; synergie se stromem klikání (refund cooldownů). Cíl: Aktuální nepřítel.
- **AoE výbuch** — Plošný výbuch: přebytečné poškození po zabití přejde na dalšího nepřítele. Cíl: aktuální nepřítel + přenos 60 % přebytku po zabití na další spawn (jednorázově). Škáluje zásahem hrdiny. Účel: Farmení zón: výbuch neztrácí sílu na slabých nepřátelích a zrychluje cyklus k elitě a bossovi. Cíl: Aktuální nepřítel.
- **Paprsek** — Soustředěný paprsek, který cíl zároveň odhalí zranitelným místům. Cíl: aktuální nepřítel. Po dopadu +15 % přijatého poškození na 5 s (strop zranitelnosti +30 %). Účel: Burst okno pro družinu: paprsek otevře, ozvěny a ultimátka dokončí. Cíl: Aktuální nepřítel.
- **Poprava** — Doražení slabého nepřítele drtivým bonusem. +90 % poškození proti cíli pod 30 % životů (práh 20–40 %, strop bonusu +100 %). Nad prahem běžný zásah. Účel: Zkracuje nebezpečnou koncovku bosse a šetří životy hrdiny. Cíl: Aktuální nepřítel.
- **Řetěz** — Blesk přeskočí: tři zásahy s klesající silou na stejný cíl. Zásahy 100 % / 60 % / 35 % násobiče, každý hází krit zvlášť. Celkem ~1,95× rozdělené v čase dopadu. Účel: Kritické buildy a spolehlivý součet bez jednoho obřího hodu. Cíl: Aktuální nepřítel.
- **Odraz** — Dva zásahy a část přebytku se odrazí na dalšího nepřítele. 2 zásahy (násobič se dělí), přenos 35 % přebytku po zabití. Slabší než AoE výbuch, ale častější. Účel: Plynulé farmení a čištění cyklu bez plýtvání přebytkem. Cíl: Aktuální nepřítel.

### Poškození v čase (Damage over time)

| Typ | Min–max dmg* | Násobič | Cooldown | Efekt | Esence | Odemčení | Vhodné proti |
|---|---|---|---|---|---|---|---|
| Jed (Poison) | 80–176 | ×0,8 | 26 s | Jed/oheň: 30 % zásahu/s · 6 s | 6 | zóna 1 | Bossové ●●●, Elity ●●○, Pancéřovaní ●●○ |
| Krvácení (Bleed) | 85–187 | ×0,9 | 30 s | Jed/oheň: 22 % zásahu/s · 8 s | 8 | zóna 2 | Bossové ●●●, Elity ●●○, Pancéřovaní ●●○ |
| Popálení (Burn) | 100–220 | ×1 | 28 s | Jed/oheň: 45 % zásahu/s · 4 s | 8 | zóna 2 | Bossové ●●●, Elity ●●○, Pancéřovaní ●●○ |

- **Jed** — Jed, který se stackuje: každé další seslání na stejný cíl jed zesílí. DoT 30 % zásahu/s na 6 s; opakované seslání přidá +25 % síly DoT (max 4 stacky), trvání se obnoví. Celkový DoT hlídá strop 3,9× zásahu. Účel: Dlouhé boje s bossy a elitami, kde se stackování stihne vyplatit. Cíl: Aktuální nepřítel.
- **Krvácení** — Hluboká rána: krvácení škáluje i s maximálními životy nepřítele. DoT 22 % zásahu/s na 8 s + 0,15 % max. životů nepřítele/s (na bossech polovina). Strop celkového DoT platí. Účel: Tankové a golemové s obrovskými životy; krvácení roste s cílem, ne jen s hrdinou. Cíl: Aktuální nepřítel.
- **Popálení** — Krátké, prudké hoření: většina poškození padne hned na začátku. DoT 45 % zásahu/s na 4 s, první sekunda dvojnásobná. Celkový DoT ≤ 3,9× zásahu. Účel: Rychlé doražení a tlak na elity; opačný rytmus než jed a krvácení. Cíl: Aktuální nepřítel.

### Kontrola (Control)

| Typ | Min–max dmg* | Násobič | Cooldown | Efekt | Esence | Odemčení | Vhodné proti |
|---|---|---|---|---|---|---|---|
| Mráz (Frost) | 90–198 | ×0,9 | 26 s | Zpomalení −35 % · 5 s | 6 | zóna 1 | Rychlí ●●●, Přežití ●●○ |
| Omráčení (Stun) | 90–198 | ×0,9 | 30 s | Omráčení · 1 s | 10 | zóna 3 | Rychlí ●●●, Elity ●●○, Bossové ●○○ |
| Odhození (Knockback) | 100–220 | ×1 | 34 s | Zpomalení −20 % · 4 s | 14 | zóna 6 | Rychlí ●●●, Přežití ●●○ |

- **Mráz** — Ledový zásah, který výrazně zpomalí útoky nepřítele. Zpomalení útoku o 35 % na 5 s (strop 40 % / 6 s). Nestackuje se samo se sebou, bere se silnější hodnota. Účel: Přežití proti rychlým útočníkům a bossům; dává čas na léčení a cooldowny. Cíl: Aktuální nepřítel.
- **Omráčení** — Tupý náraz, který nepříteli zastaví útočný timer. Omráčení 1,0 s; na elitách a bossech poloviční (strop 1,5 s). Timer nepřítele po dobu stunu stojí. Účel: Přerušení těžkého útoku a záchrana při nízkých životech; načasování je vše. Cíl: Aktuální nepřítel.
- **Odhození** — Odhodí nepřítele: jeho útočný timer se vrátí zpět. Timer nepřítele −35 % postupu (na bossech −18 %) + zpomalení 20 % na 4 s. Nekombinuje se samo se sebou do nekonečna – timer neklesne pod 0. Účel: Získání času před těžkým útokem; kontrola tempa boje bez stunu. Cíl: Aktuální nepřítel.

### Oslabení nepřítele (Enemy debuffs)

| Typ | Min–max dmg* | Násobič | Cooldown | Efekt | Esence | Odemčení | Vhodné proti |
|---|---|---|---|---|---|---|---|
| Kletba (Curse) | 70–154 | ×0,7 | 36 s | Zranitelnost +18 % · 7 s | 12 | zóna 4 | Bossové ●●●, Družina ●●● |
| Oslabení (Weaken) | 75–165 | ×0,8 | 30 s | Oslabení −20 % · 7 s | 8 | zóna 2 | Přežití ●●●, Bossové ●●○, Elity ●●○ |
| Zranitelnost (Vulnerability) | 70–154 | ×0,7 | 32 s | Zranitelnost +25 % · 7 s | 10 | zóna 3 | Bossové ●●●, Družina ●●● |

- **Kletba** — Kletba spojuje zranitelnost a oslabení v jednom seslání. +18 % přijatého poškození a −15 % poškození nepřítele na 7 s; oba efekty v rámci stropů (+30 % / −25 %). Účel: Jeden slot místo dvou debuffů; ideální proti bossům, kde záleží na obojím. Cíl: Aktuální nepřítel.
- **Oslabení** — Nepřítel dává citelně menší poškození. −20 % poškození nepřítele na 7 s (strop −25 % / 8 s). Platí i na těžké útoky elit a bossů. Účel: Hardcore přežití a dlouhé boje, kde hrdina nestíhá léčit. Cíl: Aktuální nepřítel.
- **Zranitelnost** — Odhalí slabé místo: cíl dostává víc poškození ze všech zdrojů. +25 % přijatého poškození na 7 s (strop +30 %). Zesiluje hrdinu, ozvěny, mazlíčka, klepání i DoT. Účel: Násobič celé družiny; nejsilnější s mnoha ozvěnami a vysokým combo levelem. Cíl: Aktuální nepřítel.

### Podpora (Support)

| Typ | Min–max dmg* | Násobič | Cooldown | Efekt | Esence | Odemčení | Vhodné proti |
|---|---|---|---|---|---|---|---|
| Vysátí života (Life Drain) | 110–242 | ×1,1 | 26 s | Vysátí 55 % poškození | 10 | zóna 3 | Přežití ●●●, Elity ●●○ |
| Léčení (Heal) | 60–132 | ×0,6 | 32 s | Léčení 16 % HP | 6 | zóna 1 | Přežití ●●●, Bossové ●●○ |
| Štít (Shield) | 70–154 | ×0,7 | 34 s | Štít 20 % HP · 8 s | 8 | zóna 2 | Přežití ●●●, Bossové ●●○ |
| Posílení útoku (Attack Buff) | 60–132 | ×0,6 | 36 s | Poškození +18 % · 8 s | 10 | zóna 3 | Bossové ●●○, Družina ●●○ |
| Posílení klikání (Click Buff) | 60–132 | ×0,6 | 32 s | Klepnutí +40 % · 8 s | 8 | zóna 2 | Klepání ●●●, Farmení ●●○ |
| Spěch (Haste) | 80–176 | ×0,8 | 38 s | Cooldowny −30 % | 14 | zóna 5 | Rotace ●●●, Farmení ●●○ |

- **Vysátí života** — Poškození, které se z velké části vrací jako léčení. Léčí 55 % způsobeného poškození (strop 80 %). Léčení nemůže překročit max. životy. Účel: Udržení v boji bez léčitele; škáluje s poškozením, ne s životy. Cíl: Hrdina (a zásah na nepřítele).
- **Léčení** — Přímé vyléčení hrdiny a menší zásah na nepřítele. Léčí 16 % max. životů (strop 35 %). Zásah 0,6× drží rotaci, hlavní hodnota je léčení. Účel: Záchrana po těžkém zásahu a hardcore běhy bez léčitelské třídy. Cíl: Hrdina (a zásah na nepřítele).
- **Štít** — Magický štít pohltí poškození dřív než životy. Štít 20 % max. životů na 8 s (strop 35 % / 10 s), posílený statistikou Štít. Nový štít nahrazuje slabší zbytek. Účel: Prevence místo léčení: seslat před telegrafovaným těžkým útokem. Cíl: Hrdina (a zásah na nepřítele).
- **Posílení útoku** — Dočasné posílení veškerého poškození hrdiny. +18 % poškození hrdiny na 8 s (strop +35 % / 10 s): útoky, schopnosti i ultimátka. Účel: Burst okno před ultimátkou a bossem; kombinuj se zranitelností. Cíl: Hrdina (a zásah na nepřítele).
- **Posílení klikání** — Klepání a nabíjení comba dočasně zesílí. +40 % clicker poškození a nabíjení comba na 8 s (strop +50 % / 10 s). Combo dál roste jen klepáním. Účel: Aktivní hráči a strom klikání; nejvíc při vysokém combo levelu. Cíl: Hrdina (a zásah na nepřítele).
- **Spěch** — Zkrátí zbývající cooldowny ostatních schopností. −30 % zbývajících cooldownů ostatních schopností (strop 40 %); ultimátku nikdy pod 5 s. Účel: Rotace s dlouhými cooldowny; spěch vrací silné schopnosti do hry dřív. Cíl: Hrdina (a zásah na nepřítele).

### Speciální (Special)

| Typ | Min–max dmg* | Násobič | Cooldown | Efekt | Esence | Odemčení | Vhodné proti |
|---|---|---|---|---|---|---|---|
| Vyvolání ozvěny (Summon Echo) | 80–176 | ×0,8 | 44 s | Ozvěny +45 % · 10 s | 16 | zóna 5, prestige 1 | Družina ●●●, Bossové ●●○ |
| Oběť (Sacrifice) | 140–308 | ×1,4 | 40 s | Oběť 10 % HP · poškození +25 % | 16 | zóna 6, prestige 1 | Bossové ●●○, Družina ●○○ |
| Nova ozvěn (Echo Nova) | 220–484 | ×2,2 | 55 s | Combo +18 | 20 | zóna 7, prestige 1 | Klepání ●●●, Farmení ●●○, Bossové ●●○ |

- **Vyvolání ozvěny** — Ozvěna okamžitě udeří a družina dočasně zesílí. Okamžitý zásah ozvěny (50 % zásahu hrdiny) + poškození ozvěn +45 % na 10 s (strop +65 % / 12 s). Ozvěny samy schopnosti nesesílají. Účel: Buildy postavené na družině ozvěn po prestige; hodnota roste s počtem ozvěn. Cíl: Aktuální nepřítel.
- **Oběť** — Zaplať životy, získej sílu. Rizikový, ale drtivý typ. Obětuje 10 % aktuálních životů (strop ceny 15 %, nikdy nezabije): poškození hrdiny +25 % na 8 s (strop +30 %). Účel: Hráči s léčením a štíty, kteří cenu oběti umí pokrýt. Cíl: Aktuální nepřítel.
- **Nova ozvěn** — Výbuch ozvěn: velký zásah, přenos přebytku a nabití comba. 2,2× zásahu, přenos 50 % přebytku, +18 bodů combo baru (strop 35). Dlouhý cooldown platí za vše najednou. Účel: Vrchol vlastní sady: jeden slot, který dělá poškození, plocha i combo. Cíl: Aktuální nepřítel.

## Poznámky

- Čísla jsou základní hodnoty bez úrovně vylepšení a bez
  editorových úprav; editor (kategorie Schopnosti) je může
  přepsat a hra i tooltipy pak počítají z nových hodnot.
- Stropy efektů (DoT, zpomalení, zranitelnost, štít, léčení…)
  hlídá validátor pravidel schopností; podrobnosti jsou ve
  wiki hry a v dokumentaci systémů (docs/).
