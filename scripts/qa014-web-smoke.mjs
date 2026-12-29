import {chromium} from 'playwright'
import assert from 'node:assert/strict'
import {mkdir} from 'node:fs/promises'
const folder='artifacts/qa-0.1.4'
await mkdir(folder,{recursive:true})
const browser=await chromium.launch({executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',headless:true})
try{
 if(!process.env.QA014_HISTORY_ONLY)for(const width of [399,768,1440])for(const platform of ['Windows','Android']){
  const page=await browser.newPage({viewport:{width,height:1000}}),errors=[]
  page.setDefaultTimeout(12000);page.on('pageerror',e=>errors.push(e.message))
  await page.goto('http://localhost:5173/')
  await page.evaluate(async platform=>{
   const R=await import('/node_modules/.vite/deps/react.js'),D=await import('/node_modules/.vite/deps/react-dom_client.js')
   const React=R.default??R,createRoot=D.createRoot??D.default.createRoot
   const {NativeDriveBackupPanel}=await import('/src/features/settings/NativeDriveBackupPanel.tsx')
   let connected=false,email=null;const attempts=new Map()
   const status=async()=>({configured:true,connected,email})
   const adapter={status,connect:id=>new Promise((resolve,reject)=>attempts.set(id,{resolve,reject,cancelled:false})),cancelConnect:async id=>{const a=attempts.get(id);if(a)a.cancelled=true;return{cancelled:!!a}},disconnect:async()=>{connected=false},history:async()=>({deviceId:'qa',files:[]})}
   const schedule={config:{enabled:false,frequency:'daily',weekday:0,time:'21:00'},status:'disabled',attempts:0,blocked:false}
   const schedulerAdapter={status:async()=>schedule,save:async()=>schedule,tick:async()=>schedule,retry:async()=>schedule}
   document.getElementById('root').style.display='none';const node=document.createElement('main');node.id='qa014';node.style.cssText='padding:16px;max-width:1100px;margin:auto;min-height:100vh';document.body.append(node)
   createRoot(node).render(React.createElement(NativeDriveBackupPanel,{platform,adapter,schedulerAdapter}))
   window.__auth014={ids:()=>[...attempts.keys()],success:(id,address)=>{const a=attempts.get(id);if(!a.cancelled){connected=true;email=address}a.resolve({configured:true,connected:true,email:address})},error:(id,message)=>attempts.get(id).reject(Error(message))}
  },platform)
  const fixture=page.locator('#qa014'),connect=fixture.getByRole('button',{name:'Hubungkan Akun Google',exact:true}),cancel=fixture.getByRole('button',{name:'Batal menghubungkan',exact:true})
  await connect.click();await cancel.waitFor();assert.equal(await connect.isDisabled(),true)
  const first=(await page.evaluate(()=>window.__auth014.ids()))[0]
  await page.screenshot({path:`${folder}/oauth-${platform}-${width}.png`,fullPage:true})
  await cancel.click();await connect.waitFor({state:'visible'});await fixture.getByText('Penghubungan akun Google dibatalkan.',{exact:true}).waitFor()
  await connect.click();await cancel.waitFor();const second=(await page.evaluate(()=>window.__auth014.ids()))[1]
  await page.evaluate(id=>window.__auth014.success(id,'stale@example.test'),first)
  assert.equal(await fixture.getByText(/stale@example.test/).count(),0);await cancel.waitFor()
  await cancel.click();await connect.click();await cancel.waitFor()
  let ids=await page.evaluate(()=>window.__auth014.ids())
  await page.evaluate(id=>window.__auth014.error(id,'Google menolak akses (access_denied). Izin mungkin ditolak; periksa Test users jika masih Testing.'),ids.at(-1))
  await fixture.getByRole('alert').filter({hasText:'access_denied'}).waitFor();assert.equal(await cancel.count(),0)
  await connect.click();await cancel.waitFor();ids=await page.evaluate(()=>window.__auth014.ids())
  await page.evaluate(id=>window.__auth014.error(id,'Penghubungan belum selesai dalam 3 menit. Coba hubungkan kembali.'),ids.at(-1))
  await fixture.getByRole('alert').filter({hasText:'3 menit'}).waitFor();assert.equal(await cancel.count(),0)
  await connect.click();await cancel.waitFor();ids=await page.evaluate(()=>window.__auth014.ids())
  await page.evaluate(id=>window.__auth014.success(id,'akun-b@example.test'),ids.at(-1))
  await fixture.getByText(/Izin tersimpan.*akun-b@example.test/).waitFor();assert.equal(await cancel.count(),0)
  await page.evaluate(id=>window.__auth014.success(id,'old-b@example.test'),second)
  assert.equal(await fixture.getByText(/old-b@example.test/).count(),0)
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);assert.deepEqual(errors,[])
  await page.close();console.log(`PASS OAuth UI mock ${platform}/${width}: cancel/reconnect/stale callbacks/denial/timeout/one attempt`)
 }
 for(const width of [320,399,768,1024,1440]){
  const page=await browser.newPage({viewport:{width,height:1100}}),errors=[]
  page.setDefaultTimeout(12000);page.on('pageerror',e=>errors.push(e.message));await page.goto('http://localhost:5173/')
  await page.evaluate(async()=>{
   const R=await import('/node_modules/.vite/deps/react.js'),D=await import('/node_modules/.vite/deps/react-dom_client.js'),Router=await import('/scripts/qa014-router-fixture.ts')
   const React=R.default??R,createRoot=D.createRoot??D.default.createRoot
   const {InvoiceList}=await import('/src/features/invoice/InvoiceList.tsx'),{DemoContext}=await import('/src/state/demo-context.ts'),{demoSettings}=await import('/src/domain/defaultSettings.ts')
   const {total,paid,debt}=await import('/src/domain/calculations.ts'),{rupiah}=await import('/src/lib/format.ts')
   const notes=['unpaid','dp','paid','draft'].map((kind,i)=>({id:kind==='draft'?'request-draft':`QA-${kind}`,draft:kind==='draft',draftNumber:kind==='draft'?'DRF-000123':undefined,customer:kind==='dp'?'PelangganDenganNamaSangatPanjangTanpaSpasiUntukMengujiLayout':'Pelanggan '+kind,date:'2026-12-29T08:00:00Z',status:'Menunggu',items:[{id:'item-'+i,name:'Fotokopi A4',paperSize:'A4',quantity:4,price:250}],discount:0,payments:i===1?[{id:'dp',amount:400,method:'Tunai',date:'2026-12-29'}]:i===2?[{id:'paid',amount:1000,method:'Tunai',date:'2026-12-29'}]:[],history:[]}))
   function Harness(){const [transactions,setTransactions]=React.useState(notes);window.__transactions014=()=>structuredClone(transactions)
    const save=async t=>{setTransactions(current=>current.map(old=>old.id===t.id?t:old));return true}
    const value={transactions,settings:demoSettings,native:false,customers:[],services:[],paperSizes:[],save,saveAndGet:async()=>null,removeDraft:async()=>true,reportError:()=>{}}
    return React.createElement(Router.BrowserRouter,null,React.createElement(DemoContext.Provider,{value},React.createElement(InvoiceList)))
   }
   window.__expected014=notes.map(t=>({id:t.id,total:rupiah(total(t)),paid:rupiah(paid(t)),debt:rupiah(debt(t))}))
   window.__prints014=0;window.print=()=>{window.__prints014++}
   document.getElementById('root').style.display='none';const node=document.createElement('main');node.id='qa014';node.style.cssText='padding:12px;max-width:1200px;margin:auto;min-height:100vh';document.body.append(node);createRoot(node).render(React.createElement(Harness))
  })
  const fixture=page.locator('#qa014');await fixture.getByRole('heading',{name:'Daftar Transaksi',exact:true}).waitFor().catch(error=>{console.error(errors);throw error})
  const before=await page.evaluate(()=>window.__transactions014()),expected=await page.evaluate(()=>window.__expected014)
  for(const t of expected){const row=fixture.locator(`tr[data-transaction-id="${t.id}"]`);await row.waitFor();assert.equal(await row.locator('[data-label="Total"]').innerText(),t.total);assert.equal(await row.locator('[data-label="Dibayar"]').innerText(),t.paid);assert.equal(await row.locator('[data-label="Sisa"]').innerText(),t.debt)}
  const unpaid=fixture.locator('tr[data-transaction-id="QA-unpaid"]'),partial=fixture.locator('tr[data-transaction-id="QA-dp"]'),settled=fixture.locator('tr[data-transaction-id="QA-paid"]')
  assert.equal(await unpaid.getByRole('button',{name:'Bayar',exact:true}).count(),1);assert.equal(await settled.getByRole('button',{name:'Bayar',exact:true}).count(),0)
  assert.match(await fixture.locator('tr[data-transaction-id="request-draft"] .customer-name').innerText(),/^DRF-/)
  await page.screenshot({path:`${folder}/transaksi-${width}.png`,fullPage:true})
  await unpaid.getByRole('button',{name:/Tindakan/}).click()
  for(const label of ['Edit nota','Cetak ulang nota','Sematkan','Duplikat nota','Batalkan transaksi','Hapus transaksi'])await page.getByRole('menuitem',{name:label,exact:true}).waitFor()
  await page.keyboard.press('Escape')
  await unpaid.getByRole('button',{name:'Detail',exact:true}).click();await fixture.getByRole('dialog',{name:'Detail nota',exact:true}).waitFor();await fixture.getByRole('button',{name:'Tutup detail',exact:true}).click()
  await settled.getByRole('button',{name:'Cetak',exact:true}).click();await fixture.getByRole('dialog',{name:'Detail nota',exact:true}).waitFor();await page.waitForFunction(()=>window.__prints014===1);await fixture.getByRole('button',{name:'Tutup detail',exact:true}).click()
  await partial.getByRole('button',{name:'Bayar',exact:true}).click();const modal=fixture.getByRole('dialog',{name:'Catat pembayaran',exact:true});await modal.waitFor();assert.equal(await modal.getByLabel('Jumlah (Rupiah)',{exact:true}).inputValue(),'600');await modal.getByRole('button',{name:'Batal',exact:true}).click();await fixture.getByRole('button',{name:'Tutup',exact:true}).click()
  await fixture.locator('summary').filter({hasText:'Cari dan filter nota'}).click();await fixture.getByRole('textbox',{name:'Cari nomor nota atau pelanggan',exact:true}).fill('DRF-000123');assert.equal(await fixture.locator('tr.transaction-row').count(),1);await fixture.getByRole('textbox',{name:'Cari nomor nota atau pelanggan',exact:true}).fill('')
  await fixture.getByRole('combobox',{name:'Status pembayaran',exact:true}).click();await page.getByRole('option',{name:'Lunas',exact:true}).click();assert.equal(await fixture.locator('tr.transaction-row').count(),1);await settled.waitFor()
  await fixture.getByRole('combobox',{name:'Status pembayaran',exact:true}).click();await page.getByRole('option',{name:'Semua',exact:true}).click()
  assert.deepEqual(await page.evaluate(()=>window.__transactions014()),before,'Melihat detail/cetak/batal bayar/cari tidak boleh mengubah nilai atau riwayat')
  await partial.getByRole('button',{name:'Bayar',exact:true}).click();await modal.waitFor();await modal.getByLabel('Jumlah (Rupiah)',{exact:true}).fill('200');await modal.getByRole('button',{name:'Simpan',exact:true}).click();await modal.waitFor({state:'hidden'})
  const saved=(await page.evaluate(()=>window.__transactions014())).find(t=>t.id==='QA-dp')
  assert.equal(saved.payments.length,2);assert.deepEqual(saved.payments[0],before.find(t=>t.id==='QA-dp').payments[0]);assert.equal(saved.payments[1].amount,200);assert.equal(saved.history.length,1)
  await fixture.getByRole('button',{name:'Tutup',exact:true}).click();assert.match(await partial.locator('[data-label="Sisa"]').innerText(),/400/)
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false)
  assert.deepEqual(await fixture.locator('.transaction-money').evaluateAll(cells=>cells.filter(e=>e.scrollWidth>e.clientWidth+1).map(e=>e.textContent)),[])
  assert.deepEqual(errors,[]);await page.close();console.log(`PASS Riwayat ${width}: uang/status/DRF/detail/print/existing payment/actions/search/immutable history/containment`)
 }
 for(const width of [399,1440]){
  const page=await browser.newPage({viewport:{width,height:1000}})
  await page.goto('http://localhost:5173/');await page.getByRole('link',{name:'Transaksi',exact:true}).filter({visible:true}).first().click();await page.getByRole('heading',{name:'Daftar Transaksi',exact:true}).waitFor()
  await page.screenshot({path:`${folder}/preview-${width===399?'android':'windows'}-${width}.png`,fullPage:width!==399})
  console.log(`PREVIEW ${width}: ${page.url()}`);await page.close()
 }
}finally{await browser.close()}
