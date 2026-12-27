import assert from 'node:assert/strict'
import fs from 'node:fs/promises'
import path from 'node:path'
import { chromium } from 'playwright'
import { getDocument } from 'pdfjs-dist/legacy/build/pdf.mjs'
const browser=await chromium.connectOverCDP(process.env.NOTACOPY_CDP||'http://127.0.0.1:9240')
const page=browser.contexts()[0].pages()[0]
const invoke=(command,args)=>page.evaluate(({command,args})=>window.__TAURI_INTERNALS__.invoke(command,args),{command,args})
const file='docs/testing/goal03-production-state.json'
const visit=async route=>{await page.goto(new URL(route,page.url()).href);await page.locator('h1').first().waitFor()}
try{
 assert.match(page.url(),/^https?:\/\/tauri\.localhost/,'Runtime harus menggunakan frontend bundled')
 if(process.argv.includes('--reopen')){
  const previous=JSON.parse(await fs.readFile(file,'utf8'))
  const rows=await invoke('load_transactions')
  assert.deepEqual(rows.find(t=>t.id===previous.id),previous)
  await visit('/transaksi');await page.locator('tbody tr').filter({hasText:previous.customer}).first().getByRole('button',{name:'Detail',exact:true}).click()
  assert.ok((await page.locator('.invoice-detail').innerText()).includes(previous.customer))
  console.log('PASS native production restart: exact invoice/payment/snapshot/history persistence and archive UI')
 }else{
  await visit('/buat-nota')
  const resources=await page.evaluate(()=>performance.getEntriesByType('resource').map(e=>e.name).filter(s=>/^https?:/.test(s)&&!['tauri.localhost','ipc.localhost'].includes(new URL(s).hostname)))
  assert.deepEqual(resources,[])
  await page.evaluate(()=>{window.__printRequests=0;window.print=()=>{window.__printRequests++}})
  await page.locator('.service-choice').first().click()
  await page.getByLabel('Lembar satu sisi item 1').fill('3');await page.getByLabel('Lembar dua sisi item 1').fill('2')
  await page.locator('.invoice-item-editor').getByRole('button',{name:'Ubah Harga'}).click()
  await page.getByLabel('Tarif manual satu sisi item 1').fill('777');await page.getByLabel('Tarif manual dua sisi item 1').fill('888')
  await page.getByRole('button',{name:'Bayar / Simpan'}).first().click()
  const customer='QA Desktop '+Date.now()
  await page.getByLabel('Nama pelanggan',{exact:true}).fill(customer);await page.getByLabel('Nama pelanggan',{exact:true}).press('Enter')
  await page.locator('.invoice-optional summary').click();await page.getByLabel('Nilai diskon nota').fill('100');await page.getByLabel('Pembayaran diterima',{exact:true}).fill('1000')
  await page.getByRole('button',{name:'Simpan & Cetak Nota',exact:true}).dblclick()
  await page.locator('.receipt-preview-modal').waitFor()
  await page.waitForFunction(()=>window.__printRequests===1)
  const rows=await invoke('load_transactions');const matching=rows.filter(t=>t.customer===customer)
  assert.equal(matching.length,1,'Double click Simpan & Cetak membuat transaksi ganda')
  const saved=matching[0];assert.equal(saved.payments[0].amount,1000);assert.equal(saved.items[0].calculation.singleSidedOverride,777);assert.equal(saved.items[0].calculation.doubleSidedOverride,888)
  assert.equal(saved.items[0].calculation.subtotal,4107)
  await page.locator('.receipt-preview-modal').getByRole('button',{name:'Tutup',exact:true}).click()
  await page.keyboard.press('Control+Enter');await page.waitForURL('**/transaksi')
  assert.equal((await invoke('load_transactions')).filter(t=>t.customer===customer).length,1,'Menyimpan kembali setelah cetak menggandakan nota')
  await page.locator('tbody tr').filter({hasText:customer}).first().getByRole('button',{name:'Detail',exact:true}).click()
  await page.getByRole('button',{name:'Cetak ulang nota',exact:true}).click()
  assert.equal(await page.evaluate(()=>window.__printRequests),2)
  assert.deepEqual((await invoke('load_transactions')).find(t=>t.id===saved.id),saved,'Cetak ulang mengubah transaksi')
  await fs.writeFile(file,JSON.stringify(saved,null,2))
  const bytes=await fs.readFile('docs/testing/pdf/A4-export.pdf');const output=path.resolve('docs/testing/pdf/native-saved.pdf')
  await invoke('save_pdf_file',{path:output,bytes:Array.from(bytes),overwrite:true})
  const reopened=await fs.readFile(output);assert.deepEqual(reopened,bytes)
  const pdf=await getDocument({data:new Uint8Array(reopened)}).promise;assert.ok(pdf.numPages>0);await pdf.destroy()
  await page.screenshot({path:'docs/testing/goal03-production-ui.png',fullPage:true})
  console.log('PASS native production: bundled/local resources, independent overrides, discount/DP, atomic final, double-click/re-save protection, reprint immutability, native PDF write and independent reopen (print dialog stubbed)')
 }
}finally{await browser.close()}
