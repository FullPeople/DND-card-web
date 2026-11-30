import {applyGrimoireHoldingEdit} from './arcaneGrimoireHoldingSubmission';
import {cardCatalogEntries,prepareStandaloneCatalog,preparedCatalogEntries,sameCatalogBasis,type CatalogBasis,type CatalogIndexReuse,type PreparedStandaloneCatalog} from '../platform/standaloneCatalogPublication';
import {RetainedSheetPages} from './RetainedSheetPage';
import './loadingPanel.css';
import './interactionP1.css';
import {QuickStart} from './QuickStart';
import {EntryApplyAction} from './EntryApplyAction';
import {InteractionFeedbackProvider} from './InteractionFeedback';
import {ruleOptionsPanel,sourceSettingsPanel,roomRulesPanel,transferPanel,announcementPanel,preloadRulesPanel,warmPanel} from './deferredPanels';
import './announcement.css';
import {legacyRecoveryIds} from '../platform/workspaceNamespace';
import {qqRoom,roomState,readRoom,subscribeRoom,roomEditorLock,roomChangeScope,roomChangeNotice,invalidateRoomAuthorization} from '../cloud/room';
import {watchCloudChanges} from '../cloud/changeWatch';
import {queuedRefresh} from '../cloud/queuedRefresh';
import {localGm} from '../cloud/localRights';
import {CustomCopyDrop} from './CustomCopyDrop';
import {customCopy} from '../core/customEntries';
import {useCustomVisibility,customVisibilityAllows,CUSTOM_VISIBILITY_LABELS} from './customVisibility';
import {JsonFileDrop} from './JsonFileDrop';
import {readCharacterFiles, type CharacterFiles} from '../platform/characterFiles';
import {synchronizedImport} from '../platform/importCardSync';
import './ux260.css';
import {LocateButton} from './LocateButton';
import {cardSyncCopies} from '../platform/cardSyncCopies';
import {RULE_PACK_EXAMPLE} from '../platform/rulePackExample';
import {OverviewDashboardHost} from './OverviewDashboardHost';
import {confirmResourceDraftDiscard} from './resourceDraftGuard';
import {commitDashboardDraft,settleDashboardSave} from '../core/dashboardDraft';
import {useStartupComplete} from '../platform/startup';
import {entryIdIndex,entryNameIndex} from '../core/entryNameIndex';
import {classEditionSuffix} from '../core/classEdition';
import {wikiEditionAllows} from './wikiEdition';
import {LibraryDisplaySettings} from './LibraryDisplaySettings';
import {CharacterTabs} from './CharacterTabs';
import {applyDisplayCharacterEdit,sameCharacterMechanics,displayCharacterView} from '../core/displayCharacterEdit';
import {applyRuntimeCharacterEdit,runtimeCharacterBase} from '../core/runtimeCharacterEdit';
import {applyRefuelingRingEdit,refuelingAwareChoiceSlotEdit} from './refuelingRingSubmission';
import {workbenchDerived} from '../platform/workbenchDerivation';
import {snapshotSaveQueue} from '../platform/snapshotSaveQueue';
import {snapshotMemo} from '../platform/snapshotMemo';
import {RetainedCardSheet} from './RetainedCardSheet';
import {catalogTrainingIndex} from './catalogTrainingIndex';
import {useOwnerAction,useOwnerReadAction} from './useOwnerReadAction';
import {catalogReferenceIndex,lookupCatalogReference} from '../platform/catalogReferenceIndex';
import {standaloneCardViews,prepareStandaloneCards,yieldCardPreparation,CardPreparationContextChanged,type StandaloneCardViews} from '../platform/standaloneCardViews';
import {reconciledCardView} from '../platform/cardViewReconciliation';
import {settledSnapshotCheck} from '../platform/settledSnapshotCheck';
import {readViewMemo,useReadViewMemo} from './useReadViewMemo';
import {workspaceNavigationWriter} from '../platform/workspaceNavigationWriter';
import {saveWorkspaceSelection} from '../platform/storage';
import {cloudFeaturesEnabled} from '../cloud/availability';
import {ToolBoundary} from './ToolBoundary';
import './classCompatibility.css';
import './editingRecovery.css';
import {ownedTrainingReference} from './entryMenuEntries';
import {overviewConditionEntry} from './overviewConditionEntry';
import {useGroupRoll,getGroupRoll} from '../platform/groupRoll';
const CardMigration=lazy(()=>import('./CardMigration').then(module=>({default:module.CardMigration})));
import {cardMigrationIssues} from '../core/cardMigrationIssues';
import {ClearableSearch} from './ClearableSearch';
import {classCompatibilityIssues,migrationStillCurrent,type ClassMigrationPlan} from '../core/classMigrationQuery';
const RuleOptions=ruleOptionsPanel.Component;
import {rulesSetupComplete,rememberRulesSetup} from '../platform/rulesSetup';
import {rememberSourceSpellUses} from '../core/automation/sourceSpellState';

const AutomationPanel=lazy(()=>import('./AutomationPanel').then(module=>({default:module.AutomationPanel})));

import {automationEnabled,automationNeedsInitialization,initializeAutomation,newAutomationState} from '../core/automation/state';
import {reconcileInfusionHolding} from '../core/automation/infusions';
import {reconcileEquipping} from '../core/automation/equipment';
const Announcement=announcementPanel.Component;
import {useUiLanguage} from './UiLanguage';

import {uiEntryLabel} from './uiText';
import {useEntryMenuActions} from './EntrySharing';
import type {CharacterRow} from './CharacterManager';
import {CloudCardControl} from '../cloud/CloudCardControl';
import {RoomCardControl} from './RoomCardControl';
import {CloudSaveProvider,CloudSaveControl} from '../cloud/CloudSave';
import {characterHash,readSyncReceipt,writeSyncReceipt} from '../cloud/sync';
import {cloudCardLock} from '../cloud/sync';
import {cloudSession,type CloudCard} from '../cloud/api';
import {loadCloudBindings} from '../platform/storage';
import {createCharacterRowReader} from './characterRows';
const CharacterManager=lazy(()=>import('./CharacterManager').then(m=>({default:m.CharacterManager})));
const TransferPanel=transferPanel.Component;
const CharacterReview=lazy(()=>import('./CharacterReview').then(module=>({default:module.CharacterReview})));
import {readCharacterTransfer,deleteLocalCharacters} from '../core/transfers';
import {useEntrySearch} from './useEntrySearch';
import {announcementVersionFor,announcementPending,readAnnouncementVersion} from '../platform/announcement';
const SpellAbilityEditor=lazy(()=>import('./SpellAbilityEditor').then(module=>({default:module.SpellAbilityEditor})));
import {ownsSubclassFeature} from '../core/entryReferences';
import {reviewImport} from '../core/importReview';
import {hydrateImportedCasting} from '../core/castingSnapshot';
const PersonalEntries=lazy(()=>import('./PersonalEntries').then(module=>({default:module.PersonalEntries})));
const HitPointEditor=lazy(()=>import('./HitPointEditor').then(module=>({default:module.HitPointEditor})));
import {includeNewProfileSources,startAllSources} from '../core/sourceDefaults';
import {ensureSiteSources,sourceSettings,withSiteSources} from '../core/siteSources';

import {standalone} from '../platform/buildMode';
import {LocalDice} from '../standalone/LocalDice';
import {pinEntry,pruneQuickbar} from '../core/quickbar';
const QuickbarManager=lazy(()=>import('./QuickbarManager').then(module=>({default:module.QuickbarManager})));
import {recordAction,travelHistory,useActionHistory} from '../platform/actionHistory';
import {applyPatch,sameValue} from '../core/merge';
import {applyCharacterHistoryPatch} from './characterHistoryPatch';
import {CarryCapacity} from './InventoryMarks';
import {useLayoutEffect} from 'react';
import {SupporterEffect} from './SupporterEffect';
const ResourceModuleEditor=lazy(()=>import('./ResourceModuleEditor').then(module=>({default:module.ResourceModuleEditor})));
import type {DashboardViewport} from './ResourceDashboard';
const ResourceDashboard=lazy(()=>import('./ResourceDashboard').then(module=>({default:module.ResourceDashboard})));
import {ensureResourceWidget} from '../core/resourceWidgets';
import {ValueTraceProvider} from './ValueTrace';
import {ArmorAdjustmentReview} from './ArmorAdjustmentReview';
import {applyInventory} from '../core/inventory';
const WorkbenchInventory=lazy(()=>import('./StockBoard').then(m=>({default:m.WorkbenchInventory})));
import {WorkbenchPanel,MusicWorkspace} from './WorkbenchPanel';
import {WorkbenchQQAccount} from './WorkbenchQQAccount';
import {CloudRoomControl,WorkbenchPermissionNotice} from './CloudRoomControl';
import './threeDragonLink.css';
import {useNarrowWikiDrag} from './useNarrowWikiDrag';

import {Toast} from './Toast';
import {CopyDiagnostic,diagnosticText} from './CopyDiagnostic';
import {deleteBatchGuard} from '../platform/deleteBatchGuard';
import {isHitDieResource,syncAutoResources} from '../core/resources';
import {NumberInput} from './NumberInput';
import {inWorkbench,useWorkbench,getWorkbench,flushWorkbenchSaves,markWorkbenchView,workbenchCharacterId,patchWorkbenchStats,workbenchRequest,chooseWorkbench,retryWorkbenchRead,refreshWorkbenchCatalog,workbenchDiagnostics,type SharedRules,setWorkbenchTabWritable} from '../platform/workbench';
import {WorkbenchBar,DicePage,WorkbenchMonster,DMConsole} from './Workbench';
import {DetailHeader,FeaturesPage,BackgroundPage} from './CharacterPages';
import {ignoreUnfilledSheetChoices} from '../core/automation/choices';
import {acknowledgedView,recordReviewedRoots} from '../platform/choiceReview';
import {ChoiceWorkspaceContext} from './ChoiceWorkspaceContext';
import {usePointerStableValue} from './usePointerStableValue';
import {sheetChoices} from '../core/automation/choices';
import {SheetChoicesContext} from './SheetChoicesContext';
import {choiceCatalog} from './choiceCatalog';
const SpellsPage=lazy(()=>import('./SpellsPage').then(m=>({default:m.SpellsPage})));
import {DmNotes} from './DmNotes';
const InventoryPage=lazy(()=>import('./InventoryPage').then(m=>({default:m.InventoryPage})));
import {WorkspaceSplitter} from './WorkspaceSplitter';
import {PaletteButton} from './PaletteButton';
import type {PaletteHistory} from './ScopedPaletteDrawer';
const PaletteDrawer=lazy(()=>import('./ScopedPaletteDrawer').then(module=>({default:module.PaletteDrawer})));
import {BoltIcon,BookIcon,CloseIcon,CloudCheckIcon,CloudIconGlyph,DiceIcon,GearIcon,LockClosedIcon,LockOpenIcon,MegaphoneIcon,RedoIcon,SlidersIcon,TransferIcon,UndoIcon,BadgeCheckIcon,RefreshIcon,SheetIcon,SparklesIcon,UploadIcon,CircleCheckIcon,WandIcon,ListIcon,HeartIcon,GridIcon} from './icons';
import type {SheetCaptureOptions} from '../platform/sheetImage';



import { lazy, Suspense, startTransition, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { CloudSaveContext } from '../cloud/CloudSaveContext';
import { ABILITIES, ABILITY_LABELS, KIND_LABELS, SKILLS, classMatches, newCharacter, selectionAllowed, selectionEffectsAllowed, subclassOwner, entryEdition, uid, type Character, type Edition, type Entry, type Kind, type Selection } from '../core/model';
import { candidateReason, choiceLabel, evaluate, requirementMismatch } from '../core/engine';
import { importOwlbear, parseFile, readCharacter, validateCharacter, validatePack } from '../core/validation';
import { exportCharacter, exportOwlbear, exportRulePack } from '../core/export';
import type {LoadProgress} from '../data/catalog';
import {DEFAULT_SOURCE} from '../data/catalogSource';
import {afterPaint} from '../platform/afterPaint';
import { download,saveRecovery,loadRecoveries, loadWorkspace,hasRoomDraft,archiveRoomDraft,prepareCloudDraft, pickFile, restoreBackup, saveWorkspace, type Workspace } from '../platform/storage';
import { ContentBoundary, Entries } from './Entries';
import { EntryFacts } from './EntryFacts';
import { AdjustedValue, SheetEditContext } from './SheetEdit';
import { EntryBadges } from './EntryBadges';
import { SheetCell } from './SheetCell';
import { FeaturePanel } from './FeaturePanel';
import { Overview } from './Overview';
import { IdentityToken } from './IdentityToken';
import { syncFeatures, removeSelection } from '../core/sheet';
import {SheetDisplayButton} from './SheetDisplayButton';
import { PaperFrame, type SheetPage } from './PaperFrame';
import {SheetFullscreenButton,exitSheetFullscreen} from './SheetFullscreenButton';
import { DropZone, EntryDragProvider, EntryDraggable } from './DragEntry';
import {optionalFeatureLearningDrop} from './entryDragIntent';

const SourceSettings=sourceSettingsPanel.Component;
const RoomRulesSummary=roomRulesPanel.Component;
import {confirmedChanges} from '../core/syncRecovery';
import { SourceName, useSources } from './SourceName';
import {catalogProgressStore} from './catalogProgress';
import {CatalogLoadStatus} from './CatalogLoadStatus';
import { KeywordPreview } from './KeywordPreview';
import { Reference } from './Reference';


import { useLibrary } from './useLibrary';
import {useLibraryFavorites} from './useLibraryFavorites';
import { explicitlyExcluded, librarySourceEnabled, LIBRARY_TABS, tabOf, matchesLibraryTab, columnsFor, facetsFor, matchesFacets, compareEntries, libraryTabBuckets, sortLibraryEntries, sortByNameId } from './libraryData';

import { registerOffline } from '../platform/offline';
import {StorageRecoveryControls} from './StorageRecoveryControls';
import {recoveredBinding} from '../cloud/recoveredBinding';

const emptyProgress: LoadProgress = { done: 0, total: 1, label: '等待资料', failed: [], cached: 0 };
const clamp = (value: string, min = 0, max = 100) => Math.max(min, Math.min(max, Math.trunc(Number(value) || 0)));
const fileName = (name: string) => name.replace(/[<>:"/\\|?*\x00-\x1f]/g, '_').slice(0, 100) || '角色';
type Edit = (action: (draft: Character) => void, key?: string) => void;

function Box({ label, children, className = '', hint }: { label: string; children: ReactNode; className?: string; hint?: string }) {
  return <SheetCell label={label} className={`detail-cell ${className}`} hint={hint}>{children}</SheetCell>;
}
function RawDetails({entry}:{entry:Entry}){const [open,setOpen]=useState(false);return <details className="raw-details" onToggle={e=>setOpen(e.currentTarget.open)}><summary>数据与追溯</summary>{open&&<><dl><dt>条目身份</dt><dd>{entry.id}</dd><dt>资料修订</dt><dd>{entry.revision}</dd></dl><pre>{JSON.stringify(entry.raw,null,2)}</pre></>}</details>;}
function StandaloneSaveStatusBar({cardId,saving,syncDiagnostic,setNotice}:{cardId:string;saving:string;syncDiagnostic:string;setNotice:(message:string)=>void}){
 const cloud=useContext(CloudSaveContext),state=cloud?.states[cardId],cloudId=state?.cloudId;
 const busyLocal=saving.includes('保存中')||saving.includes('正在');
 const failedLocal=saving==='保存失败';
 const phase=state?.phase;
 const tone=failedLocal||phase==='error'||phase==='conflict'?'error':phase==='uncertain'?'warning':phase==='dirty'||phase==='syncing'?'pending':'';
 const label=failedLocal||busyLocal||!cloudId?saving:phase==='syncing'?'已保存到本机 · 正在同步云端…':phase==='dirty'?(typeof navigator!=='undefined'&&!navigator.onLine?'已保存到本机 · 离线待同步云端':'已保存到本机 · 本地已改待同步'):phase==='conflict'?'已保存到本机 · 云端冲突待处理':phase==='uncertain'?'已保存到本机 · 同步结果待核对':phase==='error'?'已保存到本机 · 云端同步失败':'已保存到本机 · 已同步云端';
 return <div className={`save-status ${tone}`} role="status"><span className="status-dot"/>{label}{!failedLocal&&cloudId&&phase==='conflict'&&cloud?.openSettings&&<button onClick={()=>cloud.openSettings!(cardId)}>处理冲突</button>}{!failedLocal&&cloudId&&(phase==='error'||phase==='uncertain')&&cloud?.retry&&<button onClick={()=>void cloud.retry!(cardId).catch(error=>setNotice(error instanceof Error?error.message:String(error)))}>{phase==='uncertain'?'核对同步':'重试同步'}</button>}{syncDiagnostic&&<CopyDiagnostic text={syncDiagnostic}/>}<span>资料与角色保存在当前浏览器 · 请定期导出</span></div>;
}
function PanelLoading({label,sheet=false}:{label:string;sheet?:boolean}){return <div className={`panel-loading${sheet?' sheet-details-loading':''}`} role="status"><p>{label}</p><div className="panel-loading-lines" aria-hidden="true"><i/><i/><i/></div></div>;}
function AnnouncementLoading({mode}:{mode:'standalone'|'suite'}){
 const {t}=useUiLanguage(),ref=useRef<HTMLDialogElement>(null);
 useLayoutEffect(()=>{const node=ref.current!;node.showModal();return()=>node.close();},[]);
 return <dialog aria-modal="true" className="announcement" ref={ref} aria-labelledby="announcement-title" aria-busy="true" onCancel={event=>event.preventDefault()}><div className="announcement-panel"><header className="announcement-head"><h2 id="announcement-title">{t(mode==='suite'?'welcomeSuite':'welcomeSite')}</h2><p className="announcement-version">{t('version',{version:announcementVersionFor(mode)})}</p></header><div className="announcement-body"><PanelLoading label="正在加载公告…"/></div><footer className="announcement-foot"><button className="primary" disabled>{t('gotIt')}</button></footer></div></dialog>;
}
function Dialog({ title, icon, subtitle, children, close }: { title: string; icon?: ReactNode; subtitle?: string; children: ReactNode; close: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  useLayoutEffect(() => { ref.current?.showModal(); }, []);
  return <dialog aria-modal="true" className="dialog" ref={ref} onCancel={e=>{if(e.target===e.currentTarget){e.preventDefault();close();}}} onKeyDown={e=>{if(e.key==='Escape'&&!e.defaultPrevented&&!(e.target instanceof Element&&e.target.closest('select'))){e.preventDefault();e.stopPropagation();close();}}} onClick={e => { if (e.target === ref.current) close(); }} aria-labelledby="dialog-title"><div className="dialog-head"><h2 id="dialog-title">{icon}<span>{title}{subtitle&&<small className="dialog-subtitle">{subtitle}</small>}</span></h2><button onClick={close} aria-label="关闭弹窗" title="关闭"><CloseIcon/></button></div><div className="dialog-body">{children}</div></dialog>;
}
/** Icons and one-line explanations for the main dialogs. */
const dialogIcons: Record<string, ReactNode> = { characters: <BookIcon/>, rules: <SlidersIcon/>, export: <TransferIcon/>, automation: <BoltIcon/>, review: <BadgeCheckIcon/>, classSync: <RefreshIcon/>, excelImportChoice: <SheetIcon/>, excelImportSync: <SheetIcon/>, onboarding: <SparklesIcon/>, batchImport: <UploadIcon/>, importReview: <UploadIcon/>, syncReview: <CircleCheckIcon/>, spellAbility: <WandIcon/>, personal: <ListIcon/>, hp: <HeartIcon/>, adjust: <SlidersIcon/>, resources: <GridIcon/>, quickbar: <BoltIcon/> };
const dialogSubtitles: Record<string, string> = {};
function Selected({ s, c, edit, inspect }: { s: Selection; c: Character; edit: Edit; inspect: (e: Entry) => void }) {
  const allowed = selectionEffectsAllowed(c, s.entry);
  if (['class', 'subclass', 'race', 'background'].includes(s.entry.kind)) return <IdentityToken row={s} c={c} edit={edit} inspect={inspect}/>;
  return <div className={`selected-entry ${allowed ? '' : 'restricted'}`}>
    <div className="selected-title"><span className="class-title"><Reference className="text-link" reference={`entry:${s.entry.id}`} kind={s.entry.kind} onClick={() => inspect(s.entry)}>{s.entry.name}</Reference></span><button className="remove" aria-label={`移除${s.entry.name}`} title="移除，可撤销" onClick={() => edit(d => { removeSelection(d, s.id); })}>×</button></div>
    <div className="entry-meta"><span><SourceName id={s.entry.source}/>{!allowed ? ' · 未启用' : ''}</span>{s.entry.kind === 'class' && <label>等级 <NumberInput aria-label={`${s.entry.name}等级`} type="number" min="1" max="20" value={s.level} onChange={e => edit(d => { d.selections.find(x => x.id === s.id)!.level = clamp(e.target.value, 1, 20); }, `${s.id}-level`)}/></label>}

      {s.entry.kind === 'item' && <><label>× <NumberInput aria-label={`${s.entry.name}数量`} type="number" min="1" max="9999" value={s.quantity} onChange={e => edit(d => { d.selections.find(x => x.id === s.id)!.quantity = clamp(e.target.value, 1, 9999); })}/></label><label><input type="checkbox" checked={s.equipped} onChange={e => edit(d => { d.selections.find(x => x.id === s.id)!.equipped = e.target.checked; })}/>装备</label></>}
    </div>
  </div>;
}

export default function App() {
  const {language,t}=useUiLanguage();
  const wb=useWorkbench(),groupRoll=useGroupRoll();
  const [workbenchPage,setWorkbenchPage]=useState('sheet'),previousPanelPage=useRef('sheet');
 function toggleWorkbenchPanel(page:string){setWorkbenchPage(current=>{if(['settings','features','qq'].includes(page)){if(current===page)return previousPanelPage.current;if(!['settings','features','qq'].includes(current))previousPanelPage.current=current;}return page;});}
 function closeWorkbenchPanel(){setWorkbenchPage(previousPanelPage.current);}
  useEffect(()=>{const navigate=(e:Event)=>{const page=(e as CustomEvent).detail;if(['console','sheet','dice','music','textEffects','settings','features','qq'].includes(page))toggleWorkbenchPanel(page);};window.addEventListener('workbench-panel-navigate',navigate);return()=>window.removeEventListener('workbench-panel-navigate',navigate);},[]);
  useEffect(()=>{if(wb.enabled.musicBoard===false&&workbenchPage==='music'||wb.enabled.dice===false&&workbenchPage==='dice')setWorkbenchPage('console');},[wb.enabled,workbenchPage]);
  const firstWorkbenchRole=useRef(false),previousTarget=useRef(''),restoredMapTarget=useRef<string|undefined>(undefined);
  const wikiVisible=!inWorkbench||!!wb.visibility?.wiki,monstersVisible=!inWorkbench||!!wb.visibility?.monsters;
  useEffect(()=>{if(!inWorkbench||!wb.role)return;if(!firstWorkbenchRole.current){firstWorkbenchRole.current=true;setWorkbenchPage('console');}},[wb.role]);
  useEffect(()=>{const key=wb.target?.key||'',id=wb.target?.targetId||(wb.target?.cardId?`card:${wb.target.cardId}`:wb.target?.itemId);if(!groupRoll&&previousTarget.current&&key&&key!==previousTarget.current){if(restoredMapTarget.current!==id&&restoredMapTarget.current!==wb.target?.itemId)setWorkbenchPage('sheet');restoredMapTarget.current=undefined;}previousTarget.current=key;},[wb.target?.key]);
  useEffect(()=>{const show=()=>{if(!groupRoll){setWorkbenchPage('sheet');setTab('sheet');}};window.addEventListener('workbench-show-sheet',show);return()=>window.removeEventListener('workbench-show-sheet',show);},[groupRoll]);
  useEffect(()=>{if(wb.compose&&!groupRoll)setWorkbenchPage('dice');},[wb.compose?.id]);
  useEffect(()=>{if(inWorkbench)document.body.classList.add('suite-workbench');return()=>document.body.classList.remove('suite-workbench');},[]);
  const appliedWorkbench=useRef('');
  const workbenchDocuments=useRef(new Map<string,any>());
  const workbenchViews=useRef(new Map<string,{signature:string;document:any;character:Character}>());
  const workbenchQuarantined=useRef(new Map<string,Character>());
  const workbenchAccessScope=useRef('');
  const appliedDocument=useRef<any>(undefined);
  const workbenchDirty=useRef(new Set<string>());
  const workbenchFailed=useRef(new Set<string>());
  const workbenchUncertain=useRef(new Map<string,{requestId:string;before:Character;after:Character}>());
  const workbenchPending=useRef(new Map<string,number>());
  const [workspace, setWorkspace] = useState<Workspace>();
  const readCharacterRow=useMemo(()=>createCharacterRowReader(),[]);
  const workspaceRef = useRef<Workspace | undefined>(undefined);
  const [startupError, setStartupError] = useState('');
  const [workspaceReadOnly, setReadOnly] = useState(false);
  const [cloudAccess,setCloudAccess]=useState<Record<string,string|undefined>>({});
  // Read by persist/edit, which run from timers and key handlers with stale closures.
  const cloudAccessRef=useRef<Record<string,string|undefined>>({});cloudAccessRef.current=cloudAccess;
  const cloudRestriction=cloudAccess[workspace?.activeId||''];
  const readOnlyReason=cloudRestriction||(workspaceReadOnly?(qqRoom?['checking','expired'].includes(roomState()?.authorization||'')?'云端权限尚未核验或已过期，暂时不能写回。本机草稿保留，可查阅和导出。':'房间卡已锁定或登录已失效，此页仅供查阅和导出。':'另一标签页正在编辑，此页仅供查阅和导出。关闭另一页后将自动读取最新记录并接手。'):undefined);
  const readOnly=!!readOnlyReason;
  const [activateUpdate, setActivateUpdate] = useState<(() => void)>();
  const writable = useRef(false);
  const deleteUncertain=useRef(new Map<string,string>()),deleteFlight=useRef(deleteBatchGuard());
  const [pendingDeleteIds,setPendingDeleteIds]=useState<string[]>([]);
  const [blockedDeleteIds,setBlockedDeleteIds]=useState<string[]>([]);
  useEffect(()=>{const settle=(event:Event)=>{const receipt=(event as CustomEvent).detail;if(receipt?.uncertain||!deleteUncertain.current.has(receipt?.requestId))return;deleteUncertain.current.delete(receipt.requestId);setBlockedDeleteIds([...deleteUncertain.current.values()]);};window.addEventListener('workbench-operation-result',settle);return()=>window.removeEventListener('workbench-operation-result',settle);},[]);
  const [notice, setNotice] = useState('');
  const [syncDiagnostic,setSyncDiagnostic]=useState('');
  const [noticeDiagnostic,setNoticeDiagnostic]=useState<{message:string;diagnostic?:string}>();
  useEffect(()=>{const error=(e:Event)=>{const detail=(e as CustomEvent).detail;setNotice(typeof detail==='string'?detail:detail.message);setNoticeDiagnostic(typeof detail==='object'?detail:undefined);};window.addEventListener('workbench-error',error);return()=>window.removeEventListener('workbench-error',error);},[]);
  const [saving, setSaving] = useState('正在读取');
  const queue = useRef(Promise.resolve());
  const snapshotWriter=useRef<ReturnType<typeof snapshotSaveQueue<Workspace>>|undefined>(undefined);
  const localCloudViews=standalone&&!inWorkbench&&!qqRoom;
  snapshotWriter.current??=snapshotSaveQueue(localCloudViews?workspaceNavigationWriter(saveWorkspace,saveWorkspaceSelection):saveWorkspace,{coalesce:!qqRoom});
  useEffect(()=>{const flush=()=>snapshotWriter.current!.flush();const hidden=()=>{if(document.visibilityState==='hidden')flush();};window.addEventListener('pagehide',flush);document.addEventListener('visibilitychange',hidden);return()=>{window.removeEventListener('pagehide',flush);document.removeEventListener('visibilitychange',hidden);flush();};},[]);
  const pendingSaves = useRef(0);
  const saveFailed = useRef(false);
  const restoredWorkspacePendingSave = useRef(false);
  const history = useRef(new Map<string, { past: Character[]; future: Character[]; key?: string; time: number }>());
  const [historyTick, setHistoryTick] = useState(0);
  useEffect(()=>{const handler=(event:Event)=>{const receipt=(event as CustomEvent).detail;if(receipt.uncertain)return;let changed=false;for(const [id,pending] of workbenchUncertain.current){if(pending.requestId!==receipt.requestId)continue;const remote=receipt.result?.snapshot?.document?.dnd_card_web;if(receipt.ok&&(!remote||!confirmedChanges(pending.before,pending.after,remote)))continue;workbenchUncertain.current.delete(id);workbenchDirty.current.delete(id);if(receipt.ok)workbenchFailed.current.delete(id);changed=true;}if(changed){appliedWorkbench.current='';setHistoryTick(n=>n+1);}};window.addEventListener('workbench-operation-result',handler);return()=>window.removeEventListener('workbench-operation-result',handler);},[]);
  const actionHistory=useActionHistory();
  const [entries, setEntries] = useState<Entry[]>([]);
  const preparedCatalog=useRef<PreparedStandaloneCatalog|undefined>(undefined);
  const sourceDisplay=useSources();
  const bookNames=useMemo(()=>Object.fromEntries(Object.entries(sourceDisplay.registry).map(([id,m])=>[id,m.name])),[sourceDisplay.registry]);
  const catalogRef = useRef(new Map<string, Entry>());
  const [progressStore] = useState(()=>catalogProgressStore(emptyProgress));
  const [loading, setLoading] = useState(true);
  const loadController = useRef<AbortController | undefined>(undefined);
  const [rulesDraft,setRulesDraft]=useState<{key:string;rules:SharedRules}>();
  const roomRules=rulesDraft?.key===wb.shared?.key?rulesDraft?.rules:wb.shared?.rules;
  const activePacks=useMemo(()=>inWorkbench?(roomRules?.packs||[]):workspace?.packs||[],[workspace?.packs,roomRules?.packs]);
  const [rulesBusy,setRulesBusy]=useState(false);
  const [creatingCard,setCreatingCard]=useState(false);
  const remoteCreatePending=useRef(false);
  const rulesReadonly=inWorkbench&&(!wb.online||wb.role!=='GM'||!wb.shared?.key||rulesBusy);
  useEffect(()=>{if(activePacks.length)sourceDisplay.merge(Object.fromEntries(activePacks.map(pack=>[pack.id,{name:pack.name}])));},[activePacks,sourceDisplay.merge]);
  const canAuthor=!inWorkbench||wb.role==='GM';
  const [customDraft,setCustomDraft]=useState<Entry>(),[authoringKey,setAuthoringKey]=useState(0);
  const customVisibility=useCustomVisibility();
  const customEntries=useMemo(()=>inWorkbench?roomRules?.customEntries||[]:workspace?.customEntries||[],[roomRules?.customEntries,workspace?.customEntries]);
  const localSources=!inWorkbench&&!qqRoom;
  const storedCharacter=workspace?.characters.find(x=>x.id===workspace.activeId);
  const storedBuild=storedCharacter&&runtimeCharacterBase(storedCharacter);
  const catalogBasis:CatalogBasis={characters:workspace?.characters||[],sources:workspace?.siteSources,packs:activePacks,custom:customEntries,author:canAuthor,monsters:monstersVisible,writable:writable.current};
  const currentCatalogBasis=useRef(catalogBasis);currentCatalogBasis.current=catalogBasis;
  const fallbackCatalog=useMemo(()=>cardCatalogEntries(entries,catalogBasis),[entries,activePacks,monstersVisible,canAuthor,customEntries]);
  const allEntries=localCloudViews?(preparedCatalogEntries(preparedCatalog.current,entries,catalogBasis)||fallbackCatalog):fallbackCatalog;
  const catalogNames=useMemo(()=>preparedCatalog.current?.entries===allEntries?preparedCatalog.current.names:entryNameIndex(allEntries),[allEntries]);
  const referenceIndex=useMemo(()=>localCloudViews?(preparedCatalog.current?.entries===allEntries?preparedCatalog.current.references:catalogReferenceIndex(allEntries,catalogNames)):undefined,[localCloudViews,allEntries,catalogNames]);
  const defaultSources=useMemo(()=>[...new Set(allEntries.flatMap(e=>[e.source,...(e.dependencies||[])]))],[allEntries]);
  const roomProfile=useMemo(()=>roomRules?includeNewProfileSources(roomRules.profile,defaultSources):undefined,[roomRules,defaultSources]);
  const rememberView=useMemo(()=>localCloudViews&&preparedCatalog.current?.entries===allEntries&&preparedCatalog.current.sources===workspace?.siteSources?preparedCatalog.current.remember:snapshotMemo(localCloudViews),[localCloudViews,allEntries,roomRules,roomProfile,workspace?.siteSources,activePacks]);
  const checkReconciliation=useMemo(()=>preparedCatalog.current?.remember===rememberView?preparedCatalog.current.check:settledSnapshotCheck(localCloudViews),[rememberView]);
  const localCardViews=useMemo(()=>localCloudViews?(preparedCatalog.current?.remember===rememberView?preparedCatalog.current.views:standaloneCardViews(allEntries,workspace?.siteSources,activePacks,rememberView,checkReconciliation)):undefined,[localCloudViews,rememberView,checkReconciliation]);
  const currentCardViews=useRef<StandaloneCardViews|undefined>(undefined);currentCardViews.current=localCardViews;
  const localProfile=useMemo(()=>storedCharacter?rememberView('profile',storedCharacter.profile,()=>withSiteSources(storedCharacter,workspace?.siteSources,activePacks).profile):undefined,[storedCharacter?.profile,workspace?.siteSources,activePacks,rememberView]);
  const buildView=useMemo(()=>{
    if(!storedBuild)return;
    if(localCardViews)return localCardViews.build(storedCharacter!);
    return rememberView('build',storedBuild,()=>{
    const effective=inWorkbench&&wb.shared?{...storedBuild,edition:roomRules!.edition,profile:roomProfile!,rulePacks:roomRules!.packs}:localSources&&workspace?.siteSources?{...storedBuild,profile:localProfile!,rulePacks:activePacks}:storedBuild;
    // Reading an old card must not create competing network writes. Casting
    // metadata is a view until the owner performs an explicit edit.
    // Gaps that only surface after a legacy sync (catalog still streaming,
    // hydrated casting, feature rows from a later pass) stay acknowledged in
    // this view; the stored character is untouched (platform/choiceReview).
    const reviewed=(view:Character)=>acknowledgedView(view,sheetChoices(view,allEntries));
    if(inWorkbench&&effective.selections.some(s=>s.entry.packId==='imported'&&s.entry.kind==='class'&&!s.entry.raw._castingSource)){const view=structuredClone(effective);const hydrated=hydrateImportedCasting(view,allEntries),initialized=initializeAutomation(view);if(hydrated||initialized){syncAutoResources(view);return reviewed(view);}}
    if(automationNeedsInitialization(effective)){const autoView=structuredClone(effective);if(initializeAutomation(autoView)){syncAutoResources(autoView);return reviewed(autoView);}}return reviewed(effective);
    });
  },[storedBuild,roomRules,roomProfile,localProfile,activePacks,allEntries,rememberView,localCardViews]);
  // Explicit runtime forks share their construction review; retain the latest balances.
  const c=useMemo(()=>!storedCharacter||!buildView?undefined:rememberView('display',storedCharacter,()=>displayCharacterView(buildView,storedCharacter)),[storedCharacter,storedBuild,buildView,rememberView]);
  const buildChoices=useMemo(()=>buildView?rememberView('choices',buildView,()=>sheetChoices(buildView,allEntries)):[],[buildView,allEntries,rememberView]);
  const mechanicsRef=useRef<Character|undefined>(undefined);
  if(c&&!sameCharacterMechanics(mechanicsRef.current,c))mechanicsRef.current=c;
  const mechanics=mechanicsRef.current;
  const reconciliationRef=useRef<Character|undefined>(undefined);
  if(storedBuild&&!sameCharacterMechanics(reconciliationRef.current,storedBuild))reconciliationRef.current=storedBuild;
  const reconciliation=reconciliationRef.current;

  const d = useMemo(() => mechanics ? rememberView('derived',mechanics,()=>evaluate(mechanics)) : undefined, [mechanics,rememberView]);
  const choicesSnapshot=useMemo(()=>mechanics?{character:mechanics,catalog:allEntries,choices:buildChoices,derived:d}:undefined,[mechanics,allEntries,buildChoices,d]);
  function createLocalCharacter(edition:Edition='2024'){const next=newCharacter(edition);initializeAutomation(next);return localSources?(workspaceRef.current?.siteSources?withSiteSources(next,workspaceRef.current.siteSources,workspaceRef.current.packs):startAllSources(next,defaultSources)):next;}
  useEffect(()=>{
    const current=workspaceRef.current;
    if(!localSources||!current||!writable.current)return;
    if(!current.siteSources)return;
    const profile=includeNewProfileSources(current.siteSources,defaultSources);
    if(profile!==current.siteSources)persist({...current,siteSources:sourceSettings(profile)});
  },[defaultSources,workspace]);
  const enabledSourcesKey=c?.profile.enabledSources.join('\0')||'';
  const sourceEntries=useReadViewMemo(localCloudViews,()=>{
    if(!c)return [];
    const enabledSet=new Set(c.profile.enabledSources);
    return allEntries.filter(e=>enabledSet.has(e.source)||e.source==='IMPORTED'&&e.packId==='imported'||e.source==='CUSTOM'&&e.packId==='custom'&&e.raw._custom===true&&!e.raw._workbenchCustom);
  },[allEntries,!!c,enabledSourcesKey]);
  const selectionEntriesCache=useRef(new WeakMap<Selection[],Entry[]>());
  const previousSelectedState=useRef<{lists:Selection[][];entries:Entry[]}>({lists:[],entries:[]});
  const selectedEntries = useMemo(()=>{
    const visible=workspace?.characters.filter(row=>!inWorkbench||!row.id.startsWith('suite:')||(wb.access?wb.access.enabled.characterCards!==false&&wb.access.cards.some(card=>row.id===`suite:${wb.access!.room}:card:${card.id}`):!!wb.document&&!!wb.target&&row.id===workbenchCharacterId(wb.target)))||[];
    const lists=visible.map(row=>row.selections),prev=previousSelectedState.current;
    if(lists.length===prev.lists.length&&lists.every((list,i)=>list===prev.lists[i]))return prev.entries;
    const flattened=lists.flatMap(list=>{let entries=selectionEntriesCache.current.get(list);if(!entries){entries=list.map(s=>s.entry);selectionEntriesCache.current.set(list,entries);}return entries;});
    previousSelectedState.current={lists,entries:flattened};
    return flattened;
  },[workspace?.characters,wb.access,wb.target?.key,wb.document]);
  const favorites=useLibraryFavorites();
  const library = useLibrary(allEntries,selectedEntries,inWorkbench);
  const { kind, setKind, detail: storedDetail, setDetail, state: libraryState } = library;
  const detail=storedDetail&&c&&librarySourceEnabled(c,storedDetail)?storedDetail:undefined;
  const referenceReads=useReadViewMemo(localCloudViews,()=>readViewMemo(256),[sourceEntries,c?.selections,detail?.edition,detail?.source]);
  useEffect(()=>{if(kind==='favorites'&&storedDetail&&!favorites.has(storedDetail))setDetail(undefined);},[kind,storedDetail,favorites.has]);
  useEffect(()=>{if(!monstersVisible&&kind==='monster')setKind('class');if(!monstersVisible&&detail?.kind==='monster')setDetail(undefined);},[monstersVisible,kind,detail?.id]);
  const { edition: editionFilter, filters, sort, descending, query:categoryQuery } = libraryState;
  const libraryEntries=useReadViewMemo(localCloudViews,()=>sourceEntries.filter(entry=>customVisibilityAllows(entry,customVisibility.mode)),[sourceEntries,customVisibility.mode]);
  const { globalQuery:query, setGlobalQuery:setQuery } = library;
  const setEditionFilter = library.setEdition;
  const detailPane = useRef<HTMLElement>(null);
  const previewCommit=useRef<{id:string;top:number}|undefined>(undefined);
  const startupComplete=useStartupComplete();
  useEffect(()=>{
    if(!startupComplete)return;
    return afterPaint(()=>{
      void import('./SpellsPage').catch(()=>{});
      void import('./InventoryPage').catch(()=>{});
      void import('./AutomationPanel').catch(()=>{});
    });
  },[startupComplete]);
  const [announcement,setAnnouncement]=useState(()=>(standalone||inWorkbench)&&!(typeof location!=='undefined'&&new URLSearchParams(location.search).has('cloudDraft'))&&announcementPending(readAnnouncementVersion(inWorkbench?'suite':'standalone'),announcementVersionFor(inWorkbench?'suite':'standalone')));
  const [hadInitialAnnouncement]=useState(announcement);
  const [confirmRoomCheck,setConfirmRoomCheck]=useState(false);
  const openAnnouncement=()=>{void announcementPanel.preload().then(()=>setAnnouncement(true)).catch(()=>setNotice('公告未能加载，请检查网络后重试。已保存的角色仍然保留。'));};
  useEffect(()=>{window.addEventListener('workbench-announcement',openAnnouncement);return()=>window.removeEventListener('workbench-announcement',openAnnouncement);},[]);
  const [modal, setModalValue] = useState('');
  const [paletteOpen,setPaletteOpen]=useState<'site'|'card'|undefined>();
  const sitePaletteHistory=useRef<PaletteHistory>({undo:[],redo:[]}),cardPaletteHistory=useRef<PaletteHistory>({undo:[],redo:[]});
  const modalRequest=useRef(0);
  const setModal=(value:string)=>{
    if(!confirmResourceDraftDiscard())return;const request=++modalRequest.current;
    const panels:Record<string,()=>Promise<unknown>>={characters:()=>import('./CharacterManager'),export:transferPanel.preload,review:()=>import('./CharacterReview'),hp:()=>import('./HitPointEditor'),spellAbility:()=>import('./SpellAbilityEditor'),quickbar:()=>import('./QuickbarManager'),resources:()=>Promise.all([import('./ResourceModuleEditor'),import('./ResourceDashboard')]),rules:preloadRulesPanel,onboarding:()=>import('./QuickStart'),personal:()=>import('./PersonalEntries'),automation:()=>import('./AutomationPanel')};
    if(!panels[value]){setModalValue(value);return;}
    void panels[value]().then(()=>{if(request===modalRequest.current)startTransition(()=>setModalValue(value));}).catch(()=>{if(request===modalRequest.current)setNotice('界面未能加载，请检查网络后重试。');});
  };
  const [classSyncBusy,setClassSyncBusy]=useState(false);
  const [workbenchReadError,setWorkbenchReadError]=useState<{key:string;message:string}>();
  const classReview=useMemo(()=>buildView?rememberView('review',buildView,()=>cardMigrationIssues(buildView,allEntries)):[],[buildView,allEntries,rememberView]);
  const classNeedsReview=classReview.length>0;
  const showClassReview=usePointerStableValue(classNeedsReview&&!loading,c?.id);
  const migrationWarningCache=useMemo(()=>new WeakMap<Character,boolean>(),[allEntries,roomRules,roomProfile,workspace?.siteSources,activePacks]);
  const classWarnings=useMemo(()=>new Set(!loading&&workspace?workspace.characters.filter(row=>{const base=runtimeCharacterBase(row);let issue=migrationWarningCache.get(base);if(issue===undefined){issue=localCardViews?localCardViews.warning(row):cardMigrationIssues(inWorkbench&&roomRules?{...row,edition:roomRules.edition,profile:roomProfile!}:withSiteSources(row,workspace.siteSources,activePacks),allEntries).length>0;migrationWarningCache.set(base,issue);}return issue;}).map(row=>row.id):[]),[workspace?.characters,loading,migrationWarningCache,localCardViews]);
  const roomClassWarnings=useMemo(()=>new Set(!loading&&c?wb.cards.filter(card=>card.id===wb.target?.cardId&&c.id===workbenchCharacterId(wb.target!)?classNeedsReview:card.classSummary?classCompatibilityIssues({...c,selections:card.classSummary},allEntries).length:classWarnings.has(`suite:${wb.target?.key.split(':card:')[0]}:card:${card.id}`)).map(card=>card.id):[]),[loading,c,wb.cards,wb.target,classNeedsReview,classWarnings,allEntries]);
  const [setupDone,setSetupDone]=useState(rulesSetupComplete);
  const completeSetup=()=>{rememberRulesSetup();setSetupDone(true);setModal('');};
  useEffect(()=>{if(startupComplete&&!setupDone&&workspace&&c&&!announcement&&!modal&&!readOnly&&(!inWorkbench||wb.online&&wb.target?.kind==='character'&&!!wb.document))setModal('onboarding');},[startupComplete,setupDone,workspace?.activeId,announcement,modal,readOnly,wb.online,wb.document]);
  const [pendingImport,setPendingImport]=useState<{card:Character;review:ReturnType<typeof reviewImport>}>();
  const [pendingBatch,setPendingBatch]=useState<{card:Character;review:ReturnType<typeof reviewImport>}[]>([]);
  type ExcelBatch=CharacterFiles&{index:number;results:Record<string,Character>;completed:number;uncertain:boolean};
  const [excelImport,setExcelImport]=useState<ExcelBatch>(),excelBatchRef=useRef<ExcelBatch|undefined>(undefined),excelCommitFlight=useRef(false),fileReadFlight=useRef(false);
  const [importFilesBusy,setImportFilesBusy]=useState(false),[excelImportBusy,setExcelImportBusy]=useState(false);
  function stageExcel(batch:ExcelBatch|undefined){excelBatchRef.current=batch;setExcelImport(batch);}
  const [batchBusy,setBatchBusy]=useState(false);
  const [batchUncertain,setBatchUncertain]=useState(false);
  const importPreparation=useRef<AbortController|undefined>(undefined);
  const [cardPreparation,setCardPreparation]=useState<{completed:number;total:number}>();
  useEffect(()=>()=>{importPreparation.current?.abort();},[]);
  const [reviewTarget,setReviewTarget]=useState<Character>();
  const [exportView,setExportView]=useState<SheetCaptureOptions>();
  const exportInProgress=useRef(false);

  const [fillPulse,setFillPulse]=useState(0);
  const [readingFlash,setReadingFlash]=useState(0);
  const [automationRuntime,setAutomationRuntime]=useState<typeof import('../core/automation/cardRuntime')>();
  const currentAutomationRuntime=useRef(automationRuntime);currentAutomationRuntime.current=automationRuntime;
  useEffect(()=>{
    if(!localCardViews||!workspace)return;
    const controller=new AbortController();
    void (async()=>{
      await prepareStandaloneCards(workspace.characters,localCardViews,{signal:controller.signal,current:()=>currentCardViews.current===localCardViews,yield:()=>yieldCardPreparation(controller.signal,true)});
      if(automationRuntime)for(const card of workspace.characters){
        if(localCardViews.reconciliationReady(card))continue;
        await yieldCardPreparation(controller.signal,true);
        if(currentCardViews.current!==localCardViews)throw new CardPreparationContextChanged();
        localCardViews.warmReconciliation(card,automationRuntime.syncSourceSpells);
      }
    })().catch(error=>{if(!controller.signal.aborted&&!(error instanceof CardPreparationContextChanged))console.warn('Local card preparation failed',error);});
    return()=>controller.abort();
  },[localCardViews,workspace?.characters,loading,automationRuntime]);
  const pendingRuntimeEdits=useRef<{id:string;target:string|undefined;action:Parameters<Edit>[0];key?:Parameters<Edit>[1]}[]>([]);
  const [runtimeInteractionRequested,setRuntimeInteractionRequested]=useState(false);
  const [editingRequested, setEditing] = useState(()=>{try{return localStorage.getItem('dnd-card:editing')==='true';}catch{return false;}});
  const [editingLoadError,setEditingLoadError]=useState('');
  const [editingReloadPending,setEditingReloadPending]=useState(false);
  const editingReloadInProgress=useRef(false);
  useEffect(()=>{
    if(!workspace||automationRuntime)return;let alive=true;
    const loadEditor=()=>{void import('../core/automation/cardRuntime').then(runtime=>{if(alive){setAutomationRuntime(runtime);setEditingLoadError('');}}).catch(error=>{if(alive)setEditingLoadError(String(error));});};
    // Restoring an explicitly saved editing mode requires its runtime before
    // the card becomes interactive. Fresh browsing keeps it deferred.
    const cancel=editingRequested||runtimeInteractionRequested?(loadEditor(),()=>{}):afterPaint(loadEditor);
    return()=>{alive=false;cancel();};
  },[!!workspace,editingRequested,runtimeInteractionRequested,!!automationRuntime]);
  const editing=editingRequested&&!!automationRuntime;
  useEffect(()=>{try{localStorage.setItem('dnd-card:editing',String(editingRequested));}catch{/* A session still keeps the global editing preference. */}},[editingRequested]);
  const [sheetPage, setSheetPage] = useState<SheetPage>('主要');
  const readableMenuEntry=(entry:Entry)=>{
    const same=(row:Entry)=>row.id===entry.id&&row.source===entry.source&&row.packId===entry.packId&&row.edition===entry.edition;
    if(inWorkbench&&!wb.online)return undefined;
    // Roster conditions are already authorized directory data and may not be a
    // selection on the open sheet. Rebuild them from the current roster only.
    return selectedEntries.find(same)||allEntries.find(same)
      ||(!inWorkbench||wb.target&&!!wb.document&&c?.id===workbenchCharacterId(wb.target)?c&&(c.quickbarCopies?.map(row=>row.entry).find(same)||ownedTrainingReference(c,entry)):undefined)
      ||(inWorkbench?Object.values(wb.inventory?.containers||{}).flatMap(container=>container.items).map(row=>row.entry).find((row):row is Entry=>!!row&&same(row)):undefined)
      ||(inWorkbench?[...wb.cards,...wb.monsters].flatMap(row=>row.conditions||[]).map(overviewConditionEntry).find(same):undefined);
  };
  useEntryMenuActions({character:c,editing,isFavorite:favorites.has,toggleFavorite:entry=>{try{favorites.change(entry,!favorites.has(entry));}catch{setNotice('收藏未能保存，请检查浏览器存储空间和权限后重试。');}},canSpawnMonster:inWorkbench&&wb.online&&wb.role==='GM'&&wb.enabled.bestiary!==false,createCustom:newCustomEntry,canCreateCustom:canAuthor&&!rulesReadonly&&!readOnly,scope:inWorkbench?JSON.stringify([wb.online,wb.role,wb.access?.room,wb.access?.scope,wb.access?.epoch]):undefined,readableEntry:readableMenuEntry,writable:!readOnly&&(!inWorkbench||!!wb.target?.write),add:entry=>add(entry),inspect,remove:id=>edit(draft=>removeSelection(draft,id)),canRemoveCustom:entry=>canAuthor&&!readOnly&&!rulesBusy&&customEntries.some(row=>row.id===entry.id),removeCustom:entry=>{void changeCustom(entry,true).catch(error=>setNotice(String(error)));}});
  const [tab, setTab] = useState('sheet');
  const groupReturn=useRef<{page:string;tab:string;sheet:SheetPage;scrolls:{selector:string;top:number;left:number}[]}|undefined>(undefined);
  const mapFollowing=useRef(false);
  const captureSelectionReturn=()=>{if(!groupReturn.current)groupReturn.current={page:workbenchPage,tab,sheet:sheetPage,scrolls:['.sheet-viewport','.sheet-pane','.entry-detail'].flatMap(selector=>{const el=document.querySelector(selector);return el?[{selector,top:el.scrollTop,left:el.scrollLeft}]:[]})};};
  const restoreSelectionReturn=()=>{
    const restore=groupReturn.current;if(!restore)return;groupReturn.current=undefined;setWorkbenchPage(restore.page);setTab(restore.tab);setSheetPage(restore.sheet);
    requestAnimationFrame(()=>requestAnimationFrame(()=>{if(groupReturn.current)return;for(const position of restore.scrolls){const el=document.querySelector(position.selector);if(el){el.scrollTop=position.top;el.scrollLeft=position.left;}}}));
  };
  useEffect(()=>{
    const follow=(event:Event)=>{const detail=(event as CustomEvent).detail;
      if(detail.active){captureSelectionReturn();mapFollowing.current=true;restoredMapTarget.current=undefined;}
      else{mapFollowing.current=false;if(detail.restore===false){groupReturn.current=undefined;return;}if(!getGroupRoll()||getGroupRoll()?.phase==='select'){restoredMapTarget.current=detail.itemId;restoreSelectionReturn();}}
    };
    window.addEventListener('workbench-follow-selection',follow);return()=>window.removeEventListener('workbench-follow-selection',follow);
  },[workbenchPage,tab,sheetPage]);
  useLayoutEffect(()=>{
    if(inWorkbench&&wb.role==='GM'&&groupRoll){
      captureSelectionReturn();setWorkbenchPage('console');setTab('sheet');
    }else if(groupReturn.current&&!mapFollowing.current){
      restoreSelectionReturn();
    }
  },[groupRoll?.id,wb.role]);

  const [choiceRoute,setChoiceRoute]=useState<{id:string;characterId:string;host?:string;page:SheetPage}>();
  const choiceSnapshot=useRef<ReturnType<typeof library.snapshot>|undefined>(undefined);
  const activeChoice=useMemo(()=>c&&choiceRoute?.characterId===c.id?choicesSnapshot?.choices.find(r=>r.id===choiceRoute.id):undefined,[c?.id,choicesSnapshot,choiceRoute]);
  const choiceScope=useMemo(()=>c&&activeChoice?choiceCatalog(c,activeChoice,allEntries):undefined,[c,activeChoice,allEntries]);
  function closeChoice(){setChoiceRoute(undefined);if(choiceSnapshot.current){library.restore(choiceSnapshot.current);choiceSnapshot.current=undefined;}}
  function openChoice(id:string,host?:string){if(!c||readOnly||!writable.current||inWorkbench&&(!wb.online||!wb.target?.write))return;const choice=choicesSnapshot?.choices.find(r=>r.id===id);if(!choice)return;
    choiceSnapshot.current??=library.snapshot();setEditing(true);setChoiceRoute({id,characterId:c.id,host,page:sheetPage});setTab('sheet');
    const scope=choiceCatalog(c,choice,allEntries);if(scope.wiki){startTransition(()=>{library.setKind(scope.tab);library.patch({query:'',detailId:undefined,focus:undefined,edition:choice.sourceProgression&&choice.ownerEdition!=='both'?choice.ownerEdition||c.edition:c.edition,filters:scope.filters,sort:scope.tab==='spell'?'level':'source',descending:false},scope.tab);setFillPulse(n=>n+1);});}
  }
  const choiceActionsRef=useRef({open:openChoice,close:closeChoice,browse:()=>{exitSheetFullscreen();setTab('wiki');}});
  choiceActionsRef.current={open:openChoice,close:closeChoice,browse:()=>{exitSheetFullscreen();setTab('wiki');}};
  const choiceCanEdit=!readOnly&&(!inWorkbench||wb.online&&!!wb.target?.write);
  const choiceWorkspaceValue=useMemo(()=>({
    id:activeChoice?.id,
    host:choiceRoute?.host,
    coverOverview:sheetPage==='主要',
    canEdit:choiceCanEdit,
    browse:()=>choiceActionsRef.current.browse(),
    open:(id:string,host?:string)=>choiceActionsRef.current.open(id,host),
    close:()=>choiceActionsRef.current.close(),
  }),[activeChoice?.id,choiceRoute?.host,sheetPage==='主要',choiceCanEdit]);
  useEffect(()=>{if(choiceRoute&&(!activeChoice||!editingRequested||sheetPage!==choiceRoute.page||readOnly||inWorkbench&&(!wb.online||!wb.target?.write)))closeChoice();},[c?.id,choiceRoute?.id,!!activeChoice,editingRequested,sheetPage,readOnly,wb.online,wb.target?.write]);
  useNarrowWikiDrag(tab,setTab,!inWorkbench||workbenchPage==='console'||workbenchPage==='sheet'&&!!wb.target);
  const [exception, setException] = useState('');
  const [importError, setImportError] = useState('');
  const [adjustTarget, setAdjustTarget] = useState('hp');
  const [adjustValue, setAdjustValue] = useState(0);
  const [adjustReason, setAdjustReason] = useState('');
  const dashboardSaveBases=useRef(new WeakMap<Character,Character>());
  const [editingResource,setEditingResource]=useState(''),[resourceViewport,setResourceViewport]=useState<DashboardViewport>({page:0});
  useEffect(()=>{const page=(event:Event)=>setResourceViewport(typeof (event as CustomEvent).detail==='number'?{page:(event as CustomEvent).detail}:(event as CustomEvent).detail||{page:0});window.addEventListener('resource-canvas-page',page);return()=>window.removeEventListener('resource-canvas-page',page);},[]);
  useEffect(()=>{const open=(event:Event)=>{if(!confirmResourceDraftDiscard())return;setEditingResource((event as CustomEvent).detail);setModal('resources');};window.addEventListener('edit-character-resource',open);return()=>window.removeEventListener('edit-character-resource',open);},[]);

  function persist(next: Workspace) {
    if(qqRoom&&!roomState()?.write){setNotice('卡主已锁定或房间连接已失效，本机草稿保留。');return;}
    // A cloud card whose rights were revoked (or that belongs to another account)
    // stays readable, but its content must not change locally either: the next
    // sync would only be refused by the server. Switching or reordering is fine.
    {const current=workspaceRef.current,blocked=current?.activeId?cloudAccessRef.current[current.activeId]:undefined;if(current&&blocked){const before=current.characters.find(row=>row.id===current.activeId),after=next.characters.find(row=>row.id===current.activeId);if(before&&after&&after!==before){setNotice(blocked);return;}}}
    if(localSources)next=ensureSiteSources(next);
    if (!writable.current) { setNotice('另一标签页正在编辑；此页仅供查阅与导出。关闭另一页后刷新即可编辑。'); return; }
    workspaceRef.current = next; setWorkspace(next); setSaving('保存中…'); pendingSaves.current++;
    const operation = snapshotWriter.current!.enqueue(next).then(() => {
      if (workspaceRef.current === next) { restoredWorkspacePendingSave.current = false; saveFailed.current = false; setSaving(qqRoom?'已同步到云端原卡':'已保存到本机'); }
    });
    queue.current=operation.catch(error => { saveFailed.current = true; setSaving('保存失败'); setNotice(`${qqRoom?'云端同步失败，本机草稿保留，请导出备份后核对云端版本。':'本机保存失败，请立即导出角色备份。'}${String(error)}`); }).finally(() => { pendingSaves.current--; });
    return operation;
  }
  function cloudPacks(card:Character,current:Workspace){
    const packs=[...current.packs];for(const pack of card.rulePacks||[]){const old=packs.find(row=>row.id===pack.id);if(old&&!sameValue(old,pack))throw Error('云端卡的规则包与当前场景版本不同，请先导出备份并核对。');if(!old)packs.push(pack);}return packs;
  }
  async function receiveCloudCard(id:string,card:Character,expectedHash:string){
    await queue.current;if(!writable.current||saveFailed.current||pendingSaves.current)return false;
    const current=workspaceRef.current!,before=current.characters.find(row=>row.id===id);if(!before)return false;
    if(await characterHash(before)!==expectedHash||workspaceRef.current!==current)return false;
    validateCharacter(card);const next={...current,packs:cloudPacks(card,current),characters:current.characters.map(row=>row.id===id?card:row)};
    const operation=persist(next);if(!operation)return false;await operation;
    history.current.delete(id);setHistoryTick(tick=>tick+1);return true;
  }
  async function backupLocalAndAdoptCloud(id:string,card:Character){
    await queue.current;if(!writable.current||saveFailed.current||pendingSaves.current)return false;
    const current=workspaceRef.current!,before=current.characters.find(row=>row.id===id);if(!before)return false;
    validateCharacter(card);
    const now=new Date().toISOString();
    const backup:Character={...structuredClone(before),id:uid(),name:`${before.name||'未命名角色'}（冲突备份）`,revision:1,createdAt:now,updatedAt:now};
    const next={...current,packs:cloudPacks(card,current),characters:[...current.characters.map(row=>row.id===id?card:row),backup]};
    const operation=persist(next);if(!operation)return false;await operation;
    history.current.delete(id);setHistoryTick(tick=>tick+1);
    setNotice(`已将本机修改另存为「${backup.name}」，并采用云端最新版本。`);
    return true;
  }
  async function importCloudCard(card:CloudCard,account:string){
    await cloudCardLock('import:'+account+':'+card.id,async()=>{
      await queue.current;if(!writable.current||saveFailed.current)throw Error('本机保存尚未成功，无法导入。');
      const bindings=await loadCloudBindings(),session=await cloudSession();
      if(session.account?.id!==account)throw Error('QQ 账号已改变，未导入角色卡。');
      const current=workspaceRef.current!,existing=current.characters.find(row=>bindings[row.id]?.cloudId===card.id&&bindings[row.id]?.accountId===account);
      const restored=existing?undefined:current.characters.find(row=>row.id==='cloud:'+account+':'+card.id);
      if(restored){
        await cloudCardLock(restored.id,async()=>{
          const recovered=await recoveredBinding(restored,card,account,await readSyncReceipt(restored.id),current.siteSources);
          const verified=await cloudSession();
          if(!writable.current||workspaceRef.current?.characters.find(row=>row.id===restored.id)!==restored||verified.account?.id!==account)throw Error('QQ 账号、角色内容或本机编辑权限已改变，未重新连接。');
          const latest=workspaceRef.current!;
          // Make the source split durable before enabling cloud writes. A failed
          // save or a closed tab must not leave a binding on the export view.
          const operation=persist({...latest,activeId:restored.id,characters:latest.characters.map(row=>row.id===restored.id?withSiteSources(row,sourceSettings(recovered.character.profile)):row)});if(!operation)throw Error('当前标签页只读。');await operation;
          if(!writable.current||(await cloudSession()).account?.id!==account)throw Error('QQ 账号或本机编辑权限已改变，未重新连接。');
          await writeSyncReceipt(restored.id,recovered.receipt);
        });
      }
      else if(existing){const operation=persist({...current,activeId:existing.id});if(!operation)throw Error('当前标签页只读。');await operation;}
      else{
        const id='cloud:'+account+':'+card.id,character={...structuredClone(card.character),id};validateCharacter(character);
        cloudPacks(character,current);
        await writeSyncReceipt(id,{binding:{accountId:account,cloudId:card.id,revision:card.revision},hash:await characterHash(character)});
        if(!writable.current||(await cloudSession()).account?.id!==account)throw Error('QQ 账号或本机编辑权限已改变，未导入角色卡。');
        const latest=workspaceRef.current!,next={...latest,characters:[...latest.characters,character],activeId:id,packs:cloudPacks(character,latest)};
        const operation=persist(next);if(!operation)throw Error('当前标签页只读。');await operation;
      }
      setSheetPage('主要');setTab('sheet');
    });
  }
  async function reloadSavedWorkspace(){
    if(editingReloadInProgress.current)return;
    editingReloadInProgress.current=true;setEditingReloadPending(true);
    try{
      if(restoredWorkspacePendingSave.current){
        if(!writable.current){setNotice('此标签页为只读，恢复的备份尚未保存。请先导出角色备份。');return;}
        const accepted=workspaceRef.current;if(!accepted)return;
        // Save the accepted book, not the active character's derived view.
        // Ordinary retries leave the existing previous-save backup untouched.
        persist(accepted);
      }
      await queue.current;
      if(saveFailed.current||restoredWorkspacePendingSave.current||pendingSaves.current>0){setNotice('保存尚未完成或未成功，请先导出角色备份。');return;}
      location.reload();
    }finally{editingReloadInProgress.current=false;setEditingReloadPending(false);}
  }
  function acceptWorkspace(value: Workspace,fromBackup=false) {
    if (value.schemaVersion !== 1 || !Array.isArray(value.characters) || !value.characters.length || !Array.isArray(value.packs)) throw new Error('工作区结构不完整');
    const repaired: string[] = [];
    value = {...value, characters: value.characters.map(character => { const read = readCharacter(character); if (read.repaired.length) repaired.push(`${character.name || '未命名'}（${read.repaired.join('、')}）`); if(!inWorkbench)initializeAutomation(read.character);return read.character; })};
    if(value.siteSources){const probe=newCharacter();probe.profile={...probe.profile,...value.siteSources};validateCharacter(probe);}
    if (new Set(value.characters.map(c => c.id)).size !== value.characters.length) throw new Error('角色身份重复');
    for (const pack of value.packs) validatePack({ ...pack, entries: pack.entries.map(e => ({ ...e, id: e.id.slice(pack.id.length + 1) })) }, value.packs);
    if (!value.characters.some(c => c.id === value.activeId)) value.activeId = value.characters[0].id;
    if(localSources)value=ensureSiteSources(value);
    restoredWorkspacePendingSave.current=fromBackup;
    workspaceRef.current = value; setWorkspace(value); setSaving(fromBackup?'备份已读取，尚未保存':'已保存到本机'); setStartupError('');
    if(repaired.length)setNotice(`这些角色的图片数据无法读取，已忽略并保留其余内容：${repaired.join('；')}。请重新设置后再保存。`);
  }
  useEffect(() => {
    let alive = true; let release = () => {}; const lockAbort = new AbortController();
    const initialize = async (canWrite: boolean) => {
      writable.current = canWrite; setReadOnly(!canWrite); setWorkbenchTabWritable(canWrite);
      try {
        const stored = await loadWorkspace(localCloudViews);
        const value = await prepareCloudDraft(stored,canWrite); if (!alive) return;
        if(value!==stored&&canWrite&&value)await saveWorkspace(value);
        if (value) {acceptWorkspace(value);if(localSources&&canWrite&&(!value.siteSources||!sameValue(value.characters,workspaceRef.current!.characters)))persist(workspaceRef.current!);} else { const first = createLocalCharacter(); const initial: Workspace = { schemaVersion: 1, characters: [first], activeId: first.id, packs: [] }; if (canWrite) persist(initial); else acceptWorkspace(initial); }
      } catch (e) { if (alive) setStartupError(String(e)); }
    };
    if (navigator.locks) navigator.locks.request(roomEditorLock, { ifAvailable: true }, async lock => {
      const held = new Promise<void>(resolve => { release = resolve; });
      if (!alive) return; await initialize(!!lock);
      if (lock && alive) await held;
      else if (alive) await navigator.locks.request(roomEditorLock, { signal: lockAbort.signal }, async () => {
        if (!alive) return; await initialize(true); if (alive) await held;
      });
    }).catch(e => { if (alive && !lockAbort.signal.aborted) setStartupError(String(e)); });
    else void initialize(true);
    return () => { alive = false; lockAbort.abort(); release(); };
  }, []);
  useEffect(()=>{
    if(!qqRoom)return;
    let active=true;
    const permissions=()=>{if(active)setReadOnly(!writable.current||!roomState()?.write);};
    const stop=subscribeRoom(permissions);
    const refreshQueue=queuedRefresh(async()=>{if(!active||document.visibilityState==='hidden'||!navigator.onLine)return;try{
      const before=roomState()?.revision,next=await readRoom();permissions();
      if(active&&before!==undefined&&before!==next.revision&&pendingSaves.current===0&&!saveFailed.current&&!await hasRoomDraft())acceptWorkspace({schemaVersion:1,characters:[next.character],activeId:next.character.id,packs:next.character.rulePacks||[]});
    }catch(error){if(active)setNotice(String(error));throw error;}});
    const refresh=()=>{void refreshQueue.request().catch(()=>{});};
    const watcher=watchCloudChanges({scope:roomChangeScope,active:()=>document.visibilityState==='visible'&&navigator.onLine,request:roomChangeNotice,changed:refreshQueue.request,failed:()=>refresh()});
    const wake=()=>{invalidateRoomAuthorization();watcher.wake();refresh();};
    const accountChanged=(event:StorageEvent)=>{if(event.key==='dnd-qq-plugin')wake();};
    const timer=setInterval(refresh,2500);window.addEventListener('focus',wake);window.addEventListener('online',wake);document.addEventListener('visibilitychange',wake);
    window.addEventListener('storage',accountChanged);window.addEventListener('hashchange',wake);
    return()=>{active=false;watcher.stop();refreshQueue.stop();clearInterval(timer);stop();window.removeEventListener('focus',wake);window.removeEventListener('online',wake);document.removeEventListener('visibilitychange',wake);window.removeEventListener('storage',accountChanged);window.removeEventListener('hashchange',wake);};
  },[]);
  useEffect(()=>{
    if(!standalone||qqRoom||inWorkbench)return;
    let alive=true;
    const refresh=async()=>{if(writable.current||pendingSaves.current||saveFailed.current)return;const value=await loadWorkspace(localCloudViews);if(alive&&value&&!writable.current)acceptWorkspace(value);};
    const channel=typeof BroadcastChannel!=='undefined'?new BroadcastChannel('dnd-card-workspace'):undefined;channel?.addEventListener('message',refresh);window.addEventListener('focus',refresh);
    return()=>{alive=false;channel?.close();window.removeEventListener('focus',refresh);};
  },[]);
  async function load(refresh = false,retryKeys:readonly string[] = []) {
    loadController.current?.abort(); const controller = new AbortController(); loadController.current = controller;
    setLoading(true); progressStore.publish(emptyProgress);
    let lastPublish=0,stage1Published=false;
    try {
      const reader=await(localCloudViews?import('../data/catalogReader'):import('../data/catalog'));
      await reader.loadCatalog(batch => {
        batch.forEach(e => catalogRef.current.set(e.id, e));
        const now=performance.now();
        if(!localCloudViews&&now-lastPublish>500){
          lastPublish=now;startTransition(()=>setEntries([...catalogRef.current.values()]));
        }else if(localCloudViews&&!preparedCatalog.current&&catalogRef.current.size>=120&&(!stage1Published||now-lastPublish>2200)){
          stage1Published=true;lastPublish=now;
          startTransition(()=>setEntries([...catalogRef.current.values()]));
        }
      }, progress=>{if(!controller.signal.aborted)progressStore.publish(progress);}, controller.signal, refresh, DEFAULT_SOURCE, names=>startTransition(()=>sourceDisplay.merge(names)),retryKeys);
      if(!controller.signal.aborted){
        const nextEntries=[...catalogRef.current.values()];
        if(localCloudViews&&workspaceRef.current){
          // Keep the displayed context reusable while the catalog streams. Publish
          // only after every stored card has its next read context prepared.
          let catalogStage:CatalogIndexReuse|undefined;
          for(;;){
            const basis=currentCatalogBasis.current;
            try{
              const prepared=await prepareStandaloneCatalog(nextEntries,basis,{signal:controller.signal,current:()=>currentCatalogBasis.current,syncSourceSpells:currentAutomationRuntime.current?.syncSourceSpells,reuse:catalogStage,onIndexStage:stage=>{catalogStage=stage;}});
              if(controller.signal.aborted)return;
              if(!sameCatalogBasis(basis,currentCatalogBasis.current))continue;
              await yieldCardPreparation(controller.signal,true);
              catalogTrainingIndex(prepared.entries);
              if(controller.signal.aborted)return;
              if(!sameCatalogBasis(basis,currentCatalogBasis.current))continue;
              preparedCatalog.current=prepared;
              startTransition(()=>{const latest=workspaceRef.current!;if(prepared.sources!==latest.siteSources&&writable.current)persist({...latest,siteSources:prepared.sources});setEntries(nextEntries);});
              break;
            }catch(error){if(controller.signal.aborted)return;if(error instanceof CardPreparationContextChanged)continue;throw error;}
          }
        }else startTransition(()=>setEntries(nextEntries));
      }
    } catch (e) { if (!controller.signal.aborted) setNotice(`资料加载失败：${String(e)}`); }
    finally { if (!controller.signal.aborted) startTransition(()=>setLoading(false)); }
  }
  const [wikiUiError,setWikiUiError]=useState('');
  const [wikiUi,setWikiUi]=useState<typeof import('./WikiUi')>();
  useEffect(()=>{if(!workspace)return;let active=true;
    const frame=requestAnimationFrame(()=>{if(announcement)void import('./Announcement').catch(()=>{});void import('./WikiUi').then(value=>{if(active)setWikiUi(value);}).catch(error=>{if(active)setWikiUiError(String(error));});});
    return()=>{active=false;cancelAnimationFrame(frame);};
  },[!!workspace]);
  useEffect(()=>{if(!workspace)return;void load();return()=>loadController.current?.abort();},[!!workspace]);
  useEffect(() => {if(startupComplete)void registerOffline(activate => setActivateUpdate(() => activate));}, [startupComplete]);
  useEffect(() => { const beforeUnload = (event: BeforeUnloadEvent) => { if (pendingSaves.current > 0 || saveFailed.current || restoredWorkspacePendingSave.current) { event.preventDefault(); event.returnValue = ''; } }; window.addEventListener('beforeunload', beforeUnload); return () => window.removeEventListener('beforeunload', beforeUnload); }, []);
  // Reveal a fully validated/evaluated read-only card independently of editing.
  // A saved editing preference is restored by loadEditor; its network download
  // must not keep the whole card behind a finished logo.
  useEffect(()=>{if(startupError)window.dispatchEvent(new Event('dnd-card-failed'));else if(workspace&&c&&d)window.dispatchEvent(new Event('dnd-card-ready'));},[!!workspace,!!c,!!d,startupError]);
  /** 一张坏图片只丢弃它自己：头像或立绘读不出来时仍然打开整张角色卡。 */
  function readDocument(document: unknown): Character {
    const { character, repaired } = readCharacter(document);
    if (repaired.length) setNotice(`${repaired.join('、')}已兼容处理并打开角色卡；原始资料未自动写回。`);
    return character;
  }
  useLayoutEffect(()=>{
    if(!inWorkbench||!wb.access||!workspaceRef.current)return;
    const access=wb.access,scope=JSON.stringify([access.scope,access.role]);
    const allowed=new Set(access.enabled.characterCards===false?[]:access.cards.map(card=>`suite:${access.room}:card:${card.id}`));
    if(workbenchAccessScope.current!==scope){workbenchViews.current.clear();workbenchDocuments.current.clear();appliedDocument.current=undefined;appliedWorkbench.current='';workbenchAccessScope.current=scope;}
    const current=workspaceRef.current,characters=current.characters.filter(row=>{
      if(!row.id.startsWith('suite:')||allowed.has(row.id))return true;
      // Keep unresolved local edits recoverable, but never expose them in the
      // sheet or library after the host has removed their reading permission.
      if(workbenchDirty.current.has(row.id)||workbenchUncertain.current.has(row.id)||workbenchFailed.current.has(row.id))workbenchQuarantined.current.set(row.id,row);
      workbenchViews.current.delete(row.id);workbenchDocuments.current.delete(row.id);if(row.id===current.activeId)appliedDocument.current=undefined;return false;
    });
    for(const [id,row]of workbenchQuarantined.current)if(allowed.has(id)){if(!characters.some(c=>c.id===id))characters.push(row);workbenchQuarantined.current.delete(id);}
    if(characters.length===current.characters.length&&characters.every((row,i)=>row===current.characters[i]))return;
    if(!characters.length)characters.push(newCharacter());
    const visible={...current,characters,activeId:characters.some(row=>row.id===current.activeId)?current.activeId:characters[0].id};
    workspaceRef.current=visible;setWorkspace(visible);
  },[wb.access,!!workspace]);
  useLayoutEffect(()=>{
    if(!inWorkbench||!workspace||!writable.current||!wb.target||wb.target.kind!=='character')return;
    const target=wb.target,id=workbenchCharacterId(target),stock=wb.inventory?.containers[`card:${target.cardId}`],signature=JSON.stringify([target,wb.inventory?.publicId,wb.inventory?.access,stock?.revision,stock?.write,stock?.locked]);
    if(signature===appliedWorkbench.current&&appliedDocument.current===wb.document&&workspaceRef.current?.activeId===id)return;
    const current=workspaceRef.current!;let next=current.characters.find(row=>row.id===id);
    try{
      markWorkbenchView('prepare',target.key);
      const documentSignature=wb.document,cached=workbenchViews.current.get(id);
      if(cached&&next===cached.character&&cached.signature===signature&&cached.document===documentSignature&&!workbenchDirty.current.has(id)&&!workbenchUncertain.current.has(id)){
        markWorkbenchView('prepared',target.key,true);appliedWorkbench.current=signature;appliedDocument.current=documentSignature;setWorkbenchReadError(undefined);
        if(current.activeId!==id){const visible={...current,activeId:id};workspaceRef.current=visible;setWorkspace(visible);}return;
      }
      if(!next||(wb.document&&workbenchDocuments.current.get(id)!==documentSignature&&!workbenchDirty.current.has(id))){if(!wb.document)return;next=wb.document.dnd_card_web?structuredClone(readDocument(wb.document.dnd_card_web)):importOwlbear(wb.document);next.id=id;}
      else next=structuredClone(next);
      const uncertain=workbenchUncertain.current.get(id);
      if(uncertain&&wb.document?.dnd_card_web&&confirmedChanges(uncertain.before,uncertain.after,wb.document.dnd_card_web)){window.dispatchEvent(new CustomEvent('workbench-operation-reconciled',{detail:{requestId:uncertain.requestId}}));workbenchUncertain.current.delete(id);workbenchDirty.current.delete(id);workbenchFailed.current.delete(id);next=structuredClone(readDocument(wb.document.dnd_card_web));next.id=id;}
      if(workbenchDirty.current.has(id)){if(current.activeId!==id){const visible={...current,activeId:id};workspaceRef.current=visible;setWorkspace(visible);}return;}
      if(stock)applyInventory(next,stock);
      if(wb.document)workbenchDocuments.current.set(id,documentSignature);
      next.locked=target.locked;
      if(!wb.document?.dnd_card_web){
      if(target.conditions){
        const existing=next.selections.filter(s=>s.entry.kind==='condition');next.selections=next.selections.filter(s=>s.entry.kind!=='condition');
        for(const condition of target.conditions){const clean=condition.name.replace(/[^\p{L}\p{N}]/gu,'');const old=existing.find(s=>s.entry.raw._suiteStatusId===condition.id||s.entry.name.replace(/[^\p{L}\p{N}]/gu,'')===clean||condition.id==='web:'+s.entry.id);
          const entry=old?.entry||allEntries.find(e=>e.kind==='condition'&&e.name.replace(/[^\p{L}\p{N}]/gu,'')===clean)||{id:'suite-condition:'+condition.id,kind:'condition' as const,name:condition.name,english:condition.name,source:'IMPORTED',edition:'both' as const,packId:'imported',revision:'1',entries:[],raw:{}};
          next.selections.push({...old,id:old?.id||'suite-status:'+condition.id,entry:{...entry,raw:{...entry.raw,_suiteStatusId:condition.id}},level:old?.level??1,quantity:1,equipped:false});
        }
      }
      if(target.resources)next.runtime.resources=Object.fromEntries(target.resources.map((r:any)=>[r.id,{...r,current:r.current,max:r.max}]));
      const stats=target.stats;
      if(typeof stats.health==='number')next.runtime.hp=stats.health;
      if(typeof stats['temporary health']==='number')next.runtime.tempHp=stats['temporary health'];
      if(typeof stats['max health']==='number'){next.baseHp=stats['max health'];next.sheetBonuses={...next.sheetBonuses,hp:0};next.adjustments=next.adjustments?.filter(a=>a.target!=='hp');}
      // AC comes from the imported document and its explicit card adjustment.
      // A scene projection must never create a permanent final-value override.
      }
      syncAutoResources(next);
      workbenchViews.current.set(id,{signature,document:documentSignature,character:next});
      markWorkbenchView('prepared',target.key,false);
      appliedWorkbench.current=signature;appliedDocument.current=wb.document;setWorkbenchReadError(undefined);
      // Remote reads are already durable on the server. Keep their view in memory;
      // saving every snapshot rewrote every imported portrait plus the backup.
      const visible={...current,activeId:id,characters:[...current.characters.filter(row=>row.id!==id),next]};
      workspaceRef.current=visible;setWorkspace(visible);
    }catch(e){const message=`枭熊角色读取失败：${String(e)}`;setNotice(message);setWorkbenchReadError({key:target.key,message});appliedWorkbench.current=signature;appliedDocument.current=wb.document;}
  },[wb.target,wb.document,wb.inventory?.revision,wb.inventory?.access,wb.inventory?.publicId,!!workspace,workspace?.activeId,historyTick]);
  useLayoutEffect(()=>{if(inWorkbench&&wb.target?.kind==='character'&&storedCharacter?.id===workbenchCharacterId(wb.target)&&appliedDocument.current===wb.document)markWorkbenchView('committed',wb.target.key);},[storedCharacter,wb.target,wb.document]);


  const columns = useReadViewMemo(localCloudViews,() => columnsFor(choiceScope?.wiki&&choiceScope.tab===kind&&choiceScope.entries.length>0&&choiceScope.entries.every(e=>e.kind==='feature')?'feature':kind, c?.edition==='2014'||!!c?.profile.optional.legacy||['2014','all'].includes(editionFilter)), [kind,c?.edition,c?.profile.optional.legacy,editionFilter,choiceScope]);
  const facets = useMemo(() => facetsFor(kind), [kind]);
  const categoryEntries = useReadViewMemo(localCloudViews,() => {
    if (!c) return [];
    if (choiceScope?.wiki && choiceScope.tab === kind) {
      const candidates = new Set(choiceScope.entries.map(e => e.id));
      return sortByNameId(libraryEntries.filter(e => candidates.has(e.id) && (activeChoice?.sourceProgression ? true : wikiEditionAllows(e, c, editionFilter))));
    }
    if (kind === 'favorites') {
      return sortByNameId(libraryEntries.filter(e => favorites.has(e) && wikiEditionAllows(e, c, editionFilter)));
    }
    const bucket = libraryTabBuckets(libraryEntries).get(kind) || [];
    return bucket.filter(e => wikiEditionAllows(e, c, editionFilter));
  }, [libraryEntries, c?.edition, c?.profile.optional.legacy, kind, editionFilter,choiceScope,favorites.has]);
  const hasActiveFacets = Object.keys(filters).some(k => (filters[k]?.include.length || 0) + (filters[k]?.exclude.length || 0) > 0);
  const sortedCategoryEntries=useReadViewMemo(localCloudViews,()=>{
    const base=hasActiveFacets?categoryEntries.filter(e=>matchesFacets(e,filters,facets)):categoryEntries;
    return sortLibraryEntries(base,columns.find(col=>col.key===sort)||columns[0],descending,sourceDisplay.registry,true);
  },[categoryEntries,hasActiveFacets,filters,facets,columns,sort,descending,sourceDisplay.registry]);
  const {matches:matchesEntrySearch,status:searchStatus}=useEntrySearch(categoryQuery,sortedCategoryEntries,sourceDisplay.registry);
  const filtered=useMemo(()=>categoryQuery.trim()?sortedCategoryEntries.filter(matchesEntrySearch):sortedCategoryEntries,[sortedCategoryEntries,categoryQuery,matchesEntrySearch]);
  useEffect(() => { setException(''); }, [detail?.id]);
  useEffect(() => { if (detailPane.current && detail) { const pending=previewCommit.current;detailPane.current.scrollTop=pending?.id===detail.id?pending.top:libraryState.positions[detail.id]||0;previewCommit.current=undefined; } }, [kind, detail?.id, !!library.hover,library.navigationKey]);

  function sendCharacter(before:Character,after:Character,target=wb.target){
    if(!inWorkbench)return Promise.resolve();const id=after.id;
    workbenchDirty.current.add(id);workbenchPending.current.set(id,(workbenchPending.current.get(id)||0)+1);
    const project=(value:Character)=>roomRules?{...value,edition:roomRules.edition,profile:roomProfile!,rulePacks:roomRules.packs}:value;
    const projectedBefore=project(before),projectedAfter=project(after);
    return Promise.resolve(patchWorkbenchStats(before,after,()=>workbenchDerived(before,projectedBefore),()=>workbenchDerived(after,projectedAfter),target,{before:projectedBefore,after:projectedAfter})).then(()=>{workbenchFailed.current.delete(id);}).catch(e=>{workbenchFailed.current.add(id);if(e?.uncertain&&!e?.queueBlocked){const old=workbenchUncertain.current.get(id);workbenchUncertain.current.set(id,{requestId:e.requestId,before:old?.before||before,after:old&&old.after.revision>after.revision?old.after:after});}void saveRecovery(after).catch(()=>{});setSyncDiagnostic(diagnosticText(e));setNotice(`同步失败，已保留本地备份：${e instanceof Error?e.message:String(e)}`);throw e;}).finally(()=>{const pending=Math.max(0,(workbenchPending.current.get(id)||1)-1);workbenchPending.current.set(id,pending);if(!pending&&!workbenchUncertain.current.has(id))workbenchDirty.current.delete(id);appliedWorkbench.current='';setHistoryTick(x=>x+1);});
  }
  function rememberCharacter(before:Character,after:Character){const target=wb.target;
    const restore=async(from:Character,to:Character)=>{const w=workspaceRef.current!;const live=w.characters.find(c=>c.id===before.id);if(!live)throw Error('角色已经删除');if(inWorkbench){const currentAccess=getWorkbench();if(!target||!currentAccess.online||!currentAccess.cards.some(card=>card.id===target.cardId&&card.write))throw Error('当前角色的写入权限已改变，不能撤销或重做');}const canonical=(value:Character)=>{const result=structuredClone(value);for(const row of result.selections)delete row.entry.raw._suiteStatusId;return result;};const normalize=(value:Character)=>canonical(localSources?withSiteSources(value,w.siteSources,w.packs):value);const restored=applyCharacterHistoryPatch(live,from,to,()=>{const currentAccess=getWorkbench(),room=qqRoom?roomState():undefined;return {canEdit:writable.current&&!cloudAccessRef.current[live.id]&&(!inWorkbench||!!target&&currentAccess.online&&currentAccess.cards.some(card=>card.id===target.cardId&&card.write===true))&&(!qqRoom||room?.write===true&&room.character.id===live.id),gm:inWorkbench?currentAccess.role==='GM':localGm()};},{normalize,displayOnly:!inWorkbench&&!qqRoom});if(restored===live)return;if(restored.selections!==live.selections)for(const row of restored.selections){const previous=live.selections.find(s=>s.id===row.id);if(previous?.entry.raw._suiteStatusId)row.entry.raw._suiteStatusId=previous.entry.raw._suiteStatusId;}restored.revision=live.revision+1;restored.updatedAt=new Date().toISOString();persist({...w,characters:w.characters.map(c=>c.id===restored.id?restored:c)});await sendCharacter(live,restored,target);};
    recordAction({label:after.name,undo:()=>restore(after,before),redo:()=>restore(before,after)});
  }
  const toggleCardLock = () => {
    if (!writable.current) { setNotice('此标签页为只读。关闭另一编辑页并刷新后可继续。'); return; }
    const current = workspaceRef.current; if (!current || current.activeId !== c?.id) return;
    const character = current.characters.find(x => x.id === current.activeId)!;
    { const blocked = cloudAccessRef.current[character.id]; if (blocked) { setNotice(blocked); return; } }
    const draft: Character = { ...structuredClone(character), locked: !character.locked, updatedAt: new Date().toISOString(), revision: character.revision + 1 };
    persist({ ...current, characters: current.characters.map(x => x.id === draft.id ? draft : x) });
    rememberCharacter(character, draft); setHistoryTick(x => x + 1);
  };
  const edit: Edit = (action, key) => {
    if (!writable.current) { setNotice('此标签页为只读。关闭另一编辑页并刷新后可继续。'); return; }
    const current = workspaceRef.current; if (!current||current.activeId!==c?.id) return;
    const character = current.characters.find(x => x.id === current.activeId)!;
    {const blocked=cloudAccessRef.current[character.id];if(blocked){setNotice(blocked);return;}}
    if(!inWorkbench&&!qqRoom&&character.locked){setNotice('角色卡已上锁，点击右上角锁标解锁后可修改。');return;}
    if(workbenchUncertain.current.has(character.id)){setNotice('上一项修改的结果尚未确认，本地修改已保留。请先核对枭熊数据。');return;}
    if(inWorkbench&&character.id.startsWith('suite:')&&(!wb.online||!wb.target?.write||workbenchCharacterId(wb.target)!==character.id)){setNotice('当前棋子不可编辑或已经切换');return;}
    const effective=inWorkbench&&roomRules?{...character,edition:roomRules.edition,profile:roomProfile!,rulePacks:roomRules.packs}:localSources?withSiteSources(character,current.siteSources,current.packs):character;
    const displayDraft=applyDisplayCharacterEdit(character,action);
    const runtimeDraft=displayDraft?undefined:applyRuntimeCharacterEdit(character,action);
    const ringDraft=displayDraft||runtimeDraft?undefined:applyRefuelingRingEdit(effective,action);
    const holdingDraft=displayDraft||runtimeDraft||ringDraft?undefined:applyGrimoireHoldingEdit(effective,action);
    if(displayDraft===character||runtimeDraft===character)return;
    if(ringDraft===effective)return;
    if(holdingDraft===effective)return;
    if(!automationRuntime&&!displayDraft&&!runtimeDraft&&!ringDraft&&!holdingDraft){pendingRuntimeEdits.current.push({id:character.id,target:wb.target?.key,action,key});setRuntimeInteractionRequested(true);return;}
    const record = history.current.get(character.id) || { past: [], future: [], time: 0 };
    if (!key || record.key !== key || Date.now() - record.time > 900) record.past = [...record.past.slice(-59), character];
    record.future = []; record.key = key; record.time = Date.now(); history.current.set(character.id, record);
    let draft:Character;
    if(displayDraft||runtimeDraft||ringDraft){draft=(displayDraft||runtimeDraft||ringDraft)!;if(draft===character)return;}
    else if(holdingDraft){draft=holdingDraft;if(draft===character)return;}
    else {const hadNoClass=!effective.selections.some(s=>s.entry.kind==='class')&&effective.baseHp===0&&effective.runtime.hp===0;draft=structuredClone(effective); const defaultChanged=initializeAutomation(draft); hydrateImportedCasting(draft,allEntries);if(defaultChanged){syncFeatures(draft,allEntries,undefined,catalogNames);syncAutoResources(draft,effective);} rememberSourceSpellUses(draft); action(draft); reconcileEquipping(effective,draft); reconcileInfusionHolding(effective,draft); syncFeatures(draft, allEntries,undefined,catalogNames); automationRuntime!.syncSourceSpells(draft,allEntries); syncAutoResources(draft,effective); if(hadNoClass&&draft.runtime.hp===0&&draft.selections.some(s=>s.entry.kind==='class')){const initialMaxHp=evaluate(draft).maxHp;if(initialMaxHp>0)draft.runtime.hp=initialMaxHp;} for(const id of Object.keys(draft.runtime.resources))if(!Object.hasOwn(effective.runtime.resources,id))ensureResourceWidget(draft,id); pruneQuickbar(draft); if(sameValue(effective,draft))return;} draft.updatedAt = new Date().toISOString(); draft.revision++;
    if(!displayDraft&&!runtimeDraft&&!ringDraft&&!holdingDraft&&!inWorkbench&&!qqRoom&&localCardViews===currentCardViews.current)localCardViews?.acceptReconciled(draft);
    // Room rules are an evaluation view, not a migration of a character's identity.
    if(!displayDraft&&!runtimeDraft&&inWorkbench&&roomRules){draft.edition=character.edition;draft.profile=structuredClone(character.profile);draft.rulePacks=character.rulePacks;}
    persist({ ...current, characters: current.characters.map(x => x.id === draft.id ? draft : x) });
    rememberCharacter(character,draft);void sendCharacter(character,draft).catch(()=>{});setHistoryTick(x=>x+1);
  };
  useEffect(()=>{
    if(!automationRuntime)return;
    // Recheck the current card and permissions before replaying early gestures.
    // Switching cards while the editor downloads must never edit the new card.
    for(const pending of pendingRuntimeEdits.current.splice(0)){
      if(workspaceRef.current?.activeId!==pending.id||inWorkbench&&wb.target?.key!==pending.target){setNotice('角色已切换，加载期间的操作未应用。');continue;}
      edit(pending.action,pending.key);
    }
  },[automationRuntime]);
  async function saveDashboard(base:Character,draft:Character){
    const current=workspaceRef.current,character=current?.characters.find(row=>row.id===current.activeId);
    if(!current||!character||!writable.current||!automationRuntime||character.id!==base.id)throw Error('当前角色不可编辑或已经切换');
    if(workbenchUncertain.current.has(character.id))throw Error('上一项修改结果尚未确认，请先核对同步结果');
    if(inWorkbench&&(!wb.online||!wb.target?.write||workbenchCharacterId(wb.target)!==character.id))throw Error('当前棋子不可编辑或已经切换');
    const effective=inWorkbench&&roomRules?{...character,edition:roomRules.edition,profile:roomProfile!,rulePacks:roomRules.packs}:localSources?withSiteSources(character,current.siteSources,current.packs):character;
    const prepared=structuredClone(effective),initialized=initializeAutomation(prepared);hydrateImportedCasting(prepared,allEntries);
    if(initialized){syncFeatures(prepared,allEntries,undefined,catalogNames);syncAutoResources(prepared,effective);}else syncAutoResources(prepared);
    const next=commitDashboardDraft(prepared,base,draft,{gm:inWorkbench?wb.role==='GM':localGm()});
    rememberSourceSpellUses(next);syncFeatures(next,allEntries,undefined,catalogNames);automationRuntime.syncSourceSpells(next,allEntries);syncAutoResources(next,effective);
    for(const id of Object.keys(next.runtime.resources))if(!Object.hasOwn(effective.runtime.resources,id))ensureResourceWidget(next,id);
    if(inWorkbench&&roomRules){next.edition=character.edition;next.profile=structuredClone(character.profile);next.rulePacks=character.rulePacks;}
    // A terminal failure may leave the optimistic local value in memory. Retain
    // the original outgoing baseline so explicit retry still sends its delta.
    const before=dashboardSaveBases.current.get(base)||character;dashboardSaveBases.current.set(base,before);
    next.revision=character.revision+1;next.updatedAt=new Date().toISOString();
    const local=persist({...current,characters:current.characters.map(row=>row.id===next.id?next:row)});
    if(!local)throw Error('当前角色无法保存');
    rememberCharacter(character,next);setHistoryTick(value=>value+1);
    // Keep the detached draft dirty until both persistence boundaries acknowledge.
    await settleDashboardSave([local,sendCharacter(before,next)]);
    dashboardSaveBases.current.delete(base);
    return workspaceRef.current?.characters.find(row=>row.id===next.id)||next;
  }
  function newCustomEntry(seed?:Entry){setCustomDraft(seed?customCopy(seed):undefined);setAuthoringKey(value=>value+1);setDetail(undefined);setKind('custom');customVisibility.change('custom');library.patch({query:'',filters:{},edition:'all'},'custom');setTab('wiki');}
  async function changeCustom(entry:Entry,remove=false){
    if(rulesReadonly||readOnly)throw Error('当前无法保存自定义资料，请恢复编辑权限后重试。');
    const next=customEntries.filter(e=>e.id!==entry.id);if(!remove)next.push(entry);
    if(inWorkbench){if(rulesReadonly||!wb.shared)throw Error('仅 DM 可编辑自定义资料');setRulesBusy(true);try{await workbenchRequest('rules',{key:undefined,itemId:undefined,scopeKey:wb.shared.key,expected:wb.shared.revision,rules:{...wb.shared.rules,customEntries:next,profile:{...wb.shared.rules.profile,enabledSources:[...new Set([...wb.shared.rules.profile.enabledSources,'CUSTOM'])]}}});}finally{setRulesBusy(false);}}
    else {const w=workspaceRef.current!;if(localSources&&w.siteSources)persist({...w,customEntries:next,siteSources:{...w.siteSources,enabledSources:[...new Set([...w.siteSources.enabledSources,'CUSTOM'])]}});else persist({...w,customEntries:next,characters:w.characters.map(row=>row.id===w.activeId?{...row,profile:{...row.profile,enabledSources:[...new Set([...row.profile.enabledSources,'CUSTOM'])]}}:row)});}
    setCustomDraft(undefined);if(remove)setDetail(undefined);else library.navigate(entry);
  }
  async function editSources(action:(draft:Character)=>void,sourceMode?:'full'|'short'|'both'){
    if(!localSources)return editRules(action,sourceMode);
    const current=workspaceRef.current;if(!current?.siteSources||!writable.current)return false;
    const selected=current.characters.find(row=>row.id===current.activeId)!;
    const draft=structuredClone(withSiteSources(selected,current.siteSources,current.packs));
    action(draft);validateCharacter(draft);
    const nextPacks=draft.rulePacks&&!sameValue(current.packs,draft.rulePacks)?draft.rulePacks:current.packs;
    const before={siteSources:current.siteSources,packs:current.packs},after={siteSources:sourceSettings(draft.profile),packs:nextPacks};
    if(!sameValue(before,after)){
      const restore=(from:typeof before,to:typeof after)=>{const latest=workspaceRef.current!;if(!writable.current)throw Error('此标签页为只读');const patch=applyPatch({siteSources:latest.siteSources,packs:latest.packs},from,to) as typeof after;const preservedPacks=sameValue(latest.packs,patch.packs)?latest.packs:patch.packs;persist({...latest,...patch,packs:preservedPacks});};
      restore(before,after);recordAction({label:'网站资料来源',undo:()=>restore(after,before),redo:()=>restore(before,after)});
    }
    if(sourceMode)sourceDisplay.setMode(sourceMode);return true;
  }
  async function editRules(action:(draft:Character)=>void,sourceMode?:'full'|'short'|'both'){
    if(!inWorkbench){edit(action);if(sourceMode)sourceDisplay.setMode(sourceMode);return true;}
    if(rulesReadonly||!wb.shared||!c)return false;
    const draft=structuredClone(c);action(draft);setRulesBusy(true);
    const rules={...wb.shared.rules,edition:draft.edition,profile:draft.profile,packs:draft.rulePacks||[],sourceMode:sourceMode||wb.shared.rules.sourceMode};
    setRulesDraft({key:wb.shared.key,rules});
    try{await workbenchRequest('rules',{key:undefined,itemId:undefined,scopeKey:wb.shared.key,expected:wb.shared.revision,rules});return true;}catch(e){setNotice(String(e));return false;}finally{setRulesDraft(undefined);setRulesBusy(false);}
  }
  useEffect(() => {
    if (!automationRuntime || !c || !workspace || !writable.current || inWorkbench || localCloudViews&&loading) return;
    checkReconciliation(reconciliation!,()=>{
    const draft=reconciledCardView(c,allEntries,catalogNames,automationRuntime.syncSourceSpells);
    if (draft) { draft.revision++; draft.updatedAt = new Date().toISOString(); persist({ ...workspace, characters: workspace.characters.map(row => row.id === draft.id ? draft : row) }); }
    return !!draft;
    });
  }, [reconciliation, allEntries,automationRuntime,checkReconciliation,loading]);
  function undo(redo=false){void travelHistory(redo);}

  useEffect(() => {
    const handle = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z' && !['INPUT', 'TEXTAREA'].includes(t.tagName)) { e.preventDefault(); undo(e.shiftKey); }
    }; window.addEventListener('keydown', handle); return () => window.removeEventListener('keydown', handle);
  }, []);
  function readingTarget(entry:Entry){
    if(entry.raw._inlineOwner){const owner=libraryEntries.find(e=>e.id===entry.raw._inlineOwner);if(owner)return {entry:owner,focus:`name:${entry.raw._inlineName||entry.name}`};}
    const selected=c?.selections.find(s=>s.entry.id===entry.id),parent=selected?.parentId?c?.selections.find(s=>s.id===selected.parentId):undefined;
    if(parent && selected?.grantKey?.startsWith('inline:'))return {entry:libraryEntries.find(e=>e.id===parent.entry.id)||parent.entry,focus:`name:${entry.name}`};
    if(entry.kind==='feature' && entry.raw.subclassShortName){const subclass=libraryEntries.find(e=>ownsSubclassFeature(e,entry));if(subclass)return {entry:subclass,focus:entry.id};}
    if(entry.kind==='feature' && entry.raw._category!=='itemMastery'){
      const owner=libraryEntries.find(e=>e.kind==='class' && (entry.raw.className ? classMatches(entry,e) : e.edition===entry.edition && e.raw.optionalfeatureProgression?.some((p:any)=>p.featureType?.some((t:string)=>entry.raw.featureType?.includes(t)))));
      if(owner)return {entry:owner,focus:entry.id};
    }
    return {entry};
  }
  function inspect(entry: Entry, push = true, from?:keyof typeof LIBRARY_TABS) { exitSheetFullscreen(); if(detail && !library.hover && detailPane.current)library.savePosition(detail.id,detailPane.current.scrollTop);const target=readingTarget(entry);if(library.hover){previewCommit.current={id:target.entry.id,top:detailPane.current?.scrollTop||0};setReadingFlash(n=>n+1);}else setReadingFlash(0);library.navigate(target.entry,target.focus,push,from);setTab('wiki'); }
  useEffect(()=>{const open=(event:Event)=>{const entry=(event as CustomEvent<Entry>).detail;if(entry?.id&&entry?.name&&entry?.kind){inspect(allEntries.find(e=>e.id===entry.id)||(entry.id.startsWith('resource:')?allEntries.find(e=>e.name===entry.name):undefined)||entry);}};window.addEventListener('workbench-open-entry',open);return()=>window.removeEventListener('workbench-open-entry',open);});
  function resolveReference(reference: string, tag?: string) {
    return localCloudViews?referenceReads([reference,tag],()=>lookupReference(reference,tag)):lookupReference(reference,tag);
  }
  function lookupReference(reference: string, tag?: string) {
    if(referenceIndex)return lookupCatalogReference({index:referenceIndex,character:c,canRead:entry=>!!c&&librarySourceEnabled(c,entry),edition:detail?.edition,source:detail?.source},reference,tag);
    if (reference.startsWith('entry:')) return c?.selections.find(s => s.entry.id === reference.slice(6)&&librarySourceEnabled(c,s.entry))?.entry || sourceEntries.find(e => e.id === reference.slice(6));
    const [name, source] = reference.split('|');
    const tagKind = ['quickref', 'variantrule', 'action', 'skill', 'sense', 'language', 'itemProperty', 'itemType', 'table', 'deity', 'facility'].includes(tag || '') ? 'rule' : ['optfeature', 'itemMastery', 'reward', 'charoption', 'psionic'].includes(tag || '') ? 'feature' : ['status', 'disease'].includes(tag || '') ? 'condition' : tag==='creature'?'monster':tag;
    const known = [...sourceEntries, ...(c?.selections.filter(s=>librarySourceEnabled(c,s.entry)).map(s => s.entry) || [])];
    if(tag==='class'){
      const parts=reference.split('|'),sub=parts[3],subSource=parts[4]||source||'PHB';
      if(sub){const target=known.find(e=>e.kind==='subclass'&&e.source.toLowerCase()===subSource.toLowerCase()&&[e.name,e.english,e.raw.shortName,e.raw.ENG_shortName].some(n=>typeof n==='string'&&n.toLowerCase()===sub.toLowerCase())&&(e.raw.classSource||'PHB').toLowerCase()===(source||'PHB').toLowerCase()&&[e.raw.className,e.raw.classEnglish].some(n=>typeof n==='string'&&n.toLowerCase()===name.toLowerCase()));if(target)return target;}
    }
    const matches = known.filter(e => (!tagKind || e.kind === tagKind) && [e.name, e.english].some(n => n.toLowerCase() === name.toLowerCase()));
    const found = tagKind === 'feature' ? matches.find(e => !requirementMismatch(e, { refs: [reference] })) : source ? matches.find(e => e.source.toLowerCase() === source.toLowerCase()) : matches.find(e => e.edition === detail?.edition && e.source === (detail?.source || 'PHB')) || matches.find(e => e.source === 'PHB') || matches[0];
    return found;
  }
  function link(reference: string, tag?: string) {
    exitSheetFullscreen();
    const found = resolveReference(reference, tag);
    const name = reference.split('|')[0];
    const tagKind = ['quickref', 'variantrule', 'action', 'skill', 'sense', 'language', 'itemProperty', 'itemType', 'table', 'deity', 'facility'].includes(tag || '') ? 'rule' : ['optfeature', 'itemMastery', 'reward', 'charoption', 'psionic'].includes(tag || '') ? 'feature' : ['status', 'disease'].includes(tag || '') ? 'condition' : tag==='creature'?'monster':tag;
    if (found) inspect(found); else { setQuery(name); if (tagKind && Object.hasOwn(KIND_LABELS, tagKind)) setKind(tagKind as Kind); setDetail(undefined); setNotice(`已搜索「${name}」。若未收录，可开启其他来源或在中文站查阅。`); }
  }
  function browse(kind: Kind | 'size',parent?:Entry) { exitSheetFullscreen(); setTab('wiki'); startTransition(()=>{setFillPulse(n=>n+1);setKind(kind); if (kind === 'subclass') { const owner = parent||c?.selections.find(s => s.entry.kind === 'class')?.entry; if (owner) {library.navigate(entryIdIndex(allEntries).get(owner.id) || owner,'subclasses');library.patch({subclassesOpen:true});} }}); }
  const sheetEdit=useOwnerAction(c?.id,edit);
  const sheetInspect=useOwnerReadAction(c?.id,inspect),sheetBrowse=useOwnerReadAction(c?.id,browse),sheetLink=useOwnerReadAction(c?.id,link);
  function add(entry: Entry, pin = false, section?: Selection['section']) {
    if (!c) return;
    if(pin){edit(draft=>pinEntry(draft,entry));return;}
    if (entry.raw._category === 'size') { edit(draft => { draft.size = entry.raw.size; }); return; }
    const learningDrop=entry.kind==='feature'?optionalFeatureLearningDrop(c,entry,allEntries):undefined;
    if(learningDrop){
      const choice=learningDrop.choice;
      openChoice(choice.id);
      const option=choice.options.find(option=>option.entry.id===entry.id)!,slot=choice.slots?.findIndex((value,index)=>index<choice.count&&!value)??-1;
      if(!choice.restricted&&!option.unavailable&&slot>=0&&!choice.slots?.includes(entry.id)){edit(refuelingAwareChoiceSlotEdit(c,choice.id,slot,option.value,allEntries));setNotice(`已记录学习「${entry.name}」；具体效果及物品操作仍需手动处理。`);}
      else setNotice(option.unavailable||'已打开学习记录，可明确选择或替换一个槽位。');
      return;
    }

    const reason = candidateReason(c, entry); if (reason) { setNotice(reason); return; }
    edit(draft => {
      const existing=entry.kind==='class'?draft.selections.find(s=>s.entry.id===entry.id):undefined;
      if(existing){existing.level+=1;return;}
      if (['race', 'background'].includes(entry.kind)) for (const old of draft.selections.filter(s => s.entry.kind === entry.kind)) removeSelection(draft, old.id);
      if (entry.kind === 'race') draft.size = 'M';
      const parent=entry.kind==='subclass'?subclassOwner(draft,entry):undefined;
      if(parent)for(const old of draft.selections.filter(s=>s.entry.kind==='subclass'&&subclassOwner(draft,s.entry)?.id===parent.id))removeSelection(draft,old.id);
      const selectionId = uid(); draft.selections.push({ parentId:parent?.id,id: selectionId, entry: structuredClone(entry), quantity: 1, level: 1, equipped: false, section });
      if (entry.kind === 'class' && draft.selections.filter(s => s.entry.kind === 'class').length > 1) draft.profile.optional.multiclass = true;
      if (pin) draft.quickbar = [...(draft.quickbar || []), selectionId].slice(0, 100);
    });
    setNotice(`已填入「${entry.name}」`);
  }
  function bypassAndApply(entry: Entry) {
    if (!c || inWorkbench || rulesReadonly || readOnly) return;
    const needSources = [entry.source, ...(entry.dependencies || [])].filter(id => id && !c.profile.enabledSources.includes(id));
    if (needSources.length) editSources(draft => { draft.profile.enabledSources = [...new Set([...draft.profile.enabledSources, ...needSources])]; });
    setEditing(true);
    edit(draft => {
      if (entry.kind === 'class' && draft.selections.some(s => s.entry.kind === 'class' && s.entry.id !== entry.id)) draft.profile.optional.multiclass = true;
      if (entry.kind === 'feat') draft.profile.optional.feats = true;
      if (draft.profile.disabledEntries?.includes(entry.id)) draft.profile.disabledEntries = draft.profile.disabledEntries.filter(id => id !== entry.id);
      const effective = localSources && workspaceRef.current ? withSiteSources(draft, workspaceRef.current.siteSources, workspaceRef.current.packs) : draft;
      if (!selectionAllowed(effective, entry)) draft.profile.exceptions[entry.id] = '房规特许';
      const existing = entry.kind === 'class' ? draft.selections.find(s => s.entry.id === entry.id) : undefined;
      if (existing) { existing.level = Math.min(20, existing.level + 1); return; }
      if (['race', 'background'].includes(entry.kind)) for (const old of draft.selections.filter(s => s.entry.kind === entry.kind)) removeSelection(draft, old.id);
      if (entry.kind === 'race') draft.size = 'M';
      const parent = entry.kind === 'subclass' ? subclassOwner(draft, entry) : undefined;
      if (parent) for (const old of draft.selections.filter(s => s.entry.kind === 'subclass' && subclassOwner(draft, s.entry)?.id === parent.id)) removeSelection(draft, old.id);
      draft.selections.push({ parentId: parent?.id, id: uid(), entry: structuredClone(entry), quantity: 1, level: 1, equipped: false });
    });
    setNotice(`已放行并填入「${entry.name}」`);
  }
  async function readCards(ids:string[]):Promise<Character[]>{
    if(!inWorkbench)return ids.map(id=>{const card=workspaceRef.current?.characters.find(c=>c.id===id);if(!card)throw Error('角色已不存在');return withSiteSources(card,workspaceRef.current?.siteSources,workspaceRef.current?.packs||[]);});
    const cards:Character[]=[];
    for(const id of ids){
      if(id===wb.target?.cardId&&storedCharacter&&!wb.readFailure&&!workbenchReadError){cards.push(structuredClone(storedCharacter));continue;}
      const result=await workbenchRequest('readCard',{key:undefined,itemId:`card:${id}`});
      const card=result.document?.dnd_card_web?readCharacter(result.document.dnd_card_web).character:importOwlbear(result.document);
      cards.push(card);
    }
    return cards;
  }
  async function importTexts(texts:string[]){
    prepareImportBatch(readCharacterTransfer(texts));
  }
  function prepareImportBatch(cards:Character[]){
    if(qqRoom)throw Error('房间卡只编辑云端原卡，不能导入其他角色');
    const w=workspaceRef.current!;
    const batch=cards.map(card=>{initializeAutomation(card);hydrateImportedCasting(card,allEntries);ignoreUnfilledSheetChoices(card,allEntries);recordReviewedRoots(card);const effective=inWorkbench&&roomRules?{...card,edition:roomRules.edition,profile:roomProfile!,rulePacks:roomRules.packs}:withSiteSources(card,w.siteSources,w.packs);return {card,review:reviewImport(card,effective,c?.edition||card.edition)};});
    setPendingBatch(batch);setBatchUncertain(false);setImportError('');setModal('batchImport');
  }
  function importedContext(card:Character){
    const w=workspaceRef.current!;
    return inWorkbench&&roomRules?{...card,profile:roomProfile!,rulePacks:roomRules.packs}:withSiteSources(card,w.siteSources,w.packs);
  }
  async function importFiles(files:File[]){
    if(qqRoom)throw Error('房间卡只编辑云端原卡，不能导入其他角色');
    if(fileReadFlight.current||excelCommitFlight.current)throw Error('正在处理角色文件，请等待当前操作完成');
    fileReadFlight.current=true;setImportFilesBusy(true);setImportError('');
    try{
      const parsed=await readCharacterFiles(files);
      if(!parsed.excelIds.length){prepareImportBatch(parsed.cards);return;}
      parsed.cards.forEach(card=>initializeAutomation(card));
      stageExcel({...parsed,index:0,results:{},completed:0,uncertain:false});setModal('excelImportChoice');
    }finally{fileReadFlight.current=false;setImportFilesBusy(false);}
  }
  async function commitExcel(batch:ExcelBatch){
    if(qqRoom)throw Error('房间卡只编辑云端原卡，不能导入其他角色');
    if(excelCommitFlight.current||batch.uncertain||excelBatchRef.current!==batch)return;
    if(!writable.current||readOnly||inWorkbench&&!wb.online)throw Error('当前不可导入，请恢复编辑权限或枭熊连接');
    excelCommitFlight.current=true;setExcelImportBusy(true);setImportError('');
    try{
      const cards=batch.cards.map(card=>{const result=batch.results[card.id]||card;ignoreUnfilledSheetChoices(result,allEntries);recordReviewedRoots(result);return result;});
      if(inWorkbench){
        for(let index=batch.completed;index<cards.length;index++){
          await createRemoteCard(cards[index],index===cards.length-1);
          batch.completed=index+1;
        }
      }else{
        const prepared=await prepareImportedCards(cards);
        await queue.current;
        const w=workspaceRef.current!,next={...w,characters:[...w.characters,...prepared],activeId:prepared[0].id};
        const operation=persist(next);if(!operation)throw Error('当前标签页不可写，角色尚未导入');
        try{await operation;}catch(error){if(workspaceRef.current===next){workspaceRef.current=w;setWorkspace(w);}throw error;}
        batch.completed=cards.length;
      }
      stageExcel(undefined);setModal('');setNotice(`已导入 ${batch.completed} 张角色卡，未生成同步副本。`);
    }catch(error){
      batch.uncertain=!!(error as {uncertain?:boolean}).uncertain;
      setExcelImport({...batch});
      setImportError(`已确认导入 ${batch.completed} 张，其余已停止：${String(error)}${batch.uncertain?' 请先核对枭熊角色簿，不能重复提交。':''}`);
      throw error;
    }finally{excelCommitFlight.current=false;setExcelImportBusy(false);}
  }
  async function saveImportedSync(plan:ClassMigrationPlan){
    const batch=excelBatchRef.current;
    if(!batch||batch.uncertain)throw Error('导入流程已关闭或保存结果尚未确认');
    const original=batch.cards.find(card=>card.id===batch.excelIds[batch.index]);
    if(!original)throw Error('没有找到待同步的导入角色');
    const ready={...batch,results:{...batch.results,[original.id]:synchronizedImport(original,importedContext(original),plan,allEntries)}};
    if(batch.index+1<batch.excelIds.length){stageExcel({...ready,index:batch.index+1});return;}
    stageExcel(ready);await commitExcel(ready);
  }
  async function finishBatch(){
    if(!writable.current){setImportError('当前标签页只读，尚未导入任何角色');return;}
    if(batchBusy||batchUncertain)return;setBatchBusy(true);setImportError('');let completed=0;
    try{
      if(inWorkbench){for(const row of pendingBatch){await createRemoteCard(row.card,false);completed++;}}
      else{const cards=await prepareImportedCards(pendingBatch.map(r=>r.card));const w=workspaceRef.current!;if(!persist({...w,characters:[...w.characters,...cards]}))throw Error('当前标签页不可写，角色尚未导入');completed=pendingBatch.length;}
      setPendingBatch([]);setModal('characters');setNotice(`已导入 ${completed} 张角色卡。`);
    }catch(e){setPendingBatch(rows=>rows.slice(completed));if((e as {uncertain?:boolean}).uncertain)setBatchUncertain(true);setImportError(`已确认导入 ${completed} 张，剩余已停止：${String(e)}${(e as {uncertain?:boolean}).uncertain?' 请先在角色簿核对本次结果，不能重复提交。':''}`);}
    finally{setBatchBusy(false);}
  }
  async function removeCards(ids:string[]){return deleteFlight.current.run(async()=>{
    if(!writable.current)throw Error('当前标签页只读，不能删除角色');
    setPendingDeleteIds(ids);try{
    if(inWorkbench){const completedIds:string[]=[];let currentId='';try{for(const id of ids){currentId=id;if([...deleteUncertain.current.values()].includes(id))throw Error('这张角色卡的删除结果尚未确认，请先重新读取目录并核对；不会重复提交。');await workbenchRequest('delete',{key:undefined,itemId:`card:${id}`});completedIds.push(id);}}catch(error){const e=error as {message?:string;uncertain?:boolean;requestId?:string;diagnostic?:unknown;permissionChanged?:boolean};if(e.uncertain&&e.requestId){deleteUncertain.current.set(e.requestId,currentId);setBlockedDeleteIds([...deleteUncertain.current.values()]);}throw Object.assign(Error(`已确认删除 ${completedIds.length} 张；${e.uncertain?'当前这一张的删除结果尚未确认':'当前这一张未确认删除成功'}，其余 ${Math.max(0,ids.length-completedIds.length-1)} 张尚未执行。${e.permissionChanged?'当前权限或连接已改变，请重新读取目录核对后再操作。':e.message||'请复制诊断信息反馈。'}`),{completedIds,uncertainIds:e.uncertain?[currentId]:[],uncertain:!!e.uncertain,requestId:e.requestId,diagnostic:e.diagnostic,operation:'delete'});}}
    else{const w=workspaceRef.current!;persist({...w,...deleteLocalCharacters(w.characters,w.activeId,ids)});}
    }finally{setPendingDeleteIds([]);}
  });}
  async function createCards(names:string[],edition:Edition){
    if(!writable.current)throw Error('当前标签页只读，不能创建角色');
    const cards=names.map(name=>{const card=createLocalCharacter(edition);card.name=name;if(inWorkbench&&roomRules){card.profile=structuredClone(roomRules.profile);card.rulePacks=structuredClone(roomRules.packs);}return card;});
    if(inWorkbench){let done=0;try{for(const card of cards){await createRemoteCard(card,false);done++;}}catch(e){throw Object.assign(Error(`已创建 ${done} 张；其余已停止：${String(e)}`),{completed:done,uncertain:!!(e as {uncertain?:boolean}).uncertain});}}
    else{const w=workspaceRef.current!;persist({...w,characters:[...w.characters,...cards]});}
  }
  async function capturePages(pages:SheetPage[],options:SheetCaptureOptions){
    if(inWorkbench&&wb.target?.kind!=='character')throw Error('请先打开需要导出的五页人物角色卡');
    if(exportInProgress.current)throw Error('上一项导出尚未完成');
    exportInProgress.current=true;
    const original={page:sheetPage,editing,workbenchPage,tab,id:workspaceRef.current?.activeId};
    const result:{page:SheetPage;blob:Blob}[]=[];
    const settle=()=>new Promise<void>(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve())));
    try{setExportView(options);setEditing(false);setWorkbenchPage('sheet');setTab('sheet');for(const page of (['主要','特性','背景','法术','背包'] as SheetPage[]).filter(p=>pages.includes(p))){setSheetPage(page);await settle();if(workspaceRef.current?.activeId!==original.id)throw Error('角色已切换，已停止导出');result.push({page,blob:await (await import('../platform/sheetImage')).captureSheet(options)});}return result;}
    finally{exportInProgress.current=false;setExportView(undefined);setSheetPage(original.page);setEditing(original.editing);setWorkbenchPage(original.workbenchPage);setTab(original.tab);}
  }
  async function importFile(mode: string, file?: File, text?: string) {
    setImportError('');
    try {
      const selected = text===undefined ? file || await pickFile(mode==='character'?'.json,.xlsx':'.json') : undefined; if (text===undefined && !selected) return;
      if(mode==='character'&&selected&&/\.xlsx$/i.test(selected.name)){await importFiles([selected]);return;}
      const value = parseFile(text ?? await selected!.text()); const w = workspaceRef.current; if (!w) return;
      if (mode === 'pack') {
        const pack = validatePack(value, activePacks);
        {if(!await editSources(draft=>{draft.rulePacks=[...activePacks.filter(p=>p.id!==pack.id),pack];draft.profile.enabledSources=[...new Set([...draft.profile.enabledSources,pack.id])];}))return;}
        setNotice(`已安装「${pack.name}」${pack.version}；旧角色已选条目仍保留原快照。`);
      } else if (mode === 'profile') {
        const template = newCharacter(); template.profile = (value as { profile?: Character['profile'] })?.profile || value as Character['profile'];
        validateCharacter(template); editRules(d => { d.profile = template.profile; }); setNotice('规则配置已应用，可撤销。');
      } else {
        const imported=readCharacterTransfer([JSON.stringify(value)]);
        if(imported.length>1){await importTexts([JSON.stringify(value)]);return;}
        const character=imported[0];
        hydrateImportedCasting(character,allEntries);
        character.id = uid(); character.revision = 1; character.name += '（导入）';
        const effective=inWorkbench&&roomRules?{...character,edition:roomRules.edition,profile:roomProfile!,rulePacks:roomRules.packs}:withSiteSources(character,w.siteSources,w.packs);
        const review=reviewImport(character,effective,c?.edition||character.edition);
        if(review.editionMismatch||review.disabled.length){setPendingImport({card:character,review});setModal('importReview');return;}
        await finishImport(character);
      }
    } catch (error) { setImportError(error instanceof Error ? error.message : String(error)); }
  }
  async function saveClassCopy(plan:ClassMigrationPlan){
    if(!writable.current||readOnly||inWorkbench&&(!wb.online||!wb.target?.write))throw Error('当前角色不可写，请先恢复连接或写入权限。');
    await queue.current;
    const w=workspaceRef.current!,original=w.characters.find(card=>card.id===plan.originalId),target=wb.target;
    if(saveFailed.current||!original||original.revision!==plan.originalRevision||w.activeId!==plan.originalId||!migrationStillCurrent(plan,inWorkbench?c!:withSiteSources(original,w.siteSources,w.packs)))throw Error('角色记录、保存状态或规则已变化，请重新打开资料同步并预览。');
    const {backup,current}=cardSyncCopies(original,plan.card,undefined,allEntries);
    if(inWorkbench){
      await createRemoteCard(backup,false,false);
      const live=getWorkbench(),latest=workspaceRef.current!,card=latest.characters.find(card=>card.id===original.id);
      if(!writable.current||!card||card.revision!==original.revision||latest.activeId!==original.id||!live.online||live.target?.key!==target?.key||!live.target?.write||live.target.documentRevision!==target?.documentRevision)throw Error('同步前备份已保存；当前角色或权限已变化，未修改当前卡。请重新读取并核对。');
      const local=persist({...latest,characters:latest.characters.map(card=>card.id===original.id?current:card)});
      if(!local)throw Error('同步前备份已保存，但本机不可写；当前卡未同步。');
      await local;
      await sendCharacter(original,current,target);
      rememberCharacter(original,current);setModal('');setNotice('已保留同步前备份，并更新当前角色；角色身份与绑定保留。');return;
    }
    const next=ensureSiteSources({...w,characters:[...w.characters.map(card=>card.id===original.id?current:card),backup],activeId:original.id});
    workspaceRef.current=next;pendingSaves.current++;setSaving('保存旧卡备份并同步当前卡…');
    const operation=snapshotWriter.current!.enqueue(next,true);queue.current=operation.catch(()=>{});
    try{await operation;if(workspaceRef.current===next)restoredWorkspacePendingSave.current=false;setWorkspace(workspaceRef.current);saveFailed.current=false;setSaving('已保存到本机');rememberCharacter(original,current);setModal('');setNotice('已更新当前卡，同步前备份保留在角色簿中。');}
    catch(e){const restored=workspaceRef.current===next;if(restored){workspaceRef.current=w;setWorkspace(w);}setSaving('保存失败');saveFailed.current=!restored;throw Error(`本机同步未保存，原卡保留。${String(e)}`);}
    finally{pendingSaves.current--;}
  }
  async function finishImport(character:Character){
    initializeAutomation(character);ignoreUnfilledSheetChoices(character,allEntries);recordReviewedRoots(character);
    if(inWorkbench)await createRemoteCard(character);else{const [prepared]=await prepareImportedCards([character]);const w=workspaceRef.current!;if(!persist({...w,characters:[...w.characters,prepared],activeId:prepared.id}))throw Error('当前标签页不可写，角色尚未导入');setModal('export');}
    setPendingImport(undefined);setNotice(inWorkbench?'角色已导入枭熊角色簿。':'角色已作为新副本导入。');
  }
  async function prepareImportedCards(cards:Character[]){
    if(!currentCardViews.current)return cards;
    if(importPreparation.current)throw Error('正在准备角色卡，请等待当前导入完成');
    const controller=new AbortController();importPreparation.current=controller;
    try{
      const runtime=automationRuntime||await import('../core/automation/cardRuntime');
      for(;;){
        const views:StandaloneCardViews|undefined=currentCardViews.current;
        if(!views)throw Error('角色卡页面已关闭，尚未导入');
        try{
          const prepared:Character[]=[];
          for(const card of cards){
            setCardPreparation({completed:prepared.length,total:cards.length});
            let next=card;
            for(let pass=0;;pass++){
              await yieldCardPreparation(controller.signal);
              if(currentCardViews.current!==views)throw new CardPreparationContextChanged();
              const draft=views.reconcile(next,runtime.syncSourceSpells);
              if(!draft)break;
              if(pass>=7)throw Error('角色资料核对尚未稳定，已停止导入，请保留备份后重试');
              draft.revision=next.revision+1;draft.updatedAt=new Date().toISOString();next=draft;
            }
            prepared.push(next);
          }
          await prepareStandaloneCards(prepared,views,{signal:controller.signal,current:()=>currentCardViews.current===views,progress:(completed,total)=>setCardPreparation({completed,total})});
          if(!writable.current)throw Error('当前标签页已变为只读，角色尚未导入');
          return prepared;
        }
        catch(error){if(!(error instanceof CardPreparationContextChanged))throw error;}
      }
    }finally{if(importPreparation.current===controller)importPreparation.current=undefined;setCardPreparation(undefined);}
  }
  async function createRemoteCard(card:Character,select=true,initialize=true){
    if(initialize)initializeAutomation(card);
    if(!wb.online)throw Error('枭熊未连接，角色尚未导入。');
    if(remoteCreatePending.current)throw Error('正在创建角色，请等待当前操作完成。');
    remoteCreatePending.current=true;setCreatingCard(true);
    try{const data={...exportOwlbear(card,evaluate(card)),dnd_card_web:card};const result=await workbenchRequest('createCard',{key:undefined,itemId:undefined,data,select});if(select){chooseWorkbench(`card:${result.created.id}`);setModal('');setWorkbenchPage('sheet');setSheetPage('主要');setTab('sheet');}}finally{remoteCreatePending.current=false;setCreatingCard(false);}
  }
  async function createRemote(edition:Edition){
    if(creatingCard||!wb.online)return;
    try{const card=newCharacter(edition);if(roomRules){card.profile=structuredClone(roomRules.profile);card.rulePacks=structuredClone(roomRules.packs);}await createRemoteCard(card);}catch(e){setNotice(String(e));}
  }
  function create(edition: Edition, copy = false, automatic = false) {
    if (!workspace || !c) return; const next = copy ? structuredClone(c) : createLocalCharacter(edition); next.id = uid(); next.name = copy ? `${c.name}（副本）` : next.name; next.createdAt = next.updatedAt = new Date().toISOString(); next.revision = 1;if(automatic)next.automation=newAutomationState();
    persist({ ...workspace, characters: [...workspace.characters, next], activeId: next.id }); setModal(''); setSheetPage('主要'); setTab('sheet');
  }
  const renderSelection = (s: Selection) => <Selected key={s.id} s={s} c={c!} edit={sheetEdit} inspect={sheetInspect}/>;
  const selections = (kinds: Kind[]) => c?.selections.filter(s => kinds.includes(s.entry.kind)).map(renderSelection);
  const addButton = (kind: Kind) => <button className="sheet-add" onClick={() => browse(kind)}>＋ 查阅{KIND_LABELS[kind]}</button>;


  if (!workspace || !c || !d) return <main className="startup"><h1>{standalone?t('cardBrand'):'Full Suite'}</h1>{startupError ? <><p role="alert">本机记录读取失败：{startupError}</p><p>现有记录尚未覆盖。可以尝试恢复上一次保存。</p><button onClick={async () => { try { const backup = await restoreBackup(); if (!backup) throw new Error('没有可用备份'); acceptWorkspace(backup,true); } catch (e) { setStartupError(String(e)); } }}>读取备份</button>{localCloudViews?<StorageRecoveryControls recovered={value=>acceptWorkspace(value)} retry={async()=>{const value=await loadWorkspace(true);if(!value)throw Error('没有可读取的角色簿，请选择完整 JSON 备份。');acceptWorkspace(value);}}/>:<button onClick={() => { const next = createLocalCharacter(); workspaceRef.current = { schemaVersion: 1, characters: [next], activeId: next.id, packs: [] }; setWorkspace(workspaceRef.current); setNotice('临时工作区。第一次编辑将保存新记录；请先导出重要数据。'); }}>使用新的临时工作区</button>}</> : <p>正在打开你的角色卡…</p>}</main>;
  void historyTick;
  const cardLocked=!inWorkbench&&!qqRoom&&!!c.locked;
  const blocked = detail ? candidateReason(c, detail) : '';
  const dragDisabledReason=
     readOnly?readOnlyReason:
     cardLocked?'角色卡已上锁，点击右上角锁标解锁后可修改。':
    inWorkbench&&!wb.online?'枭熊连接已断开，请等待重连后再拖入。':
    inWorkbench&&!wb.target?.write?'当前棋子没有编辑权限，请选择可编辑的角色卡。':
    inWorkbench&&c.id.startsWith('suite:')&&wb.target&&workbenchCharacterId(wb.target)!==c.id?'选中的棋子已经切换，请等待角色资料加载完成。':
    workbenchUncertain.current.has(c.id)?'上一项修改尚未确认，请先核对枭熊数据。':undefined;
  const managerId=inWorkbench?wb.target?.cardId||'':c.id;
  const managerRows:CharacterRow[]=!['characters','export'].includes(modal)?[]:inWorkbench?wb.cards.map(row=>({id:row.id,name:row.name,cloudRoom:row.cloudRoom,player:row.player,write:row.write,locked:row.locked,inScene:row.inScene,hp:row.stats?.health,maxHp:row.stats?.['max health'],ac:row.stats?.['armor class']})):workspace.characters.map(row=>({...readCharacterRow(row,workspace.siteSources,workspace.packs),write:!workspaceReadOnly,cloudReadOnly:!!cloudAccess[row.id]}));
  return <CloudSaveProvider enabled={standalone&&!inWorkbench&&!qqRoom} disabled={workspaceReadOnly} characters={workspace.characters} receive={receiveCloudCard} backupAndReplace={backupLocalAndAdoptCloud} importCard={importCloudCard} access={rights=>setCloudAccess(old=>sameValue(old,rights)?old:rights)} readCharacter={async id=>{await queue.current;if(saveFailed.current||!writable.current)throw Error('本机保存尚未成功，云端同步已暂停。请先导出备份。');const card=workspaceRef.current?.characters.find(row=>row.id===id);if(!card)throw Error('角色已不存在');return card;}}><InteractionFeedbackProvider scope={c.id} viewKey={`${tab}:${sheetPage}:${workbenchPage}`} saveLabel={inWorkbench?(workbenchUncertain.current.has(c.id)?'待核对 · 本地修改已保留':workbenchFailed.current.has(c.id)?'同步失败 · 本地备份保留':workbenchDirty.current.has(c.id)?'正在同步至枭熊…':wb.online?'与枭熊同步':'等待枭熊重连'):saving} canUndo={!!actionHistory.undo&&!readOnly} undo={()=>undo()}><OverviewDashboardHost><SheetChoicesContext.Provider value={choicesSnapshot}><ChoiceWorkspaceContext.Provider value={choiceWorkspaceValue}><KeywordPreview readableEntry={inWorkbench?entry=>{const same=(row:Entry)=>row.id===entry.id&&row.source===entry.source&&row.packId===entry.packId&&row.edition===entry.edition;return selectedEntries.find(same)||allEntries.find(same);}:undefined} isExcluded={entry=>explicitlyExcluded(c,entry)} resolve={resolveReference} open={link} sheetPreview={entry=>library.preview(entry&&librarySourceEnabled(c,entry)?readingTarget(entry):undefined)} sheetCommit={entry=>inspect(entry)}><EntryDragProvider preservePage={!!activeChoice} editing={editing&&(!inWorkbench||!!wb.target?.write)} disabledReason={dragDisabledReason} character={c} receive={entry => add(entry)}><div className="app-shell compact-layout" data-workbench-page={inWorkbench?workbenchPage:undefined} onDragStart={event => event.preventDefault()}>
    <header className="app-header"><a className="brand" href="#" onClick={e => { e.preventDefault();setTab('sheet');if(inWorkbench)setWorkbenchPage('console'); }}><img className="brand-logo" src={standalone?'./dnd-center-icon.png':startupComplete?'./exe_icon.png':'./favicon.svg'} alt=""/><strong>{standalone?t('cardBrand'):'Full Suite'}</strong></a>
      <div className="header-tools">
 <span className="header-group header-group-account">{inWorkbench&&<WorkbenchQQAccount/>}{qqRoom&&(confirmRoomCheck?<><button className="primary icon-button" title="导出草稿并重新读取云端版本" onClick={()=>{setConfirmRoomCheck(false);void(async()=>{await queue.current;download((c.name||'角色')+'-房间草稿.json',exportCharacter(c));await archiveRoomDraft();const next=await readRoom();saveFailed.current=false;acceptWorkspace({schemaVersion:1,characters:[next.character],activeId:next.character.id,packs:next.character.rulePacks||[]});})().catch(error=>setNotice(String(error)));}}><CloudCheckIcon/><span className="label">确认核对</span></button><button className="icon-button" onClick={()=>setConfirmRoomCheck(false)}><span className="label">取消</span></button></>:<button className="icon-button" title="核对云端版本" onClick={()=>setConfirmRoomCheck(true)}><CloudCheckIcon/><span className="label">核对云端版本</span></button>)}{standalone&&<CloudSaveControl id={c.id}/>}{standalone&&<a className="suite-website-link icon-button" href="https://dnd.center/library/" target="_blank" rel="noopener noreferrer" aria-label="云端存储" title="云端存储（卡库网站）"><CloudIconGlyph/><span className="label">云端存储</span></a>}</span>
 <span className="header-group header-group-workspace">{inWorkbench&&wb.enabled.threeDragonAnte!==false&&<a className="suite-website-link icon-button" href="https://dnd.center/3-dragon/" target="_blank" rel="noopener noreferrer" aria-label={t('threeDragon')}><DiceIcon/><span className="label">{t('threeDragon')}</span></a>}{inWorkbench&&<button className="icon-button" aria-label={t('featuresToggle')} aria-pressed={workbenchPage==='features'} onClick={()=>{toggleWorkbenchPanel('features');setTab('sheet');}}><BoltIcon/><span className="label">{t('featuresToggle')}</span></button>}{inWorkbench&&<button className="icon-button" aria-label={t('settings')} aria-pressed={workbenchPage==='settings'} onClick={()=>{toggleWorkbenchPanel('settings');setTab('sheet');}}><GearIcon/><span className="label">{t('settings')}</span></button>}</span><span className="workspace-reset-slot" hidden/>
 <span className="header-group header-group-notice">{(standalone||inWorkbench)&&<button className="icon-button" aria-label={t('announcements')} onPointerEnter={()=>warmPanel(announcementPanel.preload)} onFocus={()=>warmPanel(announcementPanel.preload)} onPointerDown={()=>warmPanel(announcementPanel.preload)} onClick={openAnnouncement}><MegaphoneIcon/><span className="label">{t('announcements')}</span></button>}</span>
 <span className="header-group header-group-cards">{!qqRoom&&<button className="icon-button" aria-label={t('characters')} onClick={() => setModal('characters')}><BookIcon/><span className="label">{t('characters')}</span><span className="button-count">{inWorkbench?wb.cards.length:workspace.characters.length}</span></button>}<button className="icon-button" aria-label={t('rules')} onPointerEnter={()=>warmPanel(preloadRulesPanel)} onFocus={()=>warmPanel(preloadRulesPanel)} onPointerDown={()=>warmPanel(preloadRulesPanel)} onClick={() => setModal('rules')}><SlidersIcon/><span className="label">{t('rules')}</span></button><button className="primary icon-button" aria-label={t('transfer')} title="导入与导出" onPointerEnter={()=>warmPanel(transferPanel.preload)} onFocus={()=>warmPanel(transferPanel.preload)} onPointerDown={()=>warmPanel(transferPanel.preload)} onClick={() => setModal('export')}><TransferIcon/><span className="label">{t('transfer')}</span></button></span>
 <PaletteButton open={paletteOpen==='site'} title="网页调色盘" toggle={()=>setPaletteOpen(value=>value==='site'?undefined:'site')}/></div>
    </header>
    {inWorkbench&&<><WorkbenchBar classWarnings={roomClassWarnings} online={wb.online} target={wb.target} message={wb.message} page={workbenchPage} change={page=>{setWorkbenchPage(page);setTab('sheet');}} save={()=>{if(!wb.target||c.id!==workbenchCharacterId(wb.target)){setNotice('当前角色与选中的棋子不一致');return;}void workbenchRequest('save',{native:c,data:exportOwlbear(c,d)}).then(()=>{workbenchDirty.current.delete(c.id);setNotice('已保存角色资料到枭熊');}).catch(e=>setNotice(String(e)));}}/></>}
    {workspaceReadOnly&&!cloudRestriction && <aside className="class-compatibility-banner card-permission-banner" role="status"><p>{readOnlyReason}</p><button onClick={() => location.reload()}>重新检查</button></aside>}
    {activateUpdate && <div className="read-only-banner" role="status">网页有新版本。<button onClick={async () => { await queue.current; if (saveFailed.current) { setNotice('保存未成功，请先导出角色备份，再重新打开网页。'); return; } navigator.serviceWorker.addEventListener('controllerchange', () => location.reload(), { once: true }); activateUpdate(); }}>保存后更新</button></div>}
    <nav className="mobile-tabs" aria-label={t('workspace')}><button className={tab === 'sheet' ? 'active' : ''} onClick={() => setTab('sheet')}>{t('functionalPage')}</button><button className={tab === 'wiki' ? 'active' : ''} onClick={() => setTab('wiki')} hidden={!wikiVisible}>Wiki</button></nav>
    <main className={`workspace ${wikiVisible?'':'wiki-hidden'}`}>
      <section data-inventory-recipient={inWorkbench&&workbenchPage==='sheet'&&wb.target?wb.target.cardId?`card:${wb.target.cardId}`:`monster:${wb.target.itemId}`:undefined} className={`sheet-pane ${tab === 'sheet' ? 'mobile-active' : ''} ${editing&&(!inWorkbench||workbenchPage==='sheet'&&wb.target?.write)&&!exportView?'sheet-editing':''}`} aria-label={t('cardWorkspace')}>
        {inWorkbench&&workbenchPage==='qq'?<WorkbenchPanel panel="qq" close={()=>setWorkbenchPage(previousPanelPage.current)}/>:inWorkbench&&workbenchPage==='textEffects'?<WorkbenchPanel panel="textEffects" close={()=>setWorkbenchPage('console')}/>:inWorkbench&&workbenchPage==='music'?<MusicWorkspace close={()=>setWorkbenchPage('console')}/>:inWorkbench&&['settings','features'].includes(workbenchPage)?<WorkbenchPanel key={workbenchPage} panel="settings" section={workbenchPage==='features'?'features':undefined} close={closeWorkbenchPanel}/>:inWorkbench&&workbenchPage==='notes'&&wb.role==='GM'?<DmNotes/>:inWorkbench&&workbenchPage==='dice'?<DicePage online={wb.online} target={wb.target} rolls={wb.rolls} compose={wb.compose}/>:inWorkbench&&workbenchPage==='console'?<DMConsole navigate={setWorkbenchPage}/>:inWorkbench&&wb.readFailure?<div className="workbench-monster"><section role="alert" className="workbench-read-recovery"><h2>这张角色卡暂时无法读取</h2><p>{wb.readFailure.message}</p><p>不会自动移除角色资料或放宽 Owner 权限。可以重新读取；仍失败时请复制诊断信息反馈。</p><div className="dialog-actions"><button disabled={!wb.online||wb.loading} onClick={()=>void retryWorkbenchRead()}>{wb.loading?'正在重试…':'重试读取这张卡'}</button><button onClick={()=>setModal('characters')}>打开角色簿</button><CopyDiagnostic text={JSON.stringify(wb.readFailure.diagnostic,null,2)} label="复制诊断信息"/></div></section></div>:inWorkbench&&(!wb.target||wb.target.kind==='character'&&(!wb.document||c.id!==workbenchCharacterId(wb.target)||workbenchReadError?.key===wb.target.key))?<div className="workbench-monster">{workbenchReadError&&workbenchReadError.key===wb.target?.key?<p role="alert">{workbenchReadError?.message}。原始资料保留，请选择其他角色或重新读取角色簿。</p>:<p role="status">{wb.loading||wb.document?'读取角色资料…':'从上方选择角色卡'}</p>}</div>:inWorkbench&&(wb.target?.kind==='monster'||wb.target?.kind==='token')?<WorkbenchMonster editing={editing} setEditing={setEditing} key={wb.target.key} target={wb.target} raw={wb.document} online={wb.online} onLink={link}/>:<>
        <div className="pane-toolbar"><div><span className="eyebrow">{t('card')}</span>{!inWorkbench&&<CharacterTabs characters={workspace.characters} activeId={c.id} warnings={classWarnings} label={t('currentCharacter')} select={id=>{const current=workspaceRef.current;if(current&&id!==current.activeId&&confirmResourceDraftDiscard())persist({...current,activeId:id});}}/>}</div>
          <div className="toolbar-actions">{<button className="automation-toggle" aria-label={t('automationSettings')} aria-pressed={automationEnabled(c)} onClick={()=>setModal('automation')}><BoltIcon/>{t('automation')}<span className="label-long"> · {t(automationEnabled(c)?'on':'manual')}</span></button>}{inWorkbench&&(workbenchUncertain.current.has(c.id)||workbenchFailed.current.has(c.id))&&<button className="sync-review-button" onClick={()=>setModal('syncReview')}>{t('syncReview')}</button>}<SheetFullscreenButton/><button aria-label={t('undo')} title={t('undo')} disabled={!actionHistory.undo} onClick={() => undo()}><UndoIcon/></button><button aria-label={t('redo')} title={t('redo')} disabled={!actionHistory.redo} onClick={() => undo(true)}><RedoIcon/></button><SheetDisplayButton/><button disabled={readOnly||!automationRuntime||inWorkbench&&!wb.target?.write} className="edit-mode-toggle" aria-busy={editingRequested&&!automationRuntime&&!editingLoadError} title={editingRequested&&!automationRuntime&&!editingLoadError?'正在恢复编辑模式，当前卡面仍可查阅':undefined} role="switch" aria-checked={editing} aria-label={t('editMode')} onClick={() => setEditing(v => !v)}><span className="edit-switch-track"><i/></span>{t('editMode')}</button></div>
        </div>
        {editingLoadError&&<aside className="editing-load-error" role="alert"><p>编辑功能加载失败。检查网络后可重新加载，角色资料已保留。</p><div><button disabled={editingReloadPending} onClick={()=>void reloadSavedWorkspace()}>保存后重新加载编辑功能</button><button onClick={()=>download(`${fileName(c.name)}-角色备份.json`,exportCharacter(c))}>导出角色备份</button><details><summary>错误详情</summary><pre>{editingLoadError}</pre></details></div></aside>}
        {inWorkbench&&<WorkbenchPermissionNotice/>}{showClassReview&&<aside className="class-compatibility-banner" role="status"><p>当前角色的职业尚未关联资料库，或与当前 {c.edition} 职业规则不同。可以核对并同步；其他自定义内容不会触发此提醒。</p><button onClick={()=>setModal('classSync')}>核对并同步旧卡</button></aside>}
        <RetainedCardSheet enabled={localCloudViews&&cloudFeaturesEnabled} identity={c.id} scope={workspaceReadOnly} access={cloudAccess} members={workspace.characters} urgentVersion={[storedCharacter,sheetPage,editing,readOnly,cardLocked,language,paletteOpen,exportView,storedCharacter?.edition,editing?automationRuntime:undefined,activeChoice,choiceRoute]} version={[c,d,allEntries,sheetPage,editing,readOnly,cardLocked,language,paletteOpen,exportView,storedCharacter?.edition,editing?automationRuntime:undefined]}><SheetEditContext.Provider value={editing&&!readOnly&&!cardLocked&&(!inWorkbench||wb.online&&!!wb.target?.write)}><ValueTraceProvider c={c} d={d} enabled={editing&&!readOnly&&!cardLocked&&(!inWorkbench||!!wb.target?.write)}>{cloudAccess[c.id]&&<aside className="class-compatibility-banner card-permission-banner" role="status"><p>{cloudAccess[c.id]}</p></aside>}<PaperFrame effectsEnabled={!exportView?.hideConditions} character={c} page={sheetPage} changePage={page => {setSheetPage(page);setTab('sheet');}}>
          <div className="paper-heading"><span>DUNGEONS &amp; DRAGONS</span><span className="paper-heading-right">{storedCharacter?.edition||c.edition}{storedCharacter?.edition!==c.edition&&` · ${t('room')} ${c.edition}`}{inWorkbench&&<LocateButton/>}<PaletteButton className="card-palette-toggle" label="角色卡调色盘" controls="character-palette-drawer" title="调整当前角色卡配色" open={paletteOpen==='card'} toggle={()=>setPaletteOpen(value=>value==='card'?undefined:'card')}/>{qqRoom?<RoomCardControl flush={async()=>{await queue.current;if(saveFailed.current&&!await hasRoomDraft())throw Error('本机草稿尚未保存，请先导出备份。');}}/>:inWorkbench&&(wb.target?.cloudRoom||wb.qqAccount?.id)?<CloudRoomControl upload={async()=>{const key=wb.target?.key,account=wb.qqAccount?.id;let saved;do{saved=queue.current;await saved;}while(saved!==queue.current);if(key)await flushWorkbenchSaves(key);if(saveFailed.current||pendingSaves.current>0)throw Error('保存尚未成功，请先核对角色卡。');const latest=getWorkbench(),workspace=workspaceRef.current,native=workspace?.characters.find(row=>row.id===workspace.activeId);if(latest.target?.key!==key||latest.qqAccount?.id!==account||!native||!latest.target?.write||native.id!==c.id)throw Error('当前角色卡或编辑权限已改变，请重新打开云端设置。');return workbenchRequest('cloudUpload',{key,itemId:wb.target?.targetId||wb.target?.itemId,native,accountId:account});}}/>:standalone?<CloudCardControl id={c.id} name={c.name} locked={!!c.locked} lock={toggleCardLock} exportLocal={()=>download(`${fileName(c.name)}-本地冲突备份.json`,exportCharacter(c))}/>:<button className="card-lock" aria-label={c.locked?'解锁角色卡':'上锁角色卡'} aria-pressed={!!c.locked} disabled={!!qqRoom||inWorkbench&&(!wb.online||!wb.target?.write)} title={qqRoom?'房间卡的锁定由卡主在枭熊插件的 QQ 卡库中管理':undefined} onClick={()=>{if(inWorkbench)void workbenchRequest('lock',{locked:!c.locked}).catch(e=>setNotice(String(e)));else toggleCardLock();}}>{c.locked?<LockClosedIcon size={18}/>:<LockOpenIcon size={18}/>}</button>}</span></div>
          <RetainedSheetPages characterId={c.id} activePage={sheetPage} exporting={!!exportView} version={[c,d,allEntries,editing,readOnly,cardLocked,language,exportView,inWorkbench,wb.target?.cardId,wb.target?.cloudRoom]} renderPage={(page,dropPage)=><Suspense fallback={<PanelLoading label="正在读取角色卡…" sheet/>}>{page === '主要' ? <Overview readOnly={readOnly||cardLocked} catalog={allEntries} statusRibbon={<div className="edition-divider"><span/><strong>{t('cardTitle')}{classEditionSuffix(c)}</strong><FeaturePanel inline grouped={false} label="状态" catalog={allEntries} kinds={['condition']} c={c} rows={c.selections.filter(s => s.entry.kind === 'condition')} edit={sheetEdit} browse={() => sheetBrowse('condition')} onLink={sheetLink} receive={entry => add(entry)}/><span/></div>} addEntry={(entry, section) => add(entry, false, section)} onLink={sheetLink} c={c} d={d} edit={sheetEdit} browse={sheetBrowse} inspect={sheetInspect} renderSelection={renderSelection} openResources={() => {setEditingResource('');setModal('resources');}} openQuickbar={()=>setModal('quickbar')} openHp={()=>setModal('hp')} pinDrop={entry => add(entry, true)}/> : <ToolBoundary key={page} label={page} close={()=>{dropPage();setSheetPage('主要');}}><div className="sheet-details">
          <div className="edition-divider"><span/><strong>{t('cardTitle')}{classEditionSuffix(c)}</strong><FeaturePanel inline grouped={false} label="状态" catalog={allEntries} kinds={['condition']} c={c} rows={c.selections.filter(s => s.entry.kind === 'condition')} edit={sheetEdit} browse={() => sheetBrowse('condition')} onLink={sheetLink} receive={entry => add(entry)}/><span/></div>
          <DetailHeader openSpellAbility={()=>setModal('spellAbility')} page={page} c={c} d={d} edit={sheetEdit} browse={sheetBrowse} inspect={sheetInspect} onLink={sheetLink} add={add}/>
          {page==='特性'?<FeaturesPage entries={allEntries} c={c} d={d} edit={sheetEdit} browse={sheetBrowse} inspect={sheetInspect} onLink={sheetLink} add={add}/>:page==='背景'?<BackgroundPage c={c} d={d} edit={sheetEdit} browse={sheetBrowse} inspect={sheetInspect} onLink={sheetLink} add={add}/>:page==='法术'?<SpellsPage readOnly={readOnly||cardLocked} entries={allEntries} c={c} d={d} edit={sheetEdit} browse={sheetBrowse} inspect={sheetInspect} onLink={sheetLink} add={add}/>:inWorkbench&&!wb.target?.cloudRoom?<WorkbenchInventory id={`card:${wb.target!.cardId}`} capacity={<CarryCapacity c={c} d={d} edit={sheetEdit}/>}/>:<InventoryPage readOnly={readOnly||cardLocked} c={c} d={d} edit={sheetEdit} browse={sheetBrowse} inspect={sheetInspect} onLink={sheetLink} add={add}/>}
        </div></ToolBoundary>}</Suspense>}/>
          <footer className="paper-footer"><span>{t('cardFooter',{edition:c.edition,level:d.level||'—',revision:c.revision})}</span><span>{t('snapshotSaved')}</span></footer>
        </PaperFrame></ValueTraceProvider></SheetEditContext.Provider></RetainedCardSheet>{inWorkbench?<div className={`save-status ${saving === '保存失败' ? 'error' : ''}`} role="status"><span className="status-dot"/>{workbenchUncertain.current.has(c.id)?'待核对 · 本地修改已保留':workbenchDirty.current.has(c.id)?'正在同步至枭熊…':workbenchFailed.current.has(c.id)?'同步失败 · 已保留本地备份':wb.target?.projectionPending?'资料已保存 · 棋子显示待同步':wb.online?'与枭熊同步':'等待枭熊重连'}{workbenchUncertain.current.has(c.id)&&wb.document&&<button onClick={()=>{window.dispatchEvent(new CustomEvent('workbench-operation-reconciled',{detail:{requestId:workbenchUncertain.current.get(c.id)?.requestId}}));workbenchUncertain.current.delete(c.id);workbenchDirty.current.delete(c.id);workbenchFailed.current.delete(c.id);workbenchDocuments.current.delete(c.id);appliedWorkbench.current='';setHistoryTick(n=>n+1);setNotice('已采用枭熊当前数据；未确认的本地修改仍保留在恢复备份中。');}}>核对并采用枭熊数据</button>}{syncDiagnostic&&<CopyDiagnostic text={syncDiagnostic}/>}<span>角色资料自动保存</span></div>:<StandaloneSaveStatusBar cardId={c.id} saving={saving} syncDiagnostic={syncDiagnostic} setNotice={setNotice}/>}</>}
      </section>

      {wikiVisible&&<><WorkspaceSplitter/><section className={`wiki-pane ${tab === 'wiki' ? 'mobile-active' : ''}`} aria-label="规则资料">{wikiUi?(()=>{const {WikiLayout,WikiReaderBack,WikiEmptyPrompt,GlobalSearch,LibraryFilters,CatalogList,WikiSplitter,CustomEntryEditor,ClassNavigation,MonsterDocument,MonsterPortrait,LibraryDocument}=wikiUi;return <WikiLayout hasDetail={!!detail} readingKey={library.hover?undefined:library.navigationKey}><div className="wiki-header"><div><span className="eyebrow">规则资料</span><span className="wiki-source">5etools 中文站</span></div><div className="wiki-header-actions"><button className="custom-visibility" title="点击切换全部、非自定义和自定义资料" data-mode={customVisibility.mode} aria-pressed={customVisibility.mode!=='all'} onClick={customVisibility.cycle}>{CUSTOM_VISIBILITY_LABELS[customVisibility.mode]}</button><button title="重新检查上游资料" disabled={loading} onClick={() => load(true)}>{loading ? '加载中…' : '更新资料'}</button></div></div>
        <GlobalSearch query={query} change={setQuery} entries={libraryEntries} c={c} inspect={entry=>inspect(entry)}/>
        <nav className="category-tabs" aria-label="资料分类">{Object.entries(LIBRARY_TABS).filter(([key])=>(key!=='custom'||canAuthor)&&(key!=='monster'||monstersVisible)&&(key!=='weaponMastery'||c.edition==='2024'||editionFilter==='2024'||editionFilter==='all')).map(([key, label]) => <button key={key} className={kind === key ? 'active' : ''} onClick={() => setKind(key as keyof typeof LIBRARY_TABS)}>{label}</button>)}</nav>
        {choiceScope?.wiki&&<div className="wiki-choice-notice"><span>选择{activeChoice!.label} · 拖拽加入左侧空格</span><button onClick={()=>setTab('sheet')}>查看选择</button><button onClick={closeChoice}>退出选择</button></div>}<div className="wiki-filters"><ClearableSearch className="category-search-control" label={`${LIBRARY_TABS[kind]}分类搜索`} clearLabel="清空分类搜索" placeholder={`搜索${LIBRARY_TABS[kind]}`} value={categoryQuery} change={query=>library.patch({query})}/><select aria-label="资料版本" value={editionFilter} onChange={e => setEditionFilter(e.target.value)}><option value="character">跟随角色 · {c.edition}</option><option value="2014">2014 规则</option><option value="2024">2024 规则</option><option value="all">所有版本</option></select><LibraryFilters tab={kind} entries={categoryEntries} filters={filters} change={filters => library.patch({ filters })} names={bookNames}/>
        </div>
        <CatalogLoadStatus store={progressStore} loading={loading} entryCount={libraryEntries.length} matchedCount={filtered.length} searchStatus={searchStatus} retry={keys=>{void load(false,keys);}}/>
        <div className={`library-body ${detail||kind==='custom' ? 'has-detail' : ''}`} data-library-tab={kind}><CatalogList entries={filtered} columns={columns} kind={kind} character={c} selected={detail} inspect={entry=>inspect(entry,true,kind)} sort={sort} descending={descending} onSort={key=>library.patch({sort:key,descending:sort===key?!descending:false})} resetKey={JSON.stringify([kind,filters,editionFilter,sort,descending,categoryQuery])} loading={loading} onSettings={()=>setModal('rules')} pulse={fillPulse}/>
        <WikiSplitter/><CustomCopyDrop enabled={canAuthor&&!rulesReadonly&&!readOnly} receive={newCustomEntry}>{kind==='custom'&&canAuthor&&<><CustomEntryEditor key={`${authoringKey}:${detail?.id||'new'}`} draft={customDraft} newEntry={()=>newCustomEntry()} entry={detail?.raw._workbenchCustom?detail:undefined} busy={rulesBusy||readOnly} save={entry=>changeCustom(entry)} remove={entry=>changeCustom(entry,true)}/></>}
        {detail && <article key={`${detail.kind}:${detail.id}`} className={`entry-detail ${explicitlyExcluded(c,detail)?'entry-disabled':''} ${library.hover?'is-sheet-preview':readingFlash?'sheet-preview-committed':''} ${library.focus?'has-reading-focus':''}`} data-described-entry={detail.id} data-entry-kind={detail.kind} ref={detailPane} onScroll={e => { if(!library.hover)library.savePosition(detail.id, e.currentTarget.scrollTop); }}><div className="detail-frozen"><div className="detail-navigation"><button disabled={!library.canGoBack} onClick={library.back}>← 上一条</button><WikiReaderBack close={()=>setDetail(undefined)}/></div><div className="detail-heading">{detail.kind==='monster'&&<MonsterPortrait entry={detail}/>}<EntryBadges entry={detail}/><span className="eyebrow">{KIND_LABELS[detail.kind]} · {entryEdition(detail) === 'both' ? '通用资料' : entryEdition(detail)}</span><h1><EntryDraggable className="detail-title" entry={detail} >{uiEntryLabel(detail,language)}{detail.english !== detail.name && <small className="english-name"> {language==='en'?detail.name:detail.english}</small>}</EntryDraggable></h1><small>{detail.raw._authoredBy ? `${detail.raw._authoredBy} · ` : ''}<SourceName id={detail.source}/>{detail.page ? ` · 第 ${detail.page} 页` : ''}</small></div>{detail.kind!=='monster'&&<EntryApplyAction key={`${c.id}:${detail.id}`} entry={detail} character={c} blocked={blocked} disabledReason={dragDisabledReason} editing={editing} editReady={!!automationRuntime} enableEditing={()=>setEditing(true)} apply={()=>add(detail)} bypassApply={!inWorkbench&&!rulesReadonly&&!readOnly?()=>bypassAndApply(detail):undefined}/>}<ClassNavigation focus={library.focus} subclassesOpen={!!libraryState.subclassesOpen} onToggleSubclasses={()=>library.patch({subclassesOpen:!libraryState.subclassesOpen})} entry={detail} entries={libraryEntries} character={c} navigate={(entry,focus)=>library.navigate(entry,focus)}/></div>
          {detail.kind==='monster'?<ContentBoundary key={detail.id}><MonsterDocument entry={detail} onLink={link}/></ContentBoundary>:<><ContentBoundary key={`facts:${detail.id}`}><EntryFacts entry={detail} onLink={link}/></ContentBoundary>
          <LibraryDocument editionFilter={editionFilter} subclassesOpen={!!libraryState.subclassesOpen} preview={!!library.hover} highlight={readingFlash} focus={library.focus} character={c} entry={detail} entries={allEntries} onLink={link} inspect={inspect} collapsed={libraryState.collapsed[detail.id] || []} onCollapse={ids => library.patch({ focus:undefined, collapsed: { ...libraryState.collapsed, [detail.id]: ids } })}/></>}

          <RawDetails key={detail.id} entry={detail}/>
          <div className="detail-actions">{blocked && <p className="inline-warning">{blocked}</p>}<a href={DEFAULT_SOURCE} target="_blank" rel="noreferrer">在中文站查阅 ↗</a>
          {blocked === '此来源或规则版本未启用' && <details><summary>DM 特许</summary><input aria-label="DM 特许说明" value={exception} placeholder="原因或裁定" onChange={e => setException(e.target.value)}/><button disabled={rulesReadonly||!exception.trim()} onClick={() => editRules(draft => { draft.profile.exceptions[detail.id] = exception.trim(); })}>保存特许</button></details>}
          {c.profile.exceptions[detail.id] && <p>DM 特许：{c.profile.exceptions[detail.id]} <button disabled={rulesReadonly} onClick={() => editRules(draft => { delete draft.profile.exceptions[detail.id]; })}>撤回</button></p>}</div>
        </article>}{!detail && kind!=='custom' && <div className="reading-placeholder"><WikiEmptyPrompt/></div>}</CustomCopyDrop></div></WikiLayout>;})():<div className="wiki-loading" role="status">{wikiUiError?<><p>Wiki 加载失败，角色卡仍可编辑和保存。</p><button onClick={async()=>{await queue.current;if(saveFailed.current){setNotice('保存未成功，请先导出角色备份。');return;}location.reload();}}>保存后重新加载</button><details><summary>错误详情</summary><pre>{wikiUiError}</pre></details></>:<>角色卡已打开，正在加载 Wiki…</>}</div>}
        <footer className="wiki-footer">{inWorkbench&&<a href="https://dnd.center/card/" target="_blank" rel="noreferrer">单机版 ↗</a>}<a href={inWorkbench?'./source.zip':'https://github.com/FullPeople/DND-card-web'} target="_blank" rel="noreferrer">源码 ↗</a><a href="https://github.com/FullPeople/DND-card-web/blob/main/LICENSE" target="_blank" rel="noreferrer">非商用共享许可 ↗</a></footer>
      </section></>}
    </main>
      {paletteOpen&&<ToolBoundary key={paletteOpen==='card'?c.id:'site-palette'} label="调色盘" close={()=>setPaletteOpen(undefined)}><Suspense fallback={<span role="status" className="palette-loading">正在打开调色盘…</span>}><PaletteDrawer open close={()=>setPaletteOpen(undefined)} scope={paletteOpen} character={paletteOpen==='card'?c:undefined} edit={paletteOpen==='card'?edit:undefined} history={paletteOpen==='card'?cardPaletteHistory.current:sitePaletteHistory.current} writable={!readOnly&&(!inWorkbench||wb.online&&!!wb.target?.write)} disabledReason={readOnlyReason||(inWorkbench?wb.online?'卡主未授予当前玩家编辑这张卡的权限。':'房间连接尚未恢复，暂时无法修改角色卡配色。':undefined)}/></Suspense></ToolBoundary>}
    {standalone?<LocalDice/>:<SupporterEffect/>}{(standalone||inWorkbench)&&startupComplete&&announcement&&<ToolBoundary label="公告" close={()=>setAnnouncement(false)}><Suspense fallback={<AnnouncementLoading mode={inWorkbench?'suite':'standalone'}/>}><Announcement mode={inWorkbench?"suite":"standalone"} close={()=>{setAnnouncement(false);if(hadInitialAnnouncement&&!setupDone){rememberRulesSetup();setSetupDone(true);setEditing(true);}}}/></Suspense></ToolBoundary>}{notice&&<Toast message={notice} action={/^已(?:填入|移除|放行)/.test(notice)&&actionHistory.undo&&!readOnly&&!cardLocked?{label:'撤销最近修改',run:()=>{undo();setNotice('');}}:cardLocked&&/角色卡已上锁/.test(notice)?{label:'解锁角色卡',run:()=>{toggleCardLock();setNotice('');}}:editing&&/关闭编辑模式/.test(notice)?{label:'关闭编辑模式',run:()=>{setEditing(false);setNotice('');}}:!editing&&!readOnly&&!cardLocked&&(!inWorkbench||!!wb.target?.write)&&/开启编辑模式/.test(notice)?{label:'开启编辑模式',run:()=>{setEditing(true);setNotice('');}}:undefined} details={notice===noticeDiagnostic?.message?noticeDiagnostic.diagnostic:notice.startsWith('同步失败')?syncDiagnostic:undefined} close={()=>setNotice('')}/>}
    {modal && <Dialog icon={dialogIcons[modal]} subtitle={dialogSubtitles[modal]} title={modal==='excelImportChoice'?'Excel 导入方式':modal==='excelImportSync'?'Excel 资料同步':modal==='onboarding'?'开始使用角色卡':modal==='classSync'?'旧卡资料同步':modal==='automation'?'基础自动化':modal==='review'?'DM 审卡':modal==='batchImport'?'批量导入前核对':modal==='spellAbility'?'施法属性':modal==='syncReview'?'核对同步结果':modal==='importReview'?'导入前核对':modal==='personal'?'条目与等级':modal==='hp'?'生命值取值方式':modal === 'characters' ? '角色簿' : modal === 'rules' ? '规则与扩展' : modal === 'export' ? '导入与导出' : modal === 'adjust' ? '数值依据与人工修正' : modal === 'resources' ? editingResource?'资源配置':'仪表盘' : modal === 'quickbar' ? '整理快捷栏' : '让角色卡带你完成选择'} close={() => { if(!importPreparation.current&&!batchBusy&&!classSyncBusy&&!importFilesBusy&&!excelImportBusy&&!creatingCard&&!exportInProgress.current){if(modal==='onboarding'){completeSetup();return;}if(modal.startsWith('excelImport'))stageExcel(undefined);setModal(''); setImportError('');} }}>
      <ToolBoundary key={modal} label="编辑面板" close={()=>setModal('')}><Suspense fallback={<PanelLoading label="正在加载面板…"/>}>
      {importError && <p className="inline-error" role="alert">导入未生效：{importError}</p>}
      {cardPreparation&&<div role="status" className="card-import-preparation"><p>正在准备角色卡 {cardPreparation.completed} / {cardPreparation.total}，完成后即可切换。</p><button onClick={()=>importPreparation.current?.abort()}>取消准备</button></div>}
      {modal === 'adjust' && <><ArmorAdjustmentReview c={c} edit={edit}/><div className="adjust-form"><label>数值<select aria-label="人工修正目标" value={adjustTarget} onChange={e => setAdjustTarget(e.target.value)}>{[['hp', '生命值上限'], ['speed', '速度'], ['initiative', '先攻'], ['passive', '被动察觉'], ...Object.entries(SKILLS).map(([key, s]) => [`skill:${key}`, `${s.name}检定`]), ...ABILITIES.map(a => [`save:${a}`, `${ABILITY_LABELS[a]}豁免`])].map(([key, name]) => <option key={key} value={key}>{name}</option>)}</select></label><label>最终值<NumberInput aria-label="人工修正数值" type="number" min="-9999" max="9999" value={adjustValue} onChange={e => setAdjustValue(clamp(e.target.value, -9999, 9999))}/></label><label className="full-width">原因<input aria-label="人工修正原因" value={adjustReason} onChange={e => setAdjustReason(e.target.value)} placeholder="选填备注"/></label><button onClick={() => { const reason = adjustReason.trim() || '手动微调'; edit(draft => { draft.adjustments = [...(draft.adjustments || []).filter(a => a.target !== adjustTarget), { id: uid(), target: adjustTarget, value: adjustValue, reason }]; }); setAdjustReason(''); }}>记录修正</button></div>{(c.adjustments || []).filter(a=>a.target!=='ac').map(a => <div className="pack-row" key={a.id}><span><strong>{a.target} → {a.value}</strong><small>{a.reason}</small></span><button onClick={() => edit(draft => { draft.adjustments = draft.adjustments?.filter(x => x.id !== a.id); })}>撤回</button></div>)}<details className="calculation-trace"><summary>展开计算依据</summary>{Object.entries(d.trace).map(([key, items]) => <p key={key}><strong>{choiceLabel(key)}</strong>：{items.join('；')}</p>)}</details></>}
      {modal==='classSync'&&<CardMigration key={c.id} c={c} entries={allEntries} loading={loading} readOnly={readOnly||inWorkbench&&(!wb.online||!wb.target?.write)} save={saveClassCopy} busy={classSyncBusy} setBusy={setClassSyncBusy}/>}
      {modal==='excelImportChoice'&&excelImport&&<section className="excel-import-choice"><h3>是否同步为 5etools 资料？</h3><p>已读取 {excelImport.cards.length} 张角色，其中 {excelImport.excelIds.length} 张来自 Excel。确认后直接核对并同步，每份 Excel 只导入一张对应的角色卡。</p><ul>{excelImport.cards.filter(card=>excelImport.excelIds.includes(card.id)).map(card=><li key={card.id}><strong>{card.name}</strong> · {card.edition}</li>)}</ul><p>取消同步则按 Excel 原内容导入，作为普通自定义卡使用。</p><div className="dialog-actions"><button className="primary" disabled={excelImportBusy||excelImport.uncertain||excelImport.completed>0} onClick={()=>setModal('excelImportSync')}>同步 5etools 资料</button><button disabled={excelImportBusy||excelImport.uncertain} onClick={()=>void commitExcel(excelBatchRef.current!).catch(error=>setImportError(String(error)))}>{excelImportBusy?'正在导入…':'取消同步，导入自定义卡'}</button></div>{excelImport.uncertain&&<p role="alert">保存结果尚未确认，请先核对枭熊角色簿，避免重复导入。</p>}</section>}
      {modal==='excelImportSync'&&excelImport&&(()=>{const card=excelImport.cards.find(card=>card.id===excelImport.excelIds[excelImport.index]);return card&&<><p>正在核对 {excelImport.index+1} / {excelImport.excelIds.length}：{card.name}</p><CardMigration key={card.id} c={importedContext(card)} entries={allEntries} loading={loading} readOnly={readOnly||inWorkbench&&!wb.online} save={saveImportedSync} busy={classSyncBusy||excelImportBusy} setBusy={setClassSyncBusy} importing/></>;})()}
      {modal==='automation'&&<AutomationPanel c={c} d={d} entries={allEntries} edit={edit} copy={inWorkbench?undefined:()=>create(c.edition,true,true)} writable={!readOnly&&(!inWorkbench||!!wb.target?.write)}/>}
      {modal === 'quickbar' && <QuickbarManager c={c} edit={edit} openDashboard={()=>{setEditingResource('');setModal('resources');}}/>}
      {modal === 'resources' && (editingResource?<ResourceModuleEditor key={editingResource} c={c} id={editingResource} edit={edit} close={()=>setModal('')} disabled={readOnly||inWorkbench&&(!wb.online||!wb.target?.write)} gm={inWorkbench?wb.role==='GM':localGm()}/>:<ResourceDashboard onSave={saveDashboard} c={c} d={d} edit={edit} inspect={inspect} viewport={resourceViewport} disabled={readOnly||inWorkbench&&(!wb.online||!wb.target?.write)} gm={inWorkbench?wb.role==='GM':localGm()}/>)}
      {modal==='syncReview'&&<section><p>{workbenchUncertain.current.has(c.id)?'上一项修改尚未得到确认。本地修改已备份，核对期间不会重放未确认的操作。':'本地修改已有恢复备份，可重新读取枭熊保存的结果。'}</p><div className="dialog-actions"><button disabled={!wb.online} onClick={()=>void workbenchRequest('refreshCard',{itemId:wb.target?.targetId||(wb.target?.cardId?`card:${wb.target.cardId}`:wb.target?.itemId),key:undefined}).then(()=>setNotice('已重新读取枭熊数据。')).catch(e=>{setSyncDiagnostic(diagnosticText(e));setNotice(String(e));})}>重新核对保存结果</button><button onClick={()=>download(`${fileName(c.name)}-本地恢复.json`,exportCharacter(c))}>导出本地修改</button><CopyDiagnostic text={syncDiagnostic||diagnosticText({connection:workbenchDiagnostics()})}/></div></section>}
      {modal==='importReview'&&pendingImport&&<section><h3>{pendingImport.card.name}</h3>{pendingImport.review.editionMismatch&&<p>导入角色使用 {pendingImport.card.edition}，当前规则使用 {c.edition}。{pendingImport.review.editionChanged?'房间规则将用于计算此角色。':'导入后保留该角色自己的规则版本。'}</p>}{pendingImport.review.totalLevel!==pendingImport.review.effectiveLevel&&<p role="alert">原卡总等级 {pendingImport.review.totalLevel}，当前启用来源下的计算等级 {pendingImport.review.effectiveLevel}。职业与等级记录会保留。</p>}{pendingImport.review.disabled.length>0&&<><p>以下 {pendingImport.review.disabled.length} 项在当前规则或资料来源中未启用，保留条目但暂停效果：</p><ul className="import-conflicts">{pendingImport.review.disabled.map(s=><li key={s.id}>{s.entry.name} · <SourceName id={s.entry.source}/></li>)}</ul></>}<div className="dialog-actions"><button disabled={creatingCard||!!cardPreparation} onClick={()=>void finishImport(pendingImport.card).catch(e=>setImportError(String(e)))}>保留全部记录并导入</button><button disabled={!!cardPreparation} onClick={()=>{setPendingImport(undefined);setModal('export');}}>取消导入</button></div></section>}
      {modal==='personal' &&editing&&<PersonalEntries c={c} edit={edit}/>}
      {modal==='spellAbility'&&<SpellAbilityEditor c={c} edit={edit}/>}
      {modal==='hp'&&editing&&<HitPointEditor c={c} edit={edit}/>}
      {modal === 'characters' && !qqRoom && <><div className="dialog-actions">{inWorkbench?<button disabled={creatingCard||!wb.online} onClick={()=>void createRemote(c.edition)}>＋ 空白角色卡</button>:<><button onClick={()=>create('2024')}>＋ 2024 角色</button><button onClick={()=>create('2014')}>＋ 2014 角色</button><button onClick={()=>create(c.edition,true)}>复制当前角色</button></>}</div><CharacterManager refresh={inWorkbench?refreshWorkbenchCatalog:undefined} blockedDeleteIds={blockedDeleteIds} pendingDeleteIds={pendingDeleteIds} rows={managerRows} currentId={managerId} disabled={workspaceReadOnly||inWorkbench&&!wb.online} open={id=>{if(inWorkbench)chooseWorkbench(`card:${id}`);else persist({...workspace,activeId:id});setModal('');}} read={readCards} remove={removeCards} create={createCards} review={card=>{setReviewTarget(card);setModal('review');}}/>{inWorkbench&&<button onClick={async()=>download('本机恢复记录.json',{recoveries:await loadRecoveries(legacyRecoveryIds(wb.access))})}>导出本机恢复记录</button>}</>}
      {modal==='review'&&reviewTarget&&<CharacterReview c={reviewTarget} ruleContext={inWorkbench&&roomRules?{edition:roomRules.edition,profile:roomProfile!,rulePacks:roomRules.packs}:undefined} inspect={entry=>{setModal('');inspect(entry);}}/>}
      {modal==='batchImport'&&<section><p>已校验 {pendingBatch.length} 张。确认后创建新副本，原有角色保留。</p>{pendingBatch.map(({card,review})=><article key={card.id}><h3>{card.name} · {card.edition}</h3>{review.editionMismatch&&<p role="alert">版本不同：当前 {c.edition}，导入 {card.edition}。保留原卡版本与条目身份，房间来源限制仍生效。</p>}{review.totalLevel!==review.effectiveLevel&&<p>记录等级 {review.totalLevel}；当前来源下生效等级 {review.effectiveLevel}。</p>}{review.disabled.length>0&&<details open><summary>{review.disabled.length} 项来源或规则禁用；保留内容，暂停效果</summary><ul>{review.disabled.map(row=><li key={row.id}>{row.entry.name} · <SourceName id={row.entry.source}/></li>)}</ul></details>}</article>)}<div className="dialog-actions"><button disabled={batchBusy||batchUncertain||!pendingBatch.length} onClick={()=>void finishBatch()}>确认导入这批角色</button><button disabled={batchBusy} onClick={()=>{setPendingBatch([]);setModal('export');}}>取消</button></div></section>}
      {modal==='onboarding'&&<QuickStart key={c.id} edition={c.edition} locked={rulesReadonly} canImport={!qqRoom&&(!inWorkbench||!!wb.target?.write)} start={async edition=>{if(edition!==c.edition){if(rulesReadonly)throw Error('房间规则已改变，请重新核对版本。');if(!await editRules(draft=>{draft.edition=edition;}))throw Error('规则版本尚未保存，请重试。');}completeSetup();setSheetPage('主要');setTab('sheet');setEditing(true);}} importCard={()=>{completeSetup();setModal('export');}} settings={()=>{completeSetup();setModal('rules');}}/>}
      {modal === 'rules' && <><LibraryDisplaySettings edition={editionFilter} characterEdition={c.edition} changeEdition={setEditionFilter}/><fieldset className="rules-fieldset" disabled={rulesBusy} aria-busy={rulesBusy}>{inWorkbench&&wb.role!=='GM'?<RoomRulesSummary character={c} entries={allEntries} scope={wb.shared?.scope}/>:<>
        <section className="settings-section"><h3>自定义扩展包</h3><div className="dialog-actions"><button disabled={rulesReadonly} onClick={() => importFile('pack')}>导入扩展包</button><button onClick={() => download('我的扩展-示例.json', RULE_PACK_EXAMPLE)}>下载编写示例</button></div><JsonFileDrop kind="pack" multiple={false} disabled={rulesReadonly||rulesBusy} receive={async files=>{await importFile('pack',files[0]);}}/><input className="file-input" disabled={rulesReadonly||rulesBusy} data-testid="pack-file" type="file" accept=".json" aria-label="导入扩展包文件" onChange={e => { if (e.target.files?.[0]) importFile('pack', e.target.files[0]); e.target.value = ''; }}/>{activePacks.map(pack => <div className="pack-row" key={pack.id}><span><strong>{pack.name}</strong><small>{pack.id} · {pack.version} · {pack.entries.length} 条</small></span><button onClick={() => download(`${pack.id}-${pack.version}.json`, exportRulePack(pack))}>导出</button><button disabled={rulesReadonly} onClick={() => { const dependent = activePacks.find(p => p.requires.some(dep => dep.id === pack.id)); if (dependent) { setImportError(`「${dependent.name}」依赖这个包，请先移除依赖方。`); return; } editSources(draft=>{draft.rulePacks=activePacks.filter(p=>p.id!==pack.id);}); setNotice('已移除资料包；角色中的条目快照仍保留。可关闭其来源以暂停效果。'); }}>移除</button></div>)}</section>
        <RuleOptions c={c} edit={editRules} readOnly={rulesReadonly||!inWorkbench&&readOnly} title={inWorkbench?(wb.shared?.scope==='room'?'房间规则':'场景规则'):'当前角色的规则'}/>
        <SourceSettings c={c} entries={allEntries} edit={editSources} readOnly={rulesReadonly} changeMode={sourceDisplay.setMode}/>

        {Object.keys(c.profile.exceptions).length > 0 && <section className="settings-section"><h3>DM 特许记录</h3>{Object.entries(c.profile.exceptions).map(([id, reason]) => <p key={id}>{c.selections.find(s => s.entry.id === id)?.entry.name || allEntries.find(e => e.id === id)?.name || id}：{reason}<button disabled={rulesReadonly} onClick={() => editRules(draft => { delete draft.profile.exceptions[id]; })}>撤回</button></p>)}</section>}
      </>}</fieldset></>}      {modal === 'export' && <><div className="dialog-actions"><button disabled={!!qqRoom||loading||readOnly||inWorkbench&&!wb.target?.write} onClick={()=>setModal('classSync')}>核对当前角色资料</button></div><TransferPanel rows={managerRows} currentId={managerId} currentName={c.name} currentPage={sheetPage} read={readCards} importTexts={importTexts} importFiles={importFiles} capture={capturePages} disabled={!!qqRoom||readOnly||inWorkbench&&!wb.online||importFilesBusy||!!cardPreparation} formatSource={sourceDisplay.format}/><section className="settings-section"><h3>本机恢复</h3><input className="file-input" disabled={!!qqRoom||importFilesBusy||!!cardPreparation} data-testid="character-file" type="file" accept=".json,.xlsx" aria-label="导入角色备份文件" onChange={e=>{if(e.target.files?.[0])importFile('character',e.target.files[0]);e.target.value='';}}/><button disabled={!!qqRoom} onClick={async()=>{try{const backup=await restoreBackup();if(!backup)throw Error('没有可用备份');acceptWorkspace(backup,true);history.current.clear();setNotice('已读取上一次保存，尚未保存。继续编辑或重试编辑加载时将保存。');setModal('');}catch(e){setImportError(String(e));}}}>读取上一次保存</button></section></>}

      </Suspense></ToolBoundary>
    </Dialog>}

  </div></EntryDragProvider></KeywordPreview></ChoiceWorkspaceContext.Provider></SheetChoicesContext.Provider></OverviewDashboardHost></InteractionFeedbackProvider></CloudSaveProvider>;
}
