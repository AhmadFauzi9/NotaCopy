import assert from 'node:assert/strict'
import fs from 'node:fs/promises'
import { chromium } from 'playwright'

const browser = await chromium.connectOverCDP(process.env.NOTACOPY_CDP || 'http://127.0.0.1:9244')
const page = browser.contexts()[0].pages()[0]
try {
  const scope = await page.evaluate(() => window.__TAURI_INTERNALS__.invoke('plugin:path|resolve_directory', { directory: 13 }))
  assert.match(scope, /id\.notacopy\.(goal03qa|app\.goal04qa)(?:[\\/]|$)/)
  const settings = await page.evaluate(() => window.__TAURI_INTERNALS__.invoke('load_settings'))
  assert.equal(settings.receiptTemplate.paperFormat, 'A4', 'Gunakan fixture QA A4 dengan margin 10 mm')
  assert.ok(Object.values(settings.receiptTemplate.margins).every(value => value === 10))
  const before = await page.evaluate(() => window.__TAURI_INTERNALS__.invoke('load_transactions'))
  const note = before.find(t => !t.draft)
  assert.ok(note)
  await page.goto(`${new URL(page.url()).origin}/transaksi`)
  await page.locator('.invoice-link').filter({ hasText: note.id }).evaluate(e => e.click())
  await page.emulateMedia({ media: 'print' })
  const actual = await page.locator('.invoice-detail article.receipt-print-root').evaluate(element => {
    const style = getComputedStyle(element)
    return { widthPx: parseFloat(style.width), paddingPx: [style.paddingTop, style.paddingRight, style.paddingBottom, style.paddingLeft].map(parseFloat) }
  })
  assert.ok(Math.abs(actual.widthPx - 210 * 96 / 25.4) < .1)
  assert.ok(actual.paddingPx.every(value => Math.abs(value - 10 * 96 / 25.4) < .1), 'Margin cetak ulang masih ditimpa CSS')
  assert.deepEqual(await page.evaluate(() => window.__TAURI_INTERNALS__.invoke('load_transactions')), before)
  await fs.mkdir('docs/testing/invoice-recovery', { recursive: true })
  await fs.writeFile('docs/testing/invoice-recovery/native-reprint-margin.json', JSON.stringify({ scope, noteId: note.id, media: 'print', paper: 'A4', expectedMarginMm: 10, actual, financialDataUnchanged: true }, null, 2))
  console.log('PASS native WebView: A4 210mm, padding 10mm empat sisi, snapshot transaksi tidak berubah; bukan bukti printer fisik')
} finally { await page.emulateMedia({ media: null }); await browser.close() }
