# Crafting (Crafting)

> Ozvěny pixelového království (Echoes of the Pixel Kingdom) · verze 1.7.0 „Kniha království“ · čísla a vzorce jsou výchozí data verze; editor je může změnit. Rozcestník: [README.md](README.md).

## Účel

Crafting je unikátní systém výroby nových předmětů z receptů: zvolíš slot, cílovou zónu síly a kvalitu ingrediencí a dostaneš nový kus. Na rozdíl od kovárny nic neriskuješ a na rozdíl od lootu si volíš slot i zónu. Nikdy neselže.

## Odemknutí a ovládání

Crafting najdeš ve Více → Progrese. Cílová zóna je nejvýše nejvyšší odemčená zóna. Před výrobou vidíš cenu v úlomcích pásma, zlatě a prachu jako čipy požadavků a šance vzácnosti podle kvality ingrediencí.

## Pravidla a fungování

- Kvalita ingrediencí určuje šance na vzácnost: běžné ingredience většinou běžný až vzácný kus, vzácné zaručí vzácný, epické zaručí epický.
- Síla vyrobeného kusu odpovídá cílové zóně a affixy padají podle slotu a vzácnosti jako z lootu. Vyrobený kus jde nasadit, kovat i překovat jako loot.
- Crafting nevyrábí kusy setů ani unikátní legendární zbraně z misí; ty zůstávají odměnou lootu, expedic a misí.

## Čísla a vzorce

| Kvalita (Quality) | Popis | Úlomky a prach × | Zlato × | Šance běžné/vzácné/epické/legendární/ozvěnové |
| --- | --- | --- | --- | --- |
| Běžné ingredience (Standard ingredients) | Levná výroba: většinou běžný až vzácný kus. | ×1 | ×1 | 45 % / 38 % / 14 % / 2,5 % / 0,5 % |
| Vzácné ingredience (Rare ingredients) | Dvojnásobek surovin: vzácný kus je jistota, epický častý. | ×2 | ×1,8 | 0 % / 55 % / 36 % / 7,5 % / 1,5 % |
| Epické ingredience (Epic ingredients) | Čtyřnásobek surovin: epický kus je jistota, legendární reálný. | ×4 | ×3,2 | 0 % / 0 % / 68 % / 26 % / 6 % |

- Základ receptu pro cílovou zónu Z: úlomky pásma zóny 6 + Z × 2, zlato 90 × 1,85^(Z−1), prach 4 + Z × 2; kvalita násobí podle tabulky. Příklad zóna 6 běžné ingredience: 18 úlomků, 1 950 zlata, 16 prachu.

## Ceny a měny

Úlomky pásma cílové zóny, zlato a prach. Úlomky z nepřátel a rozebírání, zlato z boje, prach z rozebírání a obchodu.

## Vazby na ostatní systémy

Kovárna vyrobený kus vylepší (kovarna.md), loot určuje sílu a affixy (loot-a-vzacnost.md), materiály a pásma popisuje meny-a-materialy.md, dílna schopností je třetí, odlišný systém tvorby (dilna-schopnosti.md).

## Editor

Kategorie Recepty craftingu: jeden recept na slot a kvalitu, násobky surovin a příklad ceny. Šance vzácnosti jsou v definici kvality.

## Budoucí rozšiřování

Nová kvalita ingrediencí potřebuje šance vzácnosti součtující 100 %, násobky cen a důvod existence vedle stávajících tří. Výroba setů a legendárek se do craftingu nepřidává bez změny jejich zdrojů.

## Známá omezení

Crafting negarantuje konkrétní affixy ani atributy, jen slot, zónu a minimální vzácnost podle kvality. Epické ingredience jsou drahé a vyplatí se hlavně na zbraň a klíčové sloty.
