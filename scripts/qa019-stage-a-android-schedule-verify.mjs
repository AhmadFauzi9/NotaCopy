import {connectAndroidQa} from './qa019-android-cdp.mjs'
import fs from 'node:fs'
import crypto from 'node:crypto'
import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import {DatabaseSync} from 'node:sqlite'
const out='src-tauri/target/qa019-stage-a-r8/android',setup=JSON.parse(fs.readFileSync(out+'/natural-scheduler-setup.json','utf8')),probes=JSON.parse(fs.readFileSync(out+'/android-natural-probes.json','utf8')),probe=probes.at(-1),hash=x=>crypto.createHash('sha256').update(JSON.stringify(x)).digest('hex')
assert.ok(probes.some(p=>!p.appProcessAlive&&!p.appStopped&&Date.parse(p.at)>=Date.parse(setup.at)&&Date.parse(p.at)<Date.parse(setup.nextAt)),'Tidak ada bukti proses berhenti sebelum jadwal')
const observation=JSON.parse(fs.readFileSync(out+'/activity-before-reopen.json','utf8'))
assert.equal(observation.resumedPackage,'com.miui.home');assert.ok(Date.parse(observation.at)>=Date.parse(setup.nextAt))
assert.equal(probe.appStopped,false);assert.equal(probe.receipt.status,'verified');assert.ok(probe.receipt.at*1000>=Date.parse(setup.nextAt));assert.ok(probe.schedule.verified.at*1000>=Date.parse(setup.nextAt))
const b=await connectAndroidQa()
try{
 const p=b.contexts()[0].pages()[0],call=(command,args={})=>p.evaluate(({command,args})=>window.__TAURI_INTERNALS__.invoke(command,args),{command,args}),drive=(action,args={})=>call('native_drive',{action,...args})
 assert.match(await call('plugin:path|resolve_directory',{directory:13}),/id\.notacopy\.app\.goal04qa/)
 for(const command of Object.keys(setup.business))assert.equal(hash(await call(command)),setup.business[command])
 const history=await drive('history'),added=history.files.filter(f=>!setup.historyIdHashes.includes(hash(f.id)));assert.equal(added.length,1)
 const download=await drive('download',{id:added[0].id});assert.equal(download.verified,true)
 const bytes=execFileSync('adb',['-s','0e07d48f0403','exec-out','run-as','id.notacopy.app.goal04qa','cat',download.path],{maxBuffer:30000000}),sha=crypto.createHash('sha256').update(bytes).digest('hex')
 assert.equal(sha,added[0].appProperties.sha256)
 const magic=Buffer.from('NOTACOPY-BACKUP\0\x01');assert.ok(bytes.subarray(0,magic.length).equals(magic))
 const ml=bytes.readUInt32BE(magic.length),dl=Number(bytes.readBigUInt64BE(magic.length+4)),offset=magic.length+12,manifest=JSON.parse(bytes.subarray(offset,offset+ml)),dbBytes=bytes.subarray(offset+ml)
 assert.equal(dl,dbBytes.length);assert.equal(crypto.createHash('sha256').update(dbBytes).digest('hex'),manifest.sha256)
 fs.writeFileSync(out+'/natural-scheduler-snapshot.sqlite',dbBytes)
 const db=new DatabaseSync(out+'/natural-scheduler-snapshot.sqlite',{readOnly:true});assert.equal(db.prepare('PRAGMA integrity_check').get().integrity_check,'ok');assert.equal(db.prepare('PRAGMA foreign_key_check').all().length,0);const transactions=db.prepare('SELECT COUNT(*) n FROM transactions').get().n,payments=db.prepare('SELECT COUNT(*) n FROM payments').get().n;db.close()
 await drive('scheduleSave',{config:setup.originalConfig})
 const result={at:new Date().toISOString(),status:'PASS_SCHEDULER_RUNTIME',platform:'Android WorkManager physical Redmi Note9 Android12',versionCode:1015,apkSha256:'8EBC42B4A2C9F945231C9675D55460244F4859DE3EB96EB461CD4893C1D88EED',target:setup.nextAt,receiptAtUnix:probe.receipt.at,processAbsentBeforeTarget:true,workerProcessAliveAfterRun:probe.appProcessAlive,uiResumedBeforeReopen:false,appStopped:false,manualJobTrigger:false,manualUpload:false,newRemoteFiles:1,archiveSha256:sha,sqliteSha256:manifest.sha256,integrity:'ok',foreignKeyViolations:0,transactions,payments,businessUnchanged:true,originalScheduleRestored:true}
 fs.writeFileSync(out+'/natural-scheduler-runtime.json',JSON.stringify(result,null,2));console.log(JSON.stringify(result))
}finally{await b.close()}
