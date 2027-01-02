import {connectAndroidQa} from './qa019-android-cdp.mjs'
import fs from 'node:fs'
import assert from 'node:assert/strict'
const out='src-tauri/target/qa019-stage-a-r8/android',b=await connectAndroidQa()
try{
 const p=b.contexts()[0].pages().find(p=>p.url().includes('tauri.localhost'));p.setDefaultTimeout(12000)
 const call=(command,args={})=>p.evaluate(({command,args})=>window.__TAURI_INTERNALS__.invoke(command,args),{command,args})
 assert.match(await call('plugin:path|resolve_directory',{directory:13}),/id\.notacopy\.app\.goal04qa/)
 const customer='QA Tahap A Smart ATK r8',before=await call('load_transactions')
 assert.ok(!before.some(t=>t.customer===customer),'Fixture Smart sudah ada')
 await p.goto('http://tauri.localhost/buat-nota')
 await p.getByRole('button',{name:'Smart Input',exact:true}).click()
 const send=async text=>{await p.getByRole('textbox',{name:'Pesan transaksi',exact:true}).fill(text);await p.getByRole('button',{name:'Kirim',exact:true}).click()}
 await send('pensil 2 pcs 3 pcs');assert.equal(await p.locator('.invoice-item').count(),0);assert.equal((await call('load_transactions')).length,before.length)
 await send('pensil 2 pcs')
 await send('Lewati')
 await p.waitForFunction(()=>document.querySelectorAll('.invoice-item').length===1)
 await send('ubah item 1 3 pcs');await p.waitForFunction(()=>[...document.querySelectorAll('.smart-form-record')].some(e=>e.textContent.includes('3 pcs')))
 await p.getByRole('button',{name:'Bayar / Simpan',exact:true}).click()
 const checkout=p.getByRole('dialog',{name:'Pembayaran',exact:true});await checkout.getByRole('textbox',{name:'Nama pelanggan',exact:true}).fill(customer)
 await checkout.getByRole('radio',{name:'Belum Bayar',exact:true}).check()
 await p.screenshot({path:out+'/android-smart-checkout.png',fullPage:false})
 await checkout.getByRole('button',{name:'Simpan tanpa Cetak',exact:true}).click()
 await checkout.waitFor({state:'detached'})
 const after=await call('load_transactions'),saved=after.find(t=>t.customer===customer)
 assert.ok(saved);assert.equal(after.length,before.length+1);assert.equal(saved.items.length,1);assert.equal(saved.items[0].quantity,3);assert.equal(saved.items[0].price,2000);assert.equal(saved.payments.length,0);assert.equal(saved.status,'Selesai')
 for(const t of before)assert.deepEqual(after.find(x=>x.id===t.id),t)
 const result={at:new Date().toISOString(),status:'PASS_PERANGKAT_ANDROID',ambiguousDoesNotAdd:true,smartCatalogPrice:2000,contextQuantity:3,expectedTotal:6000,persistedInvoice:saved.id,paymentCount:0,directTransactionStatus:'Selesai',existingRecordsUnchanged:true}
 fs.writeFileSync(out+'/android-native-smart.json',JSON.stringify(result,null,2));console.log(JSON.stringify(result))
}catch(error){
 const p=b.contexts()[0].pages()[0]
 const diagnostic={at:new Date().toISOString(),error:String(error),followUps:await p.locator('.smart-follow-up,.smart-dynamic-form,.smart-form-record,.smart-message').allTextContents(),items:await p.locator('.invoice-item').count()}
 fs.writeFileSync(out+'/android-smart-diagnostic.json',JSON.stringify(diagnostic,null,2))
 await p.screenshot({path:out+'/android-smart-diagnostic.png',fullPage:false,timeout:5000}).catch(()=>{})
 throw error
}finally{await b.close()}
