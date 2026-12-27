import assert from 'node:assert/strict'
import fs from 'node:fs/promises'
import { chromium } from 'playwright'

const native = !!process.env.NOTACOPY_CDP
const browser = native ? await chromium.connectOverCDP(process.env.NOTACOPY_CDP) : await chromium.launch({ executablePath: 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', headless: true })
let metrics
try {
  const page = native ? browser.contexts()[0].pages()[0] : await browser.newPage()
  const base = native ? new URL(page.url()).origin : process.env.NOTACOPY_URL || 'http://127.0.0.1:5233'
  if (native) {
    const scope = await page.evaluate(() => window.__TAURI_INTERNALS__.invoke('plugin:path|resolve_directory', { directory: 13 }))
    assert.ok(scope.includes('/id.notacopy.app.goal04qa'))
    metrics = await page.context().newCDPSession(page)
  }
  const results = []
  for (const width of native ? [399] : [1366, 399, 320]) {
    if (native) await metrics.send('Emulation.setDeviceMetricsOverride', { width, height: 844, deviceScaleFactor: 1, mobile: true })
    else await page.setViewportSize({ width, height: 900 })
    await page.goto(base + '/pesanan')
    await page.locator('.order-status-controls').first().waitFor()
    const controls = await page.locator('.order-status-controls').evaluateAll(es => es.map(e => {
      const select = e.querySelector('select'), button = e.querySelector('button')
      const s = select.getBoundingClientRect(), b = button.getBoundingClientRect(), c = getComputedStyle(select)
      return { selectHeight: s.height, buttonHeight: b.height, topDifference: Math.abs(s.top-b.top), selectWidth: s.width, border: c.borderTopWidth, padding: c.paddingLeft }
    }))
    for (const control of controls) {
      assert.ok(Math.abs(control.selectHeight-44) < .1 && Math.abs(control.buttonHeight-44) < .1)
      assert.ok(control.topDifference < .1)
      // WebView Android membulatkan border1CSSpx ke pixel fisik (mis.0.739px).
      // Harus tetap ada border terlihat; browser desktop tetap memeriksa tepat1px.
      if (native) assert.ok(parseFloat(control.border) > 0 && parseFloat(control.border) <= 1)
      else assert.equal(control.border, '1px')
      assert.equal(control.padding, '12px')
      assert.ok(control.selectWidth >= 140)
    }
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth), false)
    if (!native) await page.screenshot({ path: `docs/testing/orders-actions-after-${width}.png`, fullPage: true })
    results.push({ width, controls, noOverflow: true })
  }
  if (native) {
    const after = await page.evaluate(async () => {
      const i = window.__TAURI_INTERNALS__.invoke
      const data = { scope: await i('plugin:path|resolve_directory', { directory: 13 }) }
      for (const key of ['transactions','settings','catalog','customers','invoice_session']) data[key] = await i('load_' + key)
      return data
    })
    assert.deepEqual(after, JSON.parse(await fs.readFile('docs/testing/orders-actions/before-update.json', 'utf8')))
  }
  await fs.writeFile(`docs/testing/orders-actions/${native ? 'native' : 'browser'}-result.json`, JSON.stringify({ results, ...(native ? { sqliteUnchanged: true, method: 'CDP pada WebView Tauri QA; bukan uji sentuh langsung' } : {}) }, null, 2))
  console.log('PASS form tindakan Pesanan: border/padding, status dan pin44px sejajar, tanpa overflow' + (native ? ', data SQLite tetap' : ' desktop/mobile'))
} finally { if (metrics) await metrics.send('Emulation.clearDeviceMetricsOverride'); await browser.close() }
