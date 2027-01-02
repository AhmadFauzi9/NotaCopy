import {chromium} from 'playwright'
import assert from 'node:assert/strict'
import fs from 'node:fs/promises'
const dir='src-tauri/target/services-without-activation-2027-01-01';await fs.mkdir(dir,{recursive:true});const rows=[]
const browser=await chromium.launch({executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',headless:true})
try{for(const width of [320,399,768,1440])for(const theme of ['Terang','Gelap']){
const page=await browser.newPage({viewport:{width,height:900}});await page.addInitScript(t=>localStorage.setItem('notacopy-demo-theme-v1',t),theme)
await page.goto('http://127.0.0.1:5174/pengaturan?bagian=services');await page.getByRole('button',{name:'Barang ATK / Jasa',exact:true}).click()
assert.equal(await page.getByRole('switch',{name:/Layanan aktif/}).count(),0);assert.equal(await page.locator('.catalog-service-row .badge').count(),0)
await page.getByRole('button',{name:'Edit Pulpen',exact:true}).click();const modal=page.getByRole('dialog',{name:'Edit layanan dan harga',exact:true})
await modal.getByRole('spinbutton',{name:'Tarif satu sisi atau dasar',exact:true}).fill('2500');await modal.getByRole('button',{name:'Simpan perubahan',exact:true}).click();await modal.waitFor({state:'detached'})
await page.screenshot({path:`${dir}/${width}-${theme}.png`,fullPage:true})
await page.goto('http://127.0.0.1:5174/buat-nota');await page.getByRole('combobox',{name:'Tambah ATK atau jasa',exact:true}).click();await page.getByRole('option',{name:'Pulpen',exact:true}).click();await page.waitForFunction(()=>document.querySelector('.invoice-item')?.textContent.includes('2.500'))
// Reproduce an existing catalog whose old active flag is false; reading must not write it.
await page.evaluate(()=>{const k='notacopy-demo-catalog-v1',c=JSON.parse(localStorage.getItem(k));c.services.find(s=>s.code==='ATK-PLP').active=false;localStorage.setItem(k,JSON.stringify(c))})
await page.reload();await page.getByRole('combobox',{name:'Tambah ATK atau jasa',exact:true}).click();assert.equal(await page.getByRole('option',{name:'Pulpen',exact:true}).count(),1);await page.keyboard.press('Escape')
assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem('notacopy-demo-catalog-v1')).services.find(s=>s.code==='ATK-PLP').active),false)
await page.goto('http://127.0.0.1:5174/pengaturan?bagian=services');await page.getByRole('button',{name:'Barang ATK / Jasa',exact:true}).click();await page.locator('.catalog-service-row').filter({hasText:'Pulpen'}).locator('.catalog-service-copy strong').click()
const detail=page.getByRole('dialog',{name:'Detail layanan Pulpen',exact:true});await detail.waitFor();assert.equal(await detail.getByText('Aktif',{exact:true}).count(),0);assert.equal(await detail.getByText('Nonaktif',{exact:true}).count(),0)
assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1),false)
rows.push({width,theme,status:'PASS_BROWSER',noActivationControl:true,priceImmediatelyAvailable:true,legacyInactiveAvailableWithoutWrite:true});await page.close()
}}finally{await browser.close();await fs.writeFile(`${dir}/results.json`,JSON.stringify(rows,null,2))}
