import {chromium} from 'playwright'
import assert from 'node:assert/strict'
import {writeFile} from 'node:fs/promises'
const b=await chromium.launch({executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',headless:true}),results=[]
try{for(const width of [320,399,768,1440])for(const theme of ['light','dark'])for(const route of ['/transaksi','/pesanan']){
 const p=await b.newPage({viewport:{width,height:1000}});p.setDefaultTimeout(10000)
 await p.addInitScript(t=>localStorage.setItem('notacopy-demo-theme-v1',t==='dark'?'Gelap':'Terang'),theme)
 await p.goto('http://localhost:5173'+route);await p.locator('tbody tr').first().waitFor()
 if(route==='/pesanan')await p.getByRole('group',{name:'Filter status pesanan'}).getByRole('button',{name:'Semua',exact:true}).click()
 const table=p.locator(route==='/pesanan'?'.orders-table':'.transaction-table'),unpaid=table.locator('tr').filter({has:p.locator('.payment-shortcut')}).first(),paid=table.locator('tr').filter({has:p.locator('.payment-settled')}).first()
 await paid.waitFor();const button=paid.locator('.payment-settled');assert.equal(await button.isDisabled(),true)
 assert.equal(await paid.locator('.transaction-mobile-badges-cell').innerText().then(s=>s.includes('Bayar:')),false)
 if(width<1024){
  assert.equal(await button.isVisible(),true);assert.equal(await unpaid.locator('.payment-shortcut').innerText(),'Bayar')
  for(const row of [paid,unpaid]){
   await row.scrollIntoViewIfNeeded();const pay=await row.locator('.payment-shortcut,.payment-settled').boundingBox(),menu=await row.locator('.transaction-menu-trigger').boundingBox(),panel=await row.locator('.transaction-mobile-summary-box').boundingBox()
   assert.ok(Math.abs(pay.y-menu.y)<1,'Payment/menu aligned');assert.ok(pay.x>=panel.x-1&&menu.x+menu.width<=panel.x+panel.width+1,'Actions contained in summary')
  }
  const colors=await unpaid.locator('.payment-shortcut').evaluate(e=>({bg:getComputedStyle(e).backgroundColor,blue:getComputedStyle(e).getPropertyValue('--nc-action').trim()}));assert.notEqual(colors.bg,'rgb(21, 128, 61)')
  assert.equal(await button.evaluate(e=>getComputedStyle(e).backgroundColor),'rgb(21, 128, 61)')
  await button.evaluate(e=>e.click());assert.equal(await p.getByRole('dialog').count(),0)
 }
 if(width>=1024&&route==='/pesanan')await unpaid.getByRole('button',{name:/Detail nota/}).click();else await unpaid.locator('.customer-name').click();await p.getByRole('dialog',{name:'Detail nota',exact:true}).waitFor();await p.keyboard.press('Escape')
 if(route==='/transaksi'&&width<1024){await paid.locator('.transaction-menu-trigger').click();assert.equal(await p.getByRole('menuitem',{name:'Cetak nota',exact:true}).count(),1);await p.keyboard.press('Escape')}
 await unpaid.locator('.payment-shortcut').click();await p.locator('.payment-dialog').waitFor();await p.keyboard.press('Escape')
 assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false)
 await p.evaluate(()=>scrollTo(0,0));await p.screenshot({path:`artifacts/card-payment-alignment/${route.slice(1)}-${theme}-${width}.png`,fullPage:true})
 results.push({width,theme,route,result:'PASS settled disabled/no paid badge, card detail, shared payment, card controls and no overflow'});await p.close()
}await writeFile('artifacts/card-payment-alignment/results.json',JSON.stringify(results,null,2));console.log(`PASS ${results.length} card checks`)
}finally{await b.close()}
