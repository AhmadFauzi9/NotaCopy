import assert from 'node:assert/strict'
import { chromium } from 'playwright'

const browser = await chromium.connectOverCDP(process.env.NOTACOPY_CDP ?? 'http://127.0.0.1:9225')
const page = browser.contexts()[0]?.pages()[0]
assert.ok(page, 'WebView2 hasil installer tidak ditemukan')
try {
  await page.getByRole('heading', { name: 'Dashboard', exact: true }).waitFor()
  await page.getByRole('navigation', { name: 'Navigasi utama' }).locator('a[href="/template"]').click()
  assert.equal(await page.getByLabel('Ukuran nota').inputValue(), 'Custom')
  assert.equal(await page.getByLabel('Lebar custom (mm)').inputValue(), '123')
  assert.equal(await page.getByLabel('Tinggi custom (mm)').inputValue(), '234')
  assert.equal(await page.getByLabel('Header').inputValue(), 'Install offline QA')
  console.log('PASS installed SQLite persistence after close/reopen: custom receipt dimensions and header')
} finally {
  await browser.close()
}
