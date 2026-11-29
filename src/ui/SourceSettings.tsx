import './sourceCatalog.css';
import {GearIcon,CloseIcon} from './icons';
import {ClearableSearch} from './ClearableSearch';
import {SOURCE_GROUPS,sourceGroup,setSourceGroup} from '../core/sourceCatalog';
import {startTransition,useEffect,useMemo,useRef,useState} from 'react';
import {VirtualList} from './VirtualList';
import {KIND_LABELS,type Character,type Entry} from '../core/model';
import {decodeProfile,encodeProfile} from '../core/profileCode';
import {compareSources,useSources,type SourceMode} from './SourceName';
import {tabOf,LIBRARY_TABS} from './libraryData';

export function SourceSettings({c,entries,edit,readOnly=false,summary=false,changeMode}:{c:Character;entries:Entry[];edit:(action:(draft:Character)=>void,mode?:SourceMode)=>void;readOnly?:boolean;summary?:boolean;changeMode?:(mode:SourceMode)=>void}){
 const {registry,format,mode,setMode:localSetMode}=useSources();
 const setMode=changeMode||localSetMode;
 const [search,setSearch]=useState(''),[active,setActive]=useState(''),[entrySearch,setEntrySearch]=useState(''),[category,setCategory]=useState('all'),[code,setCode]=useState(''),[error,setError]=useState(''),[copied,setCopied]=useState(false);
 const [expandAll,setExpandAll]=useState<boolean|undefined>(undefined);
 const [optimisticSources,setOptimisticSources]=useState<string[]|null>(null);
 const modal=useRef<HTMLDialogElement>(null);

 useEffect(()=>{setOptimisticSources(null);},[c.profile.enabledSources]);
 useEffect(()=>{if(active){modal.current?.showModal();}return()=>modal.current?.close();},[active]);

 const effectiveEnabled=optimisticSources??c.profile.enabledSources;
 const enabledSet=useMemo(()=>new Set(effectiveEnabled),[effectiveEnabled]);

 // Group and count once per catalog snapshot, decoupled from enabledSources toggles!
 const baseGrouped=useMemo(()=>{
  const m=new Map<string,Entry[]>();
  for(const e of entries){
   let list=m.get(e.source);
   if(!list){list=[];m.set(e.source,list);}
   list.push(e);
  }
  return m;
 },[entries]);

 const counts=useMemo(()=>{
  const out=new Map<string,[string,number][]>();
  for(const [source,rows] of baseGrouped){
   const tally=new Map<string,number>();
   for(const e of rows){const key=KIND_LABELS[e.kind];tally.set(key,(tally.get(key)||0)+1);}
   out.set(source,[...tally]);
  }
  return out;
 },[baseGrouped]);

 const extraEnabledKey=useMemo(()=>c.profile.enabledSources.filter(s=>!baseGrouped.has(s)).sort().join('\0'),[baseGrouped,c.profile.enabledSources]);
 const allKnownSources=useMemo(()=>{
  const keys=new Set<string>(baseGrouped.keys());
  if(extraEnabledKey)for(const s of extraEnabledKey.split('\0'))if(s)keys.add(s);
  return [...keys].sort((a,b)=>compareSources(a,b,registry));
 },[baseGrouped,extraEnabledKey,registry]);

 const groupMembers=useMemo(()=>{
  const map=new Map<string,string[]>();
  for(const g of SOURCE_GROUPS)map.set(g,[]);
  for(const id of allKnownSources){
   const g=sourceGroup(id,registry,baseGrouped.get(id));
   const list=map.get(g);
   if(list)list.push(id);
  }
  return map;
 },[allKnownSources,registry,baseGrouped]);

 const rows=baseGrouped.get(active)||[];
 const categories=useMemo(()=>[...new Set(rows.map(tabOf))],[rows]);
 const filtered=useMemo(()=>{
  const q=entrySearch.trim().toLowerCase();
  return rows.filter(e=>(category==='all'||tabOf(e)===category)&&(!q||`${e.name} ${e.english}`.toLowerCase().includes(q)));
 },[rows,category,entrySearch]);
 const disabled=useMemo(()=>new Set(c.profile.disabledEntries||[]),[c.profile.disabledEntries]);

 function applySourceEdit(computeNext:(prev:string[])=>string[],mutateExtra?:(draft:Character)=>void){
  if(readOnly)return;
  const nextList=computeNext(effectiveEnabled);
  setOptimisticSources(nextList);
  startTransition(()=>{
   edit(d=>{
    d.profile.enabledSources=nextList;
    mutateExtra?.(d);
   });
  });
 }

 function setEntries(list:Entry[],enabled:boolean){
  edit(draft=>{
   const ids=new Set(draft.profile.disabledEntries||[]);
   for(const e of list)if(enabled)ids.delete(e.id);else ids.add(e.id);
   draft.profile.disabledEntries=[...ids];
  });
 }

 const queryLower=search.trim().toLowerCase();

 return <>
  {summary?<section className="settings-section source-summary"><h3>已开启扩展 <small>{effectiveEnabled.length}</small></h3>{allKnownSources.filter(s=>enabledSet.has(s)).map(source=>{const restricted=(baseGrouped.get(source)||[]).filter(e=>disabled.has(e.id));return <div className="source-summary-book" key={source}><strong>{format(source)}</strong>{restricted.length>0&&<details><summary>禁用条目 · {restricted.length}</summary><ul>{restricted.map(e=><li key={e.id}><s>{e.name}</s><small>{KIND_LABELS[e.kind]}</small></li>)}</ul></details>}</div>;})}</section>:<section className="settings-section source-settings">
   <div className="source-settings-head">
    <h3>资料来源 <small>{effectiveEnabled.length} / {allKnownSources.length}</small></h3>
    <div className="dialog-actions source-quick-actions">
     <button type="button" disabled={readOnly} onClick={()=>applySourceEdit(()=>['PHB','XPHB'],d=>{delete d.profile.autoSourceDefaults;})}>仅基础规则</button>
     <button type="button" disabled={readOnly} onClick={()=>applySourceEdit(()=>allKnownSources)}>全部开启</button>
     <button type="button" disabled={readOnly} onClick={()=>applySourceEdit(()=>[],d=>{delete d.profile.autoSourceDefaults;})}>全部禁用</button>
     <button type="button" onClick={()=>setExpandAll(v=>!v)}>{expandAll?'收起分组':'展开分组'}</button>
    </div>
   </div>

   <div className="profile-transfer">
    <span className="profile-transfer-label">配置码</span>
    <input type="text" aria-label="规则配置码" placeholder="导出或粘贴配置码…" value={code} onChange={e=>setCode(e.target.value)} spellCheck={false}/>
    <div className="dialog-actions profile-transfer-actions">
     <button type="button" onClick={async()=>{try{setError('');setCode(await encodeProfile({version:1,edition:c.edition,profile:c.profile,sourceDisplay:mode}));}catch(e){setError(String(e));}}}>导出配置</button>
     <button type="button" disabled={readOnly||!code.trim()} onClick={async()=>{try{setError('');const data=await decodeProfile(code);setOptimisticSources(data.profile.enabledSources);edit(d=>{d.edition=data.edition;d.profile=data.profile;},data.sourceDisplay);setMode(data.sourceDisplay);}catch{setError('配置码无效或已损坏。');}}}>导入配置</button>
     <button type="button" disabled={!code} onClick={async()=>{try{await navigator.clipboard.writeText(code);setCopied(true);setTimeout(()=>setCopied(false),1200);}catch{setError('无法访问剪贴板，请选中配置码复制。');}}}>{copied?'已复制':'复制'}</button>
    </div>
    {error&&<p role="alert" className="profile-transfer-error">{error}</p>}
   </div>

   <ClearableSearch label="筛选资料来源" className="source-search" placeholder="查找书名或简写…" value={search} change={setSearch}/>

   <div className="source-groups">
    {SOURCE_GROUPS.map(group=>{
     const members=groupMembers.get(group)||[];
     const visible=queryLower?members.filter(id=>`${id} ${registry[id]?.name||''}`.toLowerCase().includes(queryLower)):members;
     const enabled=members.reduce((n,id)=>n+(enabledSet.has(id)?1:0),0);
     const isOpen=queryLower?true:expandAll;
     return <details className="source-group" key={group} {...(isOpen!==undefined?{open:isOpen}:{})}>
      <summary>
       <strong>{group}</strong>
       <small className="source-group-badge">{enabled}/{members.length}</small>
       <label className="source-group-all" onClick={e=>e.stopPropagation()}>
        <span>全选</span>
        <input type="checkbox" aria-label={`启用${group}`} disabled={readOnly||!members.length} checked={members.length>0&&enabled===members.length} ref={el=>{if(el)el.indeterminate=enabled>0&&enabled<members.length;}} onChange={e=>{
         const checked=e.target.checked;
         if(readOnly)return;
         const draftProfile={...c.profile,enabledSources:[...effectiveEnabled]};
         setSourceGroup(draftProfile,members,checked);
         setOptimisticSources(draftProfile.enabledSources);
         startTransition(()=>{edit(d=>setSourceGroup(d.profile,members,checked));});
        }}/>
       </label>
      </summary>
      {!visible.length&&<p className="source-group-note">无匹配书籍</p>}
      <div className="source-books">
       {visible.map(source=>{
        const isOn=enabledSet.has(source);
        const bookCounts=counts.get(source)||[];
        const restrictedCount=(baseGrouped.get(source)||[]).reduce((n,e)=>n+(disabled.has(e.id)?1:0),0);
        return <div className={`source-book ${isOn?'is-enabled':''}`} data-enabled={isOn} key={source}>
         <label className="source-book-card">
          <input type="checkbox" disabled={readOnly} checked={isOn} onChange={e=>{
           const checked=e.target.checked;
           applySourceEdit(prev=>checked?[...new Set([...prev,source])]:prev.filter(s=>s!==source));
          }}/>
          <span className="source-book-info">
           <span className="source-book-title"><strong>{format(source)}</strong>{registry[source]?.date&&<small>{registry[source]?.date}</small>}{restrictedCount>0&&<em className="source-restricted-pill">限 {restrictedCount}</em>}</span>
           {bookCounts.length>0&&<span className="source-counts">{bookCounts.map(([kind,count])=><span key={kind}>{kind} {count}</span>)}</span>}
          </span>
         </label>
         <button type="button" aria-label={`设置来源 ${source}`} title="筛选本书条目" className="source-gear" aria-expanded={active===source} onClick={()=>{setActive(source);setCategory('all');setEntrySearch('');}}><GearIcon/></button>
        </div>;
       })}
      </div>
     </details>;
    })}
   </div>
  </section>}
  {active&&<dialog aria-modal="true" className="dialog source-dialog" ref={modal} aria-label={`来源设置 ${format(active)}`} onCancel={e=>{e.preventDefault();e.stopPropagation();setActive('');}} onClick={e=>{e.stopPropagation();if(e.target===e.currentTarget)setActive('');}}>
   <header className="dialog-head"><h2>{format(active)}</h2><button type="button" aria-label="关闭来源设置" onClick={()=>setActive('')}><CloseIcon/></button></header>
   <div className="dialog-body source-entry-settings">
    <ClearableSearch label="搜索来源内条目" value={entrySearch} change={setEntrySearch} placeholder="搜索本书条目…"/>
    <div className="source-categories"><button type="button" aria-pressed={category==='all'} onClick={()=>setCategory('all')}>全部</button>{categories.map(k=><button type="button" key={k} aria-pressed={category===k} onClick={()=>setCategory(k)}>{LIBRARY_TABS[k]}</button>)}</div>
    <div className="dialog-actions"><button type="button" disabled={readOnly} onClick={()=>setEntries(filtered,true)}>启用当前结果</button><button type="button" disabled={readOnly} onClick={()=>setEntries(filtered,false)}>禁用当前结果</button><span>{filtered.length} 项</span></div>
    <VirtualList items={filtered} rowHeight={32} className="source-entries" label="来源内条目" resetKey={`${active}:${category}:${entrySearch}`} itemKey={e=>e.id} renderRow={e=><label className={enabledSet.has(active)&&disabled.has(e.id)?'entry-disabled':''}><input type="checkbox" disabled={readOnly} aria-label={`启用条目 ${e.name}`} checked={!disabled.has(e.id)} onChange={ev=>setEntries([e],ev.target.checked)}/><span>{e.name}<small>{KIND_LABELS[e.kind]}</small></span></label>}/>
   </div>
  </dialog>}
 </>;
}
