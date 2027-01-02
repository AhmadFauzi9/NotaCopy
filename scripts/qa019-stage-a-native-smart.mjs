import {chromium} from 'playwright'
import fs from 'node:fs'
import assert from 'node:assert/strict'
const out='src-tauri/target/qa019-stage-a-r8',b=await chromium.connectOverCDP('http://127.0.0.1:9239')
try{
 const p=b.contexts()[0].pages().find(p=>p.url().includes('tauri.localhost'));p.setDefaultTimeout(12000)
 const call=(command,args={})=>p.evaluate(({command,args})=>window.__TAURI_INTERNALS__.invoke(command,args),{command,args})
 assert.equal((await call('plugin:path|resolve_directory',{directory:13})).replaceAll('\\','/'),'C:/Users/Jipau/AppData/Roaming/id.notacopy.driveqa')
 const customer='QA Tahap A Smart ATK r8',before=await call('load_transactions')
 assert.ok(!before.some(t=>t.customer===customer),'Fixture Smart sudah ada')
 await p.setViewportSize({width:399,height:900});await p.goto('http://tauri.localhost/buat-nota')
 await p.getByRole('button',{name:'Smart Input',exact:true}).click()
 const send=async text=>{await p.getByRole('textbox',{name:'Pesan transaksi',exact:true}).fill(text);await p.getByRole('button',{name:'Kirim',exact:true}).click()}
 await send('pensil 2 pcs 3 pcs');assert.equal(await p.locator('.invoice-item').count(),0);assert.equal((await call('load_transactions')).length,before.length)
 await send('pensil 2 pcs')
 await p.getByLabel('Lengkapi lewat percakapan',{exact:true}).getByRole('button',{name:'Lewati',exact:true}).click()
 await p.waitForFunction(()=>document.querySelectorAll('.invoice-item').length===1)
 await send('ubah item 1 3 pcs');await p.waitForFunction(()=>[...document.querySelectorAll('.smart-form-record')].some(e=>e.textContent.includes('3 pcs')))
 await p.getByRole('button',{name:'Bayar / Simpan',exact:true}).click()
 const checkout=p.getByRole('dialog',{name:'Pembayaran',exact:true});await checkout.getByRole('textbox',{name:'Nama pelanggan',exact:true}).fill(customer)
 await checkout.getByRole('radio',{name:'Belum Bayar',exact:true}).check()
 await p.screenshot({path:out+'/windows-smart-checkout.png',fullPage:false})
 await checkout.getByRole('button',{name:'Simpan tanpa Cetak',exact:true}).click()
 await checkout.waitFor({state:'detached'})
 const after=await call('load_transactions'),saved=after.find(t=>t.customer===customer)
 assert.ok(saved);assert.equal(after.length,before.length+1);assert.equal(saved.items.length,1);assert.equal(saved.items[0].quantity,3);assert.equal(saved.items[0].price,2000);assert.equal(saved.payments.length,0);assert.equal(saved.status,'Selesai')
 for(const t of before)assert.deepEqual(after.find(x=>x.id===t.id),t)
 const result={at:new Date().toISOString(),status:'PASS_NATIVE_WINDOWS',ambiguousDoesNotAdd:true,smartCatalogPrice:2000,contextQuantity:3,expectedTotal:6000,persistedInvoice:saved.id,paymentCount:0,directTransactionStatus:'Selesai',existingRecordsUnchanged:true}
 fs.writeFileSync(out+'/windows-native-smart.json',JSON.stringify(result,null,2));console.log(JSON.stringify(result))
}finally{await b.close()}
