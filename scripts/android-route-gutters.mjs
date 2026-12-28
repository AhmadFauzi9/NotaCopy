import {chromium} from 'playwright'
import fs from 'node:fs/promises'
import assert from 'node:assert/strict'
const browser=await chromium.launch({executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',headless:true}),result=[]
try{
 for(const width of [399,768])for(const route of ['/','/kalkulator','/buat-nota','/transaksi','/pesanan','/layanan','/pengaturan','/template','/backup','/laporan']){
  const page=await browser.newPage({viewport:{width,height:1000},hasTouch:true,userAgent:'Mozilla/5.0 (Linux; Android 13) AppleWebKit/537.36 Chrome/130.0 Mobile Safari/537.36'})
  await page.goto('http://localhost:5173'+route);await page.locator('.topbar').waitFor();await page.waitForTimeout(200)
  const geometry=await page.locator('.main-area>main').evaluate(main=>{const root=main.firstElementChild,r=root.getBoundingClientRect(),s=getComputedStyle(root);return{class:root.className,gutter:r.x+parseFloat(s.paddingLeft),right:innerWidth-r.right+parseFloat(s.paddingRight),overflow:document.documentElement.scrollWidth-innerWidth}})
  assert.ok(geometry.gutter>=12,`${width} ${route}: gutter ${geometry.gutter}`);assert.ok(geometry.right>=12,`${width} ${route}: right gutter`);assert.ok(geometry.overflow<=1,`${width} ${route}: overflow`)
  result.push({width,route,...geometry})
  if(width===399&&['/template','/backup'].includes(route))await page.screenshot({path:`docs/testing/android-feedback-web/${route.slice(1)}-399.png`,fullPage:true})
  await page.close()
 }
 await fs.writeFile('docs/testing/android-feedback-web/route-gutters.json',JSON.stringify(result,null,2))
 console.log(`PASS ${result.length} route/viewport checks: 399/768 mobile layout with Android user-agent, gutters >=12px, no horizontal overflow`)
}finally{await browser.close()}
