import {chromium} from 'playwright'
import fs from 'node:fs'
import assert from 'node:assert/strict'
const b=await chromium.connectOverCDP('http://127.0.0.1:9244',{timeout:10000}),out='src-tauri/target/qa019-independent'
try{
 const p=b.contexts()[0].pages()[0]
 const result=await p.evaluate(async()=>{
  const call=(c,a={})=>window.__TAURI_INTERNALS__.invoke(c,a),scope=await call('plugin:path|resolve_directory',{directory:13})
  if(!scope.includes('id.notacopy.app.goal04qa'))throw new Error('Bukan paket QA')
  const rows=await call('load_transactions'),violations=[],seen=new Set();let paymentCount=0,legacyWaiting=0
  for(const [index,t]of rows.entries()){
   if(seen.has(t.id))violations.push({row:index,issue:'duplicate-transaction-id'});seen.add(t.id)
   const total=Math.max(0,t.items.reduce((n,i)=>n+(i.calculation?i.calculation.subtotal-i.calculation.discountAmount:i.quantity*i.price-(i.discount??0)),0)-t.discount),paid=t.payments.filter(p=>!p.cancelled).reduce((n,p)=>n+p.amount,0)
   if(!Number.isSafeInteger(total)||total<0)violations.push({row:index,issue:'invalid-total'})
   if(paid>total||paid<0)violations.push({row:index,issue:'active-paid-out-of-range'})
   if(new Set(t.payments.map(p=>p.id)).size!==t.payments.length)violations.push({row:index,issue:'duplicate-payment-id'})
   if(t.payments.some(p=>!Number.isSafeInteger(p.amount)||p.amount<=0))violations.push({row:index,issue:'invalid-payment-amount'})
   if(!['Menunggu','Dalam proses','Selesai','Sudah diambil','Dibatalkan'].includes(t.status))violations.push({row:index,issue:'unknown-order-status'})
   if(t.status==='Menunggu')legacyWaiting++;paymentCount+=t.payments.length
  }
  return {at:new Date().toISOString(),version:await call('plugin:app|version'),transactionCount:rows.length,paymentCount,legacyWaiting,violations,drive:await call('native_drive',{action:'available'}),scope:'read-only actual SQLite via native IPC; no data written, no invoice identifiers or customer content saved'}
 })
 fs.writeFileSync(out+'/android-data-audit-readonly.json',JSON.stringify(result,null,2));assert.equal(result.violations.length,0)
 console.log(JSON.stringify({status:'PASS_PERANGKAT_ANDROID',transactionCount:result.transactionCount,paymentCount:result.paymentCount,consistencyViolations:result.violations.length,driveAvailable:result.drive.available,scope:result.scope}))
}finally{await b.close()}
