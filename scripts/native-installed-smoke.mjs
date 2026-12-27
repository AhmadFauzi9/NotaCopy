import assert from 'node:assert/strict'
import { chromium } from 'playwright'

const browser = await chromium.connectOverCDP(process.env.NOTACOPY_CDP ?? 'http://127.0.0.1:9225')
const page = browser.contexts()[0]?.pages()[0]
assert.ok(page, 'WebView2 dari installer tidak ditemukan')
try {
  await page.getByRole('heading', { name: 'Dashboard', exact: true }).waitFor()
  assert.match(page.url(), /^http:\/\/tauri\.localhost\//)
  const remoteResources = await page.evaluate(() => performance.getEntriesByType('resource').map(entry => entry.name).filter(name => name.startsWith('http') && !['tauri.localhost', 'ipc.localhost'].includes(new URL(name).hostname)))
  assert.deepEqual(remoteResources, [], 'Frontend production meminta resource dari host lain')
  await page.getByRole('navigation', { name: 'Navigasi utama' }).locator('a[href="/template"]').click()
  await page.getByLabel('Ukuran nota').selectOption('Custom')
  await page.getByLabel('Lebar custom (mm)').fill('123')
  await page.getByLabel('Tinggi custom (mm)').fill('234')
  await page.getByLabel('Header').fill('Install offline QA')
  await page.getByRole('button', { name: 'Simpan template' }).click()
  await page.getByRole('status').getByText('Template nota tersimpan.').waitFor()
  console.log('PASS installed production WebView: bundled tauri.localhost assets, no external resources, SQLite template save')
} finally {
  await browser.close()
}
