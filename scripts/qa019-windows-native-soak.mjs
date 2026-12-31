import {chromium} from 'playwright'
import assert from 'node:assert/strict'
import fs from 'node:fs'
const out='src-tauri/target/qa019-independent',b=await chromium.connectOverCDP('http://127.0.0.1:9239')
try{
 const p=b.contexts()[0].pages()[0],call=(command,args={})=>p.evaluate(({command,args})=>window.__TAURI_INTERNALS__.invoke(command,args),{command,args})
 assert.match(await call('plugin:path|resolve_directory',{directory:13}),/\\NotaCopyQA019\\AppData\\Roaming\\id\.notacopy\.driveqa$/)
 const before=await call('load_transactions'),date=new Date().toISOString(),ids=[]
 for(let i=0;i<50;i++){
  const existing=before.find(t=>t.notes==='QA-NATIVE-SOAK-'+i)
  ids.push(existing?.id??await call('save_transaction',{transaction:{id:'qa-native-soak-request-'+i,customerId:'qa-other',customer:'Pelanggan QA lain',date,status:'Dalam proses',notes:'QA-NATIVE-SOAK-'+i,items:[{name:'Fotocopy QA',price:1000,quantity:100}],discount:0,payments:[],history:[{id:'native-soak-created-'+i,date,type:'dibuat',description:'Pengujian native terisolasi'}]}}))
 }
 for(let i=0;i<30;i++)await call('add_transaction_payment',{request:{transactionId:ids[i],payment:{id:'native-soak-pay-'+i,amount:i<15?25000:100000,date:(await call('load_transactions')).find(t=>t.id===ids[i]).date,method:'Tunai'}}})
 for(let i=0;i<20;i++){
  const t=(await call('load_transactions')).find(t=>t.id===ids[i]),status=i<10?'Selesai':'Sudah diambil'
  if(t.status!==status)await call('save_transaction',{transaction:{...t,status,history:[...(t.history??[]),{id:'native-soak-status-'+i,date,type:'status-pesanan',description:'Perubahan status pengujian',before:t.status,after:status}]}})
 }
 const after=await call('load_transactions'),rows=after.filter(t=>ids.includes(t.id))
 assert.equal(rows.length,50);assert.equal(new Set(ids).size,50)
 assert.equal(rows.reduce((n,t)=>n+t.payments.length,0),30)
 assert.equal(rows.reduce((n,t)=>n+t.payments.reduce((s,p)=>s+p.amount,0),0),1875000)
 assert.equal(rows.filter(t=>t.status==='Selesai').length,10);assert.equal(rows.filter(t=>t.status==='Sudah diambil').length,10)
 const failures=[]
 for(const [name,cmd,args] of [
  ['requires-google-account','native_drive',{action:'scheduleSave',config:{enabled:true,background:true,frequency:'daily',weekday:0,time:'21:00'}}],
  ['reject-ungranted-backup-path','create_local_backup',{path:'C:/Users/Public/NotaCopy-QA019-20261231/unauthorized.sqlite'}],
  ['reject-ungranted-restore-path','restore_local_backup',{path:'C:/Users/Public/NotaCopy-QA019-20261231/unauthorized.sqlite'}],
 ]){await assert.rejects(()=>call(cmd,args),e=>{failures.push({name,message:String(e)});return true})}
 fs.writeFileSync(out+'/windows-native-soak.json',JSON.stringify({at:new Date().toISOString(),status:'PASS_NATIVE_WINDOWS',scope:'50 native IPC SQLite saves,30 payments,20 status changes; not50 UI invoice forms',transactions:50,payments:30,statusChanges:20,paid:1875000,guards:failures,ids},null,2))
 fs.writeFileSync(out+'/windows-native-before-restarts.json',JSON.stringify({transactions:after,settings:await call('load_settings'),catalog:await call('load_catalog'),customers:await call('load_customers')},null,2))
 console.log('PASS native installed Windows:50 invoices,30 payments,20 status changes;3 safety guards')
}finally{await b.close()}
