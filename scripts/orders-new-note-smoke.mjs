import {chromium} from 'playwright'
import {writeFile} from 'node:fs/promises'
import assert from 'node:assert/strict'
const b=await chromium.launch({executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',headless:true}),results=[]
try{for(const width of[399,1440])for(const deferred of[false,true]){
 const p=await b.newPage({viewport:{width,height:1000}})
 await p.goto('http://localhost:5174/scripts/orders-simplification-harness.html');await p.getByRole('heading',{name:'Pesanan',exact:true}).waitFor()
 await p.getByRole('link',{name:'Buat Nota',exact:true}).filter({visible:true}).first().click();await p.locator('.service-choice').first().waitFor();await p.locator('.service-choice').first().click()
 const checkoutButton=p.getByRole('button',{name:'Bayar / Simpan',exact:true}).filter({visible:true}).first();await checkoutButton.click()
 const checkout=p.getByRole('dialog',{name:'Pembayaran',exact:true});await checkout.waitFor()
 const name=`QA ${deferred?'tertunda':'langsung'} ${width}`;await checkout.getByRole('textbox',{name:'Nama pelanggan',exact:true}).fill(name)
 await checkout.getByRole('heading',{name:'Total tagihan',exact:true}).click()
 const checkbox=checkout.getByRole('checkbox',{name:/Pesanan tertunda/});assert.equal(await checkbox.isChecked(),false)
 if(deferred)await checkbox.check()
 await checkout.getByRole('button',{name:'Simpan tanpa Cetak',exact:true}).click()
 await p.waitForFunction(name=>window.__ordersQA.list().some(t=>t.customer===name&&!t.draft),name)
 const saved=await p.evaluate(name=>window.__ordersQA.list().find(t=>t.customer===name),name)
 assert.equal(saved.status,deferred?'Dalam proses':'Selesai');assert.equal(saved.payments.length,0)
 results.push({width,deferred,status:saved.status,result:'PASS saved through actual Buat Nota checkout'})
 await p.close()
}await writeFile('artifacts/orders-simplification/new-note-results.json',JSON.stringify(results,null,2));console.log(`PASS ${results.length} new note checkout cases`)}finally{await b.close()}
