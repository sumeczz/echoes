// GPU shader vrstva arény (2.1.0 „Landscape First“).
// Jeden lehký WebGL fragment shader přes pozadí zóny: světelný paprsek
// od měsíce, dvě vrstvy mlhy u země, vznášející se jiskry v barvě zóny
// a jemná vinětace. Bez drahých blurů přes celou obrazovku:
// - vnitřní rozlišení max 960×540 a škálování 0,5× (pixelart scéna
//   měkké efekty stejně vyhladí),
// - překreslení max ~30×/s, pauza při otevřeném panelu / skrytém tabu,
// - automatické snížení kvality, když frame trvá dlouho (slabé zařízení),
// - reduced motion / snížené efekty = jeden statický snímek,
// - bez WebGL se vrstva prostě nevykreslí (pozadí zůstává čitelné).
// Aktuální FPS displeje se zapisuje do data-fps canvasu (měření v probe).
import { useEffect, useRef } from "react";

const VERT = `
attribute vec2 p;
void main() { gl_Position = vec4(p, 0.0, 1.0); }
`;

const FRAG = `
precision mediump float;
uniform vec2 uRes;
uniform float uTime;
uniform float uIntensity;
uniform vec3 uAccent;

float hash(vec2 v) {
  return fract(sin(dot(v, vec2(127.1, 311.7))) * 43758.5453);
}
float noise(vec2 v) {
  vec2 i = floor(v);
  vec2 f = fract(v);
  f = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
    mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x),
    f.y);
}

void main() {
  vec2 uv = gl_FragCoord.xy / uRes;
  float aspect = uRes.x / uRes.y;
  vec3 col = vec3(0.0);
  float alpha = 0.0;

  // světelný paprsek od měsíce (vpravo nahoře, šikmo dolů doleva)
  float rayAxis = uv.x + uv.y * 0.55;
  float ray = smoothstep(0.28, 0.0, abs(rayAxis - 1.18)) * smoothstep(0.05, 0.75, uv.y);
  col += vec3(1.0, 0.94, 0.80) * ray * 0.16;
  alpha += ray * 0.16;

  // záře měsíce
  vec2 moon = vec2(0.80, 0.82);
  float md = distance(vec2(uv.x * aspect, uv.y), vec2(moon.x * aspect, moon.y));
  float glow = smoothstep(0.55, 0.0, md);
  col += vec3(0.92, 0.90, 0.80) * glow * 0.10;
  alpha += glow * 0.10;

  // mlha u země: dvě pomalé vrstvy šumu, hustší dole
  float fogBand = smoothstep(0.55, 0.05, uv.y);
  float fog1 = noise(vec2(uv.x * 3.0 + uTime * 0.016, uv.y * 5.0));
  float fog2 = noise(vec2(uv.x * 5.0 - uTime * 0.011, uv.y * 8.0 + 7.0));
  float fog = fogBand * (fog1 * 0.55 + fog2 * 0.45);
  fog = smoothstep(0.32, 0.85, fog) * 0.20;
  col += mix(vec3(0.75, 0.85, 0.90), uAccent, 0.25) * fog;
  alpha += fog;

  // vznášející se jiskry v barvě zóny (řídká mřížka, blikání)
  vec2 grid = vec2(uv.x * aspect, uv.y) * 22.0;
  vec2 cell = floor(grid);
  float h = hash(cell);
  if (h > 0.86) {
    vec2 pos = vec2(hash(cell + 3.1), fract(hash(cell + 5.7) + uTime * 0.03 * (0.5 + h)));
    float d = distance(fract(grid), pos);
    float twinkle = 0.55 + 0.45 * sin(uTime * (1.5 + h * 2.0) + h * 40.0);
    float mote = smoothstep(0.16, 0.0, d) * twinkle * 0.5;
    col += uAccent * mote;
    alpha += mote;
  }

  // jemná vinětace (tmavé okraje drží pozornost na postavách)
  float vig = smoothstep(0.55, 1.25, distance(uv, vec2(0.5, 0.46)) * 1.35);
  col = mix(col, vec3(0.01, 0.02, 0.04), vig * 0.55);
  alpha = max(alpha, vig * 0.38);

  gl_FragColor = vec4(col, clamp(alpha, 0.0, 0.85) * uIntensity);
}
`;

function hexToRgb(hex: string): [number, number, number] {
  const m = /^#?([0-9a-f]{6})$/i.exec(hex.trim());
  if (!m) return [0.26, 0.86, 0.76];
  const n = parseInt(m[1]!, 16);
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
}

export function ArenaShaderFx({ accent, intensity, reduced, active }: {
  accent: string;
  intensity: number;
  /** statický snímek místo animace (reduced motion / snížené efekty) */
  reduced: boolean;
  /** false = panel otevřený / hra neaktivní, shader spí */
  active: boolean;
}) {
  const ref = useRef<HTMLCanvasElement>(null);
  const stateRef = useRef({ accent, intensity, reduced, active });
  stateRef.current = { accent, intensity, reduced, active };

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const gl = canvas.getContext("webgl", {
      alpha: true, antialias: false, depth: false, stencil: false,
      powerPreference: "low-power",
    }) as WebGLRenderingContext | null;
    if (!gl) { canvas.dataset.quality = "off"; return; }

    const compile = (type: number, src: string) => {
      const sh = gl.createShader(type);
      if (!sh) return null;
      gl.shaderSource(sh, src);
      gl.compileShader(sh);
      return gl.getShaderParameter(sh, gl.COMPILE_STATUS) ? sh : null;
    };
    const vs = compile(gl.VERTEX_SHADER, VERT);
    const fs = compile(gl.FRAGMENT_SHADER, FRAG);
    if (!vs || !fs) { canvas.dataset.quality = "off"; return; }
    const prog = gl.createProgram();
    if (!prog) return;
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      canvas.dataset.quality = "off";
      return;
    }
    gl.useProgram(prog);
    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, "p");
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
    const uRes = gl.getUniformLocation(prog, "uRes");
    const uTime = gl.getUniformLocation(prog, "uTime");
    const uIntensity = gl.getUniformLocation(prog, "uIntensity");
    const uAccent = gl.getUniformLocation(prog, "uAccent");

    let scale = 0.5; // vnitřní rozlišení vůči CSS velikosti
    let quality = "full";
    const resize = () => {
      const w = Math.max(2, Math.min(960, Math.round(canvas.clientWidth * scale)));
      const h = Math.max(2, Math.min(540, Math.round(canvas.clientHeight * scale)));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
        gl.viewport(0, 0, w, h);
      }
    };
    const ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(resize) : null;
    ro?.observe(canvas);
    resize();

    let raf = 0;
    let lastDraw = 0;
    let frames = 0;
    let fpsWindowStart = performance.now();
    let slowFrames = 0;
    let lastFrameAt = performance.now();
    const start = performance.now();

    const draw = (now: number) => {
      const st = stateRef.current;
      resize();
      gl.uniform2f(uRes, canvas.width, canvas.height);
      gl.uniform1f(uTime, st.reduced ? 12.0 : (now - start) / 1000);
      gl.uniform1f(uIntensity, Math.max(0, Math.min(1.4, st.intensity)));
      const [r, g, b] = hexToRgb(st.accent);
      gl.uniform3f(uAccent, r, g, b);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };

    const loop = (now: number) => {
      raf = requestAnimationFrame(loop);
      const st = stateRef.current;
      // FPS displeje (každý rAF tik), zápis 1×/s mimo React render
      frames++;
      if (now - fpsWindowStart >= 1000) {
        const fps = Math.round((frames * 1000) / (now - fpsWindowStart));
        canvas.dataset.fps = String(fps);
        (window as unknown as { __ozvenyFps?: number }).__ozvenyFps = fps;
        frames = 0;
        fpsWindowStart = now;
      }
      if (!st.active || document.hidden) { lastFrameAt = now; return; }
      // auto-kvalita: trvale pomalé framy → menší rozlišení, pak statika
      const dt = now - lastFrameAt;
      lastFrameAt = now;
      if (dt > 26 && dt < 250) slowFrames++; else slowFrames = Math.max(0, slowFrames - 1);
      if (slowFrames > 90 && quality === "full") {
        quality = "low"; scale = 0.32; slowFrames = 0;
        canvas.dataset.quality = quality;
      } else if (slowFrames > 90 && quality === "low") {
        quality = "static"; slowFrames = 0;
        canvas.dataset.quality = quality;
      }
      if (st.reduced || quality === "static") {
        if (now - lastDraw > 1000) { draw(now); lastDraw = now; }
        return;
      }
      if (now - lastDraw < 33) return; // ~30 fps stačí, šetří GPU
      lastDraw = now;
      draw(now);
    };
    canvas.dataset.quality = quality;
    draw(performance.now());
    raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf);
      ro?.disconnect();
      gl.getExtension("WEBGL_lose_context")?.loseContext();
    };
  }, []);

  return <canvas ref={ref} aria-hidden="true" className="arena-shader z-[2]" data-arena-shader="" />;
}
