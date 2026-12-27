import assert from 'node:assert/strict'
import { chromium } from 'playwright'

const browser = await chromium.launch({ executablePath: 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', headless: true })
const base = process.env.NOTACOPY_URL || 'http://127.0.0.1:5233'
const errors = []
try {
  const page = await browser.newPage({ viewport: { width: 1365, height: 900 } })
  page.on('pageerror', error => errors.push(error.message))
  await page.goto(`${base}/kalkulator`)
  const pageMode = page.getByRole('button', { name: 'Jumlah halaman', exact: true })
  assert.match(await pageMode.getAttribute('class') ?? '', /selected/, 'Fotokopi harus dibuka pada mode jumlah halaman')
  await page.getByLabel('Jumlah halaman').fill('7')
  await page.getByLabel('Jumlah rangkap').fill('2')
  assert.equal(await page.getByText('14 lembar', { exact: true }).count(), 1, 'Hasil halaman dan rangkap harus langsung terhitung')
  await page.getByRole('button', { name: 'Input lembar manual', exact: true }).click()
  await page.getByRole('button', { name: 'Reset input' }).click()
  await page.waitForFunction(() => document.querySelector('.segmented button')?.classList.contains('selected'))
  assert.match(await pageMode.getAttribute('class') ?? '', /selected/, 'Reset juga harus kembali ke mode jumlah halaman')

  for (let change = 0; change < 2; change++) {
    await page.locator('.calculator-advanced summary').click()
    const before = await page.locator('.calculator-wholesale .badge').innerText()
    await page.getByRole('button', { name:'Atur harga grosir', exact:true }).click()
    const wholesale = page.getByRole('switch', { name:'Aktifkan harga grosir', exact:true })
    const expected = before === 'Aktif' ? 'false' : 'true'
    await wholesale.click()
    await page.waitForFunction(value => document.querySelector('[aria-label="Aktifkan harga grosir"]')?.getAttribute('aria-checked') === value, expected)
    await page.goto(`${base}/kalkulator`)
    await page.locator('.calculator-advanced summary').click()
    assert.equal(await page.locator('.calculator-wholesale .badge').innerText(), expected === 'true' ? 'Aktif' : 'Nonaktif', 'Status kalkulator harus mengikuti pengaturan master')
    assert.equal(await page.locator('.tier-editor').count(),0)
    await page.locator('.calculator-advanced summary').click()
  }
  for (const [name, width, height] of [['desktop', 1365, 900], ['mobile', 390, 844]]) {
    await page.setViewportSize({ width, height })
    await page.goto(`${base}/laporan`)
    await page.getByRole('heading', { name: 'Laporan', exact: true }).waitFor()
    assert.equal(await page.locator('.report-chart-card').count(), 2, 'Laporan menampilkan dua chart')
    assert.equal(await page.getByRole('heading', { name: 'Ringkasan keuangan' }).count(), 1)
    assert.equal(await page.getByRole('heading', { name: 'Layanan teratas' }).count(), 1)
    const dimensions = await page.evaluate(() => ({ scroll: document.documentElement.scrollWidth, client: document.documentElement.clientWidth }))
    assert.ok(dimensions.scroll <= dimensions.client, `${name} reports horizontal overflow: ${JSON.stringify(dimensions)}`)
    await page.screenshot({ path: `docs/testing/reports-charts-${name}.png`, fullPage: true })
  }
  assert.deepEqual(errors, [], 'Tidak boleh ada error browser')
  console.log('PASS default calculator page mode, page/copy calculation, two report charts, desktop/mobile layout, and browser errors.')
} finally {
  await browser.close()
}
