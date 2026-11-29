import {useCallback,useEffect,useMemo,useRef,useState} from 'react';
import type {Entry} from '../core/model';
import {createTextMatcher,normalizeSearch} from '../core/searchText';
import {entrySearchClient} from '../data/entrySearchClient';
import type {SearchRow} from '../data/entrySearchTask';

/** Send only searchable names/provenance, never rule bodies or character data. */
export function useEntrySearch(query:string,entries:Entry[],registry:Record<string,{name?:string}>){
 const trimmed=query.trim();
 const active=!!trimmed;
 const fastText=active&&entries.length<=8000&&!/[a-z]/.test(normalizeSearch(trimmed));
 const syncFound=useMemo(()=>{
  if(!fastText)return undefined;
  const matcher=createTextMatcher(trimmed);
  const found=new WeakSet<Entry>();
  for(const e of entries)if(matcher(e,registry[e.source]?.name||''))found.add(e);
  return found;
 },[fastText,trimmed,entries,registry]);

 const workerNeeded=active&&!fastText;
 const hadWorker=useRef(false);
 if(workerNeeded)hadWorker.current=true;
 const rows=useMemo<SearchRow[]>(()=>hadWorker.current?entries.map(({name,english,source})=>({name,english,source,sourceName:registry[source]?.name||''})):[],[workerNeeded,entries,registry]);
 const client=useMemo(()=>rows.length?entrySearchClient(rows):undefined,[rows]);
 const [result,setResult]=useState<{rows:SearchRow[];query:string;found:WeakSet<Entry>}>();
 const [status,setStatus]=useState('');
 useEffect(()=>()=>client?.dispose(),[client]);
 useEffect(()=>{
  if(!workerNeeded||!client){setStatus('');if(!active)setResult(undefined);return;}
  const controller=new AbortController();setStatus('正在搜索…');
  void client.search(query,controller.signal).then(indices=>{if(!indices||controller.signal.aborted)return;setResult({rows,query,found:new WeakSet(indices.map(i=>entries[i]))});setStatus('');},()=>{if(!controller.signal.aborted){setResult({rows,query,found:new WeakSet<Entry>()});setStatus('搜索失败，请重新输入或刷新页面后重试。');}});
  return()=>controller.abort();
 },[client,query,rows,entries,workerNeeded,active]);

 const blank=!active;
 const matches=useCallback((entry:Entry)=>blank||(fastText?!!syncFound?.has(entry):result?.rows===rows&&result.found.has(entry)),[blank,fastText,syncFound,result,rows]);
 return {matches,status:fastText?'':status,pending:workerNeeded&&(result?.rows!==rows||result.query!==query)};
}
