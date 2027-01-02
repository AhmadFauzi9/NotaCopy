import {chromium} from 'playwright'
import fs from 'node:fs'
import crypto from 'node:crypto'
import assert from 'node:assert/strict'
import {DatabaseSync} from 'node:sqlite'
const out='src-tauri/target/qa019-stage-a-r8',mode=process.argv[2]??'setup',hash=x=>crypto.createHash('sha256').update(typeof x==='string'?x:JSON.stringify(x)).digest('hex')
const b=await chromium.connectOverCDP('http://127.0.0.1:9239',{timeout:15000})
try{
 const p=b.contexts()[0].pages().find(p=>p.url().includes('tauri.localhost')),call=(command,args={})=>p.evaluate(({command,args})=>window.__TAURI_INTERNALS__.invoke(command,args),{command,args}),drive=(action,args={})=>call('native_drive',{action,...args})
 assert.equal((await call('plugin:path|resolve_directory',{directory:13})).replaceAll('\\','/'),'C:/Users/Jipau/AppData/Roaming/id.notacopy.driveqa')
 const business=async()=>{const result={};for(const command of ['load_transactions','load_settings','load_catalog','load_customers'])result[command]=hash(await call(command));return result}
 if(mode==='setup'){
  assert.ok(!fs.existsSync(out+'/windows-scheduler-setup.json'),'Jangan menimpa jadwal uji yang sudah dibuat')
  const status=await drive('status');assert.equal(status.connected,true)
  const before=await drive('scheduleStatus'),history=await drive('history'),target=new Date(Date.now()+4*60000)
  const config={enabled:true,background:true,frequency:'daily',weekday:0,time:String(target.getHours()).padStart(2,'0')+':'+String(target.getMinutes()).padStart(2,'0')}
  const saved=await drive('scheduleSave',{config});assert.equal(saved.background.registered,true)
  const result={at:new Date().toISOString(),originalConfig:{enabled:before.config.enabled,background:before.config.background,frequency:before.config.frequency,weekday:before.config.weekday,time:before.config.time},config,nextAt:saved.nextAt,business:await business(),historyIdHashes:history.files.map(f=>hash(f.id)),manualUpload:false,manualTrigger:false}
  fs.writeFileSync(out+'/windows-scheduler-setup.json',JSON.stringify(result,null,2));console.log(JSON.stringify({registered:true,nextAt:saved.nextAt,time:config.time,historyCount:history.files.length}))
 }else if(mode==='verify'){
  const setup=JSON.parse(fs.readFileSync(out+'/windows-scheduler-setup.json','utf8')),probe=JSON.parse(fs.readFileSync(out+'/windows-scheduler-os-probe.json','utf8').replace(/^\uFEFF/,''))
  assert.equal(probe.uiProcesses,0);assert.equal(probe.status,'verified');assert.equal(probe.lastTaskResult,0)
  assert.ok(probe.receiptAtUnix*1000>=new Date(setup.nextAt).getTime(),'Receipt berasal dari jadwal lama')
  assert.ok(new Date(probe.taskLastRun).getTime()>=new Date(setup.nextAt).getTime(),'Task belum berjalan sesudah target')
  assert.deepEqual(await business(),setup.business)
  const history=await drive('history'),added=history.files.filter(f=>!setup.historyIdHashes.includes(hash(f.id)))
  assert.equal(added.length,1,'Jumlah file baru harus satu')
  const remote=added[0],download=await drive('download',{id:remote.id});assert.equal(download.verified,true)
  const bytes=fs.readFileSync(download.path),sha=crypto.createHash('sha256').update(bytes).digest('hex'),magic=Buffer.from('NOTACOPY-BACKUP\0\x01')
  assert.equal(sha,remote.appProperties.sha256);assert.ok(bytes.subarray(0,magic.length).equals(magic))
  const ml=bytes.readUInt32BE(magic.length),dl=Number(bytes.readBigUInt64BE(magic.length+4)),offset=magic.length+12,manifest=JSON.parse(bytes.subarray(offset,offset+ml)),dbBytes=bytes.subarray(offset+ml)
  assert.equal(dl,dbBytes.length);assert.equal(crypto.createHash('sha256').update(dbBytes).digest('hex'),manifest.sha256)
  const file=out+'/windows-natural-snapshot.sqlite';fs.writeFileSync(file,dbBytes)
  const db=new DatabaseSync(file,{readOnly:true});assert.equal(db.prepare('PRAGMA integrity_check').get().integrity_check,'ok');assert.equal(db.prepare('PRAGMA foreign_key_check').all().length,0)
  const transactions=db.prepare('SELECT COUNT(*) n FROM transactions').get().n,payments=db.prepare('SELECT COUNT(*) n FROM payments').get().n;db.close()
  const restored=await drive('scheduleSave',{config:setup.originalConfig});assert.equal(restored.config.enabled,setup.originalConfig.enabled)
  const result={at:new Date().toISOString(),status:'PASS_SCHEDULER_RUNTIME',platform:'Windows Task Scheduler',revision:'r8',installedSha256:JSON.parse(fs.readFileSync(out+'/windows-install.json','utf8')).installedSha256,uiClosedDuringRun:true,manualTrigger:false,manualUpload:false,osTaskResult:0,newRemoteFiles:1,downloadVerified:true,archiveSha256:sha,sqliteSha256:manifest.sha256,integrity:'ok',foreignKeyViolations:0,transactions,payments,businessUnchanged:true,originalScheduleRestored:true}
  fs.writeFileSync(out+'/windows-scheduler-runtime.json',JSON.stringify(result,null,2));console.log(JSON.stringify(result))
 }else if(mode==='restore-config'){
  const setup=JSON.parse(fs.readFileSync(out+'/windows-scheduler-setup.json','utf8'));await drive('scheduleSave',{config:setup.originalConfig});console.log('Original QA schedule restored')
 }else throw new Error('Mode tidak dikenal')
}finally{await b.close()}
