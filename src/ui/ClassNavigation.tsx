import { useMemo } from 'react';
import {classMatches,type Character, type Entry } from '../core/model';
import {entryKindIndex} from '../core/entryNameIndex';
export function ClassNavigation({entry,entries,character,navigate,subclassesOpen=false,onToggleSubclasses,focus}:{focus?:string;subclassesOpen?:boolean;onToggleSubclasses?:()=>void;entry:Entry;entries:Entry[];character:Character;navigate:(entry:Entry,focus?:string)=>void}){
 const parent=useMemo(()=>entry.kind==='class'?entry:entry.kind==='subclass'?(entryKindIndex(entries).get('class')||[]).find(e=>classMatches(entry,e)):undefined,[entry,entries]);
 void character;
 if(!['class','subclass'].includes(entry.kind))return null;
 return <div className="class-navigation"><div className="class-jumps">{[['body','主体'],['subclasses','子职'],['progression','等级']].map(([id,label])=><button key={id} aria-pressed={id===(subclassesOpen?'subclasses':focus==='progression'?'progression':'body')} aria-expanded={id==='subclasses'?subclassesOpen:undefined} onClick={()=>{if(id==='subclasses'){onToggleSubclasses?.();return;}if(subclassesOpen)onToggleSubclasses?.();navigate(parent||entry,id);}}>{label}</button>)}</div></div>;
}
