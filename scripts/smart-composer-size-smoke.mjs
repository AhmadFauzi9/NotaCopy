import {chromium} from 'playwright'
import assert from 'node:assert/strict'
import fs from 'node:fs/promises'
const dir='src-tauri/target/smart-composer-size-2027-01-01';await fs.mkdir(dir,{recursive:true})
const browser=await chromium.launch({executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',headless:true}),rows=[]
try{for(const width of [320,399,768,1440])for(const theme of ['Terang','Gelap']){
 const page=await browser.newPage({viewport:{width,height:1000}})
 await page.addInitScript(t=>localStorage.setItem('notacopy-demo-theme-v1',t),theme)
 await page.goto('http://localhost:5173/buat-nota');await page.getByRole('button',{name:'Smart Input',exact:true}).click()
 const form=page.locator('.smart-message-form'),rects=await form.locator('button,textarea').evaluateAll(es=>es.map(e=>{const r=e.getBoundingClientRect();return{height:r.height,y:r.y,width:r.width}}))
 for(const r of rects)assert.equal(Math.round(r.height),32)
 assert.ok(Math.max(...rects.map(r=>r.y))-Math.min(...rects.map(r=>r.y))<2)
 const input=page.getByRole('textbox',{name:'Pesan transaksi',exact:true}),send=page.getByRole('button',{name:'Kirim',exact:true})
 assert.equal(await send.isDisabled(),true);await input.fill('fc a4 5 lembar satu sisi');await send.click()
 await page.locator('.smart-message-list').getByText('fc a4 5 lembar satu sisi',{exact:true}).last().waitFor()
 await form.screenshot({path:`${dir}/${width}-${theme}.png`})
 rows.push({width,theme,height:32,aligned:true,send:true,status:'PASS_BROWSER'});await page.close()
}}finally{await browser.close();await fs.writeFile(`${dir}/results.json`,JSON.stringify(rows,null,2))}
