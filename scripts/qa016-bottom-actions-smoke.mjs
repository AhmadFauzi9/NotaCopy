import {chromium} from 'playwright'
import assert from 'node:assert/strict'
import {mkdir,writeFile} from 'node:fs/promises'

const origin=process.env.NOTACOPY_QA_ORIGIN??'http://localhost:5173'
const folder='artifacts/qa016-audit/bottom-actions'
await mkdir(folder,{recursive:true})
const browser=await chromium.launch({executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',headless:true})
const results=[]
try{for(const [width,height]of [[360,640],[399,800],[768,1024],[914,670],[1440,900]])for(const mode of ['light','dark']){
 const mobile=width<1024
 const page=await browser.newPage({viewport:{width,height},hasTouch:mobile})
 page.setDefaultTimeout(10000)
 await page.addInitScript(mode=>localStorage.setItem('notacopy-demo-theme-v1',mode==='dark'?'Gelap':'Terang'),mode)
 await page.goto(origin+'/buat-nota')
 await page.locator('.service-choice').first().click()
 const editor=page.locator('.invoice-item-editor').first()
 const price=editor.getByRole('button',{name:'Ubah Harga',exact:true})
 // No force click, keyboard shortcut, or hiding bars: prove actual pointer access.
 if(mobile)await price.tap();else await price.click()
 assert.equal(await price.getAttribute('aria-expanded'),'true')
 const field=editor.getByRole('spinbutton',{name:'Tarif manual satu sisi item 1',exact:true})
 await field.fill('450')
 const reset=editor.getByRole('button',{name:'Reset ke otomatis',exact:true})
 if(mobile)await reset.tap();else await reset.click()
 assert.equal(await field.inputValue(),'')
 assert.equal(await price.getAttribute('aria-expanded'),'true')
 await page.screenshot({path:`${folder}/invoice-${mode}-${width}.png`,fullPage:true})
 for(const route of ['/buat-nota','/backup','/layanan']){
  if(route!=='/buat-nota')await page.goto(origin+route)
  await page.locator('.main-area>main> :is(.dashboard,.page-content,.backup-settings)').waitFor()
  await page.waitForFunction(()=>{const bars=[...document.querySelectorAll('.bottom-nav,.invoice-mobile-actions')].filter(e=>getComputedStyle(e).position==='fixed'&&e.getBoundingClientRect().height>0);const expected=Math.ceil(innerHeight-Math.min(innerHeight,...bars.map(e=>e.getBoundingClientRect().top)));return Math.abs((parseFloat(getComputedStyle(document.querySelector('.main-area')).getPropertyValue('--fixed-bottom-space'))||0)-expected)<1})
  const info=await page.evaluate(()=>{const root=document.querySelector('.main-area>main> :is(.dashboard,.page-content,.backup-settings)'),area=document.querySelector('.main-area');return{padding:parseFloat(getComputedStyle(root).paddingBottom),inset:parseFloat(getComputedStyle(area).getPropertyValue('--fixed-bottom-space'))||0,overflow:document.documentElement.scrollWidth>innerWidth+1}})
  assert.equal(info.overflow,false)
  if(mobile){assert.ok(info.padding>=info.inset+15,JSON.stringify({width,route,...info}));assert.ok(info.padding<=Math.max(route==='/buat-nota'?200:84,info.inset+24),JSON.stringify({width,route,...info}))}
  results.push({width,height,mode,route,...info,result:'PASS browser pointer/geometry; native touch NOT VERIFIED'})
 }
 await page.close()
}await writeFile(folder+'/results.json',JSON.stringify(results,null,2));console.log('PASS '+results.length+' bottom-space variants; normal tap/click Ubah Harga and Reset')}
finally{await browser.close()}
