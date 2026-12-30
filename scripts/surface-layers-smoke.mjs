import {chromium} from 'playwright'
import {mkdir,writeFile,readFile} from 'node:fs/promises'
import assert from 'node:assert/strict'
import {routes} from './theme-qa/pages.mjs'
const folder='artifacts/surface-layers',mode=process.env.SURFACE_QA_MODE??'inventory'
await mkdir(folder,{recursive:true})
const browser=await chromium.launch({executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',headless:true}),results=[]
const frozen='src-tauri/target/qa017-r2/frontend'
const baselineCss=await readFile(frozen+'/'+(await readFile(frozen+'/index.html','utf8')).match(/href="\/(assets\/index-[^"]+\.css)"/)[1],'utf8')
const allRoutes=[...new Set([...routes,'/backup','/layanan','/template','/pengaturan/profil','/lisensi','/backup?drivePreview=android','/backup?drivePreview=scheduler'])]
async function compareBaseline(page,label,width,appearance){
  const differences=await page.evaluate(({css,appearance})=>{
   const nodes=[...document.querySelectorAll('body *')].filter(e=>e instanceof HTMLElement&&e.getBoundingClientRect().width>0&&e.getBoundingClientRect().height>0)
   const fingerprint=()=>nodes.map(e=>{const s=getComputedStyle(e),r=e.getBoundingClientRect();return [...(appearance?[s.backgroundColor,s.color,s.borderColor]:[]),s.font,s.padding,s.borderRadius,r.width,r.height]})
   const current=fingerprint(),styles=[...document.querySelectorAll('style[data-vite-dev-id]')].map(e=>e.sheet)
   const old=document.createElement('style');old.textContent=css
   try{for(const s of styles)s.disabled=true;document.head.append(old);const previous=fingerprint();return current.flatMap((row,i)=>JSON.stringify(row)===JSON.stringify(previous[i])?[]:[{classes:nodes[i].className,current:row,previous:previous[i]}]).slice(0,8)}
   finally{old.remove();for(const s of styles)s.disabled=false}
  },{css:baselineCss,appearance})
  assert.deepEqual(differences,[],(appearance?'Light appearance/layout':'Dark layout')+' changed: '+label+' '+width)
}
async function snapshot(page,label,width){
 await page.addStyleTag({content:'*,*::before,*::after{transition:none!important;animation:none!important}'})
 await page.evaluate(()=>document.documentElement.dataset.theme='light')
 await page.evaluate(()=>document.fonts.ready)
 if(mode==='verify')await compareBaseline(page,label,width,true)
 const light=await page.evaluate(()=>{
  const rgb=s=>s.match(/[\d.]+/g)?.map(Number)??[0,0,0,0]
  const opaque=e=>{for(let n=e;n;n=n.parentElement){const v=getComputedStyle(n).backgroundColor;if((rgb(v)[3]??1)>.98)return v}return 'rgb(255, 255, 255)'}
  const nodes=[...document.querySelectorAll('main *,[role="dialog"] *')].filter((e,i,a)=>e instanceof HTMLElement&&a.indexOf(e)===i&&!e.closest('.receipt-print-root,.receipt-preview-frame'))
  const records=[]
  for(const [i,e] of nodes.entries()){
   const s=getComputedStyle(e),r=e.getBoundingClientRect(),c=rgb(s.backgroundColor)
   if(!['DIV','SECTION','ARTICLE','ASIDE','FORM','DETAILS','DL','P','HEADER'].includes(e.tagName)||r.width<60||r.height<24||s.display==='none'||s.visibility==='hidden'||(c[3]??1)<.5)continue
   if(e.matches('.page-content,.dashboard,main,.main-area,.settings-page,.settings-detail-content,.settings-service-page,.receipt-designer-page'))continue
   if(Math.min(...c.slice(0,3))<220||Math.max(...c.slice(0,3))-Math.min(...c.slice(0,3))>10||c.slice(0,3).every(n=>n>252))continue
   if(parseFloat(s.borderRadius)<4&&parseFloat(s.paddingLeft)<8)continue
   e.dataset.surfaceQa=String(i)
   records.push({id:String(i),classes:e.className,tag:e.tagName,light:s.backgroundColor,lightParent:opaque(e.parentElement),rect:{x:r.x+scrollX,y:r.y+scrollY,width:r.width,height:r.height},font:s.font,padding:s.padding,text:e.textContent.trim().slice(0,45)})
  }
  return records
 })
 await page.evaluate(()=>document.documentElement.dataset.theme='dark')
 if(mode==='verify')await compareBaseline(page,label,width,false)
 const dark=await page.evaluate(records=>{
  const values=s=>s.match(/[\d.]+/g)?.map(Number)??[0,0,0,0]
  const opaque=e=>{for(let n=e;n;n=n.parentElement){const c=getComputedStyle(n).backgroundColor;if((values(c)[3]??1)>.98)return c}return 'rgb(0, 0, 0)'}
  return records.map(record=>{const e=document.querySelector(`[data-surface-qa="${record.id}"]`),s=getComputedStyle(e),r=e.getBoundingClientRect();return{...record,dark:s.backgroundColor,parent:opaque(e.parentElement),flat:opaque(e)===opaque(e.parentElement),bright:Math.max(...values(opaque(e)).slice(0,3))>150,rectAfter:{x:r.x+scrollX,y:r.y+scrollY,width:r.width,height:r.height},fontAfter:s.font,paddingAfter:s.padding}})
 },light)
 if(mode==='verify')for(const r of dark){assert.equal(r.bright,false,JSON.stringify({label,width,...r}));if(r.light!==r.lightParent)assert.equal(r.flat,false,JSON.stringify({label,width,...r}))}
 assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'overflow '+label)
 results.push({width,label,blocks:dark});await writeFile(`${folder}/${mode}.json`,JSON.stringify(results,null,2))
}
try{
 for(const width of [399,768,1440]){
  const page=await browser.newPage({viewport:{width,height:1000}});page.setDefaultTimeout(12000)
  for(const route of allRoutes){await page.goto('http://localhost:5173'+route);await page.locator('.main-area>main').waitFor();await page.waitForFunction(()=>!document.body.textContent.includes('Memuat data lokal…'));await snapshot(page,route,width)}
  await page.goto('http://localhost:5173/buat-nota');await page.locator('.service-choice').first().click();await page.getByRole('button',{name:'Ubah Harga',exact:true}).click();await snapshot(page,'invoice-expanded',width)
  await page.locator('.invoice-item-editor').screenshot({path:`${folder}/${mode}-invoice-${width}.png`})
  await page.getByRole('button',{name:'Bayar / Simpan',exact:true}).filter({visible:true}).last().click();const dialog=page.getByRole('dialog',{name:'Pembayaran',exact:true});await dialog.waitFor();await page.waitForFunction(()=>document.activeElement?.getAttribute('aria-label')==='Nama pelanggan');await dialog.getByRole('textbox',{name:'Nama pelanggan',exact:true}).fill('QA Lapisan')
  for(const label of ['Diskon','Catatan','Tenggat'])await dialog.getByRole('button',{name:label,exact:true}).click()
  await snapshot(page,'checkout',width)
  const cards=await dialog.locator('.checkout-customer-card,.invoice-optional,.invoice-order-options,.checkout-receipt-card').evaluateAll(es=>es.map(e=>({classes:e.className,bg:getComputedStyle(e).backgroundColor,parent:getComputedStyle(e.parentElement).backgroundColor})))
  if(mode==='verify')assert.ok(cards.every(c=>c.bg!==c.parent),JSON.stringify(cards))
  results.push({width,label:'checkout-cards',cards})
  await dialog.screenshot({path:`${folder}/${mode}-checkout-${width}.png`});await page.close()
 }
 await writeFile(`${folder}/${mode}.json`,JSON.stringify(results,null,2));console.log('PASS '+mode+' '+results.length+' route/state entries; '+results.flatMap(r=>r.blocks??[]).length+' neutral blocks')
}finally{await browser.close()}
