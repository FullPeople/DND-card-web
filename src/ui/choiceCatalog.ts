import {editionAllows,selectionAllowed,selectionEffectsAllowed,skillKey,type Character,type Entry} from '../core/model';
import {entryKindIndex} from '../core/entryNameIndex';
import type {ChoiceOption,SheetChoice} from '../core/automation/choices';
import {facetsFor,tabOf,type FacetSelection,type LibraryTab} from './libraryData';

const key=(s:unknown)=>String(s||'').trim().toLowerCase();
const wikiEntry=(entry:Entry)=>!entry.raw._choiceConcept&&entry.raw._category!=='inlineChoice'&&!entry.raw._custom;
const identityCache=new WeakMap<Entry,string>();
function identity(entry:Entry):string{
 const cached=identityCache.get(entry);if(cached!==undefined)return cached;
 const value=`${entry.kind}\0${entry.source}\0${key(entry.english||entry.name)}\0${key(entry.raw.className)}\0${key(entry.raw.classSource)}\0${key(entry.raw.level)}\0${key(entry.raw._category)}`;
 identityCache.set(entry,value);
 return value;
}
const choiceAllows=(c:Character,choice:SheetChoice,entry:Entry)=>choice.sourceProgression?selectionEffectsAllowed(c,entry)&&(entry.edition==='both'||choice.ownerEdition==='both'||entry.edition===choice.ownerEdition):selectionAllowed(c,entry)&&(choice.channel==='tools'||editionAllows(entry,c.edition));

/** Resolve candidates in one catalog pass, including older saved entry aliases. */
export function choiceEntryMatcher(c:Character,choice:SheetChoice):(entry:Entry)=>ChoiceOption|undefined{
 const ids=new Map<string,number>(),identities=new Map<string,number>(),skills=new Map<string,ChoiceOption>();
 choice.options.forEach((option,index)=>{if(choice.channel==='skills'){if(!skills.has(option.value))skills.set(option.value,option);return;}if(!wikiEntry(option.entry))return;if(!ids.has(option.entry.id))ids.set(option.entry.id,index);const alias=identity(option.entry);if(!identities.has(alias))identities.set(alias,index);});
 return entry=>{
  if(!choiceAllows(c,choice,entry))return;
  if(choice.channel==='skills'){
   if(entry.kind!=='rule'||entry.raw._category!=='skill'||entry.source!==(c.edition==='2024'?'XPHB':'PHB'))return;
   // Preserve choice order when translated and English aliases identify different options.
   const matches=[entry.name,entry.english,entry.raw.ENG_name].flatMap(name=>typeof name==='string'?skills.get(skillKey(name))||[]:[]);
   return matches.reduce<ChoiceOption|undefined>((found,option)=>!found||choice.options.indexOf(option)<choice.options.indexOf(found)?option:found,undefined);
  }
  const direct=ids.get(entry.id),alias=identities.get(identity(entry)),index=direct===undefined?alias:alias===undefined?direct:Math.min(direct,alias);
  return index===undefined?undefined:choice.options[index];
 };
}
export function optionForEntry(c:Character,choice:SheetChoice,entry:Entry):ChoiceOption|undefined{
 if(!choiceAllows(c,choice,entry))return;
 if(choice.channel==='skills'){
  if(entry.kind!=='rule'||entry.raw._category!=='skill'||entry.source!==(c.edition==='2024'?'XPHB':'PHB'))return;
  return choice.options.find(o=>[entry.name,entry.english,entry.raw.ENG_name].some(n=>typeof n==='string'&&skillKey(n)===o.value));
 }
 return choice.options.find(o=>wikiEntry(o.entry)&&(o.entry.id===entry.id||o.entry.kind===entry.kind&&o.entry.source===entry.source&&key(o.entry.english||o.entry.name)===key(entry.english||entry.name)&&['className','classSource','level','_category'].every(k=>key(o.entry.raw[k])===key(entry.raw[k]))));
}
export function choiceCatalog(c:Character,choice:SheetChoice,catalog:Entry[]):{wiki:boolean;tab:LibraryTab;entries:Entry[];filters:FacetSelection}{
 const match=choiceEntryMatcher(c,choice);
 let pool:readonly Entry[]=catalog;
 if(catalog.length>64){
  const byKind=entryKindIndex(catalog);
  if(choice.channel==='skills')pool=byKind.get('rule')||[];
  else{
   const kinds=new Set<Entry['kind']>();
   if(choice.catalogKind)kinds.add(choice.catalogKind);
   for(const o of choice.options)if(wikiEntry(o.entry))kinds.add(o.entry.kind);
   pool=kinds.size===1?(byKind.get([...kinds][0])||[]):kinds.size>1?[...kinds].flatMap(k=>byKind.get(k)||[]):[];
  }
 }
 const matched:{entry:Entry;option:ChoiceOption}[]=[];
 for(const entry of pool){const option=match(entry);if(option)matched.push({entry,option});}
 const entries=matched.map(row=>row.entry),values=new Set(matched.map(row=>row.option.value));
 const wiki=!!choice.catalogKind&&choice.options.every(o=>wikiEntry(o.entry))||['skills','spells'].includes(choice.channel)||choice.channel==='tools'&&choice.options.every(o=>wikiEntry(o.entry))||choice.channel!=='equipment'&&choice.options.length>0&&choice.options.every(o=>o.unavailable==='引用资料尚未加载，不能确认此项。'||values.has(o.value));
 const tab:LibraryTab=choice.channel==='skills'?'rule':choice.channel==='tools'?'item':choice.channel==='spells'?'spell':choice.catalogKind==='feat'?'feat':entries[0]?tabOf(entries[0]):'class';
 const filters:FacetSelection={};
 if(wiki){const owner=c.selections.find(s=>s.id===choice.ownerId),phb=c.edition==='2024'?'XPHB':'PHB',sources=[...new Set(entries.map(e=>e.source))];filters.source={include:choice.channel==='skills'||choice.channel==='spells'&&(sources.includes(phb)||!sources.length)?[phb]:sources.includes(owner?.entry.source||'')?[owner!.entry.source]:sources,exclude:[]};
  if(choice.channel==='skills')filters.type={include:['技能'],exclude:[]};
  if(choice.channel==='spells'){filters.level={include:choice.spellKind==='cantrips'?['0']:[...new Set(entries.map(e=>String(e.raw.level)))],exclude:[]};const aliases=[owner?.entry.name,owner?.entry.english,owner?.entry.raw.ENG_name].filter(Boolean).map(key),facet=facetsFor('spell').find(f=>f.key==='classList'),classes=[...new Set(entries.flatMap(e=>facet?.values(e)||[]))].filter(name=>aliases.includes(key(name)));if(classes.length)filters.classList={include:classes,exclude:[]};}
 }
 return {wiki,tab,entries,filters};
}
