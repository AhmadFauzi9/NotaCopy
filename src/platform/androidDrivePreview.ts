import {backupFileName} from '../domain/backupFileName'
import type {nativeDriveBackup} from './nativeDriveBackup'

/** Isolated UI example: does not use OAuth, storage, network or application data. */
export function createAndroidDrivePreview():typeof nativeDriveBackup{
 let connected=false,backups=0
 const requireConnection=()=>{if(!connected)throw new Error('Hubungkan Akun Google terlebih dahulu.')}
 const status=async()=>({configured:true,connected,...(connected?{email:'contoh@gmail.test'}:{})})
 return{
  available:async()=>({available:true}),status,configure:async()=>{throw new Error('Android tidak memakai JSON Desktop.')},
  connect:async()=>{connected=true;return status()},disconnect:async()=>{connected=false},
  history:async()=>{requireConnection();return{deviceId:'contoh-android',files:Array.from({length:backups},(_,i)=>({id:`contoh-${i}`,name:backupFileName('NotaCopy-QA','notacopy',new Date('2026-12-28T12:00:00Z'),`contoh-${i+1}`),size:'196608',createdTime:'2026-12-28T12:00:00Z',verified:true}))}},
  upload:async()=>{requireConnection();backups++;return{ticket:'contoh',path:'Penyimpanan aplikasi / contoh.notacopy',bytes:196608,verified:true}},
  download:async()=>{requireConnection();return{ticket:'contoh',path:'Penyimpanan aplikasi / contoh.notacopy',bytes:196608,verified:true}},
  restore:async()=>{requireConnection()},exportLocal:async()=>{},restoreLocal:async()=>{},
 }
}
