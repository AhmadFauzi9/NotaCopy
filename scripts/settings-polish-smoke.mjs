import assert from 'node:assert/strict'
import fs from 'node:fs/promises'
import { chromium } from 'playwright'

const native = !!process.env.NOTACOPY_CDP
const browser = native ? await chromium.connectOverCDP(process.env.NOTACOPY_CDP) : await chromium.launch({ executablePath: 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', headless: true })
const folder = 'docs/testing/settings-polish'
await fs.mkdir(folder, { recursive: true })
let metrics
const results = []
try {
  for (const width of native ? [399] : [1366, 399, 320]) {
    const page = native ? browser.contexts()[0].pages()[0] : await browser.newPage({ viewport: { width, height: 950 } })
    const base = native ? new URL(page.url()).origin : process.env.NOTACOPY_URL || 'http://127.0.0.1:5233'
    const data = () => page.evaluate(async () => {
      const invoke = window.__TAURI_INTERNALS__.invoke
      const scope = await invoke('plugin:path|resolve_directory', { directory: 13 })
      if (!scope.includes('/id.notacopy.app.goal04qa')) throw Error('Hanya database QA')
      const result = { scope }
      for (const key of ['transactions', 'settings', 'catalog', 'customers', 'invoice_session']) result[key] = await invoke('load_' + key)
      return result
    })
    const before = native ? await data() : null
    if (native) {
      assert.equal(before.invoice_session, null, 'Jangan mengubah sesi yang belum disimpan')
      metrics = await page.context().newCDPSession(page)
      await metrics.send('Emulation.setDeviceMetricsOverride', { width, height: 844, deviceScaleFactor: 1, mobile: true })
    }
    const go = async route => { await page.goto(base + route); await page.locator('main').first().waitFor() }
    const shot = async name => {
      await page.waitForFunction(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)
      if (!native) await page.screenshot({ path: `${folder}/${name}-${width}.png`, fullPage: true })
    }
    await go('/backup')
    await page.locator('.backup-status-card').waitFor()
    assert.equal(await page.locator('.backup-setting-section').count(), 2)
    assert.equal(await page.locator('.backup-history-section').count(), 1)
    const buttons = page.locator('.backup-settings button')
    for (const button of await buttons.all()) assert.equal(await button.isDisabled(), !native)
    for (const select of await page.locator('.backup-settings select').all()) assert.equal(await select.isDisabled(), !native)
    if (!native) {
      assert.match(await page.locator('.backup-settings').innerText(), /Mode demo/)
      await buttons.evaluateAll(elements => elements.forEach(e => e.click()))
      assert.equal(await page.locator('.settings-success').count(), 0, 'Demo tidak boleh menyatakan cadangan berhasil')
    }
    await shot('backup')
    await go('/kalkulator')
    const advanced = page.locator('.calculator-advanced')
    const totalBefore = await page.locator('.calc-total strong').innerText()
    await advanced.locator('summary').evaluate(e => e.click())
    assert.equal(await advanced.locator('.ui-disclosure-chevron').count(), 1)
    await page.getByRole('switch', { name: 'Override tarif manual', exact: true }).evaluate(e => e.click())
    await page.getByLabel('Tarif manual satu sisi', { exact: true }).fill('777')
    await page.getByLabel('Tarif manual dua sisi', { exact: true }).fill('888')
    assert.equal(await page.getByLabel('Tarif manual satu sisi', { exact: true }).inputValue(), '777')
    assert.equal(await page.getByLabel('Tarif manual dua sisi', { exact: true }).inputValue(), '888')
    await shot('calculator')
    await page.getByRole('switch', { name: 'Override tarif manual', exact: true }).evaluate(e => e.click())
    assert.equal(await page.locator('.calc-total strong').innerText(), totalBefore)
    await go('/pengaturan')
    await page.getByRole('button', { name: /^Lisensi/ }).evaluate(e => e.click())
    await page.locator('.license-package').first().waitFor()
    assert.equal(await page.locator('.license-package').count(), 2)
    assert.equal(await page.locator('.license-comparison table').count(), 1)
    await page.getByRole('button', { name: 'Uji kode', exact: true }).evaluate(e => e.click())
    await page.getByRole('status').filter({ hasText: 'Masukkan kode' }).waitFor()
    await shot('license')
    if (native) {
      const after = await data()
      assert.deepEqual(after, before, 'Pengujian UI tidak mengubah SQLite')
      assert.deepEqual(after, JSON.parse(await fs.readFile(`${folder}/before-update.json`, 'utf8')), 'Data sesudah update APK tetap sama')
    }
    results.push({ width, native, backupControlsDisabled: !native, calculatorIndependentOverrides: true, licenseLayout: true, noOverflow: true, ...(native ? { sqliteUnchanged: true, viewport: 'CDP 399x844 pada HP QA, bukan uji sentuh fisik' } : {}) })
    if (!native) await page.close()
  }
  await fs.writeFile(`${folder}/${native ? 'native' : 'browser'}-result.json`, JSON.stringify(results, null, 2))
  console.log(`PASS ${native ? 'native Tauri QA' : 'browser 1366/399/320'}: cadangan ${native ? 'aktif' : 'demo dinonaktifkan'}, kalkulator/override, lisensi, tanpa overflow`)
} finally {
  if (metrics) await metrics.send('Emulation.clearDeviceMetricsOverride')
  await browser.close()
}
