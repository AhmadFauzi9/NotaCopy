import assert from 'node:assert/strict'
import { chromium } from 'playwright'
const native=!!process.env.NOTACOPY_CDP
const browser=native?await chromium.connectOverCDP(process.env.NOTACOPY_CDP):await chromium.launch({executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',headless:true})
const context=native?browser.contexts()[0]:await browser.newContext()
const page=native?context.pages()[0]:await context.newPage()
// Skenario yang berpindah route dengan sengaja menyetujui membuang formulir.
page.on('dialog', dialog => dialog.accept())
const base=native?new URL(page.url()).origin:(process.env.NOTACOPY_URL||'http://127.0.0.1:5233')
const visit=async path=>{await page.goto(base+path);await page.locator('main').first().waitFor()}
let originalShowCustomer
try{
 if(native){await visit('/template');const toggle=page.getByLabel('Tampilkan nama pelanggan');originalShowCustomer=await toggle.isChecked();await toggle.check();await page.getByRole('button',{name:'Simpan template',exact:true}).click();await page.getByRole('status').waitFor()}
 await visit('/buat-nota')
 assert.equal(await page.getByRole('navigation',{name:'Navigasi utama'}).locator('a').count(),6)
 await page.locator('.service-choice').first().click()
 assert.equal(await page.locator('.invoice-item').count(),1)
 assert.equal(await page.getByLabel('Lembar satu sisi item 1').evaluate(e=>e===document.activeElement),true)
 await page.getByLabel('Lembar satu sisi item 1').fill('100')
 await page.getByLabel('Lembar dua sisi item 1').fill('1')
 const before=await page.locator('.invoice-item-price').innerText()
 await page.locator('.invoice-item-editor').getByRole('button',{name:'Ubah Harga'}).click()
 await page.getByLabel('Tarif manual satu sisi item 1').fill('777')
 assert.notEqual(await page.locator('.invoice-item-price').innerText(),before)
 await page.screenshot({path:`docs/testing/ux13-item-${native?'native':'browser'}.png`,fullPage:true})
 await page.getByRole('button',{name:'Bayar / Simpan'}).first().click()
 await page.getByLabel('Nama pelanggan',{exact:true}).fill('Nama Sekali Pakai UX')
 await page.getByRole('button',{name:'Gunakan "Nama Sekali Pakai UX" untuk nota ini saja',exact:true}).click()
 await page.getByRole('radio',{name:'Lunas',exact:true}).check()
 await page.getByRole('button',{name:'Uang Pas'}).click()
 await page.screenshot({path:`docs/testing/ux13-payment-${native?'native':'browser'}.png`,fullPage:true})
 assert.ok(Number(await page.getByLabel('Pembayaran diterima').inputValue())>0)
 await page.getByRole('button',{name:'Preview Nota',exact:true}).click()
 await page.locator('.receipt-preview-modal').waitFor()
 assert.ok((await page.locator('.receipt-preview-modal').innerText()).includes('Nama Sekali Pakai UX'),'Nama bebas tidak tampil pada nota')
 await page.locator('.receipt-preview-modal').getByRole('button',{name:'Tutup',exact:true}).click()
 await page.getByRole('button',{name:'Simpan tanpa Cetak',exact:true}).click()
 await page.waitForURL('**/transaksi')
 assert.ok((await page.locator('tbody').innerText()).includes('Nama Sekali Pakai UX'),'Nama bebas tidak disimpan pada transaksi')
 await visit('/pengaturan')
 await page.getByRole('navigation',{name:'Kategori pengaturan'}).getByRole('button',{name:/Pelanggan/}).click()
 assert.equal(await page.locator('.customer-setting-row').filter({hasText:'Nama Sekali Pakai UX'}).count(),0,'Nama transaksi otomatis menjadi master pelanggan')
 if(!process.env.NOTACOPY_CUSTOMER_ONLY){
 await visit('/transaksi')
 await page.getByRole('tab',{name:'Pembayaran & piutang'}).click()
 await page.getByRole('heading',{name:'Pembayaran & Piutang'}).waitFor()
 await visit('/kalkulator')
 await page.getByRole('button',{name:'Buat Nota dari hasil ini'}).click()
 await page.locator('.invoice-item').waitFor()
 assert.equal(await page.locator('.invoice-item').count(),1)
 await page.getByRole('button',{name:'Simpan Draft',exact:true}).click()
 await page.waitForURL('**/transaksi')
 await page.getByRole('tab',{name:'Draft',exact:true}).click()
 const draftRow=page.locator('tbody tr').first()
 await draftRow.locator('.transaction-menu-trigger').click()
 await page.getByRole('menuitem',{name:'Lihat detail',exact:true}).click()
 await page.getByRole('button',{name:'Edit nota',exact:true}).click()
 await page.getByRole('button',{name:'Bayar / Simpan'}).first().click()
 await page.getByRole('radio',{name:'DP / Sebagian',exact:true}).check()
 await page.getByLabel('Pembayaran diterima').fill('1')
 await page.getByRole('button',{name:'Simpan tanpa Cetak',exact:true}).click()
 await page.waitForURL('**/transaksi')
 await page.getByRole('tab',{name:'Belum lunas',exact:true}).click()
 assert.ok(await page.locator('tbody tr').count()>0,'DP tidak tampil sebagai belum lunas')
 for(const path of ['/','/buat-nota','/kalkulator','/transaksi','/pesanan','/pengaturan','/layanan','/template','/laporan','/backup','/lisensi']){
  await visit(path)
  for(const width of [1440,390]){await page.setViewportSize({width,height:900});assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false,`Overflow ${path} ${width}`);await page.screenshot({path:`docs/testing/ux13-${native?'native-':''}${path.replaceAll('/','')||'beranda'}-${width}.png`,fullPage:true})}
 }
 }
 console.log('PASS UX V1.3 '+(native?'native SQLite':'browser mock')+(process.env.NOTACOPY_CUSTOMER_ONLY?': nama bebas tersimpan pada preview/nota tanpa membuat master pelanggan':': navigation, direct item/focus, independent override, checkout/Uang Pas, final save, receivables tab, calculator transfer, responsive routes and screenshots'))
}finally{if(originalShowCustomer!==undefined){await visit('/template');await page.getByLabel('Tampilkan nama pelanggan').setChecked(originalShowCustomer);await page.getByRole('button',{name:'Simpan template',exact:true}).click();await page.getByRole('status').waitFor()}await browser.close()}
