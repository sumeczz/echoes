# Loot a vzácnost (Loot and rarity)

> Ozvěny pixelového království (Echoes of the Pixel Kingdom) · verze 1.7.0 „Kniha království“ · čísla a vzorce jsou výchozí data verze; editor je může změnit. Rozcestník: [README.md](README.md).

## Účel

Loot je hlavní zdroj výbavy: předměty padají z nepřátel do batohu, boss loot zaručuje a vzácnost určuje sílu a počet affixů kusu. Štěstí posouvá šanci i kvalitu, takže farmení a build na Štěstí mají smysl.

## Odemknutí a ovládání

Loot padá od prvního zabití; drop se ukáže paprskem podle vzácnosti na zemi a kus letí do HUD batohu. Nasazení a správu řeší inventar-a-predmety.md.

## Pravidla a fungování

- Šance na loot z běžného nepřítele = základ zóny + Štěstí × 0,1 + affix Šance na loot + hardcore 12 procentních bodů. Elita má +50 procentních bodů, boss loot zaručuje, speciální nepřítel přidává bonus podle typu.
- Slot dropu je vážený: zbraň, zbroj, štít a helma padají častěji než gem a plášť. Síla kusu = (5 + zóna × 4) × 2,42^(zóna−1) × násobič vzácnosti × náhoda 0,85–1,25.
- Hod vzácnosti posouvá Štěstí a hardcore: bez bonusů přibližně běžné 62 %, vzácné 25 %, epické 9,5 %, legendární 2,9 %, ozvěnové 0,6 %.
- Epický a lepší loot od zóny 4 má 16% šanci stát se kusem setu (Balance: setDropChance); crafting sety nevyrábí.

## Čísla a vzorce

| Vzácnost (Rarity) | Násobič síly | Affixů | Barva |
| --- | --- | --- | --- |
| Běžné (Common) | ×1 | 0 | #b8c4d4 |
| Vzácné (Rare) | ×1,5 | 1 | #4da3ff |
| Epické (Epic) | ×2,2 | 2 | #c05aff |
| Legendární (Legendary) | ×3,2 | 3 | #ffc84d |
| Ozvěnové (Echo) | ×4,5 | 4 | #2ee6c8 |

| Zóna | Základ šance na loot |
| --- | --- |
| 1. Louky úsvitu | 14 % |
| 2. Houbový les | 14,8 % |
| 3. Písečné ruiny | 15,6 % |
| 4. Ledové jeskyně | 16,4 % |
| 5. Lávové doly | 17,2 % |
| 6. Bažiny stínů | 18 % |
| 7. Nebeské ostrovy | 18,8 % |
| 8. Krystalové hlubiny | 19,6 % |
| 9. Nemrtvé pole | 20,4 % |
| 10. Dračí hřbet | 21,2 % |
| 11. Hvězdná prázdnota | 22 % |
| 12. Srdce ozvěn | 22,8 % |

- Affixy kusu: hodnota = základ affixu × náhoda 0,7–1,6 × (1 + zóna × 6 %); typy affixů se vybírají bez duplicit, váženě podle slotu (affix slotu 3× častěji).

## Ceny a měny

Loot je zdarma z boje; jeho hodnota se mění na prach a úlomky rozebráním, nebo na sílu nasazením a kováním.

## Vazby na ostatní systémy

Statistiky Štěstí a Šance na loot (statistiky-hrdiny.md), affixy a sety (affixy-sety-legendarky.md), zóny a speciální nepřátelé (zony.md, elity-mutace-specialni-bossove.md), album zapisuje legendární a ozvěnové kusy.

## Editor

Kategorie Loot (šance podle zóny), Vzácnosti (násobič a počet affixů), Affixy a Balance (setDropChance).

## Budoucí rozšiřování

Nová vzácnost potřebuje násobič, počet affixů, barvu a paprsek podle manuálu, šanci v hodu a místo v craftingu a rozebrání. Nový zdroj lootu musí respektovat aktivní čas.

## Známá omezení

Šance na loot a hod vzácnosti jsou dvě různé věci: Šance na loot určuje, jestli kus padne, Štěstí navíc posouvá, jak dobrý bude. Dokument uvádí výchozí šance bez bonusů; konkrétní hráč má šanci vyšší.
