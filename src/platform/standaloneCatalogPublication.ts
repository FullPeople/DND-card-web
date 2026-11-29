import type {Character,Entry,RulePack} from '../core/model';
import {includeNewProfileSources} from '../core/sourceDefaults';
import {sourceSettings,type SiteSources} from '../core/siteSources';
import {SIZE_ENTRIES} from '../data/sizes';
import {snapshotMemo} from './snapshotMemo';
import {settledSnapshotCheck} from './settledSnapshotCheck';
import {standaloneCardViews,prepareStandaloneCards,CardPreparationContextChanged,yieldCardPreparation} from './standaloneCardViews';
import {catalogReferenceIndex} from './catalogReferenceIndex';

export type CatalogBasis={characters:Character[];sources:SiteSources|undefined;packs:RulePack[];custom:Entry[];author:boolean;monsters:boolean;writable:boolean};
export function sameCatalogBasis(a:CatalogBasis,b:CatalogBasis){
 return a.characters===b.characters&&a.sources===b.sources&&a.packs===b.packs&&a.custom===b.custom&&a.author===b.author&&a.monsters===b.monsters&&a.writable===b.writable;
}
export function sameCatalogIndexBasis(a:CatalogBasis,b:CatalogBasis){
 return a.sources===b.sources&&a.packs===b.packs&&a.custom===b.custom&&a.author===b.author&&a.monsters===b.monsters&&a.writable===b.writable;
}
export function cardCatalogEntries(raw:Entry[],basis:Pick<CatalogBasis,'packs'|'custom'|'author'|'monsters'>):Entry[]{
 return [...SIZE_ENTRIES,...raw,...basis.packs.flatMap(pack=>pack.entries.map(entry=>({...entry,raw:{...entry.raw,_customPack:true}}))),...(basis.author?basis.custom:[])].filter(entry=>basis.monsters||entry.kind!=='monster');
}
export type CatalogIndexReuse={
 raw:Entry[];
 basis:CatalogBasis;
 entries:Entry[];
 sources:SiteSources|undefined;
 remember:ReturnType<typeof snapshotMemo>;
 check:ReturnType<typeof settledSnapshotCheck>;
 views:ReturnType<typeof standaloneCardViews>;
 names?:ReturnType<ReturnType<typeof standaloneCardViews>['nameIndex']>;
 references?:ReturnType<typeof catalogReferenceIndex>;
};
/** Stage a complete read context without publishing partial rules or touching a card.
 * The caller must discard it if any card, source, rule pack or permission changes,
 * while reusable catalog indexes and unchanged card views survive character-only edits. */
export async function prepareStandaloneCatalog(raw:Entry[],basis:CatalogBasis,options:{signal:AbortSignal;current:()=>CatalogBasis;yield?:()=>Promise<void>;syncSourceSpells?:Parameters<ReturnType<typeof standaloneCardViews>['warmReconciliation']>[1];reuse?:CatalogIndexReuse;onIndexStage?:(stage:CatalogIndexReuse)=>void}){
 const canReuse=options.reuse&&options.reuse.raw===raw&&sameCatalogIndexBasis(options.reuse.basis,basis);
 const entries=canReuse?options.reuse!.entries:cardCatalogEntries(raw,basis);
 const sources=canReuse?options.reuse!.sources:(()=>{const defaults=[...new Set(entries.flatMap(e=>[e.source,...(e.dependencies||[])]))];const extended=basis.sources&&basis.writable?includeNewProfileSources(basis.sources,defaults):basis.sources;return extended===basis.sources?basis.sources:sourceSettings(extended!);})();
 const remember=canReuse?options.reuse!.remember:snapshotMemo();
 const check=canReuse?options.reuse!.check:settledSnapshotCheck(true);
 const views=canReuse?options.reuse!.views:standaloneCardViews(entries,sources,basis.packs,remember,check);
 const stage:CatalogIndexReuse={raw,basis,entries,sources,remember,check,views,names:canReuse?options.reuse!.names:undefined,references:canReuse?options.reuse!.references:undefined};
 options.onIndexStage?.(stage);
 const current=()=>sameCatalogBasis(basis,options.current());
 const pause=options.yield||(()=>yieldCardPreparation(options.signal,true));
 await prepareStandaloneCards(basis.characters,views,{signal:options.signal,current,yield:pause});
 if(options.syncSourceSpells)for(const card of basis.characters){
  if(views.reconciliationReady(card))continue;
  await pause();if(options.signal.aborted)throw new DOMException('Catalog preparation cancelled','AbortError');
  if(!current())throw new CardPreparationContextChanged();views.warmReconciliation(card,options.syncSourceSpells);
 }
 if(!current())throw new CardPreparationContextChanged();
 if(!stage.names){
  await pause();if(options.signal.aborted)throw new DOMException('Catalog preparation cancelled','AbortError');
  if(!current())throw new CardPreparationContextChanged();
  stage.names=views.nameIndex();
 }
 const names=stage.names!;
 if(!stage.references){
  await pause();if(options.signal.aborted)throw new DOMException('Catalog preparation cancelled','AbortError');
  if(!current())throw new CardPreparationContextChanged();
  stage.references=catalogReferenceIndex(entries,names);
 }
 const references=stage.references!;
 return {raw,basis,entries,sources,remember,check,views,names,references};
}
export type PreparedStandaloneCatalog=Awaited<ReturnType<typeof prepareStandaloneCatalog>>;

/** Navigation may commit before a low-priority catalog state update. Adopt the
 * complete prepared catalog with its already-persisted source settings rather
 * than constructing a temporary new-source/old-catalog calculation context. */
export function preparedCatalogEntries(prepared:PreparedStandaloneCatalog|undefined,raw:Entry[],basis:CatalogBasis):Entry[]|undefined{
 return prepared&&(prepared.raw===raw||prepared.sources===basis.sources)&&prepared.basis.packs===basis.packs&&prepared.basis.custom===basis.custom&&prepared.basis.author===basis.author&&prepared.basis.monsters===basis.monsters?prepared.entries:undefined;
}
