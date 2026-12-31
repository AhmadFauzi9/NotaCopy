import {chromium} from 'playwright'
import {writeFile} from 'node:fs/promises'
import assert from 'node:assert/strict'
import {inspect} from './piutang-surface-inspector.mjs'
const browser=await chromium.launch({executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',headless:true}),results=[]
try{for(const width of[399,1440])for(const theme of['light','dark']){
 const page=await browser.newPage({viewport:{width,height:1000}});await page.addInitScript(t=>localStorage.setItem('notacopy-demo-theme-v1',t==='dark'?'Gelap':'Terang'),theme);await page.goto('http://localhost:5174/scripts/piutang-unified-harness.html');await page.locator('[data-receivable-key="c"]').waitFor();await page.addStyleTag({content:'*,*::before,*::after{transition:none!important;animation:none!important}'})
 const control=page.getByRole('group',{name:'Kelompokkan berdasarkan'}).getByRole('button',{name:'Pelanggan',exact:true})
 const style=()=>control.evaluate(el=>{const s=getComputedStyle(el);return{bg:s.backgroundColor,color:s.color,outline:s.outlineColor,outlineWidth:s.outlineWidth}})
 await page.mouse.move(0,0);const normal=await style();await control.hover();const hover=await style();assert.notEqual(hover.bg,normal.bg)
 const box=await control.boundingBox();await page.mouse.move(box.x+box.width/2,box.y+box.height/2);await page.mouse.down();const pressed=await style();assert.notEqual(pressed.bg,normal.bg);const activeSamples=await page.evaluate(inspect);await page.mouse.up()
 await control.focus();assert.equal((await style()).outlineWidth,'3px')
 const card=page.locator('[data-receivable-key="c"]');await card.getByRole('button',{name:'Bayar',exact:true}).click();const dialog=page.locator('.payment-dialog');await dialog.waitFor();await dialog.getByRole('radio',{name:'Sebagian',exact:true}).check();await dialog.getByRole('spinbutton',{name:'Nominal pembayaran',exact:true}).fill('0');const save=dialog.getByRole('button',{name:'Simpan pembayaran',exact:true});assert.equal(await save.isDisabled(),true);const disabledSamples=await page.evaluate(inspect)
 await dialog.getByRole('radio',{name:'Lunasi',exact:true}).check();await save.evaluate(el=>el.click());const loading=dialog.getByRole('button',{name:'Menyimpan...',exact:true});await loading.waitFor();assert.equal(await loading.getAttribute('aria-busy'),'true');const loadingSamples=await page.evaluate(inspect);await dialog.waitFor({state:'detached'})
 const samples=[...activeSamples,...disabledSamples,...loadingSamples];assert.ok(samples.every(s=>s.alpha===1&&s.distance>=25&&s.contrast>=4.5),JSON.stringify(samples.filter(s=>s.alpha<1||s.distance<25||s.contrast<4.5)))
 results.push({width,theme,normal,hover,pressed,samples,result:'PASS normal/hover/pressed/focus/disabled/loading surfaces and contrast'});await page.close()
}await writeFile('artifacts/piutang-unified/control-states.json',JSON.stringify(results,null,2));console.log(`PASS ${results.length} control state audits`)}finally{await browser.close()}
