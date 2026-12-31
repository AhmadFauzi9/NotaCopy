import {chromium} from 'playwright'
import fs from 'node:fs'
import assert from 'node:assert/strict'
const out='src-tauri/target/qa019-independent',cycle=Number(process.argv[2])
const b=await chromium.connectOverCDP('http://127.0.0.1:9239',{timeout:15000})
try{
 const p=b.contexts()[0].pages()[0]
 const actual=await p.evaluate(async()=>{
  const call=(c,a={})=>window.__TAURI_INTERNALS__.invoke(c,a),scope=await call('plugin:path|resolve_directory',{directory:13})
  if(!scope.includes('\\NotaCopyQA019\\'))throw new Error('Profil bukan QA')
  return {transactions:await call('load_transactions'),settings:await call('load_settings'),catalog:await call('load_catalog'),customers:await call('load_customers')}
 })
 assert.deepEqual(actual,JSON.parse(fs.readFileSync(out+'/windows-native-before-restarts.json','utf8')))
 const file=out+'/windows-native-restart-cycles.json',rows=fs.existsSync(file)?JSON.parse(fs.readFileSync(file,'utf8')):[]
 rows.push({cycle,at:new Date().toISOString(),status:'PASS_NATIVE_WINDOWS',transactions:actual.transactions.length,payments:actual.transactions.reduce((n,t)=>n+t.payments.length,0),configurationsEqual:true})
 fs.writeFileSync(file,JSON.stringify(rows,null,2));console.log('PASS restart '+cycle+' native data/config equal')
}finally{await b.close()}
