import assert from 'node:assert/strict'
import fs from 'node:fs/promises'
import { execFileSync } from 'node:child_process'
import { chromium } from 'playwright'

const folder = process.env.NOTACOPY_PROOF_DIR || 'docs/testing/smart-input'
let browser, page, expectedAsset
const invoke = (name, args) => page.evaluate(({ name, args }) => window.__TAURI_INTERNALS__.invoke(name, args), { name, args })
async function connect() {
  const deadline = Date.now() + 15000
  while (!browser) {
    try { browser = await chromium.connectOverCDP('http://127.0.0.1:9345') }
    catch (error) { if (Date.now() >= deadline) throw error; await new Promise(resolve => setTimeout(resolve, 250)) }
  }
  page = browser.contexts()[0].pages()[0]
  await page.waitForFunction(() => !!window.__TAURI_INTERNALS__)
  assert.match(await invoke('plugin:path|resolve_directory', { directory: 13 }), /id\.notacopy\.lifecycleqa(?:[\\/]|$)/)
  expectedAsset=(await fs.readFile('dist/index.html','utf8')).match(/src="([^"]+\.js)"/)?.[1]
  assert.ok(expectedAsset)
  assert.ok(await page.evaluate(asset => [...document.scripts].some(s => new URL(s.src).pathname === asset),expectedAsset), 'Build QA yang diuji harus cocok dengan artifact Smart Input')
}
try {
  await connect()
  assert.equal(await invoke('load_invoice_session'), null, 'Jangan menimpa sesi lain')
  const before = { transactions: await invoke('load_transactions'), settings: await invoke('load_settings'), catalog: await invoke('load_catalog'), customers: await invoke('load_customers') }
  await page.evaluate(() => { history.pushState(null, '', '/buat-nota'); dispatchEvent(new PopStateEvent('popstate')) })
  await page.getByRole('button', { name: 'Smart Input', exact: true }).evaluate(e => e.click())
  await page.getByLabel('Pesan transaksi', { exact: true }).fill('Fotokopi A4 7 halaman 3 rangkap dua sisi')
  await page.getByRole('button', { name: 'Kirim', exact: true }).evaluate(e => e.click())
  await page.locator('.invoice-item').first().waitFor({state:'attached'})
  await page.waitForFunction(async () => { const s = await window.__TAURI_INTERNALS__.invoke('load_invoice_session'); return s?.items?.length === 1 && s.items[0].pages === '7' })
  const amount=Number((await page.locator('.smart-total strong').innerText()).replace(/\D/g,''));assert.ok(amount>0)
  await page.getByLabel('Pesan transaksi',{exact:true}).fill('bayar '+amount+' tunai')
  await page.getByRole('button',{name:'Kirim',exact:true}).evaluate(e=>e.click())
  await page.getByLabel('Pesan transaksi',{exact:true}).fill('simpan')
  await page.getByRole('button',{name:'Kirim',exact:true}).evaluate(e=>e.click())
  await page.getByRole('dialog',{name:'Pembayaran',exact:true}).waitFor()
  assert.equal(await page.getByRole('radio',{name:'Lunas',exact:true}).isChecked(),true)
  await page.waitForFunction(async()=>{const s=await window.__TAURI_INTERNALS__.invoke('load_invoice_session');return s?.checkout===true&&Number(s.paidAmount)>0})
  const session = await invoke('load_invoice_session')
  await browser.close(); browser = null
  // Hanya PID dan executable QA tersimpan yang boleh ditutup/dibuka ulang.
  execFileSync('powershell.exe', ['-NoProfile', '-Command', `
    $qaExe=(Get-Content -LiteralPath 'docs/testing/smart-input/windows-exe.txt' -Raw).Trim()
    $qaPid=[int](Get-Content -LiteralPath 'docs/testing/smart-input/windows-pid.txt' -Raw)
    $expectedRoot=(Resolve-Path 'src-tauri/target/lifecycle-qa').Path
    if ([IO.Path]::GetDirectoryName($qaExe) -ne $expectedRoot -or [IO.Path]::GetFileName($qaExe) -notmatch '^notacopy-[a-z0-9-]+-qa[.]exe$') { throw 'Path QA berbeda' }
    $p=Get-Process -Id $qaPid -ErrorAction Stop
    if ($p.Path -ne $qaExe) { throw 'PID bukan executable QA' }
    Stop-Process -Id $qaPid
    $p.WaitForExit()
    $env:WEBVIEW2_ADDITIONAL_BROWSER_ARGUMENTS='--remote-debugging-port=9345 --remote-debugging-address=127.0.0.1'
    $next=Start-Process -FilePath $qaExe -WindowStyle Hidden -PassThru
    [IO.File]::WriteAllText((Join-Path (Get-Location) 'docs/testing/smart-input/windows-pid.txt'),[string]$next.Id)
  `], { windowsHide: true, stdio: 'pipe' })
  await connect()
  await page.waitForURL('**/buat-nota')
  await page.getByRole('dialog',{name:'Pembayaran',exact:true}).waitFor()
  assert.equal(await page.getByRole('radio',{name:'Lunas',exact:true}).isChecked(),true,'Pilihan Lunas harus pulih, bukan DP dengan nominal penuh')
  await page.getByRole('button',{name:'Kembali ke item',exact:true}).evaluate(e=>e.click())
  await page.locator('.invoice-item').first().waitFor({state:'attached'})
  assert.deepEqual((await invoke('load_invoice_session')).items, session.items)
  assert.deepEqual((await invoke('load_invoice_session')).smartInput, session.smartInput)
  if(await page.getByRole('button',{name:'Rekap item (1)',exact:true}).isVisible())await page.getByRole('button',{name:'Rekap item (1)',exact:true}).evaluate(e=>e.click())
  await page.getByRole('button', { name: 'Ubah item 1', exact: true }).evaluate(e => e.click())
  assert.match(await page.locator('.item-total').first().innerText(), /3 satu sisi/)
  assert.match(await page.locator('.item-total').first().innerText(), /9 dua sisi/)
  page.once('dialog', dialog => dialog.accept())
  await page.getByRole('link', { name: 'Daftar nota', exact: true }).evaluate(e => e.click()); if(await page.getByRole('alertdialog',{name:'Buang perubahan nota?',exact:true}).count())await page.getByRole('alertdialog',{name:'Buang perubahan nota?',exact:true}).getByRole('button',{name:'Buang perubahan',exact:true}).evaluate(e=>e.click())
  await page.waitForFunction(async () => (await window.__TAURI_INTERNALS__.invoke('load_invoice_session')) === null)
  assert.deepEqual({ transactions: await invoke('load_transactions'), settings: await invoke('load_settings'), catalog: await invoke('load_catalog'), customers: await invoke('load_customers') }, before)
  const capabilities = await page.evaluate(() => ({ secureContext: isSecureContext, mediaDevices: !!navigator.mediaDevices?.getUserMedia, mediaRecorder: typeof MediaRecorder !== 'undefined', transcription: 'NOT AVAILABLE - deferred', method: 'Read-only API probe; no microphone request' }))
  await fs.writeFile(`${folder}/windows-voice-capabilities.json`, JSON.stringify(capabilities, null, 2))
  await fs.writeFile(`${folder}/windows-session-result.json`, JSON.stringify({ smartItemsRecovered: true, pages: 7, copies: 3, single: 3, double: 9, allBusinessDataUnchanged: true, asset: expectedAsset, method: 'QA executable stop/reopen dan WebView2 CDP' }, null, 2))
  console.log('PASS Windows QA restart: item Smart Input pulih dan seluruh data bisnis sama')
} finally { if (browser) await browser.close() }
