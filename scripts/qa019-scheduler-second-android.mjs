import fs from 'node:fs'
import assert from 'node:assert/strict'
import {connectAndroidQa} from './qa019-android-cdp.mjs'
const out=process.argv[2]??'src-tauri/target/qa019-independent/scheduler-second';assert.match(out,/^src-tauri\/target\/qa019-independent\/scheduler-(second|third)$/);fs.mkdirSync(out,{recursive:true});assert.equal(fs.existsSync(out+'/android-setup.json'),false,'Do not overwrite an existing schedule checkpoint')
const b=await connectAndroidQa()
try{
 const p=b.contexts()[0].pages()[0],drive=(action,args={})=>p.evaluate(({action,args})=>window.__TAURI_INTERNALS__.invoke('native_drive',{action,...args}),{action,args})
 const before=await drive('scheduleStatus'),status=await drive('status'),history=await drive('history');assert.equal(status.connected,true);assert.equal(before.config.enabled,false)
 const clock=await p.evaluate(()=>{const d=new Date(Date.now()+5*60000);return {time:String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0'),iso:d.toISOString()}})
 const config={enabled:true,background:true,frequency:'daily',weekday:0,time:clock.time},saved=await drive('scheduleSave',{config});assert.equal(saved.background.registered,true)
 const result={at:new Date().toISOString(),versionCode:1013,originalConfig:before.config,testConfig:config,targetIsoApprox:clock.iso,nextAt:saved.nextAt,originalHistoryIds:history.files.map(f=>f.id),registered:true,status:'NOT VERIFIED',scope:'Second natural Android closed-app schedule trial; no manual upload/job trigger/new transactions'}
 fs.writeFileSync(out+'/android-setup.json',JSON.stringify(result,null,2));console.log(JSON.stringify({registered:true,targetLocal:clock.time,nextAt:saved.nextAt,historyBefore:history.files.length}))
}finally{await b.close()}
