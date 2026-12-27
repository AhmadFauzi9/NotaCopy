import assert from 'node:assert/strict'
import fs from 'node:fs/promises'
import path from 'node:path'
import {execFileSync} from 'node:child_process'
import {chromium} from 'playwright'
const platform=process.env.NOTACOPY_PLATFORM||'windows',recover=process.env.NOTACOPY_RECOVER==='1',folder='docs/testing/settings-responsive-modal'
await fs.mkdir(folder,{recursive:true})
const browser=await chromium.connectOverCDP(process.env.NOTACOPY_CDP)
let closed=false
try{
 const page=browser.contexts()[0].pages()[0],dialogs=[]
 page.on('dialog',d=>{dialogs.push(d.type());void d.dismiss()})
 const invoke=(name,args)=>page.evaluate(({name,args})=>window.__TAURI_INTERNALS__.invoke(name,args),{name,args})
 const click=l=>l.evaluate(e=>e.click())
 assert.match(await invoke('plugin:path|resolve_directory',{directory:13}),/id\.notacopy\.(lifecycleqa|app\.goal04qa)(?:[\\/]|$)/)
 const asset=(await fs.readFile('dist/index.html','utf8')).match(/src="([^"]+\.js)"/)[1]
 assert.ok(await page.evaluate(asset=>[...document.scripts].some(s=>new URL(s.src).pathname===asset),asset))
 const state=await invoke('load_invoice_session')
 if(!recover){
  assert.equal(state,null,'Pertahankan sesi pengguna')
  await fs.writeFile(`${folder}/${platform}-modal-before.json`,JSON.stringify({catalog:await invoke('load_catalog'),transactions:await invoke('load_transactions'),settings:await invoke('load_settings')},null,2))
 }else{
  const expected=JSON.parse(await fs.readFile(`${folder}/windows-close-session.json`,'utf8'))
  assert.deepEqual(state,expected,'Sesi setelah tutup/buka harus sama')
 }
 await page.goto(new URL('/buat-nota',page.url()).href)
 await click(page.getByRole('button',{name:'Smart Input',exact:true}))
 if(!recover){
  await page.getByRole('textbox',{name:'Pesan transaksi',exact:true}).fill('catatan QA modal responsif')
  await click(page.getByRole('button',{name:'Kirim',exact:true}))
 }
 await page.waitForFunction(async()=>{const s=await window.__TAURI_INTERNALS__.invoke('load_invoice_session');return s?.notes==='QA modal responsif'},undefined,{polling:100})
 assert.equal(await page.evaluate(()=>{const e=new Event('beforeunload',{cancelable:true});window.dispatchEvent(e);return e.defaultPrevented}),false,'Native tidak memakai dialog beforeunload')
 if(platform==='windows'&&!recover){
  await page.waitForLoadState('networkidle')
  await invoke('plugin:window|close',{label:'main'})
  const modal=page.getByRole('alertdialog',{name:'Tutup NotaCopy?',exact:true});await modal.waitFor()
  await page.screenshot({path:`${folder}/windows-close-modal.png`})
  await click(modal.getByRole('button',{name:'Batal',exact:true}));assert.equal((await invoke('load_invoice_session')).notes,'QA modal responsif')
  await invoke('plugin:window|close',{label:'main'});await modal.waitFor()
  await fs.writeFile(`${folder}/windows-close-session.json`,JSON.stringify(await invoke('load_invoice_session'),null,2))
  await click(modal.getByRole('button',{name:'Tutup aplikasi',exact:true}))
  await new Promise((resolve,reject)=>{if(!browser.isConnected())return resolve();const timeout=setTimeout(()=>reject(new Error('Jendela belum tertutup')),15000);browser.once('disconnected',()=>{clearTimeout(timeout);resolve()})})
  closed=true;assert.deepEqual(dialogs,[])
  console.log('PASS Windows close: modal Batal, modal Tutup, sesi dipertahankan; lanjut recovery')
 }else{
  if(platform==='android'){
   await page.reload();await page.getByLabel('Percakapan nota',{exact:true}).waitFor();assert.match(await page.locator('.smart-message-list').innerText(),/QA modal responsif/)
  }
  await click(page.getByRole('link',{name:'Daftar nota',exact:true}))
  const modal=page.getByRole('alertdialog',{name:'Buang perubahan nota?',exact:true});await modal.waitFor()
  if(platform==='android')await fs.writeFile(`${folder}/android-navigation-modal.png`,execFileSync(path.join(process.env.LOCALAPPDATA,'Android/Sdk/platform-tools/adb.exe'),['exec-out','screencap','-p'],{windowsHide:true,maxBuffer:16*1024*1024}));else await page.screenshot({path:`${folder}/windows-navigation-modal.png`})
  await click(modal.getByRole('button',{name:'Batal',exact:true}));assert.equal((await invoke('load_invoice_session')).notes,'QA modal responsif')
  await click(page.getByRole('link',{name:'Daftar nota',exact:true}));await click(modal.getByRole('button',{name:'Buang perubahan',exact:true}));await page.waitForURL('**/transaksi')
  assert.equal(await invoke('load_invoice_session'),null)
  const original=JSON.parse(await fs.readFile(`${folder}/${platform}-modal-before.json`,'utf8'))
  for(const [key,command]of[['catalog','load_catalog'],['transactions','load_transactions'],['settings','load_settings']])assert.deepEqual(await invoke(command),original[key])
  assert.deepEqual(dialogs,[])
  await fs.writeFile(`${folder}/${platform}-modal-result.json`,JSON.stringify({native:true,physicalTouch:false,noBeforeUnload:true,applicationNavigationModal:true,cancelPreservesInput:true,discardWorks:true,recovery:true,dataUnchanged:true,windowClose:platform==='windows'},null,2))
  console.log('PASS '+platform+': native application modal, recovery, integrity')
 }
}finally{if(!closed)await browser.close()}
