import fs from 'node:fs'
import assert from 'node:assert/strict'
import {chromium} from 'playwright'
const out='src-tauri/target/qa019-independent/scheduler-second',before=JSON.parse(fs.readFileSync(`${out}/windows-current-baseline.json`,'utf8')),b=await chromium.connectOverCDP('http://127.0.0.1:9239',{timeout:10000})
try{
 const p=b.contexts()[0].pages()[0],call=(command,args={})=>p.evaluate(({command,args})=>window.__TAURI_INTERNALS__.invoke(command,args),{command,args}),drive=(action,args={})=>call('native_drive',{action,...args})
 assert.deepEqual(await call('load_transactions'),before.rows);assert.deepEqual(await call('load_settings'),before.settings);assert.deepEqual(await call('load_catalog'),before.catalog);assert.deepEqual(await call('load_customers'),before.customers)
 const seed={id:'qa-windows-scheduler-r6',customer:'QA Scheduler Windows r6',date:new Date().toISOString(),status:'Dalam proses',discount:0,items:[{name:'Print QA scheduler r6',price:1000,quantity:1}],payments:[],history:[]};await call('save_transaction',{transaction:seed})
 const rows=await call('load_transactions');assert.equal(rows.length,before.rows.length+1);for(const row of before.rows)assert.deepEqual(rows.find(r=>r.id===row.id),row)
 fs.writeFileSync(`${out}/windows-r6-expected-data.json`,JSON.stringify({rows,settings:before.settings,catalog:before.catalog,customers:before.customers},null,2))
 const history=await drive('history'),clock=await p.evaluate(()=>{const d=new Date(Date.now()+4*60000);return {time:String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0'),day:d.getDay()}})
 const weekly={enabled:true,background:true,frequency:'weekly',weekday:(clock.day+1)%7,time:clock.time},w=await drive('scheduleSave',{config:weekly});assert.equal(w.background.registered,true)
 const xmlFile=before.root+'/drive-qa/background-task.xml',stamp=fs.statSync(xmlFile).mtimeMs
 const config={enabled:true,background:true,frequency:'daily',weekday:0,time:clock.time},saved=await drive('scheduleSave',{config});assert.equal(saved.background.registered,true);assert.equal(fs.statSync(xmlFile).mtimeMs,stamp)
 const again=await drive('scheduleSave',{config});assert.equal(again.background.registered,true);assert.equal(fs.statSync(xmlFile).mtimeMs,stamp)
 const result={at:new Date().toISOString(),status:'PASS_NATIVE_WINDOWS',package:'0.1.9 Windows r6',originalConfig:before.schedule.config,testConfig:config,nextAt:again.nextAt,originalDataPreserved:true,addedOnlyOneQaInvoice:seed.id,transactions:rows.length,payments:rows.reduce((n,r)=>n+r.payments.length,0),historyBeforeIds:history.files.map(f=>f.id),weeklyRegistered:true,dailyRegistered:true,repeatedSaveRegistered:true,taskDefinitionFileNotRewritten:true,manualUploadUsed:false,manualTriggerUsed:false,scope:'Native r6 status follows actual Windows exported task defaults; weekly→daily→same schedule does not recreate matching task. Natural upload pending.'}
 fs.writeFileSync(`${out}/windows-r6-setup.json`,JSON.stringify(result,null,2));console.log(JSON.stringify(result))
}finally{await b.close()}
