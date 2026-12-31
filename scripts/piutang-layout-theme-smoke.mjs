import {chromium} from 'playwright'
import {mkdir,writeFile} from 'node:fs/promises'
import assert from 'node:assert/strict'
const dir='artifacts/piutang-nota-reference'
await mkdir(dir,{recursive:true})
const browser=await chromium.launch({executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',headless:true})
const results=[]
const style=el=>{const s=getComputedStyle(el),r=el.getBoundingClientRect();return {background:s.backgroundColor,color:s.color,radius:s.borderRadius,height:r.height,padding:s.padding,fontSize:s.fontSize}}
try{
 for(const width of[320,399,768,1440])for(const theme of['light','dark']){
  const page=await browser.newPage({viewport:{width,height:1000}})
  await page.addInitScript(t=>localStorage.setItem('notacopy-demo-theme-v1',t==='dark'?'Gelap':'Terang'),theme)
  await page.goto('http://localhost:5174/pesanan')
  const orders=page.locator('.orders-reference-tabs');await orders.waitFor()
  const active=await orders.locator('[aria-pressed="true"]').evaluate(style)
  const inactive=await orders.locator('[aria-pressed="false"]').first().evaluate(style)
  await page.goto('http://localhost:5174/transaksi?tab=piutang')
  await page.locator('.receivable-card').first().waitFor()
  const tabs=page.getByRole('tablist',{name:'Transaksi dan pembayaran'})
  assert.equal(await tabs.getByRole('tab').count(),5)
  assert.deepEqual(await tabs.locator('[aria-selected="true"]').evaluate(style),active,`${width} ${theme}: active tab differs from Orders`)
  assert.deepEqual(await tabs.locator('[aria-selected="false"]').first().evaluate(style),inactive,`${width} ${theme}: inactive tab differs from Orders`)
  const tabGeometry=await tabs.getByRole('tab').evaluateAll(es=>es.map(e=>{const r=e.getBoundingClientRect();return {y:r.y,w:r.width,right:r.right}}))
  assert.ok(tabGeometry.every(r=>Math.abs(r.y-tabGeometry[0].y)<1&&r.right<=width+1))
  const summary=page.locator('.payments-summary');assert.equal(await summary.locator('.stat-card').count(),4)
  assert.equal(await summary.locator('.stat-card p').count(),4,'Captions must remain')
  const summaryHeight=await summary.evaluate(el=>el.getBoundingClientRect().height)
  if(width<768)assert.ok(summaryHeight<230,'Summary is unnecessarily tall')
  const search=page.getByRole('textbox',{name:'Cari pelanggan atau nomor nota',exact:true}),view=page.getByRole('combobox',{name:'Tampilkan',exact:true})
  const searchBox=await search.boundingBox(),viewBox=await view.boundingBox()
  const searchSurface=await page.locator('.piutang-search-row .service-search-control').boundingBox()
  assert.equal(searchSurface.height,40,'Visible search surface must be 40px')
  assert.equal(viewBox.height,40,'Visible status surface must be 40px')
  assert.ok(Math.abs(searchSurface.y-viewBox.y)<1,'Search and status top edges must align')
  if(width<768)assert.ok(Math.abs(searchBox.y-viewBox.y)<7,'Search and view must share one row')
  assert.equal(await page.locator('.piutang-controls .piutang-grouping').count(),1,'Grouping belongs inside filter panel');
  const toolbarBefore=await page.locator('.piutang-toolbar').boundingBox()
  const toolbarItems=await page.locator('.piutang-toolbar > *').evaluateAll(elements=>elements.map(el=>{const r=el.getBoundingClientRect();return {x:r.x,y:r.y,w:r.width,h:r.height}}))
  for(const item of toolbarItems)assert.ok(Math.abs(item.h-40)<1,'Filter, tab background and count background must all be 40px tall')
  for(const button of await page.locator('.piutang-toolbar .segmented > button').all()){
   const box=await button.boundingBox()
   assert.equal(box.height,40,'Actual tab button surface must be 40px, not only its container')
   assert.ok(Math.abs(box.y-toolbarItems[0].y)<1,'Actual tab top must align with filter button')
  }
  for(let index=1;index<toolbarItems.length;index++){
   const previous=toolbarItems[index-1],current=toolbarItems[index]
   assert.ok(Math.abs(previous.y+previous.h/2-current.y-current.h/2)<2,'Toolbar items must remain on one row '+JSON.stringify({width,theme,toolbarItems}))
   assert.ok(previous.x+previous.w<=current.x+1,'Toolbar items must not overlap')
  }
  await page.locator('.piutang-filter-toggle').click();await page.getByRole('combobox',{name:'Filter status pengerjaan'}).waitFor()
  const toolbarAfter=await page.locator('.piutang-toolbar').boundingBox()
  assert.deepEqual(toolbarAfter,toolbarBefore,'Opening filters must not move or resize toolbar')
  const panel=await page.locator('.piutang-controls').boundingBox()
  for(const control of await page.locator('.piutang-toolbar button,.piutang-result-count,.piutang-advanced input,.piutang-advanced button[role="combobox"]').all()){
   const box=await control.boundingBox();if(!box)continue
   assert.ok(box.x>=panel.x-1&&box.x+box.width<=panel.x+panel.width+1,'Control outside panel')
   const hit=await control.evaluate(el=>{el.scrollIntoView({block:'center'});const b=el.getBoundingClientRect();const target=document.elementFromPoint(b.x+b.width/2,b.y+b.height/2);return target===el||el.contains(target)})
   assert.ok(hit,'Control covered by another element')
  }
  await page.locator('.piutang-controls').screenshot({path:`${dir}/filters-open-${theme}-${width}.png`})
  for(const label of['Dari tanggal piutang','Sampai tanggal piutang'])assert.equal(await page.getByLabel(label,{exact:true}).isVisible(),true)
  await page.locator('.piutang-filter-toggle').click()
  const group=page.getByRole('group',{name:'Kelompokkan berdasarkan'})
  for(const grouping of['Pelanggan','Nota']){
   await group.getByRole('button',{name:grouping,exact:true}).click()
   const visualControls=await page.locator('.piutang-filter-toggle,.piutang-toolbar .segmented > button,.piutang-result-count').evaluateAll(elements=>elements.map(el=>{const s=getComputedStyle(el),r=el.getBoundingClientRect();return {text:el.textContent,height:r.height,top:r.top,font:s.fontSize,weight:s.fontWeight,radius:s.borderRadius,border:s.borderTopWidth}}))
   for(const control of visualControls){
    assert.equal(control.height,40,`${grouping}: ${control.text} height`)
    for(const key of['font','weight','radius','border'])assert.equal(control[key],visualControls[0][key],`${grouping}: ${control.text} ${key} differs`)
    assert.ok(Math.abs(control.top-visualControls[0].top)<1,`${grouping}: ${control.text} top edge differs`)
   }
   await page.locator('.piutang-toolbar').screenshot({path:`${dir}/toolbar-${grouping.toLowerCase()}-${theme}-${width}.png`})
   const card=page.locator(grouping==='Pelanggan'?'.receivable-card':'.receivable-invoices tr[data-transaction-id]').first();await card.waitFor()
   if(grouping==='Nota'){
    assert.equal(await card.getByRole('button',{name:/^Detail nota /}).count(),0,'No redundant detail button in Piutang Nota')
    if(width<1024){
     const summaryBox=await card.locator('.transaction-mobile-summary-box').boundingBox()
     for(const action of await card.locator('.transaction-actions button').all()){
      const box=await action.boundingBox();if(!box)continue
      assert.ok(box.x>=summaryBox.x-1&&box.x+box.width<=summaryBox.x+summaryBox.width+1,'Actions must fit in right summary panel')
     }
     assert.equal(await card.locator('.transaction-mobile-total-card > span').textContent(),'Sisa:')
    }
   }
   assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false)
   if(grouping==='Pelanggan'){
    for(const token of['Total:','Dibayar:','Sisa tagihan'])assert.ok((await card.innerText()).includes(token)||width>=1024)
    if(width<1024){
     const amount=await card.locator('.receivable-mobile-remaining').boundingBox(),viewAction=await card.getByRole('button',{name:'Lihat tagihan',exact:true}).boundingBox()
     assert.ok(Math.abs((amount.y+amount.height/2)-(viewAction.y+viewAction.height/2))<2,'Remaining amount and actions must share a row')
     assert.ok(amount.x+amount.width<=viewAction.x,'Remaining amount must not overlap actions')
    }
   }
   await page.evaluate(()=>scrollTo(0,0));await page.mouse.move(0,0)
   await page.screenshot({path:`${dir}/viewport-${grouping.toLowerCase()}-${theme}-${width}.png`})
   await page.screenshot({path:`${dir}/${grouping.toLowerCase()}-${theme}-${width}.png`,fullPage:true})
   await card.screenshot({path:`${dir}/card-${grouping.toLowerCase()}-${theme}-${width}.png`})
  }
  results.push({width,theme,tabStylesMatchOrders:true,summaryHeight,searchAndViewSameRow:width<768?'PASS':'desktop existing',detailsRetained:true,overflow:false})
  await page.close()
 }
 await writeFile(`${dir}/results.json`,JSON.stringify(results,null,2))
 console.log(`PASS ${results.length} theme/layout cases; active and inactive tab styles identical to Orders`)
}finally{await browser.close()}
