# Save, migrace a aktivní čas (Save, migrations and active time)

> Ozvěny pixelového království (Echoes of the Pixel Kingdom) · verze 1.7.0 „Kniha království“ · čísla a vzorce jsou výchozí data verze; editor je může změnit. Rozcestník: [README.md](README.md).

## Účel

Save ukládá celý postup tak, aby přerušená hra pokračovala přesně tam, kde skončila, a migrace nových verzí postup nikdy neztratily. Aktivní čas je pravidlo hry: progres jen při zapnuté a aktivní hře v popředí, žádný offline progres.

## Odemknutí a ovládání

Ukládání běží automaticky po změnách a pravidelně během hraní; v nastavení je export a import savu a editorových dat jako JSON a reset hry s potvrzením. Více zařízení a online indikátor popisuje web-wiki-rekordy.md.

## Pravidla a fungování

- Aktivní čas: herní smyčka počítá jen čas, kdy je karta viditelná a okno má fokus. Krok delší než 1 sekunda se celý zahodí, běžný krok se ořízne na nejvýše 0,5 sekundy. Skrytá karta, ztráta fokusu i otevřený panel mimo boj čas zastaví podle pravidel panelu.
- Expedice, cooldowny, combo bar, denní pokus ani události se mimo aktivní hru nedopočítávají. Po návratu se nic nepřipíše a hra pokračuje přesně v uloženém stavu.
- Migrace: každá verze savu má krok, který doplní nové prvky a pole a zachová postup, loot, ozvěny, měny, editorové úpravy i nastavení. Aktuální save verze 1.7.0 je v19; migrace obnoví texty webu, wiki a plánu na novou verzi.
- Save drží i statistiky, rekordy, album, tituly, odemknutí, tutoriál a editorové katalogy.

## Čísla a vzorce

| Parametr (Balance) | ID | Výchozí hodnota |
| --- | --- | --- |
| Základní životy nepřítele (Enemy base HP) | enemyHpBase | 300 |
| Růst životů v zóně (HP growth in zone) | enemyHpGrowth | 1,12 |
| Základní poškození nepřítele (Enemy base damage) | enemyDmgBase | 13 |
| Růst poškození v zóně (Damage growth in zone) | enemyDmgGrowth | 1,1 |
| Elita: násobek životů (Elite HP multiplier) | eliteHpMult | 3 |
| Elita: násobek poškození (Elite damage multiplier) | eliteDmgMult | 1,6 |
| Boss: násobek poškození (Boss damage multiplier) | bossDmgMult | 1,9 |
| Základní zlato (Base gold) | goldBase | 9 |
| Základní zkušenosti (Base XP) | xpBase | 13 |
| Šance na loot (Loot chance) | lootChance | 0,14 |
| Léčení po zabití (Heal on kill) | healOnKill | 0,03 |
| Hardcore: životy nepřátel × (Hardcore enemy HP ×) | hardcoreHpMult | 3 |
| Hardcore: poškození nepřátel × (Hardcore enemy damage ×) | hardcoreDmgMult | 2,1 |
| Hardcore: životy bossů navíc × (Hardcore boss HP extra ×) | hardcoreBossHpMult | 1,45 |
| Hardcore: poškození bossů navíc × (Hardcore boss damage extra ×) | hardcoreBossDmgMult | 1,3 |
| Hardcore: odměny × (Hardcore rewards ×) | hardcoreRewardMult | 1,5 |
| Hardcore: ztráta zlata při smrti (Hardcore death gold loss) | hardcoreDeathGoldLoss | 0,3 |
| Progres jen při aktivní hře (Progress only while playing) | activeProgressOnly | 1 |
| Prestige od zóny (Prestige from zone) | prestigeZone | 5 |
| Zatmění po prestige (Eclipse after prestiges) | eclipsePrestiges | 10 |
| Rozbřesk: potřebná sluneční jádra (Daybreak: solar cores required) | daybreakCoreReq | 5 |
| Expedice: násobek odměn (Expeditions: reward multiplier) | expeditionRewardMult | 1 |
| Šance na kus setu (elita/boss) (Set piece drop chance (elite/boss)) | setDropChance | 0,16 |
| Clicker poškození (podíl zásahu) (Clicker damage (hit fraction)) | clickDamageFraction | 0,012 |
| Ultimátka: cooldown (s) (Ultimate cooldown (s)) | ultCooldown | 50 |
| Combo: strop nabíjení za klepnutí (Combo: charge cap per tap) | comboChargeCap | 4 |
| Hůl: bonus nabíjení comba (Staff: combo charge bonus) | staffComboCharge | 0,1 |
| Kladivo: bonus nabíjení comba (Hammer: combo charge bonus) | hammerComboCharge | 0,2 |
| Jiskry: klepnutí na 1 jiskru (Sparks: taps per spark) | clickSparkEveryTaps | 20 |
| Jiskry: za povýšení comba × level (Sparks: per combo level-up × level) | clickSparkComboLevel | 5 |
| Popisky nad postavou: velikost (Nameplates: size scale) | nameplateScale | 1 |
| Popisky nad postavou: krytí pozadí (Nameplates: background opacity) | nameplateOpacity | 0,72 |

- Tabulka výše jsou Balance parametry enginu (editor kategorie Balance): škálování, odměny, stropy a rychlosti, které dokumenty citují. Změna Balance mění hru okamžitě a dokumentace popisuje výchozí hodnoty verze 1.7.0.

## Ceny a měny

Save a migrace nic nestojí; export JSON je zdarma. Reset hry smaže postup bez náhrady a vyžaduje potvrzení.

## Vazby na ostatní systémy

Expedice na aktivním čase (expedice.md), editorové katalogy v savu (editor.md), verze a changelog (verze-changelog-roadmapa.md), web a rekordy ze savu (web-wiki-rekordy.md).

## Editor

Kategorie Balance (parametry enginu) a export/import JSON. Nové pole savu potřebuje migraci, výchozí hodnotu a test zachování postupu.

## Budoucí rozšiřování

Nová verze savu musí mít migraci z předchozí, zachovat vše trvalé a nesmí zavést offline progres ani doplatek za nepřítomnost. Pole, které se nedá migrovat, se doplní výchozí hodnotou a řekne se to v changelogu.

## Známá omezení

Save je jeden slot na zařízení a účtu hry; export JSON je záloha pro přenos a obnovu. Změna systémového času ovlivní denní a týdenní klíče událostí, ne aktivní čas.
