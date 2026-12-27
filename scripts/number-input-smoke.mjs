import assert from 'node:assert/strict'
import { chromium } from 'playwright'

const browser = await chromium.launch({ executablePath: 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', headless: true })
try {
  for (const width of [1366, 399]) {
    const page = await browser.newPage({ viewport: { width, height: 1000 } })
    page.on('dialog', dialog => dialog.accept()) // Perpindahan fixture membuang formulir QA.
    const base = process.env.NOTACOPY_URL || 'http://127.0.0.1:5233'
    let checked = 0
    const probe = async () => {
      const inputs = page.locator('input[type="number"]:visible')
      await inputs.first().waitFor()
      const count = await inputs.count()
      assert.ok(count, 'Fixture harus memiliki kolom angka')
      for (let i = 0; i < count; i++) {
        const input = inputs.nth(i)
        const original = await input.inputValue()
        await input.fill('0')
        await input.press('End')
        await input.pressSequentially('5')
        assert.equal(await input.inputValue(), '5', 'Nol di depan tidak dihapus saat mengetik')
        await input.fill('')
        assert.equal(await input.inputValue(), '', 'Kolom tidak dapat dikosongkan')
        await input.pressSequentially('5')
        assert.equal(await input.inputValue(), '5', 'Ketik setelah kosong menghasilkan 05')
        await input.fill(original)
        await input.press('Tab')
        checked++
      }
    }
    await page.goto(`${base}/layanan`)
    const master = page.getByLabel('Tarif satu sisi atau dasar', { exact: true })
    const previous = await master.inputValue()
    await master.fill('')
    assert.equal(await master.inputValue(), '')
    await master.press('Tab')
    assert.equal(await master.inputValue(), previous, 'Kosong sementara mengubah master menjadi nol/NaN')
    await probe()
    await page.goto(`${base}/kalkulator`)
    await probe()
    await page.locator('.calculator-advanced summary').click()
    await page.getByRole('switch', { name: 'Override tarif manual', exact: true }).click()
    await probe()
    await page.goto(`${base}/buat-nota`)
    await page.locator('.service-choice').first().click()
    await page.getByRole('button', { name: 'Ubah Harga', exact: true }).first().click()
    await page.locator('.item-discount summary').first().click()
    await probe()
    await page.getByRole('button', { name: 'Bayar / Simpan', exact: true }).click()
    await page.locator('.invoice-optional summary').click()
    await probe()
    await page.getByLabel('Pembayaran diterima', { exact: true }).fill('0')
    // Update programatik harus terlihat juga saat fokus input belum berpindah.
    await page.getByRole('button', { name: 'Uang Pas', exact: true }).evaluate(e => e.click())
    assert.notEqual(await page.getByLabel('Pembayaran diterima', { exact: true }).inputValue(), '0', 'Uang Pas tidak memperbarui tampilan input')
    await page.goto(`${base}/pembayaran`)
    await page.getByRole('button', { name: 'Catat pembayaran', exact: true }).first().click()
    await probe()
    await page.getByRole('button', { name: 'Batal', exact: true }).click()
    await page.goto(`${base}/template`)
    await page.getByLabel('Ukuran nota').selectOption('Custom')
    await page.locator('.receipt-margin-options summary').click()
    await probe()
    await page.goto(`${base}/pengaturan/profil`)
    await page.getByLabel('Nomor WhatsApp', { exact: true }).fill('08123456789')
    await page.getByLabel('Nomor WhatsApp', { exact: true }).press('Tab')
    assert.equal(await page.getByLabel('Nomor WhatsApp', { exact: true }).inputValue(), '08123456789')
    console.log(`PASS ${width}px: ${checked} kolom angka pada layanan/kalkulator/nota/pembayaran/template, master kosong tidak menjadi0, Uang Pas dan awalan WhatsApp tetap`)
    await page.close()
  }
} finally { await browser.close() }
