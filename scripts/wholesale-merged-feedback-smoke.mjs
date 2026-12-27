import assert from 'node:assert/strict'
import fs from 'node:fs/promises'
import {chromium} from 'playwright'
const folder='docs/testing/wholesale-merged-feedback'
await fs.mkdir(folder,{recursive:true})
const browser=await chromium.launch({executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',headless:true})
try{
 const results=[]
 for(const width of[320,399,600,768,1440]){
  const page=await browser.newPage({viewport:{width,height:1000}})
  await page.goto('http://127.0.0.1:5233/pengaturan?bagian=services')
  const input=page.getByLabel('Tarif satu sisi tingkat 1',{exact:true}),other=page.getByLabel('Tarif dua sisi tingkat 1',{exact:true})
  await input.waitFor()
  const oldSingle=await input.inputValue(),oldDouble=await other.inputValue()
  const row=page.locator('.pricing-table tbody tr').first()
  const measurements=()=>row.locator('td:visible').evaluateAll(ns=>ns.map(e=>{const r=e.getBoundingClientRect();return{x:r.x,width:r.width}}))
  const before=await measurements()
  await input.fill('');await other.focus()
  const feedback=page.locator('.pricing-mobile-feedback-row')
  const mobile=width<=760
  if(mobile){
   await feedback.waitFor()
   assert.equal(await feedback.count(),1)
   assert.equal(await feedback.locator('td:visible').getAttribute('colspan'),'4')
   assert.match(await feedback.innerText(),/Isi tarif satu sisi\./)
   assert.equal(await row.locator('.pricing-field-feedback:visible').count(),0)
   const after=await measurements();assert.equal(after.length,before.length)
   after.forEach((cell,i)=>{assert.ok(Math.abs(cell.x-before[i].x)<1);assert.ok(Math.abs(cell.width-before[i].width)<1)})
   const tableBox=await page.locator('.pricing-table').boundingBox(),messageBox=await feedback.locator('td:visible').boundingBox()
   assert.ok(Math.abs(tableBox.x-messageBox.x)<2&&Math.abs(tableBox.width-messageBox.width)<2,'Feedback spans entire table including delete')
   assert.ok((await feedback.boundingBox()).y>=(await row.boundingBox()).y+(await row.boundingBox()).height-1)
   await other.fill('');await page.getByLabel('Jumlah uji harga',{exact:true}).focus()
   assert.equal(await feedback.count(),1)
   assert.match(await feedback.innerText(),/Isi tarif dua sisi\./)
   await row.evaluate(e=>e.scrollIntoView({block:'center'}))
   await page.screenshot({path:`${folder}/mobile-${width}.png`})
   assert.ok(await page.locator('.pricing-table-scroll').evaluate(e=>e.scrollWidth<=e.clientWidth+1))
  }else{
   assert.equal(await feedback.isVisible(),true)
   assert.equal(await feedback.locator('td:visible').getAttribute('colspan'),'5')
   assert.equal(await row.locator('.pricing-field-feedback').count(),0)
   await row.evaluate(e=>e.scrollIntoView({block:'center'}))
   await page.screenshot({path:`${folder}/desktop-${width}.png`})
  }
  await input.fill(oldSingle);await other.fill(oldDouble)
  assert.equal(await feedback.count(),0)
  assert.equal(await page.locator('.pricing-delete').count(),3)
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1))
  if(mobile){
   await page.goto('http://127.0.0.1:5233/pengaturan?bagian=services&layanan=bind')
   const switcher=page.getByRole('switch',{name:'Aktifkan harga grosir',exact:true});if(await switcher.getAttribute('aria-checked')==='false')await switcher.click();const price=page.getByLabel('Tarif satu sisi tingkat 1',{exact:true});await price.fill('-1')
   await page.getByLabel('Jumlah uji harga',{exact:true}).focus()
   await feedback.waitFor();assert.equal(await feedback.locator('td:visible').getAttribute('colspan'),'3')
   assert.ok(await page.locator('.pricing-table-scroll').evaluate(e=>e.scrollWidth<=e.clientWidth+1))
  }
  results.push({width,mobile,mergedAllColumns:mobile,columnsUnchanged:mobile,desktopMerged:!mobile,removedWhenValid:true,unitSupported:mobile,noOverflow:true})
  await page.close()
 }
 await fs.writeFile(`${folder}/result.json`,JSON.stringify(results,null,2))
 console.log('PASS mobile full-width feedback row, stable columns, unit layout and unchanged desktop feedback')
}finally{await browser.close()}
