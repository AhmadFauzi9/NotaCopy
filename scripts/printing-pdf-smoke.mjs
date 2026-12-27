import assert from 'node:assert/strict'
import fs from 'node:fs/promises'
import { chromium } from 'playwright'
import { getDocument, OPS } from 'pdfjs-dist/legacy/build/pdf.mjs'
import { createRequire } from 'node:module'
const { createCanvas } = createRequire(import.meta.resolve('pdfjs-dist/legacy/build/pdf.mjs'))('@napi-rs/canvas')
const browser=await chromium.launch({executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',headless:true})
const context=await browser.newContext({viewport:{width:1440,height:1000}})
const page=await context.newPage()
// Tiap ukuran memakai formulir QA baru; perpindahan berikutnya membuang formulir sebelumnya.
page.on('dialog', dialog => dialog.accept())
const base=process.env.NOTACOPY_URL||'http://127.0.0.1:5233'
const sizes={'A4':[210,297],'A5':[148,210],'A6':[105,148],'F4':[210,330],'Thermal 58 mm':[58,null],'Thermal 80 mm':[80,null],'Custom':[123,234]}
const canvas=createCanvas(240,40);const ctx=canvas.getContext('2d');ctx.fillStyle='#2563eb';ctx.fillRect(0,0,240,40);ctx.fillStyle='white';ctx.font='20px sans-serif';ctx.fillText('Logo QA',10,28)
await fs.mkdir('docs/testing/pdf',{recursive:true})
async function validate(bytes,width,height,expected,count,tolerance=.02){
 const pdf=await getDocument({data:new Uint8Array(bytes),useSystemFonts:true}).promise
 let text='',images=0
 for(let i=1;i<=pdf.numPages;i++){const p=await pdf.getPage(i);assert.ok(Math.abs(p.view[2]*25.4/72-width)<tolerance);if(height)assert.ok(Math.abs(p.view[3]*25.4/72-height)<tolerance);const pageText=(await p.getTextContent()).items.map(x=>x.str||'').join(' ');assert.ok(pageText.trim(),'Halaman kosong tambahan');text+=' '+pageText;images+=(await p.getOperatorList()).fnArray.filter(fn=>fn===OPS.paintImageXObject).length}
 assert.ok(text.replaceAll(/\s/g,'').includes(expected),`Nominal hilang: ${expected}`)
 assert.equal((text.replaceAll(/\s+/g,' ').match(/Fotokopi A4/g)||[]).length,count,'Item nota terpotong atau terduplikasi')
 assert.equal((text.match(/\bTOTAL\b/gi)||[]).length,1,'Ringkasan total terduplikasi')
 assert.ok(images>0,'Logo tidak dirender')
 assert.ok(!text.includes('Simpan PDF'),'Tombol UI ikut tercetak')
 const normalized=text.replaceAll(/\s+/g,' ')
 assert.ok(normalized.includes('Satu sisi')&&normalized.includes('Dua sisi'),'Rincian tarif sisi tidak tampil')
 assert.ok(normalized.includes('777')&&normalized.includes('888'),'PDF tidak memakai kedua tarif aktual snapshot')
 if(width>80)assert.ok(normalized.includes('Harga satuan')&&normalized.includes('Jumlah harga'),'Kolom rincian nota pelanggan tidak tampil')
 assert.ok(normalized.includes('Status pembayaran'),'Status pembayaran tidak tampil')
 assert.ok(!/Tarif otomatis|Override tarif|Harga grosir mulai|Metadata snapshot|Tier mulai/i.test(text),'Rincian internal bocor ke PDF')
 const pages=pdf.numPages;await pdf.destroy();return pages
}
try{
 for(const [paper,[width,height]] of Object.entries(sizes)){
  await page.goto(base+'/template')
  await page.getByLabel('Ukuran nota').selectOption(paper)
  if(paper==='Custom'){await page.getByLabel('Lebar custom (mm)').fill('123');await page.getByLabel('Tinggi custom (mm)').fill('234')}
  const webp = paper==='Thermal 80 mm'
  await page.getByLabel('Logo usaha (maksimal 2 MB)').setInputFiles({name:webp?'qa-logo.webp':'qa-logo.png',mimeType:webp?'image/webp':'image/png',buffer:canvas.toBuffer(webp?'image/webp':'image/png')})
  await page.locator('.receipt-preview-workspace .receipt-logo').waitFor()
  await page.getByRole('button',{name:'Simpan desain nota',exact:true}).click();await page.getByRole('status').waitFor()
  await page.getByRole('navigation',{name:'Navigasi utama'}).locator('a[href="/pengaturan"]').click()
  await page.getByRole('navigation',{name:'Kategori pengaturan'}).getByRole('button',{name:/Layanan & harga/}).click()
  await page.getByLabel('Nama layanan',{exact:true}).fill('Fotokopi A4 — dokumen pelanggan dengan nama layanan panjang untuk pengujian cetak')
  await page.locator('a.primary-create[href="/buat-nota"]').click()
  const count=paper==='A6'?50:3
  for(let i=0;i<count;i++)await page.locator('.service-choice').filter({hasText:'Fotokopi A4'}).first().click()
  await page.getByRole('button',{name:'Ubah item 1',exact:true}).click()
  await page.getByLabel('Lembar satu sisi item 1').fill('3')
  await page.getByLabel('Lembar dua sisi item 1').fill('2')
  await page.getByRole('button',{name:'Ubah Harga'}).first().click()
  await page.getByLabel('Tarif manual satu sisi item 1').fill('777')
  await page.getByLabel('Tarif manual dua sisi item 1').fill('888')
  await page.getByRole('button',{name:'Bayar / Simpan'}).first().click()
  await page.getByLabel('Nama pelanggan',{exact:true}).fill('Sekolah Contoh dengan nama pelanggan panjang untuk validasi nota')
  await page.getByLabel('Nama pelanggan',{exact:true}).press('Enter')
  await page.locator('.invoice-optional summary').click();await page.getByLabel('Nilai diskon nota').fill('100')
  await page.getByRole('radio',{name:'DP / Sebagian',exact:true}).check()
  await page.getByLabel('Pembayaran diterima',{exact:true}).fill('500')
  await page.getByRole('button',{name:'Preview Nota',exact:true}).click()
  if(['A4','Thermal 58 mm'].includes(paper)) await page.locator('.receipt-preview-modal').screenshot({path:`docs/testing/receipt-design-v13-${paper==='A4'?'a4':'thermal-58'}.png`})
  const expected=`Rp${((count-1)*300+4107-100).toLocaleString('id-ID')}`
  const downloadPromise=page.waitForEvent('download');await page.getByRole('button',{name:'Simpan PDF',exact:true}).click();const download=await downloadPromise
  const exported=await fs.readFile(await download.path())
  const slug=paper.replaceAll(' ','-');await fs.writeFile(`docs/testing/pdf/${slug}-export.pdf`,exported)
  const exportPages=await validate(exported,width,height,expected,count)
  await page.emulateMedia({media:'print'})
  const wrappers=await page.locator('body *:has(.receipt-print-root)').evaluateAll(elements=>elements.map(element=>{
   const style=getComputedStyle(element)
   return {background:style.backgroundColor,minHeight:style.minHeight,shadow:style.boxShadow}
  }))
  for(const wrapper of wrappers){
   assert.equal(wrapper.background,'rgba(0, 0, 0, 0)','Latar pembungkus aplikasi ikut tercetak')
   assert.equal(wrapper.minHeight,'0px','Tinggi minimum pembungkus menambah ruang cetak')
   assert.equal(wrapper.shadow,'none','Bayangan pembungkus ikut tercetak')
  }
  const printed=await page.pdf({preferCSSPageSize:true,printBackground:true})
  await fs.writeFile(`docs/testing/pdf/${slug}-print.pdf`,printed)
  // Chromium rounds physical page sizes to device pixels (up to about 0.265 mm).
  const printPages=await validate(printed,width,height,expected,count,.3)
  await page.emulateMedia({media:'screen'})
  console.log(`PASS ${paper}: PDF export ${exportPages} pages, Chromium print ${printPages} pages, text/items/total/logo source/dimensions`)
 }
}finally{await browser.close()}
