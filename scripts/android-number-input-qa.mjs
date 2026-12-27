import assert from 'node:assert/strict'
import fs from 'node:fs/promises'
import path from 'node:path'
import { execFileSync } from 'node:child_process'
import { chromium } from 'playwright'

if (process.env.NOTACOPY_NATIVE_RESTART !== '1') throw new Error('Set NOTACOPY_NATIVE_RESTART=1 untuk restart paket QA setelah pemulihan sesi')
const packageId = 'id.notacopy.app.goal04qa'
const adb = path.join(process.env.ANDROID_HOME || path.join(process.env.LOCALAPPDATA, 'Android', 'Sdk'), 'platform-tools', 'adb.exe')
const adbRun = args => execFileSync(adb, args, { encoding: 'utf8', windowsHide: true }).trim()
let browser
let page
let baseline
const call = (name, args) => page.evaluate(({ name, args }) => window.__TAURI_INTERNALS__.invoke(name, args), { name, args })
async function connect() {
  adbRun(['shell', 'am', 'start', '-W', '-n', `${packageId}/id.notacopy.app.MainActivity`])
  const pid = adbRun(['shell', 'pidof', packageId])
  assert.match(pid, /^\d+$/)
  adbRun(['forward', 'tcp:9244', `localabstract:webview_devtools_remote_${pid}`])
  browser = await chromium.connectOverCDP('http://127.0.0.1:9244')
  page = browser.contexts()[0].pages()[0]
  const scope = await call('plugin:path|resolve_directory', { directory: 13 })
  assert.match(scope, /\/id\.notacopy\.app\.goal04qa(?:\/|$)/)
}
async function restart() {
  if (browser) await browser.close()
  browser = undefined
  adbRun(['shell', 'am', 'force-stop', packageId])
  await connect()
}
try {
  await connect()
  baseline = { transactions: await call('load_transactions'), customers: await call('load_customers'), catalog: await call('load_catalog'), settings: await call('load_settings'), session: await call('load_invoice_session') }
  await fs.mkdir('docs/testing/number-input', { recursive: true })
  await fs.writeFile('docs/testing/number-input/android-baseline.json', JSON.stringify(baseline, null, 2))
  // Simpan sesi asli dan pulihkan pada finally; tidak membuat nota/DP selama QA.
  await call('save_invoice_session', { session: null })
  await restart()
  await page.goto('http://tauri.localhost/layanan')
  const price = page.getByLabel('Tarif satu sisi atau dasar', { exact: true })
  const initial = await price.inputValue()
  await price.fill('')
  assert.equal(await price.inputValue(), '')
  assert.deepEqual(await call('load_catalog'), baseline.catalog, 'Kolom kosong mengubah tarif master')
  await price.fill('0')
  await price.press('End')
  await price.pressSequentially('5')
  assert.equal(await price.inputValue(), '5')
  const finalPrice = initial === '5917' ? '5918' : '5917'
  await price.fill('')
  await price.pressSequentially(finalPrice)
  assert.equal(await price.inputValue(), finalPrice)
  const serviceId = baseline.catalog.services[0].id
  const paper = baseline.catalog.paperSizes.find(p => p.default)?.name || 'A4'
  await page.waitForFunction(async ({ serviceId, paper, finalPrice }) => {
    const c = await window.__TAURI_INTERNALS__.invoke('load_catalog')
    const s = c.services.find(s => s.id === serviceId)
    return (s.paperPricing?.[paper]?.price ?? s.price) === Number(finalPrice)
  }, { serviceId, paper, finalPrice })
  await call('save_catalog', { catalog: baseline.catalog })
  await page.goto('http://tauri.localhost/buat-nota')
  await page.locator('.service-choice').first().evaluate(e => e.click())
  const quantity = page.locator('.invoice-item-editor input[type="number"]').first()
  await quantity.fill('0')
  await quantity.press('End')
  await quantity.pressSequentially('5')
  assert.equal(await quantity.inputValue(), '5')
  await quantity.fill('')
  assert.equal(await quantity.inputValue(), '')
  await quantity.pressSequentially('5')
  await page.getByRole('button', { name: 'Bayar / Simpan', exact: true }).evaluate(e => e.click())
  const amount = page.getByLabel('Pembayaran diterima', { exact: true })
  await amount.fill('0')
  await amount.press('End')
  await amount.pressSequentially('5')
  assert.equal(await amount.inputValue(), '5')
  await amount.fill('')
  assert.equal(await amount.inputValue(), '')
  await amount.pressSequentially('5')
  const total = (await page.locator('.invoice-grand-total strong').innerText()).replace(/[^0-9]/g, '')
  assert.ok(Number(total) > 0)
  await page.getByRole('button', { name: 'Uang Pas', exact: true }).evaluate(e => e.click())
  assert.equal(await amount.inputValue(), total, 'Update Uang Pas tertahan oleh input yang masih fokus')
  await page.waitForFunction(async total => (await window.__TAURI_INTERNALS__.invoke('load_invoice_session'))?.paidAmount === total, total)
  assert.deepEqual(await call('load_transactions'), baseline.transactions)
  await fs.writeFile('docs/testing/number-input/android-result.json', JSON.stringify({ masterBlankDoesNotWriteZero: true, masterLeadingZeroRemoved: true, quantityBlankAndLeadingZero: true, paymentBlankAndLeadingZero: true, uangPasUpdatesFocusedInput: true, transactionsUnchanged: true }, null, 2))
  console.log('PASS Android: tarif/jumlah/pembayaran dapat kosong, 05 menjadi5, Uang Pas memperbarui input fokus, transaksi tidak berubah')
} finally {
  if (baseline && browser) {
    await call('save_catalog', { catalog: baseline.catalog })
    await call('save_invoice_session', { session: baseline.session })
    await restart()
    assert.deepEqual(await call('load_transactions'), baseline.transactions)
    assert.deepEqual(await call('load_customers'), baseline.customers)
    assert.deepEqual(await call('load_catalog'), baseline.catalog)
    assert.deepEqual(await call('load_settings'), baseline.settings)
    assert.deepEqual(await call('load_invoice_session'), baseline.session)
    console.log('PASS cleanup QA: katalog/settings/transaksi/pelanggan/sesi asli dipulihkan identik')
  }
  if (browser) await browser.close()
}
