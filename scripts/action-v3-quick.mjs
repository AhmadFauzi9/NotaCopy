import {chromium} from 'playwright'
import {inspectActions} from './action-audit-inspect.mjs'
import {writeFile} from 'node:fs/promises'
const browser=await chromium.launch({executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',headless:true}),results=[]
try{for(const theme of ['light','dark']){
 const page=await browser.newPage({viewport:{width:399,height:1000}})
 await page.addInitScript(theme=>localStorage.setItem('notacopy-demo-theme-v1',theme==='dark'?'Gelap':'Terang'),theme)
 for(const route of ['/','/transaksi','/kalkulator','/pengaturan?bagian=services']){
  await page.goto('http://localhost:5173'+route);await page.locator('.main-area main').first().waitFor()
  const controls=await page.evaluate(inspectActions);results.push({theme,route,controls})
  console.log(JSON.stringify({theme,route,bad:controls.filter(c=>c.transparent||c.textContrast<4.5||c.surfaceDistance<25).map(c=>({label:c.label,bg:c.background,parent:c.parentBackground,contrast:c.textContrast,dist:c.surfaceDistance}))}))
 }
 await page.close()
}await writeFile('artifacts/action-system-v3/quick.json',JSON.stringify(results,null,2))}finally{await browser.close()}
