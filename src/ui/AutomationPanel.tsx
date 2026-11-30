import {useMemo} from 'react';
import {INFUSION_DAMAGE_TYPES} from '../core/automation/infusions';
import {ArmorAdjustmentReview} from './ArmorAdjustmentReview';
import {RacialDarkvisionSummary} from './RacialDarkvisionSummary';
import {RacialMovementSummary} from './RacialMovementSummary';
import {RelativeRacialMovementSummary} from './RelativeRacialMovementSummary';
import {ClassMovementSummary} from './ClassMovementSummary';
import {SourceLevelHpControl} from './SourceLevelHpControl';
import {sourceLevelHpOffers} from '../core/automation/sourceLevelHp';
import {ItemAffineHpControl} from './ItemAffineHpControl';
import {itemAffineHpOffers} from '../core/automation/itemAffineHp';
import {SourceSpellChoiceControl,SourceResourceColumnControl} from './SourceSpellControls';
import {LimitedSourceUseControl} from './LimitedSourceUseControl';
import {ItemChargeUseControl} from './ItemChargeUseControl';
import {ItemAtWillSpellControl} from './ItemAtWillSpellControl';
import {ChargedItemSpellControl} from './ChargedItemSpellControl';
import {chargedItemSpellOffers} from '../core/automation/chargedItemSpells';
import {itemAtWillOffers,itemAtWillStateIssue} from '../core/automation/itemAtWill';
import {itemChargeOffers,itemChargeStateIssue} from '../core/automation/itemChargeDebits';
import {limitedSourceUseOffers} from '../core/automation/limitedSourceUses';
import {planSourceSpells} from '../core/automation/sourceSpells';
import {ABILITIES,ABILITY_LABELS,type Entry,type Ability} from '../core/model';
import {automaticWeaponAbility,automaticWeaponAttacks,weaponType} from '../core/automation/weapons';
import type {Character,Derived} from '../core/model';
import {automationEnabled,setAutomationEnabled,supportedAutomation} from '../core/automation/state';
import {armorType,equipSelection} from '../core/automation/equipment';
import type {Edit} from './CharacterPages';

export function AutomationPanel({c,d,entries,edit,writable=true}:{entries:Entry[];c:Character;d:Derived;edit:Edit;copy?:()=>void;writable?:boolean}){
 const supported=!c.automation||supportedAutomation(c),enabled=automationEnabled(c);
 const weapons=useMemo(()=>automaticWeaponAttacks(c,d),[c,d]);
 const spells=useMemo(()=>planSourceSpells(c,entries),[c,entries]);
 const limited=useMemo(()=>limitedSourceUseOffers(c),[c]);
 const itemCharges=useMemo(()=>itemChargeOffers(c),[c]);
 const itemAtWill=useMemo(()=>itemAtWillOffers(c,entries),[c,entries]);
 const chargedSpells=useMemo(()=>chargedItemSpellOffers(c,entries),[c,entries]);
 const levelHpOffers=useMemo(()=>sourceLevelHpOffers(c),[c]);
 const affineHpOffers=useMemo(()=>itemAffineHpOffers(c),[c]);
 const armorRows=useMemo(()=>c.selections.filter(row=>armorType(row.entry)),[c.selections]);
 const weaponRows=useMemo(()=>c.selections.filter(row=>weaponType(row.entry)),[c.selections]);
 const spellChoices=useMemo(()=>spells.choices.filter(choice=>!choice.limitedUse&&!choice.itemChargeUse&&!choice.itemAtWill&&!choice.chargedItemSpell),[spells.choices]);

 return <section className="automation-panel"><fieldset disabled={!writable} style={{border:0,padding:0,margin:0,minWidth:0}}>
  {supported?<div className="setting-row"><span>自动计算</span><input type="checkbox" aria-label="启用自动计算" checked={enabled} onChange={e=>edit(draft=>setAutomationEnabled(draft,e.target.checked))}/></div>:<p role="alert">当前自动化协议不受支持，原始记录已保留。</p>}
  {d.issues.filter(issue=>issue.id.startsWith('resource-ownership:')).map(issue=><p key={issue.id} role="alert">{issue.message}</p>)}

  <h3>护甲与盾牌 · AC <strong data-testid="automation-ac">{d.ac}</strong></h3>
  <ArmorAdjustmentReview c={c} edit={edit}/>
  {enabled&&armorRows.map(row=><label key={row.id} style={{display:'block'}}><input type="checkbox" aria-label={`装备 ${row.entry.name}`} checked={row.equipped} onChange={e=>edit(draft=>equipSelection(draft,row.id,e.target.checked))}/>{row.entry.name} · {row.entry.source}</label>)}
  <ul>{d.trace.ac?.map((line,i)=><li key={i}>{line}</li>)}</ul>
  {d.issues.filter(issue=>issue.id.startsWith('armor-')||issue.id.startsWith('feature-ac-rule:')||issue.id.startsWith('racial-natural-armor:')||issue.id.startsWith('equipment-')||issue.id==='automation-protocol').map(issue=><p key={issue.id} role="alert">{issue.message}</p>)}

  <h3>生命值上限 · <strong data-testid="automation-max-hp">{d.maxHp}</strong></h3>
  {levelHpOffers.map(offer=><SourceLevelHpControl key={offer.selectionId} c={c} selectionId={offer.selectionId} edit={edit} writable={writable}/>)}
  {d.issues.filter(issue=>issue.id.startsWith('source-level-hp:')).map(issue=><p key={issue.id} role="alert">{issue.message}</p>)}
  {affineHpOffers.map(offer=><ItemAffineHpControl key={offer.selectionId} c={c} selectionId={offer.selectionId} edit={edit} writable={writable}/>)}
  {d.issues.filter(issue=>issue.id.startsWith('item-affine-hp:')).map(issue=><p key={issue.id} role="alert">{issue.message}</p>)}

  <h3>当前自动抗性</h3>
  <p data-testid="automation-resistances">{INFUSION_DAMAGE_TYPES.filter(type=>d.resistances?.includes(type)).join('、')||'无'}</p>
  <small>实际伤害结算与减免仍需手动处理，不会自动改写生命值。</small>
  {!!d.trace.resistances?.length&&<ul>{d.trace.resistances.map((line,i)=><li key={i}>{line}</li>)}</ul>}
  {d.issues.filter(issue=>issue.id.startsWith('item-resistance-bonus:')||issue.id.startsWith('variant-item-resistance-bonus:')||issue.id.startsWith('racial-resistance:')).map(issue=><p key={issue.id} role="alert">{issue.message}</p>)}

  <RacialDarkvisionSummary d={d}/>
  <RacialMovementSummary d={d}/>
  <RelativeRacialMovementSummary d={d}/>
  <ClassMovementSummary d={d}/>

  {(weaponRows.length>0||weapons.attacks.length>0||weapons.issues.length>0)&&<>
   <h3>装备武器与快捷攻击</h3>
   {enabled&&weaponRows.map(row=><div key={row.id} data-weapon-selection={row.id} style={{display:'flex',alignItems:'center',gap:8,flexWrap:'wrap'}}><label><input type="checkbox" aria-label={`装备 ${row.entry.name}`} checked={row.equipped} onChange={e=>edit(draft=>equipSelection(draft,row.id,e.target.checked))}/>{row.entry.name} · {row.entry.source}</label>{row.entry.raw.attackBonus===undefined?<label>属性<select aria-label={`${row.entry.name}计算属性`} value={row.weaponAbility||''} onChange={e=>edit(draft=>{const stored=draft.selections.find(s=>s.id===row.id);if(!stored)return;if(e.target.value)stored.weaponAbility=e.target.value as Ability;else delete stored.weaponAbility;})}><option value="">自动（{ABILITY_LABELS[automaticWeaponAbility(row.entry,d)]}）</option>{ABILITIES.map(a=><option key={a} value={a}>{ABILITY_LABELS[a]}</option>)}</select></label>:<small>手写公式</small>}</div>)}
   {weapons.attacks.map(attack=><details key={attack.key}><summary>{attack.name}：命中 {attack.attack_bonus}，伤害 {attack.damage}</summary><ul>{attack.trace.map((line,i)=><li key={i}>{line}</li>)}</ul></details>)}
   {weapons.issues.map(issue=><p key={issue.id} role="alert">{issue.message}</p>)}
  </>}

  {(itemAtWill.length>0||chargedSpells.length>0||limited.length>0||itemCharges.length>0||spellChoices.length>0||spells.issues.length>0||!!itemAtWillStateIssue(c)||!!itemChargeStateIssue(c)||!!c.runtime.limitedSourceUses)&&<>
   <h3>来源固定法术</h3>
   {itemAtWill.map(offer=><ItemAtWillSpellControl key={offer.key} c={c} ownerId={offer.ownerId} entries={entries} edit={edit} writable={writable}/>)}
   {chargedSpells.map(offer=><ChargedItemSpellControl key={offer.key} c={c} ownerId={offer.ownerId} entries={entries} edit={edit} writable={writable}/>)}
   {itemAtWillStateIssue(c)&&<p role="status">{itemAtWillStateIssue(c)}</p>}
   {limited.map(offer=><LimitedSourceUseControl key={offer.key} c={c} ownerId={offer.ownerId} poolId={offer.poolId} edit={edit} writable={writable}/>)}
   {c.runtime.limitedSourceUses&&(c.runtime.limitedSourceUses.version!==1||!limited.length)&&<p role="status">有限来源记录当前无法解析或版本尚未支持；原记录保留，不能重新初始化。</p>}
   {itemCharges.map(offer=><ItemChargeUseControl key={offer.key} c={c} ownerId={offer.ownerId} edit={edit} writable={writable}/>)}
   {itemChargeStateIssue(c)&&<p role="status">{itemChargeStateIssue(c)}</p>}
   {enabled&&spellChoices.map(choice=>choice.resourceColumns?<SourceResourceColumnControl key={choice.key} c={c} choice={choice} entries={entries} edit={edit} writable={writable}/>:choice.spells?<SourceSpellChoiceControl key={choice.key} c={c} choice={choice} entries={entries} edit={edit} writable={writable}/>:<label key={choice.key} style={{display:'block'}}>{choice.label}<select aria-label={choice.label} value={choice.usageModes?c.automation?.spellUsageModes?.[choice.key]??'':choice.sets?c.automation?.spellSets?.[choice.key]??'':c.automation?.spellAbilities?.[choice.key]??''} onChange={e=>edit(draft=>{if(!draft.automation)return;if(choice.usageModes){const values=draft.automation.spellUsageModes||={};if(!e.target.value)delete values[choice.key];else values[choice.key]=e.target.value as 'shared'|'each';}else if(choice.sets){const values=draft.automation.spellSets||={};if(e.target.value==='')delete values[choice.key];else values[choice.key]=Number(e.target.value);}else{const values=draft.automation.spellAbilities||={};if(!e.target.value)delete values[choice.key];else values[choice.key]=e.target.value as Ability;}})}><option value="">请选择</option>{choice.usageModes?<><option value="each">各法术各自拥有次数</option><option value="shared">这些法术共用次数</option></>:choice.sets?choice.sets.map((label,index)=><option key={index} value={index}>{label}</option>):choice.abilities?.map(a=><option key={a} value={a}>{ABILITY_LABELS[a]}</option>)}</select></label>)}
   {spells.issues.map(issue=><p key={issue.id} role="alert">{issue.message}</p>)}
  </>}
 </fieldset></section>;
}
