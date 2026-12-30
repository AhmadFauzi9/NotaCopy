import {chromium} from 'playwright'
import assert from 'node:assert/strict'
import {writeFile} from 'node:fs/promises'
const folder='artifacts/action-system-v3',results=[]
const browser=await chromium.launch({executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',headless:true})
try{for(const width of [399,1440])for(const theme of ['light','dark']){
 const page=await browser.newPage({viewport:{width,height:1000}});page.setDefaultTimeout(30000)
 await page.goto('http://localhost:5173/transaksi',{waitUntil:'domcontentloaded'});await page.locator('.invoice-link').first().waitFor()
 await page.evaluate(async theme=>{
  const f=await import('/scripts/action-system-v3-fixture.ts'),h=f.createElement,base=new f.MockTransactionRepository().list().find(t=>!t.draft)
  const make=id=>({...structuredClone(base),id,status:'Menunggu',draft:false,deletedAt:undefined,payments:[]})
  const unpaid=make('VALID'),paid=make('PAID');paid.payments=[{id:'full',amount:f.total(paid),method:'Tunai',date:paid.date}]
  const ts=[unpaid,paid,{...make('CANCEL'),status:'Dibatalkan'},{...make('DRAFT'),draft:true},{...make('TRASH'),deletedAt:base.date}]
  document.getElementById('root').style.display='none';document.documentElement.dataset.theme=theme;const host=document.createElement('div');document.body.append(host);const root=f.createRoot(host)
  window.__ops=0
  const value={transactions:ts,settings:f.demoSettings,refresh:async()=>true,error:'',readTransaction:async id=>ts.find(t=>t.id===id),addPayment:async()=>{window.__ops++;return false}}
  window.__show=id=>root.render(h(f.DemoContext.Provider,{value},h('div',null,...ts.map(t=>h(f.PaymentShortcut,{key:t.id,transactionId:t.id})),id&&h(f.PaymentDialog,{key:id,transactionId:id,onClose:()=>window.__show(null)}))))
  window.__show(null)
 },theme)
 await page.getByRole('button',{name:'Bayar nota VALID',exact:true}).waitFor()
 for(const id of ['PAID','CANCEL','DRAFT','TRASH']){
  assert.equal(await page.getByRole('button',{name:new RegExp(`^(Bayar|Lunasi) nota ${id}$`)}).count(),0)
  await page.evaluate(id=>window.__show(id),id);const dialog=page.getByRole('dialog',{name:'Catat pembayaran'});await dialog.waitFor();await dialog.getByRole('alert').waitFor();const save=dialog.getByRole('button',{name:'Simpan pembayaran',exact:true});assert.equal(await save.isDisabled(),true)
  await save.evaluate(e=>e.click());assert.equal(await page.evaluate(()=>window.__ops),0);await dialog.getByRole('button',{name:'Batal',exact:true}).click();results.push({width,theme,id,result:'PASS invalid shortcut hidden; direct dialog cannot save'})
 }
 await page.close()
}await writeFile(folder+'/eligibility.json',JSON.stringify(results,null,2));console.log('PASS '+results.length+' eligibility guards')}finally{await browser.close()}
