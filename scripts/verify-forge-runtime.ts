import { CATEGORIES, defaultCatalogs } from "../client/src/game/data";
import { FORGE_CATALOG_OVERRIDES } from "../client/src/game/forge-catalog-overrides";
import { sanitizeCatalogs, sanitizeAssetOverrides } from "../client/src/game/logic";
import { assetRuleForKind } from "../client/src/game/rules-defs";
import { strict as assert } from "node:assert";
(globalThis as any).window=globalThis;
await import("../echo-forge-creator/asset-integrity.js");
const assetEngine=(globalThis as any).EchoForgeAssetIntegrity;
const source=defaultCatalogs();
const clean=sanitizeCatalogs(source);
let appliedOverrides=0;
for(const [category,items] of Object.entries(FORGE_CATALOG_OVERRIDES)){
 assert.ok(CATEGORIES.includes(category as any),"Forge override uses unknown category "+category);
 const base=source[category]??[];
 assert.ok(Array.isArray(items),"Forge override category is not an array: "+category);
 assert.equal(items.length,base.length,"Forge override changed item count in "+category);
 for(const override of items as any[]){
  const actual=base.find(item=>item.id===override.id);
  assert.ok(actual,"Forge override introduced unknown ID "+category+"/"+override.id);
  assert.deepEqual(actual,override,"Runtime did not apply Forge override "+category+"/"+override.id);
  appliedOverrides++;
 }
}
assert.ok(clean,"sanitizeCatalogs must accept defaultCatalogs");
let count=0;
for(const category of CATEGORIES){
 const before=source[category]??[],after=clean[category]??[];
 assert.equal(after.length,before.length,"Sanitizer changed count for "+category);
 for(let i=0;i<before.length;i++){
  assert.equal(after[i]?.id,before[i]?.id,"Sanitizer changed item ID in "+category+" at "+i);
  assert.equal(typeof after[i]?.value,"number","Sanitized value missing in "+category+"/"+before[i]?.id);
  assert.equal(typeof after[i]?.value2,"number","Sanitized value2 missing in "+category+"/"+before[i]?.id);
  count++;
 }
}
const dataOnly=new Set(["talents","rarities","loot","texts","balance"]);
let ruleParity=0;
for(const [category,items] of Object.entries(source)){
 if(dataOnly.has(category)||category==="assetRules")continue;
 for(const item of items??[]){
  const expected=assetRuleForKind(item.kind).id;
  const actual=assetEngine.ruleFor(item.kind);
  assert.equal(actual,expected,"Forge asset-rule resolver diverged from runtime for "+category+"/"+item.id+" ("+item.kind+")");
  ruleParity++;
 }
}
const runtimeRuleIds=new Set(source.assetRules.map(x=>x.id));
for(const rule of source.assetRules)assert.ok(runtimeRuleIds.has(rule.id),"Missing asset rule "+rule.id);
const safe= sanitizeAssetOverrides({"enemy:golem":"data:image/png;base64,aGVsbG8=","bad":"javascript:alert(1)"});
assert.equal(safe["enemy:golem"],"data:image/png;base64,aGVsbG8=");
assert.equal(safe.bad,undefined);
console.log("PASS: sanitizeCatalogs round-trip "+CATEGORIES.length+" categories / "+count+" IDs without loss");
console.log("PASS: Forge asset-rule resolver matches runtime assetRuleForKind for "+ruleParity+" visual records");
console.log("PASS: sanitizeAssetOverrides accepts image data URLs and rejects non-image payloads");

console.log("PASS: runtime adapter applied "+appliedOverrides+" validated Forge overrides without changing category/ID structure");
