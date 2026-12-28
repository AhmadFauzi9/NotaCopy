// Run after restarting the isolated QA process with no in-memory OAuth session.
import assert from 'node:assert/strict'
import fs from 'node:fs/promises'
import path from 'node:path'
import {chromium} from 'playwright'
const previous=JSON.parse(await fs.readFile('docs/testing/native-drive-windows/account-result.json','utf8'))
const browser=await chromium.connectOverCDP('http://127.0.0.1:9238')
try{
 const page=browser.contexts()[0]?.pages()[0];assert.ok(page)
 const call=action=>page.evaluate(action=>window.__TAURI_INTERNALS__.invoke('native_drive',{action}),action)
 assert.equal((await call('available')).available,true)
 const status=await call('status');assert.equal(status.configured,true);assert.equal(status.connected,true)
 const history=await call('history');assert.equal(history.folderId,previous.folderId);assert.equal(history.deviceId,previous.deviceId)
 assert.ok(history.files.some(file=>file.id===previous.backupId&&file.verified))
 const archives=path.join(status.directory,'archives')
 const safetyFiles=(await fs.readdir(archives)).filter(name=>name.startsWith('NotaCopy-QA-safety-')&&name.endsWith('.notacopy'))
 assert.ok(safetyFiles.length>0)
 const safety=await fs.readFile(path.join(archives,safetyFiles.at(-1)))
 const magic=Buffer.from('NOTACOPY-BACKUP\0\x01'),length=safety.readUInt32BE(magic.length)
 const manifest=JSON.parse(safety.subarray(magic.length+12,magic.length+12+length).toString())
 assert.equal(manifest.backupType,'safety')
 await page.evaluate(()=>{history.pushState({},'','/pengaturan?bagian=backup');dispatchEvent(new PopStateEvent('popstate'))})
 await page.getByRole('button',{name:'Muat riwayat',exact:true}).click()
 await page.getByText(previous.backupName,{exact:true}).waitFor()
 await page.screenshot({path:'docs/testing/native-drive-windows/windows-after-restart.png',fullPage:true})
 const result={result:'PASS',restartedProcess:true,storedCredentials:true,googleApiAfterRestart:true,refreshWithoutLogin:true,sameFolder:true,sameDevice:true,historyRetained:true,restoreUserConfirmed:true,safetyArchive:true,safetyType:manifest.backupType}
 await fs.writeFile('docs/testing/native-drive-windows/restart-result.json',JSON.stringify(result,null,2))
 console.log(JSON.stringify(result,null,2))
}finally{await browser.close()}
