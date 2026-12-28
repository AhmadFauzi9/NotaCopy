import assert from 'node:assert/strict'
import fs from 'node:fs/promises'
import {chromium} from 'playwright'
const base=process.env.NOTACOPY_URL??'http://localhost:5173'
const folder='docs/testing/named-items'
await fs.mkdir(folder,{recursive:true})
const browser=await chromium.launch({executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',headless:true})
const rate={price:250,duplexPrice:350,tiers:[{minimumQuantity:1,maximumQuantity:9,price:250,duplexPrice:350},{minimumQuantity:10,maximumQuantity:null,price:200,duplexPrice:300}]}
const service={id:'name-a4',name:'Fotokopi A4',code:'FC-A4',category:'Fotokopi',unit:'lembar',kind:'copy',active:true,favorite:true,volumePricingEnabled:true,...rate,paperPricing:{A4:rate}}
const catalog={services:[service,{...service,id:'name-f4',name:'Fotokopi F4',code:'FC-F4',volumePricingEnabled:false,paperPricing:{F4:{price:350,duplexPrice:450}}}],paperSizes:['A4','F4'].map(name=>({id:name,name,active:true,default:name==='A4',favorite:true}))}
try{
 for(const width of[399,768,1440]){
  const page=await browser.newPage({viewport:{width,height:1100}})
  const errors=[];page.on('pageerror',e=>{errors.push(e.message);console.error('pageerror',width,e.message)})
  await page.addInitScript(c=>localStorage.setItem('notacopy-demo-catalog-v1',JSON.stringify(c)),catalog)
  await page.goto(base+'/buat-nota')
  await page.evaluate(async()=>{
   const {MockTransactionRepository}=await import('/src/repositories/mock/MockTransactionRepository.ts')
   const original=MockTransactionRepository.prototype.save
   MockTransactionRepository.prototype.save=function(transaction){window.__savedNamed=structuredClone(transaction);return original.call(this,transaction)}
   window.__printCount=0;window.print=()=>window.__printCount++
  })
  await page.getByRole('button',{name:'Smart Input',exact:true}).click()
  const send=async text=>{await page.getByRole('textbox',{name:'Pesan transaksi',exact:true}).fill(text);await page.getByRole('button',{name:'Kirim',exact:true}).click()}
  const count=async number=>page.waitForFunction(n=>document.querySelectorAll('.invoice-item').length===n,number)
  await send('Fotocopy A4 untuk KTP 5 lembar satu sisi');await count(1)
  await send('Fotocopy A4 untuk Ijazah 10 lembar satu sisi');await count(2)
  await send('Fotocopy F4 untuk Surat pengantar 10 lembar satu sisi');await count(3)
  const record=page.locator('.smart-form-record').filter({hasText:'Ijazah'})
  await record.getByRole('button',{name:'Edit Item',exact:true}).click()
  const form=page.getByRole('form',{name:'Lengkapi layanan',exact:true})
  await form.getByRole('textbox',{name:'Nama item',exact:true}).fill('Rapor')
  await form.getByRole('button',{name:'Gunakan item',exact:true}).click()
  await count(3)
  await send('atas nama Uji Nama Item')
  await page.getByRole('button',{name:'Simpan Draft',exact:true}).filter({visible:true}).first().click()
  await page.waitForURL('**/transaksi')
  let saved=await page.evaluate(()=>window.__savedNamed)
  assert.deepEqual(saved.items.map(i=>i.itemName),['KTP','Rapor','Surat pengantar'])
  assert.deepEqual(saved.items.map(i=>i.calculation.subtotal),[1250,2000,3500])
  await page.getByRole('tab',{name:'Draft',exact:true}).click()
  let row=page.locator('tbody tr').filter({hasText:'Uji Nama Item'})
  await row.getByRole('button',{name:/Tindakan/}).click()
  await page.getByRole('menuitem',{name:'Edit nota',exact:true}).click()
  await page.locator('.invoice-item').first().waitFor({state:'attached'})
  await page.getByRole('button',{name:'Input manual',exact:true}).click()
  await page.getByRole('button',{name:'Ubah item 1',exact:true}).click()
  assert.equal(await page.getByRole('textbox',{name:'Nama item 1',exact:true}).inputValue(),'KTP')
  await page.getByRole('textbox',{name:'Nama item 1',exact:true}).fill('KTP pemohon')
  await page.getByRole('button',{name:'Bayar / Simpan',exact:true}).filter({visible:true}).first().click()
  const checkout=page.getByRole('dialog',{name:'Pembayaran',exact:true})
  await checkout.getByRole('button',{name:'Diskon',exact:true}).click()
  await page.getByRole('spinbutton',{name:'Nilai diskon nota',exact:true}).fill('100')
  await checkout.getByRole('radio',{name:'DP / Sebagian',exact:true}).check()
  await checkout.getByRole('spinbutton',{name:'Pembayaran diterima',exact:true}).fill('1000')
  await checkout.getByRole('button',{name:'Preview Nota',exact:true}).click()
  const preview=page.getByRole('dialog',{name:'Preview nota',exact:true})
  await preview.waitFor()
  assert.equal(await preview.locator('.receipt-service-group').count(),2)
  assert.deepEqual(await preview.locator('.receipt-service-group > .receipt-row-name').allTextContents(),['Fotokopi A4','Fotokopi F4'])
  assert.deepEqual(await preview.locator('.receipt-item-name').allTextContents(),['KTP pemohon','Rapor','Surat pengantar'])
  assert.match(await preview.locator('.receipt-totals').innerText(),/6\.650/)
  assert.match(await preview.locator('.receipt-totals').innerText(),/5\.650/)
  assert.doesNotMatch(await preview.innerText(),/Dokumen [12]/)
  await preview.screenshot({path:`${folder}/preview-${width}.png`})
  await preview.getByRole('button',{name:'Cetak nota',exact:true}).click()
  assert.equal(await page.evaluate(()=>window.__printCount),1)
  await page.emulateMedia({media:'print'})
  assert.deepEqual(await preview.locator('.receipt-item-name').allTextContents(),['KTP pemohon','Rapor','Surat pengantar'])
  await page.emulateMedia({media:'screen'})
  await preview.getByRole('button',{name:'Tutup',exact:true}).click()
  await checkout.getByRole('button',{name:'Simpan tanpa Cetak',exact:true}).click()
  await page.waitForURL('**/transaksi')
  saved=await page.evaluate(()=>window.__savedNamed)
  assert.equal(saved.draft,undefined)
  assert.deepEqual(saved.items.map(i=>i.itemName),['KTP pemohon','Rapor','Surat pengantar'])
  assert.equal(saved.payments[0].amount,1000)
  // PDF nyata dan definisi kontennya memakai pengelompokan yang sama.
  const artifacts=await page.evaluate(async()=>{
   const {createReceiptDocument}=await import('/src/domain/receiptDocument.ts')
   const {demoSettings}=await import('/src/domain/defaultSettings.ts')
   const source=await(await fetch('/src/platform/receiptPdf.ts')).text()
   const modulePath=source.match(/["']([^"']*pdfmake_build_pdfmake\.js[^"']*)["']/)?.[1]
   if(!modulePath)throw new Error('Vite PDF module not found')
   const module=await import(modulePath)
   const pdf=module.default??module,original=pdf.createPdf
   const {createReceiptPdf}=await import('/src/platform/receiptPdf.ts')
   const result=[]
   for(const paperFormat of ['Thermal 58 mm','Thermal 80 mm','A4']){
    let definition
    pdf.createPdf=function(value){definition=value;return original.call(this,value)}
    const doc=createReceiptDocument(window.__savedNamed,{...demoSettings,receiptTemplate:{...demoSettings.receiptTemplate,paperFormat}})
    const blob=await Promise.race([createReceiptPdf(doc),new Promise((_,reject)=>setTimeout(()=>reject(new Error('PDF timeout '+paperFormat)),15000))])
    const texts=[]
    const walk=value=>{if(!value||typeof value!=='object')return;if(typeof value.text==='string')texts.push(value.text);for(const nested of Object.values(value))if(nested&&typeof nested==='object'){if(Array.isArray(nested))nested.forEach(walk);else walk(nested)}}
    walk(definition)
    result.push({paperFormat,texts,bytes:Array.from(new Uint8Array(await blob.arrayBuffer()))})
   }
   pdf.createPdf=original
   return result
  })
  for(const artifact of artifacts){
   assert.equal(artifact.texts.filter(t=>t==='Fotokopi A4').length,1)
   assert.ok(artifact.texts.some(t=>t.includes('KTP pemohon')))
   assert.ok(artifact.texts.some(t=>t.includes('Rapor')))
   assert.ok(artifact.texts.some(t=>t.includes('Surat pengantar')))
   const bytes=Buffer.from(artifact.bytes);assert.equal(bytes.subarray(0,5).toString(),'%PDF-')
   if(width===399)await fs.writeFile(`${folder}/${artifact.paperFormat.replaceAll(' ','-')}.pdf`,bytes)
  }
  row=page.locator('tbody tr').filter({hasText:'Uji Nama Item'})
  await row.getByRole('button',{name:/Tindakan/}).click()
  await page.getByRole('menuitem',{name:'Lihat detail',exact:true}).click()
  const detail=page.getByRole('dialog',{name:'Detail nota',exact:true})
  assert.deepEqual(await detail.locator('.receipt-item-name').allTextContents(),['KTP pemohon','Rapor','Surat pengantar'])
  await detail.screenshot({path:`${folder}/saved-${width}.png`})
  await detail.getByRole('button',{name:'Edit nota',exact:true}).click()
  await page.getByRole('button',{name:'Ubah item 1',exact:true}).click()
  assert.equal(await page.getByRole('textbox',{name:'Nama item 1',exact:true}).inputValue(),'KTP pemohon')
  assert.deepEqual(errors,[])
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1))
  await page.close()
 }
}finally{await browser.close()}
console.log('PASS nama item chat/manual/edit tanpa duplikasi/draft-final, kelompok A4-F4, tier per item, diskon-DP, HTML-print dan PDF58/80/A4, 399/768/1440')
