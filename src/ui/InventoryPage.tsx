import {ArcaneGrimoireHoldingControls} from './ArcaneGrimoireHoldingControls';
import {applyInventory,previewInventory,type Stock} from '../core/inventory';
import {CarryCapacity} from './InventoryMarks';
import {StockBoard} from './StockBoard';
import {type PageProps} from './CharacterPages';
import {containerFor} from '../core/characterInventory';
import {inventoryLayoutEdit} from '../core/inventoryLayoutEdit';
export {containerFor} from '../core/characterInventory';
export function InventoryPage({c,d,edit,browse,readOnly=false}:PageProps&{readOnly?:boolean}){
 const operation=async(op:Record<string,unknown>)=>{if(op.action==='move'){edit(inventoryLayoutEdit(op.positions as {id:string;slot:number}[],op.observedSlots as Record<string,number>|undefined));return;}
 let zeroRemovedName='';
 edit(draft=>{
  const next=containerFor(draft),quantity=(op.patch as Partial<Stock>)?.quantity,targetRow=typeof op.id==='string'?next.items.find(row=>row.id===op.id):undefined,limit=targetRow?.kind==='currency'?1000000:100000;
  if(op.action==='update'&&quantity!==undefined&&(!Number.isSafeInteger(quantity)||quantity<0||quantity>limit))throw Error(`请输入 0–${limit.toLocaleString('zh-CN')} 的整数数量`);
  if(op.action==='update'&&quantity===0&&targetRow&&targetRow.kind!=='currency')zeroRemovedName=targetRow.name;
  const projected=previewInventory({revision:1,publicId:'',silent:false,containers:{[next.id]:next}},{...op,container:next.id}).containers[next.id];
  Object.assign(next,projected);
  const removedIds=op.action==='remove'&&Array.isArray(op.ids)?op.ids.filter((id):id is string=>typeof id==='string'):op.action==='update'&&quantity===0&&typeof op.id==='string'?[op.id]:[];
  applyInventory(draft,next,removedIds);
 });
 if(zeroRemovedName)window.dispatchEvent(new CustomEvent('workbench-error',{detail:`已移除「${zeroRemovedName}」`}));};
 return <><StockBoard key={c.id} disabled={readOnly} container={containerFor(c)} capacity={<CarryCapacity c={c} d={d} edit={edit}/>} operation={operation}/><ArcaneGrimoireHoldingControls c={c} edit={edit}/><button className="feature-browse" onClick={()=>browse('item')}>＋ 查阅装备</button></>;
}
