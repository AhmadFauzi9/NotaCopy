import fs from 'node:fs'
import assert from 'node:assert/strict'
import {chromium} from 'playwright'
const out='src-tauri/target/qa019-independent',mode=process.argv[2]??'before',b=await chromium.connectOverCDP('http://127.0.0.1:9244',{timeout:10000})
try{
 const p=b.contexts()[0].pages()[0]
 const result=await p.evaluate(async()=>{
  const call=(c,a={})=>window.__TAURI_INTERNALS__.invoke(c,a),scope=await call('plugin:path|resolve_directory',{directory:13})
  if(!scope.includes('id.notacopy.app.goal04qa'))throw new Error('Bukan paket QA')
  return {version:await call('plugin:app|version'),transactions:await call('load_transactions'),catalog:await call('load_catalog'),settings:await call('load_settings'),customers:await call('load_customers'),backup:await call('load_backup_config'),drive:await call('native_drive',{action:'available'})}
 })
 if(mode==='before'){assert.equal(result.drive.available,false);assert.ok(!fs.existsSync(out+'/android-upgrade-before.json'),'Jangan menimpa baseline')}
 else{
  const before=JSON.parse(fs.readFileSync(out+'/android-upgrade-before.json','utf8'))
  for(const key of ['transactions','catalog','settings','customers','backup'])assert.deepEqual(result[key],before[key],key+' berubah saat update')
  assert.equal(result.drive.available,true)
 }
 fs.writeFileSync(out+'/android-upgrade-'+mode+'.json',JSON.stringify(result,null,2))
 console.log(JSON.stringify({mode,version:result.version,transactions:result.transactions.length,driveAvailable:result.drive.available,integrityVerified:mode!=='before'}))
}finally{await b.close()}
