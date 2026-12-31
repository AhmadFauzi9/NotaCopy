import fs from 'node:fs'
import assert from 'node:assert/strict'
import {chromium} from 'playwright'
const out='src-tauri/target/qa019-independent/scheduler-second',before=JSON.parse(fs.readFileSync(`${out}/windows-current-baseline.json`,'utf8')),b=await chromium.connectOverCDP('http://127.0.0.1:9239',{timeout:10000})
try{
 const p=b.contexts()[0].pages()[0],call=(command,args={})=>p.evaluate(({command,args})=>window.__TAURI_INTERNALS__.invoke(command,args),{command,args})
 const saved=await call('native_drive',{action:'scheduleSave',config:before.schedule.config});assert.deepEqual(saved.config,before.schedule.config)
 const rows=await call('load_transactions');for(const row of before.rows)assert.deepEqual(rows.find(r=>r.id===row.id),row)
 assert.deepEqual(await call('load_settings'),before.settings);assert.deepEqual(await call('load_catalog'),before.catalog);assert.deepEqual(await call('load_customers'),before.customers)
 const result={at:new Date().toISOString(),originalConfigRestored:true,config:saved.config,originalTransactionsPreserved:true,settingsCatalogCustomersPreserved:true,transactions:rows.length,payments:rows.reduce((n,r)=>n+r.payments.length,0)}
 fs.writeFileSync(`${out}/windows-cleanup-${rows.length}.json`,JSON.stringify(result,null,2));console.log(JSON.stringify(result))
}finally{await b.close()}
