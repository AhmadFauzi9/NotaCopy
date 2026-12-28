import {invoke} from '@tauri-apps/api/core'
export type NativeDriveStatus={configured:boolean;connected:boolean;directory?:string;email?:string}
export type NativeDriveFile={id:string;name:string;size?:string;createdTime?:string;verified?:boolean}
export type VerifiedNativeDownload={ticket:string;path:string;bytes:number;verified:boolean}
export const nativeDriveBackup={
  available:()=>invoke<{available:boolean}>('native_drive',{action:'available'}),
  status:()=>invoke<NativeDriveStatus>('native_drive',{action:'status'}),
  configure:(path:string)=>invoke('native_drive',{action:'configure',path}),
  connect:()=>invoke<NativeDriveStatus>('native_drive',{action:'connect'}),
  disconnect:()=>invoke('native_drive',{action:'disconnect'}),
  history:()=>invoke<{files:NativeDriveFile[];deviceId:string}>('native_drive',{action:'history'}),
  upload:()=>invoke<VerifiedNativeDownload>('native_drive',{action:'upload'}),
  download:(id:string)=>invoke<VerifiedNativeDownload>('native_drive',{action:'download',id}),
  restore:(id:string)=>invoke('native_drive',{action:'restore',id,confirmed:true}),
  exportLocal:(path:string)=>invoke('native_drive',{action:'export',path}),
  restoreLocal:(path:string)=>invoke('native_drive',{action:'restoreLocal',path,confirmed:true}),
}
