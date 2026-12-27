import assert from 'node:assert/strict'
import fs from 'node:fs/promises'
import { chromium } from 'playwright'

const native = !!process.env.NOTACOPY_CDP
const browser = native ? await chromium.connectOverCDP(process.env.NOTACOPY_CDP)
  : await chromium.launch({ executablePath: 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', headless: true })
try {
  const page = native ? browser.contexts()[0].pages()[0] : await browser.newPage({ viewport: { width: 1366, height: 1000 } })
  const base = native ? new URL(page.url()).origin : process.env.NOTACOPY_URL || 'http://127.0.0.1:5233'
  let before
  if (native) {
    const scope = await page.evaluate(() => window.__TAURI_INTERNALS__.invoke('plugin:path|resolve_directory', { directory: 13 }))
    assert.match(scope, /id\.notacopy\.(goal03qa|app\.goal04qa)(?:[\\/]|$)/)
    before = await page.evaluate(() => window.__TAURI_INTERNALS__.invoke('load_transactions'))
  }
  await fs.mkdir('docs/testing/transaction-tabs', { recursive: true })
  for (const width of native ? [null] : [1366, 399, 320]) {
    if (width) await page.setViewportSize({ width, height: 1000 })
    await page.goto(`${base}/transaksi`)
    const tabs = page.getByRole('tablist', { name: 'Transaksi dan pembayaran' })
    await tabs.waitFor()
    for (const label of ['Semua nota', 'Belum lunas', 'Lunas', 'Draft', 'Pembayaran & piutang']) {
      const button = tabs.getByRole('tab', { name: label, exact: true })
      if (native) await button.evaluate(e => e.click())
      else await button.click()
      assert.equal(await button.getAttribute('aria-selected'), 'true')
      assert.equal(await tabs.locator('[aria-selected=true]').count(), 1)
      assert.equal(await button.locator('svg').count(), 1)
      await page.getByRole('heading', { name: label === 'Pembayaran & piutang' ? 'Pembayaran & Piutang' : 'Daftar Transaksi', exact: true }).waitFor()
      const placement = await tabs.evaluate(element => {
        const heading = element.parentElement.querySelector('.page-heading').getBoundingClientRect()
        const navigation = element.getBoundingClientRect()
        return { headingBottom: heading.bottom, navigationTop: navigation.top, headingLeft: heading.left, navigationLeft: navigation.left }
      })
      assert.ok(placement.navigationTop >= placement.headingBottom, 'Tab harus berada di bawah judul')
      assert.ok(Math.abs(placement.headingLeft - placement.navigationLeft) < 1, 'Tab dan judul harus sejajar kiri')
      if (!native) {
        const box = await button.boundingBox()
        assert.ok(box.height >= 44 && box.x >= 0 && box.x + box.width <= width)
      }
    }
    await tabs.getByRole('tab', { name: 'Semua nota', exact: true }).evaluate(e => e.click())
    assert.equal(await tabs.getByRole('tab', { name: 'Semua nota', exact: true }).evaluate(e => getComputedStyle(e).backgroundColor), 'rgb(255, 255, 255)')
    if (!native) {
      await page.mouse.move(0, 0)
      await tabs.screenshot({ path: `docs/testing/transaction-tabs/tabs-${width}.png` })
    }
  }
  if (native) {
    assert.deepEqual(await page.evaluate(() => window.__TAURI_INTERNALS__.invoke('load_transactions')), before)
    await fs.writeFile('docs/testing/transaction-tabs/native-result.json', JSON.stringify({ fiveTabs: true, selectedState: true, icons: true, matchingPanels: true, transactionsUnchanged: true }, null, 2))
  }
  console.log(`PASS tab transaksi ${native ? 'native SQLite QA' : 'desktop/mobile320–1366'}: ikon, pilihan aktif, lima panel/filter dan ${native ? 'data tetap' : 'target sentuh tanpa terpotong'}`)
} finally { await browser.close() }
