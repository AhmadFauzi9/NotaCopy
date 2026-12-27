import assert from 'node:assert/strict'
import fs from 'node:fs/promises'
import { chromium } from 'playwright'

const native = !!process.env.NOTACOPY_CDP
const browser = native ? await chromium.connectOverCDP(process.env.NOTACOPY_CDP) : await chromium.launch({ executablePath: 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', headless: true })
const folder = 'docs/testing/smart-input'
await fs.mkdir(folder, { recursive: true })
let metrics
let originalCatalog
let qaPage
try {
  const page = native ? browser.contexts()[0].pages()[0] : await browser.newPage({ viewport: { width: 1440, height: 1000 } })
  qaPage = page
  const base = native ? new URL(page.url()).origin : process.env.NOTACOPY_URL || 'http://127.0.0.1:5233'
  if (native) {
    const scope = await page.evaluate(() => window.__TAURI_INTERNALS__.invoke('plugin:path|resolve_directory', { directory: 13 }))
    assert.match(scope, /id\.notacopy\.(app\.goal04qa|lifecycleqa)(?:[\\/]|$)/)
    assert.equal(await page.evaluate(() => window.__TAURI_INTERNALS__.invoke('load_invoice_session')), null)
    metrics = await page.context().newCDPSession(page)
    await metrics.send('Emulation.setDeviceMetricsOverride', { width: 399, height: 844, deviceScaleFactor: 1, mobile: true })
    originalCatalog = await page.evaluate(() => window.__TAURI_INTERNALS__.invoke('load_catalog'))
    // Katalog QA aktual hanya berisi fotokopi; tambahkan satu fixture jasa untuk
    // skenario multi-layanan, lalu pulihkan katalog persis pada finally.
    if (!originalCatalog.services.some(s => s.active && /jilid/i.test(s.name))) {
      await page.evaluate(catalog => window.__TAURI_INTERNALS__.invoke('save_catalog', { catalog }), { ...originalCatalog, services: [...originalCatalog.services, { id: 'smart-qa-bind', code: 'SI-JLD', name: 'Jilid QA', category: 'Lainnya', kind: 'unit', unit: 'buku', price: 1000, volumePricingEnabled: false, tiers: [], active: true }] })
      await page.reload()
      await page.locator('.page-heading h1').first().waitFor()
    }
  }
  // Native run intentionally creates one QA draft, then cleans it through UI.
  if (!native) await page.goto(base + '/buat-nota')
  else { await page.evaluate(() => { history.pushState(null,'','/buat-nota'); dispatchEvent(new PopStateEvent('popstate')) }) }
  await page.getByRole('button', { name: 'Smart Input', exact: true }).evaluate(e => e.click())
  const send = async text => { await page.getByLabel('Pesan transaksi', { exact: true }).fill(text); await page.getByRole('button', { name: 'Kirim', exact: true }).evaluate(e => e.click()) }
  await send('Fotokopi A4 7 halaman 3 rangkap bolak-balik')
  const recap = page.getByRole('button',{name:'Rekap item (1)',exact:true})
  if(await recap.isVisible())await recap.evaluate(e=>e.click())
  await page.locator('.invoice-item').first().waitFor({state:'attached'})
  await page.getByRole('button', { name: 'Ubah item 1', exact: true }).evaluate(e => e.click())
  assert.equal(await page.getByLabel('Halaman item 1', { exact: true }).inputValue(), '7')
  assert.equal(await page.getByLabel('Rangkap item 1', { exact: true }).inputValue(), '3')
  assert.match(await page.locator('.item-total').first().innerText(), /3 satu sisi/)
  assert.match(await page.locator('.item-total').first().innerText(), /9 dua sisi/)
  await page.getByRole('button', { name: 'Ubah item 1', exact: true }).evaluate(e => e.click())
  const closeRecap = page.getByRole('button',{name:'Tutup rekap',exact:true})
  if(await closeRecap.isVisible())await closeRecap.evaluate(e=>e.click())
  const totalBefore = await page.locator('.smart-total strong').innerText()
  await send('ubah item 1 tarif satu sisi 777')
  await page.getByRole('form', { name: 'Lengkapi layanan' }).waitFor()
  await page.getByRole('button', { name: 'Gunakan item', exact: true }).evaluate(e => e.click())
  assert.notEqual(await page.locator('.smart-total strong').innerText(), totalBefore)
  await send('undo')
  assert.equal(await page.locator('.smart-total strong').innerText(), totalBefore)
  await send('Jilid dua')
  assert.equal(await page.locator('.invoice-item').count(), 2)
  await send('hapus item 2')
  assert.equal(await page.locator('.invoice-item').count(), 1)
  await send('undo')
  assert.equal(await page.locator('.invoice-item').count(), 2)
  await send('Fotokopi')
  const form = page.getByRole('form', { name: 'Lengkapi layanan' })
  await form.waitFor()
  if (process.env.NOTACOPY_DEBUG_SMART) console.log(await form.innerText(), await page.getByRole('log').innerText())
  // Layanan dapat perlu dipilih jika katalog memiliki lebih dari satu kandidat.
  if (await form.getByLabel('Layanan', { exact: true }).count() && !await form.getByLabel('Layanan', { exact: true }).inputValue()) await form.getByLabel('Layanan', { exact: true }).selectOption({ label: (await form.getByLabel('Layanan', { exact: true }).locator('option').allTextContents()).find(name => /Fotokopi/i.test(name)) })
  assert.equal(await form.getByRole('button', { name: 'Gunakan item' }).isDisabled(), true)
  await form.getByLabel('Ukuran kertas', { exact: true }).selectOption('A4')
  if (native) await form.getByLabel('Satu sisi', { exact: true }).evaluate(e => e.click())
  else await form.getByLabel('Satu sisi', { exact: true }).check()
  await form.getByLabel('Lembar satu sisi', { exact: true }).fill('5')
  await form.getByRole('button', { name: 'Gunakan item', exact: true }).evaluate(e => e.click())
  assert.equal(await page.locator('.invoice-item').count(), 3)
  await send('atas nama Pembeli Smart QA')
  await send('catatan Uji input teks')
  await send('diskon 10 persen')
  await send('DP seribu')
  await page.getByLabel('Metode pembayaran', { exact: true }).selectOption('Tunai')
  await page.getByRole('button', { name: 'Gunakan pembayaran', exact: true }).evaluate(e => e.click())
  await send('simpan')
  await page.getByRole('dialog', { name: 'Pembayaran', exact: true }).waitFor()
  assert.equal(await page.getByLabel('Nama pelanggan', { exact: true }).inputValue(), 'Pembeli Smart QA')
  assert.equal(await page.getByLabel('Pembayaran diterima', { exact: true }).inputValue(), '1000')
  await page.getByRole('button', { name: 'Preview Nota', exact: true }).evaluate(e => e.click())
  await page.locator('.receipt-preview-modal').waitFor()
  assert.ok((await page.locator('.receipt-preview-modal').innerText()).includes('Pembeli Smart QA'))
  await page.locator('.receipt-preview-modal').getByRole('button', { name: 'Tutup', exact: true }).evaluate(e => e.click())
  await page.getByRole('button', { name: 'Kembali ke item', exact: true }).evaluate(e => e.click())
  // Draft must not accept the pending payment; explicitly reset it using the same chat path.
  await send('bayar 0 tunai')
  for (const width of native ? [399] : [1440,399,320]) {
    if (!native) await page.setViewportSize({ width, height: 900 })
    await page.waitForFunction(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)
    await page.evaluate(() => window.scrollTo(0, 0))
    if (!native) await page.screenshot({ path: `${folder}/chat-${width}.png`, fullPage: true })
  }
  const toolbar = page.locator(native ? '.invoice-mobile-actions' : '.invoice-mobile-actions')
  await toolbar.getByRole('button', { name: 'Simpan Draft', exact: true }).evaluate(e => e.click())
  await page.waitForURL('**/transaksi')
  await page.getByRole('tab', { name: 'Draft', exact: true }).evaluate(e => e.click())
  const row = page.locator('.transaction-table tbody tr').filter({ hasText: 'Pembeli Smart QA' }).first()
  await row.waitFor()
  const id = await row.locator('.invoice-link').getAttribute('data-transaction-id')
  if (native) {
    const draft = (await page.evaluate(() => window.__TAURI_INTERNALS__.invoke('load_transactions'))).find(t => t.id === id)
    assert.equal(draft.items.length, 3)
    assert.equal(draft.payments.length, 0)
    assert.equal(draft.customerId, undefined)
    assert.equal(draft.notes, 'Uji input teks')
  }
  await row.locator('.transaction-menu-trigger').evaluate(e => e.click())
  await page.getByRole('menuitem', { name: 'Edit nota', exact: true }).evaluate(e => e.click())
  await page.locator('.invoice-item').first().waitFor({state:'attached'})
  assert.equal(await page.locator('.invoice-item').count(), 3)
  // Leave unmodified draft, then delete only this QA fixture through existing action.
  page.once('dialog', dialog => dialog.accept())
  await page.getByRole('link', { name: 'Daftar nota', exact: true }).evaluate(e => e.click()); if(await page.getByRole('alertdialog',{name:'Buang perubahan nota?',exact:true}).count())await page.getByRole('alertdialog',{name:'Buang perubahan nota?',exact:true}).getByRole('button',{name:'Buang perubahan',exact:true}).evaluate(e=>e.click())
  await page.getByRole('tab', { name: 'Draft', exact: true }).evaluate(e => e.click())
  const saved = page.locator(`.transaction-table tr[data-transaction-id="${id}"]`)
  await saved.locator('.transaction-menu-trigger').evaluate(e => e.click())
  await page.getByRole('menuitem', { name: 'Hapus draft', exact: true }).evaluate(e => e.click())
  await page.getByRole('button', { name: 'Konfirmasi', exact: true }).evaluate(e => e.click())
  await saved.waitFor({ state: 'detached' })
  await fs.writeFile(`${folder}/${native ? process.env.NOTACOPY_PLATFORM || 'native' : 'browser'}-result.json`, JSON.stringify({ parser: true, oddPages: true, overrideUndo: true, deleteUndo: true, clarification: true, customerOptional: true, discountPaymentPreview: true, draftEdit: true, noOverflow: true, native }, null, 2))
  console.log(`PASS Smart Input ${native ? 'native QA' : 'browser'}: parser, Dynamic Form, override/undo, DP, preview, draft/edit, responsive`)
} finally {
  if (native && originalCatalog && qaPage) {
    await qaPage.evaluate(async catalog => { const i = window.__TAURI_INTERNALS__.invoke; await i('save_catalog', { catalog }); await i('save_invoice_session', { session: null }) }, originalCatalog)
    await qaPage.reload()
  }
  if (metrics) await metrics.send('Emulation.clearDeviceMetricsOverride')
  await browser.close()
}
