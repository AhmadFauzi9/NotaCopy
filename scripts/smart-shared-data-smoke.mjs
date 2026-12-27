import assert from 'node:assert/strict'
import fs from 'node:fs/promises'
import { chromium } from 'playwright'
const native=!!process.env.NOTACOPY_CDP, platform=native?process.env.NOTACOPY_PLATFORM||'native':'browser'
const browser=native?await chromium.connectOverCDP(process.env.NOTACOPY_CDP):await chromium.launch({executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',headless:true})
let page,metrics,originalCatalog,originalTransactions
const invoke=(name,args)=>page.evaluate(({name,args})=>window.__TAURI_INTERNALS__.invoke(name,args),{name,args})
try{
  page=native?browser.contexts()[0].pages()[0]:await browser.newPage({viewport:{width:1440,height:1000}})
  page.on('dialog',d=>d.accept())
  if(native){assert.match(await invoke('plugin:path|resolve_directory',{directory:13}),/id\.notacopy\.(app\.goal04qa|lifecycleqa)(?:[\\/]|$)/);assert.equal(await invoke('load_invoice_session'),null);originalCatalog=await invoke('load_catalog');originalTransactions=await invoke('load_transactions');metrics=await page.context().newCDPSession(page);await metrics.send('Emulation.setDeviceMetricsOverride',{width:1440,height:1000,deviceScaleFactor:1,mobile:false})}
  const base=native?new URL(page.url()).origin:process.env.NOTACOPY_URL||'http://127.0.0.1:5233'
  const go=async route=>{if(page.url()==='about:blank')await page.goto(base+route);else await page.evaluate(route=>{history.pushState(null,'',route);dispatchEvent(new PopStateEvent('popstate'))},route);await page.locator('.page-heading h1').first().waitFor();if(route==='/transaksi')await page.getByRole('tab',{name:'Semua nota',exact:true}).evaluate(e=>e.click())}
  await go('/transaksi')
  await page.locator('.transaction-row').first().waitFor()
  const oldValues=await page.locator('.transaction-row').allTextContents()
  await go('/layanan')
  await page.locator('.service-list-row').filter({hasText:/Fotokopi/i}).first().evaluate(e=>e.click())
  const code=await page.getByLabel('Kode layanan',{exact:true}).inputValue()
  await page.locator('.service-rate-heading select').selectOption('A4')
  const volume=page.getByRole('switch',{name:'Aktifkan harga grosir',exact:true})
  if(await volume.getAttribute('aria-checked')==='true')await volume.evaluate(e=>e.click())
  await page.getByLabel('Tarif satu sisi atau dasar',{exact:true}).fill('777')
  await page.getByLabel('Tarif dua sisi (Rp)',{exact:true}).fill('888')
  if(native)await page.waitForFunction(async code=>{const c=await window.__TAURI_INTERNALS__.invoke('load_catalog');const r=c.services.find(s=>s.code===code).paperPricing.A4;return r.price===777&&r.duplexPrice===888},code)
  const clear=async()=>{await page.getByRole('link',{name:'Daftar nota',exact:true}).evaluate(e=>e.click());await page.waitForURL('**/transaksi')}
  const pair=async({pages=false,quantity=3,double=2,overrides=false}={})=>{
    await go('/buat-nota')
    await page.getByLabel('Cari nama atau kode layanan').fill(code)
    await page.locator('.service-choice').filter({hasText:code}).first().evaluate(e=>e.click())
    const first=page.locator('.invoice-item').first()
    if(pages){await first.getByLabel('Metode jumlah').selectOption('pages');await page.getByLabel('Halaman item 1',{exact:true}).fill('7');await page.getByLabel('Rangkap item 1',{exact:true}).fill('3');await first.getByLabel('Bolak-balik',{exact:true}).evaluate(e=>e.click())}
    else{await page.getByLabel('Lembar satu sisi item 1',{exact:true}).fill(String(quantity));await page.getByLabel('Lembar dua sisi item 1',{exact:true}).fill(String(double))}
    if(overrides){await first.getByRole('button',{name:'Ubah Harga',exact:true}).evaluate(e=>e.click());await page.getByLabel('Tarif manual satu sisi item 1',{exact:true}).fill('901');await page.getByLabel('Tarif manual dua sisi item 1',{exact:true}).fill('1099')}
    const manual=await first.locator('.invoice-item-price').innerText()
    await page.getByRole('button',{name:'Smart Input',exact:true}).evaluate(e=>e.click())
    await page.getByLabel('Pesan transaksi',{exact:true}).fill(pages?`${code} A4 7 halaman 3 rangkap bolak-balik`:`${code} A4 satu sisi ${quantity} lembar dan dua sisi ${double} lembar`)
    await page.getByRole('button',{name:'Kirim',exact:true}).evaluate(e=>e.click())
    assert.equal(await page.locator('.invoice-item').count(),2)
    if(overrides){await page.getByLabel('Pesan transaksi',{exact:true}).fill('ubah item 2 tarif satu sisi 901');await page.getByRole('button',{name:'Kirim',exact:true}).evaluate(e=>e.click());const form=page.getByRole('form',{name:'Lengkapi layanan'});await form.getByLabel('Tarif manual dua sisi (Rp)',{exact:true}).fill('1099');await form.getByRole('button',{name:'Gunakan item',exact:true}).evaluate(e=>e.click())}
    assert.equal(await page.locator('.invoice-item-price').nth(1).innerText(),manual)
    await clear()
    return manual
  }
  const normal=await pair()
  assert.equal(Number(normal.replace(/[^\d]/g,'')),4107)
  await go('/layanan')
  await page.locator('.service-list-row').filter({hasText:code}).first().evaluate(e=>e.click())
  if(await volume.getAttribute('aria-checked')!=='true')await volume.evaluate(e=>e.click())
  while(await page.locator('.pricing-table tbody tr').count()<2)await page.getByRole('button',{name:'Tambah tingkat harga',exact:true}).evaluate(e=>e.click())
  await page.getByLabel('Mulai kuantitas tingkat 2',{exact:true}).fill('100')
  await page.getByLabel('Tarif satu sisi tingkat 2',{exact:true}).fill('180')
  await page.getByLabel('Tarif dua sisi tingkat 2',{exact:true}).fill('270')
  if(native)await page.waitForFunction(async code=>{const c=await window.__TAURI_INTERNALS__.invoke('load_catalog');const r=c.services.find(s=>s.code===code).paperPricing.A4;return r.tiers[1].price===180&&r.tiers[1].duplexPrice===270},code)
  const wholesale=await pair({quantity:1,double:99})
  assert.equal(Number(wholesale.replace(/[^\d]/g,'')),26910)
  const override=await pair({quantity:1,double:99,overrides:true})
  const pages=await pair({pages:true})
  await go('/layanan')
  await page.locator('.service-list-row').filter({hasText:code}).first().evaluate(e=>e.click())
  await page.getByRole('switch',{name:'Layanan aktif',exact:true}).evaluate(e=>e.click())
  await go('/buat-nota')
  await page.getByLabel('Cari nama atau kode layanan').fill(code)
  assert.equal(await page.locator('.service-choice').filter({hasText:code}).count(),0)
  await page.getByRole('button',{name:'Smart Input',exact:true}).evaluate(e=>e.click())
  await page.getByLabel('Pesan transaksi',{exact:true}).fill(`${code} A4 satu sisi 5 lembar`)
  await page.getByRole('button',{name:'Kirim',exact:true}).evaluate(e=>e.click())
  assert.equal(await page.locator('.invoice-item').count(),0,'Layanan nonaktif tidak boleh masuk nota')
  await page.getByRole('link',{name:'Daftar nota',exact:true}).evaluate(e=>e.click())
  await page.waitForURL('**/transaksi')
  await page.locator('.transaction-row').first().waitFor()
  assert.deepEqual(await page.locator('.transaction-row').allTextContents(),oldValues,'Nominal/nota lama tidak berubah saat master berubah')
  if(native)assert.deepEqual(await invoke('load_transactions'),originalTransactions)
  await fs.mkdir('docs/testing/smart-ux',{recursive:true})
  await fs.writeFile(`docs/testing/smart-ux/shared-${platform}-result.json`,JSON.stringify({settingsUiToManualAndSmart:true,normal,wholesale,override,pages,inactiveBlocked:true,historicalRowsUnchanged:true,native,catalogRestored:native?'finally restores original QA catalog':'isolated browser context'},null,2))
  console.log(`PASS shared data ${platform}: tarif master UI, normal/grosir/override/halaman sama manual-chat, historis aman`)
}finally{if(native&&originalCatalog){await invoke('save_catalog',{catalog:originalCatalog});await invoke('save_invoice_session',{session:null});await page.reload()}if(metrics)await metrics.send('Emulation.clearDeviceMetricsOverride');await browser.close()}
