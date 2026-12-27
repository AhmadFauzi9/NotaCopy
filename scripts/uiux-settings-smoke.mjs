import assert from 'node:assert/strict'
import { chromium } from 'playwright'

const browser = await chromium.launch({ executablePath: 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', headless: true })
const base = process.env.NOTACOPY_URL || 'http://127.0.0.1:5233'
const pageErrors = []
try {
  for (const [name, width, height] of [['desktop', 1365, 900], ['tablet', 768, 900], ['mobile', 390, 844]]) {
    const page = await browser.newPage({ viewport: { width, height } })
    page.on('pageerror', error => pageErrors.push(error.message))
    await page.goto(`${base}/pengaturan`)
    await page.getByRole('navigation', { name: 'Kategori pengaturan' }).waitFor()
    await page.screenshot({ path: `docs/testing/uiux-after-${name}-settings.png`, fullPage: true })

    if (name === 'desktop') {
      assert.equal(await page.getByRole('heading', { name: 'Profil usaha', exact: true }).count(), 1)
      await page.getByLabel('Nama usaha').fill('Nama Uji Belum Disimpan')
      await page.getByRole('button', { name: /Layanan & harga/ }).click()
      await page.getByRole('alertdialog').getByRole('button',{name:'Batal',exact:true}).click()
      assert.equal(await page.getByRole('heading', { name: 'Profil usaha', exact: true }).count(), 1, 'Navigasi harus tertahan ketika perubahan belum disimpan')
      await page.getByRole('button', { name: /Layanan & harga/ }).click()
      await page.getByRole('alertdialog').getByRole('button',{name:'Buang perubahan',exact:true}).click()
      await page.getByRole('heading', { name: 'Layanan & harga' }).waitFor()
      assert.equal(await page.getByLabel('Cari layanan').count(), 1)
      assert.equal(await page.getByRole('table').count(), 1, 'Harga grosir desktop harus berbentuk tabel')
      assert.equal(await page.locator('.pricing-warning-summary, .pricing-cell-warning').count(), 0, 'Peringatan perubahan total grosir tidak ditampilkan')
      const serviceBounds = await page.evaluate(() => { const form = document.querySelector('.service-editor-form').getBoundingClientRect(); const panel = document.querySelector('.service-editor-panel').getBoundingClientRect(); return { formRight: form.right, panelRight: panel.right } })
      assert.ok(serviceBounds.formRight <= serviceBounds.panelRight + 1, 'Form tarif tidak boleh keluar dari panel')
      assert.doesNotMatch(await page.locator('.settings-content-body').innerText(), /all-units|\btier\b/i)
      await page.screenshot({ path: `docs/testing/uiux-after-${name}-services.png`, fullPage: true })
      await page.getByRole('button', { name: /Desain nota/ }).click()
      assert.ok(await page.locator('.receipt-print-root').isVisible(), 'Preview harus memakai renderer nota')
      assert.ok((await page.locator('.receipt-print-root').innerText()).includes('NC-CONTOH-025'))
      assert.equal(await page.getByLabel('Nama usaha').count(), 0, 'Identitas usaha tidak diedit ulang pada desain nota')
      await page.screenshot({ path: `docs/testing/uiux-after-${name}-receipt.png`, fullPage: true })
      await page.getByRole('button', { name: /Profil usaha/ }).click()
      await page.getByLabel('Nama usaha').fill('Toko Uji UIUX')
      await page.getByRole('button', { name: 'Simpan perubahan', exact: true }).click()
      await page.getByText('Profil usaha tersimpan.', { exact: true }).waitFor()
      assert.ok(await page.getByText('Toko Uji UIUX', { exact: true }).isVisible(), 'Nama profil tidak diperbarui pada sidebar')
      await page.getByRole('button', { name: /Desain nota/ }).click()
      assert.equal(await page.locator('.receipt-business-name').innerText(), 'Toko Uji UIUX', 'Preview nota harus membaca identitas profil yang sama')
    } else {
      assert.equal(await page.getByRole('navigation', { name: 'Kategori pengaturan' }).isVisible(), true)
      await page.getByRole('button', { name: /Layanan & harga/ }).click()
      assert.equal(await page.getByRole('button', { name: /Kembali ke pengaturan/ }).isVisible(), true)
      assert.equal(await page.locator('.pricing-table thead').isVisible(), false, 'Header tabel disembunyikan pada mobile')
      await page.screenshot({ path: `docs/testing/uiux-after-${name}-services.png`, fullPage: true })
      await page.getByRole('button', { name: /Kembali ke pengaturan/ }).click()
      await page.getByRole('button', { name: /Desain nota/ }).click()
      assert.ok(await page.locator('.receipt-print-root').isVisible())
      await page.screenshot({ path: `docs/testing/uiux-after-${name}-receipt.png`, fullPage: true })
    }
    const size = await page.evaluate(() => ({ scroll: document.documentElement.scrollWidth, client: document.documentElement.clientWidth }))
    assert.ok(size.scroll <= size.client, `${name} settings horizontal overflow: ${JSON.stringify(size)}`)
    await page.close()
  }

  const audit = await browser.newPage({ viewport: { width: 1365, height: 900 } })
  audit.on('pageerror', error => pageErrors.push(error.message))
  for (const width of [1440, 1280, 1024, 900, 768, 390]) {
    await audit.setViewportSize({ width, height: 900 })
    for (const route of ['/', '/kalkulator', '/buat-nota', '/transaksi', '/pesanan', '/laporan', '/layanan', '/template', '/backup', '/lisensi', '/pengaturan/profil']) {
      await audit.goto(`${base}${route}`)
      await audit.locator('main').first().waitFor()
      if (route === '/backup') {
        assert.ok((await audit.locator('main').first().innerText()).includes('Mode demo'), 'Browser harus jelas menandai mode demo backup')
        assert.equal(await audit.getByRole('button', { name: 'Cadangkan sekarang' }).isDisabled(), true, 'Demo menampilkan tombol cadangan yang dinonaktifkan')
        assert.equal(await audit.getByRole('button', { name: 'Pulihkan data', exact: true }).isDisabled(), true)
      }
      const overflow = await audit.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth)
      assert.equal(overflow, false, `Horizontal overflow at ${route}, viewport ${width}`)
    }
  }
  assert.deepEqual(pageErrors, [], 'Tidak boleh ada runtime error browser')
  console.log('PASS UI/UX settings, profile dirty guard, service search/pricing, receipt renderer, desktop/tablet/mobile layout, and 11 routes at 6 viewport widths.')
} finally {
  await browser.close()
}
