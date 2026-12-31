import {chromium} from 'playwright'
import fs from 'node:fs'
const b=await chromium.connectOverCDP('http://127.0.0.1:9244',{timeout:10000})
try{
 const p=b.contexts()[0].pages()[0],r=await p.evaluate(async()=>{
  const call=(action)=>window.__TAURI_INTERNALS__.invoke('native_drive',{action}),status=await call('status'),schedule=await call('scheduleStatus')
  return {at:new Date().toISOString(),configured:status.configured,connected:status.connected,accountSelected:!!status.email,available:(await call('available')).available,schedule:{config:schedule.config,status:schedule.status,registered:schedule.background?.registered??null,platform:schedule.background?.platform??null}}
 });fs.writeFileSync('src-tauri/target/qa019-independent/android-drive-status-code1012.json',JSON.stringify(r,null,2));console.log(JSON.stringify(r,null,2))
}finally{await b.close()}
