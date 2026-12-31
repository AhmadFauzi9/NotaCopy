import fs from 'node:fs'
import assert from 'node:assert/strict'
import {connectAndroidQa} from './qa019-android-cdp.mjs'
const out='src-tauri/target/qa019-independent',mode=process.argv[2]??'before',b=await connectAndroidQa()
try{
 const p=b.contexts()[0].pages()[0],data=await p.evaluate(async()=>{
  const c=(command)=>window.__TAURI_INTERNALS__.invoke(command),scope=await window.__TAURI_INTERNALS__.invoke('plugin:path|resolve_directory',{directory:13})
  if(!scope.includes('id.notacopy.app.goal04qa'))throw new Error('Bukan paket QA')
  return {transactions:await c('load_transactions'),settings:await c('load_settings'),catalog:await c('load_catalog'),customers:await c('load_customers'),backup:await c('load_backup_config'),backups:await c('list_local_backups')}
 })
 const file=out+'/android-code1013-upgrade-'+mode+'.json'
 if(mode==='before')assert.ok(!fs.existsSync(file),'Baseline tidak boleh ditimpa')
 else assert.deepEqual(data,JSON.parse(fs.readFileSync(out+'/android-code1013-upgrade-before.json','utf8')))
 fs.writeFileSync(file,JSON.stringify(data,null,2));console.log(JSON.stringify({mode,transactions:data.transactions.length,backupFiles:data.backups.length,integrityVerified:mode!=='before'}))
}finally{await b.close()}
