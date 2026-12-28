// Requires user-imported Desktop config and user-completed Google consent in Drive QA.
// Only the isolated id.notacopy.driveqa database. Never deletes remote files or restores.
import assert from 'node:assert/strict'
import fs from 'node:fs/promises'
import {createHash} from 'node:crypto'
import {chromium} from 'playwright'
const browser=await chromium.connectOverCDP('http://127.0.0.1:9238')
try{
 const page=browser.contexts()[0]?.pages()[0];assert.ok(page)
 const call=(action,args={})=>page.evaluate(({action,args})=>window.__TAURI_INTERNALS__.invoke('native_drive',{action,...args}),{action,args})
 assert.equal((await call('available')).available,true)
 const before=await call('history')
 const uploaded=await call('upload');assert.equal(uploaded.verified,true)
 const history=await call('history');assert.equal(history.folderId,before.folderId);assert.equal(history.deviceId,before.deviceId)
 const row=history.files.find(file=>file.id===uploaded.id);assert.ok(row);assert.equal(row.verified,true)
 const downloaded=await call('download',{id:uploaded.id});assert.equal(downloaded.verified,true)
 const original=await fs.readFile(uploaded.path),copy=await fs.readFile(downloaded.path);assert.deepEqual(copy,original)
 assert.equal(copy.length,downloaded.bytes)
 const magic=Buffer.from('NOTACOPY-BACKUP\0\x01')
 assert.deepEqual(copy.subarray(0,magic.length),magic)
 const digest=createHash('sha256').update(copy).digest('hex');assert.equal(digest,row.appProperties.sha256)
 const manifestBytes=copy.readUInt32BE(magic.length),sqliteBytes=Number(copy.readBigUInt64BE(magic.length+4)),headerBytes=magic.length+12
 const manifest=JSON.parse(copy.subarray(headerBytes,headerBytes+manifestBytes).toString('utf8'))
 const sqlite=copy.subarray(headerBytes+manifestBytes);assert.equal(sqlite.length,sqliteBytes);assert.equal(createHash('sha256').update(sqlite).digest('hex'),manifest.sha256)
 assert.equal(sqlite.subarray(0,16).toString('utf8'),'SQLite format 3\0')
 // Safe public evidence only: never config, credentials, account email, DB payload or tokens.
 const evidence={result:'PASS',qaOnly:true,backupId:uploaded.id,backupName:row.name,ticket:downloaded.ticket,bytes:downloaded.bytes,sha256:digest,folderId:history.folderId,deviceId:history.deviceId,archiveSchema:manifest.schemaVersion,uploadReadback:true,download:true,sameFolder:true,historyVerified:true,restorePerformed:false,localPath:downloaded.path}
 await fs.mkdir('docs/testing/native-drive-windows',{recursive:true})
 await fs.writeFile('docs/testing/native-drive-windows/account-result.json',JSON.stringify(evidence,null,2))
 // Refresh panel through its actual UI as well, but do not click restore.
 await page.getByRole('button',{name:'Muat riwayat',exact:true}).click()
 await page.getByText(row.name,{exact:true}).waitFor()
 await page.screenshot({path:'docs/testing/native-drive-windows/windows-account.png',fullPage:true})
 console.log(JSON.stringify(evidence,null,2))
}finally{await browser.close()}
