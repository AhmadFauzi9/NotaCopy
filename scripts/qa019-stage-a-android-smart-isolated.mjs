import {connectAndroidQa} from './qa019-android-cdp.mjs'
import {DatabaseSync} from 'node:sqlite'
import crypto from 'node:crypto'
import fs from 'node:fs'
import assert from 'node:assert/strict'
const root='src-tauri/target/qa019-stage-a-r8',b=await connectAndroidQa(),hash=x=>crypto.createHash('sha256').update(JSON.stringify(x)).digest('hex')
let call,p,original,staged=false
try{
 p=b.contexts()[0].pages()[0];call=(command,args={})=>p.evaluate(({command,args})=>window.__TAURI_INTERNALS__.invoke(command,args),{command,args})
 assert.match(await call('plugin:path|resolve_directory',{directory:13}),/id\.notacopy\.app\.goal04qa/)
 const db=new DatabaseSync(root+'/android-before-update.sqlite',{readOnly:true}),row=db.prepare("SELECT value_json FROM app_settings WHERE key='invoice_workspace'").get();db.close()
 original=row?JSON.parse(row.value_json):await call('load_invoice_session')
 assert.equal(original?.version,1,'Fixture memerlukan workspace QA existing yang sudah diamankan')
 await p.goto('http://tauri.localhost/transaksi');await p.locator('main').first().waitFor()
 const session={...original,requestId:crypto.randomUUID(),editingId:undefined,items:[],customer:'',customerId:'',notes:'',deadline:'',paidAmount:'0',smartInput:undefined,checkout:false,dirty:false,orderStatus:'Selesai'}
 await call('save_invoice_session',{session});staged=true
 await import('./qa019-stage-a-android-smart.mjs')
}finally{
 if(staged){
  await p.goto('http://tauri.localhost/transaksi');await p.locator('main').first().waitFor()
  await call('save_invoice_session',{session:original})
  assert.equal(hash(await call('load_invoice_session')),hash(original),'Input awal belum dipulihkan')
  fs.writeFileSync(root+'/android/smart-workspace-isolation.json',JSON.stringify({at:new Date().toISOString(),originalInputRestored:true,originalItems:original.items.length,originalWorkspaceHash:hash(original),scope:'Temporary QA workspace only; original invoice input restored from pre-update safety snapshot'},null,2))
 }
 await b.close()
}
