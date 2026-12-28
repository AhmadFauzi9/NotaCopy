import assert from 'node:assert/strict'
import fs from 'node:fs/promises'
import {chromium} from 'playwright'
const browser=await chromium.connectOverCDP('http://127.0.0.1:9238')
try{
 const page=browser.contexts()[0]?.pages()[0];assert.ok(page)
 const available=await page.evaluate(()=>window.__TAURI_INTERNALS__.invoke('native_drive',{action:'available'}))
 assert.equal(available.available,true,'Native Drive must be the QA feature and identifier')
 await page.evaluate(()=>{history.pushState({},'','/pengaturan?bagian=backup');dispatchEvent(new PopStateEvent('popstate'))})
 await page.getByRole('button',{name:'Impor konfigurasi Desktop'}).waitFor()
 await page.getByText('Google Drive · Windows QA',{exact:true}).waitFor()
 const status=await page.evaluate(()=>window.__TAURI_INTERNALS__.invoke('native_drive',{action:'status'}))
 assert.match(status.directory,/id\.notacopy\.driveqa[\\/]drive-qa$/)
 assert.equal(await page.evaluate(()=>window.__TAURI_INTERNALS__.invoke('run_scheduled_backup')),null)
 const rejected=await page.evaluate(async()=>{try{await window.__TAURI_INTERNALS__.invoke('native_drive',{action:'restore',confirmed:false});return false}catch(error){return String(error).includes('Konfirmasi')}})
 assert.equal(rejected,true)
 assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1),false)
 await fs.mkdir('docs/testing/native-drive-windows',{recursive:true})
 await page.screenshot({path:'docs/testing/native-drive-windows/windows-runtime.png',fullPage:true})
 console.log(JSON.stringify({result:'PASS',qaIdentifier:true,configured:status.configured,credentialPresent:status.connected,schedulerDisabled:true,restoreRequiresConfirmation:true},null,2))
}finally{await browser.close()}
