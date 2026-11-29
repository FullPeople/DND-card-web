import {ToolBoundary} from './ToolBoundary';



import {lazy,Suspense,useEffect,useMemo,useRef,useState,type ReactNode} from 'react';
import { createPortal } from 'react-dom';
import type {Entry} from '../core/model';

import { plainText } from '../core/export';


import { ReferenceContext } from './Reference';

import type { Point } from './pointerDrag';
import {scrollTooltipWheel} from './tooltipWheel';
import './reference176.css';

const Pane=lazy(()=>import('./KeywordPreviewPane'));
function wikiIsVisible(){
  if(document.querySelector('.sheet-pane.sheet-fullscreen')||document.fullscreenElement&&!document.fullscreenElement.querySelector('.wiki-pane'))return false;
  const pane=document.querySelector<HTMLElement>('.wiki-pane:not(.table-pane)');
  if(!pane||pane.querySelector('.wiki-loading'))return false;
  const bounds=pane.getBoundingClientRect(),style=getComputedStyle(pane);
  return style.visibility!=='hidden'&&bounds.width>0&&bounds.height>0&&bounds.right>0&&bounds.left<innerWidth&&bounds.bottom>0&&bounds.top<innerHeight;
}

export type Preview = { id: string; anchor: HTMLElement; reference: string; entry?: Entry; sourceLabel?: string; point: Point; fixed?: Point; excluded?:boolean; layer:number };
export function KeywordPreview({ children, resolve, open, sheetPreview, sheetCommit, isExcluded, readableEntry, wikiVisible=wikiIsVisible }: { readableEntry?:(entry:Entry)=>Entry|undefined; isExcluded?:(entry:Entry)=>boolean; wikiVisible?:()=>boolean; sheetPreview?:(entry?:Entry)=>void; sheetCommit?:(entry:Entry)=>void; children: ReactNode; resolve: (reference: string, kind?: string) => Entry | undefined; open: (reference: string, kind?: string) => void }) {
  const sheetAnchor=useRef<HTMLElement | undefined>(undefined);
  const sheetCallbacks=useRef({sheetPreview,sheetCommit,resolve,wikiVisible});sheetCallbacks.current={sheetPreview,sheetCommit,resolve,wikiVisible};
  const [preview, setPreview] = useState<Preview>(); const [pinned, setPinned] = useState<Preview[]>([]);
  // Fixed tooltips own snapshots too. Resolve them against the current access
  // set before rendering, so removing a card cannot leave its old body visible.
  const readable=(value:Preview|undefined)=>{if(!value?.entry||!readableEntry)return value;const entry=readableEntry(value.entry);return entry?entry===value.entry?value:{...value,entry}:undefined;};
  const visiblePreview=readable(preview),visiblePinned=pinned.flatMap(value=>{const next=readable(value);return next?[next]:[];});
  const state = useRef({ preview:visiblePreview, pinned:visiblePinned }); state.current = { preview:visiblePreview, pinned:visiblePinned };
  useEffect(()=>{if(visiblePreview!==preview)setPreview(visiblePreview);if(visiblePinned.length!==pinned.length||visiblePinned.some((value,i)=>value!==pinned[i]))setPinned(visiblePinned);},[readableEntry,preview,pinned]);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined), pending = useRef<Preview | undefined>(undefined), counter = useRef(0), suppressUntil = useRef(0), backdropPressed = useRef(false);
  const moveFrame = useRef(0);
  const dismissedAnchors = useRef(new Set<HTMLElement>());
  const scrollingUntil=useRef(0);
  const lastPointer = useRef({ x: -1, y: -1 });
  const keep = () => clearTimeout(timer.current);
  const close = () => { if(sheetAnchor.current){sheetAnchor.current=undefined;sheetCallbacks.current.sheetPreview?.();} keep(); pending.current = undefined; state.current.preview = undefined; setPreview(undefined); };
  const clear = () => { dismissedAnchors.current = new Set([...state.current.pinned.map(p => p.anchor), ...(state.current.preview ? [state.current.preview.anchor] : [])].filter(anchor => { const b = anchor.getBoundingClientRect(), p = lastPointer.current; return p.x >= b.left && p.x <= b.right && p.y >= b.top && p.y <= b.bottom; })); backdropPressed.current = false; close(); setPinned([]); };
  const leave = () => { if(sheetAnchor.current){close();return;} dismissedAnchors.current.clear(); keep(); timer.current = setTimeout(close, 180); };
  function pin(value: Preview) {
    backdropPressed.current = false;
    const b = document.getElementById(value.id)?.getBoundingClientRect();
    setPinned(items => items.some(item => item.id === value.id) ? items : [...items, { ...value, fixed: { x: b?.x ?? value.point.x, y: b?.y ?? value.point.y } }]); close();
  }
  useEffect(() => {
    const track = (event: PointerEvent) => { lastPointer.current = { x: event.clientX, y: event.clientY }; for (const anchor of dismissedAnchors.current) { const b = anchor.getBoundingClientRect(); if (event.clientX < b.left || event.clientX > b.right || event.clientY < b.top || event.clientY > b.bottom) dismissedAnchors.current.delete(anchor); } };
    document.addEventListener('pointermove', track, true);
    function down(event: PointerEvent) {
      if (![1, 2].includes(event.button)) return;
      if(event.button===2&&(event.target as Element).closest('[data-entry-context-menu]')){suppressUntil.current=0;close();return;}
      // A middle-click command on a card takes priority over tooltip pinning.
      if(event.button===1&&(event.target as Element).closest('[data-middle-action]')){event.preventDefault();return;}
      if ((state.current.preview?.anchor.contains(event.target as Node)) || (event.target as Element).closest('[data-tooltip-id]')) {
        event.preventDefault(); event.stopImmediatePropagation(); suppressUntil.current = Date.now() + 800;
        if (state.current.preview) pin(state.current.preview);
      }
    }
    function menu(event: MouseEvent) { if(event.button===2&&(event.target as Element).closest('[data-entry-context-menu]'))return; if(event.button===1&&(event.target as Element).closest('[data-middle-action]'))return; if (Date.now() < suppressUntil.current || (event.target as Element).closest('[data-tooltip-id]')) { event.preventDefault(); event.stopImmediatePropagation(); } }
    const key = (event: KeyboardEvent) => { if (event.key === 'Escape') clear(); };
    const scroll = (event: Event) => {
      if(sheetAnchor.current)return;
      // Focusing a link may scroll its reading pane after onFocus has already
      // opened the preview. Keep that keyboard preview at the link's new position.
      const current=state.current.preview;
      if(current?.anchor===document.activeElement&&current.anchor.matches(':focus-visible')){
        const box=current.anchor.getBoundingClientRect(),pane=current.anchor.closest('.entry-detail')?.getBoundingClientRect();
        if(box.bottom>Math.max(0,pane?.top||0)&&box.top<Math.min(innerHeight,pane?.bottom||innerHeight)){move(current.anchor,{x:box.left,y:box.bottom});return;}
      }
      if (!(event.target instanceof Element) || !event.target.closest('[data-tooltip-id]')) close();
    };
    const wheel=(event:WheelEvent)=>{
      if(!(event.target instanceof Element)||event.ctrlKey||event.defaultPrevented||!event.cancelable)return;
      const hit=event.target.closest<HTMLElement>('[data-tooltip-id]'),current=state.current.preview;
      const pane=hit||(current?.anchor.contains(event.target)?document.getElementById(current.id):null);
      if(!pane&&!event.target.closest('.tooltip-backdrop')){scrollingUntil.current=performance.now()+130;close();return;}
      const result=scrollTooltipWheel(event,pane);
      if(result.handled){event.preventDefault();event.stopImmediatePropagation();}
      if(result.forwarded||!result.handled){scrollingUntil.current=performance.now()+130;close();}
    };
    document.addEventListener('wheel',wheel,{capture:true,passive:false});
    document.addEventListener('pointerdown', down, true); document.addEventListener('contextmenu', menu, true); document.addEventListener('auxclick', menu, true);
    document.addEventListener('keydown', key); document.addEventListener('scroll', scroll, true); window.addEventListener('card-drag-start', close);
    return () => { document.removeEventListener('wheel',wheel,true); keep(); cancelAnimationFrame(moveFrame.current); document.removeEventListener('pointermove', track, true); document.removeEventListener('pointerdown', down, true); document.removeEventListener('contextmenu', menu, true); document.removeEventListener('auxclick', menu, true); document.removeEventListener('keydown', key); document.removeEventListener('scroll', scroll, true); window.removeEventListener('card-drag-start', close); };
  }, []);
  function show(anchor: HTMLElement, reference: string, kind?: string, point?: Point, override?: Entry, sourceLabel?: string) {
    if (document.body.classList.contains('pointer-dragging') || performance.now()<scrollingUntil.current) return;
    if (dismissedAnchors.current.has(anchor)) return;
    keep();
    if (state.current.preview?.anchor === anchor) return;
    const entry = resolve(reference, kind) || override;
    if(!anchor.closest('[data-local-preview]')&&anchor.closest('.paper,[data-wiki-preview]')&&sheetCallbacks.current.wikiVisible()){close();if(entry && sheetCallbacks.current.sheetPreview){sheetAnchor.current=anchor;sheetCallbacks.current.sheetPreview(entry);}return;}
    if (anchor.closest('.feature-bubble') && (!entry || !plainText(entry.entries).replace('外部角色卡条目；请在规则资料中核对并替换为有来源的条目。','').trim())) { close(); return; }
    const described=anchor.closest<HTMLElement>('[data-described-entry]');if(entry && described?.dataset.describedEntry===entry.id){close();return;}
    const parentId = anchor.closest<HTMLElement>('[data-tooltip-id]')?.dataset.tooltipId;
    if (parentId && state.current.preview?.id === parentId) pin(state.current.preview);
    const b = anchor.getBoundingClientRect();
    // Portalled previews must clear the stack of their actual anchor, including
    // modal backdrops and nested previews. Ordinary sheet/wiki layering stays 100.
    let layer=100;
    for(let node:HTMLElement|null=anchor;node;node=node.parentElement){const z=Number.parseInt(getComputedStyle(node).zIndex,10);if(Number.isFinite(z))layer=Math.max(layer,z);}
    pending.current = { id: `keyword-preview-${++counter.current}`, anchor, reference, entry, sourceLabel, excluded:entry?isExcluded?.(entry):false, layer, point: point || { x: b.left, y: b.bottom } };
    state.current.preview = pending.current;
    setPreview(pending.current); pending.current = undefined;
  }
  function move(anchor: HTMLElement, point: Point) {
    const value = state.current.preview; if (value?.anchor !== anchor) return;
    value.point = point; cancelAnimationFrame(moveFrame.current);
    moveFrame.current = requestAnimationFrame(() => {
      const pane = document.getElementById(value.id); if (!pane) return;
      const w = pane.offsetWidth, h = pane.offsetHeight, point = value.point;
      pane.style.left = `${Math.max(8, Math.min(innerWidth - w - 8, point.x + 16))}px`;
      pane.style.top = `${Math.max(8, Math.min(innerHeight - h - 8, point.y + h + 18 < innerHeight ? point.y + 18 : point.y - h - 14))}px`;
    });
  }
  const actionsRef = useRef({ show, move, leave, close });
  actionsRef.current = { show, move, leave, close };
  const contextValue = useMemo(() => ({
    show: (anchor: HTMLElement, reference: string, kind?: string, point?: Point, override?: Entry, sourceLabel?: string) => actionsRef.current.show(anchor, reference, kind, point, override, sourceLabel),
    move: (anchor: HTMLElement, point: Point) => actionsRef.current.move(anchor, point),
    leave: () => actionsRef.current.leave(),
    close: () => actionsRef.current.close(),
    resolve: (reference: string, kind?: string) => sheetCallbacks.current.resolve(reference, kind),
    commit: (anchor: HTMLElement, reference: string, kind?: string, entry?: Entry) => {
      if (!anchor.closest('.paper,[data-wiki-preview]') || !sheetCallbacks.current.sheetCommit) return false;
      const found = sheetCallbacks.current.resolve(reference, kind) || entry;
      if (!found) return false;
      sheetCallbacks.current.sheetCommit(found);
      return true;
    },
    active: visiblePreview?.anchor,
    activeId: visiblePreview?.id,
  }), [visiblePreview?.anchor, visiblePreview?.id]);
  return <ReferenceContext.Provider value={contextValue}>
    {children}
    {createPortal(<>{visiblePinned.length > 0 && <div className="tooltip-backdrop" data-testid="tooltip-backdrop" onPointerDown={e => { backdropPressed.current = true; e.preventDefault(); e.stopPropagation(); }} onPointerUp={e => { e.preventDefault(); e.stopPropagation(); if (e.button !== 0 && backdropPressed.current) { backdropPressed.current = false; suppressUntil.current = Date.now() + 800; clear(); } }} onClick={e => { e.preventDefault(); e.stopPropagation(); clear(); }} onContextMenu={e => e.preventDefault()} onWheel={e => e.stopPropagation()}/>}{(visiblePinned.length>0||visiblePreview)&&<ToolBoundary key={visiblePinned[0]?.id||visiblePreview?.id} label="条目说明" close={clear}><Suspense fallback={<aside className="keyword-preview" role="tooltip" style={{left:Math.max(8,Math.min(innerWidth-300,(visiblePreview?.point.x||8)+16)),top:Math.max(8,Math.min(innerHeight-100,(visiblePreview?.point.y||8)+18)),zIndex:(visiblePreview?.layer||100)+1}}>正在加载条目说明…</aside>}>{visiblePinned.map((value, index) => <Pane key={value.id} value={value} pinned index={index} keep={keep} leave={leave} open={open}/>)}{visiblePreview && <Pane key={visiblePreview.id} value={visiblePreview} pinned={false} index={visiblePinned.length} keep={keep} leave={leave} open={open}/>}</Suspense></ToolBoundary>}</>, document.body)}
  </ReferenceContext.Provider>;
}
