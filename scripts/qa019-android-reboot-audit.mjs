import fs from 'node:fs'
import assert from 'node:assert/strict'
import {connectAndroidQa} from './qa019-android-cdp.mjs'
const mode=process.argv[2]??'before',out='src-tauri/target/qa019-independent/scheduler-third';assert.ok(['before','after'].includes(mode));fs.mkdirSync(out,{recursive:true});let b
for(let attempt=0;attempt<5;attempt++){try{b=await connectAndroidQa();break}catch(error){if(attempt===4)throw error;await new Promise(resolve=>setTimeout(resolve,2000))}}
try{
 const p=b.contexts()[0].pages()[0],call=(command,args={})=>p.evaluate(({command,args})=>window.__TAURI_INTERNALS__.invoke(command,args),{command,args}),s=await call('native_drive',{action:'scheduleStatus'})
 const data={transactions:await call('load_transactions'),settings:await call('load_settings'),catalog:await call('load_catalog'),customers:await call('load_customers'),backups:await call('list_local_backups'),scheduleConfig:s.config};assert.equal(s.config.enabled,false);assert.equal(s.background.registered,false)
 const file=`${out}/android-${mode}-reboot.json`;let comparisonBasis='Immediate before-reboot canonical snapshot'
 if(mode==='before')assert.equal(fs.existsSync(file),false,'Do not overwrite pre-reboot baseline')
 else if(fs.existsSync(`${out}/android-before-reboot.json`))assert.deepEqual(data,JSON.parse(fs.readFileSync(`${out}/android-before-reboot.json`,'utf8')))
 else{
  const known=JSON.parse(fs.readFileSync('src-tauri/target/qa019-independent/android-code1013-upgrade-before.json','utf8')),managed=JSON.parse(fs.readFileSync('src-tauri/target/qa019-independent/android-managed-restore-code1013.json','utf8'))
  assert.equal(data.transactions.length,known.transactions.length);for(const row of known.transactions)assert.deepEqual(data.transactions.find(r=>r.id===row.id),row);assert.deepEqual(data.settings,known.settings);assert.deepEqual(data.catalog,known.catalog);assert.deepEqual(data.customers,known.customers)
  const expected=[...known.backups.map(b=>b.path),...managed.restoreCycles.map(r=>r.safetyBackup)];assert.ok(expected.every(path=>data.backups.some(b=>b.path===path)))
  comparisonBasis='Known canonical code1013 baseline, also confirmed unchanged at11:51; immediate pre-reboot audit unavailable because USB disconnected before command execution'
 }
 fs.writeFileSync(file,JSON.stringify(data,null,2));const result={at:new Date().toISOString(),mode,transactions:data.transactions.length,payments:data.transactions.reduce((n,r)=>n+r.payments.length,0),backups:data.backups.length,scheduleEnabled:false,registered:false,dataIdentical:mode==='after',comparisonBasis};fs.writeFileSync(`${out}/android-reboot-data-result.json`,JSON.stringify(result,null,2));console.log(JSON.stringify(result))
}finally{await b.close()}
