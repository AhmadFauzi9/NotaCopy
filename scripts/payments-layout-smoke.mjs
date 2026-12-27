import assert from 'node:assert/strict'
import fs from 'node:fs/promises'
import path from 'node:path'
import {execFileSync} from 'node:child_process'
import {chromium} from 'playwright'
const native=!!process.env.NOTACOPY_CDP,platform=native?process.env.NOTACOPY_PLATFORM||'windows':'browser'
const folder=process.env.NOTACOPY_PROOF_DIR||'docs/testing/payments-recap'
await fs.mkdir(folder,{recursive:true})
const browser=native?await chromium.connectOverCDP(process.env.NOTACOPY_CDP):await chromium.launch({executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',headless:true})
let metrics
try{
 const page=native?browser.contexts()[0].pages()[0]:await browser.newPage({viewport:{width:1366,height:950}})
 const errors=[];page.on('pageerror',e=>errors.push(e.message))
 const invoke=(name,args)=>page.evaluate(({name,args})=>window.__TAURI_INTERNALS__.invoke(name,args),{name,args})
 const click=locator=>locator.evaluate(e=>e.click())
 let before
 if(native){assert.match(await invoke('plugin:path|resolve_directory',{directory:13}),/id\.notacopy\.(app\.goal04qa|lifecycleqa)(?:[\\/]|$)/);assert.ok(await invoke('load_invoice_session')===null,'Jangan meninggalkan sesi pengguna aktif untuk uji layout');before=await invoke('load_transactions');const asset=(await fs.readFile('dist/index.html','utf8')).match(/src="([^"]+\.js)"/)[1];assert.ok(await page.evaluate(asset=>[...document.scripts].some(s=>new URL(s.src).pathname===asset),asset));metrics=await page.context().newCDPSession(page)}
 const base=native?new URL(page.url()).origin:process.env.NOTACOPY_URL||'http://127.0.0.1:5233'
 const go=async route=>{if(page.url()==='about:blank')await page.goto(base+route);else await page.evaluate(route=>{history.pushState(null,'',route);dispatchEvent(new PopStateEvent('popstate'))},route);await page.locator('.page-heading h1').first().waitFor();await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))))}
 const shot=async file=>{if(platform==='android')await fs.writeFile(file,execFileSync(path.join(process.env.LOCALAPPDATA,'Android/Sdk/platform-tools/adb.exe'),['exec-out','screencap','-p'],{maxBuffer:16*1024*1024,windowsHide:true}));else await page.screenshot({path:file,fullPage:false})}
 const money=text=>Number(text.replace(/\D/g,''))
 await go('/pembayaran')
 await page.getByRole('heading',{name:'Rekap piutang',exact:true}).waitFor()
 const cards=page.locator('.receivable-card')
 assert.ok(await cards.count()>0,'Fixture harus memiliki piutang')
 assert.equal(await page.getByRole('heading',{name:'Nota dan riwayat pembayaran',exact:true}).count(),0)
 assert.equal(await page.locator('.payments-panel').count(),1)
 const search=page.getByLabel('Cari pelanggan atau nomor nota',{exact:true})
 assert.equal(await page.locator('[aria-labelledby="receivables-heading"]').getByLabel('Cari pelanggan atau nomor nota',{exact:true}).count(),1)
 const summary=await page.locator('.payments-summary strong').allTextContents()
 assert.equal(money(summary[0]),(await cards.locator('[data-receivable-amount]').allTextContents()).reduce((a,v)=>a+money(v),0))
 const count=await cards.count(),sizes=[]
 for(const width of[1366,1024,768,399,320]){
  if(native)await metrics.send('Emulation.setDeviceMetricsOverride',{width,height:900,deviceScaleFactor:1,mobile:width<=760});else await page.setViewportSize({width,height:900})
  await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))))
  await page.waitForFunction(()=>document.documentElement.scrollWidth<=innerWidth+1)
  assert.equal(await page.locator('.receivables-table thead').isVisible(),width>760,'Desktop memakai tabel; ponsel memakai kartu')
  const card=cards.first();await card.scrollIntoViewIfNeeded();await click(card.locator('.transaction-menu-trigger'))
  const menu=page.getByRole('menu',{name:'Tindakan nota',exact:true});await menu.waitFor()
  const bounds=await menu.evaluate(e=>{const r=e.getBoundingClientRect(),n=document.querySelector('.bottom-nav').getBoundingClientRect();return{left:r.left,right:r.right,bottom:r.bottom,width:innerWidth,limit:n.height?n.top:innerHeight}})
  assert.ok(bounds.left>=0&&bounds.right<=bounds.width+1&&bounds.bottom<=bounds.limit+1)
  assert.equal(await menu.getByRole('menuitem',{name:'Lihat detail',exact:true}).count(),1)
  await click(menu.getByRole('menuitem',{name:'Catat pembayaran',exact:true}))
  const picker=page.getByRole('dialog',{name:'Pilih nota untuk dibayar',exact:true})
  if(await picker.count())await click(picker.getByRole('button',{name:'Catat pembayaran',exact:true}).first())
  const dialog=page.getByRole('dialog',{name:'Catat pembayaran',exact:true});await dialog.waitFor()
  await dialog.getByLabel('Jumlah (Rupiah)',{exact:true}).fill('0');assert.equal(await dialog.getByRole('button',{name:'Simpan pembayaran',exact:true}).isDisabled(),true)
  await dialog.getByLabel('Jumlah (Rupiah)',{exact:true}).fill('1');assert.equal(await dialog.getByRole('button',{name:'Simpan pembayaran',exact:true}).isDisabled(),false)
  const d=await dialog.evaluate(e=>{const r=e.getBoundingClientRect();return{left:r.left,right:r.right,width:innerWidth,overflow:e.scrollWidth-e.clientWidth}});assert.ok(d.left>=0&&d.right<=d.width+1&&d.overflow<=1)
  await click(dialog.getByRole('button',{name:'Batal',exact:true}));if(await picker.count())await click(picker.getByRole('button',{name:'Tutup',exact:true}))
  await page.evaluate(()=>scrollTo(0,0));await shot(folder+'/'+platform+'-'+width+'.png')
  await card.scrollIntoViewIfNeeded();await click(card.locator('.transaction-menu-trigger'));await page.getByRole('menu',{name:'Tindakan nota',exact:true}).waitFor();await shot(folder+'/'+platform+'-menu-'+width+'.png');await page.keyboard.press('Escape')
  sizes.push({width,noOverflow:true,kebabInBounds:true,paymentValidation:true})
 }
 await click(cards.first().locator('.transaction-menu-trigger'));await click(page.getByRole('menuitem',{name:'Lihat detail',exact:true}))
 const chooser=page.getByRole('dialog',{name:'Detail piutang',exact:true});if(await chooser.count())await click(chooser.getByRole('button',{name:'Lihat detail',exact:true}).first())
 await page.getByRole('dialog',{name:'Detail nota',exact:true}).waitFor();assert.equal(await page.locator('.receipt-preview-body .receipt-print-root').count(),1)
 await click(page.getByRole('button',{name:'Tutup detail',exact:true}));if(await chooser.count())await click(chooser.getByRole('button',{name:'Tutup',exact:true}))
 await search.fill('TIDAK-ADA-NOTA-QA-987654321');await page.getByRole('heading',{name:'Rekap tidak ditemukan',exact:true}).waitFor();assert.equal(await cards.count(),0)
 assert.deepEqual(await page.locator('.payments-summary strong').allTextContents(),summary)
 await search.fill('');assert.equal(await cards.count(),count)
 await page.getByLabel('Tampilkan',{exact:true}).selectOption('all');assert.ok(await cards.count()>=count)
 let paymentRegression='Read-only native; mutation tested in isolated browser'
 if(!native||process.env.NOTACOPY_PAYMENT_MUTATION==='1'){
  // One anonymous fixture: record DP, cancel, settle, and read full history.
  await go('/transaksi');await page.getByRole('tab',{name:'Semua nota',exact:true}).evaluate(e=>e.click());const oldIds=await page.locator('.invoice-link').evaluateAll(es=>es.map(e=>e.dataset.transactionId))
  await go('/buat-nota');await click(page.locator('.service-choice').first());await click(page.getByRole('button',{name:'Bayar / Simpan',exact:true}).filter({visible:true}));await click(page.getByRole('button',{name:'Simpan tanpa Cetak',exact:true}));await page.waitForURL('**/transaksi')
  await page.locator('.invoice-link').first().waitFor();const id=(await page.locator('.invoice-link').evaluateAll(es=>es.map(e=>e.dataset.transactionId))).find(id=>!oldIds.includes(id));assert.ok(id)
  await go('/pembayaran');await search.fill(id);const card=cards.first();await card.waitFor()
  const bill=money(await card.locator('[data-receivable-amount]').innerText());assert.ok(bill>1)
  const action=async name=>{await click(card.locator('.transaction-menu-trigger'));await click(page.getByRole('menuitem',{name,exact:true}))}
  await action('Catat pembayaran');let dialog=page.getByRole('dialog',{name:'Catat pembayaran',exact:true});await dialog.getByLabel('Jumlah (Rupiah)',{exact:true}).fill('1');await dialog.getByRole('button',{name:'Simpan pembayaran',exact:true}).evaluate(e=>{e.click();e.click()});await dialog.waitFor({state:'detached'});assert.equal(money(await card.locator('[data-receivable-amount]').innerText()),bill-1)
  await action('Riwayat pembayaran');const history=page.getByRole('dialog',{name:'Riwayat pembayaran',exact:true});await history.waitFor();assert.equal(await history.locator('.payment-history').count(),1)
  await click(history.locator('.payment-history button'));await click(page.getByRole('button',{name:'Konfirmasi pembatalan',exact:true}));await history.locator('.payment-history.is-cancelled').waitFor();await click(history.getByRole('button',{name:'Tutup',exact:true}));assert.equal(money(await card.locator('[data-receivable-amount]').innerText()),bill)
  await action('Catat pembayaran');dialog=page.getByRole('dialog',{name:'Catat pembayaran',exact:true});await click(dialog.getByRole('button',{name:'Simpan pembayaran',exact:true}));await dialog.waitFor({state:'detached'});assert.equal(await cards.count(),0)
  await page.getByLabel('Tampilkan',{exact:true}).selectOption('all');await card.waitFor();await action('Riwayat pembayaran');await history.waitFor();assert.equal(await history.locator('.payment-history').count(),2);assert.match(await history.innerText(),/Lunas/);await click(history.getByRole('button',{name:'Tutup',exact:true}));assert.deepEqual(await page.locator('.payments-summary strong').allTextContents(),summary)
  paymentRegression=true
  if(native){
   await action('Riwayat pembayaran');await history.waitFor();await click(history.locator('.payment-history:not(.is-cancelled) button'));await click(page.getByRole('button',{name:'Konfirmasi pembatalan',exact:true}));await history.locator('.payment-history.is-cancelled').first().waitFor();await click(history.getByRole('button',{name:'Tutup',exact:true}))
   await go('/transaksi');await click(page.getByRole('tab',{name:'Semua nota',exact:true}));const row=page.locator('.transaction-row[data-transaction-id="'+id+'"]')
   await click(row.locator('.transaction-menu-trigger'));await click(page.getByRole('menuitem',{name:'Hapus transaksi',exact:true}));await click(page.getByRole('dialog',{name:'Hapus transaksi',exact:true}).getByRole('button',{name:'Hapus transaksi',exact:true}));await row.waitFor({state:'detached'});await click(page.getByRole('tab',{name:'Tempat Sampah',exact:true}));await click(row.locator('.transaction-menu-trigger'));await click(page.getByRole('menuitem',{name:'Hapus permanen',exact:true}));await click(page.getByRole('button',{name:'Lanjutkan',exact:true}));await page.getByLabel('Ketik nomor nota untuk menghapus permanen').fill(id);await click(page.getByRole('dialog',{name:'Hapus permanen',exact:true}).getByRole('button',{name:'Hapus permanen',exact:true}));await row.waitFor({state:'detached'})
  }else{
  const ids=[]
  for(let at=0;at<2;at++){
   await go('/transaksi');await page.getByRole('tab',{name:'Semua nota',exact:true}).evaluate(e=>e.click());const previous=await page.locator('.invoice-link').evaluateAll(es=>es.map(e=>e.dataset.transactionId))
   await go('/buat-nota');await click(page.locator('.service-choice').first());await click(page.getByRole('button',{name:'Bayar / Simpan',exact:true}).filter({visible:true}))
   await page.getByLabel('Nama pelanggan',{exact:true}).fill('SD Contoh');await click(page.locator('.customer-suggestions button').filter({has:page.locator('strong',{hasText:'SD Contoh'})}))
   await click(page.getByRole('button',{name:'Simpan tanpa Cetak',exact:true}));await page.waitForURL('**/transaksi');await page.locator('.invoice-link').first().waitFor();ids.push((await page.locator('.invoice-link').evaluateAll(es=>es.map(e=>e.dataset.transactionId))).find(id=>!previous.includes(id)))
  }
  assert.ok(ids.every(Boolean));await go('/pembayaran');await search.fill('SD Contoh');assert.equal(await cards.count(),1,'Customer ID sama harus satu rekap')
  const grouped=cards.first(),groupDebt=money(await grouped.locator('[data-receivable-amount]').innerText())
  await click(grouped.locator('.transaction-menu-trigger'));await click(page.getByRole('menuitem',{name:'Catat pembayaran',exact:true}))
  const picker=page.getByRole('dialog',{name:'Pilih nota untuk dibayar',exact:true});await picker.waitFor();assert.equal(await picker.locator('.payment-note').count(),2)
  const chosen=await picker.locator('.payment-note').first().getAttribute('data-payment-transaction-id');await click(picker.getByRole('button',{name:'Catat pembayaran',exact:true}).first())
  const pay=page.getByRole('dialog',{name:'Catat pembayaran',exact:true});assert.match(await pay.innerText(),new RegExp(chosen));await pay.getByLabel('Jumlah (Rupiah)',{exact:true}).fill('1');await click(pay.getByRole('button',{name:'Simpan pembayaran',exact:true}));await pay.waitFor({state:'detached'})
  const histories=page.getByRole('dialog',{name:'Riwayat pembayaran',exact:true});await histories.waitFor();assert.equal(await histories.locator('.payment-history').count(),1);assert.equal(await histories.locator('[data-payment-transaction-id="'+chosen+'"] .payment-history').count(),1,'Pembayaran hanya untuk nota terpilih')
  await click(histories.getByRole('button',{name:'Tutup',exact:true}));assert.equal(money(await grouped.locator('[data-receivable-amount]').innerText()),groupDebt-1)
  await click(grouped.locator('.transaction-menu-trigger'));await click(page.getByRole('menuitem',{name:'Batalkan pembayaran',exact:true}));await click(page.getByRole('button',{name:'Konfirmasi pembatalan',exact:true}));assert.equal(money(await grouped.locator('[data-receivable-amount]').innerText()),groupDebt)
  }
 }
 if(native)assert.deepEqual(await invoke('load_transactions'),before)
 assert.deepEqual(errors,[])
 await fs.writeFile(folder+'/'+platform+'-result.json',JSON.stringify({sizes,singleRecapPanel:true,searchInRecap:true,groupSummaryMatches:true,detail:true,historyAccessible:true,searchDoesNotChangeTotals:true,dpCancelSettlement:paymentRegression,native,nativeDataUnchanged:native?true:null},null,2))
 console.log('PASS pembayaran/rekap '+platform+': menu, detail, pencarian, validasi, histori dan nominal konsisten')
}finally{if(metrics)await metrics.send('Emulation.clearDeviceMetricsOverride');await browser.close()}
