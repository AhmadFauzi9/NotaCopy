import {chromium} from 'playwright'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import assert from 'node:assert/strict'
const folder='artifacts/receivable-cards';await mkdir(folder,{recursive:true})
const frozen='src-tauri/target/qa017-r2/frontend',html=await readFile(frozen+'/index.html','utf8'),baselineCss=await readFile(frozen+'/'+html.match(/href="\/(assets\/index-[^"]+\.css)"/)[1],'utf8')
const browser=await chromium.launch({executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',headless:true}),results=[]
try{
 for(const width of [320,399,768,914,1440])for(const theme of ['light','dark']){
  const page=await browser.newPage({viewport:{width,height:900}});page.setDefaultTimeout(12000)
  await page.addInitScript(theme=>localStorage.setItem('notacopy-demo-theme-v1',theme==='dark'?'Gelap':'Terang'),theme)
  await page.goto('http://localhost:5173/pembayaran');await page.locator('.receivable-card').first().waitFor()
  await page.evaluate(async theme=>{
   const f=await import('/scripts/receivable-cards-fixture.ts'),h=f.createElement,base=new f.MockTransactionRepository().list().find(t=>!t.draft),catalog=new f.MockCatalogRepository().list()
   const customers=[{id:'qa-mtsa',name:'MTsA',kind:'Sekolah',active:true},{id:'qa-long',name:'Pelanggan dengan nama yang sangat panjang untuk pengujian kartu tagihan bagian administrasi sekolah',kind:'Sekolah',active:true},{id:'qa-paid',name:'Lunas QA',kind:'Pelanggan',active:true}]
   const make=(id,customer,customerId,amount,paid=0)=>({...structuredClone(base),id,customer,customerId,draft:false,deletedAt:undefined,status:'Menunggu',discount:0,items:[{...structuredClone(base.items[0]),id:'item-'+id,calculation:undefined,discount:0,price:amount,quantity:1}],payments:paid?[{id:'pay-'+id,amount:paid,method:'Tunai',date:base.date}]:[]})
   const transactions=[...Array.from({length:4},(_,i)=>make('QA-PAID-'+i,'MTsA','qa-mtsa',100000,100000)),make('QA-A','MTsA','qa-mtsa',500000),make('QA-B','MTsA','qa-mtsa',241200),make('QA-DRIVE-HP','QA DRIVE HP',undefined,25000),make('QA-LONG',customers[1].name,'qa-long',9999999999),make('QA-FULL','Lunas QA','qa-paid',40000,40000)]
   const original=JSON.stringify(transactions);window.__qaUnchanged=()=>JSON.stringify(transactions)===original;window.__qaMutations=0
   const mutation=async()=>{window.__qaMutations++;return false},value={transactions,customers,...catalog,settings:{...f.demoSettings,preferences:{...f.demoSettings.preferences,appearance:theme==='dark'?'Gelap':'Terang'}},native:false,loading:false,error:'',reportError:()=>{},refresh:async()=>true,save:mutation,saveAndGet:async()=>null,addPayment:mutation,cancelPayment:mutation,updateSettings:mutation}
   document.getElementById('root').style.display='none';const host=document.createElement('div');host.id='receivable-qa';document.body.append(host)
   f.createRoot(host).render(h(f.BrowserRouter,null,h(f.DemoContext.Provider,{value},h(f.Routes,null,h(f.Route,{element:h(f.AppShell)},h(f.Route,{path:'*',element:h(f.PaymentsPage)}))))))
  },theme)
  const root=page.locator('#receivable-qa');await root.locator('.receivable-card').first().waitFor();await page.evaluate(()=>document.fonts.ready);await page.addStyleTag({content:'*,*::before,*::after{transition:none!important;animation:none!important}'})
  const card=root.locator('[data-receivable-key="qa-mtsa"]');assert.equal(await page.evaluate(()=>document.documentElement.dataset.theme),theme);if(theme==='dark')assert.notEqual(await card.evaluate(e=>getComputedStyle(e).backgroundColor),'rgb(255, 255, 255)');assert.match(await card.locator('[data-receivable-amount]').innerText(),/741\.200/);assert.match(await card.locator('[data-receivable-total]').innerText(),/1\.141\.200/)
  const heights=await page.evaluate(css=>{
   const el=document.querySelector('#receivable-qa [data-receivable-key="qa-mtsa"]'),current=el.getBoundingClientRect().height
   const styles=[...document.querySelectorAll('style[data-vite-dev-id]')].map(e=>e.sheet),old=document.createElement('style');old.textContent=css+'\n.receivable-unpaid-inline{display:none}'
   try{for(const s of styles)s.disabled=true;document.head.append(old);return{current,previous:el.getBoundingClientRect().height}}
   finally{old.remove();for(const s of styles)s.disabled=false}
  },baselineCss)
  if(width<1024)assert.ok(heights.current<=heights.previous-24,JSON.stringify({width,theme,heights}));else assert.ok(Math.abs(heights.current-heights.previous)<1,JSON.stringify(heights))
  const boxes=await root.locator('.receivable-card').evaluateAll(es=>es.map(e=>{const r=e.getBoundingClientRect(),button=e.querySelector('.receivable-actions>.nc-button').getBoundingClientRect(),menu=e.querySelector('.transaction-menu-trigger').getBoundingClientRect(),name=e.querySelector('h3').getBoundingClientRect(),debt=e.querySelector('[data-receivable-amount]').getBoundingClientRect();return{height:r.height,buttonHeight:button.height,nameFits:name.right<=menu.left+1,actionBesideDebt:button.left>=debt.right-1,buttonInside:button.right<=r.right+1&&button.left>=r.left-1}}))
  assert.ok(boxes.every(b=>b.buttonInside&&b.buttonHeight>=(width<1024?44:36)),JSON.stringify({width,theme,boxes}));if(width<1024)assert.ok(boxes.every(b=>b.nameFits&&b.actionBesideDebt),JSON.stringify({width,theme,boxes}))
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1))
  await card.getByRole('button',{name:'Lihat tagihan',exact:true}).click();const bills=page.getByRole('dialog',{name:'Daftar tagihan pelanggan',exact:true});await bills.waitFor();assert.deepEqual(await bills.locator('[data-payment-transaction-id]').evaluateAll(es=>es.map(e=>e.dataset.paymentTransactionId)),['QA-A','QA-B']);assert.equal(await bills.getByText('Lunas',{exact:true}).count(),0);await bills.getByRole('button',{name:'Tutup',exact:true}).click()
  const menu=card.getByRole('button',{name:'Tindakan piutang MTsA',exact:true});await menu.click();await page.getByRole('menu',{name:'Tindakan nota',exact:true}).waitFor();await page.keyboard.press('Escape')
  await root.getByPlaceholder('Nama pelanggan atau nomor nota').fill('QA-DRIVE-HP');assert.equal(await root.locator('.receivable-card').count(),1);await root.getByPlaceholder('Nama pelanggan atau nomor nota').fill('')
  await root.getByRole('combobox',{name:'Tampilkan',exact:true}).click();await page.getByRole('option',{name:'Semua nota dan riwayat',exact:true}).click();await root.locator('[data-receivable-key="qa-paid"]').waitFor();assert.equal(await root.locator('.receivable-card').count(),4);await card.getByRole('button',{name:'Lihat tagihan',exact:true}).click();await bills.waitFor();assert.equal(await bills.locator('[data-payment-transaction-id]').count(),6);assert.equal(await bills.getByText('Lunas',{exact:true}).count(),4);await bills.getByRole('button',{name:'Tutup',exact:true}).click();const other=root.locator('[data-receivable-key="nota:QA-DRIVE-HP"]');await other.getByRole('button',{name:'Lihat tagihan',exact:true}).click();await bills.waitFor();assert.deepEqual(await bills.locator('[data-payment-transaction-id]').evaluateAll(es=>es.map(e=>e.dataset.paymentTransactionId)),['QA-DRIVE-HP']);await bills.getByRole('button',{name:'Tutup',exact:true}).click()
  assert.equal(await page.evaluate(()=>window.__qaUnchanged()),true);assert.equal(await page.evaluate(()=>window.__qaMutations),0)
  await root.locator('.receivables-table').screenshot({path:`${folder}/${theme}-${width}.png`});results.push({width,theme,heights,boxes,result:'PASS browser isolated data; native NOT VERIFIED'});await page.close()
 }
 await writeFile(folder+'/results.json',JSON.stringify(results,null,2));console.log('PASS 10 receivables layouts: total prices, unpaid-only bills, all-history, customer isolation, search/menu and no mutations')
}finally{await browser.close()}
