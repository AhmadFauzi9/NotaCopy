import assert from 'node:assert/strict'
import fs from 'node:fs/promises'
import { chromium } from 'playwright'
const browser=await chromium.launch({executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',headless:true})
const folder='docs/testing/calculator-wholesale-link'
await fs.mkdir(folder,{recursive:true})
try{
  const page=await browser.newPage()
  const errors=[];page.on('pageerror',error=>errors.push(error.message))
  const base=process.env.NOTACOPY_URL||'http://127.0.0.1:5233'
  const results=[]
  for(const [width,kind,service,paper]of[[1366,'copy','copy','F4'],[399,'print','color','A4'],[320,'unit','bind','A5']]){
    await page.setViewportSize({width,height:900})
    await page.goto(base+'/kalkulator')
    await page.getByLabel('Jenis kalkulator',{exact:true}).selectOption(kind)
    await page.getByLabel('Layanan',{exact:true}).selectOption(service)
    await page.locator('.calc-fields > label').filter({hasText:'Ukuran kertas'}).locator('select').selectOption(paper)
    await page.locator('.calculator-advanced > summary').click()
    assert.equal(await page.locator('.tier-editor').count(),0)
    assert.equal(await page.getByRole('switch',{name:'Harga grosir',exact:true}).count(),0,'Kalkulator tidak boleh mengubah master')
    const stateBefore=await page.locator('.calculator-wholesale .badge').innerText()
    await page.screenshot({path:`${folder}/calculator-${width}.png`,fullPage:true})
    await page.getByRole('button',{name:'Atur harga grosir',exact:true}).click()
    const url=new URL(page.url())
    assert.equal(url.pathname,'/pengaturan')
    assert.equal(url.searchParams.get('bagian'),'services')
    assert.equal(url.searchParams.get('layanan'),service)
    assert.equal(url.searchParams.get('kertas'),paper)
    await page.locator('.service-volume-heading').waitFor()
    assert.equal(await page.locator('.service-list-row.selected').count(),1)
    assert.equal(await page.locator('.service-editor-form').getByLabel('Kode layanan',{exact:true}).inputValue(),service==='copy'?'FC-A4':service==='color'?'PR-W-A4':'JLD-SP')
    assert.equal(await page.locator('.service-rate-heading select').inputValue(),paper)
    const toggle=page.getByRole('switch',{name:'Aktifkan harga grosir',exact:true})
    assert.equal(await toggle.getAttribute('aria-checked'),stateBefore==='Aktif'?'true':'false','Navigasi tidak boleh mengubah konfigurasi')
    assert.equal(await page.locator('.service-volume-heading').evaluate(e=>e===document.activeElement),true)
    await page.waitForFunction(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth)
    await page.screenshot({path:`${folder}/settings-${width}.png`})
    // Ubah master hanya dari panel pengaturan yang dituju.
    await toggle.evaluate(e=>e.click())
    await page.goto(base+'/kalkulator')
    await page.getByLabel('Jenis kalkulator',{exact:true}).selectOption(kind)
    await page.getByLabel('Layanan',{exact:true}).selectOption(service)
    await page.locator('.calculator-advanced > summary').click()
    assert.equal(await page.locator('.calculator-wholesale .badge').innerText(),stateBefore==='Aktif'?'Nonaktif':'Aktif')
    results.push({width,service,paper,settingsTargetCorrect:true,readOnlyCalculator:true,masterStateReflected:true})
  }
  await page.goto(base+'/pengaturan?bagian=services&layanan=unknown&kertas=unknown#harga-grosir')
  await page.locator('.service-volume-heading').waitFor()
  assert.equal(await page.locator('.service-list-row.selected').count(),1,'Tautan tidak valid harus memilih layanan yang tersedia')
  assert.deepEqual(errors,[])
  await fs.writeFile(`${folder}/browser-result.json`,JSON.stringify({results,invalidLinkFallback:true,pageErrors:errors},null,2))
  console.log('PASS tautan grosir: pengaturan terpusat, layanan/kertas tepat, mobile tanpa overflow, perubahan master tercermin')
}finally{await browser.close()}
