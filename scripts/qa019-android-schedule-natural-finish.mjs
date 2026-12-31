import fs from 'node:fs'
import assert from 'node:assert/strict'
import {connectAndroidQa} from './qa019-android-cdp.mjs'
const out='src-tauri/target/qa019-independent',setup=JSON.parse(fs.readFileSync(out+'/android-natural-schedule-setup.json','utf8')),probes=JSON.parse(fs.readFileSync(out+'/android-natural-probes.json','utf8')),last=probes.at(-1)
const result={at:new Date().toISOString(),status:'BLOCKED',scope:'natural WorkManager runtime attempt on physical Android; not forced; OS background connectivity rejected',target:setup.nextAt,lastPreReopenObservation:last.at,minutesAfterTarget:(Date.parse(last.at)-Date.parse(setup.nextAt))/60000,preReopenReceipt:last.receipt,preReopenStatus:last.schedule.status,preReopenAppProcessAlive:last.appProcessAlive,preReopenStopped:last.appStopped,networkPolicy:'UID10405 REJECT_ALL; wake CONNECTIVITY unsatisfied',manualTriggerUsed:false,originalConfig:setup.originalConfig,reopeningForCleanupAt:new Date().toISOString()}
fs.writeFileSync(out+'/android-natural-runtime-result.json',JSON.stringify(result,null,2))
const b=await connectAndroidQa()
try{
 const p=b.contexts()[0].pages()[0],drive=(action,config)=>p.evaluate(({action,config})=>window.__TAURI_INTERNALS__.invoke('native_drive',{action,...(config?{config}:{})}),{action,config})
 const saved=await drive('scheduleSave',setup.originalConfig);assert.deepEqual(saved.config,setup.originalConfig);assert.equal(saved.background.registered,false)
 result.originalConfigRestored=true;result.backgroundRegistered=false;result.cleanupAt=new Date().toISOString();fs.writeFileSync(out+'/android-natural-runtime-result.json',JSON.stringify(result,null,2));console.log(JSON.stringify({status:result.status,minutesAfterTarget:result.minutesAfterTarget,originalConfigRestored:true,backgroundRegistered:false}))
}finally{await b.close()}
