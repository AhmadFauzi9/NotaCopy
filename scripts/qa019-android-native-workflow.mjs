import {chromium} from 'playwright'
import fs from 'node:fs'
import assert from 'node:assert/strict'
const out='src-tauri/target/qa019-independent',b=await chromium.connectOverCDP('http://127.0.0.1:9244',{timeout:10000})
try{
 const p=b.contexts()[0].pages()[0],call=(command,args={})=>p.evaluate(({command,args})=>window.__TAURI_INTERNALS__.invoke(command,args),{command,args})
 assert.match(await call('plugin:path|resolve_directory',{directory:13}),/id\.notacopy\.app\.goal04qa/)
 const date=new Date().toISOString(),id=await call('save_transaction',{transaction:{id:'qa-android-legacy-order-1012',customer:'Pelanggan legacy QA Android',date,status:'Menunggu',pinned:false,discount:0,items:[{name:'Print legacy QA',price:20000,quantity:1}],payments:[],history:[{id:'qa-android-legacy-created',date,type:'dibuat',description:'Fixture kompatibilitas data Menunggu lama'}]}}),changes=[]
 for(const [index,status]of ['Selesai','Sudah diambil','Dalam proses'].entries()){
  const t=(await call('load_transactions')).find(t=>t.id===id)
  await call('save_transaction',{transaction:{...t,status,pinned:index!==2,history:[...t.history,{id:'qa-android-status-'+index,date,type:'status-pesanan',description:'Pengujian transisi QA',before:t.status,after:status}]}})
  const after=(await call('load_transactions')).find(t=>t.id===id);assert.equal(after.status,status);assert.deepEqual(after.payments,[]);changes.push({status,pinned:after.pinned})
 }
 const schedule=(action,config)=>call('native_drive',{action,...(config?{config}:{})}),before=await schedule('scheduleStatus')
 assert.equal(before.config.enabled,false)
 const config={enabled:false,background:false,frequency:'daily',weekday:0,time:'21:00'},saved=await schedule('scheduleSave',config);assert.deepEqual(saved.config,config)
 await assert.rejects(()=>schedule('scheduleSave',{...config,time:'29:99'}))
 await schedule('scheduleSave',before.config);const after=await schedule('scheduleStatus');assert.deepEqual(after.config,before.config);assert.equal(after.background.registered,false)
 fs.writeFileSync(out+'/android-native-workflow.json',JSON.stringify({at:new Date().toISOString(),status:'PASS_PERANGKAT_ANDROID',scope:'native IPC status/save and disabled schedule; NOT physical taps or natural background upload',legacyOrderId:id,changes,paymentsUnaffected:true,historyCount:4,scheduleConfigRestored:true,workManagerRegistered:after.background.registered},null,2))
 console.log('PASS physical Android native IPC:legacy status transitions,pin,unchanged payments,disabled schedule validation/restoration')
}finally{await b.close()}
