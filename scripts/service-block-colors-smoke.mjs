import {chromium} from 'playwright'
import assert from 'node:assert/strict'
import {mkdir,writeFile} from 'node:fs/promises'
const folder='artifacts/service-block-colors',before=process.argv.includes('--before'),results=[]
await mkdir(folder,{recursive:true})
const browser=await chromium.launch({executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',headless:true})
try{
 for(const width of [360,399,768,1440])for(const theme of ['light','dark']){
  const page=await browser.newPage({viewport:{width,height:1000}})
  await page.addInitScript(theme=>localStorage.setItem('notacopy-demo-theme-v1',theme==='dark'?'Gelap':'Terang'),theme)
  await page.goto('http://localhost:5173/layanan');await page.locator('.service-volume-heading').waitFor()
  const toggle=page.getByRole('switch',{name:'Aktifkan harga grosir',exact:true})
  if(await toggle.getAttribute('aria-checked')!=='true')await toggle.click()
  await page.locator('.pricing-preview').waitFor()
  const values=await page.locator('.service-rate-fields input').evaluateAll(es=>es.map(e=>e.value))
  const state=await page.evaluate(()=>{
   const sample=selector=>{const e=document.querySelector(selector),s=getComputedStyle(e);return{background:s.backgroundColor,padding:s.padding,color:s.color}}
   return{heading:sample('.service-volume-heading'),preview:sample('.pricing-preview'),card:sample('.service-preview-section'),status:sample('.pricing-preview>[role="status"]'),overflow:document.documentElement.scrollWidth>innerWidth+1}
  })
  if(!before){
   assert.equal(state.heading.background,'rgba(0, 0, 0, 0)');assert.equal(state.preview.background,'rgba(0, 0, 0, 0)')
   assert.notEqual(state.card.background,'rgba(0, 0, 0, 0)');assert.notEqual(state.status.background,'rgba(0, 0, 0, 0)');assert.equal(state.overflow,false)
   const quantity=page.getByRole('spinbutton',{name:'Jumlah uji harga',exact:true});await quantity.fill('100')
   await page.getByRole('status').filter({hasText:'Tarif'}).waitFor()
   assert.deepEqual(await page.locator('.service-rate-fields input').evaluateAll(es=>es.map(e=>e.value)),values)
  }
  await page.locator('.service-wholesale-section').scrollIntoViewIfNeeded();await page.screenshot({path:`${folder}/${before?'before':'after'}-${theme}-${width}.png`,fullPage:true})
  results.push({width,theme,...state,result:before?'BASELINE':'PASS browser'})
  await page.close()
 }
 await writeFile(`${folder}/${before?'before':'after'}.json`,JSON.stringify(results,null,2));console.log(JSON.stringify({count:results.length,mode:before?'baseline':'PASS browser'}))
}finally{await browser.close()}
