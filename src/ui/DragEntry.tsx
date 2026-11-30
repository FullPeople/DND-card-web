import {useSheetContext} from './scopedSheetContext';
import { createContext, useCallback, useId, useLayoutEffect, useMemo, useRef, useState, type PointerEvent, type ReactNode, type ButtonHTMLAttributes, type HTMLAttributes } from 'react';
import {isActiveSheetTarget} from '../platform/activeSheet';
import { candidateReason } from '../core/engine';
import { type Character, type Entry, type Kind, type Requirement } from '../core/model';
import { useSources } from './SourceName';
import { landingWithin, pointerDrag } from './pointerDrag';
import {dropRejection,type DropRules} from './dropRejection';
import './wikiTouch.css';
import {useEntryMenu} from './EntrySharing';
import {ReferenceContext} from './Reference';
import './dragAvailability.css';
import {entryDragIntent,type EntryDragIntent} from './entryDragIntent';
import {EntryApplicationContext,type EntryApplicationTarget} from './entryApplication';

import {requiresEditing} from './entryWritePolicy';
export {requiresEditing} from './entryWritePolicy';
type Zone = DropRules & { element: HTMLElement; onReceive?: (entry: Entry) => void; wholePaper?: boolean };
function compatible(character: Character, entry: Entry, zone: Omit<Zone, 'element'>, intent:EntryDragIntent) {
  return !dropRejection(character,entry,zone,intent);
}
type Drag = { editing:boolean; preservePage:boolean; entry?: Entry; intent:EntryDragIntent; character: Character; over?: string; hoverTab?: string; register: (id: string, zone: Zone) => () => void; start: (event: PointerEvent, entry: Entry) => void };
export const DragContext = createContext<Drag | null>(null);
export function EntryDragProvider({ character, receive, children, editing=false, preservePage=false, disabledReason }: { preservePage?:boolean; editing?:boolean; disabledReason?:string; character: Character; receive: (entry: Entry, requirement?: Requirement) => void; children: ReactNode }) {
  const {format}=useSources();
  const [entry, setEntry] = useState<Entry>(); const [intent,setIntent]=useState<EntryDragIntent>('entry'); const [over, setOver] = useState<string>(); const [hoverTab, setHoverTab] = useState<string>();
  const overElement = useRef<HTMLElement | null>(null);
  const setOverElement = (next: HTMLElement | null) => {
    if (overElement.current === next) return;
    overElement.current?.classList.remove('drop-over');
    overElement.current = next;
    next?.classList.add('drop-over');
  };
  const zones = useRef(new Map<string, Zone>()), latest = useRef({ character, receive,editing,disabledReason }), cancel = useRef<(() => void) | undefined>(undefined);
  latest.current = { character, receive,editing,disabledReason };
  useLayoutEffect(() => () => cancel.current?.(), []);
  const hitCache=useRef<{hit:Element|null;item:Entry;intent:EntryDragIntent;character:Character;result:ReturnType<typeof find>}|undefined>(undefined);
  const register = useCallback((id: string, zone: Zone) => { zones.current.set(id, zone);hitCache.current=undefined; return () => { if (overElement.current === zone.element) setOverElement(null); setOver(prev => prev === id ? undefined : prev); zones.current.delete(id);hitCache.current=undefined; }; }, []);
  const clear = () => { setOverElement(null); setOver(undefined); setEntry(undefined); setIntent('entry'); hitCache.current=undefined; setHoverTab(undefined); };
  function find(hit: Element | null, item: Entry, intent:EntryDragIntent) {
    for(let node=hit?.closest<HTMLElement>('[data-drop-zone]');node;node=node.parentElement?.closest<HTMLElement>('[data-drop-zone]')){
      const id=node.dataset.dropZone,zone=id?zones.current.get(id):undefined;
      if(zone&&isActiveSheetTarget(zone.element)&&compatible(latest.current.character,item,zone,intent))return {id,zone};
      // A specific slot explains its constraint; do not reroute to its broad parent.
      if(zone?.rejectReason)return undefined;
    }
    if (hit?.closest('.paper')) for (const [fallbackId, fallback] of zones.current) if (isActiveSheetTarget(fallback.element)&&fallback.wholePaper && compatible(latest.current.character, item, fallback,intent)) return { id: fallbackId, zone: fallback };
    return undefined;
  }
  function start(event: PointerEvent, item: Entry) {
    const intent=entryDragIntent(item,{libraryTab:event.currentTarget.closest<HTMLElement>('[data-library-tab]')?.dataset.libraryTab,trainingSource:!!event.currentTarget.closest('[data-entry-drag-intent="training"],.training-row')});
    const keepPage=preservePage||intent!=='training'&&item.kind==='item'&&!!event.currentTarget.closest('.inline-reference,.training-row');
    cancel.current = pointerDrag(event, { title: item.name, subtitle: `${format(item.source)}`, start: () => {setEntry(item);setIntent(intent);window.dispatchEvent(new CustomEvent('entry-drag-start',{detail:{entry:item,intent,preservePage:keepPage}}));}, cancel: clear,
      move: (_point, hit) => {const old=hitCache.current;const match=old&&old.hit===hit&&old.item===item&&old.intent===intent&&old.character===latest.current.character?old.result:find(hit,item,intent);hitCache.current={hit,item,intent,character:latest.current.character,result:match};setOverElement(match?.zone.element || null); const nextAuthoringOver = match?.zone.authoring ? match.id : undefined; setOver(prev => prev === nextAuthoringOver ? prev : nextAuthoringOver); const nextTab = hit?.closest<HTMLElement>('[data-sheet-tab]')?.dataset.sheetTab; setHoverTab(prev => prev === nextTab ? prev : nextTab); },
      finish: (_point, hit) => {
        const target=find(hit,item,intent),nearest=hit?.closest<HTMLElement>('[data-drop-zone]'),zone=nearest?.dataset.dropZone?zones.current.get(nearest.dataset.dropZone):undefined;
        clear();if(!target&&!zone&&!hit?.closest('.paper'))return;
        const state=latest.current,fail=(detail:string)=>window.dispatchEvent(new CustomEvent('workbench-error',{detail}));
        if(state.disabledReason&&!target?.zone.authoring){fail(state.disabledReason);return;}
        if(!target?.zone.authoring&&!state.editing&&(target?.zone.referenceOnly||zone?.referenceOnly||target?.zone.training||zone?.training||requiresEditing(item,intent))){fail(`添加「${item.name}」前，请先在角色卡右上角开启编辑模式。`);return;}
        if(!target){fail(zone?dropRejection(state.character,item,zone,intent)||'请将条目拖到对应的填写格。':candidateReason(state.character,item)||'这里没有对应的填写格，请拖到带有栏目标题的接收位置。');return;}
        if(target.zone.onReceive)target.zone.onReceive(item);else state.receive(item,target.zone.requirement);
        return landingWithin(target.zone.element,()=>target.zone.element.querySelector<HTMLElement>(`[data-entry-id="${CSS.escape(item.id)}"],[data-overview-condition="${CSS.escape(item.id)}"]`)||target.zone.element.querySelector<HTMLElement>('.stock-empty'));
      }
    });
  }
  const applicationTargets = useCallback((item:Entry):EntryApplicationTarget[] => {
    if(entryDragIntent(item)!=='training')return [];
    return [...zones.current].filter(([,zone])=>isActiveSheetTarget(zone.element)&&zone.training&&!zone.wholePaper&&!!zone.onReceive&&compatible(latest.current.character,item,zone,'training')).map(([id,zone])=>({id,label:zone.element.querySelector('dt')?.textContent||'装备训练',apply:()=>{
      const state=latest.current,current=zones.current.get(id);
      if(state.disabledReason||!state.editing||!current||!isActiveSheetTarget(current.element)||!compatible(state.character,item,current,'training')){window.dispatchEvent(new CustomEvent('workbench-error',{detail:state.disabledReason||'当前填写位置或编辑权限已改变，请重新选择。'}));return;}
      current.onReceive?.(item);window.dispatchEvent(new CustomEvent('workbench-error',{detail:`已填入「${item.name}」的${zone.element.querySelector('dt')?.textContent||'熟练项'}记录。`}));
    }}));
  }, []);
  const startDrag = useCallback((event: PointerEvent, item: Entry) => start(event, item), [preservePage, format]);
  const dragValue = useMemo(() => ({ editing, preservePage, entry, intent, character, over, hoverTab, register, start: startDrag }), [editing, preservePage, entry, intent, character, over, hoverTab, register, startDrag]);
  return <DragContext.Provider value={dragValue}><EntryApplicationContext.Provider value={applicationTargets}>{children}</EntryApplicationContext.Provider></DragContext.Provider>;
}
export function EntryDraggable({ entry, children, dragEnabled = true, onContextMenu, ...props }: ButtonHTMLAttributes<HTMLButtonElement> & { entry: Entry; dragEnabled?: boolean }) {
  const drag = useSheetContext('drag',DragContext);
  const menu=useEntryMenu(),preview=useSheetContext('reference',ReferenceContext);
  const canDrag=dragEnabled;
  return <button {...props} data-entry-context-menu={!!menu} onContextMenu={event=>{if(onContextMenu){onContextMenu(event);return;}preview?.close();menu?.(event,entry);}} data-drag-enabled={canDrag} onPointerDown={event => { if (canDrag) drag?.start(event, entry); }} onDragStart={event => event.preventDefault()}>{children}</button>;
}
export function DropZone({ children, requirement, kinds, className = '', onReceive, allowExisting = false, accepts, rejectReason, wholePaper = false, referenceOnly=false, training=false, ...props }: HTMLAttributes<HTMLDivElement> & DropRules & { children: ReactNode; onReceive?: (entry: Entry) => void; wholePaper?: boolean }) {
  const drag = useSheetContext('drag',DragContext), id = useId(), element = useRef<HTMLDivElement>(null);
  const register = drag?.register;
  useLayoutEffect(() => register?.(id, { element: element.current!, requirement, kinds, onReceive, allowExisting, accepts, rejectReason, wholePaper,referenceOnly,training }), [register, id, requirement, kinds, onReceive, allowExisting, accepts, rejectReason, wholePaper,referenceOnly,training]);
  const ready = !!drag?.entry && compatible(drag.character, drag.entry, { requirement, kinds, allowExisting, accepts,rejectReason,referenceOnly,training },drag.intent);
  return <div {...props} ref={element} className={`drop-zone ${className} ${ready ? 'drop-ready' : ''}`} data-drop-zone={id} data-drop-kind={requirement?.kind || kinds?.join(',')}>{children}</div>;
}
