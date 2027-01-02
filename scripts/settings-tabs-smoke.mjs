import {chromium} from 'playwright'
import fs from 'node:fs/promises'
import assert from 'node:assert/strict'
const dir='src-tauri/target/settings-tabs-2027-01-01',before=process.argv.includes('--before');await fs.mkdir(dir,{recursive:true})
const browser=await chromium.launch({executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',headless:true}),rows=[]
try{for(const width of [320,399,768,1440])for(const theme of ['Terang','Gelap']){
 const page=await browser.newPage({viewport:{width,height:1000}})
 await page.addInitScript(t=>localStorage.setItem('notacopy-demo-theme-v1',t),theme)
 await page.goto('http://localhost:5173/pengaturan')
 const nav=page.getByRole('navigation',{name:'Kategori pengaturan'});await nav.waitFor()
 const styles=await nav.locator('.settings-nav-item').evaluateAll(es=>es.map(e=>{const s=getComputedStyle(e),r=e.getBoundingClientRect();return{bg:s.backgroundColor,color:s.color,padding:s.padding,radius:s.borderRadius,width:Math.round(r.width*100)/100,height:Math.round(r.height*100)/100}}))
 rows.push({width,theme,styles})
 if(!before){
  const baseline=JSON.parse(await fs.readFile(`${dir}/before.json`,'utf8'))
  if(width<=900)assert.deepEqual(styles,baseline.find(r=>r.width===width&&r.theme===theme).styles)
  else {const rects=await nav.locator('button').evaluateAll(es=>es.map(e=>e.getBoundingClientRect().top));assert.equal(new Set(rects).size,1)}
  await nav.getByRole('button',{name:/Layanan & harga/}).click();await page.locator('.catalog-group-panel').first().waitFor()
  if(width<=900){await page.getByRole('button',{name:'Kembali ke pengaturan',exact:true}).click();await nav.waitFor()}
  else {await nav.getByRole('button',{name:/Profil usaha/}).click();await page.locator('.settings-content-heading').waitFor()}
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1),false)
 }
 await page.screenshot({path:`${dir}/${before?'before':'after'}-${width}-${theme}.png`,fullPage:true});await page.close()
}}finally{await browser.close();await fs.writeFile(`${dir}/${before?'before':'after'}.json`,JSON.stringify(rows,null,2))}
