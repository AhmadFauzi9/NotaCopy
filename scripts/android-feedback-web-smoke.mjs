import assert from 'node:assert/strict'
import fs from 'node:fs/promises'
import {chromium} from 'playwright'
const folder='docs/testing/android-feedback-web'
await fs.mkdir(folder,{recursive:true})
const browser=await chromium.launch({executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',headless:true})
const pull=page=>page.evaluate(()=>{
 window.scrollTo(0,0)
 const el=document.querySelector('h1'),rect=el.getBoundingClientRect(),x=rect.x+20,y=rect.y+10
 const send=(type,dy)=>{const touch=new Touch({identifier:1,target:el,clientX:x,clientY:y+dy});el.dispatchEvent(new TouchEvent(type,{bubbles:true,cancelable:true,touches:type==='touchend'?[]:[touch],changedTouches:[touch]}))}
 send('touchstart',0);send('touchmove',180);send('touchend',180)
})
try{
 for(const width of [399,768,1440]){
  const page=await browser.newPage({viewport:{width,height:1050},hasTouch:true,userAgent:width===399?'Mozilla/5.0 (Linux; Android 13) AppleWebKit/537.36 Chrome/130.0 Mobile Safari/537.36':undefined})
  const errors=[];page.on('pageerror',e=>errors.push(e.message))
  await page.goto('http://localhost:5173/transaksi')
  await page.getByRole('heading',{name:'Daftar Transaksi',exact:true}).waitFor()
  await page.evaluate(async()=>{
   const {MockTransactionRepository}=await import('/src/repositories/mock/MockTransactionRepository.ts')
   const {services}=await import('/src/repositories/mock/data.ts')
   const {fresh,itemCalculation}=await import('/src/domain/invoiceCalculation.ts')
   const service=services.find(s=>s.code==='FC-A4')??services.find(s=>s.kind==='copy')
   const draft={...fresh(service.id,'A4'),quantity:'2',id:'line-a'},r=itemCalculation(draft,services)
   window.__initialTotal=r.total;window.__unit=r.unitPrice
   const note={id:'QA-PAID',customerId:'cus-school-demo',customer:'QA Bersama',date:'2026-12-28T05:00:00Z',items:[{id:'line-a',name:service.name,quantity:r.quantity,price:r.unitPrice,paperSize:'A4',calculation:r.snapshot}],discount:0,status:'Selesai',payments:[{id:'old-pay',amount:r.total,date:'2026-12-28T05:00:00Z',method:'Tunai'}]}
   const notes=[note,{...structuredClone(note),id:'QA-OTHER',items:[{...structuredClone(note.items[0]),id:'line-b'}],payments:[]}]
   const list=MockTransactionRepository.prototype.list,save=MockTransactionRepository.prototype.save
   let seeded=false;window.__refreshes=0
   MockTransactionRepository.prototype.list=function(){window.__refreshes++;window.__repo=this;if(!seeded){this.transactions=notes;seeded=true}return list.call(this)}
   window.__saves=[];MockTransactionRepository.prototype.save=function(t){window.__saves.push(structuredClone(t));return save.call(this,t)}
  })
  await pull(page)
  await page.getByText('Data sudah diperbarui.',{exact:true}).waitFor()
  let row=page.locator('[data-transaction-id="QA-PAID"]')
  await row.getByRole('button',{name:/Tindakan/}).click();await page.getByRole('menuitem',{name:'Edit nota',exact:true}).click()
  await page.getByRole('button',{name:'Ubah item 1',exact:true}).click()
  const amount=()=>page.getByText('Jumlah lembar',{exact:true}).locator('..').locator('input')
  const copies=()=>page.getByText('Jumlah rangkap',{exact:true}).locator('..').locator('input')
  await amount().fill('432');await page.getByLabel('Halaman item 1',{exact:true}).fill('1')
  assert.equal(await copies().inputValue(),'432')
  await page.getByLabel('Halaman item 1',{exact:true}).fill('')
  await page.getByLabel('Halaman item 1',{exact:true}).fill('2')
  assert.equal(await copies().inputValue(),'432')
  await page.getByLabel('Halaman item 1',{exact:true}).fill('0');await amount().fill('3')
  await page.getByRole('button',{name:'Bayar / Simpan',exact:true}).filter({visible:true}).first().click()
  const checkout=page.getByRole('dialog',{name:'Pembayaran',exact:true})
  await checkout.getByText('Lunasi',{exact:true}).click()
  const unit=await page.evaluate(()=>window.__unit)
  assert.equal((await checkout.getByLabel('Pembayaran diterima',{exact:true}).inputValue()).replace(/\D/g,''),String(unit))
  await checkout.screenshot({path:`${folder}/payment-${width}.png`})
  await checkout.getByRole('button',{name:'Simpan & Bayar',exact:true}).click()
  await page.waitForURL('**/transaksi')
  await page.getByRole('complementary',{name:'Pemberitahuan'}).getByText('Nota dan pembayaran berhasil disimpan.',{exact:true}).waitFor()
  const saved=await page.evaluate(()=>window.__repo.list().find(t=>t.id==='QA-PAID'))
  assert.equal(saved.payments.length,2);assert.equal(saved.payments[0].id,'old-pay');assert.equal(saved.payments[1].amount,unit)
  row=page.locator('[data-transaction-id="QA-PAID"]')
  await row.getByRole('button',{name:/Tindakan/}).click();await page.getByRole('menuitem',{name:'Lihat detail',exact:true}).click()
  await page.getByRole('dialog',{name:'Detail nota',exact:true}).getByRole('button',{name:'Riwayat pembayaran',exact:true}).click()
  const history=page.getByRole('dialog',{name:'Riwayat pembayaran',exact:true})
  assert.equal(await history.locator('[data-payment-transaction-id]').count(),1)
  assert.equal(await history.locator('[data-payment-transaction-id="QA-OTHER"]').count(),0)
  await history.screenshot({path:`${folder}/history-${width}.png`})
  await history.getByRole('button',{name:'Tutup',exact:true}).click()
  await page.getByRole('dialog',{name:'Detail nota',exact:true}).getByRole('button',{name:'Tutup detail',exact:true}).click()
  await row.getByRole('button',{name:/Tindakan/}).click();await page.getByRole('menuitem',{name:'Duplikat nota',exact:true}).click()
  await page.waitForFunction(()=>window.__saves.some(t=>t.draft))
  const duplicate=await page.evaluate(()=>window.__saves.find(t=>t.draft))
  assert.notEqual(duplicate.items[0].id,'line-a');assert.deepEqual(duplicate.payments,[])
  const before=await page.evaluate(()=>window.__refreshes);await pull(page)
  await page.waitForFunction(before=>window.__refreshes>before,before)
  const count=await page.evaluate(()=>{document.querySelector('.main-area>main').setAttribute('data-unsaved','true');return window.__refreshes})
  await pull(page)
  const warning=page.getByRole('alertdialog',{name:'Simpan perubahan dahulu',exact:true})
  await warning.waitFor();assert.equal(await page.evaluate(()=>window.__refreshes),count)
  await warning.getByRole('button',{name:'Mengerti',exact:true}).click()
  await page.evaluate(()=>document.querySelector('.main-area>main').removeAttribute('data-unsaved'))
  await page.evaluate(()=>{history.pushState({},'','/layanan');dispatchEvent(new PopStateEvent('popstate'))})
  await page.getByRole('heading',{name:'Daftar layanan',exact:true}).first().waitFor()
  const bounds=await page.locator('.standalone-services-page').evaluate(el=>{const r=el.getBoundingClientRect(),s=getComputedStyle(el);return{left:r.left,padding:parseFloat(s.paddingLeft),overflow:document.documentElement.scrollWidth-innerWidth}})
  assert.ok(bounds.padding>=12);assert.ok(bounds.overflow<=1)
  await page.screenshot({path:`${folder}/services-${width}.png`,fullPage:true})
  await page.evaluate(async()=>{
   const {MockCatalogRepository}=await import('/src/repositories/mock/MockCatalogRepository.ts')
   const repo=new MockCatalogRepository(),data=repo.list(),base=data.services.find(s=>s.kind==='copy')
   data.services.push({...structuredClone(base),id:'qa-f4',name:'Fotocopy F4',code:'FC-F4',price:300,duplexPrice:400,volumePricingEnabled:false,tiers:[],paperPricing:{F4:{price:300,duplexPrice:400}}})
   repo.save(data)
  })
  await pull(page)
  await page.getByText('Fotocopy F4',{exact:true}).first().waitFor()
  await page.evaluate(()=>{history.pushState({},'','/buat-nota');dispatchEvent(new PopStateEvent('popstate'))})
  await page.getByRole('button',{name:'Smart Input',exact:true}).click()
  const send=async text=>{await page.getByRole('textbox',{name:'Pesan transaksi',exact:true}).fill(text);await page.getByRole('button',{name:'Kirim',exact:true}).click()}
  await send('FC-F4 6120 satu sisi')
  await page.getByText('Apa nama itemnya?',{exact:true}).waitFor()
  await send('Ljk mtsa v2')
  await page.waitForFunction(()=>document.querySelectorAll('.invoice-item').length===1)
  const record=await page.locator('.smart-form-record').first().innerText()
  assert.match(record,/Ljk mtsa v2/);assert.match(record,/6120/);assert.match(record,/1\.836\.000/)
  assert.equal(await page.getByText('Periksa isian jumlah dan tarif.',{exact:true}).count(),0)
  await page.screenshot({path:`${folder}/smart-${width}.png`,fullPage:true})
  assert.deepEqual(errors,[])
  console.log(`PASS ${width}: pull refresh, 432 across page edits, paid edit+additional payment, one-invoice history, duplicate fresh IDs, standalone gutters, dirty-refresh blocked, FC-F4 6120 + name v2`)
  await page.close()
 }
}finally{await browser.close()}
