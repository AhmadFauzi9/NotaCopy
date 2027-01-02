import {connectAndroidQa} from './qa019-android-cdp.mjs'
import fs from 'node:fs'
import assert from 'node:assert/strict'
import crypto from 'node:crypto'
import {spawnSync} from 'node:child_process'
import {DatabaseSync} from 'node:sqlite'
const out='src-tauri/target/qa019-stage-a-r8/android',b=await connectAndroidQa(),hash=x=>crypto.createHash('sha256').update(JSON.stringify(x)).digest('hex')
let call,config
try{
 const p=b.contexts()[0].pages()[0];call=(command,args={})=>p.evaluate(({command,args})=>window.__TAURI_INTERNALS__.invoke(command,args),{command,args})
 assert.match(await call('plugin:path|resolve_directory',{directory:13}),/id\.notacopy\.app\.goal04qa/)
 config=await call('load_backup_config')
 const beforeHash=hash(await call('load_transactions')),old=await call('list_local_backups')
 assert.ok(config.directory,'Folder backup Android belum diinisialisasi')
 await call('save_backup_config',{config:{...config,schedule:'daily',retention:30}})
 const attempts=await Promise.all([call('run_scheduled_backup'),call('run_scheduled_backup'),call('run_scheduled_backup')])
 assert.ok(attempts.filter(Boolean).length<=1,'Satu jadwal membuat lebih dari satu file')
 assert.equal(await call('run_scheduled_backup'),null,'Pemeriksaan ulang membuat backup lagi')
 const list=await call('list_local_backups'),added=list.filter(x=>!old.some(o=>o.path===x.path))
 assert.ok(added.length<=1);assert.ok(old.every(o=>list.some(x=>x.path===o.path)),'Backup lama hilang')
 const selected=added[0]??list.find(x=>x.automatic&&x.valid)
 assert.ok(selected?.valid,'Tidak ada backup terjadwal valid untuk diuji')
 assert.ok(selected.path.startsWith('/data/user/0/id.notacopy.app.goal04qa/backups/'))
 const read=file=>{const r=spawnSync('adb',['-s','0e07d48f0403','exec-out','run-as','id.notacopy.app.goal04qa','cat',file],{windowsHide:true,maxBuffer:20000000});assert.equal(r.status,0);return r.stdout}
 const bytes=read(selected.path),manifest=JSON.parse(read(selected.path.replace(/\.sqlite$/,'.notacopy.json')).toString('utf8'))
 assert.equal(crypto.createHash('sha256').update(bytes).digest('hex'),manifest.sha256)
 const snapshot=out+'/local-scheduled-snapshot.sqlite';fs.writeFileSync(snapshot,bytes)
 const db=new DatabaseSync(snapshot,{readOnly:true});assert.equal(db.prepare('PRAGMA integrity_check').get().integrity_check,'ok');assert.equal(db.prepare('PRAGMA foreign_key_check').all().length,0);db.close()
 const result={at:new Date().toISOString(),status:'PASS_PERANGKAT_ANDROID',scope:'Physical Android local schedule engine over native IPC; not WorkManager OS wake-up',concurrentCalls:3,repeatedCallsDoNotDuplicate:true,newScheduledFiles:added.length,existingBackupCount:old.length,oldBackupsPreserved:true,backupSha256:manifest.sha256,integrity:'ok',restoreCycles:[]}
 for(let i=0;i<5;i++){
  const restored=await call('restore_local_backup',{path:selected.path});assert.equal(restored.restored,true)
  assert.equal(hash(await call('load_transactions')),beforeHash,'Restore mengubah/menggandakan transaksi')
  result.restoreCycles.push({cycle:i+1,status:'PASS_PERANGKAT_ANDROID',transactionHashUnchanged:true})
  fs.writeFileSync(out+'/local-backup-and-restore.json',JSON.stringify(result,null,2))
 }
 console.log(JSON.stringify({status:result.status,newScheduledFiles:added.length,duplicateFiles:0,oldBackupsPreserved:true,restoreCycles:5}))
}finally{
 if(config&&call)await call('save_backup_config',{config})
 await b.close()
}
