import {invoke} from '@tauri-apps/api/core'
import {notifyDriveChange} from './driveChanges'
export type DriveScheduleConfig={enabled:boolean;background?:boolean;frequency:'daily'|'weekly';weekday:number;time:string}
export type DriveScheduleStatus={config:DriveScheduleConfig;email?:string;status:string;message:string;nextAt?:string;retryAt?:number;lastVerifiedAt?:number;attempts:number;blocked:boolean;background?:{platform:string;registered:boolean;message:string;lastRun?:{at:number;ok:boolean;status:string}}}
export type DriveScheduleAdapter={reconcile?:()=>Promise<DriveScheduleStatus>;status:()=>Promise<DriveScheduleStatus>;save:(config:DriveScheduleConfig)=>Promise<DriveScheduleStatus>;tick:()=>Promise<DriveScheduleStatus>;retry:()=>Promise<DriveScheduleStatus>}
export const driveSchedule:DriveScheduleAdapter={
 reconcile:()=>invoke('native_drive',{action:'backgroundReconcile'}),
 status:()=>invoke('native_drive',{action:'scheduleStatus'}),
 save:config=>invoke('native_drive',{action:'scheduleSave',config}),
 tick:async()=>{const status=await invoke<DriveScheduleStatus>('native_drive',{action:'scheduleTick'});notifyDriveChange({kind:'schedule',status});return status},
 retry:async()=>{const status=await invoke<DriveScheduleStatus>('native_drive',{action:'scheduleRetry'});notifyDriveChange({kind:'schedule',status});return status},
}
/** Trigger only. Native engine owns due dates, persistence, locking, retries and credentials. */
export function startDriveScheduleTriggers(adapter:DriveScheduleAdapter,onError:(message:string)=>void=()=>{}){
 let disposed=false,running=false,retryTimer:number|undefined
 const check=async()=>{if(disposed||running||document.visibilityState==='hidden')return;running=true;try{
  const status=await adapter.tick()
  if(retryTimer!==undefined)window.clearTimeout(retryTimer)
  retryTimer=undefined
  if(!disposed&&status.config.enabled&&!status.blocked&&status.retryAt&&status.retryAt*1000>Date.now()){
   // One wake-up for the persisted backoff deadline, independent of the history reload button.
   const delay=Math.max(1000,Math.min(1_800_000,status.retryAt*1000-Date.now()+100))
   retryTimer=window.setTimeout(()=>{void check()},delay)
  }
 }catch{onError('Status jadwal Drive belum dapat diperiksa. Buka Cadangan data.')}finally{running=false}}
 const resume=()=>{void check()}
 const timer=window.setInterval(resume,60_000)
 window.addEventListener('focus',resume);window.addEventListener('online',resume);document.addEventListener('visibilitychange',resume)
 if(adapter.reconcile)void adapter.reconcile().then(resume).catch(()=>onError('Pekerjaan background belum dapat didaftarkan. Buka Cadangan data dan simpan jadwal.'));else resume()
 return()=>{disposed=true;window.clearInterval(timer);if(retryTimer!==undefined)window.clearTimeout(retryTimer);window.removeEventListener('focus',resume);window.removeEventListener('online',resume);document.removeEventListener('visibilitychange',resume)}
}
