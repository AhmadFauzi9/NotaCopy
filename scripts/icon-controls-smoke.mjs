import {chromium} from 'playwright'
import fs from 'node:fs/promises'
import assert from 'node:assert/strict'
const dir='src-tauri/target/icon-controls-2027-01-01',before=process.argv.includes('--before');await fs.mkdir(dir,{recursive:true})
const browser=await chromium.launch({executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',headless:true}),rows=[]
const sizes=async locator=>locator.evaluateAll(es=>es.filter(e=>e.getClientRects().length).map(e=>{const r=e.getBoundingClientRect();return{width:Math.round(r.width*100)/100,height:Math.round(r.height*100)/100}}))
try{for(const width of [320,399,768,1440])for(const theme of ['Terang','Gelap']){
 const page=await browser.newPage({viewport:{width,height:900}})
 await page.addInitScript(t=>localStorage.setItem('notacopy-demo-theme-v1',t),theme)
 await page.goto('http://localhost:5173/buat-nota');await page.locator('.service-choice').filter({hasText:'Fotokopi A4'}).first().click()
 const controls=await sizes(page.locator('.invoice-item-actions>button'))
 if(!before){for(const s of controls){assert.equal(s.width,36);assert.equal(s.height,36)}
  const toggle=page.getByRole('button',{name:'Ubah item 1',exact:true});await toggle.click();assert.equal(await page.locator('.invoice-item-editor').count(),0);await toggle.click();await page.locator('.invoice-item-editor').waitFor()
  await page.getByRole('button',{name:'Bayar / Simpan',exact:true}).filter({visible:true}).click();const modal=page.getByRole('dialog',{name:'Pembayaran',exact:true});await modal.waitFor();await page.getByRole('button',{name:'Kembali ke item',exact:true}).click();await modal.waitFor({state:'detached'})
  const arrows=await sizes(page.locator('.service-carousel-nav,.carousel-arrow'));for(const a of arrows){assert.equal(a.width,36);assert.equal(a.height,36)}
  await page.screenshot({path:`${dir}/${width}-${theme}.png`})
  await page.getByRole('button',{name:'Hapus item 1',exact:true}).click();assert.equal(await page.locator('.invoice-item').count(),0)
 }
 await page.goto('http://localhost:5173/transaksi');await page.locator('.transaction-menu-trigger').first().waitFor({state:'attached'})
 const excluded={menus:await sizes(page.locator('.transaction-menu-trigger')),payments:await sizes(page.locator('.payment-shortcut,.payment-settled,.payment-draft,.payment-deleted,.payment-cancelled'))}
 if(!before){const baseline=JSON.parse(await fs.readFile(`${dir}/before.json`,'utf8'));assert.deepEqual(excluded,baseline.find(r=>r.width===width&&r.theme===theme).excluded)}
 rows.push({width,theme,status:before?'BASELINE':'PASS_BROWSER',controls,excluded});await page.close()
}}finally{await browser.close();await fs.writeFile(`${dir}/${before?'before':'results'}.json`,JSON.stringify(rows,null,2))}
