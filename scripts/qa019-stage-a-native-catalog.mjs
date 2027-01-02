import {chromium} from 'playwright'
import fs from 'node:fs'
import crypto from 'node:crypto'
import assert from 'node:assert/strict'
const out='src-tauri/target/qa019-stage-a-r8',b=await chromium.connectOverCDP('http://127.0.0.1:9239')
try{
 const p=b.contexts()[0].pages().find(p=>p.url().includes('tauri.localhost'))
 p.setDefaultTimeout(12000)
 const call=(command,args={})=>p.evaluate(({command,args})=>window.__TAURI_INTERNALS__.invoke(command,args),{command,args})
 const hash=x=>crypto.createHash('sha256').update(JSON.stringify(x)).digest('hex')
 assert.equal((await call('plugin:path|resolve_directory',{directory:13})).replaceAll('\\','/'),'C:/Users/Jipau/AppData/Roaming/id.notacopy.driveqa')
 const before=await call('load_catalog'),beforeTransactionsHash=hash(await call('load_transactions'))
 await p.goto('http://tauri.localhost/pengaturan?bagian=services')
 await p.getByRole('button',{name:'Barang ATK / Jasa',exact:true}).click()
 await p.getByRole('button',{name:'Edit Pensil',exact:true}).click()
 const modal=p.getByRole('dialog',{name:'Edit layanan dan harga',exact:true}),price=modal.getByRole('spinbutton',{name:'Tarif satu sisi atau dasar',exact:true})
 assert.equal(await price.inputValue(),'')
 await price.fill('1234')
 await modal.getByRole('button',{name:'Batal',exact:true}).click()
 const confirm=p.getByRole('alertdialog',{name:'Batalkan perubahan layanan?',exact:true})
 await confirm.getByRole('button',{name:'Buang perubahan',exact:true}).click()
 await modal.waitFor({state:'detached'})
 assert.equal(hash(await call('load_catalog')),hash(before),'Batal mengubah katalog')
 const result={at:new Date().toISOString(),status:'PASS_NATIVE_WINDOWS',cancelPreservesCatalog:true,prices:[]}
 for(const [name,value]of [['Pensil','2000'],['Pulpen','0']]){
  await p.getByRole('button',{name:'Edit '+name,exact:true}).click()
  await price.fill(value)
  await modal.getByRole('button',{name:'Simpan perubahan',exact:true}).click()
  await modal.waitFor({state:'detached'})
  const saved=(await call('load_catalog')).services.find(s=>s.name===name)
  assert.equal(saved.price,Number(value));assert.ok(!saved.initialPriceFields?.includes('price'))
  result.prices.push({name,price:saved.price,configured:true})
 }
 const after=await call('load_catalog')
 for(const s of before.services)assert.deepEqual(after.services.find(x=>x.id===s.id),s)
 assert.equal(new Set(after.services.map(s=>s.id)).size,after.services.length)
 assert.equal(hash(await call('load_transactions')),beforeTransactionsHash)
 result.legacyServicesUnchanged=true;result.transactionsUnchanged=true;result.catalogHash=hash(after);result.services=after.services.length
 await p.screenshot({path:out+'/windows-catalog-after.png',fullPage:true})
 fs.writeFileSync(out+'/windows-catalog.json',JSON.stringify(result,null,2))
 console.log(JSON.stringify(result))
}finally{await b.close()}
