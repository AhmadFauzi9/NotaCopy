import fs from 'node:fs'
import crypto from 'node:crypto'
import assert from 'node:assert/strict'
import {connectAndroidQa} from './qa019-android-cdp.mjs'
const out='src-tauri/target/qa019-independent',before=JSON.parse(fs.readFileSync(`${out}/android-account-switch.json`,'utf8')),prior=JSON.parse(fs.readFileSync(`${out}/android-google-restore-verified.json`,'utf8')),b=await connectAndroidQa()
try{
 const p=b.contexts()[0].pages()[0],call=(action)=>p.evaluate(action=>window.__TAURI_INTERNALS__.invoke('native_drive',{action}),action)
 const s=await call('status'),h=await call('history'),schedule=await call('scheduleStatus'),digest=crypto.createHash('sha256').update(s.accountId??s.email??'').digest('hex')
 assert.equal(s.connected,true);assert.notEqual(digest,before.oldAccountFingerprint,'Akun aktif masih sama dengan akun A');assert.ok(h.files.every(f=>f.id!==prior.realGoogleUpload));assert.equal(schedule.config.enabled,false);assert.equal(schedule.background.registered,false)
 const result={at:new Date().toISOString(),status:'PASS_PERANGKAT_ANDROID',versionCode:1013,userConfirmedNonTesterLogin:true,nativeConnected:true,accountChangedFromA:true,historyCount:h.files.length,oldAccountTestFileAbsent:true,schedulerEnabled:false,backgroundRegistered:false,uploadPerformed:false,scope:'Owner selected non-test-user account after Cloud External/In production publication; native binding changed and old account test file absent. No claim of all account-history comparisons or revoked-token testing.'}
 fs.writeFileSync(`${out}/android-public-google-login-verified.json`,JSON.stringify(result,null,2));console.log(JSON.stringify(result))
}finally{await b.close()}
