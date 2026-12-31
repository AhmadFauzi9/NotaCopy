import fs from 'node:fs'
import assert from 'node:assert/strict'
import {connectAndroidQa} from './qa019-android-cdp.mjs'
const out='src-tauri/target/qa019-independent/scheduler-second',mode=process.argv[2]??'prepare',read=f=>JSON.parse(fs.readFileSync(f,'utf8').replace(/^\uFEFF/,'')),setup=read(`${out}/android-setup.json`)
if(mode==='prepare'){
 const probes=read(`${out}/android-probes.json`),last=probes.at(-1),minutes=(Date.parse(last.at)-Date.parse(setup.nextAt))/60000
 const naturalVerified=last.receipt?.ok&&last.receipt?.status==='verified'&&last.schedule?.verified?.at>=Date.parse(setup.at)/1000
 const r={at:new Date().toISOString(),versionCode:1013,status:naturalVerified?'NOT VERIFIED':'BLOCKED',target:setup.nextAt,lastClosedObservation:last.at,minutesAfterTarget:minutes,appProcessAlive:last.appProcessAlive,appStopped:last.appStopped,receiptBeforeReopen:last.receipt,networkConstraintsNowSatisfied:last.jobs.some(lines=>lines.some(l=>/Satisfied constraints:.*CONNECTIVITY/.test(l))),schedulerThermalThrottling:last.schedulerThermalThrottling,thermal:last.thermal,manualJobTriggerUsed:false,manualUploadUsed:false,originalConfig:setup.originalConfig,originalConfigRestored:false,summary:naturalVerified?'Receipt verified observed; remote file still requires checksum verification before PASS.':`Ditunggu ${minutes.toFixed(1)} menit lewat target dengan NotaCopy tertutup normal. Izin background membuat koneksi terpenuhi, tetapi OS terus menahan job karena thermal throttling status3. Tidak ada eksekusi/upload background yang berhasil dibuktikan.`,cleanupAppLaunchNotYetUsed:true}
 fs.writeFileSync(`${out}/android-final-result.json`,JSON.stringify(r,null,2));console.log(JSON.stringify(r))
}else{
 assert.equal(mode,'cleanup');const result=read(`${out}/android-final-result.json`),before=read('src-tauri/target/qa019-independent/android-code1013-upgrade-before.json'),managed=read('src-tauri/target/qa019-independent/android-managed-restore-code1013.json'),b=await connectAndroidQa()
 try{
  const p=b.contexts()[0].pages()[0],call=(command,args={})=>p.evaluate(({command,args})=>window.__TAURI_INTERNALS__.invoke(command,args),{command,args})
  let saved;for(let n=0;n<4;n++){try{saved=await call('native_drive',{action:'scheduleSave',config:setup.originalConfig});break}catch(error){if(!/berjalan|Tunggu/.test(String(error))||n===3)throw error;await new Promise(resolve=>setTimeout(resolve,1500))}}
  assert.deepEqual(saved.config,setup.originalConfig);assert.equal(saved.background.registered,false)
  const rows=await call('load_transactions'),settings=await call('load_settings'),catalog=await call('load_catalog'),customers=await call('load_customers'),backups=await call('list_local_backups');assert.equal(rows.length,before.transactions.length);for(const row of before.transactions)assert.deepEqual(rows.find(r=>r.id===row.id),row);assert.deepEqual(settings,before.settings);assert.deepEqual(catalog,before.catalog);assert.deepEqual(customers,before.customers)
  const expected=[...before.backups.map(b=>b.path),...managed.restoreCycles.map(r=>r.safetyBackup)];assert.ok(expected.every(path=>backups.some(b=>b.path===path)))
  result.originalConfigRestored=true;result.backgroundRegistered=false;result.all30TransactionsUnchanged=true;result.settingsCatalogCustomersUnchanged=true;result.originalNineBackupFilesPreserved=true;result.transactions=rows.length;result.payments=rows.reduce((n,r)=>n+r.payments.length,0);result.cleanupAt=new Date().toISOString();result.openedForCleanupAfterClosedObservation=true
  try{const history=await call('native_drive',{action:'history'});result.filesAddedIncludingPossibleForegroundCleanup=history.files.filter(f=>!setup.originalHistoryIds.includes(f.id)).length}catch{result.historyAfterCleanup='NOT VERIFIED'}
  fs.writeFileSync(`${out}/android-final-result.json`,JSON.stringify(result,null,2));console.log(JSON.stringify(result))
 }finally{await b.close()}
}
