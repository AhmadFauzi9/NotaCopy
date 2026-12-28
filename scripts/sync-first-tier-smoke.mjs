import assert from 'node:assert/strict'
import fs from 'node:fs/promises'
import {chromium} from 'playwright'
const browser=await chromium.launch({executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',headless:true})
const base=process.env.NOTACOPY_URL??'http://localhost:5173'
await fs.mkdir('docs/testing/sync-first-tier',{recursive:true})
try {
 for(const width of [399,768,1440]) {
  const page=await browser.newPage({viewport:{width,height:1000}})
  await page.goto(base+'/layanan')
  await page.locator('.service-editor-heading').waitFor()
  await page.evaluate(async()=>{
   const {services,paperSizes}=await import('/src/repositories/mock/data.ts')
   const service={...services[0],id:'sync-qa',name:'Fotokopi A4 QA',paperPricing:{A4:{price:250,duplexPrice:300,tiers:[{minimumQuantity:1,maximumQuantity:100,price:250,duplexPrice:300},{minimumQuantity:101,maximumQuantity:null,price:200,duplexPrice:275}]}},volumePricingEnabled:true}
   localStorage.setItem('notacopy-demo-catalog-v1',JSON.stringify({services:[service],paperSizes}))
  })
  await page.reload()
  const read=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('notacopy-demo-catalog-v1')).services[0].paperPricing.A4)
  const top=page.getByRole('spinbutton',{name:'Tarif dua sisi dasar',exact:true})
  const tier=page.getByRole('spinbutton',{name:'Tarif dua sisi tingkat 1',exact:true})
  await top.fill('350')
  await page.waitForFunction(()=>JSON.parse(localStorage.getItem('notacopy-demo-catalog-v1')).services[0].paperPricing.A4.tiers[0].duplexPrice===350)
  assert.equal(await tier.inputValue(),'350')
  assert.equal((await read()).tiers[1].duplexPrice,275)
  await page.goto(base+'/kalkulator')
  await page.getByRole('spinbutton',{name:'Jumlah lembar',exact:true}).fill('3')
  await page.getByText('Bolak-balik',{exact:true}).click()
  assert.match(await page.locator('.calc-layout aside').innerText(),/1\.050/)
  await page.goto(base+'/layanan')
  await tier.fill('360')
  assert.equal(await top.inputValue(),'360')
  assert.equal((await read()).duplexPrice,350) // draft belum disimpan
  await page.getByRole('button',{name:'Simpan rentang harga',exact:true}).click()
  await page.waitForFunction(()=>JSON.parse(localStorage.getItem('notacopy-demo-catalog-v1')).services[0].paperPricing.A4.duplexPrice===360)
  await page.reload()
  assert.equal(await top.inputValue(),'360')
  assert.equal(await tier.inputValue(),'360')
  await top.fill('')
  assert.equal(await top.inputValue(),'')
  assert.equal((await read()).duplexPrice,360)
  await top.fill('350')
  await page.locator('.service-rate-fields').scrollIntoViewIfNeeded()
  await page.screenshot({path:`docs/testing/sync-first-tier/sync-${width}.png`})
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1))
  await page.close()
 }
}finally{await browser.close()}
console.log('PASS sync dasar/tier pertama dua arah, draft/simpan/reload, 3 dua sisi Rp1.050, rentang kedua tetap, input kosong ditolak, 399/768/1440')
