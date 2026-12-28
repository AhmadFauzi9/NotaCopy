import assert from 'node:assert/strict'
import fs from 'node:fs/promises'
import {chromium} from 'playwright'
const base=process.env.NOTACOPY_URL??'http://localhost:5173',folder='docs/testing/required-customer'
await fs.mkdir(folder,{recursive:true})
const browser=await chromium.launch({executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',headless:true})
try{
 for(const width of[399,768,1440])for(const draft of[false,true]){
  const page=await browser.newPage({viewport:{width,height:1000}})
  await page.goto(base+'/kalkulator')
  await page.evaluate(async()=>{
   const {MockTransactionRepository}=await import('/src/repositories/mock/MockTransactionRepository.ts')
   const original=MockTransactionRepository.prototype.save
   window.__customerSaves=[];window.__prints=0;window.print=()=>window.__prints++
   MockTransactionRepository.prototype.save=function(transaction){window.__customerSaves.push(structuredClone(transaction));return original.call(this,transaction)}
  })
  await page.getByRole('button',{name:'Buat Nota dari hasil ini',exact:true}).click()
  if(draft)await page.getByRole('button',{name:'Simpan Draft',exact:true}).filter({visible:true}).first().click()
  else{
   await page.getByRole('button',{name:'Bayar / Simpan',exact:true}).filter({visible:true}).first().click()
   await page.getByRole('button',{name:'Simpan & Cetak Nota',exact:true}).click()
  }
  const checkout=page.getByRole('dialog',{name:'Pembayaran',exact:true})
  const name=checkout.getByRole('textbox',{name:'Nama pelanggan',exact:true})
  await page.getByText('Isi nama pelanggan agar nota mudah dicari di Transaksi dan Pesanan.',{exact:true}).waitFor()
  assert.equal(await name.getAttribute('aria-invalid'),'true')
  assert.equal(await page.evaluate(()=>window.__customerSaves.length),0)
  assert.equal(await page.evaluate(()=>window.__prints),0)
  await checkout.getByRole('button',{name:'Preview Nota',exact:true}).click()
  assert.equal(await page.getByRole('dialog',{name:'Preview nota',exact:true}).count(),0)
  assert.equal(await page.getByRole('button',{name:'Pelanggan umum tanpa identitas',exact:true}).count(),0)
  await name.fill('   ')
  await checkout.getByRole('button',{name:draft?'Simpan Draft':'Simpan tanpa Cetak',exact:true}).click()
  assert.equal(await page.evaluate(()=>window.__customerSaves.length),0)
  await checkout.screenshot({path:`${folder}/${draft?'draft':'final'}-${width}.png`})
  if(draft)await name.fill('  Pelanggan Uji Draft  ')
  else{
   await checkout.getByRole('button',{name:'Kembali ke item',exact:true}).click()
   await page.getByRole('button',{name:'Smart Input',exact:true}).click()
   await page.getByRole('textbox',{name:'Pesan transaksi',exact:true}).fill('atas nama Pelanggan Uji Chat')
   await page.getByRole('button',{name:'Kirim',exact:true}).click()
   await page.getByRole('button',{name:'Bayar / Simpan',exact:true}).filter({visible:true}).first().click()
  }
  if(!draft)await checkout.getByRole('checkbox',{name:'Pesanan tertunda / dikerjakan nanti',exact:true}).check()
  await checkout.getByRole('button',{name:draft?'Simpan Draft':'Simpan tanpa Cetak',exact:true}).click()
  await page.waitForURL('**/transaksi')
  const saves=await page.evaluate(()=>window.__customerSaves)
  assert.equal(saves.length,1)
  assert.equal(saves[0].customer,draft?'Pelanggan Uji Draft':'Pelanggan Uji Chat')
  assert.equal(saves[0].customerId,undefined)
  assert.equal(!!saves[0].draft,draft)
  if(draft)await page.getByRole('tab',{name:'Draft',exact:true}).click()
  await page.locator('.advanced-filters summary').click()
  await page.getByRole('textbox',{name:'Cari nomor nota atau pelanggan',exact:true}).fill(saves[0].customer)
  await page.locator('tbody tr').filter({hasText:saves[0].customer}).waitFor()
  if(!draft){
   await page.getByRole('link',{name:'Pesanan',exact:true}).filter({visible:true}).first().click()
   await page.getByRole('textbox',{name:'Cari nota atau pelanggan',exact:true}).fill(saves[0].customer)
   await page.locator('tbody tr').filter({hasText:saves[0].customer}).waitFor()
  }
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1))
  await page.close()
 }
}finally{await browser.close()}
console.log('PASS wajib nama kosong/spasi blok draft-final-cetak, inline warning, isi teks/chat tersimpan sekali dan pencarian, 399/768/1440')
