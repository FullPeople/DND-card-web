import {standalone} from './buildMode';
import {startupPhase,STARTUP_EVENT} from './startup';
import {preloadModules,type PreloadTask} from './preloadQueue';
import {ruleOptionsPanel,sourceSettingsPanel,roomRulesPanel,transferPanel,announcementPanel} from '../ui/deferredPanels';
const tools:PreloadTask[]=[
 {name:'规则设置',load:ruleOptionsPanel.preload},
 {name:'来源设置',load:sourceSettingsPanel.preload},
 {name:'导入导出',load:transferPanel.preload},
 {name:'公告',load:announcementPanel.preload},
 ...(!standalone?[{name:'房间规则',load:roomRulesPanel.preload}]:[]),
 {name:'角色各页',load:()=>import('../ui/CharacterPages')},
 {name:'法术页',load:()=>import('../ui/SpellsPage')},
 {name:'背包页',load:()=>import('../ui/InventoryPage')},
 {name:'场景背包',load:()=>import('../ui/StockBoard')},
 {name:'生命值',load:()=>import('../ui/HitPointEditor')},
 {name:'快捷栏',load:()=>import('../ui/QuickbarManager')},
 {name:'资源面板',load:()=>import('../ui/ResourceDashboard')},
 {name:'资源编辑',load:()=>import('../ui/ResourceModuleEditor')},
 {name:'法术能力',load:()=>import('../ui/SpellAbilityEditor')},
 {name:'自动化设置',load:()=>import('../ui/AutomationPanel')},
 {name:'角色簿',load:()=>import('../ui/CharacterManager')},
 {name:'审卡',load:()=>import('../ui/CharacterReview')},
 {name:'自定义条目',load:()=>import('../ui/PersonalEntries')},
 {name:'旧卡核对',load:()=>import('../ui/CardMigration')},
];
function constrainedNetwork(){
 const conn=(navigator as Navigator&{connection?:{saveData?:boolean;effectiveType?:string}}).connection;
 return !!conn&&(conn.saveData===true||/^(slow-)?2g|3g$/i.test(conn.effectiveType||''));
}
let started=false;
function scheduleWarm(){
 if(started||new URLSearchParams(location.search).get('legacyViewer')==='1'||constrainedNetwork())return;
 started=true;
 // Let initial cardRuntime, WikiUi and catalog worker settle first before warming secondary modal chunks.
 setTimeout(()=>{
  const launch=()=>{void preloadModules(tools,result=>window.dispatchEvent(new CustomEvent('dnd-card-tool-warm',{detail:result}))).then(()=>window.dispatchEvent(new Event('dnd-card-tools-warm')));};
  if(typeof requestIdleCallback==='function')requestIdleCallback(launch,{timeout:2500});
  else launch();
 },1200);
}
const start=()=>{
 if(startupPhase()==='complete'){scheduleWarm();return;}
 const onStartup=()=>{if(startupPhase()==='complete'){window.removeEventListener(STARTUP_EVENT,onStartup);scheduleWarm();}};
 window.addEventListener(STARTUP_EVENT,onStartup);
};
window.addEventListener('dnd-card-ready',start,{once:true});
