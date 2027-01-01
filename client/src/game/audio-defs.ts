// Původní hudba a zvukové efekty (0.9.0 Playtest a zvuk).
// Vše se syntetizuje přes WebAudio – žádné externí soubory, takže
// samostatný balíček pro itch.io hraje i offline. Každý zvuk i skladba
// má záznam v editoru (kategorie Zvukové efekty / Hudba): hodnota =
// základní frekvence (Hz) / tempo (BPM), hodnota 2 = trvání (s) /
// základní tón (MIDI), varianta assetu posouvá ladění.

export interface SfxDef {
  id: string;
  cs: string;
  en: string;
  descCs: string;
  descEn: string;
  /** pixel asset ikony v editoru */
  kind: string;
  wave: OscillatorType;
  /** základní frekvence v Hz (editor: hodnota) */
  freq: number;
  /** poměr frekvence na konci tónu (1 = bez skluzu) */
  slide: number;
  /** trvání v sekundách (editor: hodnota 2) */
  dur: number;
  gain: number;
  /** podíl šumu 0–1 (švih, úder, rozbití) */
  noise: number;
  /** arpeggio: posuny v půltónech, tóny jdou rychle za sebou */
  notes?: number[];
  /** vyšší priorita přežije při plném poolu hlasů */
  priority: number;
  /** minimální odstup dvou stejných zvuků v ms */
  throttleMs: number;
  /** stereo pozice -1..1, ozvěna delaye 0..1 a rozptyl ladění v centech */
  pan: number;
  echo: number;
  detune: number;
}

/** Parametry zvuku upravitelné v editoru a uložené v katalogu savu.
 * Nový/duplikovaný zvuk nese vlastní kopii, takže funguje i bez
 * vestavěné definice v SFX_DEFS. */
export interface AudioParams {
  wave: OscillatorType;
  slide: number;
  gain: number;
  noise: number;
  notes: number[];
  pan: number;
  echo: number;
  detune: number;
}

export function audioParamsOf(def: SfxDef): AudioParams {
  return {
    wave: def.wave, slide: def.slide, gain: def.gain, noise: def.noise,
    notes: [...(def.notes ?? [0])], pan: def.pan, echo: def.echo,
    detune: def.detune,
  };
}

function sfx(
  id: string, cs: string, en: string, kind: string,
  wave: OscillatorType, freq: number, slide: number, dur: number,
  gain: number, noise: number, priority: number, throttleMs: number,
  descCs: string, descEn: string, notes?: number[],
): SfxDef {
  // Výchozí prostorový podpis (1.0.2): combo, ultimátka a prestige
  // vrstvy nesou skutečný echo delay, těžké zásahy mírně duckují hudbu
  // v enginu a každé přehrání dostane malou detune variantu.
  const echo = id === "sfx-combo-up" || id === "sfx-ult" ||
    id === "sfx-prestige" || id === "sfx-eclipse" || id === "sfx-daybreak" ||
    id === "sfx-echo-attack" ? 0.55 : 0;
  const pan = id.startsWith("sfx-enemy") || id.startsWith("sfx-boss") ? 0.35
    : id.startsWith("sfx-weapon") || id.startsWith("sfx-ability") ? -0.18 : 0;
  return {
    id, cs, en, kind, wave, freq, slide, dur, gain, noise, priority,
    throttleMs, descCs, descEn, notes, pan, echo, detune: 28,
  };
}

const SIGNATURE_WAVES: OscillatorType[] = ["triangle", "square", "sine", "sawtooth"];
const SIGNATURE_NOTES = [
  [0, 4, 9], [0, 7, 12], [0, 3, 10], [0, 5, 12], [0, -4, 7], [0, 9, 16],
];
function signatureSfx(
  id: string, cs: string, en: string, kind: string, seed: number,
  baseFreq: number, pan: number, echo: number,
): SfxDef {
  const wave = SIGNATURE_WAVES[Math.abs(seed) % SIGNATURE_WAVES.length] ?? "triangle";
  const notes = SIGNATURE_NOTES[Math.abs(seed * 7) % SIGNATURE_NOTES.length] ?? [0, 7];
  return {
    id, cs, en, kind, wave,
    freq: Math.round(baseFreq * Math.pow(2, ((Math.abs(seed) % 9) - 4) / 12)),
    slide: seed % 3 === 0 ? 0.62 : seed % 3 === 1 ? 1.42 : 0.94,
    dur: 0.16 + (Math.abs(seed) % 5) * 0.035,
    gain: 0.11, noise: 0.12 + (Math.abs(seed) % 4) * 0.11,
    notes: [...notes], priority: 4, throttleMs: 85,
    descCs: "Parametrický zvukový podpis prvku: vlastní vlna, intervaly, stereo pozice, ozvěna a detune varianty. Frekvence a trvání jdou přepsat v editoru.",
    descEn: "Parametric sound signature for this element: its own wave, intervals, stereo position, echo and detune variants. Frequency and duration are editable in the editor.",
    pan, echo, detune: 42,
  };
}

export const SFX_DEFS: SfxDef[] = [
  // ---- UI ----
  sfx("sfx-ui-click", "UI: klepnutí", "UI: click", "icon:hand", "triangle", 720, 1.25, 0.06, 0.10, 0.05, 1, 45,
    "Krátké klepnutí na tlačítko.", "Short button tap."),
  sfx("sfx-ui-open", "UI: otevření panelu", "UI: open panel", "icon:album", "triangle", 440, 1.5, 0.12, 0.12, 0, 2, 80,
    "Otevření herního okna.", "Opening a game window.", [0, 7]),
  sfx("sfx-ui-close", "UI: zavření panelu", "UI: close panel", "icon:more", "triangle", 660, 0.67, 0.10, 0.10, 0, 2, 80,
    "Zavření herního okna.", "Closing a game window.", [0, -5]),
  sfx("sfx-ui-error", "UI: nelze / nedostatek", "UI: cannot / not enough", "icon:target", "square", 196, 0.8, 0.16, 0.10, 0, 3, 160,
    "Akce nejde provést (nedostatek měny, plná družina…).", "The action cannot be done (not enough currency, full party…).", [0, 0]),
  sfx("sfx-ui-buy", "UI: nákup", "UI: purchase", "currency:gold", "triangle", 880, 1.5, 0.18, 0.16, 0.08, 3, 90,
    "Cinknutí mincí při nákupu.", "Coin chime on purchase.", [0, 4, 7, 12]),
  sfx("sfx-ui-equip", "UI: nasazení předmětu", "UI: equip item", "item:armor", "triangle", 520, 1.33, 0.14, 0.14, 0.25, 3, 90,
    "Kovové cvaknutí nasazené výbavy.", "Metallic click of equipped gear.", [0, 5]),
  sfx("sfx-ui-salvage", "UI: rozebrání na prach", "UI: salvage to dust", "currency:dust", "sawtooth", 900, 0.35, 0.22, 0.10, 0.7, 3, 90,
    "Rozpad předmětu na prach.", "An item crumbling into dust."),
  sfx("sfx-ui-upgrade", "UI: vylepšení", "UI: upgrade", "icon:sword", "triangle", 587, 1.5, 0.24, 0.16, 0.1, 3, 90,
    "Úspěšné vylepšení (+1, talent, uzel…).", "Successful upgrade (+1, talent, node…).", [0, 4, 7]),
  sfx("sfx-ui-locked", "UI: zamčený prvek", "UI: locked element", "icon:tower", "square", 262, 0.94, 0.14, 0.09, 0.15, 2, 140,
    "Klepnutí na zámek.", "Tapping a lock.", [0, -2]),

  // ---- Klepání a combo ----
  sfx("sfx-tap", "Klepnutí na nepřítele", "Tap on enemy", "icon:hand", "square", 700, 0.9, 0.05, 0.10, 0.3, 2, 40,
    "Obyčejné klepnutí mimo rytmus.", "A plain tap off the rhythm."),
  sfx("sfx-combo-up", "Povýšení comba", "Combo level up", "fx:fx-combo", "triangle", 1180, 1.5, 0.14, 0.16, 0.05, 4, 60,
    "Combo bar je plný – clicker poškození stoupá na další násobič.", "The combo bar is full – clicker damage rises to the next multiplier.", [0, 12]),
  sfx("sfx-crit", "Kritický zásah", "Critical hit", "fx:fx-crit", "square", 1320, 0.6, 0.12, 0.14, 0.45, 4, 70,
    "Ostrý kritický zásah.", "A sharp critical hit."),

  // ---- Zbraně (každý druh vlastní zvuk útoku) ----
  sfx("sfx-weapon-sword", "Útok: meč", "Attack: sword", "item:weapon:0:epic", "sawtooth", 1500, 0.4, 0.16, 0.11, 0.75, 3, 90,
    "Obloukový sek meče.", "The sword's arc slash."),
  sfx("sfx-weapon-axe", "Útok: sekera", "Attack: axe", "item:weapon:1:epic", "sawtooth", 700, 0.35, 0.22, 0.15, 0.8, 3, 90,
    "Těžké štípnutí sekery.", "The axe's heavy cleave."),
  sfx("sfx-weapon-staff", "Útok: hůl", "Attack: staff", "item:weapon:2:epic", "sine", 880, 1.8, 0.30, 0.14, 0.08, 3, 90,
    "Arkánní projektil hole.", "The staff's arcane projectile.", [0, 7, 12]),
  sfx("sfx-weapon-bow", "Útok: luk", "Attack: bow", "item:weapon:3:epic", "triangle", 1900, 0.55, 0.14, 0.11, 0.55, 3, 90,
    "Tětiva a průrazný šíp.", "Bowstring and a piercing arrow."),
  sfx("sfx-weapon-dagger", "Útok: dýka", "Attack: dagger", "item:weapon:4:epic", "square", 1700, 0.7, 0.09, 0.10, 0.5, 3, 70,
    "Rychlé dvojité bodnutí dýky.", "The dagger's fast double stab.", [0, 3]),
  sfx("sfx-weapon-hammer", "Útok: kladivo", "Attack: hammer", "item:weapon:5:epic", "sine", 160, 0.45, 0.34, 0.22, 0.65, 4, 110,
    "Plošný otřes kladiva.", "The hammer's area shockwave."),
  sfx("sfx-echo-attack", "Útok ozvěny", "Echo attack", "icon:echoes", "sine", 990, 0.8, 0.18, 0.06, 0.05, 1, 140,
    "Tichý průhledný útok ozvěny.", "An echo's quiet translucent attack.", [0, -12]),
  sfx("sfx-pet-attack", "Útok mazlíčka", "Pet attack", "icon:pet", "triangle", 1040, 1.3, 0.10, 0.08, 0.2, 2, 120,
    "Kousnutí / škrábnutí mazlíčka.", "Your pet's bite or scratch.", [0, 5]),

  // ---- Schopnosti ----
  sfx("sfx-ability", "Schopnost", "Ability cast", "fx:fx-knight-ab0", "triangle", 660, 1.4, 0.20, 0.14, 0.12, 4, 80,
    "Seslání schopnosti; výška roste s pořadím schopnosti.", "Casting an ability; pitch rises with the ability's slot.", [0, 4, 9]),
  sfx("sfx-ability-heal", "Schopnost: léčení", "Ability: heal", "icon:heart", "sine", 784, 1.25, 0.32, 0.13, 0, 4, 120,
    "Léčivá schopnost.", "A healing ability.", [0, 4, 7, 12]),
  sfx("sfx-ult", "Ultimátka", "Ultimate", "fx:fx-combo", "sawtooth", 220, 2.2, 0.55, 0.20, 0.35, 6, 200,
    "Ultimátka třídy po cooldownu.", "The class ultimate after its cooldown.", [0, 7, 12, 19]),

  // ---- Nepřítel a hrdina ----
  sfx("sfx-enemy-attack", "Útok nepřítele", "Enemy attack", "enemy:slime", "sawtooth", 320, 0.6, 0.16, 0.08, 0.4, 2, 130,
    "Zásah nepřítele do družiny.", "An enemy hitting the party."),
  sfx("sfx-enemy-death", "Smrt nepřítele", "Enemy death", "fx:fx-death", "sawtooth", 240, 0.4, 0.18, 0.11, 0.5, 3, 80,
    "Nepřítel padá.", "An enemy falls."),
  sfx("sfx-boss-death", "Smrt bosse", "Boss death", "boss:0", "sawtooth", 180, 0.3, 0.60, 0.20, 0.6, 6, 200,
    "Boss zóny / věže poražen.", "A zone / tower boss defeated.", [0, -5, -12]),
  sfx("sfx-hero-hurt", "Hrdina zraněn", "Hero hurt", "icon:heart", "square", 392, 0.75, 0.12, 0.10, 0.2, 3, 160,
    "Hrdina dostal zásah.", "The hero took a hit."),
  sfx("sfx-hero-death", "Smrt hrdiny", "Hero death", "icon:hero", "sawtooth", 330, 0.35, 0.70, 0.18, 0.3, 6, 250,
    "Hrdina padl.", "The hero fell.", [0, -4, -9, -12]),

  // ---- Loot a odměny (rarita = výška tónu) ----
  sfx("sfx-loot", "Loot", "Loot drop", "item:ring", "triangle", 1040, 1.33, 0.16, 0.13, 0.05, 4, 90,
    "Padl loot; vzácnější rarita zní výš.", "Loot dropped; rarer loot sounds higher.", [0, 7]),
  sfx("sfx-loot-legendary", "Loot: legendární / ozvěnový", "Loot: legendary / echo", "icon:legendary", "triangle", 880, 1.5, 0.45, 0.17, 0.05, 6, 150,
    "Legendární nebo ozvěnový předmět.", "A legendary or echo item.", [0, 4, 7, 12, 16]),
  sfx("sfx-gem-socket", "Zasazení gemu / kombinace", "Gem socketed / combo", "gem:opal", "sine", 1318, 1.25, 0.28, 0.14, 0, 5, 120,
    "Gem zapadl do patice, nová kombinace objevena.", "A gem clicks into the socket; a new combo discovered.", [0, 7, 12]),
  sfx("sfx-gem-merge", "Sloučení gemů", "Gem merge", "gem:ruby", "sine", 988, 1.5, 0.30, 0.14, 0.05, 5, 120,
    "Tři gemy se sloučily do vyššího stupně.", "Three gems merged into a higher tier.", [0, 4, 7, 12]),
  sfx("sfx-weapon-evolve", "Evoluce zbraně", "Weapon evolution", "fx:fx-weapon-evolve", "triangle", 523, 2, 0.50, 0.17, 0.15, 6, 200,
    "Zbraň evolvovala do nové formy.", "Your weapon evolved into a new form.", [0, 7, 12, 24]),
  sfx("sfx-egg", "Vejce mazlíčka", "Pet egg", "icon:egg", "triangle", 1175, 1.2, 0.22, 0.13, 0.1, 5, 150,
    "Nalezeno / vylíhnuto vejce mazlíčka.", "A pet egg found / hatched.", [0, 4, 9]),

  // ---- Postup a prestige ----
  sfx("sfx-level-up", "Nová úroveň", "Level up", "icon:hero", "triangle", 659, 1.5, 0.35, 0.16, 0, 5, 150,
    "Hrdina postoupil na novou úroveň.", "The hero gained a level.", [0, 4, 7, 12]),
  sfx("sfx-unlock", "Nové odemčení", "New unlock", "icon:album", "triangle", 880, 1.33, 0.35, 0.16, 0, 5, 150,
    "Popup nového odemčeného prvku.", "A newly unlocked element popup.", [0, 5, 9, 12]),
  sfx("sfx-achievement", "Achievement / titul", "Achievement / title", "icon:trophy", "triangle", 784, 1.33, 0.40, 0.16, 0, 5, 150,
    "Achievement nebo nový titul.", "An achievement or a new title.", [0, 4, 7, 12, 16]),
  sfx("sfx-prestige", "Prestige", "Prestige", "icon:prestige", "sine", 440, 2, 0.80, 0.18, 0.1, 7, 250,
    "Prestige běh – nová ozvěna se rodí.", "A prestige run – a new echo is born.", [0, 7, 12, 19, 24]),
  sfx("sfx-eclipse", "Zatmění", "Eclipse", "icon:eclipse", "sine", 330, 0.5, 0.90, 0.18, 0.15, 7, 250,
    "Druhá prestige vrstva: Zatmění.", "The second prestige layer: Eclipse.", [12, 7, 3, 0, -12]),
  sfx("sfx-daybreak", "Rozbřesk", "Daybreak", "icon:dawn", "triangle", 523, 2, 0.90, 0.18, 0.05, 7, 250,
    "Třetí prestige vrstva: Rozbřesk.", "The third prestige layer: Daybreak.", [0, 4, 7, 12, 16, 19]),
  sfx("sfx-expedition", "Expedice se vrátila", "Expedition returned", "icon:expedition", "triangle", 1040, 1.25, 0.30, 0.14, 0, 5, 180,
    "Expedice ozvěn je zpět, odměna čeká.", "An echo expedition is back; the reward waits.", [0, 7, 12]),
  sfx("sfx-challenge-win", "Výzva / patro splněno", "Challenge / floor cleared", "icon:challenge", "triangle", 659, 1.5, 0.45, 0.16, 0.05, 6, 180,
    "Výzva ozvěn nebo patro věže dobyto.", "An echo challenge or tower floor cleared.", [0, 4, 7, 12]),

  // ---- Dopad a ozvěna (1.0.2): oddělený cast, let, dopad a cue ----
  sfx("sfx-cast", "Seslání / nápřah", "Cast / windup", "fx:fx-cast", "sine", 520, 1.65, 0.24, 0.07, 0.04, 3, 70,
    "Krátké nabíjení před letem útoku; dopad zní zvlášť.", "A short charge before the attack travels; impact sounds separately.", [0, 7]),
  sfx("sfx-travel", "Let projektilu / vlny", "Projectile / wave travel", "fx:fx-tap", "triangle", 980, 0.72, 0.22, 0.055, 0.38, 2, 70,
    "Švih letícího efektu se stereem podle směru.", "The whoosh of a travelling effect, panned by direction."),
  sfx("sfx-impact", "Dopad zásahu", "Hit impact", "fx:fx-hit", "square", 360, 0.55, 0.11, 0.10, 0.55, 4, 55,
    "Krátký dopad synchronizovaný s poškozením, číslem a částicemi.", "A short impact synchronized with damage, the number and particles."),
  sfx("sfx-telegraph", "Telegraf těžkého útoku", "Heavy attack telegraph", "fx:fx-telegraph", "square", 196, 1.5, 0.34, 0.12, 0.08, 6, 220,
    "Varovné cue elity nebo bosse před těžkým zásahem.", "An elite or boss warning cue before a heavy hit.", [0, 0, 7]),
  sfx("sfx-boss-intro", "Představení bosse", "Boss intro", "fx:fx-boss-intro", "sawtooth", 147, 1.5, 0.85, 0.17, 0.18, 7, 300,
    "Krátký nástup bosse s ozvěnou.", "A short boss entrance with echo.", [0, 3, 7, 12]),
  sfx("sfx-low-hp", "Nízké životy hrdiny", "Hero low health", "fx:fx-low-hp", "sine", 220, 0.82, 0.42, 0.12, 0, 6, 900,
    "Tepové varování při poklesu pod 30 % životů.", "A heartbeat warning when health drops below 30%.", [0, 0]),
  sfx("sfx-loot-fly", "Loot letí do HUD", "Loot flies to HUD", "fx:fx-loot-beam", "triangle", 1175, 1.5, 0.28, 0.09, 0.03, 4, 120,
    "Krátký let lootu nebo zlata k HUD.", "A short flight of loot or gold toward the HUD.", [0, 12]),

  // Parametrické podpisy schopností: každá třída i slot zní jinak.
  ...([
    ["knight", "Rytíř", "Knight"], ["hunter", "Lovec", "Hunter"],
    ["mage", "Mág", "Mage"], ["cleric", "Klerik", "Cleric"],
    ["rogue", "Zloděj", "Rogue"], ["necromancer", "Nekromant", "Necromancer"],
    ["paladin", "Paladin", "Paladin"], ["warlock", "Černokněžník", "Warlock"],
    ["bard", "Bard", "Bard"], ["dawnwarden", "Strážce úsvitu", "Dawn Warden"],
    ["sunseer", "Prorok rozbřesku", "Daybreak Prophet"],
  ] as const).flatMap(([cls, cs, en], ci) =>
    Array.from({ length: 4 }, (_, i) => signatureSfx(
      `sfx-ability-${cls}-ab${i}`,
      `Schopnost: ${cs} ${i + 1}`, `Ability: ${en} ${i + 1}`,
      `fx:fx-${cls}-ab${i}`, ci * 11 + i * 5 + 3, 520 + i * 95, -0.28 + i * 0.1,
      i === 3 ? 0.42 : 0.16))),
  // Archetypy nepřátel, bossové zón i věže.
  ...([
    ["slime", "Slizoun", "Slime"], ["beast", "Šelma", "Beast"],
    ["skeleton", "Kostlivec", "Skeleton"], ["imp", "Skřet", "Imp"],
    ["golem", "Golem", "Golem"], ["spider", "Pavouk", "Spider"],
    ["ghost", "Duch", "Ghost"], ["mushroom", "Houbák", "Shroom"],
  ] as const).map(([arch, cs, en], i) => signatureSfx(
    `sfx-enemy-${arch}`, `Nepřítel: ${cs}`, `Enemy: ${en}`,
    `fx:fx-enemy-${arch}`, 101 + i * 13, 300, 0.42, arch === "ghost" ? 0.5 : 0.08)),
  ...Array.from({ length: 12 }, (_, i) => signatureSfx(
    `sfx-boss-z${i + 1}`, `Boss zóny ${i + 1}`, `Zone ${i + 1} boss`,
    `fx:fx-boss-z${i + 1}`, 211 + i * 17, 190, 0.45, 0.34)),
  ...Array.from({ length: 8 }, (_, i) => signatureSfx(
    `sfx-tower-boss-${i}`, `Boss věže ${i + 1}`, `Tower boss ${i + 1}`,
    `fx:fx-tower-boss-${i}`, 307 + i * 19, 175, 0.45, 0.48)),
  // Mazlíčci a legendární zbraně.
  ...Array.from({ length: 12 }, (_, i) => signatureSfx(
    `sfx-pet-z${i + 1}`, `Mazlíček zóny ${i + 1}`, `Zone ${i + 1} pet`,
    `fx:fx-pet-z${i + 1}`, 401 + i * 7, 760, -0.38, i === 11 ? 0.5 : 0.12)),
  ...([
    ["leg-dawnblade", "Rozbřesk – čepel prvního světla", "Daybreak – Blade of First Light"],
    ["leg-echobow", "Sborový luk", "Choir Bow"],
    ["leg-stormhammer", "Kladivo comba", "Hammer of Combo"],
    ["leg-factionblade", "Čepel dvanácti praporů", "Blade of Twelve Banners"],
    ["leg-voyagestaff", "Hůl poutníka ozvěn", "Staff of the Echo Wanderer"],
    ["leg-eclipsedagger", "Dýka zatmění", "Eclipse Dagger"],
  ] as const).map(([id, cs, en], i) => signatureSfx(
    `sfx-${id}`, `Legendární zbraň: ${cs}`, `Legendary weapon: ${en}`,
    `fx:fx-${id}`, 503 + i * 23, 640, -0.22, 0.46)),
];

export const SFX_BY_ID = new Map(SFX_DEFS.map((d) => [d.id, d]));

/** Zvuk útoku podle druhu zbraně (0 meč … 5 kladivo). */
export const WEAPON_SFX_IDS = [
  "sfx-weapon-sword", "sfx-weapon-axe", "sfx-weapon-staff",
  "sfx-weapon-bow", "sfx-weapon-dagger", "sfx-weapon-hammer",
] as const;

export interface MusicDef {
  id: string;
  cs: string;
  en: string;
  descCs: string;
  descEn: string;
  kind: string;
  /** tempo v BPM (editor: hodnota) */
  bpm: number;
  /** základní tón v MIDI (editor: hodnota 2) */
  rootMidi: number;
  /** stupnice v půltónech od základního tónu */
  mode: number[];
  /** kořeny akordů 4 taktů v půltónech od základního tónu */
  chords: number[];
  /** melodie: 32 osminek, stupeň stupnice nebo null = pauza */
  melody: (number | null)[];
  leadWave: OscillatorType;
  /** 0 klidná, 1 střední, 2 bojová (bicí + rychlejší bas) */
  intensity: 0 | 1 | 2;
}

// Původní smyčky složené pro hru: menu, zóna (ladění se posouvá se
// zónou), boss, věž/výzva a rozbřesk (prestige panely).
export const MUSIC_DEFS: MusicDef[] = [
  {
    id: "music-menu", cs: "Hudba: menu a tvorba postavy", en: "Music: menu and character creation",
    descCs: "Klidná smyčka generátoru postavy a výběru třídy.",
    descEn: "A calm loop for the character generator and class pick.",
    kind: "icon:music", bpm: 72, rootMidi: 57,
    mode: [0, 2, 4, 7, 9, 12, 14, 16],
    chords: [0, -3, 5, -5],
    melody: [4, null, 5, null, 4, null, 2, null, 3, null, 4, null, 5, null, 4, null,
      2, null, 3, null, 4, null, 1, null, 0, null, null, null, 1, null, 2, null],
    leadWave: "triangle", intensity: 0,
  },
  {
    id: "music-zone", cs: "Hudba: zóna", en: "Music: zone",
    descCs: "Hlavní bojová smyčka arény; každá zóna zní o stupeň výš a o něco rychleji.",
    descEn: "The arena's main battle loop; each zone sounds a step higher and slightly faster.",
    kind: "icon:music", bpm: 96, rootMidi: 50,
    mode: [0, 2, 3, 7, 9, 12, 14, 15],
    chords: [0, 0, -4, -2],
    melody: [4, null, 4, 5, null, 4, 2, null, 3, null, 3, 4, null, 2, 1, null,
      4, null, 4, 5, 7, null, 5, 4, 2, null, 1, 2, null, 0, null, null],
    leadWave: "square", intensity: 1,
  },
  {
    id: "music-boss", cs: "Hudba: boss", en: "Music: boss",
    descCs: "Rychlá mollová smyčka bossů zón a denní výzvy.",
    descEn: "A fast minor loop for zone bosses and the daily challenge.",
    kind: "icon:music", bpm: 128, rootMidi: 45,
    mode: [0, 1, 3, 5, 7, 8, 12, 13],
    chords: [0, 0, 1, -2],
    melody: [4, 4, null, 4, 5, null, 4, 3, 4, 4, null, 4, 6, null, 5, 4,
      4, 4, null, 4, 5, null, 7, 6, 5, null, 4, 3, 2, null, 1, null],
    leadWave: "sawtooth", intensity: 2,
  },
  {
    id: "music-tower", cs: "Hudba: Věž ozvěn a výzvy", en: "Music: Echo Tower and challenges",
    descCs: "Ozvěnová smyčka Síní ozvěn – věž i výzvy ozvěn.",
    descEn: "The echoing loop of the Halls of Echoes – tower and echo challenges.",
    kind: "icon:music", bpm: 104, rootMidi: 48,
    mode: [0, 3, 5, 7, 10, 12, 15, 17],
    chords: [0, -2, 3, -4],
    melody: [5, null, null, 4, null, 5, null, null, 3, null, null, 4, null, 2, null, null,
      5, null, null, 6, null, 5, null, null, 4, null, 3, null, 2, null, 0, null],
    leadWave: "triangle", intensity: 1,
  },
  {
    id: "music-dawn", cs: "Hudba: prestige a Rozbřesk", en: "Music: prestige and Daybreak",
    descCs: "Světlá smyčka panelů prestige, Zatmění a Rozbřesku.",
    descEn: "A bright loop for the prestige, Eclipse and Daybreak panels.",
    kind: "icon:music", bpm: 84, rootMidi: 53,
    mode: [0, 2, 4, 7, 9, 12, 14, 16],
    chords: [0, 5, -3, 7],
    melody: [0, null, 2, null, 4, null, 5, null, 4, null, 2, null, 1, null, 2, null,
      0, null, 2, null, 4, null, 7, null, 5, null, 4, 2, 1, null, 0, null],
    leadWave: "triangle", intensity: 0,
  },
];

export const MUSIC_BY_ID = new Map(MUSIC_DEFS.map((d) => [d.id, d]));
