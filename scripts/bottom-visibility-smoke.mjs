import {chromium} from 'playwright'
import assert from 'node:assert/strict'
import {mkdir,writeFile} from 'node:fs/promises'
import {routes} from './theme-qa/pages.mjs'

const origin=process.env.NOTACOPY_QA_ORIGIN??'http://localhost:5173'
const folder='artifacts/bottom-visibility';await mkdir(folder,{recursive:true})
const browser=await chromium.launch({executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',headless:true}),results=[]
const allRoutes=[...new Set([...routes,'/backup','/layanan','/template','/pengaturan/profil','/lisensi'])]
const ready=async page=>{
 await page.locator('.main-area>main>:is(.page-content,.dashboard,.settings-detail-content,.settings-service-page,.receipt-designer-page)').first().waitFor()
 await page.waitForFunction(()=>{const nav=document.querySelector('.bottom-nav');return Math.abs(parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--bottom-nav-height'))-Math.ceil(nav.getBoundingClientRect().height))<1})
}
const stress=page=>page.addStyleTag({content:'.bottom-nav{padding-bottom:36px!important}.bottom-nav a span{font-size:16px!important;line-height:24px!important}.invoice-mobile-actions .invoice-entry-actions button{font-size:19px!important;line-height:28px!important;white-space:normal!important}'})
const targetInfo=locator=>locator.evaluate(el=>{const r=el.getBoundingClientRect(),hit=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);return{top:r.top,bottom:r.bottom,height:r.height,hit:!!hit&&(hit===el||el.contains(hit)),text:el.textContent?.trim().slice(0,60)}})
try{
 // Visit every actual route, including standalone pages, with an enlarged navigation bar.
 for(const [width,height]of [[399,800],[914,670],[1440,900]]){
  const page=await browser.newPage({viewport:{width,height},hasTouch:width<1024});page.setDefaultTimeout(30000);page.setDefaultNavigationTimeout(60000)
  for(const route of allRoutes){
   await page.goto(origin+route,{waitUntil:'domcontentloaded'});await stress(page);await ready(page)
   assert.equal(await page.locator('.page-footer').count(),0)
   const root=page.locator('.main-area>main>:is(.page-content,.dashboard,.settings-detail-content,.settings-service-page,.receipt-designer-page)').first()
   const candidates=root.locator('input:not([type=hidden]):not(:disabled),textarea:not(:disabled),button:not(:disabled),a[href],select:not(:disabled)')
   const index=await candidates.evaluateAll(es=>{for(let i=es.length-1;i>=0;i--){const e=es[i],r=e.getBoundingClientRect();if(r.width>0&&r.height>0&&!e.closest('.invoice-mobile-actions,.invoice-checkout-launch'))return i}return -1})
   if(index>=0){const last=candidates.nth(index);await last.evaluate(e=>e.scrollIntoView({block:'end',inline:'nearest',behavior:'instant'}));const info=await targetInfo(last);assert.ok(info.hit,JSON.stringify({route,width,...info}))}
   const info=await root.evaluate(el=>{const s=getComputedStyle(document.documentElement);return{padding:parseFloat(getComputedStyle(el).paddingBottom),reserve:parseFloat(s.getPropertyValue('--fixed-bottom-space')),overflow:document.documentElement.scrollWidth>innerWidth+1}})
   assert.ok(Math.abs(info.padding-info.reserve-16)<1,JSON.stringify({route,width,...info}));assert.equal(info.overflow,false)
   results.push({kind:'route last-control hit test',route,width,height,...info,result:'PASS browser; native NOT VERIFIED'})
  }
  await page.close()
 }
 // Real click/tap on the final expanded item and its nested price section.
 for(const [width,height]of [[360,640],[399,800],[768,1024],[914,670],[1440,900]])for(const mode of ['light','dark']){
  const page=await browser.newPage({viewport:{width,height},hasTouch:width<1024});page.setDefaultTimeout(10000)
  await page.addInitScript(mode=>localStorage.setItem('notacopy-demo-theme-v1',mode==='dark'?'Gelap':'Terang'),mode)
  await page.goto(origin+'/buat-nota');await stress(page);await ready(page)
  for(let i=0;i<3;i++)await page.locator('.service-choice').first().click()
  const editor=page.locator('.invoice-item-editor').last(),price=editor.getByRole('button',{name:'Ubah Harga',exact:true})
  if(width<1024)await price.tap();else await price.click()
  const field=editor.getByRole('spinbutton',{name:'Tarif manual satu sisi item 3',exact:true});await field.fill('450')
  const reset=editor.getByRole('button',{name:'Reset ke otomatis',exact:true});if(width<1024)await reset.tap();else await reset.click();assert.equal(await field.inputValue(),'')
  const info=await page.evaluate(()=>{const n=document.querySelector('.bottom-nav').getBoundingClientRect(),a=document.querySelector('.invoice-mobile-actions').getBoundingClientRect();return{nav:n.height,overlap:a.height&&n.height?a.bottom-n.top:0}})
  if(width<1024)assert.ok(info.overlap<=1,JSON.stringify({width,...info}))
  await reset.evaluate(e=>e.scrollIntoView({block:'end',behavior:'instant'}))
  await page.screenshot({path:`${folder}/after-${mode}-${width}.png`,fullPage:false});results.push({kind:'three items, tall navigation/actions, actual pointer',width,height,mode,...info,result:'PASS browser tap; native NOT VERIFIED'});await page.close()
 }
 // A controlled visualViewport adapter proves the resize listener without a window resize.
 // It is not an Android keyboard/runtime test.
 for(const height of [360,480]){
  const page=await browser.newPage({viewport:{width:399,height:800},hasTouch:true});page.setDefaultTimeout(10000)
  await page.addInitScript(()=>{const viewport=new EventTarget();Object.assign(viewport,{height:innerHeight,width:innerWidth,offsetTop:0,offsetLeft:0,scale:1,pageTop:0,pageLeft:0});Object.defineProperty(window,'visualViewport',{value:viewport,configurable:true});window.__qaViewport=viewport})
  await page.goto(origin+'/buat-nota');await ready(page);await page.locator('.service-choice').first().click();await page.locator('.invoice-item-editor').getByRole('button',{name:'Ubah Harga',exact:true}).click()
  const input=page.getByRole('spinbutton',{name:'Tarif manual dua sisi item 1',exact:true});await input.focus()
  await page.evaluate(height=>{window.__qaViewport.height=height;window.__qaViewport.dispatchEvent(new Event('resize'))},height)
  await page.waitForFunction(height=>parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--app-viewport-height'))===height,height)
  await page.waitForFunction(height=>{const e=document.activeElement,r=e.getBoundingClientRect();return r.top>=0&&r.bottom<=height-8},height)
  results.push({kind:'visual viewport only resize, focused item field',height,result:'PASS isolated viewport adapter; native keyboard NOT VERIFIED'})
  await page.evaluate(()=>{window.__qaViewport.height=innerHeight;window.__qaViewport.dispatchEvent(new Event('resize'))})
  await page.getByRole('button',{name:'Bayar / Simpan',exact:true}).filter({visible:true}).last().click()
  const dialog=page.getByRole('dialog',{name:'Pembayaran',exact:true});await dialog.waitFor();await page.waitForFunction(()=>document.activeElement?.getAttribute('aria-label')==='Nama pelanggan')
  await page.evaluate(height=>{window.__qaViewport.height=height;window.__qaViewport.dispatchEvent(new Event('resize'))},height)
  await page.waitForFunction(height=>{const r=document.querySelector('.checkout-overlay').getBoundingClientRect();return r.bottom<=height+1},height)
  await page.waitForFunction(height=>{const r=document.activeElement.getBoundingClientRect();return r.top>=0&&r.bottom<=height-8},height)
  const save=dialog.getByRole('button',{name:'Simpan tanpa Cetak',exact:true});await save.evaluate(e=>e.scrollIntoView({block:'end',behavior:'instant'}));const info=await targetInfo(save);assert.ok(info.bottom<=height&&info.hit,JSON.stringify({height,...info}))
  results.push({kind:'checkout dialog fits visible area and final action reachable',height,result:'PASS isolated viewport adapter; native keyboard NOT VERIFIED'});await page.close()
 }
 await writeFile(folder+'/results.json',JSON.stringify(results,null,2));console.log('PASS '+results.length+' visibility cases across '+allRoutes.length+' actual routes')
}finally{await browser.close()}
