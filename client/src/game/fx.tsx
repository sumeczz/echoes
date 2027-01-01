// FX vrstva arény (1.0.2 Dopad a ozvěna): jeden canvas, pooling
// částic i instancí, žádná herní logika. Každý efekt běží na společné
// časové ose nápřah → let → dopad → doznění; burst částic patří přesně
// do okamžiku dopadu, ve kterém App aplikuje poškození, číslo,
// hit-flash i impact zvuk. Parametry čte z editorových katalogů,
// vlastní přidané/duplikované efekty fungují i bez vestavěné definice.
import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from "react";
import type { CatalogItem, Catalogs, Lang } from "./data";
import {
  FX_BY_ID, drawFxPattern, fxParamsOf,
  type FxDef, type FxParams,
} from "./fx-defs";
import { ActionButton } from "./action-ui";

export interface FxPoint { x: number; y: number } // procenta arény
export interface FxSpawnOpts {
  crit?: boolean;
  scale?: number;
  tint?: [string, string, string];
  ghost?: boolean; // ozvěna: průhlednější, tyrkysový nádech
  /** přepsaný čas dopadu v sekundách (např. druhý zásah dýky) */
  impactDelay?: number;
}
export interface FxHandle {
  spawn: (fxId: string, from: FxPoint, to: FxPoint, opts?: FxSpawnOpts) => void;
}

export interface ResolvedFx {
  def: FxDef;
  entry?: CatalogItem;
  params: FxParams;
  particles: number;
  afterglow: number;
  impactDelay: number;
}

/** Vyřeší efekt z katalogu editoru. Smazaný známý efekt vrací null
 * (mazání v editoru platí), vlastní efekt se složí z uložených
 * parametrů a tvaru přiřazeného assetu. */
export function resolveFx(cats: Catalogs | null | undefined, fxId: string): ResolvedFx | null {
  const list = cats?.fx;
  const entry = list?.find((f) => f.id === fxId);
  if (list && !entry) return null;
  const base = FX_BY_ID.get(fxId)
    ?? FX_BY_ID.get(entry?.kind.replace(/^fx:/, "") ?? "")
    ?? FX_BY_ID.get("fx-hit");
  if (!base) return null;
  const params = entry?.fx ?? fxParamsOf(base);
  const def: FxDef = {
    ...base,
    id: fxId,
    shape: params.shape,
    motion: params.motion,
    palette: params.palette,
    anchor: params.anchor,
    windup: params.windup,
    travel: params.travel,
    shake: params.shake,
    hitstop: params.hitstop,
  };
  return {
    def,
    entry,
    params,
    particles: Math.max(0, Math.round(entry?.value ?? base.particles)),
    afterglow: Math.max(0.12, entry?.value2 ?? base.duration),
    impactDelay: Math.max(0, params.windup + params.travel),
  };
}

export function fxTimeline(cats: Catalogs | null | undefined, fxId: string) {
  const resolved = resolveFx(cats, fxId);
  if (!resolved) return { impactDelay: 0.18, shake: 0.15, hitstop: 0, motion: "burst" as const };
  return {
    impactDelay: resolved.impactDelay,
    shake: resolved.params.shake,
    hitstop: resolved.params.hitstop,
    motion: resolved.params.motion,
  };
}

interface Particle {
  active: boolean; x: number; y: number; vx: number; vy: number;
  life: number; maxLife: number; size: number; color: string;
  gravity: number; drag: number;
}

interface Instance {
  def: FxDef; params: FxParams; seed: number; count: number;
  afterglow: number; impactAt: number; elapsed: number;
  from: FxPoint; to: FxPoint; scale: number;
  tint?: [string, string, string]; ghost: boolean; burstDone: boolean;
  crit: boolean;
}

const MAX_PARTICLES = 360;
const MAX_INSTANCES = 30;
const GHOST_TINT: [string, string, string] = ["#43DCC2", "#1F7A68", "#8FF0DC"];

class FxEngine {
  instances: Instance[] = [];
  private instancePool: Instance[] = [];
  particles: Particle[] = Array.from({ length: MAX_PARTICLES }, () => ({
    active: false, x: 0, y: 0, vx: 0, vy: 0, life: 0, maxLife: 1,
    size: 4, color: "#fff", gravity: 0, drag: 0,
  }));
  private spriteCache = new Map<string, HTMLCanvasElement>();

  spawn(inst: Instance) {
    if (this.instances.length >= MAX_INSTANCES) {
      const dropped = this.instances.shift();
      if (dropped) this.instancePool.push(dropped);
    }
    this.instances.push(inst);
  }

  obtain(): Instance | undefined {
    return this.instancePool.pop();
  }

  private emit(
    x: number, y: number, count: number, colors: string[],
    speed: number, gravity: number, size: number,
    baseAngle = -Math.PI / 2, spread = Math.PI * 2,
  ) {
    let emitted = 0;
    for (const p of this.particles) {
      if (emitted >= count) break;
      if (p.active) continue;
      const angle = baseAngle + (Math.random() - 0.5) * spread;
      const v = speed * (0.35 + Math.random() * 0.95);
      p.active = true;
      p.x = x; p.y = y;
      p.vx = Math.cos(angle) * v;
      p.vy = Math.sin(angle) * v;
      p.maxLife = 0.32 + Math.random() * 0.5;
      p.life = p.maxLife;
      p.size = size * (0.6 + Math.random() * 0.95);
      p.color = colors[Math.floor(Math.random() * colors.length)] ?? "#fff";
      p.gravity = gravity;
      p.drag = 1.8;
      emitted++;
    }
  }

  private spriteFor(inst: Instance): HTMLCanvasElement {
    const tint = inst.ghost ? GHOST_TINT : inst.tint;
    const pal = tint ?? inst.def.palette;
    const key = [inst.def.shape, Math.abs(inst.seed) % 3, pal.join(",")].join(":");
    let canvas = this.spriteCache.get(key);
    if (!canvas) {
      canvas = document.createElement("canvas");
      canvas.width = 96;
      canvas.height = 96;
      const ctx = canvas.getContext("2d");
      if (ctx) drawFxPattern(ctx, inst.def, inst.seed, 96, tint);
      if (this.spriteCache.size > 180) this.spriteCache.clear();
      this.spriteCache.set(key, canvas);
    }
    return canvas;
  }

  private direction(inst: Instance): number {
    return Math.atan2((inst.to.y - inst.from.y) * 1.08, inst.to.x - inst.from.x);
  }

  update(dt: number) {
    for (const inst of this.instances) {
      const before = inst.elapsed;
      inst.elapsed += dt;
      const pal = inst.ghost ? GHOST_TINT : (inst.tint ?? inst.def.palette);
      const colors = [pal[0], pal[2], "#ffffff"];
      const windup = Math.min(inst.params.windup, inst.impactAt);
      const dir = this.direction(inst);

      // Nápřah: částice se stahují k sesilateli (cast gather).
      if (inst.elapsed < windup && windup > 0.03) {
        const a = Math.random() * Math.PI * 2;
        this.emit(
          inst.from.x + Math.cos(a) * 7, inst.from.y + Math.sin(a) * 5,
          1, colors, 4, -8, 3, a + Math.PI, 0.7,
        );
      }
      // Let: stopa za projektilem/vlnou/beamem, proti směru pohybu.
      if (before < inst.impactAt && inst.elapsed >= windup &&
        (inst.def.motion === "projectile" || inst.def.motion === "wave" ||
         inst.def.motion === "beam")) {
        const pos = this.posOf(inst);
        this.emit(pos.x, pos.y, inst.def.motion === "beam" ? 3 : 2,
          colors, 7, -10, 3.4, dir + Math.PI, 1.1);
      }
      // Dopad: jediný dominantní burst přesně v impact okamžiku.
      if (!inst.burstDone && inst.elapsed >= inst.impactAt) {
        inst.burstDone = true;
        const anchor = inst.def.anchor === "caster" ? inst.from : inst.to;
        const gravity = inst.def.motion === "rise" ? -42
          : inst.def.motion === "rain" || inst.def.motion === "smash" ? 98 : 58;
        const count = Math.round(inst.count * (inst.crit ? 1.45 : 1));
        // směrový kužel ve směru zásahu + menší radiální rozstřik
        this.emit(anchor.x, anchor.y, Math.ceil(count * 0.68), colors,
          inst.def.motion === "rise" ? 16 : 34, gravity, 4.6, dir, 1.55);
        this.emit(anchor.x, anchor.y, Math.floor(count * 0.32), colors,
          22, gravity, 3.8, -Math.PI / 2, Math.PI * 2);
      }
      // Doznění: řídké uhlíky/ozvěnové jiskry po dopadu.
      if (inst.burstDone && Math.random() < dt * 7) {
        const anchor = inst.def.anchor === "caster" ? inst.from : inst.to;
        this.emit(anchor.x, anchor.y, 1, colors, 9, -24, 3,
          -Math.PI / 2, 1.4);
      }
    }
    for (let i = this.instances.length - 1; i >= 0; i--) {
      const inst = this.instances[i]!;
      if (inst.elapsed >= inst.impactAt + inst.afterglow) {
        this.instances.splice(i, 1);
        if (this.instancePool.length < MAX_INSTANCES) this.instancePool.push(inst);
      }
    }
    for (const p of this.particles) {
      if (!p.active) continue;
      p.life -= dt;
      if (p.life <= 0) { p.active = false; continue; }
      const drag = Math.max(0, 1 - p.drag * dt);
      p.vx *= drag;
      p.vy = p.vy * drag + p.gravity * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
    }
  }

  private posOf(inst: Instance): FxPoint {
    const { from, to, def } = inst;
    const windup = Math.min(inst.params.windup, inst.impactAt);
    const travelSpan = Math.max(0.001, inst.impactAt - windup);
    const k = Math.max(0, Math.min(1, (inst.elapsed - windup) / travelSpan));
    if (inst.elapsed < windup) {
      // nápřah u sesilatele, mírný záklon proti směru útoku
      const dir = this.direction(inst);
      const back = Math.sin((inst.elapsed / Math.max(0.001, windup)) * Math.PI) * 2.2;
      return { x: from.x - Math.cos(dir) * back, y: from.y - Math.sin(dir) * back };
    }
    switch (def.motion) {
      case "projectile":
      case "wave": {
        const e = def.motion === "projectile" ? k * k * (3 - 2 * k) : k;
        return {
          x: from.x + (to.x - from.x) * e,
          y: from.y + (to.y - from.y) * e - Math.sin(k * Math.PI) * 4,
        };
      }
      case "rain":
      case "smash":
        return { x: to.x, y: to.y - 36 * (1 - k * k) };
      case "rise": {
        const total = Math.max(0.001, inst.impactAt + inst.afterglow);
        return { x: from.x, y: from.y - 13 * Math.min(1, inst.elapsed / total) };
      }
      case "beam":
        return to;
      default:
        return def.anchor === "caster" ? from : to;
    }
  }

  draw(ctx: CanvasRenderingContext2D, w: number, h: number, reduced: boolean) {
    ctx.clearRect(0, 0, w, h);
    ctx.imageSmoothingEnabled = false;
    const unit = Math.min(w, h) / 100;
    for (const inst of this.instances) {
      const windup = Math.min(inst.params.windup, inst.impactAt);
      const after = Math.max(0, inst.elapsed - inst.impactAt);
      const afterK = Math.min(1, after / Math.max(0.001, inst.afterglow));
      const travelK = Math.max(0, Math.min(1,
        (inst.elapsed - windup) / Math.max(0.001, inst.impactAt - windup)));
      const pos = this.posOf(inst);
      const x = (pos.x / 100) * w;
      const y = (pos.y / 100) * h;
      const dir = this.direction(inst);
      let scale = inst.scale * inst.params.scale * (inst.crit ? 1.22 : 1);
      let alpha = inst.ghost ? 0.75 : 1;
      let rotation = 0;

      if (inst.elapsed < windup) {
        const k = inst.elapsed / Math.max(0.001, windup);
        scale *= 0.55 + k * 0.45;
        alpha *= 0.35 + k * 0.65;
        rotation = dir + 0.35;
      } else if (inst.elapsed < inst.impactAt) {
        switch (inst.def.motion) {
          case "projectile":
          case "wave":
            rotation = dir + 0.35;
            scale *= 0.9 + travelK * 0.18;
            break;
          case "slash":
            rotation = dir - 0.85 + travelK * 1.7;
            scale *= 0.7 + travelK * 0.55;
            alpha *= travelK < 0.25 ? travelK / 0.25 : 1;
            break;
          case "beam":
            scale *= 0.75 + travelK * 0.45;
            break;
          case "rain":
          case "smash":
            rotation = dir + Math.PI / 2;
            scale *= 0.85 + travelK * 0.25;
            break;
          case "ring":
            scale *= 0.45 + travelK * 0.8;
            alpha *= 0.55 + travelK * 0.45;
            break;
          default:
            scale *= 0.75 + travelK * 0.35;
        }
      } else {
        switch (inst.def.motion) {
          case "slash":
            rotation = dir + 0.85 + afterK * 0.35;
            scale *= 1.25 + afterK * 0.25;
            break;
          case "ring":
            scale *= 1.15 + afterK * 1.5;
            break;
          case "beam":
            scale *= 1.2 + Math.sin(afterK * Math.PI) * 0.25;
            break;
          case "rise":
            scale *= 1 + afterK * 0.4;
            break;
          default:
            scale *= 1.05 + afterK * 0.75;
        }
        alpha *= 1 - afterK * afterK;
      }
      if (reduced) alpha *= 0.78;

      // Skutečný beam: segmentovaný pixel paprsek od sesilatele k cíli,
      // ne jen natažený sprite. Vrchol je v okamžiku dopadu.
      if (inst.def.motion === "beam" && inst.elapsed >= windup) {
        const pal = inst.ghost ? GHOST_TINT : (inst.tint ?? inst.def.palette);
        const x1 = (inst.from.x / 100) * w;
        const y1 = (inst.from.y / 100) * h;
        const x2 = (inst.to.x / 100) * w;
        const y2 = (inst.to.y / 100) * h;
        const reach = inst.elapsed < inst.impactAt ? travelK : 1;
        const ex = x1 + (x2 - x1) * reach;
        const ey = y1 + (y2 - y1) * reach;
        const pulse = inst.elapsed < inst.impactAt ? 0.65 : 1 - afterK * 0.55;
        ctx.save();
        ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
        ctx.lineCap = "round";
        if (!reduced) {
          ctx.shadowColor = pal[0];
          ctx.shadowBlur = 14 * pulse;
        }
        ctx.strokeStyle = pal[1];
        ctx.lineWidth = Math.max(3, unit * 2.5 * pulse * scale);
        ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(ex, ey); ctx.stroke();
        ctx.strokeStyle = pal[0];
        ctx.lineWidth = Math.max(2, unit * 1.45 * pulse * scale);
        ctx.setLineDash([unit * 2.2, unit * 0.8]);
        ctx.lineDashOffset = -inst.elapsed * unit * 22;
        ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(ex, ey); ctx.stroke();
        ctx.setLineDash([]);
        ctx.strokeStyle = "#ffffff";
        ctx.lineWidth = Math.max(1, unit * 0.55 * pulse * scale);
        ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(ex, ey); ctx.stroke();
        ctx.restore();
      }

      const size = inst.def.size * scale * (unit / 3.4);
      ctx.save();
      ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
      ctx.translate(x, y);
      if (rotation) ctx.rotate(rotation);
      ctx.drawImage(this.spriteFor(inst), -size / 2, -size / 2, size, size);
      ctx.restore();
    }
    for (const p of this.particles) {
      if (!p.active) continue;
      ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
      ctx.fillStyle = p.color;
      const s = p.size * (unit / 3.4);
      ctx.fillRect((p.x / 100) * w - s / 2, (p.y / 100) * h - s / 2, s, s);
    }
    ctx.globalAlpha = 1;
  }

  get active(): boolean {
    return this.instances.length > 0 || this.particles.some((p) => p.active);
  }
}

export const FxLayer = forwardRef<FxHandle, {
  cats: Catalogs;
  enabled: boolean;
  reduced: boolean;
  intensity?: number;
  reducedMotion?: boolean;
}>(function FxLayer({ cats, enabled, reduced, intensity = 1, reducedMotion = false }, ref) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const engineRef = useRef<FxEngine | null>(null);
  if (!engineRef.current) engineRef.current = new FxEngine();
  const propsRef = useRef({ cats, enabled, reduced, intensity, reducedMotion });
  propsRef.current = { cats, enabled, reduced, intensity, reducedMotion };
  const rafRef = useRef(0);
  const lastRef = useRef(0);
  const sizeRef = useRef({ w: 0, h: 0 });

  const loop = () => {
    const canvas = canvasRef.current;
    const engine = engineRef.current!;
    if (!canvas) return;
    const now = performance.now();
    const dt = Math.min(0.05, (now - lastRef.current) / 1000 || 0.016);
    lastRef.current = now;
    engine.update(dt);
    const { w, h } = sizeRef.current;
    if (!w || !h) { rafRef.current = 0; return; }
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
    const ctx = canvas.getContext("2d");
    const p = propsRef.current;
    if (ctx) engine.draw(ctx, w, h, p.reduced || p.reducedMotion);
    if (engine.active) {
      rafRef.current = requestAnimationFrame(loop);
    } else {
      rafRef.current = 0;
      if (ctx) ctx.clearRect(0, 0, w, h);
    }
  };

  useImperativeHandle(ref, () => ({
    spawn(fxId, from, to, opts) {
      const p = propsRef.current;
      if (!p.enabled) return;
      const resolved = resolveFx(p.cats, fxId);
      if (!resolved) return;
      const systemReduced = typeof window !== "undefined" &&
        window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
      const calm = p.reduced || p.reducedMotion || systemReduced;
      const factor = Math.max(0.1, Math.min(1.6, p.intensity)) * (calm ? 0.38 : 1);
      const impactAt = Math.max(0, opts?.impactDelay ?? resolved.impactDelay);
      const params = { ...resolved.params };
      if (opts?.impactDelay !== undefined && resolved.impactDelay > 0) {
        const ratio = impactAt / resolved.impactDelay;
        params.windup *= ratio;
        params.travel *= ratio;
      }
      const engine = engineRef.current!;
      const inst = engine.obtain() ?? ({} as Instance);
      Object.assign(inst, {
        def: resolved.def,
        params,
        seed: resolved.entry?.seed ?? 1,
        count: Math.max(0, Math.round(resolved.particles * factor)),
        afterglow: resolved.afterglow,
        impactAt,
        elapsed: 0,
        from, to,
        scale: (opts?.scale ?? 1) * (0.82 + factor * 0.18),
        tint: opts?.tint,
        ghost: opts?.ghost ?? false,
        burstDone: false,
        crit: opts?.crit ?? false,
      });
      engine.spawn(inst);
      if (!rafRef.current) {
        lastRef.current = performance.now();
        rafRef.current = requestAnimationFrame(loop);
      }
    },
  }));

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const measure = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(1.5, window.devicePixelRatio || 1);
      sizeRef.current = {
        w: Math.max(1, Math.round(rect.width * dpr)),
        h: Math.max(1, Math.round(rect.height * dpr)),
      };
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(canvas);
    return () => {
      ro.disconnect();
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-20 h-full w-full"
    />
  );
});

/** Náhled efektu v editoru – stejný engine a časová osa jako ve hře. */
export function FxPreview({ fxId, seed, particles, duration, lang, params, entry }: {
  fxId: string; seed: number; particles: number; duration: number; lang: Lang;
  params?: FxParams; entry?: CatalogItem;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const engineRef = useRef<FxEngine | null>(null);
  if (!engineRef.current) engineRef.current = new FxEngine();
  const rafRef = useRef(0);
  const [, setPlays] = useState(0);

  const play = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const cats: Catalogs = {
      fx: [entry ?? {
        id: fxId, nameCs: fxId, nameEn: fxId, descCs: "", descEn: "",
        value: particles, value2: duration, seed, kind: "fx:" + fxId, fx: params,
      }],
    };
    const resolved = resolveFx(cats, fxId);
    if (!resolved) return;
    const engine0 = engineRef.current!;
    const inst = engine0.obtain() ?? ({} as Instance);
    Object.assign(inst, {
      def: resolved.def, params: resolved.params, seed,
      count: Math.max(0, Math.round(particles)),
      afterglow: Math.max(0.12, duration), impactAt: resolved.impactDelay,
      elapsed: 0, from: { x: 18, y: 62 }, to: { x: 78, y: 58 },
      scale: 1, ghost: false, burstDone: false, crit: false,
    });
    engine0.spawn(inst);
    setPlays((n) => n + 1);
    if (rafRef.current) return;
    let last = performance.now();
    const step = () => {
      const now = performance.now();
      const dt = Math.min(0.05, (now - last) / 1000 || 0.016);
      last = now;
      const engine = engineRef.current!;
      engine.update(dt);
      const ctx = canvas.getContext("2d");
      if (ctx) {
        ctx.fillStyle = "#0D1420";
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        // značka dopadu v náhledu
        ctx.fillStyle = "rgba(67,220,194,0.5)";
        ctx.fillRect(canvas.width * 0.78 - 1, 8, 2, canvas.height - 16);
        engine.draw(ctx, canvas.width, canvas.height, false);
      }
      if (engine.active) rafRef.current = requestAnimationFrame(step);
      else rafRef.current = 0;
    };
    rafRef.current = requestAnimationFrame(step);
  };

  useEffect(() => {
    play();
    return () => { if (rafRef.current) cancelAnimationFrame(rafRef.current); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fxId]);

  return (
    <div className="flex items-center gap-2">
      <canvas ref={canvasRef} width={240} height={110} aria-hidden="true"
        className="rounded-xl border-2 border-[#26384A]" style={{ width: 180, height: 82 }} />
      <ActionButton action="play" lang={lang}
        label={lang === "cs" ? "Náhled efektu" : "Preview effect"}
        tooltipBody={lang === "cs" ? "Přehráje efekt s aktuálními parametry z editoru." : "Plays the effect with the current editor parameters."}
        onClick={play} />
    </div>
  );
}
