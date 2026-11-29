import {describe,it,expect} from 'vitest';
import {newCharacter} from '../src/core/model';
import {characterHash,createCloudSync,type SyncDependencies,type SyncReceipt,type SyncState} from '../src/cloud/sync';
import {CloudRequestError,type CloudCard} from '../src/cloud/api';
import {applyDisplayCharacterEdit,displayBiographyEdit} from '../src/core/displayCharacterEdit';
import {snapshotHasher} from '../src/cloud/saveScheduler';

function setup(){
 let character=newCharacter('2024');character.name='本机草稿';
 let receipt:SyncReceipt={},remote:CloudCard|undefined;const states:SyncState[]=[],writes:any[]=[];
 const deps:SyncDependencies={readCharacter:async()=>structuredClone(character),readReceipt:async()=>structuredClone(receipt),writeReceipt:async(_,row)=>{receipt=structuredClone(row);},session:async()=>({authenticated:false,qqLogin:'pending',temporaryUpload:true,uploadOwner:{id:'owner'}}),read:async()=>structuredClone(remote!),directory:async()=>({cards:remote?[{...remote,name:remote.character.name,edition:'2024'}]:[],slots:{scope:'ip',used:1,total:10}}),mutation:async<T>(account:string,path:string,method:string,value?:unknown)=>{
  writes.push({account,path,method,value});const body=value as any;
  if(method==='PUT'&&body.revision!==remote!.revision)throw new CloudRequestError(409,'revision_conflict','本机草稿保留。');
  remote={id:'ABCDEF',revision:(remote?.revision||0)+1,character:structuredClone(body.character),updatedAt:'now',role:'owner'};return structuredClone(remote) as T;
 },receive:async(_,incoming,expected)=>{if(await characterHash(character)!==expected)return false;character=structuredClone(incoming);return true;},hash:characterHash,lock:async(_,fn)=>fn(),changed:(_,row)=>states.push(row)};
 return {deps,engine:createCloudSync(deps),states,writes,get character(){return character;},set character(value:ReturnType<typeof newCharacter>){character=value;},get receipt(){return receipt;},get remote(){return remote!;},set receipt(row:SyncReceipt){receipt=row;}};
}
describe('cloud draft synchronization',()=>{
 it('a display fork gets its own content hash and uploads new story text without changing mechanics',async()=>{
  const s=setup();s.character.runtime.resources.manual={current:2,max:9};await s.engine.run(s.character.id,'owner');
  const before=s.character,hash=snapshotHasher(characterHash),oldHash=await hash(before);
  s.character=applyDisplayCharacterEdit(before,displayBiographyEdit('story','New authored story'))!;
  expect(s.character.selections).toBe(before.selections);expect(s.character.runtime).toBe(before.runtime);expect(await hash(s.character)).not.toBe(oldHash);
  await s.engine.run(s.character.id);expect(s.writes).toHaveLength(2);expect(s.remote.character.biography?.story).toBe('New authored story');expect(s.remote.character.runtime).toEqual(before.runtime);expect(before.biography).toBeUndefined();
 });
 it('a denied text-fork upload keeps the local draft, spent resources and previous remote baseline',async()=>{
  const s=setup();s.character.runtime.resources.manual={current:1,max:9};await s.engine.run(s.character.id,'owner');const revision=s.receipt.binding!.revision;
  s.character=applyDisplayCharacterEdit(s.character,displayBiographyEdit('story','Keep the denied draft'))!;
  s.deps.mutation=async()=>{throw new CloudRequestError(403,'forbidden','Authored permission revocation');};await s.engine.run(s.character.id);
  expect(s.character.biography?.story).toBe('Keep the denied draft');expect(s.character.runtime.resources.manual.current).toBe(1);expect(s.receipt.binding!.revision).toBe(revision);expect(s.remote.character.biography).toBeUndefined();expect(s.writes).toHaveLength(1);expect(s.states.at(-1)?.phase).toBe('error');
 });
 it('a delayed text ACK cannot replace a newer immutable story fork',async()=>{
  const s=setup();await s.engine.run(s.character.id,'owner');const original=s.deps.mutation;let release!:()=>void,started!:()=>void;const gate=new Promise<void>(resolve=>release=resolve),ready=new Promise<void>(resolve=>started=resolve);
  s.deps.mutation=async<T>(...args:Parameters<SyncDependencies['mutation']>)=>{started();await gate;return original<T>(...args);};
  s.character=applyDisplayCharacterEdit(s.character,displayBiographyEdit('story','First text'))!;const first=s.engine.run(s.character.id);await ready;
  s.character=applyDisplayCharacterEdit(s.character,displayBiographyEdit('story','Latest text'))!;const second=s.engine.run(s.character.id);release();await Promise.all([first,second]);
  expect(s.character.biography?.story).toBe('Latest text');expect(s.remote.character.biography?.story).toBe('Latest text');expect(s.writes.map(row=>row.method)).toEqual(['POST','PUT','PUT']);expect(s.states.at(-1)?.phase).toBe('saved');
 });
 it('does not upload without initial consent, then retains one independent ID',async()=>{
  const s=setup();await s.engine.run(s.character.id);expect(s.writes).toHaveLength(0);expect(s.states.at(-1)?.phase).toBe('local');
  await s.engine.run(s.character.id,'owner');expect(s.writes).toHaveLength(1);expect(s.remote.character.runtime).toEqual(s.character.runtime);expect(s.receipt.binding?.cloudId).toBe('ABCDEF');
  await s.engine.run(s.character.id);expect(s.writes).toHaveLength(1);s.character.name='修改后';await s.engine.run(s.character.id);expect(s.writes[1].method).toBe('PUT');expect(s.remote.revision).toBe(2);expect(s.remote.character.name).toBe('修改后');
 });
 it('coalesces overlapping saves and sends edits made during the first request next',async()=>{
  const s=setup(),original=s.deps.mutation;let release!:()=>void;const wait=new Promise<void>(resolve=>release=resolve);let started!:()=>void;const ready=new Promise<void>(resolve=>started=resolve);
  s.deps.mutation=async<T>(...args:Parameters<SyncDependencies['mutation']>)=>{started();await wait;return original<T>(...args);};
  const first=s.engine.run(s.character.id,'owner');await ready;s.character.notes='请求期间的新笔记';const second=s.engine.run(s.character.id,'owner');release();await Promise.all([first,second]);
  expect(s.writes.map(row=>row.method)).toEqual(['POST','PUT']);expect(s.remote.character.notes).toBe('请求期间的新笔记');expect(s.receipt.binding?.revision).toBe(2);
 });
 it('keeps the local card and original CAS revision on concurrent conflicts',async()=>{
  const s=setup();await s.engine.run(s.character.id,'owner');const revision=s.receipt.binding!.revision;
  s.deps.mutation=async()=>{throw new CloudRequestError(409,'revision_conflict','云端有其他修改，本机草稿保留。');};s.character.notes='不可丢失的草稿';await s.engine.run(s.character.id);
  expect(s.receipt.binding?.revision).toBe(revision);expect(s.receipt.lastError?.phase).toBe('conflict');expect(s.character.notes).toBe('不可丢失的草稿');expect(s.receipt.pending).toBeUndefined();
 });
 it('reconciles a committed POST whose reply was lost without creating a second card',async()=>{
  const s=setup(),original=s.deps.mutation;s.deps.mutation=async<T>(...args:Parameters<SyncDependencies['mutation']>)=>{await original<T>(...args);throw Error('connection lost');};
  await s.engine.run(s.character.id,'owner');expect(s.receipt.pending).toBeTruthy();expect(s.states.at(-1)?.phase).toBe('uncertain');
  s.deps.mutation=original;await createCloudSync(s.deps).run(s.character.id,'owner');expect(s.writes).toHaveLength(1);expect(s.receipt.pending).toBeUndefined();expect(s.states.at(-1)?.phase).toBe('saved');
 });
 it('never retries an unknown upload when the public directory cannot confirm it',async()=>{
  const s=setup();s.deps.mutation=async()=>{s.writes.push('attempt');throw Error('connection lost');};await s.engine.run(s.character.id,'owner');await s.engine.run(s.character.id,'owner');
  expect(s.writes).toHaveLength(1);expect(s.receipt.pending).toBeTruthy();expect(s.states.at(-1)?.phase).toBe('uncertain');
 });
 it('rejects a stale preexisting binding instead of advancing its baseline',async()=>{
  const s=setup();await s.engine.run(s.character.id,'owner');s.receipt={binding:{...s.receipt.binding!,revision:0}};s.character.name='旧基线的新草稿';await s.engine.run(s.character.id);
  expect(s.writes).toHaveLength(1);expect(s.receipt.binding?.revision).toBe(0);expect(s.states.at(-1)?.phase).toBe('conflict');
 });
 it('ignores local bookkeeping while hashing every persisted character field',async()=>{
  const s=setup(),original=await characterHash(s.character),copy={...s.character,id:'staged-id',revision:100,updatedAt:'later'};expect(await characterHash(copy)).toBe(original);
  copy.runtime={...copy.runtime,hp:123};expect(await characterHash(copy)).not.toBe(original);
 });
 it('receives another client’s full card and continues writing from its revision',async()=>{
  const s=setup();await s.engine.run(s.character.id,'owner');const id=s.character.id;
  s.remote.revision++;s.remote.character={...s.remote.character,name:'其他端的新名字',notes:'远端笔记',runtime:{...s.remote.character.runtime,hp:7}};
  await s.engine.pull(id);expect(s.character.name).toBe('其他端的新名字');expect(s.character.runtime.hp).toBe(7);expect(s.character.id).toBe(id);expect(s.receipt.binding?.revision).toBe(2);
  s.character.player='接收后继续编辑';await s.engine.run(id);expect(s.remote.revision).toBe(3);expect(s.remote.character.notes).toBe('远端笔记');expect(s.remote.character.player).toBe('接收后继续编辑');
 });
 it('does not replace local edits with a newer cloud document',async()=>{
  const s=setup();await s.engine.run(s.character.id,'owner');s.character.notes='未提交的本机笔记';s.remote.revision++;s.remote.character.name='其他端的修改';
  await s.engine.pull(s.character.id);expect(s.character.notes).toBe('未提交的本机笔记');expect(s.character.name).toBe('本机草稿');expect(s.receipt.binding?.revision).toBe(1);expect(s.receipt.lastError?.phase).toBe('conflict');
 });
 it('keeps an edit made while installing an incoming card',async()=>{
  const s=setup();await s.engine.run(s.character.id,'owner');s.remote.revision++;s.remote.character.name='远端改名';
  s.deps.receive=async()=>{s.character.notes='读取期间的本机修改';return false;};await s.engine.pull(s.character.id);
  expect(s.character.notes).toBe('读取期间的本机修改');expect(s.receipt.binding?.revision).toBe(1);expect(s.writes).toHaveLength(1);
 });
 it('does not receive under a different account or during an uncertain write',async()=>{
  const s=setup();await s.engine.run(s.character.id,'owner');s.remote.revision++;s.remote.character.name='远端';
  s.deps.session=async()=>({authenticated:true,qqLogin:'ready',account:{id:'other',qq:null}});await s.engine.pull(s.character.id);expect(s.character.name).toBe('本机草稿');
  s.deps.session=async()=>({authenticated:false,qqLogin:'pending',temporaryUpload:true,uploadOwner:{id:'owner'}});s.receipt={...s.receipt,pending:{accountId:'owner',hash:'unknown',startedAt:Date.now()}};await s.engine.pull(s.character.id);expect(s.character.name).toBe('本机草稿');expect(s.receipt.pending).toBeTruthy();
 });
 it('keeps the original cloud character identity when a staged local ID differs',async()=>{
  const s=setup();await s.engine.run(s.character.id,'owner');const original=s.remote.character.id;s.character.id='cloud:owner:ABCDEF';s.character.notes='本机导入后编辑';await s.engine.run(s.character.id);expect(s.remote.character.id).toBe(original);expect(s.remote.character.notes).toBe('本机导入后编辑');
 });
 it('recovers cleanly from a 503/timeout on PUT when remote revision is unchanged without double-deducting resources',async()=>{
  const s=setup();s.character.runtime.hp=45;await s.engine.run(s.character.id,'owner');
  const original=s.deps.mutation;let failOnce=true;
  s.deps.mutation=async<T>(...args:Parameters<SyncDependencies['mutation']>)=>{
   if(failOnce){failOnce=false;throw new CloudRequestError(503,'service_unavailable','Temporary 503');}
   return original<T>(...args);
  };
  s.character={...s.character,runtime:{...s.character.runtime,hp:42}};
  await s.engine.run(s.character.id);
  expect(s.states.at(-1)?.phase).toBe('uncertain');
  expect(s.receipt.pending?.revision).toBe(1);
  await s.engine.run(s.character.id,'owner');
  expect(s.states.at(-1)?.phase).toBe('saved');
  expect(s.receipt.pending).toBeUndefined();
  expect(s.remote.revision).toBe(2);
  expect(s.remote.character.runtime.hp).toBe(42);
 });
 it('transitions uncertain PUT to conflict when another device updated remote during network failure, then resolves via backup-and-pull or overwrite',async()=>{
  const s=setup();await s.engine.run(s.character.id,'owner');
  const original=s.deps.mutation;
  s.deps.mutation=async()=>{throw new CloudRequestError(503,'service_unavailable','Temporary 503');};
  s.character={...s.character,notes:'本机冲突修改'};
  await s.engine.run(s.character.id);
  expect(s.states.at(-1)?.phase).toBe('uncertain');
  s.remote.revision=2;s.remote.character={...s.remote.character,notes:'另一设备先行保存'};
  s.deps.mutation=original;
  await s.engine.run(s.character.id,'owner');
  expect(s.states.at(-1)?.phase).toBe('conflict');
  expect(s.receipt.pending).toBeUndefined();
  const backups:string[]=[];
  s.deps.backupAndReplace=async(_,incoming)=>{backups.push(s.character.notes);s.character=structuredClone(incoming);return true;};
  await s.engine.resolveConflict(s.character.id,'backup-and-pull');
  expect(backups).toEqual(['本机冲突修改']);
  expect(s.character.notes).toBe('另一设备先行保存');
  expect(s.receipt.binding?.revision).toBe(2);
  expect(s.states.at(-1)?.phase).toBe('saved');
  // Now trigger a second conflict and test overwrite-remote
  s.character={...s.character,notes:'本机决定覆盖的版本'};
  s.remote.revision=3;s.remote.character={...s.remote.character,notes:'云端版本3'};
  await s.engine.pull(s.character.id);
  expect(s.states.at(-1)?.phase).toBe('conflict');
  await s.engine.resolveConflict(s.character.id,'overwrite-remote');
  expect(s.states.at(-1)?.phase).toBe('saved');
  expect(s.remote.revision).toBe(4);
  expect(s.remote.character.notes).toBe('本机决定覆盖的版本');
 });
});
