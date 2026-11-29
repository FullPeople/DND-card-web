import type {Entry} from './model';

const nameIndexes=new WeakMap<readonly Entry[],ReadonlyMap<string,readonly Entry[]>>();
const kindIndexes=new WeakMap<readonly Entry[],ReadonlyMap<Entry['kind'],readonly Entry[]>>();
const idIndexes=new WeakMap<readonly Entry[],ReadonlyMap<string,Entry>>();

/** Built for an immutable catalog snapshot; callers rebuild when that snapshot changes. */
export function entryNameIndex(entries:readonly Entry[]):ReadonlyMap<string,readonly Entry[]>{
 const cached=nameIndexes.get(entries);if(cached)return cached;
 const index=new Map<string,Entry[]>();
 for(const entry of entries){
  const a=entry.name.toLowerCase(),b=entry.english.toLowerCase(),at=a.trim(),bt=b.trim();
  const seen=new Set([a,b,at,bt]);
  for(const name of seen){
   const group=index.get(name);if(group)group.push(entry);else index.set(name,[entry]);
  }
 }
 nameIndexes.set(entries,index);
 return index;
}

export function entryKindIndex(entries:readonly Entry[]):ReadonlyMap<Entry['kind'],readonly Entry[]>{
 const cached=kindIndexes.get(entries);if(cached)return cached;
 const index=new Map<Entry['kind'],Entry[]>();
 for(const entry of entries){
  const group=index.get(entry.kind);if(group)group.push(entry);else index.set(entry.kind,[entry]);
 }
 kindIndexes.set(entries,index);
 return index;
}

export function entryIdIndex(entries:readonly Entry[]):ReadonlyMap<string,Entry>{
 const cached=idIndexes.get(entries);if(cached)return cached;
 const index=new Map<string,Entry>();
 for(const entry of entries)if(!index.has(entry.id))index.set(entry.id,entry);
 idIndexes.set(entries,index);
 return index;
}
