import {readFile,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright'
import assert from 'node:assert/strict'
const folder='artifacts/card-deleted-status'
const fixture=(await readFile('scripts/orders-simplification-fixture.tsx','utf8')).replaceAll("'../src/","'../../src/").replace("import {OrdersPage} from '../../src/features/orders/OrdersPage'","import {InvoiceList} from '../../src/features/invoice/InvoiceList'").replace('<OrdersPage/>','<InvoiceList initialFilter="trash"/>')
await writeFile(`${folder}/fixture.tsx`,fixture)
await writeFile(`${folder}/fixture.html`,(await readFile('scripts/orders-simplification-harness.html','utf8')).replace('/scripts/orders-simplification-fixture.tsx',`/${folder}/fixture.tsx`))
const b=await chromium.launch({executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',headless:true}),results=[]
try{for(const width of [320,399,768,1440])for(const theme of ['light','dark']){
 const p=await b.newPage({viewport:{width,height:1000}})
 await p.addInitScript(t=>localStorage.setItem('notacopy-demo-theme-v1',t==='dark'?'Gelap':'Terang'),theme)
 await p.goto(`http://localhost:5173/${folder}/fixture.html`)
 const row=p.locator('tr[data-transaction-id="O-TRASH"]');await row.waitFor();const before=await p.evaluate(()=>JSON.stringify(window.__ordersQA.list())),button=row.locator('.payment-deleted')
 assert.equal(await button.isDisabled(),true);assert.equal(await row.locator('.payment-shortcut,.payment-draft,.payment-settled').count(),0)
 if(width<1024){
  assert.equal(await button.isVisible(),true)
  const pay=await button.boundingBox(),menu=await row.locator('.transaction-menu-trigger').boundingBox(),panel=await row.locator('.transaction-mobile-summary-box').boundingBox()
  assert.ok(Math.abs(pay.y-menu.y)<1&&pay.x>=panel.x&&menu.x+menu.width<=panel.x+panel.width+1)
  await button.evaluate(e=>e.click());assert.equal(await p.getByRole('dialog').count(),0)
 }else assert.equal(await button.isVisible(),false)
 assert.equal(await p.evaluate(()=>JSON.stringify(window.__ordersQA.list())),before)
 await row.locator('.transaction-menu-trigger').click();assert.equal(await p.getByRole('menuitem',{name:'Pulihkan transaksi',exact:true}).count(),1);await p.keyboard.press('Escape')
 await row.locator('.customer-name').click();await p.getByRole('dialog',{name:'Detail nota',exact:true}).waitFor();await p.keyboard.press('Escape')
 assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false)
 await row.screenshot({path:`${folder}/${theme}-${width}.png`});results.push({width,theme,result:'PASS deleted slot disabled; no payment/draft/settled; restore menu and detail retained; no mutation/overflow; desktop unchanged'});await p.close()
}await writeFile(`${folder}/results.json`,JSON.stringify(results,null,2));console.log('PASS 8 deleted card checks')
}finally{await b.close()}
