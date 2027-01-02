import {chromium} from 'playwright'
import fs from 'node:fs'
import assert from 'node:assert/strict'
const out='src-tauri/target/qa019-stage-a-r8',b=await chromium.connectOverCDP('http://127.0.0.1:9239')
try{
 const p=b.contexts()[0].pages().find(p=>p.url().includes('tauri.localhost'))
 const call=(command,args={})=>p.evaluate(({command,args})=>window.__TAURI_INTERNALS__.invoke(command,args),{command,args})
 assert.equal((await call('plugin:path|resolve_directory',{directory:13})).replaceAll('\\','/'),'C:/Users/Jipau/AppData/Roaming/id.notacopy.driveqa')
 const old=await call('load_transactions'),ids=[],date=new Date().toISOString(),prefix=process.argv[2]??'qa-stage-a-r8-'
 assert.match(prefix,/^qa-stage-a-r8-[a-z-]*$/)
 assert.ok(!old.some(t=>t.notes?.startsWith(prefix)),'Fixture sudah dibuat; jangan gandakan')
 const amounts=[50000,100000,50000,30000,25000],paid=[0,25000,25000,30000,0],statuses=['Dalam proses','Selesai','Sudah diambil','Selesai','Menunggu']
 for(let i=0;i<5;i++)ids.push(await call('save_transaction',{transaction:{id:prefix+i,customer:'Tahap A Windows QA '+i,date,status:statuses[i],notes:prefix+i,pinned:i===4,items:[{name:'Item pengujian QA',quantity:1,price:amounts[i]}],discount:0,payments:paid[i]?[{id:prefix+'initial-'+i,date,method:'Tunai',amount:paid[i]}]:[],history:[{id:prefix+'created-'+i,date,type:'dibuat',description:'Fixture pengujian terisolasi'}]}}))
 const after=await call('load_transactions')
 for(const row of old)assert.deepEqual(after.find(t=>t.id===row.id),row)
 assert.equal(after.length,old.length+5)
 fs.writeFileSync(`${out}/windows-upgrade-seed.json`,JSON.stringify({at:new Date().toISOString(),ids,originalCount:old.length,added:5,originalRecordsUnchanged:true},null,2))
 console.log(JSON.stringify({added:5,originalRecordsUnchanged:true}))
}finally{await b.close()}
