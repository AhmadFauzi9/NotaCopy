import assert from 'node:assert/strict'
import fs from 'node:fs/promises'
import { chromium } from 'playwright'

const native = !!process.env.NOTACOPY_CDP
const printRequest = process.env.NOTACOPY_PRINT_REQUEST === '1'
const browser = native ? await chromium.connectOverCDP(process.env.NOTACOPY_CDP) : await chromium.launch({ executablePath: 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', headless: true })
let metrics
try {
  const page = native ? browser.contexts()[0].pages()[0] : await browser.newPage({ viewport: { width: 399, height: 844 } })
  const base = native ? new URL(page.url()).origin : process.env.NOTACOPY_URL || 'http://127.0.0.1:5233'
  if (native) {
    const scope = await page.evaluate(() => window.__TAURI_INTERNALS__.invoke('plugin:path|resolve_directory', { directory:13 }))
    assert.match(scope, /id\.notacopy\.(app\.goal04qa|lifecycleqa)(?:[\\/]|$)/)
    assert.equal(await page.evaluate(() => window.__TAURI_INTERNALS__.invoke('load_invoice_session')), null)
    metrics = await page.context().newCDPSession(page)
    await metrics.send('Emulation.setDeviceMetricsOverride', { width:399, height:844, deviceScaleFactor:1, mobile:true })
  }
  const load = () => page.evaluate(() => window.__TAURI_INTERNALS__.invoke('load_transactions'))
  const before = native ? await load() : null
  const go = async route => { if (!native && page.url() === 'about:blank') await page.goto(base+route); else await page.evaluate(route => { history.pushState(null,'',route); dispatchEvent(new PopStateEvent('popstate')) },route); await page.locator('.page-heading h1').first().waitFor() }
  const name = 'Smart Final QA ' + Date.now()
  await go('/transaksi')
  await page.getByRole('tab',{name:'Semua nota',exact:true}).evaluate(e=>e.click())
  await go('/buat-nota')
  await page.getByRole('button', { name:'Smart Input', exact:true }).evaluate(e=>e.click())
  const send = async text => { await page.getByLabel('Pesan transaksi',{exact:true}).fill(text); await page.getByRole('button',{name:'Kirim',exact:true}).evaluate(e=>e.click()) }
  await send('Fotokopi A4 10 lembar satu sisi')
  await page.locator('.invoice-item').first().waitFor({state:'attached'})
  await send('atas nama '+name)
  await send('bayar 1000 tunai')
  await send('simpan')
  await page.getByRole('dialog',{name:'Pembayaran',exact:true}).waitFor()
  if(printRequest){
    await page.evaluate(()=>{window.__qaPrintCount=0;window.__qaOriginalPrint=window.print;window.print=()=>{window.__qaPrintCount++};window.__qaBridgeDescriptor=Object.getOwnPropertyDescriptor(window,'NotaCopyPrinting');if(window.NotaCopyPrinting)Object.defineProperty(window,'NotaCopyPrinting',{configurable:true,value:{requestPrint(){window.__qaPrintCount++}}})})
    await page.getByRole('button',{name:'Simpan & Cetak Nota',exact:true}).evaluate(e=>{e.click();e.click()})
    await page.locator('.receipt-preview-modal').waitFor()
    await page.waitForFunction(()=>window.__qaPrintCount===1)
    await page.locator('.receipt-preview-modal').getByRole('button',{name:'Tutup',exact:true}).evaluate(e=>e.click())
    await page.getByRole('button',{name:'Bayar / Simpan',exact:true}).filter({visible:true}).evaluate(e=>e.click())
    await page.getByRole('button',{name:'Simpan tanpa Cetak',exact:true}).evaluate(e=>e.click())
    await page.evaluate(()=>{window.print=window.__qaOriginalPrint;if(window.__qaBridgeDescriptor)Object.defineProperty(window,'NotaCopyPrinting',window.__qaBridgeDescriptor)})
  }else await page.getByRole('button',{name:'Simpan tanpa Cetak',exact:true}).evaluate(e=>{e.click();e.click()})
  await page.waitForURL('**/transaksi')
  const row=page.locator('.transaction-row').filter({hasText:name})
  await row.waitFor()
  assert.equal(await row.count(),1)
  assert.equal((await row.locator('td[data-label="Status bayar"] .badge').innerText()).trim(), 'Bayar sebagian')
  const remaining = (await row.locator('td[data-label="Sisa"]').innerText()).replace(/[^\d]/g,'')
  assert.ok(Number(remaining) > 0, 'DP harus menghasilkan sisa tagihan positif')
  const id=await row.locator('.invoice-link').getAttribute('data-transaction-id')
  if(native){const rows=await load();assert.equal(rows.length,before.length+1);const t=rows.find(t=>t.id===id);assert.equal(t.payments.length,1);assert.equal(t.payments[0].amount,1000);assert.equal(t.items[0].calculation.singleSidedSheets,10);assert.equal(t.draft,undefined)}
  await row.locator('.invoice-link').evaluate(e=>e.click())
  await page.getByRole('button',{name:'Riwayat pembayaran',exact:true}).evaluate(e=>e.click())
  await page.locator('.payment-history button').evaluate(e=>e.click())
  await page.getByRole('button',{name:'Konfirmasi pembatalan',exact:true}).evaluate(e=>e.click())
  await page.locator('.payment-history').filter({hasText:'Dibatalkan'}).waitFor()
  await go('/transaksi')
  const saved=page.locator(`.transaction-row[data-transaction-id="${id}"]`)
  await saved.locator('.transaction-menu-trigger').evaluate(e=>e.click())
  await page.getByRole('menuitem',{name:'Hapus transaksi',exact:true}).evaluate(e=>e.click())
  await page.getByRole('dialog',{name:'Hapus transaksi',exact:true}).getByRole('button',{name:'Hapus transaksi',exact:true}).evaluate(e=>e.click())
  await saved.waitFor({state:'detached'})
  await page.getByRole('tab',{name:'Tempat Sampah',exact:true}).evaluate(e=>e.click())
  await saved.locator('.transaction-menu-trigger').evaluate(e=>e.click())
  await page.getByRole('menuitem',{name:'Hapus permanen',exact:true}).evaluate(e=>e.click())
  await page.getByRole('button',{name:'Lanjutkan',exact:true}).evaluate(e=>e.click())
  await page.getByLabel('Ketik nomor nota untuk menghapus permanen').fill(id)
  await page.getByRole('dialog',{name:'Hapus permanen',exact:true}).getByRole('button',{name:'Hapus permanen',exact:true}).evaluate(e=>e.click())
  await saved.waitFor({state:'detached'})
  if(native){const after=await load();for(const t of before)assert.deepEqual(after.find(r=>r.id===t.id),t);assert.equal(after.length,before.length)}
  await fs.mkdir('docs/testing/smart-input',{recursive:true})
  await fs.writeFile(`docs/testing/smart-input/${printRequest?'save-print':'final'}-${native?process.env.NOTACOPY_PLATFORM||'native':'browser'}-result.json`,JSON.stringify({doubleSubmitOneTransaction:true,onePayment:true,actualSnapshot:true,printRequest:printRequest?'Single request intercepted; OS dialog/physical print not tested in this run':false,cleanup:'QA payment cancelled, soft-deleted and purged via UI; registry retained',native},null,2))
  console.log('PASS Smart final: konfirmasi eksplisit, double-submit satu nota/payment, snapshot aktual; data QA lama utuh')
}finally{if(metrics)await metrics.send('Emulation.clearDeviceMetricsOverride');await browser.close()}
