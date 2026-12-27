import assert from 'node:assert/strict'
import fs from 'node:fs/promises'
import path from 'node:path'
import {execFileSync} from 'node:child_process'
import {chromium} from 'playwright'

// Untuk HP QA yang sedang dipakai pengguna: jangan membuat/membuang fixture atau sesi.
const folder='docs/testing/smart-form-history'
const platform=process.env.NOTACOPY_PLATFORM||'android'
let browser
const deadline=Date.now()+15000
while(!browser){try{browser=await chromium.connectOverCDP(process.env.NOTACOPY_CDP||'http://127.0.0.1:9244')}catch(error){if(Date.now()>=deadline)throw error;await new Promise(resolve=>setTimeout(resolve,250))}}
try{
 const page=browser.contexts()[0].pages()[0]
 const invoke=(name,args)=>page.evaluate(({name,args})=>window.__TAURI_INTERNALS__.invoke(name,args),{name,args})
 await page.getByRole('log',{name:'Percakapan nota',exact:true}).waitFor()
 assert.match(await invoke('plugin:path|resolve_directory',{directory:13}),/id\.notacopy\.(app\.goal04qa|lifecycleqa)(?:[\\/]|$)/)
 const baseline=JSON.parse(await fs.readFile(`${folder}/${platform}-before.json`,'utf8'))
 const current={transactions:await invoke('load_transactions'),catalog:await invoke('load_catalog'),settings:await invoke('load_settings'),session:await invoke('load_invoice_session')}
 for(const key of Object.keys(current))assert.deepEqual(current[key],baseline[key],`${key} tidak boleh berubah karena perbaikan tampilan`)
 const asset=(await fs.readFile('dist/index.html','utf8')).match(/src="([^"]+\.js)"/)[1]
 assert.ok(await page.evaluate(asset=>[...document.scripts].some(s=>new URL(s.src).pathname===asset),asset),'Runtime harus memuat build terbaru')
 await page.getByRole('log',{name:'Percakapan nota',exact:true}).waitFor()
 const entries=current.session?.smartInput?.entries.filter(e=>e.form&&e.form.state!=='pending')??[]
 assert.ok(entries.some(e=>e.form.snapshot),'Diperlukan ringkasan yang telah dikonfirmasi untuk pemeriksaan read-only')
 const cards=page.locator('.smart-form-record');assert.equal(await cards.count(),entries.length)
 const verified=[]
 for(const[at,entry]of entries.entries()){
  const card=cards.nth(at),{proposal,snapshot}=entry.form
  assert.equal(await card.evaluate(e=>e.tagName),'ARTICLE','Ringkasan harus tampil tanpa membuka accordion')
  const value=label=>card.locator('dl > div').filter({has:page.locator('dt',{hasText:new RegExp('^'+label+'$')})}).locator('dd')
  if(proposal.paperSize)assert.equal(await value('Ukuran').innerText(),proposal.paperSize)
  if(snapshot){
   assert.equal(await value('Jumlah').innerText(),`${snapshot.quantity} ${snapshot.unit}`)
   if(snapshot.singleSidedSheets>0)assert.equal(await value('Satu sisi').innerText(),`${snapshot.singleSidedSheets} lembar`)
   if(snapshot.doubleSidedSheets>0)assert.equal(await value('Dua sisi').innerText(),`${snapshot.doubleSidedSheets} lembar`)
   assert.equal(Number((await value('Subtotal').innerText()).replace(/\D/g,'')),snapshot.subtotal)
   verified.push({itemId:entry.form.itemId,quantity:snapshot.quantity,single:snapshot.singleSidedSheets,double:snapshot.doubleSidedSheets,subtotal:snapshot.subtotal})
  }
 }
 await cards.last().scrollIntoViewIfNeeded()
 assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1))
 if(platform==='android')await fs.writeFile(`${folder}/android-current-history.png`,execFileSync(path.join(process.env.LOCALAPPDATA,'Android/Sdk/platform-tools/adb.exe'),['exec-out','screencap','-p'],{windowsHide:true,maxBuffer:16*1024*1024}))
 else await page.screenshot({path:`${folder}/${platform}-current-history.png`})
 assert.deepEqual(await invoke('load_invoice_session'),baseline.session,'Membaca/scroll riwayat tidak mengubah input pengguna')
 await fs.writeFile(`${folder}/${platform}-readonly-result.json`,JSON.stringify({sourceAsset:asset,persistentVisibleRows:true,verified,userSessionPreserved:true,businessDataUnchanged:true,method:'Native WebView/SQLite read-only; tidak menambah/menghapus/mengonfirmasi item'},null,2))
 console.log('PASS native history read-only: rincian terlihat, snapshot sesuai, sesi pengguna tetap utuh')
}finally{await browser.close()}
