import assert from 'node:assert/strict'
import fs from 'node:fs/promises'
import {chromium} from 'playwright'
const folder='docs/testing/wholesale-increase-warning'
await fs.mkdir(folder,{recursive:true})
const browser=await chromium.launch({executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',headless:true})
try{
 const results=[]
 for(const width of[320,399,768,1440]){
  const page=await browser.newPage({viewport:{width,height:1000}})
  await page.goto('http://127.0.0.1:5233/pengaturan?bagian=services')
  const rows=page.locator('.pricing-table tbody tr:not(.pricing-mobile-feedback-row)')
  await rows.first().waitFor()
  for(const[i,s,d]of[[1,'250','350'],[2,'225','275'],[3,'200','250']]){
   await page.getByLabel(`Tarif satu sisi tingkat ${i}`,{exact:true}).fill(s)
   await page.getByLabel(`Tarif dua sisi tingkat ${i}`,{exact:true}).fill(d)
  }
  assert.equal(await page.locator('.field-feedback-warning:visible').count(),0)
  const before=await rows.last().locator('td:visible').evaluateAll(ns=>ns.map(e=>{const r=e.getBoundingClientRect();return{x:r.x,width:r.width}}))
  const single=page.getByLabel('Tarif satu sisi tingkat 3',{exact:true}),double=page.getByLabel('Tarif dua sisi tingkat 3',{exact:true})
  await single.fill('250');await double.fill('350')
  const warning=page.locator('.field-feedback-warning:visible')
  await warning.first().waitFor()
  const text=(await warning.allInnerTexts()).join(' ')
  assert.match(text,/Tarif satu sisi lebih tinggi dari rentang sebelumnya\./)
  assert.match(text,/Tarif dua sisi lebih tinggi dari rentang sebelumnya\./)
  const mobile=width<=760
  {
   assert.equal(await warning.count(),1)
   const merged=page.locator('.pricing-mobile-feedback-row')
   assert.equal(await merged.locator('td:visible').getAttribute('colspan'),mobile?'4':'5')
   const table=await page.locator('.pricing-table').boundingBox(),cell=await merged.locator('td:visible').boundingBox()
   assert.ok(Math.abs(table.width-cell.width)<2)
   const after=await rows.last().locator('td:visible').evaluateAll(ns=>ns.map(e=>{const r=e.getBoundingClientRect();return{x:r.x,width:r.width}}))
   after.forEach((c,i)=>{assert.ok(Math.abs((c.x-after[0].x)-(before[i].x-before[0].x))<1);assert.ok(Math.abs(c.width-before[i].width)<1)})
  }
  const save=page.getByRole('button',{name:'Simpan rentang harga',exact:true})
  assert.ok(await save.isEnabled())
  await save.click();await page.getByText('Rentang harga tersimpan.',{exact:true}).waitFor()
  assert.ok((await warning.count())>0)
  await rows.last().scrollIntoViewIfNeeded();await page.screenshot({path:`${folder}/warning-${width}.png`})
  await single.fill('225')
  assert.doesNotMatch((await warning.allInnerTexts()).join(' '),/Tarif satu sisi lebih tinggi/)
  assert.match((await warning.allInnerTexts()).join(' '),/Tarif dua sisi lebih tinggi/)
  await double.fill('275')
  assert.equal(await warning.count(),0)
  await single.fill('');await double.focus()
  assert.ok(await save.isDisabled())
  assert.ok(await page.locator('.field-feedback-error:visible').count()>0)
  assert.equal(await warning.count(),0)
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1))
  results.push({width,increaseBothSides:true,independentSides:true,saveAllowed:true,remainsAfterSave:true,decreaseNoWarning:true,equalNoWarning:true,emptyStillBlocked:true,mobileMerged:mobile,noOverflow:true})
  await page.close()
 }
 await fs.writeFile(`${folder}/result.json`,JSON.stringify(results,null,2))
 console.log('PASS increase warning both sides, merged mobile, independent, save allowed and invalid still blocked')
}finally{await browser.close()}
