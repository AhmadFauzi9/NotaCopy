import {chromium} from 'playwright'
import assert from 'node:assert/strict'
import fs from 'node:fs/promises'
const dir='src-tauri/target/invoice-search-size-2027-01-01';await fs.mkdir(dir,{recursive:true})
const browser=await chromium.launch({executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',headless:true}),rows=[]
try{for(const width of [320,399,768,1440])for(const theme of ['Terang','Gelap']){
 const page=await browser.newPage({viewport:{width,height:1000}})
 await page.addInitScript(t=>localStorage.setItem('notacopy-demo-theme-v1',t),theme)
 await page.goto('http://localhost:5173/transaksi')
 await page.locator('summary').filter({hasText:'Cari dan filter nota'}).click()
 const filters=page.locator('.manager-filters')
 const rects=await filters.locator('.manager-search,.choice-select-trigger,input[type=date]').evaluateAll(es=>es.filter(e=>e.getClientRects().length).map(e=>({height:e.getBoundingClientRect().height,y:e.getBoundingClientRect().y})))
 assert.equal(rects.length,6)
 for(const r of rects)assert.equal(Math.round(r.height),32)
 assert.ok(Math.abs(rects[0].y-rects[1].y)<2)
 const input=page.getByRole('textbox',{name:'Cari nomor nota atau pelanggan',exact:true});await input.fill('Alya')
 assert.equal(await input.inputValue(),'Alya')
 await filters.screenshot({path:`${dir}/${width}-${theme}.png`})
 rows.push({width,theme,height:32,aligned:true,status:'PASS_BROWSER'});await page.close()
}}finally{await browser.close();await fs.writeFile(`${dir}/results.json`,JSON.stringify(rows,null,2))}
