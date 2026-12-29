import assert from 'node:assert/strict'
import fs from 'node:fs/promises'
import { chromium } from 'playwright'

const browser = await chromium.launch({ executablePath: 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', headless: true })
try {
  const base = process.env.NOTACOPY_URL || 'http://127.0.0.1:5233'
  await fs.mkdir('docs/testing/shell-avatar', { recursive: true })
  for (const width of [1366, 399, 320]) {
    const page = await browser.newPage({ viewport: { width, height: 700 } })
    const settingsCategory = async label => {
      await page.locator('.sidebar a[href="/pengaturan"]').evaluate(e => e.click())
      const back = page.getByRole('button', { name: 'Kembali ke pengaturan', exact: true })
      if (await back.isVisible()) await back.click()
      await page.getByRole('navigation', { name: 'Kategori pengaturan' }).getByRole('button', { name: new RegExp(label) }).click()
    }
    await page.goto(`${base}/`)
    await page.locator('.topbar').waitFor()
    assert.equal(await page.locator('.user-avatar [aria-label^="Inisial"]').innerText(), 'SK')
    await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight))
    assert.ok(await page.evaluate(() => window.scrollY > 0), 'Halaman QA harus benar-benar digulir')
    assert.ok(Math.abs((await page.locator('.topbar').boundingBox()).y) < 1, 'Navbar ikut tergulir')
    await settingsCategory('Profil usaha')
    const png = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+aF9kAAAAASUVORK5CYII=', 'base64')
    await page.getByLabel('Logo usaha (maksimal 2 MB)').setInputFiles({ name: 'qa-logo.png', mimeType: 'image/png', buffer: png })
    await page.getByRole('button', { name: 'Simpan perubahan', exact: true }).click()
    await page.getByText('Profil usaha tersimpan.', { exact: true }).waitFor()
    await page.waitForFunction(() => [...document.querySelectorAll('.business-avatar img')].length === 2 && [...document.querySelectorAll('.business-avatar img')].every(image => image.naturalWidth > 0))
    const sources = await page.locator('.business-avatar img').evaluateAll(images => images.map(image => image.src))
    assert.equal(sources[0], sources[1], 'Avatar sidebar/navbar berbeda sumber logo')
    await page.locator('a[href="/"]').first().evaluate(e => e.click())
    await page.getByRole('heading',{name:'Dashboard',exact:true}).waitFor()
    await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight))
    assert.ok(Math.abs((await page.locator('.topbar').boundingBox()).y) < 1)
    await page.locator('.topbar').screenshot({ path: `docs/testing/shell-avatar/topbar-${width}.png` })
    if (width < 760) {
      await page.getByRole('button', { name: 'Buka seluruh menu', exact: true }).click()
      await page.locator('.sidebar .shop-avatar img').waitFor({state:'visible'})
      await page.locator('.sidebar .shop').screenshot({ path: `docs/testing/shell-avatar/sidebar-${width}.png` })
      await page.getByRole('button', { name: 'Tutup menu', exact: true }).last().click()
    }
    await settingsCategory('Profil usaha')
    await page.getByRole('button', { name: 'Hapus logo', exact: true }).click()
    await page.getByRole('button', { name: 'Simpan perubahan', exact: true }).click()
    await page.getByText('Profil usaha tersimpan.', { exact: true }).waitFor()
    assert.equal(await page.locator('.business-avatar img').count(), 0)
    await settingsCategory('Profil usaha')
    await page.getByLabel('Nama usaha', { exact: true }).fill('Fotokopi Maju')
    await page.getByRole('button', { name: 'Simpan perubahan', exact: true }).click()
    await page.getByText('Profil usaha tersimpan.', { exact: true }).waitFor()
    assert.deepEqual(await page.locator('.business-avatar [aria-label^="Inisial"]').allTextContents(), ['FM', 'FM'])
    console.log(`PASS ${width}px: navbar sticky saat scroll, logo bersama navbar/sidebar, hapus logo dan inisial profil dinamis`)
    await page.close()
  }
} finally { await browser.close() }
