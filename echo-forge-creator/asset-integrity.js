/* ECHO FORGE ASSET INTEGRITY 1.1 */
(function(global){
"use strict";
const FALLBACK_RULE="ui-action";
const DATA_ONLY_CATEGORIES=new Set(["talents","rarities","loot","texts","balance","assetRules"]);
const SLOT_RULES={gem:"item-gem",offhand:"item-offhand",helm:"item-helm",armor:"item-armor",cloak:"item-cloak",gloves:"item-gloves",boots:"item-boots",ring:"item-ring",amulet:"item-amulet"};
const WEAPON_RULES=["item-weapon-sword","item-weapon-axe","item-weapon-staff","item-weapon-bow","item-weapon-dagger","item-weapon-hammer"];
const HUD_ICONS=new Set(["heart","level","target","crit","burst","hand"]);
const SETTINGS_ICONS=new Set(["settings","music","sound","editor","online","web","records"]);
function ruleFor(kind){
 const p=String(kind||"").split(":"),type=p[0]||"",sub=p[1]||"";
 switch(type){
 case "item":if(sub==="weapon"){const i=Number(p[2]||0)||0;return WEAPON_RULES[((i%6)+6)%6]}return SLOT_RULES[sub]||"item-armor";
 case "gem":return "item-gem";case "set":return "item-set";case "legendary":return "item-legendary";case "egg":return "item-consumable";
 case "currency":return "hud-currency";case "class":return "actor-hero";case "enemy":return "enemy-"+sub;case "boss":return "actor-boss";case "pet":return "actor-pet";case "zone":return "world-zone-bg";
 case "click":return "click-"+sub;case "perm":return "hud-buff";case "core":return "ability-core";
 case "fx":if(sub.startsWith("fx-core-"))return "ability-core";if(sub.startsWith("fx-ult-"))return "ability-ultimate";if(/-ab\d$/.test(sub))return "ability-damage";if(sub==="fx-combo")return "hud-combo";return "world-fx";
 case "icon":if(sub==="heart")return "hud-hp";if(sub==="fight")return "hud-cooldown";if(sub==="trophy"||sub==="title")return "ui-achievement";if(sub==="clickTree")return "click-power";if(SETTINGS_ICONS.has(sub))return "ui-settings";if(HUD_ICONS.has(sub))return "hud-buff";return "ui-nav";
 case "action":if(["attack","ability","ultimate","start","practice"].includes(sub))return "ui-action-combat";if(sub.startsWith("upgrade"))return "ui-action-upgrade";if(["equip","unequip","salvage","salvage-all","reforge","lock","unlock","merge-gems","auto-equip","sort"].includes(sub))return "ui-action-item";if(["buy","claim"].includes(sub))return "ui-action-economy";if(["prestige","eclipse","daybreak","respec"].includes(sub))return "ui-action-progression";if(sub.startsWith("expedition")||["hatch","set-active","bench","sacrifice"].includes(sub))return "ui-action-party";if(["travel","enter","confirm","cancel","close","back","next","previous","open"].includes(sub))return "ui-action-navigation";return "ui-action-system";
 case "achievement":return "ui-achievement";case "node":return "ui-nav";case "faction":case "event":case "expedition":case "dawn":return "ui-nav";
 default:return FALLBACK_RULE;
 }
}
function inspectItem(item,category,manifest){
 const issues=[],kind=String(item?.kind||""),parts=kind.split(":"),type=parts[0]||"",sub=parts[1]||"",dataOnly=DATA_ONLY_CATEGORIES.has(category);
 const ruleId=ruleFor(kind),ruleSet=new Set(manifest?.assetRuleResolver?.ruleIds||[]),types=new Set(manifest?.renderer?.types||[]);
 if(!dataOnly&&(!kind||!types.has(type)))issues.push({severity:"error",code:"RENDERER_TYPE_MISSING",category,id:item?.id,kind,message:"Renderer nemá podporu pro kind prefix: "+(type||"(prázdný)")});
 if(!dataOnly&&!ruleSet.has("asset-"+ruleId))issues.push({severity:"error",code:"ASSET_RULE_MISSING",category,id:item?.id,kind,ruleId,message:"Resolver assetů odkazuje na neexistující pravidlo asset-"+ruleId+"."});
 if(!dataOnly&&type==="enemy"&&!new Set([...(manifest?.renderer?.archetypes||[]),"mushroom"]).has(sub))issues.push({severity:"error",code:"ENEMY_ARCHETYPE_MISSING",category,id:item?.id,kind,message:"Nepodporovaný enemy archetype: "+sub});
 if(!dataOnly&&type==="class"&&!new Set(manifest?.renderer?.classes||[]).has(sub))issues.push({severity:"error",code:"CLASS_RENDERER_MISSING",category,id:item?.id,kind,message:"Chybí specializovaný class renderer: "+sub});
 if(!dataOnly&&type==="item"&&sub!=="weapon"&&!new Set([...(manifest?.renderer?.itemSlots||[]),"amulet"]).has(sub))issues.push({severity:"error",code:"ITEM_SLOT_RENDERER_MISSING",category,id:item?.id,kind,message:"Chybí renderer slotu předmětu: "+sub});
 if(category==="fx"&&!new Set(manifest?.fx?.ids||[]).has(item.id))issues.push({severity:"error",code:"FX_DEFINITION_MISSING",category,id:item.id,kind,message:"FX katalogová položka nemá odpovídající FX_BY_ID definici."});
 if(category==="sfx"&&!new Set(manifest?.audio?.sfxIds||[]).has(item.id))issues.push({severity:"error",code:"SFX_DEFINITION_MISSING",category,id:item.id,kind,message:"SFX položka není v runtime SFX manifestu."});
 if(category==="music"&&!new Set(manifest?.audio?.musicIds||[]).has(item.id))issues.push({severity:"error",code:"MUSIC_DEFINITION_MISSING",category,id:item.id,kind,message:"Hudební položka není v runtime music manifestu."});
 if(!Number.isInteger(item.seed))issues.push({severity:"warning",code:"ASSET_SEED_NOT_INTEGER",category,id:item.id,kind,message:"Seed assetu není celé číslo."});
 return {category,id:item.id,kind,type,sub,ruleId,dataOnly,issues};
}
function validate(catalogs,manifest){
 const items=[],issues=[];
 for(const [category,list] of Object.entries(catalogs||{}))for(const item of Array.isArray(list)?list:[]){
  if(!item||typeof item!=="object")continue;const result=inspectItem(item,category,manifest);items.push(result);issues.push(...result.issues);
 }
 const ruleIds=new Set(manifest?.assetRuleResolver?.ruleIds||[]);
 for(const rule of manifest?.assetRuleResolver?.examples||[]){
  const type=String(rule.kind||"").split(":")[0];
  if(!ruleIds.has(rule.id))issues.push({severity:"error",code:"RULE_INDEX_MISSING",category:"assetRules",id:rule.id,message:"Pravidlo chybí v runtime resolver indexu."});
  if(!(manifest?.renderer?.types||[]).includes(type))issues.push({severity:"error",code:"RULE_EXAMPLE_UNRENDERABLE",category:"assetRules",id:rule.id,kind:rule.kind,message:"Vzor pravidla používá nepodporovaný renderer type "+type+"."});
 }
 const visual=items.filter(x=>!x.dataOnly),dataOnly=items.filter(x=>x.dataOnly&&x.category!=="assetRules");
 return {items,issues,errors:issues.filter(x=>x.severity==="error"),warnings:issues.filter(x=>x.severity==="warning"),checked:items.length,covered:items.filter(x=>!x.issues.some(i=>i.severity==="error")).length,visualChecked:visual.length,visualCovered:visual.filter(x=>!x.issues.some(i=>i.severity==="error")).length,dataOnlyCount:dataOnly.length,ruleCount:ruleIds.size,ruleExamples:(manifest?.assetRuleResolver?.examples||[]).length};
}
global.EchoForgeAssetIntegrity={ruleFor,inspectItem,validate,version:"1.1.0"};
})(window);
