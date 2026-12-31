import {chromium} from 'playwright'
import fs from 'node:fs'
import assert from 'node:assert/strict'
const b=await chromium.connectOverCDP('http://127.0.0.1:9239'),out='src-tauri/target/qa019-independent'
try{
 const p=b.contexts()[0].pages()[0],call=(command,args={})=>p.evaluate(({command,args})=>window.__TAURI_INTERNALS__.invoke(command,args),{command,args})
 assert.match(await call('plugin:path|resolve_directory',{directory:13}),/\\NotaCopyQA019\\/)
 const action=(action,config)=>call('native_drive',{action,...(config?{config}:{})}),before=await action('scheduleStatus'),checks=[]
 assert.equal(before.config.enabled,false)
 for(const config of [{enabled:false,background:false,frequency:'weekly',weekday:5,time:'08:30'},{enabled:false,background:false,frequency:'daily',weekday:0,time:'21:00'}]){
  const r=await action('scheduleSave',config);assert.deepEqual(r.config,config);assert.equal(r.status,'disabled');checks.push({scenario:'save-disabled-'+config.frequency,status:'PASS_NATIVE_WINDOWS',background:r.background})
 }
 for(const config of [{enabled:false,background:false,frequency:'invalid',weekday:0,time:'21:00'},{enabled:false,background:false,frequency:'daily',weekday:0,time:'29:99'}]){await assert.rejects(()=>action('scheduleSave',config));checks.push({scenario:'reject-invalid-schedule',status:'PASS_NATIVE_WINDOWS'})}
 await action('scheduleSave',before.config)
 const after=await action('scheduleStatus');assert.deepEqual(after.config,before.config);assert.equal(after.status,'disabled')
 fs.writeFileSync(out+'/windows-native-schedule-safety.json',JSON.stringify({at:new Date().toISOString(),scope:'native installed r4 disabled config + validation; NOT scheduled upload/Google/runtime enabled task',before,after,checks},null,2))
 console.log('PASS native schedule:disabled daily/weekly save, invalid config rejected; original disabled config restored')
}finally{await b.close()}
