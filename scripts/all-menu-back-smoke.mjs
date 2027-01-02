import {chromium} from 'playwright'
import assert from 'node:assert/strict'
import fs from 'node:fs/promises'
const dir='src-tauri/target/all-menu-back-2027-01-01';await fs.mkdir(dir,{recursive:true})
const browser=await chromium.launch({executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',headless:true}),rows=[]
try{for(const width of (process.env.NOTACOPY_QA_WIDTHS?process.env.NOTACOPY_QA_WIDTHS.split(',').map(Number):[320,399,768,1440]))for(const theme of ['Terang','Gelap']){
 const page=await browser.newPage({viewport:{width,height:1000}})
 await page.addInitScript(t=>localStorage.setItem('notacopy-demo-theme-v1',t),theme)
 for(const route of ['/','/kalkulator','/buat-nota','/transaksi','/transaksi?tab=piutang','/pesanan','/laporan','/pengaturan','/pengaturan?bagian=profile','/pengaturan/profil','/layanan','/template','/lisensi','/backup']){
  await page.goto('http://localhost:5173'+route);await page.locator('h1').first().waitFor()
  const back=page.locator('.page-heading>.header-back-icon');await back.waitFor();assert.equal(await back.count(),1,route)
  assert.equal((await back.innerText()).trim(),'');assert.ok(await back.getAttribute('aria-label'))
  const rect=await back.boundingBox(),heading=await page.locator('.page-heading').first().boundingBox(),title=await page.locator('.page-heading h1').first().boundingBox()
  assert.ok(rect.x+rect.width/2>heading.x+heading.width/2,route)
  assert.ok(Math.abs(rect.y+rect.height/2-(title.y+title.height/2))<60,route)
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1),false,route)
  if(route!=='/') {const categoryBack=route==='/pengaturan'&&await back.getAttribute('aria-label')==='Kembali ke pengaturan';await back.click();if(categoryBack)await page.locator('.settings-empty-prompt').waitFor();else await page.waitForURL(url=>url.pathname+url.search!==route)}
  rows.push({width,theme,route,status:'PASS_BROWSER',iconOnly:true,rightTitle:true,noDuplicate:true,noOverflow:true})
 }
 // React Router history: menu back should return to the in-app origin.
 await page.goto('http://localhost:5173/');await page.getByRole('link',{name:'Kalkulator',exact:true}).filter({visible:true}).first().click();await page.waitForURL('**/kalkulator')
 await page.getByRole('button',{name:'Kembali',exact:true}).click();await page.waitForURL('http://localhost:5173/')
 await page.screenshot({path:`${dir}/dashboard-${width}-${theme}.png`});await page.close()
}}finally{await browser.close();await fs.writeFile(`${dir}/results.json`,JSON.stringify(rows,null,2))}
