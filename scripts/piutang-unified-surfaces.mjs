import{chromium}from'playwright'
import{writeFile}from'node:fs/promises'
import assert from'node:assert/strict'
const b=await chromium.launch({executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',headless:true}),results=[]
import {inspect} from './piutang-surface-inspector.mjs'

try{for(const width of[320,399,768,1440])for(const theme of['light','dark']){
 const p=await b.newPage({viewport:{width,height:1000}});p.setDefaultTimeout(12000);await p.addInitScript(t=>localStorage.setItem('notacopy-demo-theme-v1',t==='dark'?'Gelap':'Terang'),theme)
 await p.goto('http://localhost:5174/transaksi?tab=piutang');await p.locator('.receivable-card').first().waitFor();await p.addStyleTag({content:'*,*::before,*::after{transition:none!important;animation:none!important}'})
 const samples=[];samples.push(...await p.evaluate(inspect))
 const filter=p.getByRole('combobox',{name:'Tampilkan',exact:true});await filter.scrollIntoViewIfNeeded();await filter.click();await p.getByRole('option',{name:'Semua nota',exact:true}).waitFor();samples.push(...await p.evaluate(inspect));await p.keyboard.press('Escape')
 const grouping=p.getByRole('group',{name:'Kelompokkan berdasarkan'});await grouping.getByRole('button',{name:'Nota',exact:true}).click();await p.locator('tr[data-transaction-id]').first().waitFor();samples.push(...await p.evaluate(inspect));await p.screenshot({fullPage:true,path:`artifacts/piutang-unified/actual-nota-${theme}-${width}.png`})
 const row=p.locator('tr[data-transaction-id]').first();await row.locator('.transaction-menu-trigger').click();await p.getByRole('menu',{name:'Tindakan nota',exact:true}).waitFor();samples.push(...await p.evaluate(inspect));await p.keyboard.press('Escape')
 await row.locator('.payment-shortcut').click();await p.locator('.payment-dialog').waitFor();samples.push(...await p.evaluate(inspect));await p.locator('.payment-dialog').getByRole('button',{name:'Batal',exact:true}).click()
 await grouping.getByRole('button',{name:'Pelanggan',exact:true}).click();await p.locator('.receivable-card').first().waitFor();await p.screenshot({fullPage:true,path:`artifacts/piutang-unified/actual-pelanggan-${theme}-${width}.png`})
 assert.ok(samples.every(s=>s.alpha===1),JSON.stringify(samples.filter(s=>s.alpha!==1)))
 assert.ok(samples.every(s=>s.distance>=25),JSON.stringify(samples.filter(s=>s.distance<25)))
 assert.ok(samples.every(s=>s.contrast>=4.5),JSON.stringify(samples.filter(s=>s.contrast<4.5)))
 assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false)
 results.push({width,theme,samples,minContrast:Math.min(...samples.map(s=>s.contrast)),minSurfaceDistance:Math.min(...samples.map(s=>s.distance))});await p.close()
}await writeFile('artifacts/piutang-unified/surface-audit.json',JSON.stringify(results,null,2));console.log(`PASS ${results.length} computed/composited surface audits`)}finally{await b.close()}
