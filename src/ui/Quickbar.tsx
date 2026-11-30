import {localGm} from '../cloud/localRights';
import {sourceSpellResourceEnabled} from '../core/automation/sourceSpellState';
import {standalone} from '../platform/buildMode';
import {quickbarEntries} from '../core/quickbar';
import './refinement183.css';
import {Reference} from './Reference';

import {ResourceWidgets,type DashboardControls} from './ResourceWidgets';
import {useWorkbench} from '../platform/workbench';
import {useContext,type ReactNode} from 'react';
import {type Character,type Derived,type Entry,selectionAllowed,signed} from '../core/model';
import {spellValues} from '../core/characterDetails';
import {hasSpellcastingCapability} from '../core/spellcastingRules';
import {isHitDieResource} from '../core/resources';
import {inWorkbench,composeRoll} from '../platform/workbench';
import {SheetEditContext} from './SheetEdit';
import {entryLabel} from '../core/entryLabel';
import {weaponAttacks} from '../core/weaponAttacks';
export function Quickbar({c,d,edit,inspect,manage,manageQuickbar,dashboard,disabled=false,resourcesOnly=false}:{resourcesOnly?:boolean;dashboard?:DashboardControls;disabled?:boolean;c:Character;d:Derived;edit:(f:(c:Character)=>void)=>void;inspect:(e:Entry)=>void;manage:()=>void;manageQuickbar:()=>void}){
 const wb=useWorkbench();const editing=useContext(SheetEditContext);
 const resources=visibleQuickbarResources(c);
 const attacks=<QuickbarAttacks c={c} d={d} inspect={inspect} manageQuickbar={manageQuickbar}/>;
 return <div className="resource-diy-quickbar"><ResourceWidgets c={c} rows={resources} editing={editing} enabled={!disabled&&(!inWorkbench||!!wb.target?.write)} gm={inWorkbench?wb.role==='GM':localGm()} edit={edit} manage={manage} attacks={resourcesOnly?undefined:attacks} {...dashboard}/></div>;
}

export function visibleQuickbarResources(c:Character){
 const layout=c.quickbarLayout||{order:[],hidden:[]},rank=(id:string)=>layout.order.includes(id)?layout.order.indexOf(id):9999;
 return Object.entries(c.runtime.resources).filter(([id])=>!isHitDieResource(id)&&sourceSpellResourceEnabled(c,id)&&!layout.hidden.includes(`resource:${id}`)).sort((a,b)=>rank(`resource:${a[0]}`)-rank(`resource:${b[0]}`)||(a[1].order||0)-(b[1].order||0));
}
export function QuickbarAttacks({c,d,inspect,manageQuickbar}:{c:Character;d:Derived;inspect:(entry:Entry)=>void;manageQuickbar:()=>void}){
 const spell=spellValues(c,d),visibleWeapons=weaponAttacks(c,d),canCast=hasSpellcastingCapability(c);
 const rogue=c.selections.find(s=>s.entry.kind==='class'&&selectionAllowed(c,s.entry)&&(s.entry.name.trim()==='游荡者'||/^rogue$/i.test(String(s.entry.english||'').trim())));
 const monk=c.selections.find(s=>s.entry.kind==='class'&&selectionAllowed(c,s.entry)&&s.level>=3&&(s.entry.name.trim()==='武僧'||/^monk$/i.test(String(s.entry.english||'').trim())));
 const sneakDice=rogue&&rogue.level>=1?`${Math.ceil(rogue.level/2)}d6`:'';
 const deflectExpr=monk?`1d10${signed(d.modifiers.dex+monk.level)}`:'';
 const roll=(expression:string,label:string)=>{
  if(!inWorkbench&&!standalone)return;
  composeRoll(expression,label);
 };
 return <AttackPages manage={manageQuickbar}>{canCast&&<div className="quick-weapon"><span>法术攻击</span><button disabled={!inWorkbench&&!standalone} className="rollable-stat" onClick={()=>roll(`1d20${signed(spell.attack)}`,'法术攻击')}>{signed(spell.attack)}</button><strong>DC {spell.dc}</strong></div>}{sneakDice&&<div className="quick-weapon" data-quick-special="sneak-attack"><span>偷袭伤害</span><button type="button" disabled={!inWorkbench&&!standalone} className="rollable-stat" onClick={()=>roll(sneakDice,'偷袭伤害')}>{sneakDice}</button></div>}{deflectExpr&&<div className="quick-weapon" data-quick-special="deflect"><span>{c.edition==='2024'?'拨挡减伤':'拨挡飞弹'}</span><button type="button" disabled={!inWorkbench&&!standalone} className="rollable-stat" onClick={()=>roll(deflectExpr,c.edition==='2024'?'拨挡攻击减伤':'拨挡飞弹减伤')}>{deflectExpr}</button></div>}{visibleWeapons.map((w:any)=>{const bonus=String(w.attack_bonus??'').match(/[+-]?\s*\d+/)?.[0].replace(/\s/g,'');const damage=[w.damage,w.extra_damage].filter(Boolean).join('+').replace(/\s/g,'');return <div className="quick-weapon" key={w.key} data-quick-id={w.key} data-quick-side="attacks"><span className="quick-attack-name" >{w.entry?`${entryLabel(w.entry)}${w.modeLabel?` · ${w.modeLabel}`:''}`:w.name}</span><button className="rollable-stat" disabled={(!inWorkbench&&!standalone)||bonus===undefined} onClick={()=>roll(`1d20${signed(Number(bonus))}`,`${w.name} 命中`)}>{bonus===undefined?'—':signed(Number(bonus))}</button><button className="rollable-stat" disabled={(!inWorkbench&&!standalone)||!damage} onClick={()=>roll(damage,`${w.name} 伤害`)}>{damage||'—'} {w.damage_type||''}</button></div>;})}{quickbarEntries(c).map(s=><Reference className="quick-pin" reference={`entry:${s.entry.id}`} entry={s.entry} data-quick-id={`pin:${s.id}`} data-entry-id={s.entry.id} data-quick-side="pins"  key={s.id} onClick={()=>inspect(s.entry)}>{entryLabel(s.entry)}</Reference>)}</AttackPages>;
}

function AttackPages({children,manage}:{children:ReactNode;manage:()=>void}){
 return <div className="quickbar-attacks"><div className="quickbar-attacks-heading"><button type="button" onClick={manage} title="整理武器与攻击">武器与攻击</button></div>{children}</div>;
}
