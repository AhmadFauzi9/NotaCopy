import assert from 'node:assert/strict'
import { chromium } from 'playwright'

const browser = await chromium.launch({ executablePath: 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', headless: true })
try {
  for (const width of [1366, 399]) {
    const page = await browser.newPage({ viewport: { width, height: 900 } })
    await page.goto(`${process.env.NOTACOPY_URL || 'http://127.0.0.1:5233'}/template`)
    await page.locator('.receipt-margin-options summary').click()
    for (const side of ['top', 'right', 'bottom', 'left']) {
      const input = page.getByLabel(`Margin ${side}`, { exact: true })
      await input.fill('4')
      await input.fill('')
      assert.equal(await input.inputValue(), '', 'Kolom kosong berubah otomatis menjadi nol')
      await input.pressSequentially('10')
      assert.equal(await input.inputValue(), '10', 'Angka baru mendapat awalan nol')
      await input.fill('0')
      await input.fill('')
      assert.equal(await input.inputValue(), '', 'Nol tidak bisa dihapus')
      await input.fill('0010')
      await input.press('Tab')
      assert.equal(await input.inputValue(), '10', 'Awalan nol tidak dinormalisasi setelah selesai mengedit')
    }
    const top = page.getByLabel('Margin top', { exact: true })
    const save = page.getByRole('button', { name: 'Simpan desain nota', exact: true })
    for (const invalid of ['', '-1', '101', '1.5']) {
      await top.fill(invalid)
      await page.locator('.receipt-margin-options summary').click()
      await save.click()
      assert.equal(await page.locator('.receipt-margin-options').getAttribute('open'), '')
      assert.equal(await top.getAttribute('aria-invalid'), 'true')
      assert.equal(await page.locator('#margin-top-error').innerText(), 'Isi angka bulat 0–100 mm.')
      assert.equal(await page.getByText('Desain nota tersimpan.', { exact: true }).count(), 0)
    }
    await top.fill('0')
    await save.click()
    await page.getByText('Desain nota tersimpan.', { exact: true }).waitFor()
    assert.equal(await top.getAttribute('aria-invalid'), 'false')
    const padding = await page.locator('.receipt-preview-frame article.receipt-print-root').evaluate(e => e.style.padding)
    assert.equal(padding, '0mm 10mm 10mm')
    await browser.contexts().at(-1).close()
    console.log(`PASS ${width}px: hapus 4/0, ketik 10, normalisasi, validasi kosong/negatif/pecahan/batas, simpan nol dan preview`)
  }
} finally { await browser.close() }
