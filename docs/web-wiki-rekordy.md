# Web hry, wiki a rekordy (Game website, wiki and records)

> Ozvěny pixelového království (Echoes of the Pixel Kingdom) · verze 1.7.0 „Kniha království“ · čísla a vzorce jsou výchozí data verze; editor je může změnit. Rozcestník: [README.md](README.md).

## Účel

Vnitroherní web a wiki vysvětlují hru zevnitř: přehled, novinky, průvodce, wiki všech prvků a systémů, rekordy a žebříčky a živý indikátor online hráčů. Obsah se generuje z dat hry a editorových katalogů, takže se neliší od skutečné hry, a tato Kniha království je jeho podrobná MD podoba.

## Odemknutí a ovládání

Web a wiki se odemknou dosažením zóny 2 (Více → Web a wiki). Hledání najde prvek i kapitolu systému, detail ukazuje statistiky, zdroj a vazby. CS/EN přepíná jazyk webu i wiki.

## Pravidla a fungování

- Wiki má 48 kapitol systémů a záznam každého prvku z katalogů; kapitoly odkazují na dokumenty Knihy království v docs/. Novinky ukazují changelog verzí, průvodci vysvětlují postupy a FAQ časté otázky.
- Rekordy se odesílají ze savu a ukládají jen maxima, takže odeslání nikdy rekord nesníží. Žebříčky řadí podle metriky, online indikátor počítá heartbeat relací za posledních 90 sekund.
- Samostatný web hry a wiki mimo hru (Vercel a itch.io stránka) používá stejná data a texty; balíček hry obsahuje docs/ s touto knihou.

## Čísla a vzorce

| Rekord (Record) | Metrika |
| --- | --- |
| Nejvyšší patro Věže ozvěn (Highest Echo Tower floor) | Nejvyšší zdolané patro nekonečné Věže ozvěn. |
| Nejvyšší zóna (Highest zone) | Nejvyšší odemčená zóna z 12. |
| Nejvyšší úroveň hrdiny (Highest hero level) | Nejvyšší úroveň dosažená v jednom běhu. |
| Počet prestige (Prestiges) | Kolikrát hráč provedl prestige a vytvořil ozvěnu. |
| Počet Zatmění (Eclipses) | Druhá prestige vrstva: reset za sluneční jádra. |
| Počet Rozbřesků (Daybreaks) | Třetí prestige vrstva: reset za úsvitné krystaly. |
| Celkem zabití (Total kills) | Všichni poražení nepřátelé napříč běhy. |
| Porazení bossové (Bosses defeated) | Bossové zón, věže a výzev dohromady. |
| Čas hraní (Play time) | Celkový čas strávený ve hře. |
| Rekord denní výzvy (Daily challenge record) | Nejlepší skóre denní výzvy. |
| Nejlepší combo level (Best combo level) | Nejvyšší dosažený level comba (1–10); na Lv 10 dává klepnutí ×10 poškození. |
| Vyhrané výzvy ozvěn (Echo challenges won) | Výzvy, kde bojovaly jen ozvěny. |
| Dokončené expedice (Expeditions completed) | Výpravy ozvěn s vyzvednutou odměnou. |
| Ozvěn v družině a na lavičce (Echoes in party and on bench) | Všechny ozvěny z minulých běhů. |

- Webových záznamů je 47, rekordů 14, kapitol wiki systémů 48. Heartbeat relace běží každých 30 sekund aktivního hraní.

## Ceny a měny

Web, wiki i rekordy jsou zdarma; odeslání rekordu nemění měny ani postup.

## Vazby na ostatní systémy

Verze a changelog (verze-changelog-roadmapa.md), editorové katalogy jako zdroj wiki (editor.md), save jako zdroj rekordů (save-migrace-aktivni-cas.md).

## Editor

Kategorie Web hry (novinky, průvodci, funkce, FAQ) a Rekordy a žebříčky. Wiki prvků se generuje z katalogů, kapitoly systémů jsou texty CS/EN.

## Budoucí rozšiřování

Nový systém potřebuje kapitolu wiki CS/EN a dokument v Knize království; nový prvek záznam wiki z katalogu. Rekord musí být metrika, kterou save opravdu sleduje, a ukládat jen maxima.

## Známá omezení

Žebříčky a online indikátor závisí na serveru hry; offline balíček (itch.io) ukazuje web a wiki z dat hry a rekordy z lokálního savu. Jména hrdinů v žebříčku jsou jména ze savů hráčů.
