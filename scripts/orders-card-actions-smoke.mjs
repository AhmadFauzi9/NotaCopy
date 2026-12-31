import{chromium}from'playwright'
import{writeFile}from'node:fs/promises'
import assert from'node:assert/strict'
const b=await chromium.launch({executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',headless:true}),results=[]
try{for(const width of[320,399,768,1440])for(const theme of['light','dark']){
 const p=await b.newPage({viewport:{width,height:1000}});await p.addInitScript(t=>localStorage.setItem('notacopy-demo-theme-v1',t==='dark'?'Gelap':'Terang'),theme)
 await p.goto('http://localhost:5174/scripts/orders-simplification-harness.html');const row=id=>p.locator(`.orders-table tr[data-transaction-id="${id}"]`);await row('O-OLD').waitFor()
 const tabs=p.getByRole('group',{name:'Filter status pesanan'})
 assert.equal(await p.locator('.order-pin-button,.order-progress-button').count(),0)
 if(width<1024){
  assert.equal(await row('O-OLD').getByRole('button',{name:'Detail nota O-OLD',exact:true}).isVisible(),false)
  const panel=await row('O-OLD').locator('.transaction-mobile-summary-box').boundingBox(),pay=await row('O-OLD').locator('.payment-shortcut').boundingBox(),more=await row('O-OLD').locator('.transaction-menu-trigger').boundingBox()
  assert.ok(Math.abs(pay.y-more.y)<1,'Pay/menu top must align')
  assert.ok(more.x+more.width<=panel.x+panel.width&&more.y>=panel.y&&more.y<=panel.y+14,'Menu must be inside top-right of black panel')
  assert.ok(pay.x>=panel.x&&pay.x+pay.width<=more.x,'Pay must be left of menu within panel')
 }
 await row('O-OLD').focus();await p.keyboard.press('Enter');const detail=p.getByRole('dialog',{name:'Detail nota',exact:true});await detail.waitFor();await p.keyboard.press('Escape')
 if(width<1024){await row('O-OLD').locator('.customer-name').click();await detail.waitFor();await p.keyboard.press('Escape')}
 const menu=async(id,label)=>{await row(id).getByRole('button',{name:`Tindakan pesanan ${id}`,exact:true}).click();await p.getByRole('menuitem',{name:label,exact:true}).click()}
 await menu('O-OLD','Tandai selesai');await row('O-OLD').waitFor({state:'detached'})
 let stored=await p.evaluate(()=>window.__ordersQA.list().find(t=>t.id==='O-OLD'));assert.equal(stored.status,'Selesai');assert.equal(stored.payments.length,0)
 await tabs.getByRole('button',{name:'Selesai',exact:true}).click();await row('O-OLD').waitFor();await menu('O-OLD','Tandai diambil');await row('O-OLD').waitFor({state:'detached'})
 await tabs.getByRole('button',{name:'Sudah diambil',exact:true}).click();await row('O-OLD').waitFor();await menu('O-OLD','Sematkan pesanan');await p.waitForFunction(()=>window.__ordersQA.list().find(t=>t.id==='O-OLD').pinned===true)
 await menu('O-OLD','Lepas sematan');await p.waitForFunction(()=>window.__ordersQA.list().find(t=>t.id==='O-OLD').pinned===false)
 await row('O-OLD').getByRole('button',{name:'Bayar nota O-OLD',exact:true}).click();const dialog=p.locator('.payment-dialog');await dialog.waitFor();assert.match(await dialog.innerText(),/O-OLD/);await dialog.getByRole('button',{name:'Simpan pembayaran',exact:true}).click();await dialog.waitFor({state:'detached'});stored=await p.evaluate(()=>window.__ordersQA.list().find(t=>t.id==='O-OLD'));assert.equal(stored.status,'Sudah diambil');assert.equal(stored.payments.length,1);assert.equal(await row('O-OLD').locator('.payment-shortcut').count(),0)
 await row('O-OLD').getByRole('button',{name:'Tindakan pesanan O-OLD',exact:true}).click();assert.equal(await p.getByRole('menuitem',{name:/Tandai selesai|Tandai diambil|Batalkan nota/}).count(),0);assert.equal(await p.getByRole('menuitem',{name:'Ubah status manual',exact:true}).count(),1);await p.keyboard.press('Escape')
 await tabs.getByRole('button',{name:'Dalam proses',exact:true}).click();await row('O-LATE').waitFor();await p.evaluate(()=>scrollTo(0,0));await p.mouse.move(0,0)
 await p.screenshot({path:`artifacts/orders-card-actions/page-${theme}-${width}.png`})
 await row('O-LATE').screenshot({path:`artifacts/orders-card-actions/card-${theme}-${width}.png`})
 assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false)
 results.push({width,theme,result:'PASS card detail click/keyboard, no direct detail/pin/progress on cards, pay+menu contained top-right, progress/pin through menu, shared payment independent, no overflow'})
 await p.close()
}await writeFile('artifacts/orders-card-actions/results.json',JSON.stringify(results,null,2));console.log(`PASS ${results.length} card action cases`)}finally{await b.close()}
