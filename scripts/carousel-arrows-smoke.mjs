import {chromium} from 'playwright'
import assert from 'node:assert/strict'
import {mkdir,writeFile} from 'node:fs/promises'
const folder='artifacts/carousel-arrows';await mkdir(folder,{recursive:true})
const browser=await chromium.launch({executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',headless:true}),results=[]
try{
 for(const width of [399,768,1440])for(const theme of ['light','dark']){
  const page=await browser.newPage({viewport:{width,height:900}});page.setDefaultTimeout(12000)
  await page.addInitScript(theme=>localStorage.setItem('notacopy-demo-theme-v1',theme==='dark'?'Gelap':'Terang'),theme)
  for(const route of ['/pengaturan?bagian=services','/pesanan','/buat-nota']){
   await page.goto('http://localhost:5173'+route);await page.locator('.main-area>main').waitFor();await page.waitForFunction(theme=>document.documentElement.dataset.theme===theme,theme)
   await page.addStyleTag({content:'*,*::before,*::after{transition:none!important;animation:none!important}'})
   const arrows=page.locator('.carousel-arrow,.service-carousel-nav').filter({visible:true});if(!await arrows.count())continue
   const styles=await arrows.evaluateAll(es=>es.map(e=>{const s=getComputedStyle(e),r=e.getBoundingClientRect();return{label:e.getAttribute('aria-label'),width:r.width,height:r.height,x:r.x,y:r.y,bg:s.backgroundColor,ink:s.color,border:s.borderColor,shadow:s.boxShadow}}))
   assert.ok(styles.every(s=>s.shadow!=='none'&&s.bg!=='rgba(0, 0, 0, 0)'))
   assert.ok(styles.every(s=>s.bg===(theme==='dark'?'rgb(48, 62, 83)':'rgb(255, 255, 255)')),JSON.stringify(styles))
   const geometry=await page.evaluate(()=>{const el=[...document.querySelectorAll('style[data-vite-dev-id]')].find(e=>e.dataset.viteDevId.replaceAll('\\','/').endsWith('/src/styles/theme.css'));const original=el.textContent;const nodes=[...document.querySelectorAll('.carousel-arrow,.service-carousel-nav')];const measure=()=>nodes.map(e=>{const r=e.getBoundingClientRect();return[r.width,r.height,r.x+scrollX,r.y+scrollY]});const current=measure();try{el.textContent=original.replace(/\/\* Satu gaya untuk panah carousel[\s\S]*$/,'');return{current,previous:measure()}}finally{el.textContent=original}})
   assert.deepEqual(geometry.current,geometry.previous,'arrow geometry changed')
   const arrow=arrows.first();await arrow.focus();assert.equal(await arrow.evaluate(e=>getComputedStyle(e).outlineStyle),'solid')
   if(route.includes('services')){
    const list=page.locator('.service-list');const before=await list.evaluate(e=>e.scrollLeft);await page.getByRole('button',{name:'Geser daftar layanan ke kanan',exact:true}).click();if(await list.evaluate(e=>e.scrollWidth>e.clientWidth+1))await page.waitForFunction(before=>document.querySelector('.service-list').scrollLeft>before,before)
    await page.getByRole('button',{name:'Geser daftar layanan ke kiri',exact:true}).click()
   }
   if(route==='/pesanan'&&width<768){const before=await page.locator('.order-status-filters').evaluate(e=>e.scrollLeft);await page.getByRole('button',{name:'Geser filter ke kanan',exact:true}).click();await page.waitForFunction(before=>document.querySelector('.order-status-filters').scrollLeft>before,before)}
   await arrows.first().screenshot({path:`${folder}/${theme}-${width}-${route.includes('services')?'services':route.slice(1)}.png`});results.push({width,theme,route,styles,result:'PASS browser styles/focus/geometry; native NOT VERIFIED'})
  }
  await page.close()
 }
 await writeFile(folder+'/results.json',JSON.stringify(results,null,2));console.log('PASS '+results.length+' carousel viewport/theme/route cases')
}finally{await browser.close()}
