import assert from 'node:assert/strict'
import fs from 'node:fs/promises'
import { chromium } from 'playwright'
import { summarize } from '../src/domain/calculations.ts'

const browser = await chromium.connectOverCDP(process.env.NOTACOPY_CDP || 'http://127.0.0.1:9343')
try {
  const page = browser.contexts()[0].pages()[0]
  const scope = await page.evaluate(() => window.__TAURI_INTERNALS__.invoke('plugin:path|resolve_directory', { directory: 13 }))
  assert.match(scope, /id\.notacopy\.(goal03qa|app\.goal04qa)/, 'Hanya boleh berjalan pada paket QA')
  const transactions = await page.evaluate(() => window.__TAURI_INTERNALS__.invoke('load_transactions'))
  const now = new Date(await page.evaluate(() => new Date().toISOString()))
  const base = new URL(page.url()).origin
  await page.goto(`${base}/laporan`)
  const evidence = []
  for (const [label, period] of [['Hari ini', 'today'], ['Minggu ini', 'week'], ['Bulan ini', 'month']]) {
    await page.locator('.filter-panel select').selectOption(label)
    const expected = summarize(transactions.filter(t => !t.draft), period, now)
    const actual = (await page.locator('.report-cards strong').allTextContents()).map(text => Number(text.replace(/[^0-9]/g, '')))
    assert.deepEqual(actual, [expected.count, expected.value, expected.receipts, expected.debt], label)
    evidence.push({ label, actual, expected: { count: expected.count, value: expected.value, receipts: expected.receipts, debt: expected.debt } })
  }
  await page.locator('.filter-panel select').selectOption('Rentang tanggal')
  await page.getByLabel('Dari', { exact: true }).fill('2000-01-01')
  await page.getByLabel('Sampai', { exact: true }).fill('2000-01-02')
  assert.deepEqual((await page.locator('.report-cards strong').allTextContents()).map(text => Number(text.replace(/[^0-9]/g, ''))), [0, 0, 0, 0])
  await fs.writeFile(process.env.NOTACOPY_REPORT_EVIDENCE || 'docs/testing/windows-goal04/report-reconciliation.json', JSON.stringify({ scope, transactionCount: transactions.length, evidence, emptyRange: true }, null, 2))
  console.log('PASS native reports: day/week/month match shared domain summary; empty custom range zero; SQLite QA only')
} finally { await browser.close() }
