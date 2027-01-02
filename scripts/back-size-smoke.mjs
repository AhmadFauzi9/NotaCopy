import {chromium} from 'playwright'
import fs from 'node:fs/promises'
import assert from 'node:assert/strict'
const dir='src-tauri/target/back-size-2027-01-01';await fs.mkdir(dir,{recursive:true})
const browser=await chromium.launch({executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',headless:true}),rows=[]
try{for(const width of [320,399,768,1440])for(const theme of ['Terang','Gelap']){
 const page=await browser.newPage({viewport:{width,height:900}})
 await page.addInitScript(t=>localStorage.setItem('notacopy-demo-theme-v1',t),theme)
 await page.goto('http://localhost:5173/pengaturan?bagian=profile')
 const back=page.getByRole('button',{name:'Kembali ke pengaturan',exact:true});await back.waitFor()
 const dimensions=await back.evaluate(e=>{const r=e.getBoundingClientRect(),i=e.querySelector('svg').getBoundingClientRect(),touch=getComputedStyle(e,'::after');return{width:r.width,height:r.height,icon:i.width,touch:touch.width}})
 assert.equal(dimensions.width,36);assert.equal(dimensions.height,36);assert.equal(dimensions.icon,16)
 if(width<=1023){assert.equal(dimensions.touch,'48px');assert.equal(await back.evaluate(e=>{const r=e.getBoundingClientRect();return e.contains(document.elementFromPoint(r.x+r.width/2+21,r.y+r.height/2))}),true)}
 await page.screenshot({path:`${dir}/${width}-${theme}.png`});await back.click();await page.waitForURL('**/pengaturan')
 await page.goto('http://localhost:5173/pesanan');const menu=page.getByRole('button',{name:'Kembali',exact:true});await menu.waitFor();assert.equal((await menu.boundingBox()).height,36)
 rows.push({width,theme,status:'PASS_BROWSER',...dimensions});await page.close()
}}finally{await browser.close();await fs.writeFile(`${dir}/results.json`,JSON.stringify(rows,null,2))}
