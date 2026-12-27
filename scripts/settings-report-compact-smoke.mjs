import assert from 'node:assert/strict'
import fs from 'node:fs/promises'
import {chromium} from 'playwright'
const folder='docs/testing/settings-report-compact'
await fs.mkdir(folder,{recursive:true})
const browser=await chromium.launch({executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',headless:true})
try{
 const results=[]
 for(const width of[1440,1024,399,320]){
  const page=await browser.newPage({viewport:{width,height:950}})
  const errors=[];page.on('pageerror',e=>errors.push(e.message))
  await page.goto('http://127.0.0.1:5233/pengaturan?bagian=services')
  const original=await page.getByLabel('Tarif satu sisi tingkat 1',{exact:true}).inputValue()
  await page.locator('.service-list-heading button').click()
  await page.getByLabel('Nama layanan',{exact:true}).fill('Layanan rentang QA')
  const rows=page.locator('.pricing-table tbody tr')
  await rows.first().waitFor();assert.equal(await rows.count(),3)
  assert.deepEqual(await page.locator('.pricing-table input[placeholder="Isi tarif"]').evaluateAll(ns=>ns.map(n=>n.value)),['','','','','',''])
  assert.deepEqual(await rows.locator('input[type=number]').evaluateAll(ns=>ns.map(n=>n.value)),['1','100','','','101','500','','','501','','',''])
  assert.equal(await page.locator('.pricing-unlimited').count(),1)
  assert.ok(await page.getByRole('button',{name:'Simpan rentang harga',exact:true}).isDisabled())
  assert.equal(await page.locator('.form-error:visible').count(),0)
  if(width<761){
   const dimensions=await page.locator('.pricing-table-scroll').evaluate(e=>({scroll:e.scrollWidth,client:e.clientWidth}))
   assert.ok(dimensions.scroll<=dimensions.client+1)
   const boxes=await rows.first().locator('input[type=number]:visible,button:visible').evaluateAll(ns=>ns.map(e=>{const r=e.getBoundingClientRect();return{left:r.left,right:r.right,width:r.width}}))
   assert.ok(boxes.every(b=>b.left>=0&&b.right<=width&&b.width>=32))
  }
  await rows.first().scrollIntoViewIfNeeded();await page.screenshot({path:`${folder}/ranges-${width}.png`})
  for(let i=1;i<=3;i++){
   await page.getByLabel(`Tarif satu sisi tingkat ${i}`,{exact:true}).fill(String(330-i*10))
   await page.getByLabel(`Tarif dua sisi tingkat ${i}`,{exact:true}).fill(String(400-i*10))
  }
  await page.getByRole('button',{name:'Simpan rentang harga',exact:true}).click()
  await page.getByText('Rentang harga tersimpan.',{exact:true}).waitFor()
  await page.getByLabel('Jumlah uji harga',{exact:true}).fill('100')
  assert.match(await page.locator('.pricing-preview').innerText(),/32\.000/)
  await page.getByLabel('Jumlah uji harga',{exact:true}).fill('101')
  assert.match(await page.locator('.pricing-preview').innerText(),/31\.310/)
  await page.locator('.service-list-row').first().click()
  assert.equal(await page.getByLabel('Tarif satu sisi tingkat 1',{exact:true}).inputValue(),original)
  await page.goto('http://127.0.0.1:5233/pengaturan?bagian=profile')
  const address=page.getByLabel('Alamat',{exact:true});await address.waitFor()
  const border=await address.evaluate(e=>({width:getComputedStyle(e).borderTopWidth,style:getComputedStyle(e).borderTopStyle}))
  assert.deepEqual(border,{width:'1px',style:'solid'})
  await page.screenshot({path:`${folder}/profile-${width}.png`})
  await page.goto('http://127.0.0.1:5233/laporan')
  await page.getByRole('heading',{name:'Laporan',exact:true}).waitFor()
  const period=page.getByLabel('Periode',{exact:true});await period.waitFor()
  if(width>760)assert.ok((await period.boundingBox()).width<=220)
  const exportButton=page.getByRole('button',{name:'Ekspor laporan',exact:true})
  assert.equal(await exportButton.locator('svg').count(),1)
  await exportButton.click()
  const modal=page.getByRole('alertdialog',{name:'Ekspor laporan',exact:true});await modal.waitFor()
  assert.match(await modal.innerText(),/belum tersedia/)
  await modal.getByRole('button',{name:'Mengerti',exact:true}).click()
  await period.selectOption('Rentang tanggal');await page.getByLabel('Dari',{exact:true}).fill('2026-12-01');await page.getByLabel('Sampai',{exact:true}).fill('2026-12-27')
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1))
  await page.screenshot({path:`${folder}/reports-${width}.png`})
  assert.deepEqual(errors,[]);results.push({width,blankTemplate:true,existingRatesPreserved:true,explicitSave:true,engineBoundaries:true,mobileNoHorizontalScroll:true,addressBorder:true,compactReport:true,exportHonestModal:true})
  await page.close()
 }
 await fs.writeFile(`${folder}/result.json`,JSON.stringify(results,null,2))
 console.log('PASS default ranges, blank prices, preservation, mobile cards, address and reports')
}finally{await browser.close()}
