import {ABILITIES,type Ability,type Character} from './model';

export const POINT_BUY_COSTS:Record<number,number>={8:0,9:1,10:2,11:3,12:4,13:5,14:7,15:9};
export const STANDARD_ARRAY=[15,14,13,12,10,8] as const;

export function pointBuyStatus(abilities:Record<Ability,number>):{inRange:boolean;spent:number;remaining:number}{
 const values=ABILITIES.map(a=>abilities[a]);
 const inRange=values.every(v=>Number.isInteger(v)&&v>=8&&v<=15);
 const spent=inRange?values.reduce((sum,v)=>sum+POINT_BUY_COSTS[v],0):0;
 return {inRange,spent,remaining:27-spent};
}

export function classAbilityPriority(c:Character):Ability[]{
 const cls=c.selections.find(s=>s.entry.kind==='class')?.entry;
 const order:Ability[]=[];
 const push=(a?:string)=>{if(a&&ABILITIES.includes(a as Ability)&&!order.includes(a as Ability))order.push(a as Ability);};
 if(cls){
  const name=`${cls.name} ${cls.english||''}`.toLowerCase();
  push(typeof cls.raw.spellcastingAbility==='string'?cls.raw.spellcastingAbility:undefined);
  if(/barbarian|野蛮人/.test(name)){push('str');push('con');push('dex');}
  else if(/fighter|战士/.test(name)){push('str');push('con');push('dex');}
  else if(/paladin|圣武士/.test(name)){push('str');push('cha');push('con');}
  else if(/monk|武僧/.test(name)){push('dex');push('wis');push('con');}
  else if(/ranger|游侠/.test(name)){push('dex');push('wis');push('con');}
  else if(/rogue|游荡者/.test(name)){push('dex');push('con');push('wis');push('int');}
  else if(/cleric|牧师|druid|德鲁伊/.test(name)){push('wis');push('con');push('dex');}
  else if(/wizard|法师|artificer|奇械师/.test(name)){push('int');push('con');push('dex');}
  else if(/bard|吟游诗人|sorcerer|术士|warlock|魔契师/.test(name)){push('cha');push('con');push('dex');}
  if(Array.isArray(cls.raw.proficiency))cls.raw.proficiency.forEach((a:unknown)=>push(typeof a==='string'?a:undefined));
 }
 push('con');push('dex');push('wis');push('str');push('int');push('cha');
 return order;
}

export function standardArrayForCharacter(c:Character):Record<Ability,number>{
 const priority=classAbilityPriority(c),out={} as Record<Ability,number>;
 priority.forEach((a,i)=>{out[a]=STANDARD_ARRAY[i];});
 return out;
}

export function roll4d6Abilities(c:Character,rng:()=>number=Math.random):Record<Ability,number>{
 const rolls=Array.from({length:6},()=>{
  const dice=Array.from({length:4},()=>Math.floor(rng()*6)+1).sort((a,b)=>a-b);
  return dice[1]+dice[2]+dice[3];
 }).sort((a,b)=>b-a);
 const priority=classAbilityPriority(c),out={} as Record<Ability,number>;
 priority.forEach((a,i)=>{out[a]=rolls[i];});
 return out;
}

export function applyHpDelta(hp:number,tempHp:number,maxHp:number,amount:number,kind:'damage'|'heal'):{hp:number;tempHp:number}{
 const delta=Math.max(0,Math.trunc(Number(amount)||0));
 const curHp=Math.max(0,Math.trunc(Number(hp)||0)),curTemp=Math.max(0,Math.trunc(Number(tempHp)||0)),cap=Math.max(1,Math.trunc(Number(maxHp)||1));
 if(delta===0)return {hp:curHp,tempHp:curTemp};
 if(kind==='heal')return {hp:Math.min(cap,curHp+delta),tempHp:curTemp};
 const absorbed=Math.min(curTemp,delta);
 return {tempHp:curTemp-absorbed,hp:Math.max(0,curHp-(delta-absorbed))};
}
