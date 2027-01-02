import {chromium} from 'playwright'
import assert from 'node:assert/strict'
import fs from 'node:fs/promises'
const dir='src-tauri/target/form-height-2027-01-01';await fs.mkdir(dir,{recursive:true})
const browser=await chromium.launch({executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',headless:true}),rows=[]
const selector='input:not(.manager-search>input):not([type=checkbox]):not([type=radio]):not([type=hidden]):not([type=file]):not([type=range]):not([type=color]),select,textarea,.choice-select-trigger,.service-paper-value,.manager-search,label:has(>input[type=radio]),[role=radio]'
try{for(const width of [320,399,768,1440])for(const theme of ['Terang','Gelap']){
 const page=await browser.newPage({viewport:{width,height:1000}})
 await page.addInitScript(t=>localStorage.setItem('notacopy-demo-theme-v1',t),theme)
 for(const route of ['/kalkulator','/buat-nota','/transaksi','/pesanan','/laporan','/pengaturan?bagian=profile','/pengaturan?bagian=services','/pengaturan?bagian=customers','/pengaturan?bagian=receipt','/pengaturan?bagian=printer','/pengaturan?bagian=backup']){
  await page.goto('http://localhost:5173'+route);await page.locator('h1').first().waitFor()
  if(route.includes('services'))await page.getByRole('button',{name:/^Edit /}).first().click()
  const controls=await page.locator(selector).evaluateAll(es=>es.filter(e=>e.getClientRects().length).map(e=>({name:e.getAttribute('aria-label')||e.tagName,height:e.getBoundingClientRect().height})))
  for(const c of controls)assert.equal(Math.round(c.height),32,JSON.stringify({width,theme,route,...c}))
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1),false,route)
  rows.push({width,theme,route,controls:controls.length,status:'PASS_BROWSER'})
 }
 await page.screenshot({path:`${dir}/after-${width}-${theme}.png`,fullPage:true});await page.close()
}}finally{await browser.close();await fs.writeFile(`${dir}/results.json`,JSON.stringify(rows,null,2))}
