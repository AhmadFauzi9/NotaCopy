import assert from 'node:assert/strict'
import fs from 'node:fs/promises'
import { chromium } from 'playwright'

const native = !!process.env.NOTACOPY_CDP
const browser = native ? await chromium.connectOverCDP(process.env.NOTACOPY_CDP) : await chromium.launch({ executablePath: 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', headless: true })
const folder = 'docs/testing/transaction-dialog'
await fs.mkdir(folder, { recursive: true })
let metrics
try {
  const page = native ? browser.contexts()[0].pages()[0] : await browser.newPage()
  const invoke = (name, args) => page.evaluate(({ name, args }) => window.__TAURI_INTERNALS__.invoke(name, args), { name, args })
  let before, id
  if (native) {
    assert.match(await invoke('plugin:path|resolve_directory', { directory: 13 }), /id\.notacopy\.lifecycleqa(?:[\\/]|$)/)
    const html = await fs.readFile('dist/index.html', 'utf8')
    const asset = html.match(/src="([^"]+\.js)"/)?.[1]
    assert.ok(asset)
    assert.ok(await page.evaluate(asset => [...document.scripts].some(s => new URL(s.src).pathname === asset), asset), 'Executable harus memuat asset build frontend terbaru')
    before = await invoke('load_transactions')
    id = before.find(t => !t.draft && !t.deletedAt && !t.payments.some(p => !p.cancelled && p.amount > 0))?.id
    assert.ok(id, 'Cek layout memerlukan nota QA tanpa pembayaran aktif; tidak mengubah nota lama')
    metrics = await page.context().newCDPSession(page)
    await page.evaluate(() => { history.pushState(null, '', '/transaksi'); dispatchEvent(new PopStateEvent('popstate')) })
  } else {
    await page.goto((process.env.NOTACOPY_URL || 'http://127.0.0.1:5233') + '/buat-nota')
    await page.locator('.service-choice').first().click()
    await page.getByRole('button', { name: 'Bayar / Simpan', exact: true }).filter({ visible: true }).click()
    await page.getByRole('button', { name: 'Simpan tanpa Cetak', exact: true }).click()
    await page.waitForURL('**/transaksi')
    id = await page.locator('.transaction-row .invoice-link').first().getAttribute('data-transaction-id')
  }
  await page.getByRole('tab', { name: 'Semua nota', exact: true }).evaluate(e => e.click())
  const results = []
  for (const [width, height] of [[1366,900], [1280,780], [399,844], [320,640], [844,399]]) {
    if (native) await metrics.send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: width <= 760 })
    else await page.setViewportSize({ width, height })
    const row = page.locator(`.transaction-row[data-transaction-id="${id}"]`)
    await row.locator('.transaction-menu-trigger').evaluate(e => e.click())
    await page.getByRole('menuitem', { name: 'Hapus transaksi', exact: true }).evaluate(e => e.click())
    const dialog = page.getByRole('dialog', { name: 'Hapus transaksi', exact: true })
    await dialog.waitFor()
    assert.equal(await dialog.evaluate(e => e.parentElement.parentElement === document.body), true, 'Dialog harus diportal ke body, tidak mewarisi tabel')
    await dialog.getByLabel('Alasan (opsional)').fill('Alasan pengujian '.repeat(100))
    const bounds = await dialog.evaluate(e => {
      const r = e.getBoundingClientRect()
      return { left:r.left, right:r.right, top:r.top, bottom:r.bottom, width:innerWidth, height:innerHeight, overflow:e.scrollWidth-e.clientWidth, whiteSpace:getComputedStyle(e).whiteSpace,
        children: [...e.querySelectorAll('h2,p,label,input,button')].map(c => { const b=c.getBoundingClientRect(); return { tag:c.tagName, left:b.left, right:b.right } }) }
    })
    assert.equal(bounds.whiteSpace, 'normal')
    assert.ok(bounds.left >= 0 && bounds.right <= bounds.width + 1 && bounds.top >= 0 && bounds.bottom <= bounds.height + 1)
    assert.ok(bounds.overflow <= 1, 'Dialog tidak boleh overflow horizontal')
    for (const c of bounds.children) assert.ok(c.left >= bounds.left - 1 && c.right <= bounds.right + 1, `${c.tag} harus berada di dalam dialog`)
    await dialog.evaluate(e => { e.scrollTop = e.scrollHeight })
    const cancel = dialog.getByRole('button', { name:'Batal', exact:true })
    const button = await cancel.boundingBox()
    assert.ok(button.height >= 43.9 && button.y >= 0 && button.y + button.height <= height + 1, 'Tombol dapat dijangkau pada layar pendek')
    await page.screenshot({ path: `${folder}/${native ? 'windows' : 'browser'}-${width}x${height}.png` })
    await cancel.evaluate(e => e.click())
    await dialog.waitFor({ state:'detached' })
    assert.equal(await page.locator('.invoice-detail').count(), 0, 'Klik dialog tidak membuka detail kartu')
    results.push({ width, height, bounded:true, noHorizontalOverflow:true, cancelReachable:true })
  }
  if (native) assert.deepEqual(await invoke('load_transactions'), before, 'Pemeriksaan tampilan tidak boleh mengubah transaksi')
  await fs.writeFile(`${folder}/${native ? 'windows' : 'browser'}-result.json`, JSON.stringify({ results, native, portal:true, nativeTransactionsUnchanged:native ? true : null, deletionExecuted:false }, null, 2))
  console.log(`PASS transaction dialog layout ${native ? 'Windows QA' : 'browser'}: portal, wrap, contained inputs/buttons, short screen, cancel`)
} finally { if (metrics) await metrics.send('Emulation.clearDeviceMetricsOverride'); await browser.close() }
