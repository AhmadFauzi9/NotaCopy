import {chromium} from 'playwright'
import assert from 'node:assert/strict'
import {mkdir,writeFile} from 'node:fs/promises'
const folder='artifacts/outside-dismiss';await mkdir(folder,{recursive:true})
const browser=await chromium.launch({executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',headless:true}),results=[]
try{
 for(const width of [399,1440])for(const theme of ['light','dark']){
  const page=await browser.newPage({viewport:{width,height:900},hasTouch:width<640});page.setDefaultTimeout(30000);page.setDefaultNavigationTimeout(60000)
  await page.addInitScript(theme=>localStorage.setItem('notacopy-demo-theme-v1',theme==='dark'?'Gelap':'Terang'),theme)
  await page.goto('http://localhost:5173/transaksi',{waitUntil:'domcontentloaded'});await page.locator('.invoice-link').first().waitFor()
  await page.evaluate(async theme=>{
   const f=await import('/scripts/outside-dismiss-fixture.ts'),h=f.createElement
   document.getElementById('root').style.display='none';document.documentElement.dataset.theme=theme
   const host=document.createElement('div');document.body.append(host);const root=f.createRoot(host)
   window.__ops=0;window.__closed=0
   window.__mount=kind=>{
    const repo=new f.MockTransactionRepository(),t=repo.list().find(t=>!t.draft&&!t.deletedAt&&t.status!=='Dibatalkan');t.payments=[]
    const close=()=>{window.__closed++;root.render(null)},mutate=async()=>{window.__ops++;return true}
    if(kind==='payments')t.customerId='modal-qa'
    const value={transactions:kind==='payments'?[t,{...t,id:t.id+'-B'}]:[t],...new f.MockCatalogRepository().list(),customers:kind==='payments'?[{id:'modal-qa',name:'Pelanggan modal',kind:'Pelanggan',active:true}]:[],settings:f.demoSettings,native:false,loading:false,error:'',refresh:async()=>true,reportError:()=>{},save:mutate,saveAndGet:async()=>null,moveToTrash:mutate,restoreFromTrash:mutate,purgeFromTrash:mutate,addPayment:()=>{window.__ops++;return new Promise(resolve=>{window.__finishSave=()=>resolve(true)})},cancelPayment:mutate}
    function Nested(){const [open,setOpen]=f.useState(true);return open?h(f.ModalBackdrop,{className:'preview-overlay',onDismiss:()=>setOpen(false)},h('section',{className:'preview-paper',role:'dialog','aria-label':'Form induk'},h('input',{'aria-label':'Isian',defaultValue:'Tetap tersimpan dalam form'}),h(f.AppSelect,{'aria-label':'Metode',defaultValue:'Tunai'},h('option',null,'Tunai'),h('option',null,'Transfer')))):null}
    let content
    if(kind==='nested')content=h(Nested)
    if(kind==='range')content=h(f.WholesaleRangeControl,{minimum:1,maximum:null,last:true,index:0,onChange:mutate})
    if(kind==='reset')content=h(f.ConfirmReset,{onConfirm:mutate})
    if(kind==='confirm')content=h(f.AppDialogHost)
    if(kind==='detail')content=h(f.InvoiceList)
    if(kind==='payments')content=h(f.PaymentsPage)
    if(kind==='cancel')content=h(f.CancelTransactionDialog,{transaction:t,onClose:close})
    if(kind==='trash')content=h(f.TransactionLifecycleButton,{transaction:t,action:'trash',dialogOnly:true,onClose:close})
    if(kind==='dashboard')content=h(f.TransactionDetail,{transaction:t,close})
    root.render(h(f.BrowserRouter,null,h(f.DemoContext.Provider,{value},h('div',{key:kind},content))))
   }
   window.__confirm=async mode=>{window.__result='pending';window.__result=await(mode==='input'?f.inputDialog('Isian','Isi kategori'):mode==='info'?f.notifyDialog('Informasi','Pesan informasi'):f.confirmDialog('Konfirmasi','Lanjutkan tindakan ini?'))}
  },theme)
  const outside=async()=>{const layer=page.locator('.preview-overlay,.dialog-overlay').last();await layer[width<640?'tap':'click']({position:{x:2,y:2}})}
  for(const kind of ['cancel','trash','detail','payments','range','reset','confirm','input','info','dashboard','nested']){
   await page.evaluate(kind=>window.__mount(['input','info'].includes(kind)?'confirm':kind),kind)
   if(kind==='detail')await page.locator('.invoice-link:visible').first().click()
   if(kind==='payments')await page.getByRole('button',{name:'Lihat tagihan',exact:true}).click()
   if(kind==='range')await page.locator('.pricing-range-summary').click()
   if(kind==='reset')await page.getByRole('button',{name:'Reset data demo',exact:true}).click()
   if(['confirm','input','info'].includes(kind))await page.evaluate(kind=>{void window.__confirm(kind)},kind)
   const modal=page.locator('[role="dialog"],[role="alertdialog"]').last();await modal.waitFor()
   await modal.click({position:{x:10,y:10}});assert.equal(await modal.isVisible(),true)
   if(kind==='nested'){
    await page.getByRole('combobox',{name:'Metode'}).click();await page.getByRole('listbox').waitFor()
    if(width<640){await outside();assert.equal(await page.getByRole('listbox').count(),0)}
    else{await outside();assert.equal(await page.getByRole('listbox').count(),0)}
    assert.equal(await page.getByRole('dialog',{name:'Form induk'}).isVisible(),true)
    assert.equal(await page.getByRole('textbox',{name:'Isian'}).inputValue(),'Tetap tersimpan dalam form')
    await page.getByRole('combobox',{name:'Metode'}).click();await page.getByRole('option',{name:'Transfer',exact:true}).click();assert.equal(await page.getByRole('dialog',{name:'Form induk'}).isVisible(),true)
    await page.screenshot({path:`${folder}/${theme}-${width}.png`})
   }
   await outside();await page.waitForTimeout(80);assert.equal(await page.locator('.preview-overlay,.dialog-overlay').count(),0,kind)
   if(kind==='confirm')assert.equal(await page.evaluate(()=>window.__result),false)
   if(kind==='input')assert.equal(await page.evaluate(()=>window.__result),null)
   assert.equal(await page.evaluate(()=>window.__ops),0)
   results.push({width,theme,kind,result:'PASS browser'})
  }
  // Pembayaran yang masih disimpan tidak boleh hilang karena ketukan latar.
  await page.evaluate(()=>window.__mount('payments'));await page.getByRole('button',{name:'Lihat tagihan',exact:true}).click();await page.getByRole('dialog',{name:'Daftar tagihan pelanggan',exact:true}).getByRole('button',{name:'Bayar',exact:true}).first().click()
  await page.getByRole('button',{name:'Simpan pembayaran',exact:true}).click();await page.getByRole('button',{name:'Menyimpan...',exact:true}).waitFor();await outside()
  assert.equal(await page.getByRole('dialog',{name:'Catat pembayaran',exact:true}).isVisible(),true);assert.equal(await page.evaluate(()=>window.__ops),1)
  await page.evaluate(()=>window.__finishSave());results.push({width,theme,kind:'saving-protected',result:'PASS browser'})
  await page.goto('http://localhost:5173/buat-nota');await page.locator('.service-choice').first().click()
  assert.equal(await page.evaluate(()=>document.documentElement.dataset.theme),theme)
  const checkoutButton=page.getByRole('button',{name:'Bayar / Simpan',exact:true}).filter({visible:true}).first()
  await checkoutButton.click();const checkout=page.getByRole('dialog',{name:'Pembayaran',exact:true});await checkout.waitFor()
  await checkout.getByRole('textbox',{name:'Nama pelanggan',exact:true}).fill('Pelanggan uji modal')
  await checkout.getByRole('heading',{name:'Total tagihan',exact:true}).click()
  assert.equal(await checkout.locator('.customer-suggestions').count(),0)
  await checkout.getByRole('button',{name:'Simpan sebagai pelanggan',exact:true}).click();await page.getByRole('heading',{name:'Tambah pelanggan',exact:true}).waitFor()
  await outside();assert.equal(await page.getByRole('heading',{name:'Tambah pelanggan',exact:true}).count(),0);assert.equal(await checkout.isVisible(),true)
  await outside();assert.equal(await checkout.count(),0)
  await checkoutButton.click();assert.equal(await checkout.getByRole('textbox',{name:'Nama pelanggan',exact:true}).inputValue(),'Pelanggan uji modal')
  await page.screenshot({path:`${folder}/checkout-${theme}-${width}.png`});await outside()
  results.push({width,theme,kind:'checkout-customer-preserves-form',result:'PASS browser'})
  await page.close()
 }
 await writeFile(folder+'/results.json',JSON.stringify(results,null,2));console.log(JSON.stringify({pass:results.length,results:folder+'/results.json'}))
}finally{await browser.close()}
