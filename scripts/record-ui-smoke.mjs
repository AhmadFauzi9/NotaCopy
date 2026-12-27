import assert from 'node:assert/strict'
import fs from 'node:fs/promises'
import { chromium } from 'playwright'

const native = !!process.env.NOTACOPY_CDP
const browser = native ? await chromium.connectOverCDP(process.env.NOTACOPY_CDP) : await chromium.launch({ executablePath: 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', headless: true })
const folder = 'docs/testing/record-ui'
await fs.mkdir(folder, { recursive: true })
const results = []
let emulatedViewport
try {
  const widths = native ? [null] : [1366, 399, 320]
  for (const width of widths) {
    const page = native ? browser.contexts()[0].pages()[0] : await browser.newPage({ viewport: { width, height: 950 } })
    const base = native ? new URL(page.url()).origin : process.env.NOTACOPY_URL || 'http://127.0.0.1:5233'
    const load = () => page.evaluate(async () => {
      const invoke = window.__TAURI_INTERNALS__.invoke
      const scope = await invoke('plugin:path|resolve_directory', { directory: 13 })
      assertScope(scope)
      function assertScope(value) { if (!value.includes('/id.notacopy.app.goal04qa')) throw new Error('Hanya database Android QA') }
      const data = {}
      for (const key of ['transactions', 'settings', 'catalog', 'customers', 'invoice_session']) data[key] = await invoke('load_' + key)
      return { scope, ...data }
    })
    const before = native ? await load() : null
    if (native) assert.equal(before.invoice_session, null, 'Jangan menimpa sesi editor yang belum disimpan')
    // HP terkunci/tidur dapat memberi WebView viewport 0; ukur layout secara
    // eksplisit tanpa mengubah konfigurasi layar Android atau data pengguna.
    if (native && await page.evaluate(() => innerWidth === 0)) {
      emulatedViewport = await page.context().newCDPSession(page)
      await emulatedViewport.send('Emulation.setDeviceMetricsOverride', { width: 399, height: 844, deviceScaleFactor: 1, mobile: true })
    }
    const go = async route => { await page.goto(base + route); await page.locator('.page-heading h1').first().waitFor() }
    const screenshot = async name => { if (!native) await page.screenshot({ path: `${folder}/${name}-${width}.png`, fullPage: true }) }
    const noOverflow = async () => {
      await page.waitForFunction(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)
    }
    await go('/transaksi')
    if (!native) {
      await page.locator('.transaction-menu-trigger').first().click()
      await page.getByRole('menuitem', { name: 'Duplikat nota', exact: true }).click()
      await page.getByRole('tab', { name: 'Draft', exact: true }).click()
    } else await page.getByRole('tab', { name: 'Draft', exact: true }).evaluate(e => e.click())
    const draft = page.locator('.transaction-table .invoice-link').first()
    await draft.waitFor()
    const draftId = await draft.getAttribute('data-transaction-id')
    assert.match(await draft.innerText(), /^Draft/)
    assert.ok(!(await draft.innerText()).includes(draftId), 'ID internal tidak boleh menjadi judul draft')
    await draft.evaluate(e => e.click())
    assert.match(await page.locator('.invoice-detail > h2').innerText(), /^Draft/)
    assert.ok(!(await page.locator('article.receipt-print-root').innerText()).includes(draftId))
    await page.getByRole('button', { name: 'Tutup detail', exact: true }).evaluate(e => e.click())
    const summary = page.locator('.advanced-filters > summary')
    assert.equal(await summary.locator('.app-icon').count(), 2)
    await summary.evaluate(e => e.click())
    await page.getByLabel('Cari nomor nota atau pelanggan').fill('Draft')
    assert.ok(await page.locator('.invoice-link').count() > 0)
    await noOverflow()
    await screenshot('transactions')
    await go('/pesanan')
    const row = page.locator('.orders-table tbody tr').first()
    await row.waitFor()
    assert.equal(await row.locator('td').count(), 6)
    assert.equal(await row.locator('td[data-label="Nilai pesanan"] .badge').count(), 0)
    assert.equal(await row.locator('td[data-label="Status pembayaran"] .badge').count(), 1)
    assert.equal(await row.locator('td[data-label="Status pesanan"] select').count(), 0)
    assert.equal(await row.locator('.transaction-actions select').count(), 1)
    assert.equal(await row.locator('.transaction-actions .order-pin-button').count(), 1)
    const layout = await row.evaluate(e => ({ display: getComputedStyle(e).display, cells: e.cells.length }))
    assert.equal(layout.display, native || width <= 760 ? 'grid' : 'table-row')
    await noOverflow()
    await screenshot('orders')
    await go('/laporan')
    assert.equal(await page.locator('.ui-metric').count(), 4)
    await page.evaluate(async () => { await document.fonts.load('900 14px "NotaCopy Icons"') })
    assert.equal(await page.evaluate(() => document.fonts.check('900 14px "NotaCopy Icons"')), true)
    await noOverflow()
    await screenshot('reports')
    await go('/pengaturan')
    await page.getByRole('button', { name: /^Lisensi/ }).evaluate(e => e.click())
    await page.locator('.license-form').waitFor()
    await page.getByRole('button', { name: 'Uji kode', exact: true }).evaluate(e => e.click())
    await page.getByRole('status').filter({ hasText: 'Masukkan kode' }).waitFor()
    await page.getByPlaceholder('Masukkan kode contoh').fill('QA-SIMULASI')
    await page.getByRole('button', { name: 'Uji kode', exact: true }).evaluate(e => e.click())
    await page.getByRole('status').filter({ hasText: 'lisensi belum diaktifkan' }).waitFor()
    const fonts = await page.locator('.license-form h2, .license-form p, .license-form input, .license-form button').evaluateAll(es => es.map(e => getComputedStyle(e).fontFamily))
    assert.equal(new Set(fonts).size, 1)
    await noOverflow()
    await screenshot('license')
    if (native) {
      const after = await load()
      assert.deepEqual(after, before, 'Pemeriksaan UI tidak boleh mengubah data SQLite/sesi')
      const baseline = JSON.parse(await fs.readFile(`${folder}/before-update.json`, 'utf8'))
      assert.deepEqual(after, baseline, 'Update APK harus mempertahankan seluruh data QA')
    }
    results.push({ width: width || 'native', viewport: emulatedViewport ? 'CDP 399x844, layar HP tidur' : 'viewport aktual', draftLabel: true, separateOrderActions: true, layout, localFontAwesome: true, consistentFont: fonts[0], noOverflow: true, ...(native ? { sqliteUnchanged: true } : {}) })
    if (!native) await page.close()
  }
  await fs.writeFile(`${folder}/${native ? 'native' : 'browser'}-result.json`, JSON.stringify(results, null, 2))
  console.log('PASS nama draft, pencarian, preview, Pesanan 6 kolom/kartu, nilai/pembayaran/status/aksi terpisah, laporan, lisensi, font lokal, overflow' + (native ? ', data SQLite utuh' : ', desktop/399/320px'))
} finally {
  if (emulatedViewport) await emulatedViewport.send('Emulation.clearDeviceMetricsOverride')
  await browser.close()
}
