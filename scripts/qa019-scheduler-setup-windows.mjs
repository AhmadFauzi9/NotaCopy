import fs from 'node:fs'
import assert from 'node:assert/strict'
import {chromium} from 'playwright'
const out='src-tauri/target/qa019-independent/scheduler-second',b=await chromium.connectOverCDP('http://127.0.0.1:9239',{timeout:10000})
try{
 const p=b.contexts()[0].pages()[0],drive=(action,args={})=>p.evaluate(({action,args})=>window.__TAURI_INTERNALS__.invoke('native_drive',{action,...args}),{action,args})
 const before=await drive('scheduleStatus'),status=await drive('status'),history=await drive('history');assert.equal(status.connected,true);assert.equal(before.config.enabled,false)
 const clock=await p.evaluate(()=>{const d=new Date(Date.now()+4*60000);return {time:String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0'),iso:d.toISOString()}})
 const testConfig={enabled:true,background:true,frequency:'daily',weekday:0,time:clock.time},saved=await drive('scheduleSave',{config:testConfig});assert.equal(saved.background.registered,true)
 const result={at:new Date().toISOString(),version:'0.1.9 Windows r4',originalConfig:before.config,testConfig,nextAt:saved.nextAt,targetIsoApprox:clock.iso,registered:true,historyBeforeIds:history.files.map(f=>f.id),status:'NOT VERIFIED',manualUploadUsed:false,scope:'Natural Task Scheduler trial using existing user-approved Windows QA profile/account; UI will close before target'}
 fs.writeFileSync(`${out}/windows-setup.json`,JSON.stringify(result,null,2));console.log(JSON.stringify({registered:true,target:clock.time,nextAt:saved.nextAt,historyBefore:history.files.length}))
}finally{await b.close()}
