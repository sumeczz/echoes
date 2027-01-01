import { readFileSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { resolve } from "node:path";
const root=resolve(import.meta.dirname,"..");
const read=(p)=>readFileSync(resolve(root,p),"utf8");
const catalog=JSON.parse(read("echo-forge-creator/source-catalog-2.9.0.json"));
function between(src,start,end){const a=src.indexOf(start),b=src.indexOf(end,a+start.length);if(a<0||b<0)throw new Error("Missing source boundary "+start);return src.slice(a,b);}
const sprites=read("client/src/game/sprites.tsx"),rules=read("client/src/game/rules-defs.ts");
const draw=between(sprites,"function drawSpriteRaw(","/**\n * Nový grafický balík");
const resolver=between(rules,"export function assetRuleForKind(","export function assetGroupForKind");
const enemy=between(sprites,"function drawMonster(","/** Ikona předmětu");
const cls=between(sprites,"function drawHumanoid(","function drawMonster");
const item=between(sprites,"function drawItem(","function shadeHex");
const match=(src,re)=>[...src.matchAll(re)].map(x=>x[1]);
const manifest={
 format:"echo-forge-runtime-manifest",version:"2.9.0",generatedAt:new Date().toISOString(),
 renderer:{
  types:[...new Set(match(draw,/type\s*===\s*["']([^"']+)["']/g))].sort(),
  archetypes:[...new Set(match(enemy,/arch\s*===\s*["']([^"']+)["']/g))].sort(),
  classes:[...new Set(match(cls,/cls\s*===\s*["']([^"']+)["']/g))].sort(),
  itemSlots:[...new Set(match(item,/slot\s*===\s*["']([^"']+)["']/g))].sort()
 },
 assetRuleResolver:{cases:[...new Set(match(resolver,/case\s*["']([^"']+)["']/g))].sort(),ruleIds:catalog.catalogs.assetRules.map(x=>x.id),examples:catalog.catalogs.assetRules.map(x=>({id:x.id,kind:x.kind}))},
 audio:{sfxIds:catalog.catalogs.sfx.map(x=>x.id),musicIds:catalog.catalogs.music.map(x=>x.id)},
 fx:{ids:catalog.catalogs.fx.map(x=>x.id)},
 sources:Object.fromEntries(["client/src/game/sprites.tsx","client/src/game/rules-defs.ts","client/src/game/fx-defs.ts","client/src/game/audio-defs.ts"].map(p=>[p,createHash("sha256").update(read(p)).digest("hex")]))
};
const out=resolve(root,"echo-forge-creator/runtime-manifest-2.9.0.js");
writeFileSync(out,"window.ECHO_FORGE_RUNTIME_MANIFEST = "+JSON.stringify(manifest)+";","utf8");
console.log(JSON.stringify({output:out,rendererTypes:manifest.renderer.types,archetypes:manifest.renderer.archetypes,classes:manifest.renderer.classes,itemSlots:manifest.renderer.itemSlots,assetRules:manifest.assetRuleResolver.ruleIds.length,fx:manifest.fx.ids.length,sfx:manifest.audio.sfxIds.length,music:manifest.audio.musicIds.length},null,2));
