import assert from 'node:assert/strict'
import fs from 'node:fs/promises'
import { chromium } from 'playwright'

const native = !!process.env.NOTACOPY_CDP
const browser = native ? await chromium.connectOverCDP(process.env.NOTACOPY_CDP)
  : await chromium.launch({ executablePath: 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', headless: true })
try {
  const page = native ? browser.contexts()[0].pages()[0] : await browser.newPage()
  const base = native ? new URL(page.url()).origin : process.env.NOTACOPY_URL || 'http://127.0.0.1:5233'
  if (native) {
    const scope = await page.evaluate(() => window.__TAURI_INTERNALS__.invoke('plugin:path|resolve_directory', { directory: 13 }))
    assert.match(scope, /id\.notacopy\.(goal03qa|app\.goal04qa)(?:[\\/]|$)/)
    const session = await page.evaluate(() => window.__TAURI_INTERNALS__.invoke('load_invoice_session'))
    assert.equal(session, null, 'Jangan pindahkan sesi pengguna yang belum disimpan')
  }
  const evidence = []
  for (const width of native ? [null] : [1920, 1366, 900, 760, 399, 320]) {
    if (width) await page.setViewportSize({ width, height: 1000 })
    const measurements = []
    for (const route of ['/', '/kalkulator', '/transaksi', '/pesanan', '/laporan', '/pengaturan']) {
      await page.goto(`${base}${route}`)
      const heading = page.locator('h1').first()
      await heading.waitFor()
      const measurement = await heading.evaluate(element => {
        const container = element.closest('.dashboard, .page-content')
        const style = getComputedStyle(container)
        const box = container.getBoundingClientRect()
        return { paddingTop: parseFloat(style.paddingTop), paddingLeft: parseFloat(style.paddingLeft), paddingRight: parseFloat(style.paddingRight), left: box.left, width: box.width, headingLeft: element.getBoundingClientRect().left, viewportWidth: innerWidth }
      })
      measurements.push({ route, ...measurement })
    }
    const standard = measurements.find(m => m.route === '/pesanan')
    for (const m of measurements) {
      assert.equal(m.paddingTop, standard.paddingTop, `${m.route}: padding atas berbeda`)
      assert.equal(m.paddingLeft, standard.paddingLeft, `${m.route}: padding kiri berbeda`)
      assert.equal(m.paddingRight, standard.paddingRight, `${m.route}: padding kanan berbeda`)
      assert.ok(Math.abs(m.left - standard.left) < 1 && Math.abs(m.width - standard.width) < 1, `${m.route}: lebar/posisi container berbeda`)
      assert.ok(Math.abs(m.headingLeft - standard.headingLeft) < 1, `${m.route}: judul tidak sejajar`)
    }
    evidence.push({ width: width || standard.viewportWidth, measurements })
    console.log(`PASS ${width || standard.viewportWidth}px: enam halaman memakai padding/lebar/posisi judul yang sama`)
  }
  await fs.mkdir('docs/testing/page-spacing', { recursive: true })
  await fs.writeFile(`docs/testing/page-spacing/${native ? 'native' : 'browser'}-result.json`, JSON.stringify(evidence, null, 2))
} finally { await browser.close() }
