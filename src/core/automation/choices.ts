import {reviewedAlertStateValid} from './reviewedAlert';
import {reviewedSkilledIdentity,reviewedLinguistIdentity,reviewedObservantIdentity,reviewedAlertIdentity} from './reviewedFeatIdentity';
import {SKILLS,skillKey,selectionAllowed,selectionEffectsAllowed,uid,type Character,type Entry,type Selection} from '../model';
import {entryIdIndex,entryKindIndex,entryNameIndex} from '../entryNameIndex';
import {inventoryState} from '../characterDetails';
import {resolveEntryReference} from '../entryReferences';
import {selectionLevel} from '../featureOwnership';
import {automationEnabled} from './state';
import {candidateReason} from '../engine';
import {removeSelection} from '../sheet';
import {backgroundAbilityOptions,backgroundAbilityValue} from './backgroundAbilities';
import {equipmentBlocks,sourceEquipmentChoices,sourceEquipmentParts,sourceEquipmentAlreadyReceived,recordSourceEquipmentClaim,sourceEquipmentShapeSupported,validateEquipmentItem,validateEquipmentReference} from './sourceEquipment';
export {equipmentBlocks} from './sourceEquipment';
import {classSpellChoices,chooseClassSpell,setClassSpellSlot,type ClassSpellChoiceKind} from './classSpellChoices';
import {sourceClassChoices,sourceFeatFilterCategory} from './sourceClassChoices';
import type {ClassChoiceSupport} from './classChoiceSupport';
import {invocationRecord} from './invocations';
import {validateInfusions} from './infusions';

export type ChoiceOption={value:string;label:string;entry:Entry;grant?:Entry;abilities?:Partial<Record<import('../model').Ability,number>>;unavailable?:string};
export type SheetChoice={id:string;ownerId:string;grantOwnerId?:string;grantLevel?:number;label:string;count:number;options:ChoiceOption[];selected:string[];slots?:string[];complete:boolean;restricted:boolean;channel:'skills'|'tools'|'languages'|'content'|'equipment'|'abilities'|'spells';equipmentIndex?:number;spellKind?:ClassSpellChoiceKind;catalogKind?:Entry['kind'];sourceProgression?:'optional'|'feat';ownerEdition?:Entry['edition'];support?:ClassChoiceSupport;evidenceEntries?:Entry[];duplicateChoiceIds?:string[];hint?:string};
export const equipmentTypeLabel=(type:string)=>({weaponMartial:'军用武器',weaponSimple:'简易武器',toolArtisan:'工匠工具',instrumentMusical:'乐器',setGaming:'赌具',focusSpellcastingHoly:'圣徽',focusSpellcastingArcane:'奥术法器',focusSpellcastingDruidic:'德鲁伊法器'} as Record<string,string>)[type]||'尚未适配的装备类别';
const blocks=(v:unknown):any[]=>Array.isArray(v)?v:[];
export function equipmentOptionConcept(entry:Entry,index:number,value:string):Entry{return concept(entry,`equipment:${index}:${value}`,`起始装备 · 方案 ${value}`,blocks(equipmentBlocks(entry)[index]?.[value]).map(item=>typeof item==='string'?`{@item ${item}}`:item?.item?`${item.quantity||1} × {@item ${item.item}}`:item?.special||(item?.equipmentType?equipmentTypeLabel(item.equipmentType):undefined)||(item?.value!==undefined||item?.containsValue!==undefined?`${(item.value??item.containsValue)/100} GP`:'尚未支持的装备条目')));}
export function equipmentPackage(entry:Entry,index:number,value:string,picks:Record<string,string>,strict=false):any[]{
 const data=equipmentBlocks(entry);if(!sourceEquipmentShapeSupported(entry))throw Error('此起始装备结构尚未支持，请查阅来源资料。');if(index>=0){const block=data[index];if(!block||!Object.hasOwn(block,value))throw Error('起始装备方案不存在。');return [...blocks(block._),...blocks(block[value])];}
 return data.flatMap((block,i)=>{const keys=Object.keys(block).filter(k=>k!=='_'),chosen=keys.length===1?keys[0]:picks[`group:${i}`];if(keys.length&&!keys.includes(chosen)){if(strict)throw Error(`请先完成第 ${i+1} 组装备选择。`);return blocks(block._);}return [...blocks(block._),...blocks(block[chosen])];});
}
export function selectionActive(c:Character,row:Selection):boolean{
 const seen=new Set<string>();let current:Selection|undefined=row;
 while(current){if(seen.has(current.id)||!selectionEffectsAllowed(c,current.entry))return false;seen.add(current.id);if(!current.parentId)return true;current=c.selections.find(s=>s.id===current!.parentId);}
 return false;
}
function concept(owner:Entry,value:string,label:string,entries:unknown[]):Entry{return {...owner,id:`${owner.id}#choice:${value}`,kind:'rule',name:label,english:label,entries,raw:{_choiceConcept:true},effects:undefined,choices:undefined};}
function resolveInKnown(owner:Entry,ref:string,kind:string,selectedEntries:Entry[],catalog:Entry[]){
 const source=ref.includes('|')?ref:`${ref}|${owner.source}`;
 return resolveEntryReference(source,selectedEntries,kind as any)||resolveEntryReference(source,catalog,kind as any)||resolveEntryReference(ref,selectedEntries,kind as any)||resolveEntryReference(ref,catalog,kind as any);
}
export function sheetChoices(c:Character,catalog:Entry[]=[]):SheetChoice[]{
 if(!automationEnabled(c))return [];
 const out:SheetChoice[]=[],selectedEntries=c.selections.map(s=>s.entry);
 const selectedById=new Map<string,Entry>();for(const e of selectedEntries)if(!selectedById.has(e.id))selectedById.set(e.id,e);
 const catalogById=entryIdIndex(catalog),byKind=entryKindIndex(catalog),byName=entryNameIndex(catalog);
 const findById=(id:string)=>selectedById.get(id)||catalogById.get(id);
 let rulePool:Entry[]|undefined,itemPool:Entry[]|undefined,featPool:Entry[]|undefined;
 const getRulePool=()=>rulePool??=[...selectedEntries.filter(e=>e.kind==='rule'),...(byKind.get('rule')||[])];
 const getItemPool=()=>itemPool??=[...selectedEntries.filter(e=>e.kind==='item'),...(byKind.get('item')||[])];
 const getFeatPool=()=>featPool??=[...selectedEntries.filter(e=>e.kind==='feat'),...(byKind.get('feat')||[])];
 for(const row of c.selections){
  if(reviewedSkilledIdentity(row.entry)||reviewedLinguistIdentity(row.entry)||reviewedObservantIdentity(row.entry)||reviewedAlertIdentity(row.entry))continue;
  const raw=row.entry.raw,restricted=!selectionActive(c,row);
  const push=(path:string,label:string,count:number,options:ChoiceOption[],channel:SheetChoice['channel'],equipmentIndex?:number)=>{
   if(!Number.isSafeInteger(count)||count<1||count>100)return;
   const id=`${row.id}:${path}`,saved=channel==='equipment'?[sourceEquipmentChoices(c,row)[String(equipmentIndex)]].filter(Boolean) as string[]:channel==='abilities'?[backgroundAbilityValue(c.backgroundChoices?.[row.id]?.abilities)].filter(Boolean):c.answers[id]||[];
   // Recorded tools survive source/edition changes and missing catalog data.
   // Current eligibility governs new picks, never the untouched saved slots.
   const selected=[...new Set(channel==='tools'?saved.slice(0,count):saved)].filter(v=>options.some(o=>o.value===v&&(channel!=='tools'||!restricted&&!o.unavailable)));
   if(channel!=='tools')selected.splice(count);
   const slots=Array.from({length:channel==='tools'?Math.max(count,saved.length):count},(_,i)=>channel==='tools'?saved[i]||'':options.some(o=>o.value===saved[i])?saved[i]:'');
   const complete=selected.length===count&&(channel!=='tools'||!saved.slice(count).some(Boolean));
   out.push({id,ownerId:row.id,label,count,options,selected,slots,complete,restricted,channel,equipmentIndex});
  };
  if(row.entry.kind==='background'&&Array.isArray(raw.ability)&&raw.ability.length){
   const options=backgroundAbilityOptions(row.entry).map(option=>({...option,entry:concept(row.entry,`abilities:${option.value}`,option.label,['背景属性分配记录；不会重复改写卡面的基础属性。'])}));
   push('abilities','背景属性',1,options,'abilities');
   const choice=out.at(-1);if(choice?.channel==='abilities')choice.hint=options.length?'保存背景声明的分配方案，不会再次叠加到已填写的基础属性。':'此背景属性结构尚未支持，原有记录保留；请查阅来源资料。';
  }
  const first=c.selections.find(s=>s.entry.kind==='class');
  const start=row.entry.kind==='class'?(first?.id===row.id?raw.startingProficiencies:raw.multiclassing?.proficienciesGained):undefined;
  for(const [field,channel,label] of [['skills','skills','熟练项'],['tools','tools','工具熟练'],['languages','languages','语言']] as const){
   const data=start?.[field]??raw[({skills:'skillProficiencies',tools:'toolProficiencies',languages:'languageProficiencies'})[field]];
   blocks(data).forEach((block,index)=>{
    const choose=block?.choose,count=choose?.count??block?.any;if(!count)return;
    // Publisher tools use typed items, not a `tool` boolean. Only explicit
    // tool categories qualify; vehicles, armor and unknown types stay out.
    const values=choose?.from??(field==='skills'?Object.keys(SKILLS):[...new Set((field==='languages'?getRulePool().filter(e=>e.raw._category==='language'):getItemPool().filter(e=>e.raw.tool||['AT','T','INS','GS'].includes(String(e.raw.type||'').split('|')[0]))).map(e=>e.id))]);
    const phbSource=c.edition==='2024'?'XPHB':'PHB';
    const skillRules=field==='skills'?getRulePool().filter(e=>e.raw._category==='skill'&&e.source===phbSource):undefined;
    const options=(values||[]).map((v:string)=>{
     const value=field==='skills'?skillKey(v):v,label=SKILLS[value]?.name||findById(v)?.name||v;
     const lowerLabel=label.toLowerCase();
     const found=field==='skills'?skillRules!.find(e=>[e.name,e.english,e.raw.ENG_name].some(n=>typeof n==='string'&&skillKey(n)===value)):findById(v)||selectedEntries.find(e=>e.source===row.entry.source&&[e.name,e.english].some(n=>n.toLowerCase()===lowerLabel))||(byName.get(lowerLabel)||[]).find(e=>e.source===row.entry.source);
     return {value,label,entry:found||concept(row.entry,value,label,[`${label}熟练：相关检定加入熟练加值；专精及其他修正另行计算。`]),unavailable:field==='tools'&&found&&!selectionAllowed(c,found)?'此选项来源或版本当前不可用，已有记录保留。':undefined};
    });
    push(`${channel}:${index}`,`${row.entry.kind==='class'?'起始':''}${label}`,count,options,channel);
   });
  }
  if(row.entry.kind==='class'&&row.id===first?.id||['background','race'].includes(row.entry.kind)){const data=equipmentBlocks(row.entry);
   if(data.length&&!sourceEquipmentShapeSupported(row.entry)){push('equipment:unsupported','起始装备',1,[],'equipment',-1);out.at(-1)!.hint='此起始装备结构尚未支持，原有记录保留；请查阅来源资料。';}
   else if(data.length===1){const keys=Object.keys(data[0]).filter(k=>k!=='_');push('equipment:0','起始装备',1,keys.length?keys.map(value=>({value,label:`方案 ${value}`,entry:equipmentOptionConcept(row.entry,0,value)})):[{value:'default',label:'固定起始装备',entry:concept(row.entry,'equipment:default','固定起始装备',row.entry.raw.startingEquipment?.entries||[])}],'equipment',keys.length?0:-1);}
   else if(data.length>1)push('equipment:bundle','起始装备',1,[{value:'default',label:'选择起始装备',entry:concept(row.entry,'equipment:bundle','起始装备',row.entry.raw.startingEquipment?.default||row.entry.raw.startingEquipment?.entries||[])}],'equipment',-1);
  }
  const contentOption=(node:any,index:number,path:string):ChoiceOption=>{
   const ref=node?.classFeature||node?.subclassFeature||node?.optionalfeature;
   const found=typeof ref==='string'?resolveInKnown(row.entry,ref,'feature',selectedEntries,catalog):undefined;
   const entry=found||(typeof node==='object'&&node?.name?{...row.entry,id:`${row.entry.id}#${path}:${index}`,kind:'feature' as const,name:node.name,english:node.ENG_name||node.name,entries:node.entries||[node.entry].filter(Boolean),raw:{...node,_category:'inlineChoice'},effects:node.effects,choices:undefined}:undefined);
   const label=entry?.name||String(ref||node?.name||node);
   return {value:entry?.id||`${path}:${index}`,label,entry:entry||concept(row.entry,`${path}:${index}`,label,[`引用尚未加载：${ref||label}`]),grant:entry,unavailable:entry?(selectionAllowed(c,entry)?undefined:'此选项来源尚未启用。'):'引用资料尚未加载，不能确认此项。'};
  };
  const walk=(nodes:unknown,path:string,depth=0)=>{
   if(depth>12)return;blocks(nodes).forEach((node,index)=>{
    const here=`${path}:${index}`;
    if(node?.type==='options'){push(`text-option:${here}`,row.entry.name,Number(node.count)||1,blocks(node.entries).map((v,i)=>contentOption(v,i,here)),'content');return;}
    if(node?.entries)walk(node.entries,here,depth+1);if(node?.items)walk(node.items,`${here}:items`,depth+1);
   });
  };
  walk(row.entry.entries,'entries');
  // A declared filter is an explicit candidate set, even when its wrapper is prose.
  for(const [index,text] of row.entry.entries.entries()){
   const category=sourceFeatFilterCategory(text);if(!category)continue;
   // Filter values are case-insensitive metadata (the source uses category=o,
   // while feat records use O). Preserve the exact source/edition identities.
   const id=`${row.id}:filter:${index}`;
   const others={...c,selections:c.selections.filter(s=>s.requirementId!==id)};
   const candidates=new Map<string,Entry>();
   for(const e of getFeatPool())if(!candidates.has(e.id)&&typeof e.raw.category==='string'&&e.raw.category.trim().toLowerCase()===category&&(e.edition==='both'||e.edition===c.edition))candidates.set(e.id,e);
   const options=[...candidates.values()].map(e=>({value:e.id,label:e.name,entry:e,grant:e,unavailable:candidateReason(others,e)}));
   push(`filter:${index}`,row.entry.name,1,options,'content');
   out.at(-1)!.catalogKind='feat';
  }
  for(const choice of row.entry.choices||[]){
   const options=(choice.options||choice.refs||[]).map(value=>{const entry=findById(value)||resolveInKnown(row.entry,value,choice.kind||'feature',selectedEntries,catalog),label=choice.optionLabels?.[value]||entry?.name||SKILLS[skillKey(value)]?.name||value;return {value,label,entry:entry||concept(row.entry,value,label,[choice.label]),grant:choice.kind?entry:undefined};});
   push(`custom:${choice.id}`,choice.label,choice.count,options,!choice.kind&&options.length>0&&options.every(o=>!!SKILLS[skillKey(o.value)])?'skills':'content');
  }
 }
 const sourceChoices=sourceClassChoices(c,catalog,selectedEntries),duplicates=new Set(sourceChoices.flatMap(choice=>choice.duplicateChoiceIds||[]));
 for(const choice of sourceChoices)if(choice.sourceProgression&&Object.values(c.classChoiceArchive||{}).some(archive=>archive.choiceId===choice.id&&choice.selected.includes(archive.selections[0].entry.id)&&!c.selections.some(row=>row.requirementId===choice.id&&row.entry.id===archive.selections[0].entry.id))){
  choice.complete=false;choice.hint='原授予与子项记录已保留，关联恢复前不会生效；来源特性停用时请先恢复原来源。';
 }
 return [...out.filter(choice=>!duplicates.has(choice.id)),...sourceChoices,...classSpellChoices(c,catalog)];
}
export function chooseSheetOption(c:Character,id:string,value:string,catalog:Entry[]=[]){
 const before=sheetChoices(c,catalog),choice=before.find(r=>r.id===id),option=choice?.options.find(o=>o.value===value);
 if(!choice||choice.restricted||!option||option.unavailable&&!(choice.channel==='tools'&&c.answers[id]?.includes(value)))throw Error(option?.unavailable||'此选择当前不可用。');
 if(choice.channel==='tools'||choice.sourceProgression){
  // Concept buttons must edit the recorded slots too, not their deduplicated
  // display. Removing one value cannot erase unrelated legacy records.
  const saved=c.answers[id]||[];
  if(saved.includes(value)){const slots=saved.map(v=>v===value?'':v);c.answers[id]=slots.some(Boolean)?slots:[];withdrawMissingReviewedFeats(c,id,slots);withdrawRemovedOptionalBindings(c,choice,saved,slots);resumeSheetChoice(c,id);finishBuiltinChoices(c,before,catalog);return;}
  const index=choice.count===1?0:choice.slots!.findIndex((v,i)=>i<choice.count&&!v);
  if(index<0)throw Error(`最多选择 ${choice.count} 项，请先取消一项。`);
  setSheetChoiceSlot(c,id,index,value,catalog);return;
 }
 if(choice.channel==='spells'){chooseClassSpell(c,choice,option.entry);resumeSheetChoice(c,id);finishBuiltinChoices(c,before,catalog);return;}
 const selected=choice.selected.includes(value)?choice.selected.filter(v=>v!==value):choice.count===1?[value]:[...choice.selected,value];
 if(selected.length>choice.count)throw Error(`最多选择 ${choice.count} 项，请先取消一项。`);
 if(choice.channel==='abilities'){const target=(c.backgroundChoices||={})[choice.ownerId]||={};target.abilities=selected.length?{...option.abilities}:{};}
 else if(choice.channel==='equipment'){const target=(c.backgroundChoices||={})[choice.ownerId]||={};(target.equipment||={})[String(choice.equipmentIndex)]=selected[0]||'';}
 else c.answers[id]=selected;
 resumeSheetChoice(c,id);finishBuiltinChoices(c,before,catalog);
}

export function choiceSource(c:Character,choice:SheetChoice):string{
 let row=c.selections.find(s=>s.id===choice.ownerId);const seen=new Set<string>();
 while(row?.parentId&&!seen.has(row.id)){seen.add(row.id);const parent=c.selections.find(s=>s.id===row!.parentId);if(!parent)break;row=parent;}
 return row?.id||choice.ownerId;
}
/** Presentation acknowledgements never change answers, eligibility or effects. */
export function sheetChoiceIgnored(c:Character,id:string,choice?:SheetChoice):boolean{
 if(c.featureLayout?.ignoredChoices?.includes(id))return true;
 if(c.featureLayout?.resumedChoices?.includes(id)||!c.featureLayout?.ignoredClassGrants||!id.includes(':class-'))return false;
 choice??=sheetChoices(c).find(row=>row.id===id);
 if(!choice||choice.sourceProgression!=='feat'||!choice.grantLevel)return false;
 const owner=c.selections.find(row=>row.id===choice!.ownerId),scope=c.featureLayout.ignoredClassGrants[choice.ownerId];
 return !!owner&&!!scope&&owner.entry.id===scope.entryId&&choice.grantLevel<=scope.level;
}
export const sheetChoicePending=(c:Character,choice:SheetChoice)=>!choice.complete&&!sheetChoiceIgnored(c,choice.id,choice);
/** Import/explicit legacy review affects filling presentation only. Old reviewed
 * root scopes remain readable without rewriting existing stored cards. */
export const sheetFillingReviewed=(c:Character)=>c.featureLayout?.fillingReviewed===true||!!c.featureLayout?.ignoredClassGrants&&Object.keys(c.featureLayout.ignoredClassGrants).length>0;
function resumeSheetChoice(c:Character,id:string){
 const layout=c.featureLayout;if(!layout)return;
 if(layout.ignoredChoices)layout.ignoredChoices=layout.ignoredChoices.filter(key=>key!==id);
 if(layout.ignoredClassGrants)layout.resumedChoices=[...new Set([...(layout.resumedChoices||[]),id])];
}
export function setSheetChoiceIgnored(c:Character,id:string,ignored:boolean,catalog:Entry[]=[]){
 const before=sheetChoices(c,catalog);if(!before.some(choice=>choice.id===id))throw Error('此选择已不适用，请重新打开特性。');
 const layout=c.featureLayout||={order:[],expanded:[]};
 layout.ignoredChoices=[...new Set([...(layout.ignoredChoices||[]).filter(key=>key!==id),...(ignored?[id]:[])])];
 // An explicit action after import stays discoverable. The explicit ignore
 // still wins in sheetChoiceIgnored; this marker only exempts it from the
 // import's presentation suppression, including after saving and reopening.
 if(ignored){if(sheetFillingReviewed(c))layout.resumedChoices=[...new Set([...(layout.resumedChoices||[]),id])];else layout.resumedChoices=layout.resumedChoices?.filter(key=>key!==id);}else resumeSheetChoice(c,id);
 if(ignored)finishBuiltinChoices(c,before,catalog);
 else setBuiltinOptionsVisible(c,choiceSource(c,before.find(choice=>choice.id===id)!),true);
}
/** A reviewed legacy card keeps real answers and suppresses only present gaps. */
export function ignoreUnfilledSheetChoices(c:Character,catalog:Entry[]=[]){
 const view=c.automation?{...c,automation:{...c.automation,enabled:true}}:c;
 const choices=sheetChoices(view,catalog),pending=choices.filter(choice=>!choice.complete);
 const layout=c.featureLayout||={order:[],expanded:[]};
 layout.fillingReviewed=true;
 layout.ignoredClassGrants=Object.fromEntries(c.selections.filter(row=>row.entry.kind==='class').map(row=>[row.id,{entryId:row.entry.id,level:row.level}]));
 delete layout.resumedChoices;
 layout.ignoredChoices=[...new Set([...(layout.ignoredChoices||[]),...pending.map(choice=>choice.id)])];
 if(layout.optionsVisible)layout.optionsVisible={};
}
export function builtinChoices(c:Character,ownerId:string,choices=sheetChoices(c)):SheetChoice[]{
 const firstLevel=c.selections.filter(s=>s.entry.kind==='class').reduce((n,s)=>n+s.level,0)===1;
 return choices.filter(r=>r.ownerId===ownerId&&(r.channel!=='equipment'||c.selections.find(row=>row.id===r.ownerId)?.entry.kind!=='class'||r.complete||firstLevel||c.featureLayout?.optionsVisible?.[ownerId]===true));
}
export function builtinOptionsVisible(c:Character,ownerId:string,choices=sheetChoices(c)):boolean{
 const source=choiceSource(c,{ownerId} as SheetChoice);
 return c.featureLayout?.optionsVisible?.[source]??choices.some(r=>choiceSource(c,r)===source&&sheetChoicePending(c,r)&&(r.channel!=='equipment'||c.selections.find(row=>row.id===r.ownerId)?.entry.kind!=='class'||c.selections.filter(s=>s.entry.kind==='class').reduce((n,s)=>n+s.level,0)===1));
}
export function setBuiltinOptionsVisible(c:Character,ownerId:string,visible:boolean){
 const layout=c.featureLayout||={order:[],expanded:[]};(layout.optionsVisible||={})[choiceSource(c,{ownerId} as SheetChoice)]=visible;
}
function finishBuiltinChoices(c:Character,before:SheetChoice[],catalog:Entry[]){
 const after=sheetChoices(c,catalog),sources=new Set(before.filter(r=>!r.complete).map(r=>choiceSource(c,r)));
 for(const source of sources)if(after.some(r=>choiceSource(c,r)===source)&&after.filter(r=>choiceSource(c,r)===source).every(r=>!sheetChoicePending(c,r))&&c.featureLayout?.optionsVisible)delete c.featureLayout.optionsVisible[source];
}
function withdrawMissingReviewedFeats(c:Character,id:string,slots:string[]){
 if(id.includes(':class-legacy-feat:')&&reviewedAlertStateValid(c.reviewedAlert))c.reviewedAlert={...c.reviewedAlert,bindings:c.reviewedAlert.bindings.filter(binding=>binding.choiceId!==id||slots.includes(binding.entryId))};
 if(id.includes(':class-legacy-feat:')&&c.reviewedObservant?.version===1)c.reviewedObservant={...c.reviewedObservant,bindings:c.reviewedObservant.bindings.filter(binding=>binding.choiceId!==id||slots.includes(binding.entryId))};
 if(id.includes(':class-legacy-feat:')&&c.reviewedLinguist?.version===1)c.reviewedLinguist={...c.reviewedLinguist,bindings:c.reviewedLinguist.bindings.filter(binding=>binding.choiceId!==id||slots.includes(binding.entryId))};
 if(id.includes(':class-legacy-feat:')&&c.reviewedSkilled?.version===1)c.reviewedSkilled={...c.reviewedSkilled,bindings:c.reviewedSkilled.bindings.filter(binding=>binding.choiceId!==id||slots.includes(binding.entryId))};
 for(const field of ['reviewedFeats','reviewedWeaponMaster'] as const){const store=c[field];if(id.includes(':class-legacy-feat:')&&store?.version===1)c[field]={...store,bindings:store.bindings.filter(binding=>binding.choiceId!==id||slots.includes(binding.entryId))};}
}
/** Explicit unlearning withdraws only this choice's removed activation intent.
 * Suspension, unchanged picks, moves and unrelated retained records are not edits. */
function withdrawRemovedOptionalBindings(c:Character,choice:SheetChoice,previous:string[],slots:string[]){
 if(choice.sourceProgression!=='optional'||c.infusions?.version!==1)return;
 const removed=new Set(previous.filter(value=>value&&!slots.includes(value)));
 if(!removed.size)return;
 try{validateInfusions(c.infusions);}catch{return;}
 c.infusions={...c.infusions,bindings:c.infusions.bindings.filter(binding=>binding.choiceId!==choice.id||!removed.has(binding.entryId))};
}
/** Slot edits validate and replace atomically, including already full choices. */
export function setSheetChoiceSlot(c:Character,id:string,index:number,value:string|undefined,catalog:Entry[]=[]){
 const before=sheetChoices(c,catalog),choice=before.find(r=>r.id===id);
 if(!choice||choice.restricted||['equipment','abilities'].includes(choice.channel)||!Number.isInteger(index)||index<0||index>=Math.max(choice.count,choice.slots?.length||0))throw Error('此选择位置当前不可用。');
 const option=value===undefined?undefined:choice.options.find(o=>o.value===value);
 if(value!==undefined&&(index>=choice.count||!option||option.unavailable))throw Error(option?.unavailable||'此条目不属于当前可选位置。');
 if(((choice.slots||choice.selected)[index]||undefined)===value)return;
 // Ordinary option edits only touch answers and option visibility. Keep atomic
 // validation without copying every source snapshot and inventory item again.
 // Spell allocation can modify selections, so it retains the full transaction.
 const draft=choice.channel==='spells'?structuredClone(c):{...c,answers:{...c.answers},featureLayout:c.featureLayout?{...c.featureLayout,optionsVisible:c.featureLayout.optionsVisible?{...c.featureLayout.optionsVisible}:undefined}:undefined};
 if(choice.channel==='spells')setClassSpellSlot(draft,choice,index,option?.entry);
 else {const slots=[...(choice.slots||choice.selected)];while(slots.length<choice.count)slots.push('');const old=slots[index],from=value?slots.indexOf(value):-1;if(from>=0&&from!==index)slots[from]=old||'';slots[index]=value||'';draft.answers[id]=slots;
  // Forgetting a learned infusion ends its owned target binding. A later
  // relearn must be explicitly activated again; source suspension is separate.
  // Explicitly forgetting/replacing a reviewed feat withdraws its consent.
  // Source disable and level suspension never edit the answer or intent.
  withdrawMissingReviewedFeats(draft,id,slots);
  withdrawRemovedOptionalBindings(draft,choice,c.answers[id]||[],slots);
  if(choice.sourceProgression&&option)draft.classChoiceSnapshots={...c.classChoiceSnapshots,...Object.fromEntries([option.entry,...(choice.evidenceEntries||[])].map(entry=>[entry.id,structuredClone(entry)]))};
 }
 resumeSheetChoice(draft,id);finishBuiltinChoices(draft,before,catalog);Object.assign(c,draft);
}
const classFeatRequirement=(id:string|undefined)=>!!id&&/:(?:class-feat|class-typed-feat):/.test(id);
const classChoiceGrant=(row:Selection)=>row.entry.kind==='feat'&&classFeatRequirement(row.requirementId)||invocationRecord(row.entry)&&!!row.requirementId?.includes(':class-optional:');
function parkClassChoiceGrant(c:Character,root:Selection){
 if(c.classChoiceArchive?.[root.id])throw Error('职业选择保留身份冲突，请保留角色备份。');
 const children=new Map<string,Selection[]>();for(const row of c.selections)if(row.parentId)children.set(row.parentId,[...children.get(row.parentId)||[],row]);
 const ids=new Set<string>(),tree:Selection[]=[],pending=[root];
 while(pending.length){const row=pending.shift()!;if(ids.has(row.id))continue;ids.add(row.id);tree.push(row);pending.push(...children.get(row.id)||[]);}
 const parent=c.selections.find(row=>row.id===root.parentId);
 c.classChoiceArchive={...c.classChoiceArchive,[root.id]:{choiceId:root.requirementId!,parent:parent?structuredClone(parent):undefined,selections:structuredClone(tree)}};
 c.classChoiceSnapshots={...c.classChoiceSnapshots,...Object.fromEntries([root.entry,...(parent?.entry.kind==='feature'?[parent.entry]:[])].map(entry=>[entry.id,structuredClone(entry)]))};
 c.selections=c.selections.filter(row=>!ids.has(row.id));
}
/** Normalize only proven aliases, before source-feature removal can cascade. */
export function preserveClassChoiceGrants(c:Character,catalog:Entry[]):boolean{
 if(!automationEnabled(c)){
  // Source features can still disappear during a disabled-automation level edit.
  // Park invocation descendants before that cascade, retaining manual children.
  let parked=false;for(const row of [...c.selections])if(invocationRecord(row.entry)&&classChoiceGrant(row)&&row.grantKey?.startsWith('choice:')&&c.selections.some(current=>current.id===row.id)){parkClassChoiceGrant(c,row);parked=true;}
  return parked;
 }
 let changed=false;
 const choices=sheetChoices(c,catalog).filter(choice=>!!choice.sourceProgression);
 for(const choice of choices)if(choice.duplicateChoiceIds?.length){
  if(!Object.hasOwn(c.answers,choice.id)&&choice.slots?.some(Boolean)){c.answers={...c.answers,[choice.id]:[...choice.slots]};changed=true;}
  for(const row of c.selections)if(row.entry.kind==='feat'&&choice.duplicateChoiceIds.some(alias=>row.requirementId===alias&&row.grantKey===`choice:${alias}:${row.entry.id}`)){
   row.requirementId=choice.id; // Keep selection ID, grant key and source ancestry.
   const parent=c.selections.find(parent=>parent.id===row.parentId);
   c.classChoiceSnapshots={...c.classChoiceSnapshots,[row.entry.id]:structuredClone(row.entry),...(parent?.entry.kind==='feature'?{[parent.entry.id]:structuredClone(parent.entry)}:{})};changed=true;
  }
 }
 for(const row of [...c.selections])if(classChoiceGrant(row)&&row.grantKey?.startsWith('choice:')){
  const choice=choices.find(choice=>choice.id===row.requirementId);
  if(!choice?.selected.includes(row.entry.id)||!choice.options.find(option=>option.value===row.entry.id)?.grant||invocationRecord(row.entry)&&row.parentId!==choice.grantOwnerId){parkClassChoiceGrant(c,row);changed=true;}
 }
 for(const [id,archive] of Object.entries(c.classChoiceArchive||{})){
  const root=archive.selections[0],choice=sheetChoices(c,catalog).find(choice=>choice.id===archive.choiceId&&!!choice.sourceProgression);
  if(!choice?.selected.includes(root.entry.id)||!choice.options.find(option=>option.value===root.entry.id)?.grant||invocationRecord(root.entry)&&root.parentId!==choice.grantOwnerId)continue;
  // Historical duplicate grants remain parked once a single identity is active.
  if(c.selections.some(row=>row.requirementId===choice.id&&row.entry.id===root.entry.id))continue;
  let parent=c.selections.find(row=>row.id===root.parentId),restoreParent:Selection|undefined;
  if(parent&&archive.parent&&(parent.entry.id!==archive.parent.entry.id||parent.grantKey!==archive.parent.grantKey||parent.parentId!==archive.parent.parentId))continue;
  if(!parent&&archive.parent){
   const saved=archive.parent;
   parent=c.selections.find(row=>row.parentId===saved.parentId&&row.entry.id===saved.entry.id&&row.grantKey===saved.grantKey);
   if(!parent&&saved.entry.kind==='feature'&&saved.grantKey?.startsWith('ref:')){
    const owner=c.selections.find(row=>row.id===saved.parentId&&row.id===choice.ownerId&&row.entry.kind==='class'),ref=saved.grantKey.slice(4),at=Number(ref.split('|')[3]);
    const declared=blocks(owner?.entry.raw.classFeatures).some(raw=>(typeof raw==='string'?raw:raw?.classFeature)===ref);
    if(owner&&declared&&Number.isSafeInteger(at)&&at>=1&&owner.level>=at&&selectionActive(c,owner)&&selectionEffectsAllowed(c,saved.entry)&&!c.dismissedFeatures?.includes(`${owner.id}|${saved.grantKey}`)&&(resolveEntryReference(ref,[saved.entry],'feature')||resolveEntryReference(ref,catalog,'feature'))?.id===saved.entry.id)restoreParent=structuredClone(saved);
   }
  }
  if(!parent&&!restoreParent||parent&&!selectionActive(c,parent))continue;
  const restored=structuredClone(archive.selections);restored[0].parentId=(parent||restoreParent)!.id;
  const additions=[...(restoreParent?[restoreParent]:[]),...restored];
  if(additions.some(row=>c.selections.some(current=>current.id===row.id)))throw Error('职业选择恢复身份冲突，请保留角色备份。');
  c.selections.push(...additions);delete c.classChoiceArchive![id];if(!Object.keys(c.classChoiceArchive!).length)delete c.classChoiceArchive;changed=true;
 }
 return changed;
}
/** Reconcile content only at the existing explicit edit/hydration boundary. */
export function syncChoiceContent(c:Character,catalog:Entry[]){
 if(!automationEnabled(c))return false;
 let changed=preserveClassChoiceGrants(c,catalog);const desired=new Map<string,{owner:string;entry:Entry;requirementId:string}>();
 // Resolve newly granted nested options in bounded passes without inventing answers.
 for(let pass=0;pass<12;pass++){
  let added=false;
  for(const choice of sheetChoices(c,catalog))if(choice.channel==='content')for(const value of choice.selected){
   const option=choice.options.find(o=>o.value===value);if(!option?.grant)continue;
   const retained=choice.sourceProgression?c.selections.find(row=>row.requirementId===choice.id&&row.entry.id===option.entry.id&&row.grantKey?.startsWith('choice:')):undefined;
   // An un-restorable saved tree must never be replaced by a fresh active grant.
   if(!retained&&choice.sourceProgression&&Object.values(c.classChoiceArchive||{}).some(archive=>archive.choiceId===choice.id&&archive.selections[0].entry.id===value))continue;
   const key=retained?.grantKey||`choice:${choice.id}:${value}`;desired.set(key,{owner:choice.grantOwnerId||choice.ownerId,entry:option.grant,requirementId:choice.id});
   if(!c.selections.some(s=>s.grantKey===key)){const hash=(text:string)=>{let a=2166136261,b=5381;for(const ch of text){a=Math.imul(a^ch.charCodeAt(0),16777619);b=Math.imul(b,33)^ch.charCodeAt(0);}return `${a>>>0}-${b>>>0}`;};const id=`chosen:${hash(key)}`;if(c.selections.some(s=>s.id===id))throw Error('选择条目身份冲突，请保留角色备份。');c.selections.push({id,entry:structuredClone(option.grant),level:1,quantity:1,equipped:false,parentId:choice.grantOwnerId||choice.ownerId,grantKey:key,requirementId:choice.id});changed=added=true;}
  }
  if(!added)break;
 }
 const removed=new Set(c.selections.filter(s=>s.grantKey?.startsWith('choice:')&&!desired.has(s.grantKey)).map(s=>s.id));
 for(const row of [...c.selections])if(removed.has(row.id)&&classChoiceGrant(row)){parkClassChoiceGrant(c,row);changed=true;}
 // A real removal must clean dependent spell settings and preserve spent-use
 // receipts, just like the direct remove button. Parked class-choice trees
 // have already left active selections and keep their archived references.
 for(const id of removed)if(c.selections.some(row=>row.id===id)){removeSelection(c,id,false);changed=true;}
 return changed;
}

export function equipmentCandidates(type:string,owner:Entry,catalog:Entry[]){
 const pool=catalog.length>64?(entryKindIndex(catalog).get('item')||[]):catalog;
 return pool.filter(e=>e.kind==='item'&&(e.edition==='both'||e.edition===owner.edition)&&(
  type==='weaponMartial'?e.raw.weaponCategory==='martial':type==='weaponSimple'?e.raw.weaponCategory==='simple':
  type==='toolArtisan'?String(e.raw.type||'').split('|')[0]==='AT':type==='instrumentMusical'?String(e.raw.type||'').split('|')[0]==='INS':type==='setGaming'?String(e.raw.type||'').split('|')[0]==='GS':
  type==='focusSpellcastingHoly'?e.raw.scfType==='holy':type==='focusSpellcastingArcane'?e.raw.scfType==='arcane':
  type==='focusSpellcastingDruidic'?e.raw.scfType==='druid':false));
}
/** An explicit one-time claim. Claimed items have no modifier/source lifetime. */
export function claimStartingEquipment(c:Character,id:string,value:string,catalog:Entry[],picks:Record<string,string>={}){
 const before=sheetChoices(c,catalog),choice=before.find(r=>r.id===id),owner=c.selections.find(s=>s.id===choice?.ownerId);
 if(!choice||choice.restricted||choice.channel!=='equipment'||!owner)throw Error('起始装备方案不可用。');
 if(!sourceEquipmentShapeSupported(owner.entry))throw Error('此起始装备结构尚未支持，请查阅来源资料。');
 if(!choice.options.some(o=>o.value===value))throw Error('起始装备方案不可用。');
 const sourceOwned=['background','race'].includes(owner.entry.kind),parts=sourceOwned?sourceEquipmentParts(owner.entry,choice.equipmentIndex!,value,picks):[],received=sourceEquipmentAlreadyReceived(c,owner),skipped=new Set<number>();let offset=0;for(const part of parts){for(let n=0;n<part.items.length;n++)if(received.has(part.key))skipped.add(offset+n);offset+=part.items.length;}
 const items=equipmentPackage(owner.entry,choice.equipmentIndex!,value,picks,true),grants:{entry:Entry;quantity:number}[]=[],claimedIds:string[]=[];let money=0;
 const selectedEntries=c.selections.map(s=>s.entry);
 for(const [index,item] of items.entries()){
  if(skipped.has(index))continue;
  validateEquipmentItem(item);
  if(sourceOwned&&(item==null||typeof item==='string'?!String(item??'').trim():typeof item!=='object'||!item.item&&!item.special&&!item.equipmentType&&item.value===undefined&&item.containsValue===undefined))throw Error('此起始装备条目尚未支持，请查阅来源资料。');
  const quantity=Number(item.quantity??1);if(!Number.isSafeInteger(quantity)||quantity<1||quantity>3000)throw Error('装备数量无效。');
  if(item.equipmentType){for(let n=0;n<quantity;n++){const entry=equipmentCandidates(item.equipmentType,owner.entry,catalog).find(e=>e.id===picks[`${index}:${n}`]);if(!entry)throw Error(`请先选择 ${equipmentTypeLabel(item.equipmentType)} 的具体装备。`);grants.push({entry,quantity:1});}continue;}
  const ref=typeof item==='string'?item:item.item;
  if(ref||item.special){const found=ref?(resolveEntryReference(ref,selectedEntries,'item')||resolveEntryReference(ref,catalog,'item')):undefined;if(ref)validateEquipmentReference(owner.entry,ref,found);const entry=found||{...owner.entry,id:`${owner.entry.id}#claimed:${ref||item.special}`,kind:'item' as const,name:item.special||String(ref).split('|')[0],english:item.special||String(ref).split('|')[0],entries:[`起始装备记录：${ref||item.special}`],raw:{_equipmentRef:ref},effects:undefined,choices:undefined};grants.push({entry,quantity});}
  if(item.value!==undefined||item.containsValue!==undefined){const coins=Number(item.value??item.containsValue??0)/100;if(!Number.isFinite(coins)||coins<0||coins>1000000)throw Error('起始金币数值无效。');money+=coins;}
  else if(!ref&&!item.special)throw Error('起始装备结构尚未支持，请查阅来源资料。');
 }
 if(c.selections.length+grants.length>3000)throw Error('角色条目数量达到上限。');
 if(inventoryState(c).coins.gp+money>1000000)throw Error('起始金币数值超过上限。');
 // All package and nested option validation precedes the one-time mutation.
 for(const grant of grants){const id=uid();c.selections.push({id,entry:structuredClone(grant.entry),quantity:grant.quantity,level:1,equipped:false});claimedIds.push(id);}
 const inv=c.inventory||=structuredClone(inventoryState(c));inv.coins.gp+=money;
 const target=(c.backgroundChoices||={})[owner.id]||={};(target.equipment||={})[String(choice.equipmentIndex)]=value;Object.assign(target.equipment,picks);
 if(sourceOwned)recordSourceEquipmentClaim(c,owner,parts,{[String(choice.equipmentIndex)]:value,...picks},claimedIds);
 resumeSheetChoice(c,id);finishBuiltinChoices(c,before,catalog);
}
