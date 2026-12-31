import {chromium} from 'playwright'
import fs from 'node:fs'
import assert from 'node:assert/strict'
const out='src-tauri/target/qa019-independent',results=[]
const b=await chromium.connectOverCDP('http://127.0.0.1:9239')
try{
 const p=b.contexts()[0].pages()[0]
 const call=(command,args={})=>p.evaluate(({command,args})=>window.__TAURI_INTERNALS__.invoke(command,args),{command,args})
 assert.match(await call('plugin:path|resolve_directory',{directory:13}),/\\NotaCopyQA019\\AppData\\Roaming\\id\.notacopy\.driveqa$/)
 assert.equal(await call('plugin:app|version'),'0.1.9')
 const read=()=>call('load_transactions'),visit=async(route)=>{await p.goto('http://tauri.localhost'+route);await p.locator('main').first().waitFor();await p.getByText('Memuat data...',{exact:true}).waitFor({state:'hidden'}).catch(()=>{})}
 const resume=process.argv.includes('--resume')
 const test=async(id,fn)=>{if(resume&&['N04-legacy-and-five-tabs','N04-status-next-and-pin','N03-dialog-cancel-partial-full'].includes(id))return;try{const detail=await fn();results.push({id,status:'PASS_NATIVE_WINDOWS',at:new Date().toISOString(),detail})}catch(e){results.push({id,status:'FAIL',at:new Date().toISOString(),error:String(e)});throw e}finally{fs.writeFileSync(out+'/windows-native-functional'+(resume?'-resume':'')+'.json',JSON.stringify({environment:'installed Windows QA r4; actual native SQLite over WebView CDP, not OS pointer automation',results},null,2))}}
 const baseline=JSON.parse(fs.readFileSync(out+'/windows-upgrade-seed.json','utf8')),ids=baseline.ids
 await test('N04-legacy-and-five-tabs',async()=>{
  await visit('/pesanan');await p.locator(`[data-transaction-id="${ids[4]}"]`).waitFor()
  assert.deepEqual(await p.locator('.orders-reference-tabs button span').allTextContents(),['Semua','Proses','Selesai','Diambil','Batal'])
  assert.equal(await p.locator('.orders-reference-tabs button[aria-pressed="true"]').innerText(),'Proses')
  assert.equal((await read()).find(t=>t.id===ids[4]).status,'Menunggu')
  await p.screenshot({path:out+'/windows-orders-before.png',fullPage:true})
  return 'Menunggu lama tampil di Proses tanpa menulis ulang nilai lama'
 })
 await test('N04-status-next-and-pin',async()=>{
  const row=p.locator(`[data-transaction-id="${ids[4]}"]`),menu=()=>p.getByRole('button',{name:`Tindakan pesanan ${ids[4]}`,exact:true})
  await menu().click();await p.getByRole('menuitem',{name:'Lepas sematan',exact:true}).click()
  await p.waitForFunction(id=>window.__TAURI_INTERNALS__.invoke('load_transactions').then(ts=>!ts.find(t=>t.id===id).pinned),ids[4])
  await menu().click();await p.getByRole('menuitem',{name:'Sematkan pesanan',exact:true}).click()
  await p.waitForFunction(id=>window.__TAURI_INTERNALS__.invoke('load_transactions').then(ts=>ts.find(t=>t.id===id).pinned),ids[4])
  const payments=(await read()).find(t=>t.id===ids[4]).payments
  await menu().click();await p.getByRole('menuitem',{name:'Tandai selesai',exact:true}).click()
  await p.waitForFunction(id=>window.__TAURI_INTERNALS__.invoke('load_transactions').then(ts=>ts.find(t=>t.id===id).status==='Selesai'),ids[4])
  await p.getByRole('button',{name:'Selesai',exact:true}).click();await row.waitFor()
  await menu().click();await p.getByRole('menuitem',{name:'Tandai diambil',exact:true}).click()
  await p.waitForFunction(id=>window.__TAURI_INTERNALS__.invoke('load_transactions').then(ts=>ts.find(t=>t.id===id).status==='Sudah diambil'),ids[4])
  assert.deepEqual((await read()).find(t=>t.id===ids[4]).payments,payments)
  return 'Lepas/sematkan dan Menungguâ†’Selesaiâ†’Diambil tersimpan tanpa pembayaran'
 })
 await test('N03-dialog-cancel-partial-full',async()=>{
  await visit('/transaksi');const pay=()=>p.getByRole('button',{name:`Bayar nota ${ids[0]}`,exact:true})
  const before=(await read()).find(t=>t.id===ids[0]);await pay().click()
  const d=p.getByRole('dialog',{name:'Catat pembayaran',exact:true});await d.waitFor();await d.getByRole('button',{name:'Batal',exact:true}).click()
  assert.deepEqual((await read()).find(t=>t.id===ids[0]),before)
  await pay().click();await d.getByRole('radio',{name:'Sebagian',exact:true}).check();await d.getByRole('spinbutton',{name:'Nominal pembayaran',exact:true}).fill('10000')
  await d.getByRole('button',{name:'Simpan pembayaran',exact:true}).click();await d.waitFor({state:'hidden'})
  let t=(await read()).find(t=>t.id===ids[0]);assert.equal(t.payments.reduce((n,p)=>n+p.amount,0),10000);assert.equal(t.status,before.status)
  await pay().click();await d.getByRole('button',{name:'Simpan pembayaran',exact:true}).click();await d.waitFor({state:'hidden'})
  t=(await read()).find(t=>t.id===ids[0]);assert.equal(t.payments.length,2);assert.equal(t.payments.reduce((n,p)=>n+p.amount,0),50000);assert.equal(t.status,before.status)
  await p.getByRole('button',{name:`Lunas nota ${ids[0]}`,exact:true}).waitFor();assert.equal(await pay().count(),0)
  return 'Batal tidak menulis; UI bayar10.000 lalu40.000, lunas, status pengerjaan tetap'
 })
 await test('N03-native-guards',async()=>{
  const all=await read(),partial=all.find(t=>t.id===ids[1]),paid=all.find(t=>t.id===ids[3]),date=new Date().toISOString()
  await assert.rejects(()=>call('add_transaction_payment',{request:{transactionId:partial.id,payment:{id:'qa-overpay',amount:75001,date,method:'Tunai'}}}))
  await assert.rejects(()=>call('save_transaction',{transaction:{...partial,status:'Dibatalkan',cancellationReason:'Pengujian penolakan'}}))
  await assert.rejects(()=>call('save_transaction',{transaction:{...paid,notes:'Tidak boleh diedit'}}))
  await assert.rejects(()=>call('save_transaction',{transaction:{...partial,items:[{name:'DP total terlalu rendah',price:10000,quantity:1}]}}))
  assert.deepEqual(await read(),all)
  return 'Overpay, pembatalan nota berbayar, edit lunas dan total di bawah DP ditolak tanpa perubahan'
 })
 await test('N03-payment-persisted-final-state',async()=>{
  const t=(await read()).find(t=>t.id===ids[0]);assert.equal(t.payments.length,2);assert.equal(t.payments.reduce((n,p)=>n+p.amount,0),50000);assert.equal(t.status,'Dalam proses')
  await visit('/transaksi');assert.equal(await p.getByRole('button',{name:`Bayar nota ${ids[0]}`,exact:true}).count(),0)
  return 'Dua pembayaran UI tersimpan satu kali, lunas50.000, status pengerjaan tetap; Bayar hilang'
 })
 await test('N03-native-idempotency-concurrency',async()=>{
  const id=ids[1],before=(await read()).find(t=>t.id===id),payment={id:'qa-concurrent-duplicate',amount:1000,date:new Date().toISOString(),method:'Transfer'}
  await Promise.all([call('add_transaction_payment',{request:{transactionId:id,payment}}),call('add_transaction_payment',{request:{transactionId:id,payment}})])
  const after=(await read()).find(t=>t.id===id);assert.equal(after.payments.length,before.payments.length+1);assert.equal(after.payments.filter(p=>p.id===payment.id).length,1);assert.equal(after.status,before.status)
  return 'Dua IPC bersamaan dengan ID pembayaran sama menghasilkan satu record'
 })
 fs.writeFileSync(out+'/windows-native-post-functional.json',JSON.stringify(await read(),null,2))
 console.log(JSON.stringify(results.map(({id,status})=>({id,status}))))
}finally{await b.close()}
