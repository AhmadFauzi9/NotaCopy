import fs from 'node:fs'
import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import {connectAndroidQa} from './qa019-android-cdp.mjs'
const out='src-tauri/target/qa019-independent',b=await connectAndroidQa()
try{
 const p=b.contexts()[0].pages()[0],call=(command,args={})=>p.evaluate(({command,args})=>window.__TAURI_INTERNALS__.invoke(command,args),{command,args}),old=JSON.parse(fs.readFileSync(out+'/android-upgrade-before.json','utf8')),before13=JSON.parse(fs.readFileSync(out+'/android-code1013-upgrade-before.json','utf8'))
 const rows=await call('load_transactions'),settings=await call('load_settings'),catalog=await call('load_catalog'),customers=await call('load_customers'),backups=await call('list_local_backups'),schedule=await call('native_drive',{action:'scheduleStatus'}),drive=await call('native_drive',{action:'status'})
 for(const t of old.transactions)assert.deepEqual(rows.find(r=>r.id===t.id),t)
 for(const c of old.customers)assert.deepEqual(customers.find(r=>r.id===c.id),c)
 assert.deepEqual(settings,old.settings);assert.deepEqual(catalog,old.catalog);assert.equal(rows.length,30)
 assert.ok(before13.backups.every(o=>backups.some(n=>n.path===o.path)));assert.equal(schedule.config.enabled,false);assert.equal(schedule.background.registered,false);assert.equal(drive.connected,true)
 const version=execFileSync('C:/Users/Jipau/AppData/Local/Android/Sdk/platform-tools/adb.exe',['shell','dumpsys','package','id.notacopy.app.goal04qa'],{encoding:'utf8',timeout:10000}).match(/versionCode=(\d+)/)?.[1];assert.equal(version,'1013')
 const r={at:new Date().toISOString(),status:'PASS_PERANGKAT_ANDROID',version:'0.1.9',versionCode:1013,transactions:rows.length,paymentRecords:rows.reduce((n,t)=>n+t.payments.length,0),original25TransactionsUnchanged:true,originalCustomersUnchanged:true,settingsUnchanged:true,catalogUnchanged:true,originalBackupFilesPreserved:true,backupFiles:backups.length,driveAvailable:(await call('native_drive',{action:'available'})).available,accountConnected:true,scheduleConfig:schedule.config,backgroundRegistered:false}
 fs.writeFileSync(out+'/android-final-code1013.json',JSON.stringify(r,null,2));console.log(JSON.stringify(r))
}finally{await b.close()}
