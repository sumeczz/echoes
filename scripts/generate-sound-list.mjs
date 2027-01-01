// Vygeneruje release/zvuky/SEZNAM-ZVUKU.md: seznam VŠECH zvuků hry
// (SFX + hudba + ambient) z client/src/game/audio-defs.ts, včetně
// míst použití v kódu a anglického promptu pro AI generátor zvuku
// pro každý zvuk. Použití: bun scripts/generate-sound-list.mjs
import { mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { MUSIC_DEFS, SFX_DEFS } from "../client/src/game/audio-defs.ts";
import { GAME_VERSION } from "../client/src/game/version.ts";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const srcDir = join(root, "client", "src");

// Kde se zvuk v kódu spouští (soubory + počet volání mimo definice).
const codeFiles = [];
const walk = (dir) => {
  for (const name of readdirSync(dir, { withFileTypes: true })) {
    const p = join(dir, name.name);
    if (name.isDirectory()) walk(p);
    else if (/\.(ts|tsx)$/.test(name.name)) codeFiles.push(p);
  }
};
walk(srcDir);
const code = codeFiles
  .filter((p) => !p.endsWith("audio-defs.ts"))
  .map((p) => ({ rel: p.slice(root.length + 1), text: readFileSync(p, "utf8") }));
const usageOf = (id) => {
  const hits = [];
  for (const f of code) {
    const n = f.text.split(`"${id}"`).length - 1;
    if (n > 0) hits.push(`${f.rel} (${n}×)`);
  }
  return hits;
};

const CATEGORIES = [
  ["sfx-ui-", "UI a ovládání"],
  ["sfx-weapon-", "Zbraně (útok podle druhu zbraně)"],
  ["sfx-ability-", "Schopnosti a elementy"],
  ["sfx-enemy-", "Nepřátelé"],
  ["sfx-boss-", "Bossové"],
  ["sfx-echo-", "Ozvěny"],
  ["sfx-pet-", "Mazlíčci"],
  ["sfx-loot", "Loot a odměny"],
  ["sfx-gem", "Gemy"],
  ["sfx-combo", "Combo a klikání"],
  ["sfx-ult", "Ultimátka"],
  ["sfx-level", "Level-up"],
  ["sfx-prestige", "Prestige vrstvy"],
  ["sfx-eclipse", "Prestige vrstvy"],
  ["sfx-daybreak", "Prestige vrstvy"],
];
const categoryOf = (id) => {
  for (const [prefix, name] of CATEGORIES) if (id.startsWith(prefix)) return name;
  return "Boj a ostatní";
};

const waveWord = {
  sine: "soft sine tone", triangle: "warm triangle-wave chiptune tone",
  square: "bright square-wave chiptune tone", sawtooth: "gritty sawtooth chiptune tone",
};
const sfxPrompt = (d) => {
  const noise = d.noise >= 0.5 ? "with a strong noise burst (whoosh/impact)"
    : d.noise >= 0.2 ? "with a light noise layer"
    : "clean, almost no noise";
  const slide = d.slide > 1.15 ? "pitch rising" : d.slide < 0.85 ? "pitch falling" : "steady pitch";
  const notes = d.notes && d.notes.length > 1
    ? `, a quick ${d.notes.length}-note arpeggio (${d.notes.join(", ")} semitones)` : "";
  const echo = d.echo > 0 ? ", with a short magical echo tail" : "";
  return `Pixel-fantasy RPG sound effect, ${d.en.replace(/^[^:]+:\s*/, "").toLowerCase()}: ${d.descEn} ` +
    `Retro chiptune character, ${waveWord[d.wave] ?? d.wave} around ${d.freq} Hz, ${slide}${notes}, ${noise}${echo}. ` +
    `Duration ${d.dur.toFixed(2)} s, one-shot, no loop, no voice, no music. ` +
    `Export: WAV 44.1 kHz, 16-bit, mono, trimmed, peak -3 dBFS.`;
};
const musicPrompt = (d) => {
  const mood = d.intensity === 0 ? "calm and gentle" : d.intensity === 1 ? "driving but not aggressive" : "intense and urgent";
  return `Seamless loopable pixel-fantasy RPG music track, ${d.en.replace(/^Music:\s*/, "").toLowerCase()}: ${d.descEn} ` +
    `${mood}, ${d.bpm} BPM, chiptune lead (${d.leadWave} wave) over soft bass and light percussion, ` +
    `dark nocturne fantasy mood with warm gold accents, no vocals. ` +
    `Duration 30-60 s, perfect loop (loop: yes), no fade in/out. Export: WAV or OGG 44.1 kHz stereo, peak -6 dBFS.`;
};

const lines = [];
lines.push(`# Seznam zvuků hry – Ozvěny pixelového království (Nocturne Relics ${GAME_VERSION})`);
lines.push("");
lines.push("Všechny zvuky, které hra skutečně používá: zvukové efekty (SFX), hudba a ambient.");
lines.push("U každého zvuku je název/ID, kde se používá, spouštěč, současný zdroj, délka");
lines.push("a anglický prompt pro AI generátor zvuku (nový zvuk ve stejném duchu).");
lines.push("");
lines.push("**Současný zdroj všech zvuků:** žádný externí soubor – vše se syntetizuje");
lines.push("v prohlížeči přes WebAudio (`client/src/game/audio.ts` + definice");
lines.push("`client/src/game/audio-defs.ts`), takže balíček pro itch.io hraje i offline.");
lines.push("Parametry (frekvence, délka, vlna…) jdou přepsat v herním editoru");
lines.push("(kategorie Zvukové efekty / Hudba). Nově vygenerované soubory by se");
lines.push("zapojily jako náhrada syntézy pod stejným ID.");
lines.push("");
lines.push(`Celkem: **${SFX_DEFS.length} SFX** + **${MUSIC_DEFS.length} hudebních smyček** + **1 ambientní vrstva zóny**.`);
lines.push("");
lines.push("## Přehled SFX");
lines.push("");
lines.push("| ID | Název | Kategorie | Délka | Spouštěč (popis) |");
lines.push("|---|---|---|---|---|");
for (const d of SFX_DEFS) {
  lines.push(`| \`${d.id}\` | ${d.cs} | ${categoryOf(d.id)} | ${d.dur.toFixed(2)} s | ${d.descCs} |`);
}
lines.push("");
lines.push("## SFX – detail a prompty");
const byCat = new Map();
for (const d of SFX_DEFS) {
  const c = categoryOf(d.id);
  if (!byCat.has(c)) byCat.set(c, []);
  byCat.get(c).push(d);
}
for (const [cat, defs] of byCat) {
  lines.push("");
  lines.push(`### ${cat}`);
  for (const d of defs) {
    const usage = usageOf(d.id);
    lines.push("");
    lines.push(`#### \`${d.id}\` – ${d.cs} / ${d.en}`);
    lines.push("");
    lines.push(`- **Kde se používá:** ${usage.length ? usage.join(", ") : "přes katalog/editor (dynamické ID z dat prvku)"}`);
    lines.push(`- **Spouštěč:** ${d.descCs}`);
    lines.push(`- **Současný zdroj:** WebAudio syntéza – vlna ${d.wave}, základní frekvence ${d.freq} Hz, skluz ×${d.slide}, šum ${Math.round(d.noise * 100)} %${d.notes ? `, arpeggio ${d.notes.join("/")}` : ""}, stereo pan ${d.pan}, echo ${d.echo}, throttle ${d.throttleMs} ms`);
    lines.push(`- **Délka:** ${d.dur.toFixed(2)} s, loop: ne`);
    lines.push(`- **Prompt pro generátor:**`);
    lines.push("");
    lines.push("```text");
    lines.push(sfxPrompt(d));
    lines.push("```");
  }
}
lines.push("");
lines.push("## Hudba – smyčky");
for (const d of MUSIC_DEFS) {
  const usage = usageOf(d.id);
  lines.push("");
  lines.push(`### \`${d.id}\` – ${d.cs} / ${d.en}`);
  lines.push("");
  lines.push(`- **Kde se používá:** ${usage.length ? usage.join(", ") : "řízeno stavem hry v audio enginu"}`);
  lines.push(`- **Spouštěč:** ${d.descCs}`);
  lines.push(`- **Současný zdroj:** WebAudio syntéza – tempo ${d.bpm} BPM, základní tón MIDI ${d.rootMidi}, stupnice ${d.mode.join("/")}, akordy ${d.chords.join("/")}, lead vlna ${d.leadWave}, intenzita ${d.intensity}/2`);
  lines.push(`- **Délka:** smyčka 4 takty (~${(240 / d.bpm).toFixed(1)} s), loop: ano`);
  lines.push(`- **Prompt pro generátor:**`);
  lines.push("");
  lines.push("```text");
  lines.push(musicPrompt(d));
  lines.push("```");
}
lines.push("");
lines.push("## Ambient zóny");
lines.push("");
lines.push("### `ambient-zone` – Ambient arény podle zóny");
lines.push("");
lines.push("- **Kde se používá:** `client/src/game/audio.ts` (setAmbient), přepíná se se zónou a bossem");
lines.push("- **Spouštěč:** běží pod hudbou v aréně, ladění a barva se mění podle aktuální zóny (1–12), u bosse zhoustne");
lines.push("- **Současný zdroj:** WebAudio syntéza – filtrovaný šum + pomalé tóny, gain podle nastavení ambientu");
lines.push("- **Délka:** průběžná vrstva, loop: ano");
lines.push("- **Prompt pro generátor:**");
lines.push("");
lines.push("```text");
lines.push("Seamless loopable dark pixel-fantasy ambient bed for a night arena: soft wind, distant crickets, " +
  "very low warm pad tones and occasional faint echoing chimes, no melody, no rhythm, no voices. " +
  "Duration 60 s, perfect loop (loop: yes). Export: WAV or OGG 44.1 kHz stereo, peak -12 dBFS, " +
  "quiet enough to sit under music and combat sounds.");
lines.push("```");
lines.push("");
lines.push("## Návrhy chybějících zvuků");
lines.push("");
lines.push("Zvuky, které hra zatím nemá a hodily by se (každý s promptem):");
lines.push("");
const missing = [
  ["sfx-rotate-hint", "Nápověda otočení na šířku (portrait overlay)",
    "Gentle pixel-fantasy UI chime suggesting rotation: two soft triangle notes rising a fourth with a tiny whoosh, friendly and calm. Duration 0.35 s, one-shot, no loop, no voice. Export: WAV 44.1 kHz mono, peak -3 dBFS."],
  ["sfx-bag-category", "Přepnutí kategorie v batohu",
    "Short pixel-fantasy inventory tab switch: soft leather-and-parchment rustle with a tiny wooden click. Duration 0.12 s, one-shot, no loop. Export: WAV 44.1 kHz mono, peak -3 dBFS."],
  ["sfx-currency-pickup", "Sebrání měny do HUD (letící loot)",
    "Bright pixel-fantasy coin pickup sparkle: quick ascending arpeggio of three sine notes with a metallic glint, cheerful. Duration 0.25 s, one-shot, no loop. Export: WAV 44.1 kHz mono, peak -3 dBFS."],
  ["sfx-egg-hatch", "Vylíhnutí mazlíčka z vejce",
    "Pixel-fantasy egg hatching: soft shell cracks, then a warm magical pop and a cute tiny chirp, wonder and reward. Duration 0.8 s, one-shot, no loop, no voice. Export: WAV 44.1 kHz mono, peak -3 dBFS."],
  ["sfx-tower-enter", "Vstup do Věže ozvěn",
    "Dark pixel-fantasy tower entrance: deep stone door rumble with an echoing bell tone and cold wind gust. Duration 1.2 s, one-shot, no loop. Export: WAV 44.1 kHz stereo, peak -3 dBFS."],
  ["sfx-daily-win", "Výhra denní výzvy",
    "Triumphant pixel-fantasy fanfare sting: chiptune brass-like arpeggio rising to a shining major chord with sparkle tail. Duration 1.0 s, one-shot, no loop. Export: WAV 44.1 kHz stereo, peak -3 dBFS."],
  ["ambient-boss-heartbeat", "Tlukot srdce při nízkém HP hrdiny",
    "Subtle low heartbeat loop for low-health tension: deep soft thump-thump at 55 BPM, felt more than heard, no melody. Duration 4 s, perfect loop (loop: yes). Export: WAV 44.1 kHz mono, peak -9 dBFS."],
  ["music-shop", "Hudba obchodu a kovárny",
    "Seamless loopable cozy pixel-fantasy shop music: warm plucked chiptune melody, soft bass, gentle 84 BPM, friendly merchant mood, no vocals. Duration 30-60 s, perfect loop (loop: yes). Export: WAV or OGG 44.1 kHz stereo, peak -6 dBFS."],
];
for (const [id, name, prompt] of missing) {
  lines.push(`### \`${id}\` – ${name} (návrh)`);
  lines.push("");
  lines.push("```text");
  lines.push(prompt);
  lines.push("```");
  lines.push("");
}
lines.push("---");
lines.push("");
lines.push(`Vygenerováno skriptem \`scripts/generate-sound-list.mjs\` z definic hry ${GAME_VERSION} – po přidání zvuku do audio-defs.ts stačí skript spustit znovu.`);
lines.push("");

const outDir = join(root, "release", "zvuky");
mkdirSync(outDir, { recursive: true });
writeFileSync(join(outDir, "SEZNAM-ZVUKU.md"), lines.join("\n"));
console.log(`SEZNAM-ZVUKU.md: ${SFX_DEFS.length} SFX + ${MUSIC_DEFS.length} hudba + ambient + ${missing.length} návrhů`);
