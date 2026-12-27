import assert from 'node:assert/strict'
import fs from 'node:fs/promises'
import path from 'node:path'
import { execFileSync } from 'node:child_process'
import { chromium } from 'playwright'

const pkg = 'id.notacopy.app.goal04qa'
const adb = path.join(process.env.LOCALAPPDATA,'Android/Sdk/platform-tools/adb.exe')
const command = args => execFileSync(adb,args,{encoding:'utf8',windowsHide:true}).trim()
let browser, page, metrics
async function connect() {
  command(['shell','am','start','-W','-n',`${pkg}/id.notacopy.app.MainActivity`])
  const pid=command(['shell','pidof',pkg]);assert.match(pid,/^\d+$/)
  command(['forward','tcp:9244',`localabstract:webview_devtools_remote_${pid}`])
  const deadline=Date.now()+15000
  while(!browser){try{browser=await chromium.connectOverCDP('http://127.0.0.1:9244')}catch(error){if(Date.now()>=deadline)throw error;await new Promise(resolve=>setTimeout(resolve,250))}}
  page=browser.contexts()[0].pages()[0]
  await page.waitForFunction(()=>!!window.__TAURI_INTERNALS__)
  const scope=await invoke('plugin:path|resolve_directory',{directory:13});assert.ok(scope.endsWith('/'+pkg))
  metrics=await page.context().newCDPSession(page)
  await metrics.send('Emulation.setDeviceMetricsOverride',{width:399,height:844,deviceScaleFactor:1,mobile:true})
}
const invoke=(name,args)=>page.evaluate(({name,args})=>window.__TAURI_INTERNALS__.invoke(name,args),{name,args})
try{
  await connect()
  assert.equal(await invoke('load_invoice_session'),null,'Jangan menimpa sesi pengguna QA yang belum disimpan')
  const before=await invoke('load_transactions')
  await page.evaluate(()=>{history.pushState(null,'','/buat-nota');dispatchEvent(new PopStateEvent('popstate'))})
  await page.getByRole('button',{name:'Smart Input',exact:true}).evaluate(e=>e.click())
  await page.getByLabel('Pesan transaksi',{exact:true}).fill('Fotokopi A4 7 halaman 3 rangkap dua sisi')
  await page.getByRole('button',{name:'Kirim',exact:true}).evaluate(e=>e.click())
  await page.locator('.invoice-item').first().waitFor({state:'attached'})
  await page.waitForFunction(async()=>{const s=await window.__TAURI_INTERNALS__.invoke('load_invoice_session');return s?.items?.length===1&&s.items[0].pages==='7'})
  const amount=Number((await page.locator('.smart-total strong').innerText()).replace(/\D/g,''));assert.ok(amount>0)
  await page.getByLabel('Pesan transaksi',{exact:true}).fill('bayar '+amount+' tunai')
  await page.getByRole('button',{name:'Kirim',exact:true}).evaluate(e=>e.click())
  await page.getByLabel('Pesan transaksi',{exact:true}).fill('simpan')
  await page.getByRole('button',{name:'Kirim',exact:true}).evaluate(e=>e.click())
  await page.getByRole('dialog',{name:'Pembayaran',exact:true}).waitFor()
  assert.equal(await page.getByRole('radio',{name:'Lunas',exact:true}).isChecked(),true)
  await page.waitForFunction(async()=>{const s=await window.__TAURI_INTERNALS__.invoke('load_invoice_session');return s?.checkout===true&&Number(s.paidAmount)>0})
  const session=await invoke('load_invoice_session')
  await metrics.send('Emulation.clearDeviceMetricsOverride');await browser.close();browser=null
  command(['shell','am','force-stop',pkg])
  await connect()
  await page.waitForURL('**/buat-nota')
  await page.getByRole('dialog',{name:'Pembayaran',exact:true}).waitFor()
  assert.equal(await page.getByRole('radio',{name:'Lunas',exact:true}).isChecked(),true,'Pilihan Lunas harus pulih, bukan DP dengan nominal penuh')
  await page.getByRole('button',{name:'Kembali ke item',exact:true}).evaluate(e=>e.click())
  await page.locator('.invoice-item').first().waitFor({state:'attached'})
  assert.deepEqual((await invoke('load_invoice_session')).items,session.items)
  assert.deepEqual((await invoke('load_invoice_session')).smartInput,session.smartInput)
  assert.deepEqual(await invoke('load_transactions'),before)
  if(await page.getByRole('button',{name:'Rekap item (1)',exact:true}).isVisible())await page.getByRole('button',{name:'Rekap item (1)',exact:true}).evaluate(e=>e.click())
  await page.getByRole('button',{name:'Ubah item 1',exact:true}).evaluate(e=>e.click())
  assert.match(await page.locator('.item-total').first().innerText(),/3 satu sisi/)
  assert.match(await page.locator('.item-total').first().innerText(),/9 dua sisi/)
  page.once('dialog',dialog=>dialog.accept())
  await page.getByRole('link',{name:'Daftar nota',exact:true}).evaluate(e=>e.click()); if(await page.getByRole('alertdialog',{name:'Buang perubahan nota?',exact:true}).count())await page.getByRole('alertdialog',{name:'Buang perubahan nota?',exact:true}).getByRole('button',{name:'Buang perubahan',exact:true}).evaluate(e=>e.click())
  await page.waitForURL('**/transaksi')
  await page.waitForFunction(async()=>(await window.__TAURI_INTERNALS__.invoke('load_invoice_session'))===null)
  assert.deepEqual(await invoke('load_transactions'),before)
  await fs.writeFile('docs/testing/smart-input/android-session-result.json',JSON.stringify({smartItemsRecovered:true,pages:7,copies:3,single:3,double:9,transactionsUnchanged:true,conversation:'Riwayat tersimpan pada ruang kerja v1, konteks terbatas nota ini',method:'QA force-stop/reopen dan CDP'},null,2))
  console.log('PASS Smart Input Android restart: item halaman/rangkap/sisi pulih tanpa nota/payment baru')
}finally{if(metrics&&browser)await metrics.send('Emulation.clearDeviceMetricsOverride');if(browser)await browser.close()}
