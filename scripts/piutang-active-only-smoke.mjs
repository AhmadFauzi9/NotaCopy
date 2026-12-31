import {chromium} from 'playwright'
import {mkdir,writeFile} from 'node:fs/promises'
import assert from 'node:assert/strict'
const dir='artifacts/piutang-active-only';await mkdir(dir,{recursive:true})
const browser=await chromium.launch({executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',headless:true}),results=[]
try{for(const width of[320,399,768,1440])for(const theme of['light','dark']){
 const page=await browser.newPage({viewport:{width,height:1000}})
 await page.addInitScript(t=>localStorage.setItem('notacopy-demo-theme-v1',t==='dark'?'Gelap':'Terang'),theme)
 await page.goto('http://localhost:5174/scripts/piutang-unified-harness.html')
 const root=page.locator('#piutang-qa');await root.locator('[data-receivable-key="a"]').waitFor()
 assert.equal(await root.getByRole('button',{name:'Filter lainnya',exact:true}).count(),0)
 for(const label of['Tampilkan','Filter status pengerjaan','Dari tanggal piutang','Sampai tanggal piutang','Urutkan piutang'])assert.equal(await root.getByLabel(label,{exact:true}).count(),0,`${label} must be removed`)
 const group=root.getByRole('group',{name:'Kelompokkan berdasarkan'}),search=root.getByRole('textbox',{name:'Cari pelanggan atau nomor nota',exact:true})
 const summary=await root.locator('.payments-summary').innerText()
 for(const grouping of['Pelanggan','Nota']){
  await group.getByRole('button',{name:grouping,exact:true}).click()
  await root.locator(grouping==='Pelanggan'?'.receivable-card':'tr[data-transaction-id]').first().waitFor()
  assert.equal(await root.locator('.payments-summary').innerText(),summary)
  if(grouping==='Nota'){
   assert.deepEqual((await root.locator('tbody tr[data-transaction-id]').evaluateAll(es=>es.map(e=>e.dataset.transactionId))).sort(),['QA-A1','QA-A2','QA-B1','QA-C1'])
   await search.fill('QA-A1');assert.equal(await root.locator('tbody tr[data-transaction-id]').count(),1)
   await group.getByRole('button',{name:'Pelanggan',exact:true}).click();await root.locator('.receivable-card').first().waitFor();assert.equal(await search.inputValue(),'QA-A1');assert.equal(await root.locator('.receivable-card').count(),1)
   await search.fill('');await group.getByRole('button',{name:'Nota',exact:true}).click()
  }
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false)
  await page.evaluate(()=>scrollTo(0,0));await root.locator('.piutang-controls').screenshot({path:`${dir}/controls-${grouping.toLowerCase()}-${theme}-${width}.png`})
  await page.screenshot({path:`${dir}/${grouping.toLowerCase()}-${theme}-${width}.png`,fullPage:true})
 }
 await group.getByRole('button',{name:'Pelanggan',exact:true}).click()
 await root.locator('[data-receivable-key="a"] .transaction-menu-trigger').click()
 await page.getByRole('menuitem',{name:'Riwayat pembayaran',exact:true}).click()
 const history=page.getByRole('dialog',{name:'Riwayat pembayaran',exact:true});await history.waitFor()
 assert.equal(await history.locator('[data-payment-transaction-id="QA-A3"]').count(),1,'Paid invoice history retained through existing menu')
 assert.ok(await history.getByRole('button',{name:/Batalkan pembayaran/}).count()>0,'Correction access retained')
 await page.keyboard.press('Escape')
 results.push({width,theme,result:'PASS removed filters, active-only statuses, shared search/grouping, unchanged summary, retained history/correction, no overflow'})
 await page.close()
}await writeFile(`${dir}/results.json`,JSON.stringify(results,null,2));console.log(`PASS ${results.length} active-only Piutang cases`)}finally{await browser.close()}
