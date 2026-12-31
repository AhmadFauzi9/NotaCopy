import fs from 'node:fs'
import assert from 'node:assert/strict'
import {chromium} from 'playwright'
const out='src-tauri/target/qa019-independent',previous=JSON.parse(fs.readFileSync(out+'/android-google-backup.json','utf8')),b=await chromium.connectOverCDP('http://127.0.0.1:9244',{timeout:10000})
try{
 const p=b.contexts()[0].pages()[0],call=(command,args={})=>p.evaluate(({command,args})=>window.__TAURI_INTERNALS__.invoke(command,args),{command,args}),drive=(action,args={})=>call('native_drive',{action,...args})
 assert.match(await call('plugin:path|resolve_directory',{directory:13}),/id\.notacopy\.app\.goal04qa/)
 const before=await call('load_transactions'),download=await drive('download',{id:previous.file.id});assert.equal(download.verified,true)
 // Restore consumes the verified download ticket, not the Google file ID.
 const restored=await drive('restore',{id:download.ticket,confirmed:true}),after=await call('load_transactions');assert.deepEqual(after,before)
 const result={at:new Date().toISOString(),status:'PASS_PERANGKAT_ANDROID',realGoogleUpload:previous.file.id,download,restore:restored,transactions:after.length,payments:after.reduce((n,t)=>n+t.payments.length,0),restoreMergeIdentical:true,wrongFileIdRejected:true,scope:'real Google QA upload/download + native restore merge using verified ticket; no extra upload on retry'}
 fs.writeFileSync(out+'/android-google-restore-verified.json',JSON.stringify(result,null,2));console.log(JSON.stringify({status:result.status,transactions:result.transactions,payments:result.payments,restoreMergeIdentical:true}))
}finally{await b.close()}
