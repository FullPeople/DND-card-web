import {SettingsMark} from './SettingsMark';
import { useContext, useLayoutEffect, useRef, useState, type ReactNode, type CSSProperties } from 'react';
import { type Entry, type Kind, type Requirement } from '../core/model';
import { CellArt, CellHalo } from './CellArt';
import { DropZone } from './DragEntry';
import {CardIdentityContext,CardVisualContext} from './cardVisualState';

/** The inner surface clips both the title band and contents to the same cut corners. */
export function SheetCell({ label, children, style, className = '', missing = false, dashed = false, onFill, requirementId, hint, trailing, headingInline, dropKinds, dropRequirement, onReceive, allowExisting, flashKey, onHeadingClick, headingActionLabel, headingExpanded, headingPressed, settingsIcon, accepts, wholePaper, training }: {
  headingInline?:ReactNode; style?:CSSProperties; settingsIcon?:boolean; accepts?: (entry: Entry) => boolean; wholePaper?: boolean; training?:boolean;
  onHeadingClick?: () => void; headingActionLabel?: string; headingExpanded?: boolean; headingPressed?: boolean;
  flashKey?: string; label: string; children?: ReactNode; className?: string; missing?: boolean; dashed?: boolean; onFill?: () => void; requirementId?: string; hint?: string; trailing?: ReactNode;
  dropKinds?: Kind[]; dropRequirement?: Requirement; onReceive?: (entry: Entry) => void; allowExisting?: boolean;
}) {
  const identity=useContext(CardIdentityContext),previous=useRef({identity,flashKey});
  const component=/ability-box/.test(className)?'abilities':/identity|total-level/.test(className)?'identity':/portrait|illustration/.test(className)?'portrait':/quickbar|resource/.test(className)?'resources':/spell/.test(className)?'spells':/inventory|coin|equipment/.test(className)?'inventory':/feature|proficiency|language|trait/.test(className)?'features':/health|hit-dice|death|armor|initiative|speed|vital/.test(className)?'vitals':undefined;
  const [flash,setFlash]=useState(0);
  useLayoutEffect(()=>{const before=previous.current;previous.current={identity,flashKey};if(before.identity!==identity)setFlash(0);else if(flashKey&&before.flashKey!==flashKey)setFlash(value=>value+1);},[identity,flashKey]);
  const ref = useRef<HTMLElement>(null);
  const visuals = useContext(CardVisualContext);
  const hasVisualArt = visuals.exhaustion > 0 || visuals.active.size > 0;
  const [size, setSize] = useState({ width: 0, height: 0 });
  const outlined = missing && dashed;
  const needsSize = outlined || hasVisualArt;
  useLayoutEffect(() => {
    if (!needsSize || !ref.current) return;
    const node = ref.current;
    const rect = node.getBoundingClientRect();
    if (rect.width || rect.height) {
      const w0 = node.offsetWidth || rect.width, h0 = node.offsetHeight || rect.height;
      setSize(old => old.width === w0 && old.height === h0 ? old : { width: w0, height: h0 });
    }
    const observer = new ResizeObserver(([entry]) => {
      if(!node.isConnected)return;
      const box = entry.borderBoxSize[0];
      setSize(old=>old.width===box.inlineSize&&old.height===box.blockSize?old:{ width: box.inlineSize, height: box.blockSize });
    });
    observer.observe(node);
    return () => observer.disconnect();
  }, [needsSize]);
  const { width: w, height: h } = size;
  const content = <><header className={`cell-heading ${onHeadingClick ? 'heading-action' : ''}`} role={onHeadingClick ? 'button' : undefined} tabIndex={onHeadingClick ? 0 : undefined} aria-label={onHeadingClick ? headingActionLabel || label : undefined} aria-expanded={headingExpanded} aria-pressed={headingPressed} onClick={onHeadingClick ? event => { event.stopPropagation(); onHeadingClick(); } : undefined} onKeyDown={onHeadingClick ? event => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); event.stopPropagation(); onHeadingClick(); } } : undefined}><h3>{label}{settingsIcon&&onHeadingClick&&<SettingsMark/>}</h3>{headingInline}{trailing}</header><div className="cell-content">{children}{outlined && onFill && <button className="cell-fill choose-button" onClick={event => { event.stopPropagation(); onFill(); }}>查阅并选择</button>}</div></>;
  return <section ref={ref} style={style} data-palette-component={component} className={`sheet-cell ${className} ${missing ? 'cell-incomplete' : ''} ${outlined ? 'cell-missing' : ''}`} aria-label={label} data-requirement={requirementId} title={hint} onClick={event => {
    if (missing && onFill && !(event.target as HTMLElement).closest('button,input,select,textarea,a,summary,label')) onFill();
  }}>
    <div className="cell-face">
    {!!flash && <span key={flash} className="cell-sheen" aria-hidden="true"/>}
    {outlined && w > 0 && <svg className="cell-perimeter" aria-hidden="true"><path d={`M 8.6 1.5 H ${w - 8.6} L ${w - 1.5} 8.6 V ${h - 8.6} L ${w - 8.6} ${h - 1.5} H 8.6 L 1.5 ${h - 8.6} V 8.6 Z`}/></svg>}
    <div className="cell-surface">{dropKinds ? <DropZone className="cell-drop-surface" kinds={dropKinds} requirement={dropRequirement} onReceive={onReceive} allowExisting={allowExisting} accepts={accepts} wholePaper={wholePaper} training={training}>{content}</DropZone> : content}</div>{hasVisualArt && <CellArt width={w} height={h} missing={outlined}/>}</div>{hasVisualArt && className.includes('portrait-cell') && <CellHalo kind="portrait"/>}{hasVisualArt && className.includes('initiative-cell') && <CellHalo kind="initiative"/>}
  </section>;
}
