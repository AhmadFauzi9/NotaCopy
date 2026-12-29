import {backupFileName} from '../domain/backupFileName'
import type {nativeDriveBackup} from './nativeDriveBackup'

/** Isolated UI example: does not use OAuth, storage, network or application data. */
export function createAndroidDrivePreview():typeof nativeDriveBackup{
 let connected=false,backups=0;let deleted=new Set<string>()
 const name=(index:number)=>backupFileName('NotaCopy','notacopy',new Date(Date.parse('2026-12-28T12:00:00Z')+index*1000))
 const requireConnection=()=>{if(!connected)throw new Error('Hubungkan Akun Google terlebih dahulu.')}
 const status=async()=>({configured:true,connected,...(connected?{email:'contoh@gmail.test'}:{})})
 return{
  available:async()=>({available:true}),status,configure:async()=>{throw new Error('Android tidak memakai JSON Desktop.')},
  connect:async()=>{connected=true;return status()},cancelConnect:async()=>({cancelled:false}),disconnect:async()=>{connected=false},
  history:async()=>{requireConnection();return{deviceId:'contoh-android',files:Array.from({length:backups},(_,i)=>({id:`contoh-${i}`,name:name(i),size:'196608',createdTime:'2026-12-28T12:00:00Z',verified:true})).filter(file=>!deleted.has(file.id))}},
  upload:async()=>{requireConnection();backups++;return{ticket:'contoh',path:'Penyimpanan aplikasi / '+name(backups-1),bytes:196608,verified:true}},
  download:async(id:string)=>{requireConnection();const index=Number(id.replace('contoh-',''));if(deleted.has(id)||!Number.isInteger(index)||index<0||index>=backups)throw new Error('Backup contoh tidak ditemukan.');return{ticket:'contoh',path:'Penyimpanan aplikasi / '+name(index),bytes:196608,verified:true}},
  remove:async(id:string)=>{requireConnection();deleted.add(id)},
  restore:async()=>{requireConnection()},exportLocal:async()=>{},restoreLocal:async()=>{},
 }
}
