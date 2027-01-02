import {chromium} from 'playwright'
import fs from 'node:fs'
import assert from 'node:assert/strict'
import crypto from 'node:crypto'
const mode=process.argv[2]??'before',out='src-tauri/target/qa019-stage-a-r8'
assert.ok(['before','after'].includes(mode))
const b=await chromium.connectOverCDP('http://127.0.0.1:9239',{timeout:15000})
try{
 const p=b.contexts()[0].pages().find(p=>p.url().includes('tauri.localhost'))
 assert.ok(p,'WebView aplikasi native belum tersedia')
 const call=(command,args={})=>p.evaluate(({command,args})=>window.__TAURI_INTERNALS__.invoke(command,args),{command,args})
 assert.equal((await call('plugin:path|resolve_directory',{directory:13})).replaceAll('\\','/'),'C:/Users/Jipau/AppData/Roaming/id.notacopy.driveqa')
 const hash=value=>crypto.createHash('sha256').update(JSON.stringify(value)).digest('hex')
 const data={at:new Date().toISOString(),version:await call('plugin:app|version'),hashes:{}}
 for(const [key,command]of Object.entries({transactions:'load_transactions',settings:'load_settings',catalog:'load_catalog',customers:'load_customers',backup:'load_backup_config'})){
  const value=await call(command)
  data.hashes[key]=hash(value)
  if(key==='transactions'){data.transactionCount=value.length;data.paymentCount=value.reduce((n,t)=>n+t.payments.length,0)}
  if(key==='catalog')data.serviceHashes=value.services.map(s=>({idHash:hash(s.id),sha256:hash(s)}))
 }
 data.assets=await p.evaluate(()=>({scripts:[...document.scripts].map(s=>s.src),css:[...document.querySelectorAll('link[rel=stylesheet]')].map(e=>e.href)}))
 fs.writeFileSync(`${out}/windows-runtime-${mode}.json`,JSON.stringify(data,null,2))
 if(mode==='after'){
  const before=JSON.parse(fs.readFileSync(`${out}/windows-runtime-before.json`,'utf8'))
  for(const key of ['transactions','settings','customers','backup'])assert.equal(data.hashes[key],before.hashes[key],key+' berubah saat pembaruan')
  // Katalog dapat memperoleh ATK default pada lapisan read; layanan lama tidak boleh berubah.
  for(const service of before.serviceHashes)assert.deepEqual(data.serviceHashes.find(s=>s.idHash===service.idHash),service,'Layanan lama berubah')
 }
 await p.screenshot({path:`${out}/windows-${mode}.png`,fullPage:true})
 console.log(JSON.stringify({mode,version:data.version,transactions:data.transactionCount,payments:data.paymentCount,services:data.serviceHashes.length,assets:data.assets,status:mode==='after'?'PASS_NATIVE_WINDOWS':'BASELINE_CAPTURED'}))
}finally{await b.close()}
