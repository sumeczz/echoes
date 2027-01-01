// Zvukový engine (1.0.2 Dopad a ozvěna): původní procedurální hudba,
// ambient a SFX přes WebAudio, bez externích souborů (itch.io balíček
// hraje offline).
// - jeden AudioContext, master -> kompresor -> výstup
// - pool hlasů SFX (max 14, priorita + throttling stejných zvuků)
// - stereo pan podle pozice, echo delay pro combo/ultimátku/
//   prestige, detune varianty a ducking hudby při těžkém dopadu
// - hudba: dva busy a skutečný crossfade, dynamické vrstvy podle
//   intenzity boje, ambient zóny, ducking s panelem, pauza při skrytí
// - parametry čte z editorových katalogů (Hudba / Zvukové efekty),
//   vlastní přidané/duplikované zvuky fungují z uložených parametrů
import type { Catalogs } from "./data";
import { MUSIC_BY_ID, SFX_BY_ID, type MusicDef, type SfxDef } from "./audio-defs";

export interface AudioSettings {
  sound: boolean;
  music: boolean;
  musicVolume: number; // 0..1
  sfxVolume: number; // 0..1
  ambient?: boolean;
}

const MAX_VOICES = 14;

interface Voice {
  endsAt: number;
  priority: number;
  stop: () => void;
}

interface MusicBus {
  gain: GainNode;
  timer: ReturnType<typeof setInterval> | null;
  trackId: string;
  trackKey: string;
  step: number;
  nextStepAt: number;
  generation: number;
}

interface EngineState {
  ctx: AudioContext;
  master: GainNode;
  musicBuses: [MusicBus, MusicBus];
  activeMusic: number;
  sfxGain: GainNode;
  echoDelay: DelayNode;
  echoFeedback: GainNode;
  echoReturn: GainNode;
  ambientGain: GainNode;
  ambientFilter: BiquadFilterNode;
  ambientTimer: ReturnType<typeof setInterval> | null;
  ambientZone: number;
  ambientBoss: boolean;
  ambientActive: boolean;
  noiseBuffer: AudioBuffer;
  voices: Voice[];
  lastPlayed: Map<string, number>;
  lastNonUiAt: number;
  previewUntil: number;
  previewWasMusic: boolean;
  settings: AudioSettings;
  duck: boolean;
  duckUntil: number;
  duckTimer: ReturnType<typeof setTimeout> | null;
  musicIntensity: number;
}

let engine: EngineState | null = null;
let visibilityHooked = false;

function hashSeed(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h % 100000);
}

function makeMusicBus(ctx: AudioContext, master: GainNode): MusicBus {
  const gain = ctx.createGain();
  gain.gain.value = 0;
  gain.connect(master);
  return { gain, timer: null, trackId: "", trackKey: "", step: 0, nextStepAt: 0, generation: 0 };
}

function ensure(): EngineState | null {
  if (typeof window === "undefined") return null;
  if (engine) {
    if (engine.ctx.state === "suspended" && !document.hidden) {
      void engine.ctx.resume().catch(() => { /* gesto teprve přijde */ });
    }
    return engine;
  }
  try {
    const AC = window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AC) return null;
    const ctx = new AC();
    const master = ctx.createGain();
    master.gain.value = 0.9;
    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -18;
    comp.ratio.value = 6;
    master.connect(comp).connect(ctx.destination);

    const sfxGain = ctx.createGain();
    sfxGain.gain.value = 0.9;
    sfxGain.connect(master);

    // Echo delay: send z hlasů -> delay -> feedback -> návrat do SFX busu.
    const echoDelay = ctx.createDelay(1);
    echoDelay.delayTime.value = 0.23;
    const echoFeedback = ctx.createGain();
    echoFeedback.gain.value = 0.34;
    const echoFilter = ctx.createBiquadFilter();
    echoFilter.type = "lowpass";
    echoFilter.frequency.value = 2600;
    const echoReturn = ctx.createGain();
    echoReturn.gain.value = 0.5;
    echoDelay.connect(echoFilter).connect(echoFeedback).connect(echoDelay);
    echoFilter.connect(echoReturn).connect(sfxGain);

    // Ambient: filtrovaný šum větru/mlhy s pomalým LFO; konkrétní
    // cvrlikání/kapky/rumble přidává časovač podle zóny a bosse.
    const noiseBuffer = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const data = noiseBuffer.getChannelData(0);
    let brown = 0;
    for (let i = 0; i < data.length; i++) {
      const white = Math.random() * 2 - 1;
      brown = (brown + 0.025 * white) / 1.025;
      data[i] = brown * 3.2;
    }
    const ambientGain = ctx.createGain();
    ambientGain.gain.value = 0;
    const ambientFilter = ctx.createBiquadFilter();
    ambientFilter.type = "lowpass";
    ambientFilter.frequency.value = 520;
    ambientFilter.Q.value = 0.4;
    const ambientSrc = ctx.createBufferSource();
    ambientSrc.buffer = noiseBuffer;
    ambientSrc.loop = true;
    ambientSrc.connect(ambientFilter).connect(ambientGain).connect(master);
    ambientSrc.start();
    const lfo = ctx.createOscillator();
    const lfoGain = ctx.createGain();
    lfo.frequency.value = 0.07;
    lfoGain.gain.value = 150;
    lfo.connect(lfoGain).connect(ambientFilter.frequency);
    lfo.start();

    engine = {
      ctx, master,
      musicBuses: [makeMusicBus(ctx, master), makeMusicBus(ctx, master)],
      activeMusic: 0,
      sfxGain, echoDelay, echoFeedback, echoReturn,
      ambientGain, ambientFilter, ambientTimer: null,
      ambientZone: 1, ambientBoss: false, ambientActive: false,
      noiseBuffer, voices: [], lastPlayed: new Map(), lastNonUiAt: 0,
      previewUntil: 0, previewWasMusic: true,
      settings: { sound: true, music: true, musicVolume: 0.7, sfxVolume: 0.9, ambient: true },
      duck: false, duckUntil: 0, duckTimer: null, musicIntensity: 0,
    };
    if (!visibilityHooked) {
      visibilityHooked = true;
      document.addEventListener("visibilitychange", () => {
        if (!engine) return;
        if (document.hidden) void engine.ctx.suspend().catch(() => { /* ignore */ });
        else void engine.ctx.resume().catch(() => { /* ignore */ });
      });
    }
    return engine;
  } catch {
    return null;
  }
}

/** První gesto hráče odemkne zvuk (prohlížeče jinak AudioContext blokují). */
export function unlockAudio(): void {
  const e = ensure();
  if (e && e.ctx.state === "suspended") void e.ctx.resume().catch(() => { /* ignore */ });
}

function musicTarget(e: EngineState): number {
  if (!e.settings.music) return 0;
  const panelDuck = e.duck ? 0.45 : 1;
  const impactDuck = performance.now() < e.duckUntil ? 0.55 : 1;
  return e.settings.musicVolume * 0.42 * panelDuck * impactDuck;
}

function applyVolumes(e: EngineState, fadeSec = 0.25): void {
  const now = e.ctx.currentTime;
  e.musicBuses.forEach((bus, i) => {
    const target = i === e.activeMusic && bus.trackId ? musicTarget(e) : 0;
    bus.gain.gain.cancelScheduledValues(now);
    bus.gain.gain.setTargetAtTime(Math.max(0.0001, target), now, fadeSec / 3);
  });
  const ambientTarget = e.settings.music && e.settings.ambient !== false && e.ambientActive
    ? e.settings.musicVolume * (e.ambientBoss ? 0.055 : 0.038) * (e.duck ? 0.5 : 1)
    : 0;
  e.ambientGain.gain.cancelScheduledValues(now);
  e.ambientGain.gain.setTargetAtTime(Math.max(0.0001, ambientTarget), now, 0.6);
  e.sfxGain.gain.setTargetAtTime(
    e.settings.sound ? e.settings.sfxVolume : 0, now, 0.03);
}

/** Nastavení z herního stavu (vypnutí + hlasitosti). Volá se při změně. */
export function syncAudioSettings(settings: AudioSettings): void {
  const e = ensure();
  if (!e) return;
  e.settings = { ...settings };
  applyVolumes(e);
  if (!settings.music) stopAllMusic(e, true);
}

function duckMusic(e: EngineState, ms: number): void {
  e.duckUntil = Math.max(e.duckUntil, performance.now() + ms);
  applyVolumes(e, 0.08);
  if (e.duckTimer) clearTimeout(e.duckTimer);
  e.duckTimer = setTimeout(() => {
    if (engine) applyVolumes(engine, 0.35);
  }, ms + 30);
}

function tone(
  e: EngineState, dest: AudioNode, wave: OscillatorType,
  freq: number, slideTo: number, at: number, dur: number, gain: number,
  detuneCents = 0,
): () => void {
  const osc = e.ctx.createOscillator();
  const g = e.ctx.createGain();
  osc.type = wave;
  osc.detune.value = detuneCents;
  osc.frequency.setValueAtTime(Math.max(20, freq), at);
  if (slideTo !== freq) {
    osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), at + dur);
  }
  g.gain.setValueAtTime(0.0001, at);
  g.gain.exponentialRampToValueAtTime(Math.max(0.0002, gain), at + Math.min(0.015, dur * 0.3));
  g.gain.exponentialRampToValueAtTime(0.0001, at + dur);
  osc.connect(g).connect(dest);
  osc.start(at);
  osc.stop(at + dur + 0.05);
  return () => { try { osc.stop(); } catch { /* už dohrál */ } };
}

function noiseHit(
  e: EngineState, dest: AudioNode, at: number, dur: number,
  gain: number, filterFreq: number,
): () => void {
  const src = e.ctx.createBufferSource();
  src.buffer = e.noiseBuffer;
  src.loop = true;
  const filter = e.ctx.createBiquadFilter();
  filter.type = "bandpass";
  filter.frequency.setValueAtTime(filterFreq, at);
  filter.frequency.exponentialRampToValueAtTime(Math.max(80, filterFreq * 0.4), at + dur);
  filter.Q.value = 0.8;
  const g = e.ctx.createGain();
  g.gain.setValueAtTime(gain, at);
  g.gain.exponentialRampToValueAtTime(0.0001, at + dur);
  src.connect(filter).connect(g).connect(dest);
  src.start(at, Math.random() * 0.5);
  src.stop(at + dur + 0.05);
  return () => { try { src.stop(); } catch { /* už dohrál */ } };
}

export interface SfxOpts {
  cats?: Catalogs | null;
  /** násobek výšky tónu (krit, rarita, pořadí schopnosti…) */
  pitchMult?: number;
  gainMult?: number;
  /** editorový náhled hraje i při vypnutém zvuku v nastavení */
  force?: boolean;
  /** stereo pozice -1..1 podle místa v aréně */
  pan?: number;
  /** podíl echo delaye 0..1 */
  echo?: number;
  /** zpoždění startu v sekundách (cast/travel/impact vrstvy) */
  delaySec?: number;
  /** rozptyl ladění v centech; výchozí podle definice zvuku */
  detuneCents?: number;
  /** parametrický podpis prvku (schopnost/archetyp/mazlíček/legenda) */
  signature?: string;
  /** těžký dopad krátce ztlumí hudbu */
  duck?: boolean;
}

/** True, když právě zazněl vlastní (ne UI) zvuk akce – globální UI klik
 * se pak nepřidává podruhé. */
export function recentSfxPlayed(withinMs = 110): boolean {
  return !!engine && performance.now() - engine.lastNonUiAt < withinMs;
}

function resolveSfx(id: string, cats: Catalogs | null | undefined): SfxDef | null {
  const list = cats?.sfx;
  const entry = list?.find((i) => i.id === id);
  if (list && !entry) return null; // smazáno v editoru
  const base = SFX_BY_ID.get(id);
  if (!base && !entry) return null;
  const audio = entry?.audio;
  if (!base && entry) {
    return {
      id, cs: entry.nameCs, en: entry.nameEn,
      descCs: entry.descCs, descEn: entry.descEn, kind: entry.kind,
      wave: audio?.wave ?? "triangle",
      freq: entry.value > 0 ? entry.value : 660,
      slide: audio?.slide ?? 1,
      dur: entry.value2 > 0 ? entry.value2 : 0.18,
      gain: audio?.gain ?? 0.12,
      noise: audio?.noise ?? 0.1,
      notes: audio?.notes ?? [0],
      priority: 4, throttleMs: 80,
      pan: audio?.pan ?? 0, echo: audio?.echo ?? 0,
      detune: audio?.detune ?? 28,
    };
  }
  if (!base) return null;
  return audio ? {
    ...base, wave: audio.wave, slide: audio.slide, gain: audio.gain,
    noise: audio.noise, notes: audio.notes, pan: audio.pan,
    echo: audio.echo, detune: audio.detune,
  } : base;
}

/** Přehraje zvukový efekt podle id z audio-defs / katalogu editoru.
 * Pool hlasů + throttling drží výkon; pan, echo, detune a podpis
 * dávají každému prvku vlastní prostorový charakter. */
export function playSfx(id: string, opts: SfxOpts = {}): void {
  const def = resolveSfx(id, opts.cats);
  if (!def) return;
  const e = ensure();
  if (!e) return;
  if (!opts.force && !e.settings.sound) return;
  const nowMs = performance.now();
  const last = e.lastPlayed.get(id) ?? 0;
  if (nowMs - last < def.throttleMs) return;
  e.lastPlayed.set(id, nowMs);
  if (!id.startsWith("sfx-ui-")) e.lastNonUiAt = nowMs;

  const now = e.ctx.currentTime + Math.max(0, opts.delaySec ?? 0);
  e.voices = e.voices.filter((v) => v.endsAt > e.ctx.currentTime);
  if (e.voices.length >= MAX_VOICES) {
    const weakest = e.voices.reduce((a, b) => (b.priority < a.priority ? b : a));
    if (def.priority <= weakest.priority) return;
    weakest.stop();
    e.voices = e.voices.filter((v) => v !== weakest);
  }

  const entry = opts.cats?.sfx?.find((i) => i.id === id);
  const baseFreq = entry && entry.value > 0 ? entry.value : def.freq;
  const dur = Math.max(0.03, Math.min(2, entry && entry.value2 > 0 ? entry.value2 : def.dur));
  const variant = entry && entry.seed !== hashSeed(id)
    ? Math.pow(2, (((entry.seed % 5) - 2) * 1) / 12)
    : 1;
  const sigHash = opts.signature ? hashSeed(opts.signature) : 0;
  const sigPitch = opts.signature
    ? Math.pow(2, (((sigHash % 9) - 4) / 12))
    : 1;
  const pitch = (opts.pitchMult ?? 1) * variant * sigPitch;
  const gain = def.gain * (opts.gainMult ?? 1);
  const pan = Math.max(-1, Math.min(1,
    opts.pan ?? def.pan + (opts.signature ? ((sigHash % 5) - 2) * 0.06 : 0)));
  const echo = Math.max(0, Math.min(1, opts.echo ?? def.echo));
  const detuneRange = opts.detuneCents ?? def.detune;
  const detune = (Math.random() * 2 - 1) * detuneRange;

  // Hlas: vstup -> stereo panner -> SFX bus (+ echo send).
  const input = e.ctx.createGain();
  input.gain.value = 1;
  let dest: AudioNode = opts.force ? e.master : e.sfxGain;
  if (typeof e.ctx.createStereoPanner === "function") {
    const panner = e.ctx.createStereoPanner();
    panner.pan.value = pan;
    input.connect(panner).connect(dest);
    dest = input;
  } else {
    input.connect(dest);
    dest = input;
  }
  if (echo > 0 && !opts.force) {
    const send = e.ctx.createGain();
    send.gain.value = echo * 0.55;
    input.connect(send).connect(e.echoDelay);
  }

  const stops: (() => void)[] = [];
  const notes = def.notes?.length ? def.notes : [0];
  const noteGap = Math.min(0.09, dur / (notes.length + 1));
  notes.forEach((semi, i) => {
    const at = now + i * noteGap;
    const f = baseFreq * pitch * Math.pow(2, semi / 12);
    stops.push(tone(e, dest, def.wave, f, f * def.slide, at,
      Math.max(0.04, dur - i * noteGap * 0.6), gain, detune + i * 4));
  });
  if (def.noise > 0) {
    stops.push(noiseHit(e, dest, now, dur, gain * def.noise * 0.9,
      Math.min(6000, baseFreq * pitch * 1.6)));
  }
  if (opts.duck || def.priority >= 7) duckMusic(e, Math.round(dur * 1000) + 180);
  e.voices.push({
    endsAt: now + dur + notes.length * noteGap + echo * 0.7,
    priority: def.priority,
    stop: () => stops.forEach((fn) => fn()),
  });
}

// ---------- Ambient zóny ----------
export interface AmbientOpts {
  zone?: number;
  boss?: boolean;
  active?: boolean;
}

/** Živý ambient arény: vítr/mlha + drobné zvuky podle zóny; boss
 * přidá hluboké dunění. Respektuje nastavení hudby a ambientu. */
export function setAmbient(opts: AmbientOpts = {}): void {
  const e = ensure();
  if (!e) return;
  e.ambientZone = Math.max(1, Math.min(12, opts.zone ?? e.ambientZone));
  e.ambientBoss = opts.boss ?? false;
  e.ambientActive = opts.active ?? true;
  const now = e.ctx.currentTime;
  e.ambientFilter.frequency.cancelScheduledValues(now);
  e.ambientFilter.frequency.setTargetAtTime(
    e.ambientBoss ? 240 : 380 + e.ambientZone * 55, now, 0.8);
  applyVolumes(e, 0.8);
  if (!e.ambientTimer) {
    e.ambientTimer = setInterval(() => {
      if (!engine || document.hidden) return;
      const en = engine;
      if (!en.settings.music || en.settings.ambient === false ||
        !en.ambientActive || en.ctx.state !== "running") return;
      if (Math.random() > 0.72) return;
      const at = en.ctx.currentTime + 0.03;
      const pan = Math.random() * 1.4 - 0.7;
      const input = en.ctx.createGain();
      input.gain.value = 1;
      if (typeof en.ctx.createStereoPanner === "function") {
        const panner = en.ctx.createStereoPanner();
        panner.pan.value = pan;
        input.connect(panner).connect(en.master);
      } else input.connect(en.master);
      if (en.ambientBoss) {
        tone(en, input, "sine", 52 + en.ambientZone * 2, 38, at, 0.9,
          en.settings.musicVolume * 0.05);
      } else {
        const scale = [0, 3, 5, 7, 10, 12];
        const semi = scale[Math.floor(Math.random() * scale.length)] ?? 0;
        const freq = 620 * Math.pow(2, (semi + en.ambientZone) / 12);
        tone(en, input, "sine", freq, freq * 1.18, at, 0.16,
          en.settings.musicVolume * 0.018);
        if (Math.random() < 0.45) {
          tone(en, input, "sine", freq * 1.5, freq * 1.34, at + 0.14, 0.12,
            en.settings.musicVolume * 0.012);
        }
      }
    }, 2600);
  }
}

// ---------- Hudba ----------
function midiFreq(midi: number): number {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

interface ResolvedTrack {
  def: MusicDef;
  bpm: number;
  rootMidi: number;
}

function resolveTrack(id: string, cats: Catalogs | null | undefined, zone: number): ResolvedTrack | null {
  const list = cats?.music;
  const entry = list?.find((i) => i.id === id);
  if (list && !entry) return null; // smazáno v editoru
  const def = MUSIC_BY_ID.get(id) ?? MUSIC_BY_ID.get("music-zone");
  if (!def) return null;
  let bpm = entry && entry.value > 0 ? entry.value : def.bpm;
  let rootMidi = entry && entry.value2 > 0 ? entry.value2 : def.rootMidi;
  if (id === "music-zone") {
    rootMidi += Math.min(11, Math.max(0, zone - 1));
    bpm += Math.min(22, Math.max(0, zone - 1) * 2);
  }
  if (entry && entry.seed !== hashSeed(id)) {
    rootMidi += (entry.seed % 5) - 2;
  }
  return { def, bpm: Math.max(40, Math.min(200, bpm)), rootMidi };
}

function scheduleStep(
  e: EngineState, bus: MusicBus, track: ResolvedTrack, step: number, at: number,
): void {
  const { def, rootMidi } = track;
  const stepDur = 60 / track.bpm / 2;
  const bar = Math.floor(step / 8) % 4;
  const chordRoot = rootMidi + (def.chords[bar] ?? 0);
  const inBar = step % 8;
  const dyn = e.musicIntensity; // 0 klid, 1 boj, 2 boss / nízké HP / vysoké combo
  const dest = bus.gain;

  const degree = def.melody[step % def.melody.length];
  if (degree !== null && degree !== undefined) {
    const semi = def.mode[degree % def.mode.length] ?? 0;
    const octave = Math.floor(degree / def.mode.length) * 12;
    tone(e, dest, def.leadWave, midiFreq(rootMidi + 12 + semi + octave),
      midiFreq(rootMidi + 12 + semi + octave), at, stepDur * 1.7,
      def.intensity === 2 || dyn >= 2 ? 0.16 : 0.20);
    if (def.intensity < 2 && step % 2 === 0) {
      tone(e, dest, "sine", midiFreq(rootMidi + semi + octave),
        midiFreq(rootMidi + semi + octave), at + stepDur, stepDur * 1.7, 0.07);
    }
    // dynamická vrstva: tichý arp odraz melodie při intenzivním boji
    if (dyn >= 1 && step % 2 === 1) {
      tone(e, dest, "triangle", midiFreq(rootMidi + 24 + semi + octave),
        midiFreq(rootMidi + 24 + semi + octave), at, stepDur * 0.9, 0.035);
    }
  }

  const bassSteps = def.intensity === 2 || dyn >= 2 ? [0, 2, 4, 6]
    : def.intensity === 1 || dyn >= 1 ? [0, 4] : [0];
  if (bassSteps.includes(inBar)) {
    tone(e, dest, "triangle", midiFreq(chordRoot - 12), midiFreq(chordRoot - 12),
      at, stepDur * (def.intensity === 2 || dyn >= 2 ? 1.8 : 3.4), 0.30);
    if (dyn >= 2 && inBar % 4 === 2) {
      tone(e, dest, "sine", midiFreq(chordRoot), midiFreq(chordRoot),
        at, stepDur * 1.2, 0.10);
    }
  }

  if (inBar === 0 && def.intensity < 2) {
    tone(e, dest, "sine", midiFreq(chordRoot + 7), midiFreq(chordRoot + 7),
      at, stepDur * 8, 0.06);
    tone(e, dest, "sine", midiFreq(chordRoot + 12), midiFreq(chordRoot + 12),
      at, stepDur * 8, 0.045);
  }

  if ((def.intensity >= 1 || dyn >= 1) && inBar % 2 === 0) {
    tone(e, dest, "sine", 130, 45, at, 0.14,
      def.intensity === 2 || dyn >= 2 ? 0.34 : 0.20);
  }
  if ((def.intensity >= 1 || dyn >= 1) && inBar % 2 === 1) {
    noiseHit(e, dest, at, 0.05, def.intensity === 2 || dyn >= 2 ? 0.10 : 0.05, 7000);
  }
  if (dyn >= 2 && (inBar === 2 || inBar === 6)) {
    noiseHit(e, dest, at, 0.09, 0.07, 1800); // snare vrstva bosse
  }
}

function stopBus(e: EngineState, bus: MusicBus, fadeSec = 0): void {
  bus.generation++;
  if (bus.timer) clearInterval(bus.timer);
  bus.timer = null;
  bus.trackId = "";
  bus.trackKey = "";
  const now = e.ctx.currentTime;
  bus.gain.gain.cancelScheduledValues(now);
  bus.gain.gain.setTargetAtTime(0.0001, now, Math.max(0.03, fadeSec / 3));
}

function stopAllMusic(e: EngineState, fade = false): void {
  for (const bus of e.musicBuses) stopBus(e, bus, fade ? 0.5 : 0);
}

function startTrackOnBus(
  e: EngineState, busIndex: number, trackId: string, key: string,
  track: ResolvedTrack, fadeSec: number,
): void {
  const bus = e.musicBuses[busIndex]!;
  stopBus(e, bus, 0);
  const generation = bus.generation;
  bus.trackId = trackId;
  bus.trackKey = key;
  bus.step = 0;
  bus.nextStepAt = e.ctx.currentTime + 0.08;
  e.activeMusic = busIndex;
  // skutečný crossfade: nový bus najíždí, starý dohrává a fadeuje ven
  const now = e.ctx.currentTime;
  bus.gain.gain.cancelScheduledValues(now);
  bus.gain.gain.setValueAtTime(0.0001, now);
  bus.gain.gain.exponentialRampToValueAtTime(
    Math.max(0.0002, musicTarget(e)), now + fadeSec);
  const tick = () => {
    if (!engine || bus.generation !== generation || bus.trackKey !== key) return;
    const stepDur = 60 / track.bpm / 2;
    while (bus.nextStepAt < e.ctx.currentTime + 0.28) {
      scheduleStep(e, bus, track, bus.step,
        Math.max(bus.nextStepAt, e.ctx.currentTime + 0.01));
      bus.step = (bus.step + 1) % 32;
      bus.nextStepAt += stepDur;
    }
  };
  tick();
  bus.timer = setInterval(tick, 90);
}

export interface MusicOpts {
  cats?: Catalogs | null;
  zone?: number;
  /** otevřený panel hudbu ztlumí (ducking) */
  duck?: boolean;
  /** dynamická intenzita boje 0..2 (vrstvy bez restartu skladby) */
  intensity?: number;
}

/** Nastaví aktuální skladbu podle herního stavu. Stejná skladba běží
 * dál bez restartu; změna přejde skutečným crossfadem mezi dvěma busy. */
export function setMusic(trackId: string | null, opts: MusicOpts = {}): void {
  const e = ensure();
  if (!e) return;
  if (performance.now() < e.previewUntil) return;
  const duckChanged = e.duck !== (opts.duck ?? false);
  e.duck = opts.duck ?? false;
  e.musicIntensity = Math.max(0, Math.min(2, Math.round(opts.intensity ?? 0)));
  if (!trackId || !e.settings.music) {
    if (e.musicBuses.some((b) => b.trackId)) stopAllMusic(e, true);
    else if (duckChanged) applyVolumes(e);
    return;
  }
  const zone = opts.zone ?? 1;
  const key = trackId + ":" + (trackId === "music-zone" ? zone : 0);
  const active = e.musicBuses[e.activeMusic]!;
  if (key === active.trackKey && active.timer) {
    if (duckChanged) applyVolumes(e);
    return;
  }
  const track = resolveTrack(trackId, opts.cats, zone);
  if (!track) {
    stopAllMusic(e, true);
    return;
  }
  const nextIndex = 1 - e.activeMusic;
  const oldBus = e.musicBuses[e.activeMusic]!;
  const hadTrack = !!oldBus.trackId;
  startTrackOnBus(e, nextIndex, trackId, key, track, hadTrack ? 1.15 : 0.45);
  if (hadTrack) {
    const generation = oldBus.generation;
    const now = e.ctx.currentTime;
    oldBus.gain.gain.cancelScheduledValues(now);
    oldBus.gain.gain.setTargetAtTime(0.0001, now, 0.38);
    setTimeout(() => {
      if (engine && oldBus.generation === generation) stopBus(engine, oldBus, 0);
    }, 1300);
  }
}

/** Náhled skladby v editoru (8 s), pak se vrátí herní hudba. */
export function previewMusic(trackId: string, cats?: Catalogs | null): void {
  const e = ensure();
  if (!e) return;
  unlockAudio();
  const track = resolveTrack(trackId, cats, 1);
  if (!track) return;
  e.previewWasMusic = e.settings.music;
  e.settings = { ...e.settings, music: true };
  e.previewUntil = performance.now() + 8000;
  e.duck = false;
  const nextIndex = 1 - e.activeMusic;
  const oldBus = e.musicBuses[e.activeMusic]!;
  startTrackOnBus(e, nextIndex, trackId, "preview:" + trackId, track, 0.35);
  if (oldBus.trackId) {
    const generation = oldBus.generation;
    const now = e.ctx.currentTime;
    oldBus.gain.gain.cancelScheduledValues(now);
    oldBus.gain.gain.setTargetAtTime(0.0001, now, 0.2);
    setTimeout(() => {
      if (engine && oldBus.generation === generation) stopBus(engine, oldBus, 0);
    }, 800);
  }
  const previewBus = e.musicBuses[nextIndex]!;
  const generation = previewBus.generation;
  setTimeout(() => {
    if (!engine || previewBus.generation !== generation) return;
    if (performance.now() < engine.previewUntil) return;
    stopBus(engine, previewBus, 0.4);
    engine.settings = { ...engine.settings, music: engine.previewWasMusic };
    applyVolumes(engine);
  }, 8100);
}

export function stopMusicPreview(): void {
  const e = engine;
  if (!e) return;
  e.previewUntil = 0;
  for (const bus of e.musicBuses) {
    if (bus.trackKey.startsWith("preview:")) stopBus(e, bus, 0.35);
  }
  e.settings = { ...e.settings, music: e.previewWasMusic };
  applyVolumes(e);
}
