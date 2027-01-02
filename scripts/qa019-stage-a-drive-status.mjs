import {chromium} from 'playwright'
import fs from 'node:fs'
import assert from 'node:assert/strict'
const b=await chromium.connectOverCDP('http://127.0.0.1:9239')
try{
 const p=b.contexts()[0].pages().find(p=>p.url().includes('tauri.localhost'))
 const call=(command,args={})=>p.evaluate(({command,args})=>window.__TAURI_INTERNALS__.invoke(command,args),{command,args})
 assert.equal((await call('plugin:path|resolve_directory',{directory:13})).replaceAll('\\','/'),'C:/Users/Jipau/AppData/Roaming/id.notacopy.driveqa')
 const available=await call('native_drive',{action:'available'}),status=await call('native_drive',{action:'status'}),schedule=await call('native_drive',{action:'scheduleStatus'})
 const result={at:new Date().toISOString(),platform:'Windows',available:available.available,connected:status.connected,schedule:{enabled:schedule.config?.enabled,background:schedule.config?.background,frequency:schedule.config?.frequency,weekday:schedule.config?.weekday,time:schedule.config?.time,registered:schedule.background?.registered,nextAt:schedule.nextAt}}
 fs.writeFileSync('src-tauri/target/qa019-stage-a-r8/windows-drive-status.json',JSON.stringify(result,null,2));console.log(JSON.stringify(result))
}finally{await b.close()}
