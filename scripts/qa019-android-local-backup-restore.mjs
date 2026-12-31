import fs from 'node:fs'
import assert from 'node:assert/strict'
import {connectAndroidQa} from './qa019-android-cdp.mjs'
const out='src-tauri/target/qa019-independent',b=await connectAndroidQa(),result={at:new Date().toISOString(),status:'NOT VERIFIED',scope:'physical Android native local export + restore merge; user grants new QA document through system Save dialog'}
try{
 const p=b.contexts()[0].pages()[0],call=(command,args={})=>p.evaluate(({command,args})=>window.__TAURI_INTERNALS__.invoke(command,args),{command,args})
 assert.match(await call('plugin:path|resolve_directory',{directory:13}),/id\.notacopy\.app\.goal04qa/)
 const before=await call('load_transactions'),oldBackups=await call('list_local_backups');result.transactionsBefore=before.length;result.oldBackupCount=oldBackups.length
 fs.writeFileSync(out+'/android-local-backup-restore.json',JSON.stringify(result,null,2))
 const uri=await call('plugin:dialog|save',{options:{title:'Simpan backup pengujian NotaCopy QA',defaultPath:'NotaCopy-QA-code1012-'+Date.now()+'.sqlite',filters:[{name:'Cadangan NotaCopy',extensions:['sqlite']}]}})
 if(!uri){result.status='SKIPPED';result.reason='Dialog simpan dibatalkan';console.log('SKIPPED save dialog cancelled')}
 else{
  assert.match(uri,/^content:\/\//);result.documentUri=uri
  result.backup=await call('create_local_backup',{path:uri});assert.ok(result.backup.bytes>0)
  fs.writeFileSync(out+'/android-local-backup-restore.json',JSON.stringify(result,null,2))
  result.restore=await call('restore_local_backup',{path:uri});assert.equal(result.restore.restored,true)
  const after=await call('load_transactions'),newBackups=await call('list_local_backups');assert.deepEqual(after,before)
  assert.ok(oldBackups.every(old=>newBackups.some(n=>n.path===old.path)),'Backup lama harus tetap tersedia')
  result.status='PASS_PERANGKAT_ANDROID';result.transactionsAfter=after.length;result.paymentRecords=after.reduce((n,t)=>n+t.payments.length,0);result.newBackupCount=newBackups.length;result.originalBackupPathsPreserved=true;result.restoreMergeIdentical=true
  console.log(JSON.stringify({status:result.status,bytes:result.backup.bytes,transactions:after.length,payments:result.paymentRecords,oldBackupsPreserved:true}))
 }
}catch(e){result.status='FAIL';result.error=String(e);throw e}finally{fs.writeFileSync(out+'/android-local-backup-restore.json',JSON.stringify(result,null,2));await b.close()}
