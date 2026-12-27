import assert from 'node:assert/strict'
import fs from 'node:fs/promises'
import { chromium } from 'playwright'

const native = !!process.env.NOTACOPY_CDP
const browser = native ? await chromium.connectOverCDP(process.env.NOTACOPY_CDP)
  : await chromium.launch({ executablePath: 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', headless: true })
try {
  const page = native ? browser.contexts()[0].pages()[0] : await browser.newPage({ viewport: { width: 1366, height: 900 } })
  const base = native ? new URL(page.url()).origin : process.env.NOTACOPY_URL || 'http://127.0.0.1:5233'
  let baseline
  if (native) {
    const scope = await page.evaluate(() => window.__TAURI_INTERNALS__.invoke('plugin:path|resolve_directory', { directory: 13 }))
    assert.match(scope, /id\.notacopy\.(goal03qa|app\.goal04qa)(?:[\\/]|$)/)
    baseline = await page.evaluate(() => window.__TAURI_INTERNALS__.invoke('load_transactions'))
  }
  await page.goto(`${base}/pesanan`)
  const group = page.getByRole('group', { name: 'Filter status pesanan' })
  await group.waitFor()
  const dropdown = page.locator('.filter-panel select')
  const rows = () => page.locator('tbody tr').evaluateAll(es => es.map(e => ({ id: e.querySelector('td strong').textContent, status: e.querySelector('.order-status-controls select').value })))
  await dropdown.selectOption('Semua')
  const all = await rows()
  assert.ok(all.length, 'Dataset pengujian tidak boleh kosong')
  for (const label of ['Aktif', 'Menunggu', 'Dalam proses', 'Selesai', 'Sudah diambil', 'Dibatalkan']) {
    const button = group.getByRole('button', { name: label, exact: true })
    if (native) await button.evaluate(e => e.click())
    else await button.click()
    assert.equal(await button.getAttribute('aria-pressed'), 'true')
    assert.equal(await group.locator('[aria-pressed=true]').count(), 1)
    assert.equal(await dropdown.inputValue(), label)
    assert.deepEqual(await rows(), all.filter(t => label === 'Aktif' ? ['Menunggu', 'Dalam proses', 'Selesai'].includes(t.status) : t.status === label))
  }
  await dropdown.selectOption('Aktif')
  assert.equal(await group.getByRole('button', { name: 'Aktif', exact: true }).getAttribute('aria-pressed'), 'true')
  if (native) {
    assert.deepEqual(await page.evaluate(() => window.__TAURI_INTERNALS__.invoke('load_transactions')), baseline, 'Filter tidak boleh memutasi transaksi')
  } else {
    await fs.mkdir('docs/testing/order-filters', { recursive: true })
    await page.mouse.move(0, 0)
    await group.screenshot({ path: 'docs/testing/order-filters/after-desktop.png' })
    for (const width of [399, 320]) {
      await page.setViewportSize({ width, height: 864 })
      for (const button of await group.getByRole('button').all()) {
        const box = await button.boundingBox()
        assert.ok(box.height >= 44 && box.x >= 0 && box.x + box.width <= width)
      }
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
      await group.screenshot({ path: `docs/testing/order-filters/after-${width}.png` })
    }
    await group.getByRole('button', { name: 'Menunggu', exact: true }).focus()
    await page.keyboard.press('Enter')
    assert.equal(await dropdown.inputValue(), 'Menunggu')
  }
  console.log(`PASS order filters ${native ? 'native QA: SQLite unchanged' : 'desktop/mobile 399/320, keyboard'}: six statuses, active state, dropdown sync, matching rows`)
} finally { await browser.close() }
