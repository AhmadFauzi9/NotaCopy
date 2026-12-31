import fs from 'node:fs'
import assert from 'node:assert/strict'
import {chromium} from 'playwright'
const out='src-tauri/target/qa019-independent',b=await chromium.connectOverCDP('http://127.0.0.1:9244',{timeout:10000})
try{
 const p=b.contexts()[0].pages()[0],call=(command,args={})=>p.evaluate(({command,args})=>window.__TAURI_INTERNALS__.invoke(command,args),{command,args}),drive=(action,args={})=>call('native_drive',{action,...args})
 assert.match(await call('plugin:path|resolve_directory',{directory:13}),/id\.notacopy\.app\.goal04qa/)
 const before=await drive('scheduleStatus'),historyBefore=await drive('history'),date=new Date().toISOString()
 const id=await call('save_transaction',{transaction:{id:'qa-android-natural-scheduler-1012',customer:'QA Scheduler Android',date,status:'Dalam proses',discount:0,items:[{name:'Print QA scheduler',price:1000,quantity:1}],payments:[],history:[{id:'qa-android-natural-created',date,type:'dibuat',description:'Data baru untuk membuktikan snapshot scheduler alami'}]}})
 const clock=await p.evaluate(()=>{const d=new Date(Date.now()+3*60000);return {time:String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0'),weekday:d.getDay(),iso:d.toISOString(),now:new Date().toISOString()}})
 const weekly={enabled:true,background:true,frequency:'weekly',weekday:(clock.weekday+1)%7,time:clock.time},w=await drive('scheduleSave',{config:weekly});assert.equal(w.background.registered,true)
 const config={enabled:true,background:true,frequency:'daily',weekday:0,time:clock.time},saved=await drive('scheduleSave',{config});assert.equal(saved.background.registered,true)
 const result={at:new Date().toISOString(),status:'PASS_PERANGKAT_ANDROID',scope:'registration and schedule changes; natural execution pending; no forced job run',originalConfig:before.config,testConfig:config,targetLocalTime:clock.time,targetIsoApprox:clock.iso,nextAt:saved.nextAt,registered:true,weeklyRegistrationVerified:w.background.registered,newInvoiceId:id,historyBeforeIds:historyBefore.files.map(f=>f.id)}
 fs.writeFileSync(out+'/android-natural-schedule-setup.json',JSON.stringify(result,null,2));console.log(JSON.stringify({registered:true,targetLocalTime:clock.time,nextAt:saved.nextAt,newInvoiceId:id}))
}finally{await b.close()}
