import {chromium} from 'playwright'
import fs from 'node:fs'
import assert from 'node:assert/strict'
const out='src-tauri/target/qa019-independent',b=await chromium.connectOverCDP('http://127.0.0.1:9244',{timeout:10000}),result={at:new Date().toISOString(),platform:'physical Android QA code1012',scope:'real Google QA manual upload/download/verified restore; not scheduler runtime'}
try{
 const p=b.contexts()[0].pages()[0],call=(command,args={})=>p.evaluate(({command,args})=>window.__TAURI_INTERNALS__.invoke(command,args),{command,args}),drive=(action,args={})=>call('native_drive',{action,...args})
 assert.match(await call('plugin:path|resolve_directory',{directory:13}),/id\.notacopy\.app\.goal04qa/)
 const status=await drive('status');assert.equal(status.connected,true)
 const before=await call('load_transactions'),historyBefore=await drive('history'),oldIds=new Set(historyBefore.files.map(f=>f.id))
 result.beforeCount=before.length;result.historyBeforeCount=oldIds.size
 const upload=await drive('upload');result.upload=upload
 const historyAfter=await drive('history'),newFiles=historyAfter.files.filter(f=>!oldIds.has(f.id));assert.equal(newFiles.length,1,'Satu upload QA harus menghasilkan satu file baru')
 result.file=newFiles[0];fs.writeFileSync(out+'/android-google-backup.json',JSON.stringify(result,null,2))
 const download=await drive('download',{id:newFiles[0].id});assert.equal(download.verified,true);assert.ok(download.bytes>0);result.download=download
 const restored=await drive('restore',{id:newFiles[0].id,confirmed:true});result.restore=restored
 const after=await call('load_transactions');assert.deepEqual(after,before,'Restore identik tidak boleh menggandakan atau menimpa nota/pembayaran')
 result.afterCount=after.length;result.paymentRecords=after.reduce((n,t)=>n+t.payments.length,0);result.status='PASS_PERANGKAT_ANDROID';result.realGoogleUpload=true;result.realDownloadVerified=true;result.restoreMergeIdentical=true
 console.log(JSON.stringify({status:result.status,newGoogleFiles:1,downloadVerified:true,restoredTransactions:after.length,paymentRecords:result.paymentRecords}))
}catch(e){result.status='FAIL';result.error=String(e).replace(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi,'[email]');throw e}finally{fs.writeFileSync(out+'/android-google-backup.json',JSON.stringify(result,null,2));await b.close()}
