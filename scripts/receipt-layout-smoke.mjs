import assert from 'node:assert/strict'
import { chromium } from 'playwright'
const browser=await chromium.launch({executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',headless:true})
const page=await browser.newPage()
page.on('pageerror',error=>console.error(error.message))
const base=process.env.NOTACOPY_URL||'http://127.0.0.1:5233'
try{
 for(const paper of ['A4','A5','A6','F4','Thermal 58 mm','Thermal 80 mm','Custom']){
  await page.setViewportSize({width:1440,height:900})
  await page.goto(base+'/template')
  await page.getByLabel('Ukuran nota').selectOption(paper)
  await page.getByRole('button',{name:'Simpan template',exact:true}).click()
  await page.getByRole('status').waitFor()
  await page.locator('a.primary-create[href="/buat-nota"]').click()
  await page.locator('.service-choice').first().click()
  await page.getByLabel('Lembar satu sisi item 1').fill('10')
  await page.getByLabel('Lembar dua sisi item 1').fill('10')
  await page.getByRole('button',{name:'Bayar / Simpan'}).first().click()
  await page.getByRole('button',{name:'Preview Nota',exact:true}).click()
  const modal=page.locator('.receipt-preview-modal')
  await modal.waitFor()
  for(const width of [1440,390]){
   await page.setViewportSize({width,height:900})
   const result=await modal.evaluate(el=>{const body=el.querySelector('.receipt-preview-body');const rect=el.getBoundingClientRect();return {fits:el.scrollWidth<=el.clientWidth+1&&body.scrollWidth<=body.clientWidth+1,buttons:[...el.querySelectorAll('.invoice-actions button')].every(button=>{const r=button.getBoundingClientRect();return r.left>=rect.left&&r.right<=rect.right&&r.bottom<=rect.bottom}),row:getComputedStyle(el.querySelector('.receipt-row')).display}})
   assert.ok(result.fits,`Preview overflow ${paper} ${width}`)
   assert.ok(result.buttons,`Tombol terpotong ${paper} ${width}`)
   assert.equal(result.row,'grid')
   if(['A4','Thermal 58 mm'].includes(paper))await modal.screenshot({path:`docs/testing/receipt-preview-${paper.replaceAll(' ','-')}-${width}.png`})
  }
 }
 console.log('PASS preview: 7 ukuran nota, desktop/mobile, item vertikal, tanpa horizontal overflow dan tiga tombol utuh')
}catch(error){console.error(page.url(),await page.locator('body').innerText());throw error}finally{await browser.close()}
