import {chromium} from 'playwright'
import fs from 'node:fs/promises'
import assert from 'node:assert/strict'
const dir='src-tauri/target/service-range-layer-2027-01-01';await fs.mkdir(dir,{recursive:true})
const browser=await chromium.launch({executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',headless:true}),rows=[]
try{for(const width of [320,399,768,1440])for(const theme of ['Terang','Gelap']){
 const page=await browser.newPage({viewport:{width,height:1000}})
 await page.addInitScript(t=>localStorage.setItem('notacopy-demo-theme-v1',t),theme)
 await page.goto('http://localhost:5173/layanan');await page.getByRole('button',{name:'Edit Fotokopi A4',exact:true}).click()
 const parent=page.getByRole('dialog',{name:'Edit layanan dan harga',exact:true}),trigger=parent.locator('.pricing-range-summary').first()
 // Desktop normally uses inline bounds; exercise the same shared modal trigger too.
 await trigger.evaluate(e=>e.click())
 const child=page.getByRole('alertdialog',{name:'Ubah rentang',exact:true});await child.waitFor()
 const z=await page.evaluate(()=>({parent:Number(getComputedStyle(document.querySelector('.preview-overlay')).zIndex),overlay:Number(getComputedStyle(document.querySelector('.pricing-range-overlay')).zIndex),child:Number(getComputedStyle(document.querySelector('.pricing-range-dialog')).zIndex)}))
 assert.ok(z.child>z.overlay&&z.overlay>z.parent)
 assert.equal(await child.evaluate(e=>{const r=e.getBoundingClientRect();return e.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))}),true)
 assert.equal(await child.evaluate(e=>e.contains(document.activeElement)),true)
 await child.getByRole('spinbutton',{name:'Sampai rentang',exact:true}).fill('120')
 await child.screenshot({path:`${dir}/${width}-${theme}.png`})
 await child.getByRole('button',{name:'Gunakan rentang',exact:true}).click();await child.waitFor({state:'detached'});await parent.waitFor()
 await trigger.evaluate(e=>e.click());await child.waitFor();assert.equal(await child.getByRole('spinbutton',{name:'Sampai rentang',exact:true}).inputValue(),'120')
 await page.keyboard.press('Escape');await child.waitFor({state:'detached'});await parent.waitFor()
 await parent.getByRole('button',{name:'Batal',exact:true}).click();await page.getByRole('button',{name:'Buang perubahan',exact:true}).click();await parent.waitFor({state:'detached'})
 assert.equal(await page.evaluate(()=>localStorage.getItem('notacopy-demo-catalog-v1')),null)
 rows.push({width,theme,status:'PASS_BROWSER',z,topHit:true,focus:true,apply:true,escapeClosesChildOnly:true,cancelNoWrite:true});await page.close()
}}finally{await browser.close();await fs.writeFile(`${dir}/results.json`,JSON.stringify(rows,null,2))}
