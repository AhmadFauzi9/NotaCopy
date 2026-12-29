import {invoke} from '@tauri-apps/api/core'
import {notifyDriveChange} from './driveChanges'
export type NativeDriveStatus={configured:boolean;connected:boolean;directory?:string;email?:string|null;accountId?:string|null;authState?:'connected'|'disconnected'|'reconnect'}
export type NativeDriveFile={id:string;name:string;size?:string;createdTime?:string;verified?:boolean}
export type VerifiedNativeDownload={ticket:string;path:string;bytes:number;verified:boolean;recovered?:boolean}
export const nativeDriveBackup={
  available:()=>invoke<{available:boolean}>('native_drive',{action:'available'}),
  status:()=>invoke<NativeDriveStatus>('native_drive',{action:'status'}),
  configure:(path:string)=>invoke('native_drive',{action:'configure',path}),
  connect:async(id:string=crypto.randomUUID())=>{const status=await invoke<NativeDriveStatus>('native_drive',{action:'connect',id});notifyDriveChange({kind:'account'});return status},
  cancelConnect:(id:string)=>invoke<{cancelled:boolean}>('native_drive',{action:'cancelConnect',id}),
  disconnect:async()=>{await invoke('native_drive',{action:'disconnect'});notifyDriveChange({kind:'account'})},
  history:()=>invoke<{files:NativeDriveFile[];deviceId:string}>('native_drive',{action:'history'}),
  upload:async()=>{const result=await invoke<VerifiedNativeDownload>('native_drive',{action:'upload'});notifyDriveChange({kind:'backup'});return result},
  download:(id:string)=>invoke<VerifiedNativeDownload>('native_drive',{action:'download',id}),
  remove:(id:string)=>invoke('native_drive',{action:'trash',id,confirmed:true}),
  restore:(id:string)=>invoke('native_drive',{action:'restore',id,confirmed:true}),
  exportLocal:(path:string)=>invoke('native_drive',{action:'export',path}),
  restoreLocal:(path:string)=>invoke('native_drive',{action:'restoreLocal',path,confirmed:true}),
}
