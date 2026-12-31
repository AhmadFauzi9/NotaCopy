import fs from 'node:fs'
import assert from 'node:assert/strict'
import {connectAndroidQa} from './qa019-android-cdp.mjs'
const out='src-tauri/target/qa019-independent',b=await connectAndroidQa(),result={at:new Date().toISOString(),scope:'app-active local backup engine on QA device; NOT OS scheduler',status:'NOT VERIFIED'}
let config,call
try{
 const p=b.contexts()[0].pages()[0];call=(command,args={})=>p.evaluate(({command,args})=>window.__TAURI_INTERNALS__.invoke(command,args),{command,args})
 assert.match(await call('plugin:path|resolve_directory',{directory:13}),/id\.notacopy\.app\.goal04qa/)
 config=await call('load_backup_config');const before=await call('load_transactions'),old=await call('list_local_backups');result.oldBackupCount=old.length
 await call('save_backup_config',{config:{...config,schedule:'daily',retention:30}})
 const created=await call('run_scheduled_backup');assert.ok(created?.bytes>0);result.backup=created;result.creationStatus='PASS_PERANGKAT_ANDROID'
 const list=await call('list_local_backups');assert.ok(old.every(o=>list.some(n=>n.path===o.path)));result.oldBackupsPreserved=true
 try{result.restore=await call('restore_local_backup',{path:created.path});result.restoreStatus='PASS_PERANGKAT_ANDROID';assert.deepEqual(await call('load_transactions'),before);result.status='PASS_PERANGKAT_ANDROID'}catch(e){result.restoreStatus='FAIL';result.status='FAIL';result.error=String(e);assert.deepEqual(await call('load_transactions'),before)}
 console.log(JSON.stringify(result,null,2))
}finally{if(config&&call){await call('save_backup_config',{config});result.originalScheduleAndRetentionRestored=true}fs.writeFileSync(out+'/android-internal-backup-probe.json',JSON.stringify(result,null,2));await b.close()}
