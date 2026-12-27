import assert from 'node:assert/strict'
import fs from 'node:fs/promises'
import { chromium } from 'playwright'

const native = !!process.env.NOTACOPY_CDP
const browser = native
  ? await chromium.connectOverCDP(process.env.NOTACOPY_CDP)
  : await chromium.launch({ executablePath: 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', headless: true })
try {
  const context = native ? browser.contexts()[0] : await browser.newContext()
  const page = native ? context.pages()[0] : await context.newPage()
  const base = native ? new URL(page.url()).origin : process.env.NOTACOPY_URL || 'http://127.0.0.1:5214'
  const load = () => page.evaluate(() => window.__TAURI_INTERNALS__.invoke('load_transactions'))
  let before
  if (native) {
    const scope = await page.evaluate(() => window.__TAURI_INTERNALS__.invoke('plugin:path|resolve_directory', { directory: 13 }))
    assert.match(scope, /id\.notacopy\.(goal03qa|app\.goal04qa)(?:[\\/]|$)/, 'Wajib database QA')
    before = await load()
  }
  await page.goto(`${base}/pesanan`)
  await page.locator('.filter-panel select').selectOption('Semua')
  const target = page.getByRole('button', { name: /^Pin pesanan / }).last()
  await target.waitFor()
  const label = await target.getAttribute('aria-label')
  const id = label.slice('Pin pesanan '.length)
  // Dua aktivasi pada giliran JS yang sama hanya boleh menghasilkan satu perubahan.
  await target.evaluate(button => { button.click(); button.click() })
  const active = () => page.getByRole('button', { name: `Lepas pin pesanan ${id}`, exact: true })
  await active().waitFor()
  assert.equal(await active().getAttribute('aria-pressed'), 'true')
  const row = () => page.locator('tbody tr').filter({ has: active() })
  assert.equal(await row().locator('.order-priority-badge').count(), 0, 'Label pin/prioritas tidak perlu diduplikasi')
  assert.equal((await active().innerText()).trim(), '', 'Tombol pin harus berupa ikon')
  assert.equal(await active().locator('svg').count(), 1)
  const buttons = await page.locator('.order-pin-button').evaluateAll(elements => elements.map(e => ({ label: e.getAttribute('aria-label'), pressed: e.getAttribute('aria-pressed') })))
  const position = buttons.findIndex(button => button.label === `Lepas pin pesanan ${id}`)
  assert.ok(buttons.slice(0, position).every(button => button.pressed === 'true'), 'Pesanan pin harus mendahului pesanan biasa')
  if (native) {
    const saved = (await load()).find(t => t.id === id)
    const original = before.find(t => t.id === id)
    assert.equal(saved.history.length, (original.history?.length ?? 0) + 1, 'Klik berulang menggandakan histori pin')
    assert.deepEqual(saved.items, original.items)
    assert.deepEqual(saved.payments, original.payments)
    assert.equal(saved.status, original.status)
    await page.reload()
    await page.locator('.filter-panel select').selectOption('Semua')
    await active().waitFor()
  }
  await fs.mkdir('docs/testing/orders-pin', { recursive: true })
  if (!native) await page.setViewportSize({ width: 1366, height: 900 })
  if (process.env.NOTACOPY_PIN_SKIP_SCREENSHOT !== '1') {
    await active().scrollIntoViewIfNeeded()
    await page.screenshot({ path: process.env.NOTACOPY_PIN_SCREENSHOT || `docs/testing/orders-pin/${native ? 'native' : 'desktop'}.png`, fullPage: true })
  }
  if (!native) {
    await page.setViewportSize({ width: 399, height: 864 })
    await active().scrollIntoViewIfNeeded()
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'Overflow halaman mobile')
    assert.ok((await active().boundingBox()).height >= 44, 'Target sentuh terlalu kecil')
    await page.screenshot({ path: 'docs/testing/orders-pin/mobile.png', fullPage: true })
  }
  if (native) await active().evaluate(button => button.click())
  else await active().press('Enter')
  const inactive = page.getByRole('button', { name: `Pin pesanan ${id}`, exact: true })
  await inactive.waitFor()
  assert.equal(await inactive.getAttribute('aria-pressed'), 'false')
  if (native) {
    const saved = (await load()).find(t => t.id === id)
    const original = before.find(t => t.id === id)
    assert.deepEqual(saved.items, original.items)
    assert.deepEqual(saved.payments, original.payments)
    assert.equal(saved.status, original.status)
    assert.equal(saved.history.length, (original.history?.length ?? 0) + 2)
    await page.reload()
    await page.locator('.filter-panel select').selectOption('Semua')
    await inactive.waitFor()
  }
  console.log(`PASS ${native ? 'native SQLite QA' : 'browser desktop/mobile'}: pin/lepas pin, ikon/badge, urutan, klik berulang${native ? ', persistensi dan snapshot/payment/status tetap' : ', keyboard, target sentuh dan overflow'}`)
} finally {
  await browser.close()
}
