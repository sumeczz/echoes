// Generátor balíčku pro itch.io přímo v prohlížeči (Nastavení → Vydání).
// Vezme aktuálně načtené JS/CSS assety hry, přidá index.html samostatné
// verze (režim bez serveru, ukládání do localStorage), CHANGELOG.md,
// texty stránky CZ/EN a README, a vše zabalí do ZIPu (metoda store,
// bez závislosti na externí knihovně).

import {
  GAME_VERSION, changelogMarkdown, itchPageText, packageReadme, standaloneIndexHtml,
} from "./version";
import { roadmapMarkdown } from "./roadmap";
import { websiteHtml } from "./website-export";
import coverUrl from "../assets/cover.webp";

interface ZipFile {
  name: string;
  data: Uint8Array;
}

const CRC_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    table[n] = c >>> 0;
  }
  return table;
})();

function crc32(data: Uint8Array): number {
  let crc = 0xffffffff;
  for (let i = 0; i < data.length; i++) {
    crc = CRC_TABLE[(crc ^ data[i]!) & 0xff]! ^ (crc >>> 8);
  }
  return (crc ^ 0xffffffff) >>> 0;
}

export function createZipBlob(files: ZipFile[]): Blob {
  const encoder = new TextEncoder();
  const now = new Date();
  const dosTime =
    ((now.getHours() & 31) << 11) | ((now.getMinutes() & 63) << 5) | ((now.getSeconds() >> 1) & 31);
  const dosDate =
    (((Math.max(1980, now.getFullYear()) - 1980) & 127) << 9) |
    (((now.getMonth() + 1) & 15) << 5) |
    (now.getDate() & 31);

  const chunks: Uint8Array[] = [];
  const central: Uint8Array[] = [];
  let offset = 0;

  for (const file of files) {
    const nameBytes = encoder.encode(file.name);
    const crc = crc32(file.data);
    const local = new DataView(new ArrayBuffer(30));
    local.setUint32(0, 0x04034b50, true);
    local.setUint16(4, 20, true); // verze
    local.setUint16(6, 0x0800, true); // UTF-8 názvy
    local.setUint16(8, 0, true); // store
    local.setUint16(10, dosTime, true);
    local.setUint16(12, dosDate, true);
    local.setUint32(14, crc, true);
    local.setUint32(18, file.data.length, true);
    local.setUint32(22, file.data.length, true);
    local.setUint16(26, nameBytes.length, true);
    local.setUint16(28, 0, true);
    chunks.push(new Uint8Array(local.buffer), nameBytes, file.data);

    const dir = new DataView(new ArrayBuffer(46));
    dir.setUint32(0, 0x02014b50, true);
    dir.setUint16(4, 20, true);
    dir.setUint16(6, 20, true);
    dir.setUint16(8, 0x0800, true);
    dir.setUint16(10, 0, true);
    dir.setUint16(12, dosTime, true);
    dir.setUint16(14, dosDate, true);
    dir.setUint32(16, crc, true);
    dir.setUint32(20, file.data.length, true);
    dir.setUint32(24, file.data.length, true);
    dir.setUint16(28, nameBytes.length, true);
    dir.setUint32(42, offset, true);
    central.push(new Uint8Array(dir.buffer), nameBytes);

    offset += 30 + nameBytes.length + file.data.length;
  }

  const centralSize = central.reduce((sum, part) => sum + part.length, 0);
  const end = new DataView(new ArrayBuffer(22));
  end.setUint32(0, 0x06054b50, true);
  end.setUint16(8, files.length, true);
  end.setUint16(10, files.length, true);
  end.setUint32(12, centralSize, true);
  end.setUint32(16, offset, true);

  return new Blob([...chunks, ...central, new Uint8Array(end.buffer)] as BlobPart[], {
    type: "application/zip",
  });
}

function assetBasename(url: string): string {
  const path = new URL(url, window.location.href).pathname;
  return decodeURIComponent(path.split("/").pop() ?? "asset");
}

/** Sestaví ZIP balíček pro itch.io z aktuální verze hry a stáhne ho. */
export async function downloadItchPackage(): Promise<string> {
  const scriptUrls = Array.from(document.querySelectorAll<HTMLScriptElement>("script[src]"))
    .map((el) => el.src)
    .filter(Boolean);
  const styleUrls = Array.from(document.querySelectorAll<HTMLLinkElement>('link[rel="stylesheet"][href]'))
    .map((el) => el.href)
    .filter(Boolean);
  if (scriptUrls.length === 0) throw new Error("no script assets found");

  const encoder = new TextEncoder();
  const files: ZipFile[] = [];
  const scriptNames: string[] = [];
  const styleNames: string[] = [];
  const seen = new Set<string>();

  const addAsset = async (url: string, names: string[]) => {
    const name = assetBasename(url);
    if (seen.has(name)) return;
    seen.add(name);
    const res = await fetch(url);
    if (!res.ok) throw new Error(`asset ${name}: HTTP ${res.status}`);
    files.push({ name: `assets/${name}`, data: new Uint8Array(await res.arrayBuffer()) });
    names.push(name);
  };
  for (const url of scriptUrls) await addAsset(url, scriptNames);
  for (const url of styleUrls) await addAsset(url, styleNames);
  // cover art webu hry je samostatný asset bundlu – musí do balíčku taky
  try {
    const coverName = assetBasename(new URL(coverUrl, window.location.href).href);
    if (!seen.has(coverName)) {
      const res = await fetch(coverUrl);
      if (res.ok) {
        seen.add(coverName);
        files.push({ name: `assets/${coverName}`, data: new Uint8Array(await res.arrayBuffer()) });
      }
    }
  } catch { /* hra běží i bez coveru */ }

  files.unshift({
    name: "index.html",
    data: encoder.encode(standaloneIndexHtml({ scripts: scriptNames, styles: styleNames })),
  });
  files.push({ name: "CHANGELOG.md", data: encoder.encode(changelogMarkdown()) });
  files.push({ name: "PLAN-1.0.md", data: encoder.encode(roadmapMarkdown(GAME_VERSION)) });
  files.push({ name: "ITCH-PAGE-CS.md", data: encoder.encode(itchPageText("cs")) });
  files.push({ name: "ITCH-PAGE-EN.md", data: encoder.encode(itchPageText("en")) });
  files.push({ name: "README.md", data: encoder.encode(packageReadme()) });

  const blob = createZipBlob(files);
  const fileName = `ozveny-pixeloveho-kralovstvi-${GAME_VERSION}-itch.zip`;
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = fileName;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
  return fileName;
}

/** Stáhne samostatný web hry (index.html + cover.webp) jako ZIP –
 * připravený k nahrání na sumecz.online nebo jiný statický hosting. */
export async function downloadWebsitePackage(): Promise<string> {
  const encoder = new TextEncoder();
  const files: ZipFile[] = [
    { name: "index.html", data: encoder.encode(websiteHtml()) },
  ];
  try {
    const res = await fetch(coverUrl);
    if (res.ok) {
      files.push({ name: "cover.webp", data: new Uint8Array(await res.arrayBuffer()) });
    }
  } catch { /* web funguje i bez coveru */ }
  files.push({
    name: "README.md",
    data: encoder.encode([
      `# Web hry Ozvěny pixelového království ${GAME_VERSION}`,
      "",
      "- `index.html` + `cover.webp` – samostatný web hry (přehled funkcí, wiki, rekordy, changelog). Nahraj oba soubory na statický hosting (např. sumecz.online).",
      "- Živé online hráče a žebříčky rekordů ukazuje web přímo ve hře (Více → Web a wiki → Rekordy), statický web žádná čísla nevymýšlí.",
      "",
    ].join("\n")),
  });
  const blob = createZipBlob(files);
  const fileName = `ozveny-pixeloveho-kralovstvi-${GAME_VERSION}-web.zip`;
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = fileName;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
  return fileName;
}
