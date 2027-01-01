/* ECHO FORGE RELATION ENGINE 1.0 — read-only graph/index/validation core */
(function(global){
"use strict";
const ID=/^[a-z0-9][a-z0-9_-]{1,100}$/i;
const KIND_PREFIXES=new Set(["fx","sfx","zone","enemy","boss","item","gem","core","ability","action","class","pet","set","rarity","loot","music","spawn","asset","icon"]);
const SKIP_KEYS=new Set(["id","nameCs","nameEn","descCs","descEn"]);
const asArray=v=>Array.isArray(v)?v:[];
const keyOf=(c,id)=>c+"::"+id;
function build(catalogs){
 const nodes=new Map(),byId=new Map(),edges=[],diagnostics=[];
 for(const [category,items] of Object.entries(catalogs||{}))for(const item of asArray(items)){
  if(!item||typeof item!=="object"||typeof item.id!=="string")continue;
  const node={key:keyOf(category,item.id),category,id:item.id,item};nodes.set(node.key,node);
  if(!byId.has(item.id))byId.set(item.id,[]);byId.get(item.id).push(node);
 }
 const edgeKeys=new Set();
 function add(source,target,kind,path,evidence,confidence){
  const k=[source.key,target?target.key:"MISSING:"+evidence,kind,path].join("|");if(edgeKeys.has(k))return;edgeKeys.add(k);
  edges.push({source:source.key,target:target?.key||null,kind,path,evidence,confidence,missing:!target});
 }
 function resolve(token){const m=byId.get(token)||[];return m.length===1?m[0]:null;}
 function scan(node,value,path,description){
  if(value===null||value===undefined)return;
  if(Array.isArray(value)){value.forEach((v,i)=>scan(node,v,path+"["+i+"]",description));return;}
  if(typeof value==="object"){for(const [k,v] of Object.entries(value))scan(node,v,path+"."+k,description||k==="descCs"||k==="descEn");return;}
  if(typeof value!=="string")return;
  if(path==="kind"||path.endsWith(".kind")){
   const m=value.match(/^([a-z]+):([a-z0-9_-]+)(?::.*)?$/i);
   if(m&&KIND_PREFIXES.has(m[1].toLowerCase())){const prefix=m[1].toLowerCase(),target=resolve(m[2]);if(target)add(node,target,"kind",path,value,"high");else if(prefix==="core"){const core=resolve("core-"+m[2]);if(core)add(node,core,"kind",path,value,"high");}else if(["fx","sfx","zone","gem","ability","pet","set","music"].includes(prefix))add(node,null,"kind",path,value,"high");}
  }
  if(!description&&ID.test(value)&&value!==node.id){const target=resolve(value);if(target)add(node,target,"id",path,value,"high");}
  if(!description&&/(asset|fx|sfx|icon|sprite|texture|sound|music|zone|enemy|item|gem|core|ability|set|pet|loot|spawn)/i.test(path)){
   for(const m of value.matchAll(/[a-z][a-z0-9]*(?:-[a-z0-9]+){1,8}/gi)){const target=resolve(m[0]);if(target&&target.key!==node.key)add(node,target,"field",path,m[0],"medium");}
  }
  if(description)for(const m of value.matchAll(/\b(?:fx|sfx|zone|enemy|item|gem|core|ability|set|pet|music)-[a-z0-9][a-z0-9-]*\b/gi))add(node,resolve(m[0]),"mention",path,m[0],"low");
 }
 for(const node of nodes.values())for(const [k,v] of Object.entries(node.item))if(!SKIP_KEYS.has(k))scan(node,v,k,k==="descCs"||k==="descEn");
 // Semantic spawn links: spawn.weights slots map to the enemy archetype encoded in enemy.kind.
 const archetypes=["slime","beast","skeleton","imp","golem","spider","ghost","mushroom"];
 for(const spawn of asArray(catalogs?.spawnRules))if(Array.isArray(spawn.spawn?.weights)){
  const source=nodes.get(keyOf("spawnRules",spawn.id));if(!source)continue;
  spawn.spawn.weights.forEach((weight,index)=>{const archetype=archetypes[index];if(!archetype)return;
   for(const enemy of asArray(catalogs?.enemies))if(enemy.kind==="enemy:"+archetype){const target=nodes.get(keyOf("enemies",enemy.id));if(target)add(source,target,"spawn-weight","spawn.weights["+index+"]",archetype,"high");}
  });
 }
 // Every visual catalog item depends on its resolved graphic-manual rule.
 if(global.EchoForgeAssetIntegrity){
  const dataOnly=new Set(["talents","rarities","loot","texts","balance","assetRules"]);
  for(const node of nodes.values()){
   if(dataOnly.has(node.category))continue;
   const ruleId="asset-"+global.EchoForgeAssetIntegrity.ruleFor(node.item.kind);
   const target=nodes.get(keyOf("assetRules",ruleId));
   if(target)add(node,target,"asset-rule","kind",node.item.kind,"high");
  }
 }
 const outgoing=new Map(),incoming=new Map();
 for(const e of edges){if(!outgoing.has(e.source))outgoing.set(e.source,[]);outgoing.get(e.source).push(e);if(e.target){if(!incoming.has(e.target))incoming.set(e.target,[]);incoming.get(e.target).push(e);}}
 for(const [category,items] of Object.entries(catalogs||{})){
  const seen=new Set();for(const item of asArray(items)){
   if(seen.has(item.id))diagnostics.push({severity:"error",code:"DUPLICATE_ID",category,id:item.id,message:"Duplicitní ID v kategorii."});seen.add(item.id);
   const node=nodes.get(keyOf(category,item.id));if(!node)continue;
   if(!item.nameCs||!item.nameEn)diagnostics.push({severity:"error",code:"MISSING_NAME",category,id:item.id,message:"Chybí český nebo anglický název."});
   for(const e of outgoing.get(node.key)||[])if(e.missing)diagnostics.push({severity:"error",code:"BROKEN_REFERENCE",category,id:item.id,message:"Nedohledaný odkaz: "+e.evidence+" ("+e.path+")."});
   if(typeof item.value==="number"&&!Number.isFinite(item.value))diagnostics.push({severity:"error",code:"INVALID_NUMBER",category,id:item.id,message:"Hodnota není konečné číslo."});
  }
 }
 return {nodes,byId,edges,outgoing,incoming,diagnostics,version:"1.0.0"};
}
function inspect(graph,category,id){
 const key=keyOf(category,id),node=graph.nodes.get(key);if(!node)return null;
 const outgoing=graph.outgoing.get(key)||[],incoming=graph.incoming.get(key)||[];
 const direct=outgoing.filter(e=>e.kind!=="mention"),mentions=outgoing.filter(e=>e.kind==="mention"),inbound=incoming.filter(e=>e.kind!=="mention"),missing=outgoing.filter(e=>e.missing);
 const item=node.item,assetKind=typeof item.kind==="string"&&item.kind.includes(":")?item.kind:null;
 const assetTargets=direct.filter(e=>e.kind==="kind");
 const assetPrefix=assetKind?assetKind.split(":")[0]:"";const referenceKind=["fx","sfx","zone","gem","core","ability","pet","set","music"].includes(assetPrefix);return {node,direct,inbound,mentions,missing,assetKind,assetTargets,connected:direct.length+inbound.length,orphan:!!assetKind&&referenceKind&&!assetTargets.some(e=>!e.missing),isolated:direct.length+inbound.length+mentions.length===0};
}
function validate(graph){return {errors:graph.diagnostics.filter(x=>x.severity==="error"),warnings:graph.diagnostics.filter(x=>x.severity==="warning"),nodes:graph.nodes.size,edges:graph.edges.length,broken:graph.edges.filter(e=>e.missing).length};}
global.EchoForgeEngine={build,inspect,validate,keyOf};
})(window);