import {chromium} from 'playwright'
import assert from 'node:assert/strict'
import fs from 'node:fs/promises'
const dir='src-tauri/target/default-goods-2027-01-01';await fs.mkdir(dir,{recursive:true})
const base=process.env.NOTACOPY_QA_URL||'http://localhost:5173'
const browser=await chromium.launch({executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',headless:true}),rows=[]
try{for(const width of [320,399,768,1440])for(const theme of ['Terang','Gelap']){
 const page=await browser.newPage({viewport:{width,height:850}})
 page.setDefaultNavigationTimeout(60000)
 await page.addInitScript(t=>localStorage.setItem('notacopy-demo-theme-v1',t),theme)
 await page.goto(base+'/pengaturan?bagian=services');await page.getByRole('button',{name:'Barang ATK / Jasa',exact:true}).click()
 assert.equal(await page.locator('.catalog-service-row').count(),8)
 assert.equal(await page.getByRole('button',{name:'Tambahkan ATK bawaan',exact:true}).count(),0)
 await page.locator('.catalog-service-row').filter({hasText:'Pulpen'}).locator('.catalog-service-copy strong').click()
 const detail=page.getByRole('dialog',{name:'Detail layanan Pulpen',exact:true});await detail.waitFor();assert.match(await detail.innerText(),/Belum diisi/)
 await detail.getByRole('button',{name:'Edit layanan',exact:true}).click()
 const edit=page.getByRole('dialog',{name:'Edit layanan dan harga',exact:true}),price=edit.getByRole('spinbutton',{name:'Tarif satu sisi atau dasar',exact:true})
 assert.equal(await price.inputValue(),'');assert.equal(await edit.getByRole('textbox',{name:'Kode layanan',exact:true}).inputValue(),'ATK-PLP')
 assert.equal(await edit.getByRole('switch',{name:'Layanan aktif',exact:true}).count(),0)
 assert.equal(await edit.getByRole('button',{name:'Simpan perubahan',exact:true}).isDisabled(),true)
 await price.fill('2500');await edit.getByRole('button',{name:'Simpan perubahan',exact:true}).click();await edit.waitFor({state:'detached'})
 assert.equal(await page.getByRole('switch',{name:'Layanan aktif Pulpen',exact:true}).count(),0)
 await page.goto(base+'/buat-nota');await page.getByRole('combobox',{name:'Tambah ATK atau jasa',exact:true}).click();await page.getByRole('option',{name:'Pulpen',exact:true}).click();await page.waitForFunction(()=>document.querySelector('.invoice-item')?.textContent?.includes('2.500'))
 // Existing catalogs are enriched immediately in memory, without a button or read-time write.
 await page.evaluate(()=>{const c=JSON.parse(localStorage.getItem('notacopy-demo-catalog-v1'));delete c.defaultGoodsVersion;c.services=c.services.filter(s=>s.itemType!=='goods');c.services.push({id:'user-pulpen',code:'MY-PULPEN',name:'Pulpen',kind:'unit',itemType:'goods',unit:'pcs',category:'ATK',price:9000,active:true,volumePricingEnabled:false,tiers:[]});localStorage.setItem('notacopy-demo-catalog-v1',JSON.stringify(c))})
 await page.goto(base+'/pengaturan?bagian=services');await page.getByRole('button',{name:'Barang ATK / Jasa',exact:true}).click();assert.equal(await page.locator('.catalog-service-row').count(),8)
 assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem('notacopy-demo-catalog-v1')).services.filter(s=>s.itemType==='goods').length),1)
 await page.getByRole('button',{name:'Edit Pensil',exact:true}).click();await edit.getByRole('spinbutton',{name:'Tarif satu sisi atau dasar',exact:true}).fill('2000');await edit.getByRole('button',{name:'Simpan perubahan',exact:true}).click();await edit.waitFor({state:'detached'})
 await page.reload();await page.getByRole('button',{name:'Barang ATK / Jasa',exact:true}).click();assert.equal(await page.locator('.catalog-service-row').count(),8)
 const c=await page.evaluate(()=>JSON.parse(localStorage.getItem('notacopy-demo-catalog-v1')))
 assert.equal(c.services.find(s=>s.id==='user-pulpen').price,9000);assert.equal(c.services.some(s=>s.id==='default-atk-plp'),false)
 assert.equal(c.defaultGoodsVersion,1)
 assert.equal(c.services.filter(s=>s.itemType==='goods'&&s.initialPriceFields?.includes('price')&&!s.active).length,6)
 assert.equal(await page.getByRole('button',{name:'Tambahkan ATK bawaan',exact:true}).count(),0)
 assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1),false)
 await page.screenshot({path:`${dir}/${width}-${theme}.png`,fullPage:true})
 await page.getByRole('button',{name:'Hapus Penghapus',exact:true}).click();await page.getByRole('button',{name:'Hapus layanan',exact:true}).click()
 await page.waitForFunction(()=>!JSON.parse(localStorage.getItem('notacopy-demo-catalog-v1')).services.some(s=>s.id==='default-atk-pgh'))
 await page.reload();await page.getByRole('button',{name:'Barang ATK / Jasa',exact:true}).click();assert.equal(await page.locator('.catalog-service-row').count(),7)
 rows.push({width,theme,status:'PASS_BROWSER',freshEightUnpriced:true,priceRequired:true,invoicePrice:2500,existingPricePreserved:9000,idempotent:true});await page.close()
}}finally{await browser.close();await fs.writeFile(`${dir}/results.json`,JSON.stringify(rows,null,2))}
