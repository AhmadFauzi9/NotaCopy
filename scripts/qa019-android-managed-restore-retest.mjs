import fs from 'node:fs'
import assert from 'node:assert/strict'
import crypto from 'node:crypto'
import {execFileSync} from 'node:child_process'
import {connectAndroidQa} from './qa019-android-cdp.mjs'
const out='src-tauri/target/qa019-independent',b=await connectAndroidQa(),adb='C:/Users/Jipau/AppData/Local/Android/Sdk/platform-tools/adb.exe',pkg='id.notacopy.app.goal04qa',result={at:new Date().toISOString(),status:'NOT VERIFIED',scope:'physical Android QA code1013 native history-path restore and path boundary checks',restoreCycles:[]},fixtures=[]
try{
 const p=b.contexts()[0].pages()[0],call=(command,args={})=>p.evaluate(({command,args})=>window.__TAURI_INTERNALS__.invoke(command,args),{command,args})
 assert.match(await call('plugin:path|resolve_directory',{directory:13}),/id\.notacopy\.app\.goal04qa/)
 const probe=JSON.parse(fs.readFileSync(out+'/android-internal-backup-probe.json','utf8')),source=probe.backup.path,before=await call('load_transactions'),old=await call('list_local_backups')
 assert.equal(old.find(x=>x.path===source)?.valid,true)
 for(let i=0;i<5;i++){
  const r=await call('restore_local_backup',{path:source});assert.equal(r.restored,true);assert.deepEqual(await call('load_transactions'),before)
  result.restoreCycles.push({cycle:i+1,status:'PASS_PERANGKAT_ANDROID',transactions:before.length,payments:before.reduce((n,t)=>n+t.payments.length,0),safetyBackup:r.safetyBackup});fs.writeFileSync(out+'/android-managed-restore-code1013.json',JSON.stringify(result,null,2))
 }
 const tag=crypto.randomUUID(),outside='qa-restore-outside-'+tag+'.sqlite',missing='backups/qa-restore-missing-'+tag+'.sqlite',link='backups/qa-restore-link-'+tag+'.sqlite',root='/data/user/0/'+pkg+'/'
 const shell=(...args)=>execFileSync(adb,['shell','run-as',pkg,...args],{encoding:'utf8',timeout:10000})
 shell('cp',source,outside);fixtures.push(outside);shell('cp',source,missing);fixtures.push(missing);shell('ln','-s',source,link);fixtures.push(link)
 const negative=[]
 for(const [name,file,pattern]of [['outside-managed',outside,/Akses file ditolak/],['missing-manifest',missing,/Manifest/],['symlink',link,/Akses file ditolak/]]){
  await assert.rejects(()=>call('restore_local_backup',{path:root+file}),e=>{assert.match(String(e),pattern);negative.push({name,status:'PASS_PERANGKAT_ANDROID',error:String(e)});return true});assert.deepEqual(await call('load_transactions'),before)
 }
 for(const file of fixtures)shell('rm',file);fixtures.length=0
 const after=await call('list_local_backups');assert.ok(old.every(o=>after.some(n=>n.path===o.path)))
 result.status='PASS_PERANGKAT_ANDROID';result.negativeChecks=negative;result.originalBackupsPreserved=true;result.beforeBackupCount=old.length;result.afterBackupCount=after.length
 console.log(JSON.stringify({status:result.status,restoreCycles:5,negativeChecks:3,transactions:before.length,oldBackupsPreserved:true,backupCount:after.length}))
}catch(e){result.status='FAIL';result.error=String(e);throw e}finally{
 for(const file of fixtures){try{execFileSync(adb,['shell','run-as',pkg,'rm',file],{timeout:10000})}catch{}}
 fs.writeFileSync(out+'/android-managed-restore-code1013.json',JSON.stringify(result,null,2));await b.close()
}
