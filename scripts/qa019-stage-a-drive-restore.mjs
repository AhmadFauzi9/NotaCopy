import {chromium} from 'playwright'
import fs from 'node:fs'
import crypto from 'node:crypto'
import assert from 'node:assert/strict'
const out='src-tauri/target/qa019-stage-a-r8',b=await chromium.connectOverCDP('http://127.0.0.1:9239'),hash=x=>crypto.createHash('sha256').update(JSON.stringify(x)).digest('hex')
try{
 const p=b.contexts()[0].pages().find(p=>p.url().includes('tauri.localhost')),call=(command,args={})=>p.evaluate(({command,args})=>window.__TAURI_INTERNALS__.invoke(command,args),{command,args}),drive=(action,args={})=>call('native_drive',{action,...args})
 assert.equal((await call('plugin:path|resolve_directory',{directory:13})).replaceAll('\\','/'),'C:/Users/Jipau/AppData/Roaming/id.notacopy.driveqa')
 const verified=JSON.parse(fs.readFileSync(out+'/windows-scheduler-runtime.json','utf8')),history=await drive('history'),remote=history.files.find(f=>f.appProperties.sha256===verified.archiveSha256)
 assert.ok(remote,'Backup r8 yang diverifikasi tidak ditemukan')
 const dl=await drive('download',{id:remote.id});assert.equal(dl.verified,true)
 const read=async()=>{const hashes={};for(const command of ['load_transactions','load_catalog','load_customers','load_settings'])hashes[command]=hash(await call(command));return hashes},before=await read()
 assert.ok(dl.ticket)
 await assert.rejects(()=>drive('restore',{id:dl.ticket,confirmed:false}))
 await assert.rejects(()=>drive('restore',{id:remote.id,confirmed:true}))
 assert.deepEqual(await read(),before)
 const results=[]
 for(let i=0;i<5;i++){
  const result=await drive('restore',{id:dl.ticket,confirmed:true})
  assert.ok(result)
  assert.deepEqual(await read(),before,'Restore menggandakan atau mengubah data')
  results.push({cycle:i+1,status:'PASS_NATIVE_WINDOWS',businessHashesUnchanged:true})
  fs.writeFileSync(out+'/windows-drive-restore.json',JSON.stringify({at:new Date().toISOString(),scope:'Native restore merge over existing IPC and verified QA Drive archive; not OS local-file picker',confirmationRequired:true,cycles:results},null,2))
 }
 console.log(JSON.stringify({cycles:results.length,status:'PASS_NATIVE_WINDOWS',businessUnchanged:true}))
}finally{await b.close()}
