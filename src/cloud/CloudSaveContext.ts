import {createContext} from 'react';
import type {CloudSession} from './api';
import type {SyncState} from './sync';
export const CloudSaveContext=createContext<{states:Record<string,SyncState>;syncMs?:(id:string)=>number|undefined;session?:CloudSession;refreshSession:()=>Promise<void>;request:(id:string)=>void;retry?:(id:string)=>Promise<void>;resolveConflict?:(id:string,mode:'backup-and-pull'|'overwrite-remote')=>Promise<void>;openSettings?:(id:string)=>void;registerSettingsOpener?:(id:string,opener:(()=>void)|undefined)=>void;beforeLogin:(id:string)=>Promise<void>;importCard?:(id:string)=>Promise<void>;focus?:(id:string)=>void;disabled:boolean}|undefined>(undefined);
