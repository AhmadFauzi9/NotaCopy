import assert from 'node:assert/strict'
import fs from 'node:fs/promises'
import path from 'node:path'
import { chromium } from 'playwright'

const native = !!process.env.NOTACOPY_CDP
const browser = native ? await chromium.connectOverCDP(process.env.NOTACOPY_CDP) : await chromium.launch({ executablePath: 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', headless: true })
const folder = 'docs/testing/transaction-lifecycle'
await fs.mkdir(folder, { recursive: true })
let metrics
let qaScope
try {
  const page = native ? browser.contexts()[0].pages()[0] : await browser.newPage({ viewport: { width: 1366, height: 950 } })
  if (native) {
    const scope = await page.evaluate(() => window.__TAURI_INTERNALS__.invoke('plugin:path|resolve_directory', { directory: 13 }))
    qaScope = scope
    assert.match(scope, /id\.notacopy\.(app\.goal04qa|lifecycleqa)(?:[\\/]|$)/)
    metrics = await page.context().newCDPSession(page)
    await metrics.send('Emulation.setDeviceMetricsOverride', { width: 399, height: 844, deviceScaleFactor: 1, mobile: true })
  }
  const base = native ? new URL(page.url()).origin : process.env.NOTACOPY_URL || 'http://127.0.0.1:5233'
  if (!native) await page.goto(base + '/transaksi')
  const go = async route => {
    await page.evaluate(route => { history.pushState(null, '', route); dispatchEvent(new PopStateEvent('popstate')) }, route)
    await page.locator('.page-heading h1').first().waitFor()
    if (route === '/transaksi') await page.getByRole('tab', { name: 'Semua nota', exact: true }).evaluate(e => e.click())
  }
  const row = id => page.locator('.transaction-table tbody tr').filter({ has: page.locator(`.invoice-link[data-transaction-id="${id}"]`) })
  const action = async (id, name) => {
    await row(id).locator('.transaction-menu-trigger').evaluate(e => e.click())
    await page.getByRole('menuitem', { name, exact: true }).evaluate(e => e.click())
  }
  const nativeLoad = () => page.evaluate(() => window.__TAURI_INTERNALS__.invoke('load_transactions'))
  const original = native ? await nativeLoad() : null
  const create = async payment => {
    await go('/transaksi')
    const oldIds = await page.locator('.invoice-link').evaluateAll(es => es.map(e => e.dataset.transactionId))
    await go('/buat-nota')
    await page.locator('.service-choice').first().evaluate(e => e.click())
    await page.getByRole('button', { name: 'Bayar / Simpan', exact: true }).filter({ visible: true }).evaluate(e => e.click())
    if (payment) { await page.getByRole('radio',{name:'DP / Sebagian',exact:true}).evaluate(e=>e.click()); await page.getByLabel('Pembayaran diterima', { exact: true }).fill('1') }
    await page.getByRole('button', { name: 'Simpan tanpa Cetak', exact: true }).evaluate(e => e.click())
    await page.waitForURL('**/transaksi')
    await page.locator('.invoice-link').first().waitFor()
    const newIds = await page.locator('.invoice-link').evaluateAll(es => es.map(e => e.dataset.transactionId))
    const id = newIds.find(id => !oldIds.includes(id))
    assert.ok(id, 'Simpan nota harus menambah satu transaksi')
    return id
  }
  const report = async () => {
    await go('/laporan')
    await page.locator('.report-cards strong').first().waitFor()
    return page.locator('.report-cards strong').allTextContents()
  }
  const trash = async id => {
    await go('/transaksi')
    await action(id, 'Hapus transaksi')
    await page.getByRole('dialog', { name: 'Hapus transaksi', exact: true }).getByRole('button', { name: 'Hapus transaksi', exact: true }).evaluate(e => e.click())
    await row(id).waitFor({ state: 'detached' })
    await page.getByRole('tab', { name: 'Tempat Sampah', exact: true }).evaluate(e => e.click())
    await row(id).waitFor()
  }
  const restore = async id => {
    await action(id, 'Pulihkan transaksi')
    await page.getByRole('dialog', { name: 'Pulihkan transaksi', exact: true }).getByRole('button', { name: 'Pulihkan transaksi', exact: true }).evaluate(e => e.click())
    await row(id).waitFor({ state: 'detached' })
  }
  const purge = async id => {
    await action(id, 'Hapus permanen')
    const dialog = page.getByRole('dialog', { name: 'Hapus permanen', exact: true })
    await dialog.getByRole('button', { name: 'Lanjutkan', exact: true }).evaluate(e => e.click())
    assert.equal(await dialog.getByRole('button', { name: 'Hapus permanen', exact: true }).isDisabled(), true)
    await page.getByLabel('Ketik nomor nota untuk menghapus permanen').fill(id)
    await dialog.getByRole('button', { name: 'Hapus permanen', exact: true }).evaluate(e => e.click())
    await row(id).waitFor({ state: 'detached' })
  }
  // Unpaid note: soft delete changes all active aggregates and keeps one identity.
  const unpaid = await create(false)
  let failureUi = false
  if (native && process.env.NOTACOPY_PLATFORM === 'windows') {
    assert.ok(qaScope.includes('id.notacopy.lifecycleqa'))
    const { DatabaseSync } = await import('node:sqlite')
    const database = new DatabaseSync(path.join(qaScope, 'notacopy.db'))
    const beforePin = (await nativeLoad()).find(t => t.id === unpaid)
    database.exec(`CREATE TRIGGER qa_fail_ui BEFORE UPDATE ON transactions WHEN NEW.id='${unpaid.replaceAll("'", "''")}' BEGIN SELECT RAISE(ABORT,'QA write failure'); END`)
    try {
      await action(unpaid, 'Sematkan')
      await page.getByRole('alert').filter({ hasText: 'Transaksi gagal disimpan' }).waitFor()
      assert.deepEqual((await nativeLoad()).find(t => t.id === unpaid), beforePin)
      await row(unpaid).locator('.transaction-menu-trigger').evaluate(e => e.click())
      assert.equal(await page.getByRole('menuitem', { name: 'Sematkan', exact: true }).count(), 1)
      await page.getByRole('menuitem', { name: 'Lihat detail', exact: true }).evaluate(e => e.click())
      await page.getByRole('button', { name: 'Tutup detail', exact: true }).evaluate(e => e.click())
      failureUi = true
    } finally { database.exec('DROP TRIGGER qa_fail_ui'); database.close() }
  }
  const reportWith = await report()
  await trash(unpaid)
  const reportWithout = await report()
  assert.notDeepEqual(reportWithout, reportWith)
  await go('/pesanan')
  assert.equal(await page.locator('.orders-table').getByText(unpaid, { exact: true }).count(), 0)
  await go('/transaksi')
  await page.getByRole('tab', { name: 'Tempat Sampah', exact: true }).evaluate(e => e.click())
  await restore(unpaid)
  assert.deepEqual(await report(), reportWith)
  await trash(unpaid)
  await purge(unpaid)
  // Paid cancelled note: payment cancellation remains reachable without undoing cancellation.
  const paid = await create(true)
  await action(paid, 'Batalkan transaksi')
  await page.getByRole('button', { name: 'Konfirmasi', exact: true }).evaluate(e => e.click())
  await action(paid, 'Hapus transaksi')
  await page.getByText('Batalkan pembayaran aktif terlebih dahulu. Pembayaran tidak dibatalkan otomatis.', { exact: true }).waitFor()
  await page.getByRole('button', { name: 'Buka riwayat pembayaran', exact: true }).evaluate(e => e.click())
  await page.getByLabel('Cari pelanggan atau nomor nota').waitFor()
  assert.equal(await page.getByLabel('Cari pelanggan atau nomor nota').inputValue(), paid)
  assert.equal(await page.getByRole('button', { name: 'Catat pembayaran', exact: true }).count(), 0)
  await page.locator('.payment-history button').evaluate(e => e.click())
  await page.getByRole('button', { name: 'Konfirmasi pembatalan', exact: true }).evaluate(e => e.click())
  await page.locator('.payment-history').filter({ hasText: 'Dibatalkan' }).waitFor()
  await trash(paid)
  await restore(paid)
  await go('/transaksi')
  assert.equal(await row(paid).locator('td[data-label="Status pesanan"] .badge').innerText(), 'Dibatalkan')
  // Top-right single menu, row click, menu bounds and keyboard on desktop/mobile.
  for (const width of native ? (process.env.NOTACOPY_PLATFORM === 'windows' ? [1366,399] : [399]) : [1366,399,320]) {
    if (native) await metrics.send('Emulation.setDeviceMetricsOverride', { width, height: 844, deviceScaleFactor: 1, mobile: width <= 760 })
    if (!native) {
      await page.setViewportSize({ width, height: 844 })
      await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))))
    }
    await row(paid).locator('.transaction-menu-trigger').evaluate(e => e.click())
    assert.equal(await page.locator('.invoice-detail').count(), 0, 'Menu tidak membuka detail')
    if (!native && width === 1366) {
      await page.keyboard.press('ArrowDown')
      assert.equal(await page.evaluate(() => document.activeElement.textContent.trim()), 'Edit nota')
      await page.keyboard.press('End')
      assert.equal(await page.evaluate(() => document.activeElement.textContent.trim()), 'Hapus transaksi')
      await page.keyboard.press('Escape')
      assert.equal(await page.getByRole('menu').count(), 0)
      assert.equal(await row(paid).locator('.transaction-menu-trigger').evaluate(e => e === document.activeElement), true)
      await page.keyboard.press('Enter')
    }
    const bounds = await page.getByRole('menu', { name: 'Tindakan nota' }).evaluate(e => { const r=e.getBoundingClientRect(); const nav=document.querySelector('.bottom-nav')?.getBoundingClientRect(); return { left:r.left,right:r.right,top:r.top,bottom:r.bottom,width:innerWidth,limit:nav?.height ? nav.top : innerHeight } })
    assert.ok(bounds.left >= 0 && bounds.right <= bounds.width + .1 && bounds.top >= 0 && bounds.bottom <= bounds.limit + .1)
    assert.equal(await page.getByRole('menuitem', { name: /Arsip/ }).count(), 0)
    if (width <= 760) {
      const placement = await row(paid).evaluate(e => { const r=e.getBoundingClientRect(); const b=e.querySelector('.transaction-menu-trigger').getBoundingClientRect(); return { right:r.right-b.right, top:b.top-r.top } })
      assert.ok(placement.top >= 0 && placement.top < 20 && placement.right >= 0 && placement.right < 20)
    }
    if (!native) await page.screenshot({ path: `${folder}/menu-${width}.png` })
    await page.getByRole('menuitem', { name: 'Lihat detail', exact: true }).evaluate(e => e.click())
    await page.getByRole('button', { name: 'Tutup detail', exact: true }).evaluate(e => e.click())
    await row(paid).locator('td[data-label="Total"]').evaluate(e => e.click())
    await page.locator('.invoice-detail').waitFor()
    await page.getByRole('button', { name: 'Tutup detail', exact: true }).evaluate(e => e.click())
    await page.waitForFunction(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)
  }
  await trash(paid)
  await purge(paid)
  if (native) {
    const after = await nativeLoad()
    for (const t of original) assert.deepEqual(after.find(row => row.id === t.id), t, 'Nota QA lama tidak boleh berubah')
    assert.equal(after.length, original.length)
  }
  await fs.writeFile(`${folder}/${native ? 'native-' + (process.env.NOTACOPY_PLATFORM || 'qa') : 'browser'}-result.json`, JSON.stringify({ fixtureInvoiceNumbers: [unpaid, paid], softDelete: true, restoreIdentity: true, purgeConfirmation: true, reportOrderExclusion: true, cancelledPaymentWorkflow: true, topRightMenu: true, bounds: true, oldTransactionsUnchanged: true, failureUi, native }, null, 2))
  console.log(`PASS ${native ? 'native QA' : 'browser'}: menu, pembayaran/cancel, trash/restore/purge, laporan/pesanan, data historis`)
} finally { if (metrics) await metrics.send('Emulation.clearDeviceMetricsOverride'); await browser.close() }
