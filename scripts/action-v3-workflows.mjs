import {chromium} from 'playwright'
import assert from 'node:assert/strict'
import {writeFile} from 'node:fs/promises'
const folder='artifacts/action-system-v3',results=[]
const browser=await chromium.launch({executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',headless:true})
try{for(const width of (process.env.ACTION_V3_QUICK?[399]:[320,399,768,1440]))for(const theme of (process.env.ACTION_V3_QUICK?['light']:['light','dark']))for(const entry of (process.env.ACTION_V3_QUICK?['list']:['list','detail','orders','payments'])){
 console.log('START '+width+'/'+theme+'/'+entry)
 const page=await browser.newPage({viewport:{width,height:1000},hasTouch:width<1024});page.setDefaultTimeout(30000);page.setDefaultNavigationTimeout(60000)
 await page.goto('http://localhost:5173/transaksi',{waitUntil:'domcontentloaded'});await page.locator('.invoice-link').first().waitFor()
 await page.evaluate(async({entry,theme})=>{
  const f=await import('/scripts/action-system-v3-fixture.ts'),h=f.createElement,base=new f.MockTransactionRepository().list().find(t=>!t.draft)
  const make=(id,amount=30000)=>({...structuredClone(base),id,customer:id,customerId:id,draft:false,status:'Menunggu',deletedAt:undefined,discount:0,history:[],items:[{...base.items[0],calculation:undefined,quantity:1,price:100000,discount:0}],payments:amount?[{id:'DP-'+id,amount,date:base.date,method:'Tunai'}]:[]})
  window.__actual=[make('QA-DP'),make('QA-NONE',0),make('QA-PAID',100000),{...make('QA-CANCEL',0),status:'Dibatalkan'},{...make('QA-DRAFT',0),draft:true},{...make('QA-TRASH',0),deletedAt:base.date}];window.__calls=[];window.__reads=0
  document.getElementById('root').style.display='none';const host=document.createElement('div');host.id='action-v3-qa';document.body.append(host)
  window.print=()=>{window.__printed=(window.__printed??0)+1}
  function Harness(){const [transactions,setTransactions]=f.useState(structuredClone(window.__actual));window.__shown=transactions
   const value={transactions,...new f.MockCatalogRepository().list(),customers:[],settings:{...f.demoSettings,preferences:{...f.demoSettings.preferences,appearance:theme==='dark'?'Gelap':'Terang'}},native:false,loading:false,error:'',reportError:()=>{},refresh:async()=>true,readTransaction:async id=>{window.__reads++;return structuredClone(window.__actual.find(t=>t.id===id))},save:async()=>false,saveAndGet:async()=>null,cancelPayment:async()=>false,addPayment:async request=>{window.__calls.push(request);await new Promise(resolve=>{window.__release=resolve});window.__actual=window.__actual.map(t=>t.id===request.transactionId?f.appendPayment(t,request):t);setTransactions(structuredClone(window.__actual));return true}}
   return h(f.BrowserRouter,null,h(f.DemoContext.Provider,{value},h(f.Routes,null,h(f.Route,{element:h(f.AppShell)},h(f.Route,{path:'/buat-nota',element:h(f.InvoiceBuilder)}),h(f.Route,{path:'*',element:h(entry==='orders'?f.OrdersPage:entry==='payments'?f.PaymentsPage:f.InvoiceList)})))))
  }
  f.createRoot(host).render(h(Harness))
 },{entry,theme})
 const root=page.locator('#action-v3-qa');await root.locator('main').first().waitFor()
 console.log('MOUNT '+width+'/'+theme+'/'+entry)
 if(entry==='detail')await root.getByRole('button',{name:'Detail nota QA-DP',exact:true}).click()
 const detail=page.getByRole('dialog',{name:'Detail nota',exact:true})
 if(entry==='detail'){
  assert.equal(await detail.getByRole('button').filter({hasText:/PDF|Cetak|Edit|Duplikat|Bagikan|Hapus/}).count(),0);assert.equal(await detail.locator('.transaction-menu-trigger').count(),0)
  await detail.locator('.payment-history-readonly summary').click();assert.equal(await detail.getByRole('button',{name:/Batalkan/}).count(),0)
 }
 if(entry==='payments'){const card=root.locator('[data-receivable-key="nota:QA-DP"]');await card.getByRole('button',{name:'Lihat tagihan',exact:true}).click();await page.getByRole('dialog',{name:'Daftar tagihan pelanggan'}).getByRole('button',{name:'Bayar',exact:true}).click()}
 else await(entry==='detail'?detail:root).getByRole('button',{name:'Lunasi nota QA-DP',exact:true}).click()
 const dialog=page.getByRole('dialog',{name:'Catat pembayaran',exact:true});await dialog.waitFor();await page.waitForFunction(()=>window.__reads>0);await dialog.getByRole('button',{name:'Simpan pembayaran',exact:true}).waitFor()
 console.log('DIALOG '+width+'/'+theme+'/'+entry)
 assert.equal(await dialog.getByRole('spinbutton',{name:'Nominal pembayaran',exact:true}).inputValue(),'70000')
 await dialog.getByRole('button',{name:'Batal',exact:true}).click();assert.equal(await page.evaluate(()=>window.__calls.length),0)
 console.log('CANCEL '+width+'/'+theme+'/'+entry)
 const reopen=async()=>{if(entry==='payments'){
  if(await page.getByRole('dialog',{name:'Riwayat pembayaran',exact:true}).count()){
   await page.getByRole('dialog',{name:'Riwayat pembayaran',exact:true}).getByRole('button',{name:'Tutup',exact:true}).click()
   await root.locator('[data-receivable-key="nota:QA-DP"]').getByRole('button',{name:'Lihat tagihan',exact:true}).click()
  }
  await page.getByRole('button',{name:'Bayar',exact:true}).click()
 }else await(entry==='detail'?detail:root).getByRole('button',{name:'Lunasi nota QA-DP',exact:true}).click();await dialog.waitFor();await page.waitForFunction(()=>!document.querySelector('[aria-label="Catat pembayaran"] [aria-busy="true"]'));await dialog.getByRole('radio',{name:'Sebagian',exact:true}).check()}
 await reopen();await dialog.getByRole('spinbutton',{name:'Nominal pembayaran',exact:true}).fill('70001');assert.equal(await dialog.getByRole('button',{name:'Simpan pembayaran',exact:true}).isDisabled(),true)
 // Pembayaran eksternal terjadi setelah dialog dibuka: wajib baca ulang dan minta tinjau lagi.
 await page.evaluate(()=>window.__actual.find(t=>t.id==='QA-DP').payments.push({id:'external',amount:10000,method:'Tunai',date:new Date().toISOString()}))
 await dialog.getByRole('radio',{name:'Lunasi',exact:true}).check();await dialog.getByRole('button',{name:'Simpan pembayaran',exact:true}).click();await dialog.getByRole('alert').filter({hasText:'Sisa tagihan berubah'}).waitFor();assert.equal(await page.evaluate(()=>window.__calls.length),0);assert.equal(await dialog.getByRole('spinbutton',{name:'Nominal pembayaran',exact:true}).inputValue(),'60000')
 // Cicilan sah lewat form yang sama.
 await dialog.getByRole('radio',{name:'Sebagian',exact:true}).check();await dialog.getByRole('spinbutton',{name:'Nominal pembayaran',exact:true}).fill('10000');await dialog.getByRole('button',{name:'Simpan pembayaran',exact:true}).click();await page.waitForFunction(()=>window.__calls.length===1);await page.evaluate(()=>window.__release());await dialog.waitFor({state:'detached'})
 await reopen();await dialog.getByRole('radio',{name:'Lunasi',exact:true}).check();assert.equal(await dialog.getByRole('spinbutton',{name:'Nominal pembayaran',exact:true}).inputValue(),'50000')
 await dialog.getByRole('button',{name:'Simpan pembayaran',exact:true}).dblclick();assert.equal(await page.evaluate(()=>window.__calls.length),2);await page.locator('.preview-overlay').last().click({position:{x:2,y:2}});assert.equal(await dialog.isVisible(),true);await page.evaluate(()=>window.__notacopyDismissTopLayer());assert.equal(await dialog.isVisible(),true);await page.evaluate(()=>window.__release());await dialog.waitFor({state:'detached'})
 assert.equal(await page.evaluate(()=>window.__calls.every(c=>c.transactionId==='QA-DP')),true);assert.equal(await page.getByRole('button',{name:'Lunasi nota QA-DP',exact:true}).count(),0);assert.equal(await page.evaluate(()=>window.__actual.find(t=>t.id==='QA-DP').status),'Menunggu')
 if(entry==='detail'){assert.match(await detail.innerText(),/lunas/i);assert.equal(await detail.getByRole('button',{name:/Edit|PDF|Cetak|Batalkan/}).count(),0)}
 assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1),false)
 if(width===399||width===1440)await page.screenshot({path:`${folder}/workflow-${entry}-${theme}-${width}.png`})
 results.push({width,theme,entry,result:'PASS browser adapter; native NOT VERIFIED'});console.log('PASS '+width+'/'+theme+'/'+entry);await page.close()
}await writeFile(folder+'/workflows.json',JSON.stringify(results,null,2));console.log('PASS '+results.length+' shared payment/detail workflows')}finally{await browser.close()}
