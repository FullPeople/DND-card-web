import {standalone} from './buildMode';
import {workspaceConnection,workspaceRecoveryKey} from './workspaceDatabase';
import type { Character, Entry, Raw, RulePack } from '../core/model';
import type {SiteSources} from '../core/siteSources';
import {qqRoom,readRoom,saveRoom,roomState,beginRoomWrite,roomScopeKey,roomWriteReceipt,roomChangeScope} from '../cloud/room';
import {characterHash} from '../cloud/sync';
import {workspaceIdentity} from './workspaceIdentity';
export interface Workspace { schemaVersion: 1; characters: Character[]; activeId: string; packs: RulePack[]; customEntries?:Entry[]; siteSources?:SiteSources; legacySourceProfiles?:Record<string,SiteSources> }
const db=workspaceConnection(workspaceIdentity.database);
const cacheDb=workspaceIdentity.cacheDatabase===workspaceIdentity.database?db:workspaceConnection(workspaceIdentity.cacheDatabase);
export async function loadWorkspace(navigation=false): Promise<Workspace | undefined> {
  if(!qqRoom){
    const database=await db(),tx=database.transaction('documents','readonly');
    const [workspace,activeId]=await Promise.all([tx.store.get('workspace'),navigation?tx.store.get('workspace-active-id'):undefined]);
    const recovery=!workspace&&await tx.store.get(workspaceRecoveryKey);await tx.done;
    if(recovery)throw Error('本机存储结构已修复，已有记录未覆盖。请从 JSON 备份恢复角色簿。');
    return workspace&&typeof activeId==='string'&&workspace.characters.some((card:Character)=>card.id===activeId)?{...workspace,activeId}:workspace;
  }
  const remote=await readRoom(),database=await db(),scopeKey=await roomScopeKey(),draft=await database.get('documents','room-pending') as {workspace:Workspace;revision:number;scopeKey?:string}|undefined;
  if(draft&&(!draft.scopeKey||draft.scopeKey===scopeKey))return draft.workspace;
  return {schemaVersion:1,characters:[remote.character],activeId:remote.character.id,packs:remote.character.rulePacks||[]};
}
export async function saveWorkspace(workspace: Workspace): Promise<void> {
  const operation=qqRoom?beginRoomWrite(roomState()?.revision??0):undefined;
  const database = await db(); const tx = database.transaction('documents', 'readwrite');
  // Observe the transaction as soon as it exists: a failed request can reject
  // before control reaches its completion await. Preserve the original error.
  const completed=tx.done.then(()=>({ok:true as const}),error=>({ok:false as const,error}));
  try{
    if(await tx.store.get(workspaceRecoveryKey))throw Error('请先从 JSON 备份恢复角色簿；现有记录未覆盖。');
    const previous = await tx.store.get('workspace');
    if (previous) await tx.store.put(previous, 'backup');
    await tx.store.delete('workspace-active-id');
    await tx.store.put(workspace, 'workspace');
    const result=await completed;if(!result.ok)throw result.error;
  }catch(error){
    try{tx.abort();}catch{/* The transaction may already have finished aborting. */}
    await completed;throw error;
  }
  if(standalone&&!qqRoom&&typeof BroadcastChannel!=='undefined'){const channel=new BroadcastChannel('dnd-card-workspace');channel.postMessage({saved:true});channel.close();}
  if(qqRoom){
    if(workspace.characters.length!==1||workspace.activeId!==operation!.characterId)throw Error('房间卡不能创建、替换或删除云端原卡。');
    const database=await db(),scopeKey=await roomScopeKey(operation!.scope),pending=await database.get('documents','room-pending') as {revision:number;scopeKey?:string;operationId?:string;workspace:Workspace}|undefined;
    if(pending&&!pending.scopeKey)throw Error('旧房间草稿尚未核对，请先导出草稿并核对云端版本。');
    if(pending&&pending.scopeKey!==scopeKey)await database.put('documents',pending,'room-recovery:'+crypto.randomUUID());
    if(pending?.scopeKey===scopeKey)operation!.revision=pending.revision;
    await database.put('documents',{workspace,revision:operation!.revision,scopeKey,operationId:operation!.id},'room-pending');
    try{await saveRoom(workspace.characters[0],operation!.revision,operation);}finally{
      const receipt=await roomWriteReceipt(operation!);await database.put('documents',receipt,'room-write:'+operation!.id);
      const tx=database.transaction('documents','readwrite'),latest=await tx.store.get('room-pending') as {operationId?:string;workspace:Workspace}|undefined;
      if(latest?.operationId===operation!.id){if(operation!.phase==='confirmed'&&operation!.scope===roomChangeScope())await tx.store.delete('room-pending');else await tx.store.put({...latest,receipt},'room-pending');}await tx.done;
    }
  }
}
export async function saveWorkspaceSelection(workspace:Workspace):Promise<void>{
  if(qqRoom)throw Error('Room saves require the full document transaction');
  if(!workspace.characters.some(card=>card.id===workspace.activeId))throw Error('Selected character is not in this workspace');
  const tx=(await db()).transaction('documents','readwrite');
  await tx.store.put(workspace.activeId,'workspace-active-id');await tx.done;
  if(standalone&&typeof BroadcastChannel!=='undefined'){const channel=new BroadcastChannel('dnd-card-workspace');channel.postMessage({saved:true});channel.close();}
}
export async function hasRoomDraft(){if(!qqRoom)return false;const scopeKey=await roomScopeKey(),draft=await (await db()).get('documents','room-pending');return !!draft&&(!draft.scopeKey||draft.scopeKey===scopeKey);}
export async function archiveRoomDraft(){if(!qqRoom)return;const database=await db(),tx=database.transaction('documents','readwrite'),draft=await tx.store.get('room-pending');if(draft)await tx.store.put(draft,'room-recovery:'+Date.now());await tx.store.delete('room-pending');await tx.done;}
export async function restoreBackup(): Promise<Workspace | undefined> { return (await db()).get('documents', 'backup'); }
export async function readCache(key: string): Promise<{ body: Raw; revision: string } | undefined> { return (await cacheDb()).get('cache', key); }
export async function writeCache(key: string, data: { body: Raw; revision: string }): Promise<void> { await (await cacheDb()).put('cache', data, key); }
export function download(name: string, value: unknown, type = 'application/json'): void {
  const text = typeof value === 'string' ? value : JSON.stringify(value, null, 2);
  downloadBlob(name,new Blob([text], { type: `${type};charset=utf-8` }));
}
export function downloadBlob(name:string,blob:Blob):void{
 const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),10000);
}
export function pickFile(accept = '.json'): Promise<File | undefined> {
 return new Promise(resolve=>{
  const input=document.createElement('input');
  input.type='file';input.accept=accept;input.dataset.filePicker='true';
  Object.assign(input.style,{position:'fixed',width:'1px',height:'1px',opacity:'0',pointerEvents:'none'});
  const parent=[...document.querySelectorAll('dialog[open]')].at(-1)||document.body;parent.append(input);
  let done=false;
  // A window focus event can precede the Windows chooser closing. Never detach
  // its owner or force focus while that native modal is still unwinding.
  const finish=(event:Event)=>{event.stopPropagation();if(done)return;done=true;const file=input.files?.[0];setTimeout(()=>{input.remove();resolve(file);},0);};
  input.addEventListener('change',finish,{once:true});input.addEventListener('cancel',finish,{once:true});
  input.click();
 });
}

/** A single recoverable draft per remote identity, separate from the character book. */
export async function saveRecovery(character:Character){const database=await db();const key='recovery:'+character.id;const tx=database.transaction('documents','readwrite');const old=await tx.store.get(key);if(!old||old.revision<=character.revision)await tx.store.put(structuredClone(character),key);await tx.done;}
export async function loadRecoveries(legacyIds:readonly string[]=[]):Promise<Character[]>{
 const database=await db(),keys=await database.getAllKeys('documents');
 const own=await Promise.all(keys.filter(key=>String(key).startsWith('recovery:')).map(key=>database.get('documents',key) as Promise<Character>));
 if(!workspaceIdentity.legacyRecoveries||!legacyIds.length)return own;
 const legacy=await cacheDb(),allowed=new Set(legacyIds);
 const old=await Promise.all([...allowed].map(id=>legacy.get('documents','recovery:'+id) as Promise<Character|undefined>));
 // Keep distinct revisions as separate export records. Never merge old drafts
 // into the current book or overwrite an authoritative remote document.
 return [...own,...old.filter((card):card is Character=>!!card&&allowed.has(card.id))];
}

export interface CloudBinding {accountId:string;cloudId:string;revision:number}
export async function loadCloudBindings():Promise<Record<string,CloudBinding>>{
 const database=await db(),keys=await database.getAllKeys('documents');
 const pairs=await Promise.all(keys.filter(key=>String(key).startsWith('cloud-binding:')).map(async key=>[String(key).slice(14),await database.get('documents',key)] as const));return Object.fromEntries(pairs);
}
export async function saveCloudBinding(localId:string,binding:CloudBinding){await (await db()).put('documents',binding,'cloud-binding:'+localId);}
export async function stageCloudDraft(character:Character,binding:CloudBinding):Promise<string>{
 const hash=await characterHash(character),database=await db(),tx=database.transaction('documents','readwrite');
 const workspace=await tx.store.get('workspace') as Workspace|undefined;
 for(const card of workspace?.characters||[]){
  const existing=await tx.store.get('cloud-binding:'+card.id) as CloudBinding|undefined;
  if(existing?.cloudId===binding.cloudId&&existing?.accountId===binding.accountId){await tx.done;return card.id;}
 }
 const id='cloud:'+binding.accountId+':'+binding.cloudId;
 // Reopening a cloud card always keeps its existing local draft and baseline.
 // A conflicting or revoked save must not be erased by opening the editor.
 if(!workspace?.characters.some(card=>card.id===id)&&!await tx.store.get('cloud-staged:'+id)){
  await tx.store.put({...structuredClone(character),id},'cloud-staged:'+id);await tx.store.put(binding,'cloud-binding:'+id);
  await tx.store.put({binding,hash,sourceId:character.id},'cloud-sync:'+id);
 }
 await tx.done;return id;
}
export async function prepareCloudDraft(workspace:Workspace|undefined,canWrite:boolean):Promise<Workspace|undefined>{
 const id=new URLSearchParams(location.search).get('cloudDraft');if(!standalone||!id)return workspace;
 if(workspace?.characters.some(card=>card.id===id))return {...workspace,activeId:id};
 const database=await db();
 for(const card of workspace?.characters||[]){
  const existing=await database.get('documents','cloud-binding:'+card.id) as CloudBinding|undefined;
  if(existing&&'cloud:'+existing.accountId+':'+existing.cloudId===id)return {...workspace!,activeId:card.id};
 }
 const card=await database.get('documents','cloud-staged:'+id) as Character|undefined;
 if(!card)throw Error('没有找到待编辑的本机草稿，请从卡库重新打开。');
 const packs=[...(workspace?.packs||[])];
 for(const pack of card.rulePacks||[]){const old=packs.find(row=>row.id===pack.id);if(old&&JSON.stringify(old)!==JSON.stringify(pack))throw Error('云端卡的规则包与本机版本不同，请先导出备份并用完整 JSON 导入核对。');if(!old)packs.push(pack);}
 if(canWrite)await database.delete('documents','cloud-staged:'+id);
 return {...workspace,schemaVersion:1,characters:[...(workspace?.characters||[]),card],activeId:id,packs};
}
