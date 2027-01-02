import {connectAndroidQa} from './qa019-android-cdp.mjs'
import fs from 'node:fs'
import crypto from 'node:crypto'
import assert from 'node:assert/strict'
const out='src-tauri/target/qa019-stage-a-r8/android',b=await connectAndroidQa(),hash=x=>crypto.createHash('sha256').update(JSON.stringify(x)).digest('hex')
try{
 const p=b.contexts()[0].pages()[0],call=(command,args={})=>p.evaluate(({command,args})=>window.__TAURI_INTERNALS__.invoke(command,args),{command,args}),drive=(action,args={})=>call('native_drive',{action,...args})
 const session=await p.context().newCDPSession(p);await session.send('Emulation.clearDeviceMetricsOverride');await session.detach()
 assert.match(await call('plugin:path|resolve_directory',{directory:13}),/id\.notacopy\.app\.goal04qa/)
 assert.ok(!fs.existsSync(out+'/natural-scheduler-setup.json'),'Jadwal uji sudah dibuat')
 assert.equal((await drive('status')).connected,true)
 const before=await drive('scheduleStatus'),history=await drive('history'),business={}
 for(const command of ['load_transactions','load_catalog','load_customers','load_settings'])business[command]=hash(await call(command))
 const clock=await p.evaluate(()=>{const d=new Date(Date.now()+4*60000);return {time:String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0')}})
 const config={enabled:true,background:true,frequency:'daily',weekday:0,time:clock.time},saved=await drive('scheduleSave',{config})
 assert.equal(saved.background.registered,true)
 const result={at:new Date().toISOString(),originalConfig:before.config,config,nextAt:saved.nextAt,business,historyIdHashes:history.files.map(f=>hash(f.id)),manualTrigger:false,manualUpload:false,status:'NOT VERIFIED',scope:'Physical Android code1015 natural WorkManager setup; execution pending'}
 fs.writeFileSync(out+'/natural-scheduler-setup.json',JSON.stringify(result,null,2));console.log(JSON.stringify({registered:true,nextAt:saved.nextAt,time:clock.time}))
}finally{await b.close()}
