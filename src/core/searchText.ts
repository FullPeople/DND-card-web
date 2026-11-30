import type {Entry} from './model';
export type SearchEntry=Pick<Entry,'name'|'english'|'source'>;
export const normalizeSearch=(text:string)=>text.normalize('NFKD').replace(/\p{M}/gu,'').toLowerCase().replace(/ü/g,'v');
const textCache=new WeakMap<SearchEntry,{key:string;text:string}>();
export function searchText(entry:SearchEntry,sourceName=''){
 const key=`${entry.name} ${entry.english} ${entry.source} ${sourceName}`,old=textCache.get(entry);
 if(old?.key===key)return old.text;
 const text=normalizeSearch(key);textCache.set(entry,{key,text});return text;
}
export const searchTerms=(query:string)=>normalizeSearch(query).trim().split(/\s+/).filter(Boolean);

export const SEARCH_SYNONYM_GROUPS:readonly (readonly string[])[]=[
 ['邪术师','魔契师','warlock'],
 ['圣骑士','帕拉丁','圣武士','paladin'],
 ['盗贼','潜行者','游荡者','rogue'],
 ['狂战士','蛮子','野蛮人','barbarian'],
 ['诗人','吟游诗人','bard'],
 ['神官','牧师','cleric'],
 ['奥术师','法师','wizard'],
 ['天脉术士','术士','sorcerer'],
 ['小德','德鲁伊','druid'],
 ['拳师','武僧','monk'],
 ['巡林客','游侠','ranger'],
 ['剑士','战士','fighter'],
 ['工匠','奇械师','artificer'],
 ['气','专注点','武僧专注','ki'],
 ['刚毅','强健','resilient'],
 ['坚韧','健壮','tough'],
 ['巨武','巨武器大师','great weapon master','gwm'],
 ['神射','神射手','sharpshooter'],
 ['战法','战斗施法者','war caster'],
 ['长柄','长柄武器大师','polearm master','pam'],
 ['哨兵','sentinel'],
 ['警觉','alert'],
 ['吉星高照','幸运','lucky'],
 ['厄运飞弹','魔能爆','eldritch blast'],
 ['火球','火球术','fireball'],
 ['反制','法术反制','counterspell'],
 ['护盾','护盾术','shield'],
 ['雾步','迷踪步','misty step'],
 ['神力导引','引导神力','channel divinity'],
 ['背刺','偷袭','sneak attack'],
 ['动作激涌','动作如潮','action surge'],
];

const SYNONYM_MAP:Map<string,string[]>=new Map();
for(const group of SEARCH_SYNONYM_GROUPS){
 const normalized=[...new Set(group.map(normalizeSearch).filter(Boolean))];
 for(const term of normalized){
  const existing=SYNONYM_MAP.get(term)||[term];
  SYNONYM_MAP.set(term,[...new Set([...existing,...normalized])]);
 }
}

export function expandSearchTerm(term:string):string[]{
 const clean=normalizeSearch(term);
 return SYNONYM_MAP.get(clean)||[clean];
}

export function createTextMatcher(query:string){
 const terms=searchTerms(query),expanded=terms.map(term=>SYNONYM_MAP.get(term)||[term]);
 return (entry:SearchEntry,sourceName=''):boolean=>{
  if(!terms.length)return true;
  const text=searchText(entry,sourceName);
  return expanded.every(variants=>variants.some(v=>text.includes(v)));
 };
}
export function matchesTextSearch(entry:SearchEntry,query:string,sourceName=''):boolean {
 return createTextMatcher(query)(entry,sourceName);
}
