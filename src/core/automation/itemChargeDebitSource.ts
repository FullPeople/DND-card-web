import type {Entry} from '../characterSchema';
import {sourceTextSha256} from './sourceTextSha256';
import {ordinaryCanonicalIds} from './ordinaryCanonicalIds';
import evidence from './itemChargeDebitEvidence.json' with {type:'json'};
import attuned from './attunedItemChargeDebitEvidence.json' with {type:'json'};
import forms from './itemChargeCatalogFormsEvidence.json' with {type:'json'};
import nonunit from './nonunitItemChargeEvidence.json' with {type:'json'};
export interface ItemChargeRule {id:string;kind:string;name:string;english:string;source:string;edition:string;packId:string;revision:string;page:number|null;fullNormalizedSnapshotSha256:string;capacity:number;supported:boolean;requiresAttunement?:boolean;action?:{key:string;cost:number;equipmentRequired:boolean;minAfter:number;manualBoundaries:string[];fixedUnits:Partial<Record<string,number|string>>|null;requiredSources:string[];requiredCardEdition:string|null}|null}
const sorted=(v:any):any=>Array.isArray(v)?v.map(sorted):v&&typeof v==='object'?Object.fromEntries(Object.keys(v).sort().filter(k=>v[k]!==undefined).map(k=>[k,sorted(v[k])])):v;
export const itemChargeSourceSnapshot=(entry:Entry)=>sourceTextSha256(JSON.stringify(sorted(entry)));
let cachedTables:{allRules:ItemChargeRule[];compatibleForms:Map<string,typeof forms.rules[number]>;rules:Map<string,ItemChargeRule>}|undefined;
function tables(){
 if(cachedTables)return cachedTables;
 const allRules:ItemChargeRule[]=[...evidence.rules,...attuned.rules.map(r=>({...r,action:r.action?{...r.action,manualBoundaries:[...r.manualBoundaries,...r.mechanismGaps]}:null}))];
 return cachedTables={allRules,compatibleForms:new Map(forms.rules.map(r=>[r.id,r])),rules:new Map(allRules.map(r=>[r.id,r]))};
}
export function itemChargeFamilyId(entry:Entry):string|undefined{
 if(!entry)return;const {allRules,rules}=tables(),exact=rules.get(entry.id);if(exact)return exact.id;
 const matches=allRules.filter(r=>r.packId===entry.packId&&r.name===entry.name&&r.english===entry.english&&(r.source===entry.source||r.source===entry.raw?.source));return matches.length===1?matches[0].id:undefined;
}
export const itemChargeIdentity=(entry:Entry)=>!!itemChargeFamilyId(entry);
/** Transport revision is not rule authority. Never rewrite a selected snapshot. */
export function itemChargeRule(entry:Entry):ItemChargeRule|undefined{
 const {compatibleForms,rules}=tables(),id=itemChargeFamilyId(entry),r=id&&rules.get(id);if(!r||entry.kind!=='item'||typeof entry.id!=='string'||!entry.id.trim()||entry.id.length>2000||typeof entry.revision!=='string'||!entry.revision.trim()||entry.revision.length>4000||entry.id!==r.id&&ordinaryCanonicalIds().has(entry.id)||entry.source!==r.source||entry.packId!==r.packId||entry.edition!==r.edition||entry.name!==r.name||entry.english!==r.english||(entry.page??null)!==r.page||!entry.raw||typeof entry.raw!=='object'||Array.isArray(entry.raw)||entry.raw._copy||entry.raw._unresolvedParent||entry.raw._variantIdentity||r.requiresAttunement===true&&entry.raw.reqAttune!==true)return;
 try{const hash=itemChargeSourceSnapshot({...entry,id:r.id,revision:r.revision}),closed=compatibleForms.get(r.id);if(hash===r.fullNormalizedSnapshotSha256||closed?.canonicalProofAnchorSha256===r.fullNormalizedSnapshotSha256&&closed.compatibleFullSnapshotForms.some(form=>form.sha256===hash))return r;}catch{/* Damaged or extra-field snapshots remain held. */}
}
export const itemChargeRules=()=>tables().allRules;
export interface ItemChargeVariableBranch {key:string;allowedCosts:readonly number[];minAfter:0|1;requiredContext:readonly string[];clauses:readonly {path:string;sha256:string}[]}
export interface ItemChargeVariablePolicy {id:string;fullNormalizedSnapshotSha256:string;capacity:number;requiresAttunement:boolean;manualBoundaries:readonly string[];branches:readonly ItemChargeVariableBranch[];policySha256:string}
const immutable=(value:any):any=>{if(value&&typeof value==='object'){Object.values(value).forEach(immutable);Object.freeze(value);}return value;};
let cachedVariablePolicies:Map<string,ItemChargeVariablePolicy>|undefined;
function ensureVariablePolicies(){
 return cachedVariablePolicies??=new Map<string,ItemChargeVariablePolicy>(nonunit.owners.flatMap(owner=>{
  const {policySha256,...policy}=owner;
  return sourceTextSha256(JSON.stringify(sorted(policy)))===policySha256?[[owner.id,immutable(owner)as ItemChargeVariablePolicy]as const]:[];
 }));
}
/** Metadata identity is not enough: the unchanged full source/form guard is
 * required before any new bookkeeping route can be offered. */
export const itemChargeVariablePolicy=(id:string)=>ensureVariablePolicies().get(id);
export function itemChargeVariableRule(entry:Entry):ItemChargeVariablePolicy|undefined{
 const source=itemChargeRule(entry),policy=source&&ensureVariablePolicies().get(source.id);
 return source&&policy&&source.fullNormalizedSnapshotSha256===policy.fullNormalizedSnapshotSha256&&source.capacity===policy.capacity&&source.requiresAttunement===policy.requiresAttunement?policy:undefined;
}
