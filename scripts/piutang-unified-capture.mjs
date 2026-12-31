import {chromium} from 'playwright'
import {writeFile} from 'node:fs/promises'
import assert from 'node:assert/strict'
const browser=await chromium.launch({executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',headless:true}),results=[]
try{for(const width of[320,399,768,1440])for(const theme of['light','dark']){
 const page=await browser.newPage({viewport:{width,height:1000}});await page.addInitScript(t=>localStorage.setItem('notacopy-demo-theme-v1',t==='dark'?'Gelap':'Terang'),theme);await page.goto('http://localhost:5174/transaksi?tab=piutang');await page.locator('.receivable-card').first().waitFor();await page.addStyleTag({content:'*,*::before,*::after{transition:none!important;animation:none!important}'})
 for(const grouping of['Pelanggan','Nota']){
  await page.getByRole('group',{name:'Kelompokkan berdasarkan'}).getByRole('button',{name:grouping,exact:true}).click();const card=page.locator(grouping==='Pelanggan'?'.receivable-card':'tr[data-transaction-id]').first();await card.waitFor();await page.evaluate(()=>scrollTo(0,0));await page.mouse.move(0,0)
  const name=`${grouping.toLowerCase()}-${theme}-${width}`;await page.screenshot({path:`artifacts/piutang-unified/viewport-${name}.png`});await card.screenshot({path:`artifacts/piutang-unified/card-${name}.png`})
  const last=page.locator(grouping==='Pelanggan'?'.receivable-card button':'.receivable-invoices tbody button').filter({visible:true}).last();await last.evaluate(el=>el.scrollIntoView({block:'center',behavior:'instant'}))
  const reachable=await last.evaluate(el=>{const r=el.getBoundingClientRect(),nav=document.querySelector('.bottom-nav'),s=nav&&getComputedStyle(nav);const bottom=nav&&s.display!=='none'?nav.getBoundingClientRect().top:innerHeight;return r.top>=0&&r.bottom<=bottom+1});assert.equal(reachable,true,`${name} last action not reachable`)
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false)
  results.push({width,theme,grouping,lastActionReachable:reachable})
 }
 await page.close()
}await writeFile('artifacts/piutang-unified/viewport.json',JSON.stringify(results,null,2));console.log(`PASS ${results.length} viewport/capture cases`)}finally{await browser.close()}
