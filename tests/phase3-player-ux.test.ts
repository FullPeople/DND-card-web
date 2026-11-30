import {describe,expect,it} from 'vitest';
import {newCharacter,ABILITIES} from '../src/core/model';
import {normalizeData} from '../src/data/catalog';
import {newAutomationState} from '../src/core/automation/state';
import {evaluate} from '../src/core/engine';
import {matchesEntrySearch} from '../src/core/search';
import {pointBuyStatus,standardArrayForCharacter,roll4d6Abilities,applyHpDelta} from '../src/core/abilityBuilder';
import {planFeatureResources,syncFeatureResources,restResources} from '../src/core/automation/featureResources';
import {setResource} from '../src/core/resources';
import {automaticWeaponAttacks} from '../src/core/automation/weapons';
import {hasSpellcastingCapability,shouldAutoHideOverviewSpells} from '../src/core/spellcastingRules';
import {entryBypassLabel} from '../src/ui/EntryApplyAction';
import {exportCharacter} from '../src/core/export';
import {validateCharacter} from '../src/core/validation';

describe('Phase 3 player-centric UX, 12-class automation, and lightweight rules',()=>{
 it('matches TRPG slang and translation aliases bidirectionally without runtime AI',()=>{
  const entries=normalizeData({
   class:[
    {name:'魔契师',ENG_name:'Warlock',source:'XPHB'},
    {name:'圣武士',ENG_name:'Paladin',source:'XPHB'},
    {name:'游荡者',ENG_name:'Rogue',source:'XPHB'},
    {name:'野蛮人',ENG_name:'Barbarian',source:'XPHB'},
   ],
   feat:[
    {name:'强健',ENG_name:'Resilient',source:'XPHB'},
    {name:'巨武器大师',ENG_name:'Great Weapon Master',source:'XPHB'},
    {name:'神射手',ENG_name:'Sharpshooter',source:'XPHB'},
    {name:'战斗施法者',ENG_name:'War Caster',source:'XPHB'},
   ],
   classFeature:[
    {name:'武僧专注',ENG_name:"Monk's Focus",source:'XPHB',className:'武僧',classSource:'XPHB',level:2},
   ],
  },'alias-test');
  const find=(q:string)=>entries.filter(e=>matchesEntrySearch(e,q,e.source)).map(e=>e.name);
  expect(find('邪术师')).toContain('魔契师');
  expect(find('帕拉丁')).toContain('圣武士');
  expect(find('圣骑士')).toContain('圣武士');
  expect(find('盗贼')).toContain('游荡者');
  expect(find('蛮子')).toContain('野蛮人');
  expect(find('刚毅')).toContain('强健');
  expect(find('巨武')).toContain('巨武器大师');
  expect(find('神射')).toContain('神射手');
  expect(find('战法')).toContain('战斗施法者');
  expect(find('气')).toContain('武僧专注');
 });

 it('computes 27-point-buy, class-prioritized standard array, 4d6 roller, and opt-in 2024 background bonuses',()=>{
  const c=newCharacter('2024');c.automation=newAutomationState();
  const [wizard,acolyte]=normalizeData({
   class:[{name:'法师',ENG_name:'Wizard',source:'XPHB',spellcastingAbility:'int',proficiency:['int','wis']}],
   background:[{name:'侍僧',ENG_name:'Acolyte',source:'XPHB',ability:[{choose:{weighted:{from:['int','wis','cha'],weights:[2,1]}}}]}],
  },'builder-test');
  c.selections=[
   {id:'cls-wiz',entry:wizard,level:1,quantity:1,equipped:false},
   {id:'bg-aco',entry:acolyte,level:1,quantity:1,equipped:false},
  ];
  c.abilities=standardArrayForCharacter(c);
  expect(c.abilities.int).toBe(15);
  expect(pointBuyStatus(c.abilities)).toEqual({inRange:true,spent:27,remaining:0});

  // Legacy annotation-only backgroundChoices do not mutate derived scores unless applied=true
  c.backgroundChoices={'bg-aco':{abilities:{int:2,wis:1}}};
  expect(evaluate(c).abilities.int).toBe(15);

  // Opt-in 2024 background bonus applies cleanly, caps at 20, and round-trips validation
  c.backgroundChoices['bg-aco'].applied=true;
  const derived=evaluate(c);
  expect(derived.abilities.int).toBe(17);
  expect(derived.trace.int.some(t=>t.includes('侍僧')&&t.includes('+2'))).toBe(true);
  // Point-buy still reads natural base scores (15..8 -> 27/27)
  expect(pointBuyStatus(c.abilities)).toEqual({inRange:true,spent:27,remaining:0});

  c.abilities.int=19;
  expect(evaluate(c).abilities.int).toBe(20);
  const restored=validateCharacter(exportCharacter(c));
  expect(restored.backgroundChoices?.['bg-aco'].applied).toBe(true);

  const rolled=roll4d6Abilities(c,()=>0.99);
  for(const a of ABILITIES)expect(rolled[a]).toBe(18);
  expect(pointBuyStatus(rolled).inRange).toBe(false);
 });

 it('generates iconic resources across Monk, Fighter, Paladin, Bard, Sorcerer, Cleric, Druid, and Warlock',()=>{
  const c=newCharacter('2024');c.automation=newAutomationState();
  c.abilities.cha=18; // +4
  const entries=normalizeData({
   class:[
    {name:'战士',ENG_name:'Fighter',source:'XPHB'},
    {name:'武僧',ENG_name:'Monk',source:'XPHB'},
    {name:'圣武士',ENG_name:'Paladin',source:'XPHB'},
    {name:'吟游诗人',ENG_name:'Bard',source:'XPHB'},
    {name:'术士',ENG_name:'Sorcerer',source:'XPHB'},
    {name:'牧师',ENG_name:'Cleric',source:'XPHB'},
    {name:'德鲁伊',ENG_name:'Druid',source:'XPHB'},
    {name:'魔契师',ENG_name:'Warlock',source:'XPHB'},
   ],
   classFeature:[
    {name:'动作如潮',ENG_name:'Action Surge',source:'XPHB',className:'战士',classSource:'XPHB',level:2,entries:['你获得一个额外动作。']},
    {name:'不屈',ENG_name:'Indomitable',source:'XPHB',className:'战士',classSource:'XPHB',level:9,entries:['重投失败豁免。']},
    {name:'武僧专注',ENG_name:"Monk's Focus",source:'XPHB',className:'武僧',classSource:'XPHB',level:2,entries:['专注点数等于武僧等级。']},
    {name:'圣疗',ENG_name:'Lay on Hands',source:'XPHB',className:'圣武士',classSource:'XPHB',level:1,entries:['治疗池上限为圣武士等级的5倍。']},
    {name:'引导神力',ENG_name:'Channel Divinity',source:'XPHB',className:'圣武士',classSource:'XPHB',level:3,entries:['短休恢复一次，长休恢复全部。']},
    {name:'诗人激励',ENG_name:'Bardic Inspiration',source:'XPHB',className:'吟游诗人',classSource:'XPHB',level:1,entries:['激励骰随等级提升。']},
    {name:'术法泉涌',ENG_name:'Font of Magic',source:'XPHB',className:'术士',classSource:'XPHB',level:2,entries:['术法点等于术士等级。']},
    {name:'荒野形态',ENG_name:'Wild Shape',source:'XPHB',className:'德鲁伊',classSource:'XPHB',level:2,entries:['短休恢复一次，长休恢复全部。']},
    {name:'秘法回能',ENG_name:'Magical Cunning',source:'XPHB',className:'魔契师',classSource:'XPHB',level:2,entries:['每长休一次仪式恢复契约位。']},
   ],
  },'12class-test');
  c.profile.optional.multiclass=true;
  for(const cls of entries.filter(e=>e.kind==='class')){
   c.selections.push({id:`cls:${cls.english}`,entry:cls,level:6,quantity:1,equipped:false});
  }
  for(const feat of entries.filter(e=>e.kind==='feature')){
   const parent=c.selections.find(s=>s.entry.name===feat.raw.className)!;
   c.selections.push({id:`feat:${feat.english}`,parentId:parent.id,entry:feat,level:1,quantity:1,equipped:false});
  }
  const {grants}=planFeatureResources(c);
  const byName=new Map(grants.map(g=>[g.name,g]));
  expect(byName.get('动作如潮')?.max).toBe(1);
  expect(byName.get('不屈')?.max).toBe(1);
  expect(byName.get('专注点')?.max).toBe(6);
  expect(byName.get('圣疗池')?.max).toBe(30);
  expect(byName.get('引导神力')?.max).toBe(2);
  expect(byName.get('诗人激励')).toMatchObject({max:4,formula:'1d8',recovery:{short:'all',long:'all'}});
  expect(byName.get('术法点')?.max).toBe(6);
  expect(byName.get('荒野形态')).toMatchObject({max:3,recovery:{short:1,long:'all'}});
  expect(byName.get('秘法回能')?.max).toBe(1);

  syncFeatureResources(c);
  const wildKey=grants.find(g=>g.name==='荒野形态')!.key;
  setResource(c,wildKey,0);
  restResources(c,'short');
  expect(c.runtime.resources[wildKey].current).toBe(1);
  restResources(c,'long');
  expect(c.runtime.resources[wildKey].current).toBe(3);
 });

 it('applies Paladin Aura of Protection and 2024 Fighting Style Feats (Defense, Archery, Dueling)',()=>{
  const c=newCharacter('2024');c.automation=newAutomationState();
  c.abilities={str:16,dex:16,con:14,int:10,wis:10,cha:18}; // STR+3, DEX+3, CHA+4
  c.training={weapons:'简易武器、军用武器',armor:'轻甲、中甲、重甲、盾牌'};
  const entries=normalizeData({
   class:[{name:'圣武士',ENG_name:'Paladin',source:'XPHB',proficiency:['wis','cha']}],
   classFeature:[{name:'守护灵光',ENG_name:'Aura of Protection',source:'XPHB',className:'圣武士',classSource:'XPHB',level:6,entries:['豁免加魅力调整值。']}],
   feat:[
    {name:'防御',ENG_name:'Defense',source:'XPHB',category:'FS',entries:['着装{@item 轻甲|XPHB}、{@item 中甲|XPHB}或{@item 重甲|XPHB}期间，你的护甲等级获得+1加值。']},
    {name:'箭术',ENG_name:'Archery',source:'XPHB',category:'FS',entries:['远程武器攻击检定获得+2加值。']},
    {name:'决斗',ENG_name:'Dueling',source:'XPHB',category:'FS',entries:['单手持握一把近战武器且未持其他武器时伤害+2。']},
   ],
   item:[
    {name:'链甲',ENG_name:'Chain Mail',source:'XPHB',type:'HA|XPHB',ac:16},
    {name:'长剑',ENG_name:'Longsword',source:'XPHB',type:'M|XPHB',weaponCategory:'martial',dmg1:'1d8',dmg2:'1d10',property:['V|XPHB'],dmgType:'S'},
    {name:'长弓',ENG_name:'Longbow',source:'XPHB',type:'R|XPHB',weaponCategory:'martial',dmg1:'1d8',property:['2H|XPHB'],dmgType:'P'},
   ],
  },'combat-test');
  const find=(name:string)=>entries.find(e=>e.name===name)!;
  c.selections=[
   {id:'pal',entry:find('圣武士'),level:6,quantity:1,equipped:false},
   {id:'aura',parentId:'pal',entry:find('守护灵光'),level:6,quantity:1,equipped:false},
   {id:'fs-def',entry:find('防御'),level:1,quantity:1,equipped:false,grantKey:'choice:pal:fs'},
   {id:'fs-arc',entry:find('箭术'),level:1,quantity:1,equipped:false,grantKey:'choice:pal:fs2'},
   {id:'fs-due',entry:find('决斗'),level:1,quantity:1,equipped:false,grantKey:'choice:pal:fs3'},
   {id:'armor',entry:find('链甲'),level:1,quantity:1,equipped:true},
   {id:'sword',entry:find('长剑'),level:1,quantity:1,equipped:true},
  ];
  const d=evaluate(c);
  expect(d.ac).toBe(17); // 16 Chain Mail + 1 Defense
  expect(d.saves.str.value).toBe(7); // +3 STR + 4 Aura
  expect(d.saves.wis.value).toBe(7); // 0 WIS + 3 Prof + 4 Aura
  expect(d.trace['save:str'].some(t=>t.includes('守护灵光 +4'))).toBe(true);

  // Single melee weapon equipped -> Dueling +2 on 1H mode, +0 on 2H mode
  const meleeAttacks=automaticWeaponAttacks(c,d).attacks;
  expect(meleeAttacks.find(a=>a.modeLabel==='近战')?.damage).toBe('1d8+5'); // +3 STR + 2 Dueling
  expect(meleeAttacks.find(a=>a.modeLabel==='双手')?.damage).toBe('1d10+3'); // 2H -> no Dueling

  // Equip bow instead -> Archery +2 to ranged attack
  c.selections.find(s=>s.id==='sword')!.equipped=false;
  c.selections.push({id:'bow',entry:find('长弓'),level:1,quantity:1,equipped:true});
  const rangedAttacks=automaticWeaponAttacks(c,evaluate(c)).attacks;
  expect(rangedAttacks[0].attack_bonus).toBe(8); // +3 DEX + 3 Prof + 2 Archery
 });

 it('auto-hides spell UI only for explicit non-caster martials and settles Temp HP damage/heal accurately',()=>{
  const blank=newCharacter('2024');
  expect(hasSpellcastingCapability(blank)).toBe(false);
  expect(shouldAutoHideOverviewSpells(blank)).toBe(false); // Blank card keeps overview spells visible

  const [fighter,wizard,bolt]=normalizeData({
   class:[
    {name:'战士',ENG_name:'Fighter',source:'XPHB'},
    {name:'法师',ENG_name:'Wizard',source:'XPHB',casterProgression:'full',spellcastingAbility:'int'},
   ],
   spell:[{name:'火焰箭',ENG_name:'Fire Bolt',source:'XPHB',level:0}],
  },'spell-hide-test');
  const martial=newCharacter('2024');
  martial.selections=[{id:'f',entry:fighter,level:1,quantity:1,equipped:false}];
  expect(hasSpellcastingCapability(martial)).toBe(false);
  expect(shouldAutoHideOverviewSpells(martial)).toBe(true);

  martial.selections.push({id:'s',entry:bolt,level:1,quantity:1,equipped:false});
  expect(hasSpellcastingCapability(martial)).toBe(true);
  expect(shouldAutoHideOverviewSpells(martial)).toBe(false);

  const caster=newCharacter('2024');
  caster.selections=[{id:'w',entry:wizard,level:1,quantity:1,equipped:false}];
  expect(hasSpellcastingCapability(caster)).toBe(true);
  expect(shouldAutoHideOverviewSpells(caster)).toBe(false);

  // Smart HP delta: 12 damage on 20 HP + 5 Temp HP -> 0 Temp HP, 13 HP
  expect(applyHpDelta(20,5,28,12,'damage')).toEqual({tempHp:0,hp:13});
  // 3 damage on 13 HP + 5 Temp HP -> 2 Temp HP, 13 HP
  expect(applyHpDelta(13,5,28,3,'damage')).toEqual({tempHp:2,hp:13});
  // 20 heal on 13 HP + 2 Temp HP (max 28) -> 2 Temp HP, 28 HP
  expect(applyHpDelta(13,2,28,20,'heal')).toEqual({tempHp:2,hp:28});

  expect(entryBypassLabel(fighter,'当前规则未启用兼职，不能加入第二个职业')).toBe('开启兼职并填入');
  expect(entryBypassLabel({...fighter,source:'TCE'},'来源 TCE 未启用，请在规则与扩展中核对')).toBe('启用 TCE 并填入');
  expect(entryBypassLabel(fighter,'这个条目已经在角色卡中')).toBeUndefined();
 });
});
