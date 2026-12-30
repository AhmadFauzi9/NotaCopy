import {chromium} from 'playwright'
import assert from 'node:assert/strict'
import {writeFile} from 'node:fs/promises'
import {inspectActions} from './action-audit-inspect.mjs'
const folder='artifacts/action-system-v3',results=[]
const browser=await chromium.launch({executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',headless:true})
try{for(const width of [320,399,768,1440])for(const theme of ['light','dark']){
 const page=await browser.newPage({viewport:{width,height:1000},hasTouch:width<1024,userAgent:width<1024?'Mozilla/5.0 (Linux; Android 14) AppleWebKit/537.36 Chrome/134 Mobile Safari/537.36':undefined});page.setDefaultTimeout(18000)
 await page.goto('http://localhost:5173/transaksi');await page.locator('.invoice-link').first().waitFor()
 await page.evaluate(async({width,theme})=>{
  const f=await import('/scripts/action-system-v3-fixture.ts'),h=f.createElement,repo=new f.MockTransactionRepository(),base=repo.list().find(t=>!t.draft)
  const make=(id,amount)=>({...structuredClone(base),id,customer:id,draft:false,status:'Menunggu',deletedAt:undefined,discount:0,items:[{...base.items[0],quantity:1,price:100000,calculation:undefined,discount:0}],history:[],payments:amount?[{id:'p-'+id,amount,method:'Tunai',date:base.date}]:[]})
  const ts=[make('DOC-DP',30000),make('DOC-PAID',100000),make('DOC-UNPAID',0),{...make('DOC-CANCEL',0),status:'Dibatalkan'},{...make('DOC-DRAFT',0),draft:true}]
  window.__operations=0;window.__print=0;window.__nativePdf=null;window.__shared=null;window.print=()=>window.__print++
  window.NotaCopyPrinting={requestPrint:()=>window.__print++,sharePdf:(encoded,name)=>window.__shared={prefix:atob(encoded).slice(0,8),name}}
  window.__TAURI_INTERNALS__={invoke:async(command,args)=>{
   if(command==='plugin:dialog|save')return 'qa-document.pdf'
   if(command==='exported_file_exists')return false
   if(command==='save_pdf_file'){window.__nativePdf={prefix:String.fromCharCode(...args.bytes.slice(0,8)),path:args.path};return}
   throw Error('Unexpected native adapter command '+command)
  }}
  document.getElementById('root').style.display='none';const host=document.createElement('div');host.id='doc-qa';document.body.append(host)
  const value={transactions:ts,...new f.MockCatalogRepository().list(),customers:[],settings:{...f.demoSettings,preferences:{...f.demoSettings.preferences,appearance:theme==='dark'?'Gelap':'Terang'}},native:width<1024,loading:false,error:'',refresh:async()=>true,reportError:()=>{},save:async()=>{window.__operations++;return false},saveAndGet:async()=>{window.__operations++;return null},addPayment:async()=>{window.__operations++;return false}}
  const routes=h(f.Routes,null,h(f.Route,{element:h(f.AppShell)},h(f.Route,{path:'/buat-nota',element:h(f.InvoiceBuilder)}),h(f.Route,{path:'*',element:h(f.InvoiceList)})))
  f.createRoot(host).render(h('div',null,h(f.BrowserRouter,null,h(f.DemoContext.Provider,{value},routes)),h(f.AppDialogHost)))
 },{width,theme})
 const root=page.locator('#doc-qa');await root.getByRole('button',{name:'Detail nota DOC-DP',exact:true}).waitFor()
 const row=id=>root.locator(`tr[data-transaction-id="${id}"]`)
 const menu=async id=>{console.log('MENU '+width+'/'+theme+'/'+id);await row(id).locator('.transaction-menu-trigger').click();const panel=page.getByRole('menu',{name:'Tindakan nota'});await panel.waitFor();return panel}
 for(const id of ['DOC-DP','DOC-PAID','DOC-UNPAID','DOC-CANCEL','DOC-DRAFT']){
  const paid=id==='DOC-PAID'
  assert.equal(await row(id).getByRole('button',{name:`Cetak nota ${id}`,exact:true}).count(),paid?1:0)
  const actions=await menu(id),labels=await actions.getByRole('menuitem').allTextContents();assert.equal(new Set(labels).size,labels.length)
  assert.equal(labels.includes('Cetak ulang nota'),!paid&&id!=='DOC-DRAFT');assert.equal(labels.includes('Lihat detail'),false)
  assert.ok(labels.includes('Simpan PDF'));assert.equal(labels.includes('Bagikan PDF'),width<1024)
  assert.equal(labels.includes('Edit nota'),['DOC-DP','DOC-UNPAID'].includes(id));assert.equal(labels.includes('Lanjutkan draft'),id==='DOC-DRAFT')
  const audit=await page.evaluate(inspectActions);for(const a of audit.filter(a=>a.tag==='BUTTON'&&a.classes.includes('danger'))){assert.equal(a.transparent,false);assert.ok(a.textContrast>=4.5)}
  await page.keyboard.press('Escape')
 }
 // Cetak langsung tidak membuka Detail Nota dan tidak menggandakan permintaan.
 await row('DOC-PAID').getByRole('button',{name:'Cetak nota DOC-PAID',exact:true}).click();await page.getByRole('dialog',{name:'Cetak nota',exact:true}).waitFor();await page.waitForFunction(()=>window.__print===1);assert.equal(await page.getByRole('dialog',{name:'Detail nota',exact:true}).count(),0);await page.getByRole('button',{name:'Tutup',exact:true}).click()
 await(await menu('DOC-UNPAID')).getByRole('menuitem',{name:'Cetak ulang nota',exact:true}).click();await page.waitForFunction(()=>window.__print===2);await page.getByRole('button',{name:'Tutup',exact:true}).click()
 // PDF asli dihasilkan; native di sini hanyalah adapter, bukan perangkat.
 if(width<1024){await(await menu('DOC-DP')).getByRole('menuitem',{name:'Simpan PDF',exact:true}).click();await page.waitForFunction(()=>window.__nativePdf);assert.match(await page.evaluate(()=>window.__nativePdf.prefix),/^%PDF-/)}
 else{const download=page.waitForEvent('download');await(await menu('DOC-DP')).getByRole('menuitem',{name:'Simpan PDF',exact:true}).click();assert.equal((await download).suggestedFilename(),'DOC-DP.pdf')}
 if(width<1024){await(await menu('DOC-DP')).getByRole('menuitem',{name:'Bagikan PDF',exact:true}).click();await page.waitForFunction(()=>window.__shared);assert.equal(await page.evaluate(()=>window.__shared.name),'DOC-DP.pdf');assert.match(await page.evaluate(()=>window.__shared.prefix),/^%PDF-/)}
 await root.getByRole('button',{name:'Detail nota DOC-DP',exact:true}).click();const detail=page.getByRole('dialog',{name:'Detail nota',exact:true});assert.equal(await detail.getByRole('button',{name:/PDF|Cetak|Edit|Bagikan|Duplikat|Hapus|Batalkan/}).count(),0);await detail.locator('.payment-history-readonly summary').click();assert.match(await detail.innerText(),/30.000/);assert.equal(await detail.getByRole('button',{name:/Batalkan/}).count(),0);await page.keyboard.press('Escape')
 await(await menu('DOC-DP')).getByRole('menuitem',{name:'Edit nota',exact:true}).click();await page.getByRole('button',{name:'Tinjau perubahan',exact:true}).filter({visible:true}).first().click();const checkout=page.getByRole('dialog',{name:'Pembayaran',exact:true});await checkout.waitFor();assert.equal(await checkout.getByRole('button',{name:/PDF|Cetak|Preview|Riwayat|Bagikan|Bayar|Duplikat/}).count(),0);assert.equal(await checkout.getByRole('button',{name:'Simpan perubahan',exact:true}).count(),1)
 assert.equal(await page.evaluate(()=>window.__operations),0)
 await page.screenshot({path:`${folder}/edit-${theme}-${width}.png`});results.push({width,theme,result:'PASS browser documents/edit; native adapter only'});await page.close();console.log('PASS documents '+width+'/'+theme)
}await writeFile(folder+'/documents.json',JSON.stringify(results,null,2));console.log('PASS '+results.length+' document/edit cases')}finally{await browser.close()}
