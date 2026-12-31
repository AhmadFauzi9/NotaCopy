import {chromium} from 'playwright'
import fs from 'node:fs'
import assert from 'node:assert/strict'
const out='src-tauri/target/qa019-independent',b=await chromium.connectOverCDP('http://127.0.0.1:9244',{timeout:10000}),results=[]
try{
 const p=b.contexts()[0].pages()[0];p.setDefaultTimeout(10000)
 const call=(command,args={})=>p.evaluate(({command,args})=>window.__TAURI_INTERNALS__.invoke(command,args),{command,args})
 assert.match(await call('plugin:path|resolve_directory',{directory:13}),/id\.notacopy\.app\.goal04qa/)
 assert.equal((await call('native_drive',{action:'available'})).available,true)
 const resume=process.argv.includes('--resume-ui'),before=JSON.parse(fs.readFileSync(out+'/android-upgrade-before.json','utf8')),read=()=>call('load_transactions'),date=new Date().toISOString(),ids=resume?JSON.parse(fs.readFileSync(out+'/android-native-test-ids.json','utf8')):[]
 const test=async(id,fn)=>{if(resume&&['ANDROID-N06-seed-native-three-bills','ANDROID-N03-native-concurrency-and-guards'].includes(id))return;try{const detail=await fn();results.push({id,status:'PASS_PERANGKAT_ANDROID',detail,at:new Date().toISOString()})}catch(e){results.push({id,status:'FAIL',error:String(e),at:new Date().toISOString()});throw e}finally{fs.writeFileSync(out+'/android-native-functional'+(resume?'-resume':'')+'.json',JSON.stringify({scope:'physical Android QA code1012; native SQLite + WebView interaction; not system input automation',results},null,2))}}
 await test('ANDROID-N06-seed-native-three-bills',async()=>{
  await call('save_customer',{customer:{id:'qa-android-budi-1012',name:'Budi Santoso Android QA',kind:'Pelanggan',active:true}})
  for(let i=0;i<3;i++)ids.push(await call('save_transaction',{transaction:{id:'qa-android-budi-1012-'+i,customerId:'qa-android-budi-1012',customer:'Budi Santoso Android QA',date,status:'Dalam proses',discount:0,items:[{name:'Print QA Android',price:[50000,100000,50000][i],quantity:1}],payments:i?[{id:'qa-android-dp-1012-'+i,date,method:'Tunai',amount:25000}]:[],history:[{id:'qa-android-created-1012-'+i,date,type:'dibuat',description:'Pengujian Android QA'}]}}))
  const rows=(await read()).filter(t=>ids.includes(t.id));assert.equal(rows.length,3);assert.equal(rows.reduce((n,t)=>n+t.payments.reduce((s,p)=>s+p.amount,0),0),50000)
  fs.writeFileSync(out+'/android-native-test-ids.json',JSON.stringify(ids));return '3nota200000,paid50000,debt150000; customer identity sama'
 })
 await test('ANDROID-N03-native-concurrency-and-guards',async()=>{
  const id=ids[1],payment={id:'qa-android-duplicate-1012',amount:1000,date,method:'Transfer'}
  await Promise.all([call('add_transaction_payment',{request:{transactionId:id,payment}}),call('add_transaction_payment',{request:{transactionId:id,payment}})])
  const t=(await read()).find(t=>t.id===id);assert.equal(t.payments.filter(p=>p.id===payment.id).length,1);assert.equal(t.status,'Dalam proses')
  await assert.rejects(()=>call('add_transaction_payment',{request:{transactionId:id,payment:{id:'qa-over-1012',amount:74001,date,method:'Tunai'}}}))
  await assert.rejects(()=>call('save_transaction',{transaction:{...t,status:'Dibatalkan',cancellationReason:'QA penolakan berbayar'}}))
  await call('cancel_transaction_payment',{request:{transactionId:id,paymentId:payment.id,reason:'Salah memasukkan nominal',note:'Pengujian koreksi QA'}})
  const after=(await read()).find(t=>t.id===id);assert.equal(after.payments.filter(p=>!p.cancelled).reduce((n,p)=>n+p.amount,0),25000);assert.equal(after.status,'Dalam proses');return 'Concurrentduplicate dedup; overpay/cancelpaid rejected; correction preserves record'
 })
 await test('ANDROID-N06-ui-three-to-zero',async()=>{
  for(let i=0;i<3;i++){
   await p.goto('http://tauri.localhost/transaksi?tab=piutang');await p.getByRole('textbox',{name:'Cari pelanggan atau nomor nota',exact:true}).fill('Budi Santoso Android QA');await p.locator('.receivable-card').waitFor();assert.equal(await p.locator('.receivable-card').count(),1)
   if(i<2){await p.getByRole('button',{name:'Lihat tagihan',exact:true}).click();const d=p.getByRole('dialog',{name:'Daftar tagihan pelanggan',exact:true});await d.waitFor();assert.equal(await d.locator('[data-payment-transaction-id]').count(),3-i);await d.locator(`[data-payment-transaction-id="${ids[i]}"]`).getByRole('button',{name:'Bayar',exact:true}).click()}
   else{assert.equal(await p.getByRole('button',{name:'Lihat tagihan',exact:true}).count(),0);await p.locator('.receivable-pay-button').click()}
   const d=p.getByRole('dialog',{name:'Catat pembayaran',exact:true});await d.waitFor();assert.match(await d.locator('header').innerText(),new RegExp(ids[i]));const original=(await read()).find(t=>t.id===ids[i]);await d.getByRole('button',{name:'Batal',exact:true}).click();assert.deepEqual((await read()).find(t=>t.id===ids[i]),original)
   // Buka ulang halaman untuk mereset panel induk setelah Batal.
   await p.goto('http://tauri.localhost/pesanan?tab=Proses');await p.getByRole('textbox',{name:'Cari nama atau nomor nota',exact:true}).fill(ids[i]);await p.getByRole('button',{name:`Bayar nota ${ids[i]}`,exact:true}).click();await d.waitFor();await d.getByRole('button',{name:'Simpan pembayaran',exact:true}).click();await d.waitFor({state:'hidden'})
   const ts=(await read()).filter(t=>ids.includes(t.id)),debt=ts.reduce((n,t)=>n+t.items.reduce((s,l)=>s+l.quantity*l.price,0)-t.payments.filter(p=>!p.cancelled).reduce((s,p)=>s+p.amount,0),0);assert.equal(debt,[100000,25000,0][i]);assert.ok(ts.every(t=>t.status==='Dalam proses'))
  }
  return '3→2→1→0;150000→100000→25000→0; identity benar, cancel no write, Bayar via Pesanan memakai dialog sama'
 })
 await test('ANDROID-existing-data-preserved',async()=>{const all=await read();for(const t of before.transactions)assert.deepEqual(all.find(r=>r.id===t.id),t);return 'Seluruh25nota sebelum upgrade/testing tetap identik'})
 console.log(JSON.stringify(results.map(({id,status})=>({id,status}))))
}finally{await b.close()}
