import {chromium} from 'playwright'
import assert from 'node:assert/strict'
import fs from 'node:fs/promises'
const folder='docs/testing/restore-merge'
await fs.mkdir(folder,{recursive:true})
const browser=await chromium.launch({executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',headless:true})
try{
 for(const width of [399,768,1440]){
  const page=await browser.newPage({viewport:{width,height:1000}}),errors=[]
  page.on('pageerror',error=>errors.push(error.message))
  await page.goto('http://localhost:5173/backup')
  const preview=page.getByRole('region',{name:'Contoh aturan pemulihan'})
  await preview.waitFor()
  assert.equal(await preview.locator('article').count(),3)
  await page.getByRole('button',{name:'Coba contoh pemulihan',exact:true}).click()
  assert.equal(await preview.locator('article').count(),4)
  const same=preview.locator('article').filter({hasText:'QA-001'})
  assert.match(await same.innerText(),/1\.500/)
  assert.match(await same.innerText(),/Dibayar Rp\s1\.500/)
  assert.equal(await preview.locator('article').filter({hasText:'QA-003'}).count(),1)
  assert.equal(await preview.locator('article').filter({hasText:'Draft baru'}).count(),1)
  await page.getByRole('button',{name:'Lihat kondisi sebelum pemulihan',exact:true}).click()
  await page.getByRole('button',{name:'Coba contoh pemulihan',exact:true}).click()
  assert.equal(await preview.locator('article').count(),4)
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1))
  await preview.screenshot({path:`${folder}/preview-${width}.png`})
  assert.deepEqual(errors,[])
  console.log(`PASS ${width}: current invoice/payment and new draft retained, missing invoice added once, no horizontal overflow`)
  await page.close()
 }
}finally{await browser.close()}
