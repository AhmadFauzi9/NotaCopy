import {chromium} from 'playwright'
import assert from 'node:assert/strict'
import fs from 'node:fs/promises'
const dir='src-tauri/target/back-navigation-2027-01-01';await fs.mkdir(dir,{recursive:true})
const browser=await chromium.launch({executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',headless:true}),rows=[]
async function check(button){await button.waitFor();assert.equal((await button.innerText()).trim(),'');assert.ok(await button.getAttribute('aria-label'));assert.equal(await button.locator('svg').count(),1);assert.equal(await button.evaluate(e=>{const h=e.closest('header'),r=e.getBoundingClientRect(),p=h.getBoundingClientRect();return r.x+r.width/2>p.x+p.width/2&&r.right<=p.right+1}),true)}
try{for(const width of [320,399,768,1440])for(const theme of ['Terang','Gelap']){
 const page=await browser.newPage({viewport:{width,height:1000}})
 await page.addInitScript(t=>localStorage.setItem('notacopy-demo-theme-v1',t),theme)
 await page.goto('http://localhost:5173/pengaturan?bagian=profile')
 if(width<=900){const back=page.getByRole('button',{name:'Kembali ke pengaturan',exact:true});await check(back);await page.screenshot({path:`${dir}/settings-${width}-${theme}.png`});await back.click();await page.getByRole('navigation',{name:'Kategori pengaturan',exact:true}).waitFor()}
 await page.goto('http://localhost:5173/pengaturan?bagian=services&dari=kalkulator')
 const calcBack=page.getByRole('button',{name:'Kembali ke kalkulator',exact:true});await check(calcBack);await calcBack.click();await page.waitForURL('**/kalkulator')
 await page.goto('http://localhost:5173/buat-nota');await page.locator('.service-choice').filter({hasText:'Fotokopi A4'}).first().click()
 await page.getByRole('button',{name:'Bayar / Simpan',exact:true}).filter({visible:true}).click()
 const back=page.getByRole('button',{name:'Kembali ke item',exact:true});await check(back);await back.click();await page.getByRole('dialog',{name:'Pembayaran',exact:true}).waitFor({state:'detached'})
 assert.equal(await page.locator('.invoice-item').count(),1)
 await page.goto('http://localhost:5173/tidak-ada-qa');const home=page.getByRole('link',{name:'Kembali ke Dashboard',exact:true});await check(home);await home.click();await page.waitForURL('http://localhost:5173/')
 rows.push({width,theme,status:'PASS_BROWSER',iconOnly:true,rightHeader:true,settingsBack:true,calculatorBack:true,checkoutBackKeepsItem:true,fallbackHome:true});await page.close()
}}finally{await browser.close();await fs.writeFile(`${dir}/results.json`,JSON.stringify(rows,null,2))}
