import assert from 'node:assert/strict'
import fs from 'node:fs/promises'
import { chromium } from 'playwright'
import { getDocument } from 'pdfjs-dist/legacy/build/pdf.mjs'

const browser = await chromium.launch({ executablePath: 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', headless: true })
try {
  const page = await browser.newPage({ viewport: { width: 1366, height: 1000 } })
  const base = process.env.NOTACOPY_URL || 'http://127.0.0.1:5233'
  await fs.mkdir('docs/testing/invoice-recovery', { recursive: true })
  await page.goto(`${base}/template`)
  await page.getByLabel('Ukuran nota').selectOption('A4')
  await page.locator('.receipt-margin-options summary').click()
  for (const side of ['top', 'right', 'bottom', 'left']) await page.getByLabel(`Margin ${side}`, { exact: true }).fill('10')
  await page.getByRole('button', { name: 'Simpan desain nota', exact: true }).click()
  await page.getByText('Desain nota tersimpan.', { exact: true }).waitFor()
  await page.locator('a[href="/transaksi"]').first().click()
  await page.locator('.invoice-link').first().click()
  await page.emulateMedia({ media: 'print' })
  const padding = await page.locator('article.receipt-print-root').evaluate(e => {
    const s = getComputedStyle(e)
    return [s.paddingTop, s.paddingRight, s.paddingBottom, s.paddingLeft].map(parseFloat)
  })
  assert.ok(padding.every(mm => Math.abs(mm - 10 * 96 / 25.4) < .1), 'Margin detail/cetak ulang tidak mengikuti 10 mm')
  const bytes = await page.pdf({ preferCSSPageSize: true, printBackground: true })
  await fs.writeFile('docs/testing/invoice-recovery/a4-reprint-10mm.pdf', bytes)
  const pdf = await getDocument({ data: new Uint8Array(bytes), useSystemFonts: true }).promise
  const first = await pdf.getPage(1)
  const text = (await first.getTextContent()).items.filter(i => i.str?.trim())
  assert.ok(text.length)
  assert.ok(Math.min(...text.map(i => i.transform[4])) >= 10 * 72 / 25.4 - .8, 'Teks cetak masuk ke margin kiri')
  await pdf.destroy()
  await page.emulateMedia({ media: null })
  await page.getByRole('button', { name: 'Tutup', exact: true }).click()
  await page.locator('a[href="/"]').first().click()
  const dashboardBefore = await page.locator('.stats-grid .stat-value').allTextContents()
  await page.locator('a.primary-create').click()
  await page.locator('.service-choice').first().click()
  const leave = page.locator('a[href="/pesanan"]').first()
  const cancel = page.waitForEvent('dialog').then(async dialog => {
    assert.match(dialog.message(), /belum disimpan/)
    await dialog.dismiss()
  })
  await leave.click()
  await cancel
  assert.ok(page.url().endsWith('/buat-nota'))
  assert.equal(await page.locator('.invoice-item').count(), 1)
  const backCancel = page.waitForEvent('dialog').then(dialog => dialog.dismiss())
  await page.evaluate(() => window.history.back())
  await backCancel
  await page.waitForURL('**/buat-nota')
  assert.equal(await page.locator('.invoice-item').count(), 1, 'Batal tombol kembali menghilangkan input')
  const accept = page.waitForEvent('dialog').then(dialog => dialog.accept())
  await page.locator('a[href="/"]').first().click()
  await accept
  await page.waitForURL(`${base}/`)
  assert.deepEqual(await page.locator('.stats-grid .stat-value').allTextContents(), dashboardBefore)
  await page.locator('a.primary-create').click()
  assert.equal(await page.locator('.invoice-item').count(), 0, 'Perubahan yang dibuang muncul kembali')
  console.log('PASS reprint A4 10mm physical margin, cancel link/back retains input, confirm discard, no financial commit')
} finally { await browser.close() }
