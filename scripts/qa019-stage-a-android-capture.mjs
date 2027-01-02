import {connectAndroidQa} from './qa019-android-cdp.mjs'
import fs from 'node:fs'
import crypto from 'node:crypto'
import assert from 'node:assert/strict'
const root='src-tauri/target/qa019-stage-a-r8',b=await connectAndroidQa()
try{
 const p=b.contexts()[0].pages()[0],call=(command,args={})=>p.evaluate(({command,args})=>window.__TAURI_INTERNALS__.invoke(command,args),{command,args})
 assert.match(await call('plugin:path|resolve_directory',{directory:13}),/id\.notacopy\.app\.goal04qa/)
 const result={at:new Date().toISOString(),status:'PASS_PERANGKAT_ANDROID',version:await call('plugin:app|version'),hashes:{}}
 for(const command of ['load_transactions','load_catalog','load_settings','load_customers','load_backup_config']){const data=await call(command);result.hashes[command]=crypto.createHash('sha256').update(JSON.stringify(data)).digest('hex');if(command==='load_transactions'){result.transactions=data.length;result.payments=data.reduce((n,t)=>n+t.payments.length,0)}}
 result.view=await p.evaluate(()=>({url:location.href,width:innerWidth,height:innerHeight,documentWidth:document.documentElement.scrollWidth,assets:[...document.scripts].map(s=>s.src)}))
 assert.ok(result.view.assets.some(a=>a.endsWith('index-BQcErOma.js')))
 result.driveAvailable=(await call('native_drive',{action:'available'})).available;assert.equal(result.driveAvailable,true)
 result.scope='Physical Android startup/native IPC/assets; visual separately recorded'
 result.visualStatus=result.view.width>0&&result.view.height>0?'AVAILABLE':'BLOCKED_0_VIEWPORT'
 if(result.visualStatus==='AVAILABLE')await p.screenshot({path:root+'/android-after-update.png',fullPage:false})
 fs.writeFileSync(root+'/android-runtime-after-update.json',JSON.stringify(result,null,2));console.log(JSON.stringify({version:result.version,transactions:result.transactions,payments:result.payments,view:result.view,driveAvailable:true,status:result.status}))
}finally{await b.close()}
