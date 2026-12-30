import {chromium} from 'playwright'
import assert from 'node:assert/strict'
import {mkdir,writeFile} from 'node:fs/promises'
const folder='artifacts/payment-shortcuts';await mkdir(folder,{recursive:true})
const browser=await chromium.launch({executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',headless:true}),results=[]
try{
 for(const width of [360,399,768,1440])for(const theme of ['light','dark'])for(const route of ['list','detail','orders']){
  const page=await browser.newPage({viewport:{width,height:1000},hasTouch:width<768});page.setDefaultTimeout(12000)
  await page.goto('http://localhost:5173/transaksi');await page.locator('.invoice-link').first().waitFor()
  await page.evaluate(async({theme,route})=>{
   const f=await import('/scripts/payment-shortcuts-fixture.ts'),h=f.createElement,base=new f.MockTransactionRepository().list().find(t=>!t.draft)
   const make=(id,amount=30000)=>({...structuredClone(base),id,customer:id,draft:false,status:'Menunggu',deletedAt:undefined,discount:0,items:[{...base.items[0],calculation:undefined,quantity:1,price:100000,discount:0}],payments:amount?[{id:'DP-'+id,amount,date:base.date,method:'Tunai'}]:[]})
   const data=[make('QA-DP'),make('QA-NONE',0),make('QA-PAID',100000),{...make('QA-CANCEL',0),status:'Dibatalkan'},{...make('QA-DRAFT',0),draft:true},{...make('QA-TRASH',0),deletedAt:new Date().toISOString()}]
   document.getElementById('root').style.display='none';const host=document.createElement('div');host.id='shortcut-qa';document.body.append(host)
   window.__calls=[];window.__original=JSON.stringify(data);window.__saving=false
   function Harness(){
    const [transactions,setTransactions]=f.useState(data);window.__transactions=transactions
    const value={transactions,...new f.MockCatalogRepository().list(),customers:[],settings:{...f.demoSettings,preferences:{...f.demoSettings.preferences,appearance:theme==='dark'?'Gelap':'Terang'}},native:false,loading:false,error:'',reportError:()=>{},refresh:async()=>true,save:async()=>false,saveAndGet:async()=>null,addPayment:async request=>{
     window.__calls.push(request);window.__saving=true
     await new Promise(resolve=>{window.__release=resolve})
     setTransactions(ts=>ts.map(t=>t.id===request.transactionId?f.appendPayment(t,request):t));window.__saving=false;return true
    },cancelPayment:async()=>false}
    return h(f.BrowserRouter,null,h(f.DemoContext.Provider,{value},h(f.Routes,null,h(f.Route,{element:h(f.AppShell)},h(f.Route,{path:'*',element:h(route==='orders'?f.OrdersPage:f.InvoiceList)})))))
   }
   f.createRoot(host).render(h(Harness))
  },{theme,route})
  const root=page.locator('#shortcut-qa');await root.locator('[data-transaction-id="QA-DP"]').first().waitFor()
  assert.equal(await root.getByRole('button',{name:'Lunasi nota QA-DP',exact:true}).count(),1)
  assert.equal(await root.getByRole('button',{name:'Bayar nota QA-NONE',exact:true}).count(),1)
  for(const id of ['QA-PAID','QA-CANCEL','QA-DRAFT','QA-TRASH'])assert.equal(await root.locator(`[aria-label="Lunasi nota ${id}"],[aria-label="Bayar nota ${id}"]`).count(),0)
  if(route==='detail')await root.locator('.invoice-link[data-transaction-id="QA-DP"]').click()
  const container=route==='detail'?page.getByRole('dialog',{name:'Detail nota',exact:true}):root
  const trigger=container.getByRole('button',{name:'Lunasi nota QA-DP',exact:true});await trigger.scrollIntoViewIfNeeded()
  const placement=await trigger.evaluate(e=>{const r=e.getBoundingClientRect(),card=e.closest('tr,[role="dialog"]').getBoundingClientRect();return{inside:r.left>=card.left-1&&r.right<=card.right+1,height:r.height,nowrap:getComputedStyle(e).whiteSpace}})
  assert.equal(placement.inside,true);assert.ok(placement.height<=56);if(route!=='detail')assert.equal(placement.nowrap,'nowrap')
  if([399,1440].includes(width))await page.screenshot({path:`${folder}/before-${route}-${theme}-${width}.png`})
  await trigger.click()
  const dialog=page.getByRole('dialog',{name:'Catat pembayaran',exact:true});await dialog.waitFor()
  assert.match(await dialog.innerText(),/QA-DP/);assert.equal(await dialog.getByRole('spinbutton',{name:'Nominal pembayaran',exact:true}).inputValue(),'70000')
  await dialog.getByRole('button',{name:'Batal',exact:true}).click();assert.equal(await dialog.count(),0);assert.equal(await page.evaluate(()=>window.__calls.length),0)
  if(route==='detail')assert.equal(await container.isVisible(),true)
  await trigger.click();await page.locator('.preview-overlay').last().click({position:{x:2,y:2}});assert.equal(await dialog.count(),0)
  await trigger.click();await page.evaluate(()=>window.__notacopyDismissTopLayer());assert.equal(await dialog.count(),0)
  await trigger.click();await dialog.getByRole('radio',{name:'Sebagian',exact:true}).check();await dialog.getByRole('spinbutton',{name:'Nominal pembayaran',exact:true}).fill('70001');assert.equal(await dialog.getByRole('button',{name:'Simpan pembayaran',exact:true}).isDisabled(),true)
  await dialog.getByRole('radio',{name:'Lunasi',exact:true}).check();const save=dialog.getByRole('button',{name:'Simpan pembayaran',exact:true});await save.dblclick()
  assert.equal(await page.evaluate(()=>window.__calls.length),1)
  await page.locator('.preview-overlay').last().click({position:{x:2,y:2}});assert.equal(await dialog.isVisible(),true)
  await page.evaluate(()=>window.__release());await dialog.waitFor({state:'detached'})
  assert.equal(await page.evaluate(()=>window.__calls[0].transactionId),'QA-DP');assert.equal(await page.evaluate(()=>window.__calls[0].payment.amount),70000)
  assert.equal(await page.evaluate(()=>window.__transactions.find(t=>t.id==='QA-DP').payments.length),2)
  assert.equal(await page.getByRole('button',{name:'Lunasi nota QA-DP',exact:true}).count(),0)
  if(route==='detail'){assert.match(await container.innerText(),/Lunas/i);assert.equal(await container.getByRole('button',{name:'Edit Nota',exact:true}).count(),0)}
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1),false)
  await page.screenshot({path:`${folder}/${route}-${theme}-${width}.png`,fullPage:true});results.push({width,theme,route,result:'PASS browser'})
  await page.close()
 }
 await writeFile(folder+'/results.json',JSON.stringify(results,null,2));console.log(JSON.stringify({pass:results.length}))
}finally{await browser.close()}
