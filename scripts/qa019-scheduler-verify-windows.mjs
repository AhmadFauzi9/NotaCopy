import fs from 'node:fs'
import path from 'node:path'
import crypto from 'node:crypto'
import assert from 'node:assert/strict'
import {DatabaseSync} from 'node:sqlite'
import {chromium} from 'playwright'
const revision=process.argv[2]??'r4';assert.ok(['r4','r6'].includes(revision))
const out='src-tauri/target/qa019-independent/scheduler-second',read=f=>JSON.parse(fs.readFileSync(`${out}/${f}`,'utf8').replace(/^\uFEFF/,'')),before=read(revision==='r6'?'windows-r6-expected-data.json':'windows-current-baseline.json'),setup=read(revision==='r6'?'windows-r6-setup.json':'windows-setup.json'),probe=read(revision==='r6'?'windows-probe-r6-second-cycle.json':'windows-probe-second-cycle.json'),b=await chromium.connectOverCDP('http://127.0.0.1:9239',{timeout:10000})
try{
 assert.equal(probe.uiProcesses,0);assert.equal(probe.lastResult,0);assert.equal(probe.receipt.status,'verified');assert.equal(probe.manualTriggerUsed,false)
 const firstProbe=read(revision==='r6'?'windows-probe-r6-after-target.json':'windows-probe-after-target.json');assert.ok(probe.receipt.at>firstProbe.receipt.at,'Following headless receipt must advance beyond first verified invocation')
 const p=b.contexts()[0].pages()[0],call=(command,args={})=>p.evaluate(({command,args})=>window.__TAURI_INTERNALS__.invoke(command,args),{command,args}),drive=(action,args={})=>call('native_drive',{action,...args})
 const rows=await call('load_transactions');assert.deepEqual(rows,before.rows);assert.deepEqual(await call('load_settings'),before.settings);assert.deepEqual(await call('load_catalog'),before.catalog);assert.deepEqual(await call('load_customers'),before.customers)
 const history=await drive('history'),oldIds=new Set(setup.historyBeforeIds),added=history.files.filter(f=>!oldIds.has(f.id));assert.equal(added.length,1)
 const remote=added[0];assert.equal(remote.id,probe.schedule.verified.fileId)
 const download=await drive('download',{id:remote.id});assert.equal(download.verified,true)
 const bytes=fs.readFileSync(download.path),sha=crypto.createHash('sha256').update(bytes).digest('hex'),magic=Buffer.from('NOTACOPY-BACKUP\0\x01');assert.equal(sha,remote.appProperties.sha256);assert.ok(bytes.subarray(0,magic.length).equals(magic))
 const ml=bytes.readUInt32BE(magic.length),dl=Number(bytes.readBigUInt64BE(magic.length+4)),offset=magic.length+12,manifest=JSON.parse(bytes.subarray(offset,offset+ml)),dbBytes=bytes.subarray(offset+ml);assert.equal(dl,dbBytes.length);assert.equal(crypto.createHash('sha256').update(dbBytes).digest('hex'),manifest.sha256)
 const dbPath=path.resolve(out,revision==='r6'?'windows-r6-natural-snapshot.sqlite':'windows-natural-snapshot.sqlite');fs.writeFileSync(dbPath,dbBytes)
 const db=new DatabaseSync(dbPath,{readOnly:true}),integrity=db.prepare('PRAGMA integrity_check').get().integrity_check,fk=db.prepare('PRAGMA foreign_key_check').all(),transactions=db.prepare('SELECT COUNT(*) n FROM transactions').get().n,payments=db.prepare('SELECT COUNT(*) n FROM payments').get().n;db.close();assert.equal(integrity,'ok');assert.equal(fk.length,0);assert.equal(transactions,before.rows.length);assert.equal(payments,before.rows.reduce((n,r)=>n+r.payments.length,0))
 const result={at:new Date().toISOString(),status:'PASS_SCHEDULER_RUNTIME',platform:'Windows Task Scheduler',package:'0.1.9 Windows '+revision,packageSha256:revision==='r6'?'9A6FC1F812EB64A6C07139D1E2F99F5BBA5115360A9727D266763063C011A913':'C84E6ED2DCC6303EB266037C6BA5B3B37596F964B34DA09A426A371635E5CC46',target:setup.nextAt,uiClosedDuringRun:true,osTaskExitCode:probe.lastResult,receiptVerified:true,manualTriggerUsed:false,manualUploadUsed:false,newFiles:added.length,noDuplicateAfterFollowingCycle:true,remoteFileId:remote.id,remoteCreatedTime:remote.createdTime,archiveSha256:sha,archiveBytes:bytes.length,manifestSchemaVersion:manifest.schemaVersion,snapshotSha256:manifest.sha256,integrity,foreignKeyViolations:0,transactions,payments,businessDataUnchanged:true,scope:'Actual Windows scheduled headless execution with UI closed; one new Google file independently downloaded/checksummed/SQLite-checked. Not restart/offline/fault matrix.'}
 fs.writeFileSync(`${out}/${revision==='r6'?'windows-r6-runtime-verified':'windows-runtime-verified'}.json`,JSON.stringify(result,null,2));console.log(JSON.stringify(result))
}finally{await b.close()}
