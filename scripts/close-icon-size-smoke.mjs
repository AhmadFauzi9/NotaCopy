import {chromium} from 'playwright'
import assert from 'node:assert/strict'
import fs from 'node:fs/promises'
const dir='src-tauri/target/icon-controls-2027-01-01',rows=[]
const browser=await chromium.launch({executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',headless:true})
async function check(control){await control.waitFor();const box=await control.boundingBox(),icon=await control.locator('svg').boundingBox();assert.equal(box.width,36);assert.equal(box.height,36);assert.equal(icon.width,16)}
try{for(const width of [399,1440])for(const theme of ['Terang','Gelap']){
 const page=await browser.newPage({viewport:{width,height:900}});await page.addInitScript(t=>localStorage.setItem('notacopy-demo-theme-v1',t),theme)
 await page.goto('http://localhost:5173/pengaturan?bagian=services');await page.getByRole('button',{name:'Edit Fotokopi A4',exact:true}).click()
 const modal=page.getByRole('dialog',{name:'Edit layanan dan harga',exact:true}),close=page.getByRole('button',{name:'Tutup editor layanan',exact:true});await check(close)
 if(width===399){await modal.getByRole('combobox',{name:'Jenis layanan',exact:true}).click();const choiceClose=page.getByRole('button',{name:'Tutup pilihan',exact:true});await check(choiceClose);await choiceClose.click();await modal.waitFor()}
 await close.click();await modal.waitFor({state:'detached'});rows.push({width,theme,status:'PASS_BROWSER',close:36,icon:16});await page.close()
}}finally{await browser.close();await fs.writeFile(`${dir}/close-results.json`,JSON.stringify(rows,null,2))}
