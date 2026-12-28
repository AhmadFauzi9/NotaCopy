import assert from 'node:assert/strict'
import fs from 'node:fs/promises'
import {chromium} from 'playwright'
const base=process.env.NOTACOPY_URL??'http://localhost:5173',folder='docs/testing/receipt-discount'
await fs.mkdir(folder,{recursive:true})
const browser=await chromium.launch({executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',headless:true})
try{
 for(const width of[399,768,1440])for(const kind of['percent','amount']){
  const page=await browser.newPage({viewport:{width,height:1100}})
  const errors=[];page.on('pageerror',error=>errors.push(error.message))
  await page.addInitScript(()=>localStorage.setItem('notacopy-demo-catalog-v1',JSON.stringify({services:[{id:'discount-qa',code:'FC-A4',name:'Fotokopi A4',kind:'copy',category:'Fotokopi',unit:'lembar',price:250,duplexPrice:350,tiers:[],volumePricingEnabled:false,active:true,paperPricing:{A4:{price:250,duplexPrice:350}}}],paperSizes:[{id:'a4',name:'A4',default:true,active:true,favorite:true}]})))
  await page.goto(base+'/kalkulator')
  await page.evaluate(async()=>{
   const {MockTransactionRepository}=await import('/src/repositories/mock/MockTransactionRepository.ts')
   const original=MockTransactionRepository.prototype.save
   MockTransactionRepository.prototype.save=function(transaction){window.__discountSaved=structuredClone(transaction);return original.call(this,transaction)}
  })
  await page.getByRole('spinbutton',{name:'Jumlah lembar',exact:true}).fill('3')
  await page.getByRole('radio',{name:'Bolak-balik',exact:true}).check()
  await page.getByRole('button',{name:'Buat Nota dari hasil ini',exact:true}).click()
  await page.getByRole('button',{name:'Bayar / Simpan',exact:true}).filter({visible:true}).first().click()
  const checkout=page.getByRole('dialog',{name:'Pembayaran',exact:true})
  await checkout.getByRole('button',{name:'Diskon',exact:true}).click()
  if(kind==='percent'){
   await checkout.getByRole('combobox',{name:'Diskon nota',exact:true}).click()
   await page.getByRole('option',{name:'Persentase',exact:true}).click()
  }
  await checkout.getByRole('spinbutton',{name:'Nilai diskon nota',exact:true}).fill(kind==='percent'?'5':'53')
  await checkout.getByRole('button',{name:'Preview Nota',exact:true}).click()
  const preview=page.getByRole('dialog',{name:'Preview nota',exact:true})
  const label=kind==='percent'?'Diskon (5%)':'Diskon'
  await preview.getByText(label,{exact:true}).waitFor()
  assert.match(await preview.locator('.receipt-totals').innerText(),/Rp\s997/)
  assert.match(await preview.locator('.receipt-totals').innerText(),/Rp\s53/)
  if(kind==='amount')assert.doesNotMatch(await preview.locator('.receipt-totals').innerText(),/%/)
  await preview.screenshot({path:`${folder}/${kind}-${width}.png`})
  await page.emulateMedia({media:'print'})
  assert.ok(await preview.getByText(label,{exact:true}).isVisible())
  await page.emulateMedia({media:'screen'})
  await preview.getByRole('button',{name:'Tutup',exact:true}).click()
  await checkout.getByRole('button',{name:'Simpan tanpa Cetak',exact:true}).click()
  await page.waitForURL('**/transaksi')
  const saved=await page.evaluate(()=>window.__discountSaved)
  assert.deepEqual(saved.discountInput,{type:kind,value:kind==='percent'?5:53})
  assert.equal(saved.discount,53)
  await page.locator('tbody tr').filter({hasText:saved.id}).getByRole('button',{name:/Tindakan/}).click()
  await page.getByRole('menuitem',{name:'Lihat detail',exact:true}).click()
  const detail=page.getByRole('dialog',{name:'Detail nota',exact:true})
  await detail.getByText(label,{exact:true}).waitFor()
  if(width===399){
   const pdfs=await page.evaluate(async()=>{
    const {createReceiptDocument}=await import('/src/domain/receiptDocument.ts')
    const {demoSettings}=await import('/src/domain/defaultSettings.ts')
    const source=await(await fetch('/src/platform/receiptPdf.ts')).text()
    const modulePath=source.match(/["']([^"']*pdfmake_build_pdfmake\.js[^"']*)["']/)[1]
    const module=await import(modulePath),pdf=module.default??module,original=pdf.createPdf
    const {createReceiptPdf}=await import('/src/platform/receiptPdf.ts')
    const result=[]
    for(const paperFormat of['Thermal 58 mm','Thermal 80 mm','A4']){
     let definition
     pdf.createPdf=function(value){definition=value;return original.call(this,value)}
     const document=createReceiptDocument(window.__discountSaved,{...demoSettings,receiptTemplate:{...demoSettings.receiptTemplate,paperFormat}})
     const blob=await createReceiptPdf(document),texts=[]
     const walk=value=>{if(!value||typeof value!=='object')return;if(typeof value.text==='string')texts.push(value.text);for(const child of Object.values(value))if(child&&typeof child==='object'){if(Array.isArray(child))child.forEach(walk);else walk(child)}}
     walk(definition);result.push({paperFormat,texts,bytes:Array.from(new Uint8Array(await blob.arrayBuffer()))})
    }
    pdf.createPdf=original;return result
   })
   for(const pdf of pdfs){
    assert.ok(pdf.texts.some(text=>text.startsWith(label+':')))
    const bytes=Buffer.from(pdf.bytes);assert.equal(bytes.subarray(0,5).toString(),'%PDF-')
    await fs.writeFile(`${folder}/${kind}-${pdf.paperFormat.replaceAll(' ','-')}.pdf`,bytes)
   }
  }
  await detail.getByRole('button',{name:'Edit nota',exact:true}).click()
  await page.getByRole('button',{name:'Bayar / Simpan',exact:true}).filter({visible:true}).first().click()
  await checkout.getByRole('button',{name:'Diskon',exact:true}).click()
  assert.equal(await checkout.getByRole('spinbutton',{name:'Nilai diskon nota',exact:true}).inputValue(),kind==='percent'?'5':'53')
  assert.match(await checkout.getByRole('combobox',{name:'Diskon nota',exact:true}).innerText(),kind==='percent'?/Persentase/:/Nominal Rupiah/)
  assert.deepEqual(errors,[])
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1))
  await page.close()
 }
}finally{await browser.close()}
console.log('PASS Diskon5%/nominal53 -> total997, preview/simpan/detail/edit/print/PDF58-80-A4, 399/768/1440')
