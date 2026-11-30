import type {Entry} from './model';

type Guarded<T>={length:number;first:Entry|undefined;last:Entry|undefined;value:T};
const CACHE_MIN_ENTRIES=256;
const nameIndexes=new WeakMap<readonly Entry[],Guarded<ReadonlyMap<string,readonly Entry[]>>>();
const kindIndexes=new WeakMap<readonly Entry[],Guarded<ReadonlyMap<Entry['kind'],readonly Entry[]>>>();
const idIndexes=new WeakMap<readonly Entry[],Guarded<ReadonlyMap<string,Entry>>>();

function readGuarded<T>(map:WeakMap<readonly Entry[],Guarded<T>>,entries:readonly Entry[]):T|undefined{
 if(entries.length<CACHE_MIN_ENTRIES)return undefined;
 const cached=map.get(entries);
 return cached&&cached.length===entries.length&&cached.first===entries[0]&&cached.last===entries[entries.length-1]?cached.value:undefined;
}
function writeGuarded<T>(map:WeakMap<readonly Entry[],Guarded<T>>,entries:readonly Entry[],value:T):T{
 if(entries.length>=CACHE_MIN_ENTRIES)map.set(entries,{length:entries.length,first:entries[0],last:entries[entries.length-1],value});
 return value;
}

/** Built for an immutable catalog snapshot; callers rebuild when that snapshot changes. */
export function entryNameIndex(entries:readonly Entry[]):ReadonlyMap<string,readonly Entry[]>{
 const cached=readGuarded(nameIndexes,entries);if(cached)return cached;
 const index=new Map<string,Entry[]>();
 for(const entry of entries){
  const a=entry.name.toLowerCase(),b=entry.english.toLowerCase(),at=a.trim(),bt=b.trim();
  const seen=new Set([a,b,at,bt]);
  for(const name of seen){
   const group=index.get(name);if(group)group.push(entry);else index.set(name,[entry]);
  }
 }
 return writeGuarded(nameIndexes,entries,index);
}

export function entryKindIndex(entries:readonly Entry[]):ReadonlyMap<Entry['kind'],readonly Entry[]>{
 const cached=readGuarded(kindIndexes,entries);if(cached)return cached;
 const index=new Map<Entry['kind'],Entry[]>();
 for(const entry of entries){
  const group=index.get(entry.kind);if(group)group.push(entry);else index.set(entry.kind,[entry]);
 }
 return writeGuarded(kindIndexes,entries,index);
}

export function entryIdIndex(entries:readonly Entry[]):ReadonlyMap<string,Entry>{
 const cached=readGuarded(idIndexes,entries);if(cached)return cached;
 const index=new Map<string,Entry>();
 for(const entry of entries)if(!index.has(entry.id))index.set(entry.id,entry);
 return writeGuarded(idIndexes,entries,index);
}
