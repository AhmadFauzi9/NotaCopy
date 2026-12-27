import assert from 'node:assert/strict'
import fs from 'node:fs/promises'
import path from 'node:path'
import {execFileSync} from 'node:child_process'
import {chromium} from 'playwright'
const platform=process.env.NOTACOPY_PLATFORM||'windows',folder='docs/testing/service-smart-polish'
const browser=await chromium.connectOverCDP(process.env.NOTACOPY_CDP)
try{
 const page=browser.contexts()[0].pages()[0]
 const invoke=name=>page.evaluate(name=>window.__TAURI_INTERNALS__.invoke(name),name)
 const scope=await page.evaluate(()=>window.__TAURI_INTERNALS__.invoke('plugin:path|resolve_directory',{directory:13}))
 assert.match(scope,/id\.notacopy\.(lifecycleqa|app\.goal04qa)(?:[\\/]|$)/)
 const before={catalog:await invoke('load_catalog'),transactions:await invoke('load_transactions'),settings:await invoke('load_settings'),session:await invoke('load_invoice_session')}
 assert.equal(before.session,null,'Jangan menimpa sesi nota pengguna')
 assert.ok(before.catalog.services.some(s=>s.active&&s.code==='FC-A4'))
 await page.goto(new URL('/buat-nota',page.url()).href)
 const click=l=>l.evaluate(e=>e.click())
 await click(page.getByRole('button',{name:'Smart Input',exact:true}))
 const send=async text=>{await page.getByLabel('Pesan transaksi',{exact:true}).fill(text);await click(page.getByRole('button',{name:'Kirim',exact:true}))}
 await send('FC A4 50 lembar')
 await page.getByRole('button',{name:'Halaman dan rangkap',exact:true}).waitFor()
 await send('3 halaman 2 sisi')
 await page.getByRole('button',{name:'Ya, 50 rangkap',exact:true}).waitFor()
 await click(page.getByRole('button',{name:'Ya, 50 rangkap',exact:true}))
 await page.waitForFunction(()=>document.querySelector('.smart-message-list')?.innerText.includes('100 lembar'))
 const text=await page.locator('.smart-message-list').innerText()
 assert.doesNotMatch(text,/A4 A4|Jawaban belum jelas|Pilih layanan yang dimaksud/)
 const record=page.locator('.smart-form-record')
 assert.equal(await record.count(),1)
 await page.locator('.smart-conversation').evaluate(e=>e.scrollTop=e.scrollHeight)
 await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))))
 if(platform==='android')await fs.writeFile(`${folder}/android-chat.png`,execFileSync(path.join(process.env.LOCALAPPDATA,'Android/Sdk/platform-tools/adb.exe'),['exec-out','screencap','-p'],{windowsHide:true,maxBuffer:16*1024*1024}))
 else await page.screenshot({path:`${folder}/windows-chat.png`})
 await click(page.getByRole('link',{name:'Daftar nota',exact:true}))
 const discard=page.getByRole('alertdialog',{name:'Buang perubahan nota?',exact:true});await discard.waitFor()
 await click(discard.getByRole('button',{name:'Buang perubahan',exact:true}))
 await page.waitForURL('**/transaksi')
 for(const[k,c]of[['catalog','load_catalog'],['transactions','load_transactions'],['settings','load_settings'],['session','load_invoice_session']])assert.deepEqual(await invoke(c),before[k],k)
 await fs.writeFile(`${folder}/${platform}-chat-result.json`,JSON.stringify({native:true,physicalKeyboardTouch:false,codeMatched:true,contextPreserved:true,pages:3,copies:50,physicalSheets:100,oneItem:true,noDuplicatePaper:true,noTransactionSaved:true,temporarySessionDiscarded:true,pretestDataUnchanged:true},null,2))
 console.log(`PASS ${platform}: native chat FC-A4, pages/duplex, copies confirmation, one item; no saved transaction`)
}finally{await browser.close()}
