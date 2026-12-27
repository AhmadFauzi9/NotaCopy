import assert from 'node:assert/strict'
import fs from 'node:fs/promises'
import {chromium} from 'playwright'
const folder='docs/testing/rate-row-range-border'
await fs.mkdir(folder,{recursive:true})
const browser=await chromium.launch({executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',headless:true})
try {
 const results=[]
 for(const width of [320,399,768,820,1024,1440]) {
  const page=await browser.newPage({viewport:{width,height:1000}})
  await page.goto('http://127.0.0.1:5233/pengaturan?bagian=services')
  const paper=page.getByLabel('Ukuran kertas',{exact:true}),single=page.getByLabel('Tarif satu sisi atau dasar',{exact:true}),duplex=page.getByLabel('Tarif dua sisi dasar',{exact:true})
  await single.waitFor()
  const boxes=await Promise.all([paper,single,duplex].map(l=>l.boundingBox()))
  assert.ok(boxes.every(Boolean))
  if(width>760){
   assert.ok(Math.abs(boxes[0].y-boxes[1].y)<1&&Math.abs(boxes[1].y-boxes[2].y)<1,'Controls must share a row')
   assert.ok(boxes[0].x<boxes[1].x&&boxes[1].x<boxes[2].x,'Paper, single, duplex order')
  }else {
   assert.ok(boxes[0].y<boxes[1].y)
   const range=page.locator('.pricing-range-summary').first()
   const price=page.getByLabel('Tarif satu sisi tingkat 1',{exact:true})
   const border=await range.evaluate(e=>({width:getComputedStyle(e).borderTopWidth,color:getComputedStyle(e).borderTopColor,radius:getComputedStyle(e).borderRadius}))
   assert.deepEqual(border,await price.evaluate(e=>({width:getComputedStyle(e).borderTopWidth,color:getComputedStyle(e).borderTopColor,radius:getComputedStyle(e).borderRadius})))
   await range.click();const modal=page.getByRole('alertdialog',{name:'Ubah rentang',exact:true});await modal.waitFor()
   await modal.getByRole('button',{name:'Batal',exact:true}).click()
   assert.ok(await page.locator('.pricing-table-scroll').evaluate(e=>e.scrollWidth<=e.clientWidth+1))
  }
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1))
  await page.locator('.service-rate-fields').evaluate(e=>{document.activeElement?.blur();e.scrollIntoView({block:'start'});window.scrollBy(0,-130)})
  await page.screenshot({path:`${folder}/layout-${width}.png`})
  await page.goto('http://127.0.0.1:5233/pengaturan?bagian=services&layanan=bind')
  await page.locator('.service-rate-fields-unit').waitFor()
  if(width>760){const a=await paper.boundingBox(),b=await single.boundingBox();assert.ok(Math.abs(a.y-b.y)<1)}
  assert.equal(await duplex.count(),0)
  results.push({width,desktopTabletRow:width>760,mobileBorderAndModal:width<=760,noOverflow:true,unitSupported:true})
  await page.close()
 }
 await fs.writeFile(`${folder}/result.json`,JSON.stringify(results,null,2))
 console.log('PASS rate row desktop/tablet, phone range border/modal, unit layout, no overflow')
}finally{await browser.close()}
