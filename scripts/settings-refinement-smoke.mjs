const origin=process.env.NOTACOPY_QA_ORIGIN??'http://localhost:5173'
import {chromium} from 'playwright'
import assert from 'node:assert/strict'
import {mkdir} from 'node:fs/promises'
const browser=await chromium.launch({executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',headless:true})
await mkdir('artifacts/settings-refinement',{recursive:true})
try{
 for(const width of [320,399,768,1440]){
  const page=await browser.newPage({viewport:{width,height:900}}),errors=[]
  page.on('pageerror',e=>errors.push(e.message));page.setDefaultTimeout(12000)
  await page.goto(origin+'/pengaturan?bagian=appearance')
  await page.getByRole('switch',{name:'Tema gelap',exact:true}).waitFor()
  await page.getByRole('switch',{name:'Tema gelap',exact:true}).click()
  await page.waitForFunction(()=>document.documentElement.dataset.theme==='dark')
  await page.reload();await page.waitForFunction(()=>document.documentElement.dataset.theme==='dark')
  await page.screenshot({path:'artifacts/settings-refinement/theme-dark-'+width+'.png',fullPage:true})
  for(const route of ['/','/kalkulator','/buat-nota','/transaksi','/pesanan','/laporan','/pengaturan?bagian=profile','/pengaturan?bagian=services','/pengaturan?bagian=paper','/pengaturan?bagian=receipt','/pengaturan?bagian=printer','/pengaturan?bagian=about','/backup','/pembayaran','/layanan','/template','/pengaturan/profil','/lisensi','/pengaturan?bagian=customers','/pengaturan?bagian=license','/pengaturan?bagian=appearance']){
   await page.goto(origin+route);await page.waitForFunction(()=>document.documentElement.dataset.theme==='dark'&&!document.body.textContent.includes('Memuat data lokal?'))
   assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),width+' overflow '+route)
   if(route.includes('receipt')){assert.ok(await page.getByRole('textbox',{name:'Header nota',exact:true}).evaluate(e=>e.getBoundingClientRect().height<=44));assert.ok(await page.getByRole('textbox',{name:'Footer nota',exact:true}).evaluate(e=>e.getBoundingClientRect().height<=44))}
   if(route==='/buat-nota')assert.equal(await page.locator('.page-footer').count(),0,'Removed footer must not reserve space')
   if(route.includes('about'))await page.getByText(process.env.NOTACOPY_QA_EXPECTED_VERSION?new RegExp('Versi '+process.env.NOTACOPY_QA_EXPECTED_VERSION.replaceAll('.','\\.')):/Versi \d+\.\d+\.\d+/).waitFor()
   if(route==='/transaksi')await page.screenshot({path:'artifacts/settings-refinement/transactions-dark-'+width+'.png',fullPage:true})
  }
  await page.goto(origin+'/pengaturan?bagian=appearance');await page.getByRole('switch',{name:'Tema gelap',exact:true}).click();await page.waitForFunction(()=>document.documentElement.dataset.theme==='light')
  await page.reload();await page.waitForFunction(()=>document.documentElement.dataset.theme==='light')
  // Mount the actual local-history component with isolated sample props; no native storage calls.
  await page.evaluate(async()=>{
   const {createElement,createRoot,LocalBackupHistory}=await import('/scripts/settings-refinement-fixture.ts')
   const host=document.createElement('section');host.id='history-qa';host.className='backup-settings';host.style.cssText='padding:12px;width:100%;max-width:900px';document.getElementById('root').replaceChildren(host)
   window.__historyDeleted=[]
   createRoot(host).render(createElement(LocalBackupHistory,{busy:false,onDelete:item=>window.__historyDeleted.push(item.name),items:[{path:'isolated-1',name:'NotaCopy_2026-12-29_07-29-12-501.sqlite',bytes:328*1024,modifiedAtUnix:1798504152,automatic:false,safety:false,valid:true},{path:'isolated-2',name:'Nama-file-cadangan-lama-yang-lebih-panjang-untuk-memeriksa-layout.sqlite',bytes:296*1024,modifiedAtUnix:1798504152,automatic:false,safety:true,valid:false}]}))
  })
  await page.getByRole('button',{name:/Hapus backup NotaCopy/}).click();assert.equal(await page.evaluate(()=>window.__historyDeleted.length),1)
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1))
  const rows=await page.locator('.backup-history-row').evaluateAll(rows=>rows.map(r=>({height:r.getBoundingClientRect().height,button:r.querySelector('button').getBoundingClientRect().height})))
  assert.ok(rows.every(r=>r.height<170&&r.button>=32),JSON.stringify(rows))
  await page.screenshot({path:'artifacts/settings-refinement/local-history-'+width+'.png',fullPage:true})
  await page.evaluate(async()=>{
   const {createElement,createRoot,PreferenceSettingsPage,DemoContext,demoSettings}=await import('/scripts/settings-refinement-fixture.ts')
   window.__TAURI_INTERNALS__={invoke:async command=>{if(command==='list_windows_printers')return [{name:'Printer QA A4',isDefault:true},{name:'Printer QA Thermal',isDefault:false}];throw Error('Unexpected command '+command)}}
   const host=document.createElement('div');host.className='page-content';host.style.cssText='padding:12px;max-width:900px';document.getElementById('root').replaceChildren(host)
   createRoot(host).render(createElement(DemoContext.Provider,{value:{settings:structuredClone(demoSettings),native:true,updateSettings:async value=>{window.__printerSaved=value;return true}}},createElement(PreferenceSettingsPage,{category:'printer'})))
  })
  await page.getByRole('combobox',{name:'Metode cetak',exact:true}).click();await page.getByRole('option',{name:'Printer Windows',exact:true}).click()
  await page.getByRole('combobox',{name:'Printer terpasang di Windows',exact:true}).click();await page.getByRole('option',{name:'Printer QA Thermal',exact:true}).click()
  await page.getByRole('button',{name:'Simpan perubahan',exact:true}).click()
  assert.equal(await page.evaluate(()=>window.__printerSaved.preferences.printerName),'Printer QA Thermal');assert.equal(await page.evaluate(()=>window.__printerSaved.preferences.printerPreference),'Printer Windows')
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));await page.screenshot({path:'artifacts/settings-refinement/printer-preview-'+width+'.png',fullPage:true})
  assert.deepEqual(errors,[]);console.log('PASS settings/themes/routes/history/printer-ui',width,rows);await page.close()
 }
}finally{await browser.close()}
