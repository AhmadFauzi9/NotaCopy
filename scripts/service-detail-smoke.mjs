import {chromium} from 'playwright'
import fs from 'node:fs/promises'
import assert from 'node:assert/strict'
const dir='src-tauri/target/service-detail-2027-01-01',before=process.argv.includes('--before');await fs.mkdir(dir,{recursive:true})
const browser=await chromium.launch({executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',headless:true}),rows=[]
try{for(const width of (before?[399]:[320,399,768,1440]))for(const theme of (before?['Terang']:['Terang','Gelap'])){
 const page=await browser.newPage({viewport:{width,height:740}})
 await page.addInitScript(t=>localStorage.setItem('notacopy-demo-theme-v1',t),theme)
 await page.goto('http://localhost:5173/pengaturan?bagian=services')
 await page.evaluate(async()=>{
  const data=await import('/src/repositories/mock/data.ts'),catalog=structuredClone({services:data.services,paperSizes:data.paperSizes})
  const copy={...catalog.services.find(s=>s.kind==='copy'),id:'qa-detail-copy',code:'FC-DETAIL-QA',name:'Fotokopi detail QA',volumePricingEnabled:true,paperPricing:Object.fromEntries(['A3','A4','A5','F4','Legal'].map((p,i)=>[p,{price:250+i*50,duplexPrice:350+i*50,tiers:[{minimumQuantity:1,maximumQuantity:100,price:250+i*50,duplexPrice:350+i*50},{minimumQuantity:101,maximumQuantity:null,price:200+i*50,duplexPrice:300+i*50}]}]))}
  catalog.services.push(copy,{id:'qa-detail-goods',code:'ATK-DETAIL-QA',name:'Pulpen detail QA',category:'ATK',kind:'unit',itemType:'goods',unit:'pcs',active:true,price:2500,volumePricingEnabled:false,tiers:[]})
  localStorage.setItem('notacopy-demo-catalog-v1',JSON.stringify(catalog))
 })
 await page.reload();await page.locator('.catalog-service-row').filter({hasText:'Fotokopi detail QA'}).click()
 const modal=page.getByRole('dialog',{name:'Detail layanan Fotokopi detail QA',exact:true});await modal.waitFor()
 const metrics=await modal.locator('.service-detail-rate-card').evaluateAll(es=>es.map(e=>{const r=e.getBoundingClientRect();return{top:r.top,bottom:r.bottom,height:r.height,text:e.querySelector('strong')?.textContent}}))
 await modal.screenshot({path:`${dir}/${before?'before':'after'}-${width}-${theme}.png`})
 if(!before){
  assert.equal(metrics.length,5);for(let i=1;i<metrics.length;i++)assert.ok(metrics[i].top>=metrics[i-1].bottom-1,'rate cards overlap')
  const headerY=(await modal.locator('header').boundingBox()).y,footerY=(await modal.locator('.service-detail-actions').boundingBox()).y
  await modal.locator('.service-detail-body').evaluate(e=>{e.scrollTop=e.scrollHeight})
  assert.ok(Math.abs((await modal.locator('header').boundingBox()).y-headerY)<1)
  assert.ok(Math.abs((await modal.locator('.service-detail-actions').boundingBox()).y-footerY)<1)
  const last=modal.locator('.service-detail-rate-card').last();await last.scrollIntoViewIfNeeded();const lastRect=await last.boundingBox();assert.ok(lastRect.y+lastRect.height<=footerY+1)
  assert.equal(await modal.evaluate(e=>e.scrollWidth>e.clientWidth+1),false)
  await page.screenshot({path:`${dir}/scrolled-${width}-${theme}.png`})
  await modal.getByRole('button',{name:'Edit layanan',exact:true}).click();await page.getByRole('dialog',{name:'Edit layanan dan harga',exact:true}).waitFor()
  await page.getByRole('button',{name:'Batal',exact:true}).click()
  await page.getByRole('button',{name:'Barang ATK / Jasa',exact:true}).click();await page.locator('.catalog-service-row').filter({hasText:'Pulpen detail QA'}).click()
  const goods=page.getByRole('dialog',{name:'Detail layanan Pulpen detail QA',exact:true});await goods.waitFor();assert.match(await goods.innerText(),/2\.500/)
  await goods.getByRole('button',{name:'Tutup',exact:true}).click();await goods.waitFor({state:'detached'})
 }
 rows.push({width,theme,status:before?'BASELINE':'PASS_BROWSER',metrics});await page.close()
}}finally{await browser.close();await fs.writeFile(`${dir}/${before?'before':'results'}.json`,JSON.stringify(rows,null,2))}
