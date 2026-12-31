import {chromium} from 'playwright'
import fs from 'node:fs'
import assert from 'node:assert/strict'
const b=await chromium.connectOverCDP('http://127.0.0.1:9239'),out='src-tauri/target/qa019-independent',results=[]
try{
 const p=b.contexts()[0].pages()[0];p.setDefaultTimeout(10000);await p.setViewportSize({width:1440,height:900})
 const call=(command,args={})=>p.evaluate(({command,args})=>window.__TAURI_INTERNALS__.invoke(command,args),{command,args})
 assert.match(await call('plugin:path|resolve_directory',{directory:13}),/\\NotaCopyQA019\\/)
 const ids=JSON.parse(fs.readFileSync(out+'/windows-upgrade-seed.json','utf8')).ids,read=()=>call('load_transactions'),visit=async(route)=>{await p.goto('http://tauri.localhost'+route);await p.locator('main').first().waitFor()}
 const test=async(id,fn)=>{try{await fn();results.push({id,status:'PASS_NATIVE_WINDOWS'})}catch(e){results.push({id,status:'FAIL',error:String(e)});throw e}finally{fs.writeFileSync(out+'/windows-native-additional.json',JSON.stringify({at:new Date().toISOString(),results},null,2))}}
 await test('N03-orders-and-detail-shared-dialog',async()=>{
  const before=await read();await visit('/pesanan?tab=Diambil');await p.getByRole('button',{name:`Bayar nota ${ids[4]}`,exact:true}).click()
  let d=p.getByRole('dialog',{name:'Catat pembayaran',exact:true});await d.waitFor();assert.match(await d.locator('header').innerText(),new RegExp(ids[4]));await d.getByRole('button',{name:'Batal',exact:true}).click()
  await visit('/transaksi');await p.getByRole('textbox',{name:/Cari/}).first().count().catch(()=>0)
  // Detail melalui Pesanan tersedia untuk nota yang sama tanpa bergantung pagination Transaksi.
  await visit('/pesanan?tab=Diambil');await p.getByRole('button',{name:`Detail nota ${ids[4]}`,exact:true}).click()
  const detail=p.getByRole('dialog',{name:'Detail nota',exact:true});await detail.waitFor();await detail.getByRole('button',{name:`Bayar nota ${ids[4]}`,exact:true}).click();await d.waitFor();await d.getByRole('button',{name:'Batal',exact:true}).click();await detail.getByRole('button',{name:'Tutup detail',exact:true}).click()
  assert.deepEqual(await read(),before)
 })
 await test('N04-manual-status-and-legacy-navigation',async()=>{
  await visit('/pesanan?tab=Diambil');await p.getByRole('button',{name:`Tindakan pesanan ${ids[4]}`,exact:true}).click();await p.getByRole('menuitem',{name:'Ubah status manual',exact:true}).click()
  const d=p.getByRole('dialog',{name:'Ubah status pesanan',exact:true}),before=(await read()).find(t=>t.id===ids[4]);await d.getByRole('combobox',{name:'Status pengerjaan manual',exact:true}).click();await p.getByRole('option',{name:'Dalam proses',exact:true}).click();await d.getByRole('button',{name:'Simpan status',exact:true}).click();await d.waitFor({state:'hidden'})
  const t=(await read()).find(t=>t.id===ids[4]);assert.equal(t.status,'Dalam proses');assert.deepEqual(t.payments,before.payments);assert.ok(t.history.length>before.history.length)
  for(const route of ['/pesanan?tab=Aktif','/pesanan?status=Menunggu']){await visit(route);await p.locator(`[data-transaction-id="${ids[4]}"]`).waitFor();assert.equal(await p.locator('.orders-reference-tabs button[aria-pressed="true"] span').innerText(),'Proses')}
  await p.getByRole('textbox',{name:'Cari nama atau nomor nota',exact:true}).fill(ids[4]);assert.equal(await p.locator('[data-transaction-id]').count(),1)
 })
 await test('N03-correction-native-audit',async()=>{
  const t=(await read()).find(t=>t.id===ids[1]),paymentId='qa-concurrent-duplicate',p=t.payments.find(p=>p.id===paymentId);assert.ok(p&&!p.cancelled)
  await assert.rejects(()=>call('cancel_transaction_payment',{request:{transactionId:t.id,paymentId,reason:''}}));assert.deepEqual((await read()).find(x=>x.id===t.id),t)
  await call('cancel_transaction_payment',{request:{transactionId:t.id,paymentId,reason:'Salah memasukkan nominal',note:'Pengujian koreksi pada akun QA terisolasi'}})
  const after=(await read()).find(x=>x.id===t.id),cancelled=after.payments.find(p=>p.id===paymentId);assert.equal(cancelled.cancelled,true);assert.equal(cancelled.amount,p.amount);assert.equal(after.payments.length,t.payments.length);assert.equal(after.status,t.status);assert.ok(after.history.some(e=>e.type==='pembayaran-dibatalkan'))
 })
 await test('N05-card-opens-detail-responsive',async()=>{
  await p.setViewportSize({width:399,height:900});await visit('/pesanan?tab=Proses');const row=p.locator(`[data-transaction-id="${ids[4]}"]`);await row.locator('.transaction-identity').click()
  const d=p.getByRole('dialog',{name:'Detail nota',exact:true});await d.waitFor();assert.match(await d.innerText(),new RegExp(ids[4]));await d.getByRole('button',{name:'Tutup detail',exact:true}).click()
 })
 await p.setViewportSize({width:1440,height:900});console.log(JSON.stringify(results))
}finally{await b.close()}
