import {connectAndroidQa} from './qa019-android-cdp.mjs'
import fs from 'node:fs'
import assert from 'node:assert/strict'
const out='src-tauri/target/qa019-stage-a-r8/android',b=await connectAndroidQa()
try{
 const p=b.contexts()[0].pages()[0];p.setDefaultTimeout(10000)
 const call=(command,args={})=>p.evaluate(({command,args})=>window.__TAURI_INTERNALS__.invoke(command,args),{command,args})
 assert.match(await call('plugin:path|resolve_directory',{directory:13}),/id\.notacopy\.app\.goal04qa/)
 const date=new Date().toISOString(),customerId='qa-stage-a-r8-budi-sequence',name='Budi Tahap A QA tiga nota',ids=[]
 await call('save_customer',{customer:{id:customerId,name,kind:'Pelanggan',active:true}})
 for(let i=0;i<3;i++)ids.push(await call('save_transaction',{transaction:{id:'qa-stage-a-r8-budi-sequence-request-'+i,customerId,customer:name,date,status:'Dalam proses',discount:0,items:[{name:i===2?'Jilid QA':'Print QA',price:[50000,100000,50000][i],quantity:1}],payments:i?[{id:'stage-a-r8-budi-sequence-dp-'+i,date,method:'Tunai',amount:25000}]:[],history:[{id:'stage-a-r8-budi-sequence-created-'+i,date,type:'dibuat',description:'Data pengujian QA'}]}}))
 const stages=[],read=()=>call('load_transactions'),open=async()=>{await p.goto('http://tauri.localhost/transaksi?tab=piutang');await p.getByRole('textbox',{name:'Cari pelanggan atau nomor nota',exact:true}).fill(name);await p.locator('.receivable-card').waitFor()}
 await p.setViewportSize({width:399,height:900})
 for(let i=0;i<4;i++){
  const ts=(await read()).filter(t=>t.customerId===customerId),unpaid=ts.filter(t=>t.payments.reduce((n,p)=>n+(p.cancelled?0:p.amount),0)<t.items.reduce((n,l)=>n+l.price*l.quantity,0)),remaining=ts.reduce((n,t)=>n+t.items.reduce((s,l)=>s+l.price*l.quantity,0)-t.payments.reduce((s,p)=>s+(p.cancelled?0:p.amount),0),0)
  assert.equal(unpaid.length,3-i);assert.equal(remaining,[150000,100000,25000,0][i])
  if(i===3){await p.goto('http://tauri.localhost/transaksi?tab=piutang');await p.getByRole('textbox',{name:'Cari pelanggan atau nomor nota',exact:true}).fill(name);await p.getByRole('heading',{name:'Rekap tidak ditemukan',exact:true}).waitFor();break}
  await open();assert.equal(await p.locator('.receivable-card').count(),1)
  await p.screenshot({path:out+`/android-budi-active-${3-i}.png`,fullPage:true,timeout:10000})
  if(i<2){await p.getByRole('button',{name:'Lihat tagihan',exact:true}).click();const bills=p.getByRole('dialog',{name:'Daftar tagihan pelanggan',exact:true});assert.equal(await bills.locator('[data-payment-transaction-id]').count(),3-i)
   if(i===0){await bills.locator(`[data-payment-transaction-id="${ids[0]}"]`).getByRole('button',{name:'Detail',exact:true}).click();const detail=p.getByRole('dialog',{name:'Detail nota',exact:true});await detail.waitFor();assert.equal(await detail.getByRole('button',{name:/Cetak|PDF|Duplikat|Edit nota/}).count(),0);await detail.getByRole('button',{name:'Tutup detail',exact:true}).click();await bills.waitFor();await p.screenshot({path:out+'/android-budi-bills-three.png',fullPage:true,timeout:10000})}
   await bills.locator(`[data-payment-transaction-id="${ids[i]}"]`).getByRole('button',{name:'Bayar',exact:true}).click()
  }else{assert.equal(await p.getByRole('button',{name:'Lihat tagihan',exact:true}).count(),0);await p.locator('.receivable-pay-button').click()}
  const d=p.getByRole('dialog',{name:'Catat pembayaran',exact:true});await d.waitFor();assert.match(await d.locator('header').innerText(),new RegExp(ids[i]));await p.screenshot({path:out+`/android-budi-pay-${i}.png`,fullPage:true,timeout:10000});await d.getByRole('button',{name:'Simpan pembayaran',exact:true}).click();await d.waitFor({state:'hidden'})
  stages.push({beforeActive:3-i,beforeRemaining:remaining,paidInvoice:ids[i],payment:[50000,75000,25000][i],status:'PASS_PERANGKAT_ANDROID'})
  fs.writeFileSync(out+'/android-stage-a-r8-budi-sequence.json',JSON.stringify({at:new Date().toISOString(),environment:'physical Android r8 actual UI + native SQLite, isolated QA profile',stages},null,2))
 }
 const ts=(await read()).filter(t=>t.customerId===customerId);assert.equal(ts.length,3);assert.equal(ts.reduce((n,t)=>n+t.payments.length,0),5);assert.ok(ts.every(t=>t.status==='Dalam proses'))
 console.log('PASS native Piutang Budi:3â†’2â†’1â†’0,150000â†’100000â†’25000â†’0; one customer, correct invoice selection, history retained')
}finally{await b.close()}
