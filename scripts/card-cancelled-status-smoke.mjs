import {chromium} from 'playwright'
import {writeFile} from 'node:fs/promises'
import assert from 'node:assert/strict'
const b=await chromium.launch({executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',headless:true}),results=[]
try{for(const width of [320,399,768,1440])for(const theme of ['light','dark'])for(const route of ['/transaksi','/pesanan?tab=Batal']){
 const p=await b.newPage({viewport:{width,height:1000}});await p.addInitScript(t=>localStorage.setItem('notacopy-demo-theme-v1',t==='dark'?'Gelap':'Terang'),theme)
 await p.goto('http://localhost:5173'+route);const row=p.locator('tbody tr').filter({has:p.locator('.payment-cancelled')}).first();await row.waitFor();const button=row.locator('.payment-cancelled')
 assert.equal(await button.isDisabled(),true);assert.equal(await row.locator('.payment-shortcut,.payment-settled,.payment-draft,.payment-deleted').count(),0)
 if(width<1024){assert.equal(await button.isVisible(),true);const r=await button.boundingBox(),m=await row.locator('.transaction-menu-trigger').boundingBox(),panel=await row.locator('.transaction-mobile-summary-box').boundingBox();assert.ok(Math.abs(r.y-m.y)<1&&r.x>=panel.x&&m.x+m.width<=panel.x+panel.width+1);await button.evaluate(e=>e.click());assert.equal(await p.getByRole('dialog').count(),0)}else assert.equal(await button.isVisible(),false)
 assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false)
 await row.screenshot({path:`artifacts/card-cancelled-status/${route.startsWith('/pesanan')?'pesanan':'transaksi'}-${theme}-${width}.png`});results.push({width,theme,route,result:'PASS cancelled disabled slot; no payable controls; no dialog/overflow; desktop unchanged'});await p.close()
}await writeFile('artifacts/card-cancelled-status/results.json',JSON.stringify(results,null,2));console.log('PASS 16 cancelled card checks')
}finally{await b.close()}
