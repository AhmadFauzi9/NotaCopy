import fs from 'node:fs'
import assert from 'node:assert/strict'
import {chromium} from 'playwright'
const out='src-tauri/target/qa019-independent/scheduler-second',b=await chromium.connectOverCDP('http://127.0.0.1:9239',{timeout:10000})
try{
 const p=b.contexts()[0].pages()[0],call=(command,args={})=>p.evaluate(({command,args})=>window.__TAURI_INTERNALS__.invoke(command,args),{command,args})
 const root=await call('plugin:path|resolve_directory',{directory:13});assert.match(root,/Jipau.*id\.notacopy\.driveqa/i)
 const rows=await call('load_transactions'),settings=await call('load_settings'),catalog=await call('load_catalog'),customers=await call('load_customers'),available=await call('native_drive',{action:'available'}),status=await call('native_drive',{action:'status'}),schedule=await call('native_drive',{action:'scheduleStatus'})
 const baselineFile=`${out}/windows-current-baseline.json`;if(!fs.existsSync(baselineFile))fs.writeFileSync(baselineFile,JSON.stringify({at:new Date().toISOString(),root,rows,settings,catalog,customers,schedule},null,2))
 const result={at:new Date().toISOString(),version:await call('plugin:app|version'),root,transactions:rows.length,payments:rows.reduce((n,t)=>n+t.payments.length,0),driveAvailable:available.available,configured:status.configured,connected:status.connected,scheduleConfig:schedule.config,backgroundRegistered:schedule.background?.registered??false}
 fs.writeFileSync(`${out}/windows-current-status.json`,JSON.stringify(result,null,2));console.log(JSON.stringify(result))
}finally{await b.close()}
