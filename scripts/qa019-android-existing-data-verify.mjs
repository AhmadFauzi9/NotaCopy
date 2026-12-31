import fs from 'node:fs'
import assert from 'node:assert/strict'
import {chromium} from 'playwright'
const out='src-tauri/target/qa019-independent',b=await chromium.connectOverCDP('http://127.0.0.1:9244',{timeout:10000})
try{
 const p=b.contexts()[0].pages()[0],before=JSON.parse(fs.readFileSync(out+'/android-upgrade-before.json','utf8'))
 const after=await p.evaluate(async()=>{const c=(name)=>window.__TAURI_INTERNALS__.invoke(name);return {transactions:await c('load_transactions'),settings:await c('load_settings'),catalog:await c('load_catalog'),customers:await c('load_customers')}})
 for(const t of before.transactions)assert.deepEqual(after.transactions.find(r=>r.id===t.id),t)
 for(const c of before.customers)assert.deepEqual(after.customers.find(r=>r.id===c.id),c)
 assert.deepEqual(after.settings,before.settings);assert.deepEqual(after.catalog,before.catalog)
 const result={at:new Date().toISOString(),status:'PASS_PERANGKAT_ANDROID',preservedExistingTransactions:before.transactions.length,currentTransactions:after.transactions.length,existingCustomersEqual:true,settingsEqual:true,catalogEqual:true,scope:'existing QA records after update and additional isolated test records; no customer contents in report'}
 fs.writeFileSync(out+'/android-existing-data-verified.json',JSON.stringify(result,null,2));console.log(JSON.stringify(result))
}finally{await b.close()}
