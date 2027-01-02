import {chromium} from 'playwright'
import fs from 'node:fs'
import assert from 'node:assert/strict'
const before=process.argv.includes('--before'),out='src-tauri/target/demo-label-layout';fs.mkdirSync(out,{recursive:true})
const browser=await chromium.launch({executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',headless:true}),results=[]
try{for(const width of [320,339,360,399,480,768,1024,1440])for(const theme of ['Terang','Gelap']){
 const p=await browser.newPage({viewport:{width,height:900}})
 await p.addInitScript(t=>localStorage.setItem('notacopy-demo-theme-v1',t),theme)
 await p.goto('http://localhost:5173/');await p.locator('.topbar').waitFor();await p.evaluate(()=>document.fonts.ready)
 const data=await p.locator('.topbar').evaluate(e=>{
  const rect=el=>{const r=el.getBoundingClientRect();return{x:r.x,y:r.y,width:r.width,height:r.height,right:r.right,bottom:r.bottom}}
  const brand=e.querySelector('.brand'),pills=[...e.querySelectorAll('.demo-pill')].filter(e=>e.getClientRects().length)
  return{header:rect(e),brand:brand.getClientRects().length?rect(brand):null,pills:pills.map(rect),controls:[...e.querySelectorAll('.navbar-theme-toggle,.navbar-settings,.user-avatar')].map(rect),overflow:document.documentElement.scrollWidth>innerWidth+1}
 })
 if(!before){assert.equal(data.pills.length,1);assert.equal(data.overflow,false);for(const pill of data.pills){if(data.brand)assert.ok(pill.x>=data.brand.right||pill.right<=data.brand.x||pill.y>=data.brand.bottom||pill.bottom<=data.brand.y,'Badge menutupi nama');assert.ok(pill.right<=data.header.right&&pill.bottom<=data.header.bottom)} }
 await p.screenshot({path:`${out}/${before?'before':'after'}-${width}-${theme}.png`});results.push({width,theme,...data});await p.close()
}}finally{await browser.close();fs.writeFileSync(`${out}/${before?'before':'after'}.json`,JSON.stringify(results,null,2))}
console.log(JSON.stringify({mode:before?'before':'after',cases:results.length}))
