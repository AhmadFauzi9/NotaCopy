import {chromium} from 'playwright'
import fs from 'node:fs/promises'
import assert from 'node:assert/strict'
const dir='src-tauri/target/service-simulation-2027-01-01';await fs.mkdir(dir,{recursive:true})
const browser=await chromium.launch({executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',headless:true}),rows=[]
try{for(const width of [320,399,768,1440])for(const theme of ['Terang','Gelap']){
 const page=await browser.newPage({viewport:{width,height:700}})
 await page.addInitScript(t=>localStorage.setItem('notacopy-demo-theme-v1',t),theme)
 await page.goto('http://localhost:5173/layanan');await page.getByRole('button',{name:'Edit Fotokopi A4',exact:true}).click()
 const modal=page.getByRole('dialog',{name:'Edit layanan dan harga',exact:true}),toggle=modal.getByRole('switch',{name:'Aktifkan harga grosir',exact:true})
 const base=Number(await modal.getByRole('spinbutton',{name:'Tarif satu sisi atau dasar',exact:true}).inputValue())
 await toggle.click();assert.equal(await modal.locator('.pricing-table').count(),0)
 const simulation=modal.locator('.service-preview-disclosure')
 await simulation.locator('summary').click();await simulation.getByRole('spinbutton',{name:'Jumlah uji harga',exact:true}).fill('5')
 assert.match(await simulation.getByRole('status').innerText(),new RegExp(`Total Rp${(base*5).toLocaleString('id-ID').replaceAll('.','\\.')}`))
 const headerY=(await modal.locator('.service-modal-heading').boundingBox()).y
 await modal.locator('.service-modal-body').evaluate(e=>{e.scrollTop=e.scrollHeight})
 const body=await modal.locator('.service-modal-body').boundingBox(),summary=await simulation.locator('summary').boundingBox()
 assert.ok(summary.y>=body.y-1&&summary.y+summary.height<=body.y+body.height+1)
 assert.ok(Math.abs((await modal.locator('.service-modal-heading').boundingBox()).y-headerY)<1)
 await modal.screenshot({path:`${dir}/${width}-${theme}.png`})
 await toggle.click();assert.equal(await simulation.locator('summary').isVisible(),true)
 rows.push({width,theme,status:'PASS_BROWSER',offSimulation:true,baseTotal:base*5,scrollReachable:true,headerFixed:true,onSimulation:true});await page.close()
}}finally{await browser.close();await fs.writeFile(`${dir}/results.json`,JSON.stringify(rows,null,2))}
