import assert from 'node:assert/strict'
import { chromium } from 'playwright'

const browser = await chromium.connectOverCDP(process.env.NOTACOPY_CDP ?? 'http://127.0.0.1:9223')
const page = browser.contexts()[0]?.pages()[0]
assert.ok(page, 'WebView2 Tauri tidak ditemukan')
try {
  await page.getByRole('heading', { name: 'Dashboard', exact: true }).waitFor()
  await page.getByRole('navigation', { name: 'Navigasi utama' }).locator('a[href="/template"]').click()
  assert.equal(await page.getByLabel('Ukuran nota').inputValue(), 'Custom')
  assert.equal(await page.getByLabel('Lebar custom (mm)').inputValue(), '100')
  assert.equal(await page.getByLabel('Tinggi custom (mm)').inputValue(), '180')
  await page.getByRole('button', { name: 'Pilih logo dari file' }).waitFor()
  console.log('PASS native persistence after restart: custom 100 × 180 mm receipt template loaded from SQLite')
} finally {
  await browser.close()
}
