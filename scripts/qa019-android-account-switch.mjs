import fs from 'node:fs'
import crypto from 'node:crypto'
import assert from 'node:assert/strict'
import {connectAndroidQa} from './qa019-android-cdp.mjs'
const out='src-tauri/target/qa019-independent',resultFile=process.argv[2]??'android-account-switch.json';assert.match(resultFile,/^[a-z0-9-]+\.json$/)
const b=await connectAndroidQa(),result={at:new Date().toISOString(),status:'NOT VERIFIED',scope:'interactive Google account B non-tester trial; no upload/account revocation; user selects account on phone'}
try{
 const p=b.contexts()[0].pages()[0],call=(action,args={})=>p.evaluate(({action,args})=>window.__TAURI_INTERNALS__.invoke('native_drive',{action,...args}),{action,args}),before=await call('status'),beforeHistory=await call('history'),digest=s=>crypto.createHash('sha256').update(s.accountId??s.email??'').digest('hex')
 assert.equal(before.connected,true);result.oldAccountFingerprint=digest(before);result.oldHistoryCount=beforeHistory.files.length
 fs.writeFileSync(out+'/'+resultFile,JSON.stringify(result,null,2))
 try{await call('connect',{id:'qa1012-switch-'+crypto.randomUUID()});result.authorizationSucceeded=true}catch(e){result.authorizationSucceeded=false;result.error=String(e).replace(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi,'[email]')}
 const after=await call('status');result.accountChanged=digest(after)!==digest(before);result.connectedAfter=after.connected
 if(result.authorizationSucceeded&&result.accountChanged){const history=await call('history');const old=new Set(beforeHistory.files.map(f=>f.id));assert.ok(history.files.every(f=>!old.has(f.id)));result.historyIsolated=true;result.newHistoryCount=history.files.length;result.status='PASS_PERANGKAT_ANDROID'}
 else if(!result.authorizationSucceeded){assert.equal(digest(after),digest(before));assert.equal(after.connected,true);result.rejectedCandidatePreservedOldAccount=true;result.status=/403|12500|access_denied|Test users/i.test(result.error)?'BLOCKED':'NOT VERIFIED'}
 else{result.status='SKIPPED';result.reason='Akun yang sama dipilih; akun B belum diuji'}
 result.finishedAt=new Date().toISOString();fs.writeFileSync(out+'/'+resultFile,JSON.stringify(result,null,2));console.log(JSON.stringify(result))
}finally{await b.close()}
