import {chromium} from 'playwright'
import {mkdir,writeFile,readFile,readdir} from 'node:fs/promises'
import {createHash} from 'node:crypto'
const dir='artifacts/orders-simplification'
await mkdir(`${dir}/before`,{recursive:true})
async function filesAt(path){const entries=await readdir(path,{withFileTypes:true});return(await Promise.all(entries.map(e=>e.isDirectory()?filesAt(`${path}/${e.name}`):`${path}/${e.name}`))).flat()}
const paths=[...await filesAt('src'),...await filesAt('src-tauri/src')]
const hashes=Object.fromEntries(await Promise.all(paths.map(async path=>[path,createHash('sha256').update(await readFile(path)).digest('hex')])))
await writeFile(`${dir}/source-before.json`,JSON.stringify(hashes,null,2))
const browser=await chromium.launch({executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',headless:true})
const measurements=[]
try{for(const width of[320,399,768,1440])for(const theme of['light','dark']){
 const page=await browser.newPage({viewport:{width,height:1000}})
 await page.addInitScript(t=>localStorage.setItem('notacopy-demo-theme-v1',t==='dark'?'Gelap':'Terang'),theme)
 for(const [name,url,ready] of[['pesanan','/pesanan','.orders-table'],['piutang','/transaksi?tab=piutang','.receivable-card']]){
  await page.goto('http://localhost:5174'+url);await page.locator(ready).first().waitFor()
  await page.addStyleTag({content:'*,*::before,*::after{animation:none!important;transition:none!important}'})
  await page.mouse.move(0,0);await page.screenshot({path:`${dir}/before/${name}-${theme}-${width}.png`,fullPage:true})
  if(name==='pesanan')await page.locator('.orders-table tbody tr').first().screenshot({path:`${dir}/before/card-${theme}-${width}.png`})
  const selectors=['.topbar','.sidebar','.bottom-nav','.orders-table tbody tr','.orders-table .invoice-identity-heading','.orders-table .transaction-mobile-summary-box']
  const styles=await page.evaluate(selectors=>Object.fromEntries(selectors.map(selector=>{const e=document.querySelector(selector);if(!e)return[selector,null];const s=getComputedStyle(e),r=e.getBoundingClientRect();return[selector,{display:s.display,font:s.font,fontSize:s.fontSize,color:s.color,bg:s.backgroundColor,border:s.border,radius:s.borderRadius,padding:s.padding,gap:s.gap,width:r.width,height:r.height}]})),selectors)
  measurements.push({name,width,theme,styles})
 }
 await page.close()
}await writeFile(`${dir}/before/measurements.json`,JSON.stringify(measurements,null,2));console.log(`Captured ${measurements.length} baseline pages; source hashes saved`)}finally{await browser.close()}
