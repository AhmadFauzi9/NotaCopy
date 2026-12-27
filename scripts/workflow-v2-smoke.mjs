import assert from 'node:assert/strict'
import fs from 'node:fs/promises'
import {execFileSync} from 'node:child_process'
import path from 'node:path'
import {chromium} from 'playwright'
const native=!!process.env.NOTACOPY_CDP, platform=native?process.env.NOTACOPY_PLATFORM||'native':'browser'
const folder=process.env.NOTACOPY_PROOF_DIR||'docs/testing/workflow-v2'
await fs.mkdir(folder,{recursive:true})
const browser=native?await chromium.connectOverCDP(process.env.NOTACOPY_CDP):await chromium.launch({executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',headless:true})
let metrics
try{
 const page=native?browser.contexts()[0].pages()[0]:await browser.newPage({viewport:{width:399,height:844}})
 page.setDefaultTimeout(12000)
 page.on('dialog',d=>d.accept())
 const errors=[];page.on('pageerror',e=>errors.push(e.message))
 const invoke=(name,args)=>page.evaluate(({name,args})=>window.__TAURI_INTERNALS__.invoke(name,args),{name,args})
 const screenshot=async file=>{if(platform==='android')await fs.writeFile(file,execFileSync(path.join(process.env.LOCALAPPDATA,'Android/Sdk/platform-tools/adb.exe'),['exec-out','screencap','-p'],{windowsHide:true,maxBuffer:16*1024*1024}));else await page.screenshot({path:file})}
 let before
 if(native){assert.match(await invoke('plugin:path|resolve_directory',{directory:13}),/id\.notacopy\.(app\.goal04qa|lifecycleqa)(?:[\\/]|$)/);before=await invoke('load_transactions');if(!process.argv.includes('--before'))assert.ok(await invoke('load_invoice_session')===null,'Ada sesi aktif; pengujian fixture tidak dijalankan agar input pengguna tetap aman.')}
 if(native&&!process.argv.includes('--before')){const asset=(await fs.readFile('dist/index.html','utf8')).match(/src="([^"]+\.js)"/)?.[1];assert.ok(asset);assert.ok(await page.evaluate(asset=>[...document.scripts].some(s=>new URL(s.src).pathname===asset),asset),'Executable/APK harus memuat asset final yang sama dengan dist')}
 if(process.argv.includes('--before')){
   await screenshot(`${folder}/${platform}-before.png`)
   await fs.writeFile(`${folder}/${platform}-before.json`,JSON.stringify({transactions:before,catalog:await invoke('load_catalog'),settings:await invoke('load_settings'),session:await invoke('load_invoice_session')},null,2))
   console.log('PASS saved read-only QA baseline '+platform)
 }else{
 if(native){metrics=await page.context().newCDPSession(page);await metrics.send('Emulation.setDeviceMetricsOverride',{width:399,height:844,deviceScaleFactor:1,mobile:true})}
 const base=native?new URL(page.url()).origin:process.env.NOTACOPY_URL||'http://127.0.0.1:5233'
 const click=async locator=>locator.evaluate(e=>e.click())
 const go=async route=>{if(page.url()==='about:blank')await page.goto(base+route);else await page.evaluate(route=>{history.pushState(null,'',route);dispatchEvent(new PopStateEvent('popstate'))},route);await page.locator('.page-heading h1').first().waitFor();if(route==='/buat-nota')await page.getByRole('heading',{name:/^(Buat Nota|Lanjutkan draft|Ubah nota)$/}).waitFor();else if(route==='/transaksi')await page.getByRole('heading',{name:'Daftar Transaksi',exact:true}).waitFor();await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))))}
 const clear=async()=>{await click(page.getByRole('link',{name:'Daftar nota',exact:true}));const modal=page.getByRole('alertdialog',{name:'Buang perubahan nota?',exact:true});if(await modal.count())await click(modal.getByRole('button',{name:'Buang perubahan',exact:true}));await page.waitForURL('**/transaksi')}
 const smart=async()=>{await go('/buat-nota');const b=page.getByRole('button',{name:'Smart Input',exact:true});await b.waitFor();if(await b.getAttribute('aria-pressed')!=='true')await click(b);await page.getByRole('textbox',{name:'Pesan transaksi',exact:true}).waitFor()}
 const send=async text=>{await page.getByRole('textbox',{name:'Pesan transaksi',exact:true}).fill(text);await click(page.getByRole('button',{name:'Kirim',exact:true}))}
 const form=page.getByRole('form',{name:'Lengkapi layanan'})
 const confirmProposal=async()=>{await click(form.getByRole('button',{name:'Gunakan item',exact:true}))}
 const count=async n=>{await page.waitForFunction(n=>document.querySelectorAll('.invoice-item').length===n,n)}
 const checkout=async()=>{await send('simpan');await page.getByRole('dialog',{name:'Pembayaran',exact:true}).waitFor()}
 const purge=async id=>{
  const row=page.locator(`.transaction-row[data-transaction-id="${id}"]`)
  await click(row.locator('.transaction-menu-trigger'));await click(page.getByRole('menuitem',{name:'Hapus transaksi',exact:true}))
  await click(page.getByRole('dialog',{name:'Hapus transaksi',exact:true}).getByRole('button',{name:'Hapus transaksi',exact:true}));await row.waitFor({state:'detached'})
  await click(page.getByRole('tab',{name:'Tempat Sampah',exact:true}));await click(row.locator('.transaction-menu-trigger'))
  await click(page.getByRole('menuitem',{name:'Hapus permanen',exact:true}));await click(page.getByRole('button',{name:'Lanjutkan',exact:true}));await page.getByLabel('Ketik nomor nota untuk menghapus permanen').fill(id)
  await click(page.getByRole('dialog',{name:'Hapus permanen',exact:true}).getByRole('button',{name:'Hapus permanen',exact:true}));await row.waitFor({state:'detached'})
 }
 await smart()
 assert.deepEqual((await page.locator('.bottom-nav a').allTextContents()).map(s=>s.trim()),['Beranda','Kalkulator','Buat Nota','Transaksi','Pesanan'])
 assert.equal(await page.locator('.bottom-nav .bottom-create').count(),1)
 assert.equal(await page.getByRole('link',{name:'Buka Pengaturan',exact:true}).count(),1)
 assert.equal(await page.locator('.topbar').getByText('Mode offline',{exact:true}).count(),0)
 await page.getByRole('textbox',{name:'Pesan transaksi',exact:true}).fill('Potocopy F4 35 lembar')
 await page.getByRole('textbox',{name:'Pesan transaksi',exact:true}).focus()
 await page.getByRole('button',{name:'Kirim',exact:true}).click()
 await form.waitFor()
 assert.equal(await page.getByRole('textbox',{name:'Pesan transaksi',exact:true}).evaluate(e=>document.activeElement===e),true,'Kirim mempertahankan fokus agar keyboard tidak menutup sebelum klik')
 assert.equal(await page.locator('.smart-message.user').count(),1,'Satu ketukan menghasilkan satu pesan')
 assert.equal(await page.getByRole('textbox',{name:'Pesan transaksi',exact:true}).inputValue(),'')
 assert.ok(await page.locator('.smart-message-list').evaluate(e=>{const nodes=[...e.children];return nodes.indexOf(nodes.find(n=>n.textContent==='Lengkapi layanan berikut.'))<nodes.indexOf(nodes.find(n=>n.classList.contains('smart-dynamic-form')))}),'Pesan pengantar harus di atas form')
 assert.equal(await form.getByRole('alert').count(),0)
 assert.equal(await form.getByLabel('Ukuran kertas',{exact:true}).count(),0)
 await click(form.getByLabel('Satu sisi',{exact:true}))
 await form.getByRole('button',{name:'Gunakan item',exact:true}).evaluate(e=>{e.click();e.click()});await count(1)
 const record=page.locator('.smart-form-record').first();await record.waitFor()
 const stableId=await record.getAttribute('data-item-id');assert.ok(stableId)
 assert.equal(await record.locator('details').count(),0,'Ringkasan harus terlihat tanpa membuka accordion')
 assert.equal(await record.locator('dl > div').filter({has:page.locator('dt',{hasText:'Ukuran'})}).locator('dd').innerText(),'F4')
 assert.equal(await record.locator('dl > div').filter({has:page.locator('dt',{hasText:/^Satu sisi$/})}).locator('dd').innerText(),'35 lembar')
 await count(1)
 await screenshot(`${folder}/${platform}-form-completed.png`)
 await click(record.getByRole('button',{name:'Edit Item',exact:true}));await form.waitFor();await confirmProposal();await count(1)
 assert.equal(await page.locator('.smart-form-record').last().getAttribute('data-item-id'),stableId)
 await send('yang tadi jadi 50');await form.waitFor();await confirmProposal();await count(1)
 const quantityRow=card=>card.locator('dl > div').filter({has:page.locator('dt',{hasText:/^Jumlah$/})}).locator('dd')
 assert.equal(await quantityRow(record).innerText(),'35 lembar','Pilihan lama dalam riwayat tidak boleh berubah saat item diedit')
 assert.equal(await quantityRow(page.locator('.smart-form-record').last()).innerText(),'50 lembar')
 await send('F4 25 lembar');await form.waitFor();await click(form.locator('.smart-acknowledge input'));await confirmProposal();await count(2)
 await send('tambah 10 lembar');const chooser=page.getByLabel('Klarifikasi perintah',{exact:true});await chooser.waitFor()
 // A pending choice must not retarget an item if the recap has changed meanwhile.
 await click(page.getByRole('button',{name:'Rekap item (2)',exact:true}));await click(page.getByRole('button',{name:'Hapus item 1',exact:true}));await count(1)
 await click(page.getByRole('button',{name:'Tutup rekap',exact:true}));await click(chooser.getByRole('button').first())
 assert.match(await page.getByRole('log').innerText(),/Isi nota sudah berubah/);await count(1)
 await send('tambah 10 lembar');await chooser.waitFor();await click(chooser.getByRole('button').first());await form.waitFor();await confirmProposal();await count(1)
 await send('harga satu sisinya 777');await form.waitFor();await confirmProposal();await count(1)
 await send('bukan F4 tapi A4');await form.waitFor();await confirmProposal()
 await send('jadi berapa semuanya?');assert.match(await page.getByRole('log').innerText(),/Total nota sementara Rp/)
 await send('sama seperti tadi');await form.waitFor();await click(form.getByRole('button',{name:'Batalkan usulan',exact:true}));await count(1)
 assert.match(await page.locator('.smart-form-record').last().innerText(),/Dibatalkan/)
 await send('Fotokopi A4 7 halaman 3 rangkap bolak-balik');await count(2)
 await screenshot(`${folder}/${platform}-form-mixed.png`)
 const removedId=await page.locator('.smart-form-record').last().getAttribute('data-item-id')
 await send('yang dua sisi hapus');await count(1)
 assert.match(await page.locator(`.smart-form-record[data-item-id="${removedId}"]`).innerText(),/Dihapus/)
 await send('undo');await count(2)
 await send('lanjutkan nota tadi');assert.match(await page.getByRole('log').innerText(),/Nota ini berisi 2 item/)
 await screenshot(`${folder}/${platform}-chat-mobile.png`)
 await checkout()
 assert.equal(await page.getByLabel('Pembayaran diterima',{exact:true}).count(),0,'Belum bayar tidak memerlukan input DP')
 await click(page.getByRole('radio',{name:'Lunas',exact:true}));assert.ok(Number(await page.getByLabel('Pembayaran diterima',{exact:true}).inputValue())>0)
 await click(page.getByRole('radio',{name:'DP / Sebagian',exact:true}));await page.getByLabel('Pembayaran diterima',{exact:true}).fill('1')
 await click(page.getByRole('radio',{name:'Belum Bayar',exact:true}));assert.equal(await page.getByLabel('Pembayaran diterima',{exact:true}).count(),0)
 assert.equal(await page.getByLabel('Pesanan tertunda / dikerjakan nanti',{exact:true}).isChecked(),false)
 assert.equal(await page.getByLabel('Pekerjaan sudah diserahkan ke pembeli',{exact:true}).isChecked(),false)
 await screenshot(`${folder}/${platform}-payment.png`)
 await page.getByRole('button',{name:'Simpan & Cetak Nota',exact:true}).scrollIntoViewIfNeeded()
 await screenshot(`${folder}/${platform}-payment-actions.png`)
 await click(page.getByRole('button',{name:'Kembali ke item',exact:true}))
 const name='V2 Draft QA '+Date.now();await send('atas nama '+name);await send('catatan Konteks draft v2')
 await click(page.locator('.smart-checkout-bar').getByRole('button',{name:'Simpan Draft',exact:true}));await page.waitForURL('**/transaksi');await click(page.getByRole('tab',{name:'Draft',exact:true}))
 const draftRow=page.locator('.transaction-row').filter({hasText:name});await draftRow.waitFor();const draftId=await draftRow.locator('.invoice-link').getAttribute('data-transaction-id')
 if(native){const t=(await invoke('load_transactions')).find(t=>t.id===draftId);assert.equal(t.editorContext.items.length,2);assert.ok(t.editorContext.smartInput.entries.length>10);assert.equal(t.status,'Selesai')}
 await click(draftRow.locator('.transaction-menu-trigger'));await click(page.getByRole('menuitem',{name:'Edit nota',exact:true}));await page.getByRole('log').waitFor();await count(2)
 assert.match(await page.getByRole('log').innerText(),/Konteks draft v2/)
 await click(page.getByRole('button',{name:'Rekap item (2)',exact:true}));await click(page.getByRole('button',{name:'Ubah item 2',exact:true}))
 assert.equal(await page.getByLabel('Halaman item 2',{exact:true}).inputValue(),'7');assert.equal(await page.getByLabel('Rangkap item 2',{exact:true}).inputValue(),'3')
 await click(page.getByRole('button',{name:'Tutup rekap',exact:true}));await clear();await click(page.getByRole('tab',{name:'Draft',exact:true}))
 await click(draftRow.locator('.transaction-menu-trigger'));await click(page.getByRole('menuitem',{name:'Hapus draft',exact:true}));await click(page.getByRole('button',{name:'Konfirmasi',exact:true}));await draftRow.waitFor({state:'detached'})
 const statuses=[]
 for(const status of ['Selesai','Menunggu','Sudah diambil']){
  await smart();assert.equal(await page.locator('.smart-form-record').count(),0,'Konteks tidak bocor ke nota baru');await send('Fotokopi A4 satu sisi 5 lembar');await count(1);await checkout()
  if(status==='Menunggu')await page.getByLabel('Pesanan tertunda / dikerjakan nanti',{exact:true}).check()
  if(status==='Sudah diambil')await page.getByLabel('Pekerjaan sudah diserahkan ke pembeli',{exact:true}).check()
  await page.getByRole('button',{name:'Simpan tanpa Cetak',exact:true}).evaluate(e=>{e.click();e.click()});await page.waitForURL('**/transaksi')
  const row=page.locator('.transaction-row').first();await row.waitFor();const id=await row.locator('.invoice-link').getAttribute('data-transaction-id')
  assert.equal((await row.locator('[data-label="Status pesanan"]').innerText()).trim(),status)
  if(native){const t=(await invoke('load_transactions')).find(t=>t.id===id);assert.equal(t.status,status);assert.equal(t.payments.length,0);assert.equal(t.customerId,undefined);assert.equal(t.editorContext,undefined)}
  statuses.push(status);await purge(id)
 }
 await smart();await send('Fotokopi A4 satu sisi 5 lembar')
 const sizes=[]
 for(const[width,height]of[[399,844],[320,640],[844,399],[1440,1000]]){
  if(native)await metrics.send('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:width<1000});else await page.setViewportSize({width,height})
  await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))))
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
  await screenshot(`${folder}/${platform}-chat-${width}.png`);sizes.push({width,height,noOverflow:true})
 }
 await clear()
 if(native)assert.deepEqual(await invoke('load_transactions'),before,'Transaksi QA sebelum pengujian harus tetap utuh')
 assert.deepEqual(errors,[])
 await fs.writeFile(`${folder}/${platform}-result.json`,JSON.stringify({navigation:true,sendOneClick:true,composerFocusRetained:true,promptBeforeForm:true,contextCommands:true,persistentForms:true,stableItemId:true,doubleConfirmOneItem:true,staleChoicesGuard:true,undo:true,draftContext:true,paymentChoices:true,anonymous:true,orderStatuses:statuses,noCrossInvoiceContext:true,doubleSubmit:true,sizes,native,existingTransactionsUnchanged:native?true:null,physicalTouch:false},null,2))
 console.log('PASS workflow v2 '+platform+': konteks, form riwayat, draft, pembayaran, status, navigasi, responsif')
 }
}finally{if(metrics)await metrics.send('Emulation.clearDeviceMetricsOverride');await browser.close()}
