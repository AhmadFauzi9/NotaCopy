import {chromium} from 'playwright'
import fs from 'node:fs'
import assert from 'node:assert/strict'
const root='src-tauri/target/qa019-independent',mode=process.argv[2]??'inspect'
const browser=await chromium.connectOverCDP('http://127.0.0.1:9239')
try {
 const page=browser.contexts()[0].pages()[0]
 const scope=await page.evaluate(()=>window.__TAURI_INTERNALS__.invoke('plugin:path|resolve_directory',{directory:13}))
 assert.match(scope,/\\NotaCopyQA019\\AppData\\Roaming\\id\.notacopy\.driveqa$/)
 const result=await page.evaluate(async(mode)=>{
  const call=(c,a={})=>window.__TAURI_INTERNALS__.invoke(c,a)
  const version=await call('plugin:app|version')
  if(mode==='seed'){
   if(version!=='0.1.8'||(await call('load_transactions')).length)throw new Error('Seed hanya DB QA 0.1.8 kosong')
   const date=new Date().toISOString()
   await call('save_settings',{settings:{businessProfile:{name:'NotaCopy QA terisolasi',address:'Alamat pengujian',whatsapp:'',logoDataUrl:'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+aX1sAAAAASUVORK5CYII='},preferences:{invoicePrefix:'WQA',invoiceResetMethod:'continuous',appearance:'Gelap',printerPreference:'Dialog cetak Windows'},receiptTemplate:{paperFormat:'Thermal 80 mm',customWidthMm:210,customHeightMm:330,margins:{top:4,right:4,bottom:4,left:4},header:'Pengujian QA',footer:'Bukan nota usaha',showCustomer:true,showNote:true}}})
   await call('save_catalog',{catalog:{paperSizes:[{id:'a4',name:'A4',active:true,favorite:true,default:true}],services:[{id:'qa-copy',code:'FC-A4',name:'Fotocopy A4 QA',category:'Fotokopi',unit:'lembar',kind:'copy',price:500,duplexPrice:750,volumePricingEnabled:false,tiers:[],active:true}],favoriteServiceIds:['qa-copy']}})
   for(const id of ['qa-budi','qa-other'])await call('save_customer',{customer:{id,name:id==='qa-budi'?'Budi Santoso QA':'Pelanggan QA lain',kind:'Pelanggan',active:true}})
   const amounts=[50000,100000,50000,30000,25000],paid=[0,25000,25000,30000,0],statuses=['Dalam proses','Selesai','Sudah diambil','Selesai','Menunggu'],ids=[]
   for(let i=0;i<amounts.length;i++)ids.push(await call('save_transaction',{transaction:{id:'qa-upgrade-'+i,customerId:i<3?'qa-budi':'qa-other',customer:i<3?'Budi Santoso QA':'Pelanggan QA lain',date,discount:0,status:statuses[i],pinned:i===4,deadline:i===0?'2026-12-30':undefined,items:[{name:'Fotocopy A4 QA',quantity:1,price:amounts[i]}],payments:paid[i]?[{id:'qa-initial-'+i,amount:paid[i],date,method:'Tunai'}]:[],history:[{id:'qa-created-'+i,date,type:'dibuat',description:'Data QA terisolasi'}]}}))
   return {version,ids,transactions:await call('load_transactions'),settings:await call('load_settings'),catalog:await call('load_catalog'),customers:await call('load_customers'),backup:await call('load_backup_config')}
  }
  return {version,transactions:await call('load_transactions'),settings:await call('load_settings'),catalog:await call('load_catalog'),customers:await call('load_customers'),backup:await call('load_backup_config'),drive:await call('native_drive',{action:'available'})}
 },mode)
 if(mode==='seed')assert.equal(result.transactions.length,5)
 if(mode.startsWith('verify')){
  const before=JSON.parse(fs.readFileSync(root+'/windows-upgrade-seed.json','utf8'))
  for(const key of ['transactions','settings','catalog','customers','backup'])assert.deepEqual(result[key],before[key],key+' harus utuh setelah update')
  assert.equal(result.version,'0.1.9')
 }
 fs.writeFileSync(root+'/windows-upgrade-'+mode+'.json',JSON.stringify({at:new Date().toISOString(),...result},null,2))
 console.log(JSON.stringify({mode,version:result.version,transactions:result.transactions.length,drive:result.drive,verified:mode.startsWith('verify')}))
}finally{await browser.close()}
