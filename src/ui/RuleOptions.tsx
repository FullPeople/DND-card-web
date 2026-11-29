import type {Character,Edition} from '../core/model';

export function RuleOptions({c,edit,readOnly=false,title='当前角色的规则'}:{c:Character;edit:(action:(draft:Character)=>void)=>void;readOnly?:boolean;title?:string}){
 return <section className="settings-section"><h3>{title}</h3><div className="setting-row"><span>基础版本</span><div className="segmented" role="radiogroup" aria-label="角色规则版本">{(['2014','2024'] as Edition[]).map(v=><button type="button" disabled={readOnly} key={v} role="radio" aria-checked={c.edition===v} onClick={()=>edit(draft=>{draft.edition=v;})}>{v}</button>)}</div></div>{([['feats','专长规则'],['multiclass','兼职规则'],['legacy','兼容旧版内容']] as const).map(([key,label])=><label className="setting-row" key={key}><span>{label}</span><input disabled={readOnly} type="checkbox" checked={c.profile.optional[key]} onChange={e=>edit(draft=>{draft.profile.optional[key]=e.target.checked;})}/></label>)}</section>;
}
