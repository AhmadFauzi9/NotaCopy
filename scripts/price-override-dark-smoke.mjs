import {chromium} from 'playwright'
import assert from 'node:assert/strict'
import {mkdir,writeFile} from 'node:fs/promises'
import {audit} from './theme-qa/audit.mjs'
const folder='artifacts/price-override-dark';await mkdir(folder,{recursive:true})
const browser=await chromium.launch({executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',headless:true}),results=[]
try{for(const width of [399,1440])for(const mode of ['light','dark']){
 const p=await browser.newPage({viewport:{width,height:1000}});await p.addInitScript(mode=>localStorage.setItem('notacopy-demo-theme-v1',mode==='dark'?'Gelap':'Terang'),mode)
 await p.goto('http://localhost:5173/buat-nota');await p.locator('.service-choice').first().click();const editor=p.locator('.invoice-item-editor').first();await editor.waitFor()
 await p.evaluate(()=>document.fonts.ready)
 await p.addStyleTag({content:'html{scroll-behavior:auto!important}*,*::before,*::after{transition:none!important;animation:none!important}'})
 await editor.getByRole('button',{name:'Ubah Harga',exact:true}).click()
 const box=editor.locator('.price-override-box');await box.waitFor()
 const style=()=>box.evaluate(e=>[e,...e.querySelectorAll('*')].map(e=>{const s=getComputedStyle(e),r=e.getBoundingClientRect();return{rect:[r.x+scrollX,r.y+scrollY,r.width,r.height],font:s.font,...(document.documentElement.dataset.theme==='light'?{bg:s.backgroundColor,color:s.color,border:s.borderColor,shadow:s.boxShadow}:{})}}))
 const current=await style();const original=await p.evaluate(()=>{const e=[...document.querySelectorAll('style[data-vite-dev-id]')].find(e=>e.dataset.viteDevId.replaceAll('\\','/').endsWith('/src/styles/theme.css'));const css=e.textContent;e.textContent=css.replace(/html\[data-theme="dark"\] \.price-override-box[^}]+}/g,'');return css})
 assert.deepEqual(await style(),current,'Layout and light colors must stay unchanged')
 await p.evaluate(css=>{[...document.querySelectorAll('style[data-vite-dev-id]')].find(e=>e.dataset.viteDevId.replaceAll('\\','/').endsWith('/src/styles/theme.css')).textContent=css},original)
 const report=await audit(p,'.price-override-box');if(mode==='dark'){assert.deepEqual(report.issues,[]);assert.deepEqual(report.bright,[])}assert.equal(report.overflow,false)
 const field=box.locator('input').first();await field.fill('450');await box.getByRole('button',{name:'Reset ke otomatis',exact:true}).click();assert.equal(await field.inputValue(),'')
 await box.screenshot({path:`${folder}/${mode}-${width}.png`});results.push({width,mode,result:'PASS',layoutUnchanged:true,lightUnchanged:mode==='light',reset:'PASS'})
 await p.close()
}await writeFile(folder+'/results.json',JSON.stringify(results,null,2));console.log('PASS price override: 4 browser variants')}finally{await browser.close()}
