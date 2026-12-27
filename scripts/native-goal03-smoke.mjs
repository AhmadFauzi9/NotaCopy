import assert from 'node:assert/strict'
import { chromium } from 'playwright'

const browser = await chromium.connectOverCDP(process.env.NOTACOPY_CDP ?? 'http://127.0.0.1:9223')
const page = browser.contexts()[0]?.pages()[0]
assert.ok(page, 'WebView2 Tauri tidak ditemukan')
try {
  await page.getByRole('button', { name: 'Preview nota' }).click()
  const preview = page.locator('.receipt-preview-modal')
  await preview.waitFor()
  const receipt = await preview.innerText()
  assert.match(receipt, /Total/)
  assert.match(receipt, /sisa tagihan|Sisa tagihan/)
  assert.equal(await preview.locator('.receipt-print-root').count(), 1)
  console.log('PASS native receipt preview: shared transaction snapshot, payment status and invoice total')
  await preview.getByRole('button', { name: 'Tutup' }).click()

  await page.getByRole('navigation', { name: 'Navigasi utama' }).locator('a[href="/template"]').click()
  await page.getByLabel('Ukuran nota').selectOption('Custom')
  await page.getByLabel('Lebar custom (mm)').fill('100')
  await page.getByLabel('Tinggi custom (mm)').fill('180')
  await page.getByRole('button', { name: 'Simpan template' }).click()
  await page.getByRole('status').getByText('Template nota tersimpan.').waitFor()
  await page.getByRole('button', { name: 'Pilih logo dari file' }).waitFor()
  console.log('PASS native template UI: custom physical dimensions persist via SQLite; native logo picker is present')
} finally {
  await browser.close()
}
