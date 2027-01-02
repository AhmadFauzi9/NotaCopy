import assert from 'node:assert/strict'
import fs from 'node:fs/promises'
import {chromium} from 'playwright'
const folder='src-tauri/target/custom-atk-2027-01-01',browser=await chromium.launch({executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',headless:true}),rows=[]
try{for(const width of [320,399,768,1440])for(const theme of ['Terang','Gelap']){
 const page=await browser.newPage({viewport:{width,height:1000}})
 await page.addInitScript(t=>localStorage.setItem('notacopy-demo-theme-v1',t),theme)
 await page.goto((process.env.NOTACOPY_QA_URL||'http://localhost:5173')+'/buat-nota')
 await page.getByRole('button',{name:'Smart Input',exact:true}).click()
 const toggle=page.getByRole('button',{name:/^Rekap item /});if(await toggle.isVisible())await toggle.click()
 // Expanded invisible touch targets may contribute to scrollWidth; inspect visible controls.
 const geometry=await page.locator('#smart-recap .panel-heading').evaluate(e=>{const r=e.getBoundingClientRect(),rects=[...e.children].filter(c=>c.getClientRects().length).map(c=>c.getBoundingClientRect());return{overflow:rects.some(c=>c.left<r.left-1||c.right>r.right+1),overlap:rects.some((a,i)=>rects.some((b,j)=>i<j&&Math.min(a.right,b.right)-Math.max(a.left,b.left)>1&&Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top)>1)),outOfViewport:r.left<0||r.right>innerWidth+1}})
 assert.deepEqual(geometry,{overflow:false,overlap:false,outOfViewport:false})
 await page.getByRole('button',{name:'Custom / ATK',exact:true}).click()
 const dialog=page.getByRole('dialog',{name:'Item custom dan ATK',exact:true})
 await dialog.getByRole('textbox',{name:'Nama barang / jasa',exact:true}).fill('Map QA')
 await dialog.getByRole('spinbutton',{name:'Jumlah item custom',exact:true}).fill('2')
 await dialog.getByRole('spinbutton',{name:'Harga item custom',exact:true}).fill('1000')
 await dialog.getByRole('button',{name:'Tambah ke nota',exact:true}).click();await dialog.waitFor({state:'detached'})
 assert.equal(await page.locator('.invoice-item').count(),1)
 await page.screenshot({path:`${folder}/smart-recap-${width}-${theme}.png`,fullPage:true})
 const close=page.getByRole('button',{name:'Tutup rekap',exact:true});if(await close.isVisible())await close.click()
 await page.getByRole('textbox',{name:'Pesan transaksi',exact:true}).fill('yang tadi jadi 3')
 await page.getByRole('button',{name:'Kirim',exact:true}).click()
 await page.waitForFunction(()=>document.querySelector('.invoice-item')?.textContent.includes('3 pcs'))
 assert.equal(await page.locator('.invoice-item').count(),1)
 assert.equal(await page.evaluate(()=>localStorage.getItem('notacopy-demo-catalog-v1')),null)
 rows.push({width,theme,status:'PASS_BROWSER',geometry,customEntryFromSmart:true,contextCorrectionSameItem:true,masterNotWritten:true});await page.close()
}await fs.writeFile(`${folder}/smart-recap-results.json`,JSON.stringify(rows,null,2));console.log(JSON.stringify({result:'PASS_BROWSER',combinations:rows.length}))}finally{await browser.close()}
