import {chromium} from 'playwright'
import fs from 'node:fs'
import crypto from 'node:crypto'
import assert from 'node:assert/strict'
const out='src-tauri/target/qa019-stage-a-r8',file=out+'/windows-restart-baseline.json',cycle=process.argv[2]??'baseline',b=await chromium.connectOverCDP('http://127.0.0.1:9239',{timeout:15000})
try{
 const p=b.contexts()[0].pages().find(p=>p.url().includes('tauri.localhost')),call=(command,args={})=>p.evaluate(({command,args})=>window.__TAURI_INTERNALS__.invoke(command,args),{command,args})
 assert.equal((await call('plugin:path|resolve_directory',{directory:13})).replaceAll('\\','/'),'C:/Users/Jipau/AppData/Roaming/id.notacopy.driveqa')
 const hashes={};let transactions=0,payments=0
 for(const command of ['load_transactions','load_settings','load_catalog','load_customers']){const value=await call(command);hashes[command]=crypto.createHash('sha256').update(JSON.stringify(value)).digest('hex');if(command==='load_transactions'){transactions=value.length;payments=value.reduce((n,t)=>n+t.payments.length,0)}}
 const data={hashes,transactions,payments}
 if(cycle==='baseline')fs.writeFileSync(file,JSON.stringify(data,null,2));else assert.deepEqual(data,JSON.parse(fs.readFileSync(file,'utf8')))
 console.log(JSON.stringify({cycle,transactions,payments,status:cycle==='baseline'?'BASELINE':'PASS_NATIVE_WINDOWS'}))
}finally{await b.close()}
