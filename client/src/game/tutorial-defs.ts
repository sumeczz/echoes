// Kroky interaktivního tutoriálu (0.5.0): průvodce skutečnou hrou.
// Každý krok zvýrazní prvek v UI a čeká, až hráč úkol opravdu splní
// (klepnutí, combo, schopnost, otevření panelu, zabití, nasazení).
// Texty jdou přepsat v editoru (kategorie Tutoriál).

export interface TutorialStepDef {
  id: string;
  icon: string;
  titleCs: string;
  titleEn: string;
  bodyCs: string;
  bodyEn: string;
  /** data-tut hodnota zvýrazněného prvku; null = bez zvýraznění */
  target: string | null;
  /** cílový počet pro počítací kroky (progress x/y) */
  goal?: number;
}

export const TUTORIAL_STEPS: TutorialStepDef[] = [
  {
    id: "tap", icon: "icon:fight", target: "enemy", goal: 3,
    titleCs: "Boj začíná", titleEn: "The fight begins",
    bodyCs: "Útoky jsou pomalé a těžké – každých 2,5 až 4 s. Proužek pod životy ukazuje nabíjení dalšího zásahu. Klepej na nepřítele, ať mu pomůžeš.",
    bodyEn: "Attacks are slow and heavy – every 2.5 to 4 seconds. The bar under the health shows the next hit charging. Tap the enemy to help.",
  },
  {
    id: "combo", icon: "fx:fx-combo", target: "enemy", goal: 5,
    titleCs: "Combo klikání", titleEn: "Combo tapping",
    bodyCs: "Každé klepnutí na nepřítele dá malé poškození a naplní combo bar. Při 100 % stoupne combo level a clicker poškození se znásobí – ×2, ×3 … až ×10. Klepej dál!",
    bodyEn: "Every tap on the enemy deals small damage and fills the combo bar. At 100% the combo level rises and clicker damage multiplies – ×2, ×3 … up to ×10. Keep tapping!",
  },
  {
    id: "ability", icon: "fx:fx-knight-ab0", target: "ability0", goal: 1,
    titleCs: "Schopnost", titleEn: "Ability",
    bodyCs: "Spusť svou první schopnost klepnutím na její ikonu. Další schopnosti se odemknou na vyšších úrovních – bez nich bossové nepadnou.",
    bodyEn: "Cast your first ability by tapping its icon. More abilities unlock at higher levels – bosses will not fall without them.",
  },
  {
    id: "hero", icon: "icon:hero", target: "nav-hero",
    titleCs: "Hrdina", titleEn: "Hero",
    bodyCs: "Otevři panel Hrdina dole. Najdeš tam statistiky, vylepšení za zlato, talenty, schopnosti a trvalá vylepšení z level-upů – vše jako malé ikony s detaily po klepnutí.",
    bodyEn: "Open the Hero panel below. Statistics, gold upgrades, talents, abilities and permanent level-up upgrades live there – all as small icons with tap-for-details.",
  },
  {
    id: "close", icon: "icon:fight", target: "panel-close",
    titleCs: "Zpět do boje", titleEn: "Back to the fight",
    bodyCs: "Zavři panel křížkem. Hra běží dál i s otevřeným panelem, dokud je v popředí – družina bojuje i bez klepání, ale aktivní hraní je mnohem rychlejší. Po zavření nebo skrytí hry se čas zastaví.",
    bodyEn: "Close the panel with the cross. The game keeps running with a panel open while it stays in the foreground – your party fights even without tapping, but active play is much faster. Closing or hiding the game stops its clock.",
  },
  {
    id: "kill", icon: "icon:sword", target: "enemy", goal: 1,
    titleCs: "První kořist", titleEn: "First spoils",
    bodyCs: "Poraz nepřítele. Po 10 nepřátelích v zóně přijde elita a boss – ten je zeď, na kterou potřebuješ loot, vylepšení a schopnosti.",
    bodyEn: "Defeat the enemy. After 10 enemies in a zone come an elite and a boss – a wall that demands loot, upgrades and abilities.",
  },
  {
    id: "bag", icon: "icon:bag", target: "nav-bag",
    titleCs: "Batoh", titleEn: "Bag",
    bodyCs: "Otevři Batoh. Loot přetáhni na slot postavy (nebo klepni pro detail a nasazení), slabší kusy rozebírej na prach.",
    bodyEn: "Open the Bag. Drag loot onto a character slot (or tap for details and equip), salvage weak pieces for dust.",
  },
  {
    id: "more", icon: "icon:more", target: "nav-more",
    titleCs: "Postupné odemykání", titleEn: "Gradual unlocks",
    bodyCs: "Otevři Více. Prvky se zámkem se odemykají podle postupu – klepni na zámek a uvidíš podmínku. Najdeš tu i web hry s průvodcem a wiki.",
    bodyEn: "Open More. Locked elements unlock as you progress – tap a lock to see its condition. You will also find the game website with a guide and wiki there.",
  },
  {
    id: "finish", icon: "icon:echoes", target: null,
    titleCs: "Cesta ozvěn", titleEn: "The path of echoes",
    bodyCs: "Od zóny 5 můžeš provést prestige: tento běh se stane ozvěnou a bude bojovat po boku nového hrdiny. Tutoriál znovu spustíš v Nastavení. Hodně štěstí!",
    bodyEn: "From zone 5 you can prestige: this run becomes an echo fighting beside your new hero. Replay this tutorial anytime in Settings. Good luck!",
  },
];
