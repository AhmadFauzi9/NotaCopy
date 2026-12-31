import {chromium} from 'playwright'
import {writeFile} from 'node:fs/promises'
import assert from 'node:assert/strict'
const browser=await chromium.launch({executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',headless:true}),results=[]
const settle=page=>page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))))
async function select(page,label,value){await page.getByRole('combobox',{name:label,exact:true}).click();await page.getByRole('option',{name:value,exact:true}).click();await settle(page)}
try{for(const width of[320,399,768,1440])for(const theme of['light','dark']){
 const page=await browser.newPage({viewport:{width,height:1000}});page.setDefaultTimeout(20000)
 await page.addInitScript(t=>localStorage.setItem('notacopy-demo-theme-v1',t==='dark'?'Gelap':'Terang'),theme)
 await page.goto('http://localhost:5174/scripts/orders-simplification-harness.html');await page.getByRole('heading',{name:'Pesanan',exact:true}).waitFor()
 const tabs=page.getByRole('group',{name:'Filter status pesanan'}),row=id=>page.locator(`.orders-table tr[data-transaction-id="${id}"]`),state=async id=>page.evaluate(id=>window.__ordersQA.list().find(t=>t.id===id),id)
 assert.equal(await tabs.getByRole('button').count(),5)
 await row('O-PIN').waitFor();assert.equal(await page.locator('.orders-table tbody tr').count(),6)
 assert.equal(await page.locator('main .choice-select-trigger').count(),0)
 assert.deepEqual((await page.locator('.orders-table tbody tr').evaluateAll(es=>es.map(e=>e.dataset.transactionId))).slice(0,4),['O-PIN','O-LATE','O-NEAR','O-OLD'])
 assert.equal((await state('O-OLD')).status,'Menunggu');assert.equal((await state('O-OLD')).history.length,1)
 assert.match(await row('O-OLD').innerText(),/Dalam proses/)
 assert.equal(await row('O-PAID').locator('.payment-shortcut').count(),0)
 const search=page.getByRole('textbox',{name:'Cari nama atau nomor nota',exact:true})
 await search.fill('O-PARTIAL');assert.equal(await page.locator('.orders-table tbody tr').count(),1);await search.fill('')
 // Baca detail existing, tanpa aksi dokumen.
 await row('O-OLD').focus();await page.keyboard.press('Enter');const detail=page.getByRole('dialog',{name:'Detail nota',exact:true});await detail.waitFor();assert.equal(await detail.getByRole('button',{name:/Cetak|PDF|Edit nota|Duplikat/}).count(),0);await page.keyboard.press('Escape')
 await row('O-OLD').getByRole('button',{name:'Tindakan pesanan O-OLD',exact:true}).click();const advance=page.getByRole('menuitem',{name:'Tandai selesai',exact:true});await advance.evaluate(el=>{el.click();el.click()});await row('O-OLD').waitFor({state:'detached'})
 let current=await state('O-OLD');assert.equal(current.status,'Selesai');assert.equal(current.history.length,2);assert.equal(current.history[1].before,'Menunggu');assert.equal(current.payments.length,0)
 await tabs.getByRole('button',{name:'Selesai',exact:true}).click();await row('O-OLD').waitFor();await row('O-OLD').getByRole('button',{name:'Tindakan pesanan O-OLD',exact:true}).click();await page.getByRole('menuitem',{name:'Tandai diambil',exact:true}).click();await row('O-OLD').waitFor({state:'detached'})
 await tabs.getByRole('button',{name:'Sudah diambil',exact:true}).click();await row('O-OLD').waitFor();assert.equal(await row('O-OLD').locator('.order-progress-button').count(),0)
 const pay=row('O-OLD').getByRole('button',{name:'Bayar nota O-OLD',exact:true});assert.equal(await pay.isVisible(),true)
 const computed=await pay.evaluate(el=>{const s=getComputedStyle(el);return{bg:s.backgroundColor,color:s.color}});assert.equal(computed.bg,'rgb(21, 128, 61)')
 await pay.click();let dialog=page.getByRole('dialog',{name:/Pembayaran/});if(!await dialog.count())dialog=page.locator('.payment-dialog');await dialog.waitFor();await dialog.getByRole('radio',{name:'Sebagian',exact:true}).check();await dialog.getByRole('spinbutton',{name:'Nominal pembayaran',exact:true}).fill('2000');await dialog.getByRole('button',{name:'Simpan pembayaran',exact:true}).click();await dialog.waitFor({state:'detached'});assert.equal((await state('O-OLD')).status,'Sudah diambil')
 await pay.click();dialog=page.locator('.payment-dialog');await dialog.waitFor();const confirm=dialog.getByRole('button',{name:'Simpan pembayaran',exact:true});await confirm.evaluate(el=>{el.click();el.click()});await dialog.waitFor({state:'detached'});current=await state('O-OLD');assert.equal(current.status,'Sudah diambil');assert.equal(current.payments.length,2);assert.equal(await row('O-OLD').locator('.payment-shortcut').count(),0)
 await tabs.getByRole('button',{name:'Selesai',exact:true}).click();await row('O-READY').waitFor();await row('O-READY').getByRole('button',{name:'Tindakan pesanan O-READY',exact:true}).click();assert.equal(await page.getByRole('menuitem',{name:'Batalkan nota',exact:true}).count(),1);assert.equal(await page.getByRole('menuitem',{name:/Cetak|PDF|Duplikat|Edit Nota/}).count(),0);await page.getByRole('menuitem',{name:'Ubah status manual',exact:true}).click()
 const manual=page.getByRole('dialog',{name:'Ubah status pesanan',exact:true});await manual.waitFor();const unchanged=await state('O-READY');await select(page,'Status pengerjaan manual','Dalam proses');await manual.getByRole('button',{name:'Batal',exact:true}).click();assert.deepEqual(await state('O-READY'),unchanged)
 await row('O-READY').getByRole('button',{name:'Tindakan pesanan O-READY',exact:true}).click();await page.getByRole('menuitem',{name:'Ubah status manual',exact:true}).click();await select(page,'Status pengerjaan manual','Dalam proses');await manual.getByRole('button',{name:'Simpan status',exact:true}).click();await manual.waitFor({state:'detached'});assert.equal((await state('O-READY')).status,'Dalam proses')
 await tabs.getByRole('button',{name:'Dalam proses',exact:true}).click();await row('O-READY').waitFor()
 // DP tidak boleh dibatalkan, menu bukan jalan pintas melewati policy.
 await row('O-PARTIAL').getByRole('button',{name:'Tindakan pesanan O-PARTIAL',exact:true}).click();assert.equal(await page.getByRole('menuitem',{name:'Batalkan nota',exact:true}).count(),0);await page.keyboard.press('Escape')
 await row('O-READY').getByRole('button',{name:'Tindakan pesanan O-READY',exact:true}).click();await page.getByRole('menuitem',{name:'Batalkan nota',exact:true}).click();const cancel=page.getByRole('dialog',{name:'Batalkan nota',exact:true});await cancel.waitFor();assert.equal(await cancel.getByRole('button',{name:'Batalkan nota',exact:true}).isDisabled(),true);await cancel.locator('textarea').fill('Salah nota uji');await cancel.getByRole('button',{name:'Batalkan nota',exact:true}).click();await cancel.waitFor({state:'detached'});assert.equal((await state('O-READY')).cancellationReason,'Salah nota uji')
 await tabs.getByRole('button',{name:'Dibatalkan',exact:true}).click();await row('O-READY').waitFor();assert.equal(await row('O-READY').locator('.payment-shortcut,.order-progress-button').count(),0)
 await tabs.getByRole('button',{name:'Dalam proses',exact:true}).click();await row('O-PIN').waitFor();await row('O-PIN').getByRole('button',{name:'Tindakan pesanan O-PIN',exact:true}).click();await page.getByRole('menuitem',{name:'Lepas sematan',exact:true}).click();await page.waitForFunction(()=>window.__ordersQA.list().find(t=>t.id==='O-PIN').pinned===false);assert.equal((await state('O-PIN')).history.at(-1).type,'dipin')
 await tabs.getByRole('button',{name:'Semua',exact:true}).click();await page.waitForFunction(()=>document.querySelectorAll('.orders-table tbody tr').length===9);assert.equal(await row('O-DRAFT').count(),0);assert.equal(await row('O-TRASH').count(),0)
 assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false)
 results.push({width,theme,result:'PASS legacy mapping, queue, search, next steps, manual correction/cancel, DB history, payment partial/full/double-click independent, cancellation policy, pin, detail and all tabs',payment:computed});await page.close()
}
for(const [path,active] of[['/pesanan?status=Menunggu','Dalam proses'],['/pesanan?filter=Aktif','Dalam proses'],['/pesanan?tab=Tunggu','Dalam proses'],['/pesanan?tab=Diambil','Sudah diambil'],['/pesanan?tab=Batal','Dibatalkan']]){
 const page=await browser.newPage();await page.goto('http://localhost:5174'+path);const tabs=page.getByRole('group',{name:'Filter status pesanan'});await tabs.waitFor();assert.equal(await tabs.getByRole('button',{name:active,exact:true}).getAttribute('aria-pressed'),'true');results.push({path,result:'PASS legacy navigation alias',active});await page.close()
}
await writeFile('artifacts/orders-simplification/flow-results.json',JSON.stringify(results,null,2));console.log(`PASS ${results.length} order workflow/navigation cases`)}finally{await browser.close()}
