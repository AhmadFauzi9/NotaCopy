import {chromium} from 'playwright'
import fs from 'node:fs'
import assert from 'node:assert/strict'
const out='src-tauri/target/qa019-stage-a-r8',b=await chromium.connectOverCDP('http://127.0.0.1:9239')
try{
 const p=b.contexts()[0].pages().find(p=>p.url().includes('tauri.localhost')),call=(command,args={})=>p.evaluate(({command,args})=>window.__TAURI_INTERNALS__.invoke(command,args),{command,args})
 assert.equal((await call('plugin:path|resolve_directory',{directory:13})).replaceAll('\\','/'),'C:/Users/Jipau/AppData/Roaming/id.notacopy.driveqa')
 const before=await call('load_transactions'),date=new Date().toISOString(),prefix='qa-stage-a-r8-soak-',ids=[]
 assert.ok(!before.some(t=>t.notes?.startsWith(prefix)),'Fixture ketahanan sudah ada; jangan gandakan')
 for(let i=0;i<50;i++)ids.push(await call('save_transaction',{transaction:{id:prefix+i,customer:'QA Tahap A Ketahanan',date,status:'Dalam proses',notes:prefix+i,items:[{name:'Item uji ketahanan QA',quantity:100,price:1000}],discount:0,payments:[],history:[{id:prefix+'created-'+i,date,type:'dibuat',description:'Fixture ketahanan QA'}]}}))
 for(let i=0;i<30;i++)await call('add_transaction_payment',{request:{transactionId:ids[i],payment:{id:prefix+'payment-'+i,amount:i<15?25000:100000,date,method:'Tunai'}}})
 for(let i=0;i<20;i++){
  const t=(await call('load_transactions')).find(t=>t.id===ids[i]),status=i<10?'Selesai':'Sudah diambil'
  await call('save_transaction',{transaction:{...t,status,history:[...(t.history??[]),{id:prefix+'status-'+i,date,type:'status-pesanan',description:'Ketahanan QA',before:t.status,after:status}]}})
 }
 const after=await call('load_transactions'),rows=after.filter(t=>ids.includes(t.id))
 assert.equal(rows.length,50);assert.equal(new Set(ids).size,50);assert.equal(rows.reduce((n,t)=>n+t.payments.length,0),30)
 assert.equal(rows.reduce((n,t)=>n+t.payments.reduce((s,p)=>s+p.amount,0),0),1875000)
 assert.equal(rows.filter(t=>t.status==='Selesai').length,10);assert.equal(rows.filter(t=>t.status==='Sudah diambil').length,10)
 for(const t of before)assert.deepEqual(after.find(x=>x.id===t.id),t)
 const result={at:new Date().toISOString(),status:'PASS_NATIVE_WINDOWS',scope:'Native IPC SQLite operations; not 50 complete UI invoice flows',addedTransactions:50,payments:30,statusChanges:20,paid:1875000,existingRecordsUnchanged:true,totalTransactions:after.length,totalPayments:after.reduce((n,t)=>n+t.payments.length,0)}
 fs.writeFileSync(out+'/windows-native-soak.json',JSON.stringify(result,null,2));console.log(JSON.stringify(result))
}finally{await b.close()}
