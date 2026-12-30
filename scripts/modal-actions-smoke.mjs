import {chromium} from 'playwright'
import assert from 'node:assert/strict'
import {mkdir,writeFile} from 'node:fs/promises'
const folder='artifacts/modal-actions';await mkdir(folder,{recursive:true})
const browser=await chromium.launch({executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',headless:true}),results=[]
async function measure(dialog,width,kind){
 const actions=dialog.locator('footer,.invoice-actions,.app-message-actions').last();await actions.waitFor()
 const info=await actions.evaluate(el=>{
  const r=el.getBoundingClientRect(),buttons=[...el.querySelectorAll('button')].map(b=>{const q=b.getBoundingClientRect();return{text:b.textContent.trim(),x:q.x,y:q.y,width:q.width,height:q.height,right:q.right,bottom:q.bottom}})
  return{height:r.height,top:r.top,bottom:r.bottom,actionWidth:r.width,buttons,overflow:document.documentElement.scrollWidth>innerWidth+1}
 })
 assert.ok(!info.overflow,JSON.stringify({width,kind,info}))
 for(const b of info.buttons){assert.ok(b.height>=(width<768?44:40)-1&&b.height<=64,JSON.stringify({width,kind,b}));assert.ok(b.width>60&&b.right<=width+1&&b.x>=0,JSON.stringify({width,kind,b}))}
 const rows=new Set(info.buttons.map(b=>Math.round(b.y)));assert.ok(rows.size<=Math.ceil(info.buttons.length/2),JSON.stringify({width,kind,info}))
 if(info.buttons.length===4)assert.ok(info.height<=160,JSON.stringify({width,kind,info}))
 if(info.buttons.length===5)assert.ok(info.height<=210,JSON.stringify({width,kind,info}))
 return info
}
try{
 for(const width of [320,399,768,1440])for(const theme of ['light','dark'])for(const platform of ['android','windows']){
  const page=await browser.newPage({viewport:{width,height:900},userAgent:platform==='android'?'Mozilla/5.0 (Linux; Android 14) AppleWebKit/537.36 Chrome/134 Mobile Safari/537.36':'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/134 Safari/537.36'});page.setDefaultTimeout(12000)
  await page.addInitScript(theme=>localStorage.setItem('notacopy-demo-theme-v1',theme==='dark'?'Gelap':'Terang'),theme)
  await page.goto('http://localhost:5173/transaksi');await page.locator('.invoice-link').first().waitFor()
  await page.evaluate(async()=>{
   const f=await import('/scripts/modal-actions-fixture.ts');document.getElementById('root').style.display='none'
   const host=document.createElement('div');host.id='modal-actions-qa';document.body.append(host);const root=f.createRoot(host),h=f.createElement,repo=new f.MockTransactionRepository(),catalog=new f.MockCatalogRepository().list()
   window.__modalOps=0;window.__modalClose=0
   window.__mountModal=(kind,variant)=>{
    const t=repo.list().find(t=>!t.draft&&!t.deletedAt&&t.status!=='Dibatalkan');t.customer='Pelanggan QA';t.items=[...t.items,...t.items.map((item,i)=>({...item,id:'qa-extra-'+i,itemName:'Item QA dengan nama panjang untuk meninjau ruang nota'}))];t.payments=variant==='paid'?[{id:'qa-payment',amount:f.total(t),method:'Tunai',date:t.date}]:[]
    if(variant==='draft'){t.draft=true;t.id='QA-DRAFT';t.draftNumber='DRF-000001'}if(variant==='trash')t.deletedAt=new Date().toISOString()
    const value={transactions:[t],...catalog,customers:[],settings:f.demoSettings,native:true,loading:false,error:'',refresh:async()=>true,reportError:()=>{},save:async()=>{window.__modalOps++;return true},saveAndGet:async()=>{window.__modalOps++;return null},moveToTrash:async()=>{window.__modalOps++;return true},restoreFromTrash:async()=>true,purgeFromTrash:async()=>true,addPayment:async()=>{window.__modalOps++;return true},cancelPayment:async()=>{window.__modalOps++;return true}}
    const close=()=>{window.__modalClose++;root.render(null)};let content
    if(kind==='detail')content=h(f.InvoiceList,{initialFilter:variant==='trash'?'trash':'all'})
    if(kind==='history')content=h(f.PaymentsPage,{transactionId:t.id,onClose:close})
    if(kind==='cancel')content=h(f.CancelTransactionDialog,{transaction:t,onClose:close})
    if(kind==='trash')content=h(f.TransactionLifecycleButton,{transaction:t,action:'trash',dialogOnly:true,onClose:close})
    if(kind==='confirm')content=h(f.AppDialogHost)
    root.render(h(f.BrowserRouter,null,h(f.DemoContext.Provider,{value},h('div',{key:kind+variant},content))))
    window.__modalOriginal=JSON.stringify(t);window.__targetId=t.id
   }
  })
  for(const variant of ['paid','unpaid','draft','trash']){
   await page.evaluate(variant=>window.__mountModal('detail',variant),variant)
   await page.locator('#modal-actions-qa .invoice-link').first().click();const dialog=page.getByRole('dialog',{name:'Detail nota',exact:true});await dialog.waitFor()
   const info=await dialog.evaluate(e=>{const r=e.getBoundingClientRect();return{width:r.width,height:r.height,left:r.left,right:r.right,overflow:document.documentElement.scrollWidth>innerWidth+1}})
   assert.ok(info.left>=0&&info.right<=width+1&&!info.overflow)
   assert.equal(await dialog.getByRole('button',{name:/PDF|Cetak|Edit|Duplikat|Bagikan|Hapus|Batalkan/}).count(),0)
   assert.equal(await dialog.locator('.transaction-menu-trigger').count(),0)
   if(['paid','unpaid'].includes(variant))await dialog.screenshot({path:`${folder}/${platform}-${theme}-${width}-${variant}.png`})
   if(variant==='paid'){
    await dialog.locator('.payment-history-readonly summary').click();assert.equal(await dialog.locator('.payment-history-readonly').getAttribute('open'),'');assert.equal(await dialog.getByRole('button',{name:/Batalkan/}).count(),0);await dialog.locator('.payment-history-readonly summary').click()
   }
   await dialog.getByRole('button',{name:'Tutup detail',exact:true}).click();await dialog.waitFor({state:'hidden'});assert.equal(await page.evaluate(()=>window.__modalOps),0)
   results.push({width,theme,platform,kind:'detail-'+variant,...info,result:'PASS browser platform UI branch; native NOT VERIFIED'})
  }
  for(const kind of ['history','cancel','trash']){
   await page.evaluate(kind=>window.__mountModal(kind,kind==='history'?'paid':'unpaid'),kind)
   const dialog=page.locator('[role="dialog"],.preview-overlay>.preview-paper').last();await dialog.waitFor();const info=await measure(dialog,width,kind);results.push({width,theme,platform,kind,...info,result:'PASS isolated component'})
   const close=dialog.getByRole('button',{name:kind==='history'?'Tutup':kind==='cancel'?'Kembali':'Batal',exact:true});await close.click();assert.equal(await page.evaluate(()=>window.__modalOps),0)
  }
  await page.evaluate(async()=>{window.__mountModal('confirm','');const f=await import('/scripts/modal-actions-fixture.ts');void f.confirmDialog('Konfirmasi QA','Tidak ada operasi file/data yang dilakukan.','Lanjutkan pengujian')})
  const confirm=page.getByRole('alertdialog');await confirm.waitFor();results.push({width,theme,platform,kind:'confirm',...await measure(confirm,width,'confirm'),result:'PASS isolated dialog'});await confirm.getByRole('button',{name:'Batal',exact:true}).click()
  for(const kind of ['info','input']){
   await page.evaluate(async kind=>{const f=await import('/scripts/modal-actions-fixture.ts');if(kind==='info')void f.notifyDialog('Informasi QA','Tidak ada data yang diubah.');else void f.inputDialog('Isian QA','Nama contoh')},kind)
   const dialog=page.getByRole('alertdialog');await dialog.waitFor();results.push({width,theme,platform,kind,...await measure(dialog,width,kind),result:'PASS isolated dialog'});await dialog.getByRole('button',{name:kind==='info'?'Mengerti':'Batal',exact:true}).click()
  }
  await page.goto('http://localhost:5173/buat-nota');await page.locator('.service-choice').first().click();await page.getByRole('button',{name:'Bayar / Simpan',exact:true}).filter({visible:true}).last().click()
  const checkout=page.getByRole('dialog',{name:'Pembayaran',exact:true});await checkout.waitFor();await checkout.getByRole('textbox',{name:'Nama pelanggan',exact:true}).fill('QA Preview');await checkout.getByRole('button',{name:'Preview Nota',exact:true}).click()
  const preview=page.getByRole('dialog',{name:'Preview nota',exact:true});await preview.waitFor();results.push({width,theme,platform,kind:'builder-preview',...await measure(preview,width,'builder-preview'),result:'PASS actual browser UI'});await preview.getByRole('button',{name:'Tutup',exact:true}).click();await checkout.waitFor();await page.close()
 }
 await writeFile(folder+'/results.json',JSON.stringify(results,null,2));console.log('PASS '+results.length+' modal cases; buttons retained, compact grid, no mutation')
}finally{await browser.close()}
