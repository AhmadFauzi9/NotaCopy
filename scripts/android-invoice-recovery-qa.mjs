import assert from 'node:assert/strict'
import fs from 'node:fs/promises'
import path from 'node:path'
import { execFileSync } from 'node:child_process'
import { chromium } from 'playwright'

if (process.env.NOTACOPY_NATIVE_RESTART !== '1') throw new Error('Set NOTACOPY_NATIVE_RESTART=1 untuk mengizinkan restart paket QA saja')
const packageId = 'id.notacopy.app.goal04qa'
const adb = path.join(process.env.ANDROID_HOME || path.join(process.env.LOCALAPPDATA, 'Android', 'Sdk'), 'platform-tools', 'adb.exe')
const command = args => execFileSync(adb, args, { encoding: 'utf8', windowsHide: true }).trim()
let browser
let page
const invoke = (name, args) => page.evaluate(({ name, args }) => window.__TAURI_INTERNALS__.invoke(name, args), { name, args })
async function connect() {
  command(['shell', 'am', 'start', '-W', '-n', `${packageId}/id.notacopy.app.MainActivity`])
  const pid = command(['shell', 'pidof', packageId])
  assert.match(pid, /^\d+$/)
  command(['forward', 'tcp:9244', `localabstract:webview_devtools_remote_${pid}`])
  browser = await chromium.connectOverCDP('http://127.0.0.1:9244')
  page = browser.contexts()[0].pages()[0]
  await page.waitForFunction(() => !!window.__TAURI_INTERNALS__)
  const scope = await invoke('plugin:path|resolve_directory', { directory: 13 })
  assert.match(scope, /\/id\.notacopy\.app\.goal04qa(?:\/|$)/, 'Hanya paket QA')
}
try {
  await connect()
  const baseline = await invoke('load_transactions')
  const draft = baseline.find(t => t.draft)
  assert.ok(draft, 'Siapkan minimal satu draft QA yang tersimpan')
  await page.goto('http://tauri.localhost/transaksi')
  await page.getByRole('tab', { name: 'Draft', exact: true }).evaluate(e => e.click())
  await page.locator(`.invoice-link[data-transaction-id="${draft.id}"]`).evaluate(e => e.click())
  await page.getByRole('button', { name: 'Edit nota', exact: true }).evaluate(e => e.click())
  await page.getByRole('button', { name: 'Bayar / Simpan', exact: true }).evaluate(e => e.click())
  await page.getByLabel('Nama pelanggan', { exact: true }).fill('QA SESSION TEMP')
  await page.getByLabel('Nama pelanggan', { exact: true }).press('Escape')
  await page.locator('.invoice-optional summary').evaluate(e => e.click())
  await page.getByLabel('Catatan pesanan').fill('QA SESSION RECOVERY — belum menjadi transaksi')
  await page.getByLabel('Pembayaran diterima', { exact: true }).fill('123')
  await page.waitForFunction(async () => {
    const s = await window.__TAURI_INTERNALS__.invoke('load_invoice_session')
    return s?.notes === 'QA SESSION RECOVERY — belum menjadi transaksi' && s.paidAmount === '123'
  })
  const session = await invoke('load_invoice_session')
  assert.equal(session.editingId, draft.id)
  assert.deepEqual(await invoke('load_transactions'), baseline, 'Input sementara mengubah keuangan')
  command(['shell', 'am', 'start', '-a', 'android.intent.action.MAIN', '-c', 'android.intent.category.HOME'])
  command(['shell', 'am', 'start', '-W', '-n', `${packageId}/id.notacopy.app.MainActivity`])
  assert.ok(page.url().endsWith('/buat-nota'))
  await browser.close()
  browser = undefined
  command(['shell', 'am', 'force-stop', packageId])
  await connect()
  await page.waitForURL('**/buat-nota')
  await page.getByRole('dialog', { name: 'Pembayaran', exact: true }).waitFor()
  assert.equal(await page.getByLabel('Nama pelanggan', { exact: true }).inputValue(), 'QA SESSION TEMP')
  assert.equal(await page.getByLabel('Pembayaran diterima', { exact: true }).inputValue(), '123')
  assert.equal((await invoke('load_invoice_session')).notes, session.notes)
  assert.deepEqual((await invoke('load_invoice_session')).items, session.items)
  assert.deepEqual(await invoke('load_transactions'), baseline, 'Restart mengubah draft/payment historis')
  await fs.mkdir('docs/testing/invoice-recovery', { recursive: true })
  await fs.writeFile('docs/testing/invoice-recovery/android-session-result.json', JSON.stringify({ packageId, draftId: draft.id, editorRestoredAfterProcessRestart: true, checkoutRestored: true, rawFieldsRestored: true, transactionAndPaymentSnapshotsUnchanged: true, backgroundResume: true }, null, 2))
  // Bersihkan sesi uji tanpa menyimpan data sementara menjadi nota/DP.
  await invoke('save_invoice_session', { session: null })
  await browser.close()
  browser = undefined
  command(['shell', 'am', 'force-stop', packageId])
  await connect()
  assert.deepEqual(await invoke('load_transactions'), baseline)
  assert.equal(await invoke('load_invoice_session'), null)
  console.log('PASS Android SQLite: Home/resume, proses dimatikan/dibuka ulang memulihkan editor+input, tanpa commit finansial; sesi QA dibersihkan')
} finally { if (browser) await browser.close() }
