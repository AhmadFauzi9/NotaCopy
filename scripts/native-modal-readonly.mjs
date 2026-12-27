import assert from 'node:assert/strict'
import fs from 'node:fs/promises'
import path from 'node:path'
import {execFileSync} from 'node:child_process'
import {chromium} from 'playwright'
const platform=process.env.NOTACOPY_PLATFORM||'windows',folder='docs/testing/payment-table-modals'
const browser=await chromium.connectOverCDP(process.env.NOTACOPY_CDP)
try {
 const page=browser.contexts()[0].pages()[0]
 const invoke=name=>page.evaluate(name=>window.__TAURI_INTERNALS__.invoke(name),name)
 assert.match(await page.evaluate(()=>window.__TAURI_INTERNALS__.invoke('plugin:path|resolve_directory',{directory:13})),/id\.notacopy\.(app\.goal04qa|lifecycleqa)(?:[\\/]|$)/)
 assert.equal(await invoke('load_invoice_session'),null,'Sesi pengguna aktif harus dipertahankan')
 const snapshot=async()=>({transactions:await invoke('load_transactions'),catalog:await invoke('load_catalog'),settings:await invoke('load_settings'),customers:await invoke('load_customers')})
 const before=await snapshot(),errors=[],nativeDialogs=[]
 page.on('pageerror',e=>errors.push(e.message));page.on('dialog',d=>{nativeDialogs.push(d.type());void d.dismiss()})
 const click=locator=>locator.evaluate(e=>e.click())
 await page.evaluate(()=>{history.pushState(null,'','/pengaturan?bagian=paper');dispatchEvent(new PopStateEvent('popstate'))})
 await page.getByRole('button',{name:'Tambah ukuran',exact:true}).waitFor()
 await click(page.getByRole('button',{name:'Tambah ukuran',exact:true}))
 const modal=page.getByRole('alertdialog',{name:'Tambah ukuran kertas',exact:true})
 await modal.waitFor()
 assert.equal(await modal.getByRole('button',{name:'Tambahkan',exact:true}).isDisabled(),true)
 await modal.getByLabel('Nama ukuran kertas baru').fill('Tidak disimpan QA')
 assert.equal(await modal.getByRole('button',{name:'Tambahkan',exact:true}).isDisabled(),false)
 const bounds=await modal.evaluate(e=>{const r=e.getBoundingClientRect();return{left:r.left,right:r.right,width:innerWidth,overflow:e.scrollWidth-e.clientWidth}})
 assert.ok(bounds.left>=0&&bounds.right<=bounds.width+1&&bounds.overflow<=1)
 if(platform==='android')await fs.writeFile(folder+'/android-modal.png',execFileSync(path.join(process.env.LOCALAPPDATA,'Android/Sdk/platform-tools/adb.exe'),['exec-out','screencap','-p'],{windowsHide:true,maxBuffer:16*1024*1024}));else await page.screenshot({path:folder+'/windows-modal.png'})
 await click(modal.getByRole('button',{name:'Batal',exact:true}))
 await page.evaluate(()=>{history.pushState(null,'','/buat-nota');dispatchEvent(new PopStateEvent('popstate'))})
 await click(page.locator('.service-choice').first())
 await click(page.getByRole('link',{name:'Daftar nota',exact:true}))
 const leave=page.getByRole('alertdialog',{name:'Buang perubahan nota?',exact:true});await leave.waitFor()
 await click(leave.getByRole('button',{name:'Batal',exact:true}))
 assert.equal(await page.locator('.invoice-item').count(),1)
 await click(page.getByRole('link',{name:'Daftar nota',exact:true}))
 await click(leave.getByRole('button',{name:'Buang perubahan',exact:true}))
 await page.waitForURL('**/transaksi')
 await page.waitForFunction(async()=>(await window.__TAURI_INTERNALS__.invoke('load_invoice_session'))===null)
 assert.deepEqual(await snapshot(),before);assert.deepEqual(errors,[]);assert.deepEqual(nativeDialogs,[])
 await fs.writeFile(folder+'/'+platform+'-modal-result.json',JSON.stringify({inputCancel:true,emptyInputBlocked:true,modalInBounds:true,leaveCancelRetains:true,leaveConfirmed:true,nativeAlerts:0,businessDataUnchanged:true,physicalTouch:false},null,2))
 console.log('PASS '+platform+' native modal: input/cancel, navigation protection, no data changes')
}finally{await browser.close()}
