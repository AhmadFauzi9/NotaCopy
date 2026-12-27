import assert from 'node:assert/strict'
import fs from 'node:fs/promises'
import path from 'node:path'
import {execFileSync} from 'node:child_process'
import {chromium} from 'playwright'
const platform=process.env.NOTACOPY_PLATFORM||'windows',folder='docs/testing/workflow-v21'
await fs.mkdir(folder,{recursive:true})
const browser=await chromium.connectOverCDP(process.env.NOTACOPY_CDP)
let page,original,fixtureId,draftId,createdIds=[],metrics
const invoke=(name,args)=>page.evaluate(({name,args})=>window.__TAURI_INTERNALS__.invoke(name,args),{name,args})
const go=async route=>{await page.evaluate(route=>{history.pushState(null,'',route);dispatchEvent(new PopStateEvent('popstate'))},route);await page.locator('.page-heading h1').first().waitFor()}
const click=l=>l.evaluate(e=>e.click())
const shot=async name=>{if(platform==='android')await fs.writeFile(`${folder}/${platform}-${name}.png`,execFileSync(path.join(process.env.LOCALAPPDATA,'Android/Sdk/platform-tools/adb.exe'),['exec-out','screencap','-p'],{windowsHide:true,maxBuffer:16*1024*1024}));else await page.screenshot({path:`${folder}/${platform}-${name}.png`})}
try{
 page=browser.contexts()[0].pages()[0]
 assert.match(await invoke('plugin:path|resolve_directory',{directory:13}),/id\.notacopy\.(app\.goal04qa|lifecycleqa)(?:[\\/]|$)/)
 assert.equal(await invoke('load_invoice_session'),null,'Sesi aktif pengguna harus dipertahankan')
 const asset=(await fs.readFile('dist/index.html','utf8')).match(/src="([^"]+\.js)"/)[1]
 assert.ok(await page.evaluate(asset=>[...document.scripts].some(s=>new URL(s.src).pathname===asset),asset))
 original={catalog:await invoke('load_catalog'),transactions:await invoke('load_transactions'),settings:await invoke('load_settings')}
 await fs.writeFile(`${folder}/${platform}-run-before.json`,JSON.stringify(original,null,2))
 fixtureId='qa-v21-'+Date.now()
 const service={id:fixtureId,code:'QAV21',name:'Salin Percakapan QA',kind:'copy',category:'QA v21',unit:'lembar',price:330,duplexPrice:380,volumePricingEnabled:true,tiers:[],active:true,favorite:true,paperPricing:{F4:{price:330,duplexPrice:380,tiers:[{minimumQuantity:1,maximumQuantity:99,price:330,duplexPrice:380}]},A4:{price:330,duplexPrice:380,tiers:[]}}}
 await invoke('save_catalog',{catalog:{...original.catalog,services:[...original.catalog.services,service]}})
 await page.reload();await page.locator('.page-heading h1').first().waitFor()
 await go('/buat-nota');await click(page.getByRole('button',{name:'Smart Input',exact:true}))
 const input=page.getByRole('textbox',{name:'Pesan transaksi',exact:true}),follow=page.getByLabel('Lengkapi lewat percakapan',{exact:true})
 const send=async text=>{await input.fill(text);await click(page.getByRole('button',{name:'Kirim',exact:true}))}
 const count=async n=>page.waitForFunction(n=>document.querySelectorAll('.invoice-item').length===n,n,{polling:100})
 await send('QAV21 F4');await follow.getByText('Mau berapa lembar?',{exact:true}).waitFor()
 await send('50');await click(follow.getByRole('button',{name:'Satu sisi',exact:true}));await count(1)
 assert.match(await page.locator('.smart-form-record').first().innerText(),/16\.500/)
 const stableId=await page.locator('.smart-form-record').first().getAttribute('data-item-id')
 await send('yang tadi jadi 60');await count(1);await page.waitForFunction(()=>document.querySelector('.invoice-item')?.textContent.includes('60'),undefined,{polling:100})
 await click(page.locator('.smart-form-record').first().getByRole('button',{name:'Edit Item',exact:true}))
 const form=page.getByRole('form',{name:'Lengkapi layanan'})
 await click(form.getByRole('button',{name:'Ubah lembar satu sisi',exact:true}));await form.getByLabel('Lembar satu sisi',{exact:true}).fill('55')
 await form.getByRole('button',{name:'Gunakan item',exact:true}).evaluate(e=>{e.click();e.click()});await count(1)
 assert.equal(await page.locator('.smart-form-record').last().getAttribute('data-item-id'),stableId)
 await send('QAV21 F4 3 halaman 136 rangkap bolak balik');await count(2)
 await send('Pelapis KTP QA 3 buah');await follow.getByText(/Berapa harga per buah/).waitFor();await send('5000')
 await click(follow.getByRole('button',{name:'Gunakan sekali saja',exact:true}));await count(3)
 assert.match(await page.locator('.smart-form-record').last().innerText(),/15\.000/)
 await send('Potong kertas QA 2 buah');await follow.getByText(/Berapa harga per buah/).waitFor();await send('6000')
 await click(follow.getByRole('button',{name:'Simpan sebagai layanan baru',exact:true}));await count(4)
 createdIds=(await invoke('load_catalog')).services.filter(s=>!original.catalog.services.some(o=>o.id===s.id)&&s.id!==fixtureId).map(s=>s.id)
 assert.equal(createdIds.length,1)
 await send('QAV21 F4');await follow.waitFor();await send('batal');await follow.waitFor({state:'detached'});await count(4)
 metrics=await page.context().newCDPSession(page)
 for(const width of[399,320,844,1440]){await metrics.send('Emulation.setDeviceMetricsOverride',{width,height:900,deviceScaleFactor:1,mobile:width<=760});await page.waitForFunction(()=>document.documentElement.scrollWidth<=innerWidth+1,undefined,{polling:100});await shot('chat-'+width)}
 await metrics.send('Emulation.clearDeviceMetricsOverride');metrics=null
 await click(page.getByRole('button',{name:'Simpan Draft',exact:true}));await page.waitForURL('**/transaksi')
 const saved=(await invoke('load_transactions')).filter(t=>!original.transactions.some(o=>o.id===t.id));assert.equal(saved.length,1)
 draftId=saved[0].id;assert.equal(saved[0].draft,true);assert.equal(saved[0].items.length,4)
 await click(page.getByRole('tab',{name:'Draft',exact:true}))
 const row=page.locator(`.transaction-row[data-transaction-id="${draftId}"]`)
 await click(row.locator('.transaction-menu-trigger'));await click(page.getByRole('menuitem',{name:'Lihat detail',exact:true}));await click(page.getByRole('button',{name:'Edit nota',exact:true}));await page.waitForURL('**/buat-nota');await count(4)
 await page.locator('.smart-form-record').first().waitFor();assert.match(await page.locator('.smart-message-list').innerText(),/pelapis ktp qa/)
 await click(page.getByRole('link',{name:'Daftar nota',exact:true}));const leave=page.getByRole('alertdialog',{name:'Buang perubahan nota?',exact:true});if(await leave.count())await click(leave.getByRole('button',{name:'Buang perubahan',exact:true}));await page.waitForURL('**/transaksi')
 await click(page.getByRole('tab',{name:'Draft',exact:true}));await click(row.locator('.transaction-menu-trigger'));await click(page.getByRole('menuitem',{name:'Hapus draft',exact:true}));await click(page.getByRole('button',{name:'Konfirmasi',exact:true}));await row.waitFor({state:'detached'});draftId=undefined
 await go('/pengaturan?bagian=services&layanan='+fixtureId+'&kertas=F4')
 await page.getByLabel('Jumlah uji harga',{exact:true}).fill('100');await page.locator('.pricing-preview').getByText(/Tarif dasar/).waitFor()
 await click(page.getByRole('button',{name:'Tambah rentang',exact:true}));assert.equal(await page.getByLabel('Sampai kuantitas tingkat 1',{exact:true}).inputValue(),'99')
 await page.getByLabel('Tarif satu sisi tingkat 2',{exact:true}).fill('300');await click(page.getByRole('button',{name:'Simpan rentang harga',exact:true}));await page.getByText('Rentang harga tersimpan.',{exact:true}).waitFor()
 const updated=(await invoke('load_catalog')).services.find(s=>s.id===fixtureId)
 assert.deepEqual(updated.paperPricing.F4.tiers.map(t=>[t.minimumQuantity,t.maximumQuantity]),[[1,99],[100,null]])
 await shot('price-ranges')
 assert.deepEqual(await invoke('load_transactions'),original.transactions)
 assert.deepEqual(await invoke('load_settings'),original.settings)
 await fs.writeFile(`${folder}/${platform}-result.json`,JSON.stringify({native:true,physicalTouch:false,conversation:true,quickReply:true,correction:true,editStableId:true,doubleConfirmOneItem:true,customOnce:true,explicitMasterSave:true,draftCustomAndChatRestored:true,pagesOddManyCopies:true,explicitRangesPersist:true,outsideRangeBase:true,responsive:true,transactionsUnchanged:true},null,2))
 console.log('PASS native v2.1 '+platform+': conversation, custom, draft, explicit ranges, SQLite and layout')
}finally{
 if(metrics)await metrics.send('Emulation.clearDeviceMetricsOverride')
 if(original){
  if(!draftId&&await invoke('load_invoice_session')===null){const current=await invoke('load_catalog');await invoke('save_catalog',{catalog:{...current,services:current.services.filter(s=>s.id!==fixtureId&&!createdIds.includes(s.id))}});await page.reload()}
  else console.log('Fixture/sesi uji dipertahankan untuk diagnosis; tidak membuang input otomatis')
 }
 await browser.close()
}
