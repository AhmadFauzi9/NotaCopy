import {chromium} from 'playwright'
import {mkdir,writeFile,readFile} from 'node:fs/promises'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
import {screenshotDifference} from './screenshot-pixels.mjs'
const dir='artifacts/orders-simplification';await mkdir(`${dir}/after`,{recursive:true})
const browser=await chromium.launch({executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',headless:true}),results=[]
const baseline=JSON.parse(await readFile(`${dir}/before/measurements.json`,'utf8'))
try{for(const width of[320,399,768,1440])for(const theme of['light','dark']){
 const page=await browser.newPage({viewport:{width,height:1000}})
 await page.addInitScript(t=>localStorage.setItem('notacopy-demo-theme-v1',t==='dark'?'Gelap':'Terang'),theme)
 await page.goto('http://localhost:5174/pesanan');await page.getByRole('heading',{name:'Pesanan',exact:true}).waitFor()
 const tabs=page.getByRole('group',{name:'Filter status pesanan'})
 assert.deepEqual(await tabs.getByRole('button').allTextContents(),['Semua','Proses','Selesai','Diambil','Batal'])
 assert.equal(await tabs.getByRole('button',{name:'Dalam proses',exact:true}).getAttribute('aria-pressed'),'true')
 assert.equal(await page.locator('.orders-manager .choice-select-trigger').count(),0)
 await page.addStyleTag({content:'*,*::before,*::after{animation:none!important;transition:none!important}'})
 const measure=async()=>page.evaluate(()=>Object.fromEntries(['.topbar','.sidebar','.bottom-nav','.orders-table tbody tr','.orders-table .invoice-identity-heading','.orders-table .transaction-mobile-summary-box'].map(selector=>{const e=document.querySelector(selector);if(!e)return[selector,null];const s=getComputedStyle(e),r=e.getBoundingClientRect();return[selector,{display:s.display,font:s.font,fontSize:s.fontSize,color:s.color,bg:s.backgroundColor,border:s.border,radius:s.borderRadius,padding:s.padding,gap:s.gap,width:r.width,height:r.height}]})))
 const styles=await measure(),before=baseline.find(b=>b.name==='pesanan'&&b.width===width&&b.theme===theme).styles
 for(const selector of['.topbar','.sidebar','.bottom-nav'])assert.deepEqual(styles[selector],before[selector],`${selector} changed`)
 for(const selector of['.orders-table tbody tr','.orders-table .invoice-identity-heading','.orders-table .transaction-mobile-summary-box'])for(const prop of['font','fontSize','color','bg','border','radius','padding','gap'])assert.equal(styles[selector]?.[prop],before[selector]?.[prop],`${width} ${theme} ${selector} ${prop} changed`)
 for(const tab of['Semua','Dalam proses','Selesai','Sudah diambil','Dibatalkan']){
  await tabs.getByRole('button',{name:tab,exact:true}).click()
  await page.mouse.move(0,0);await page.evaluate(()=>scrollTo(0,0))
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false,`${width} ${theme} ${tab} overflow`)
  await page.screenshot({path:`${dir}/after/pesanan-${tab.replaceAll(' ','-')}-${theme}-${width}.png`,fullPage:true})
  const row=page.locator('.orders-table tbody tr').first()
  if(await row.count()){
   if(tab==='Dalam proses')await row.screenshot({path:`${dir}/after/card-${theme}-${width}.png`})
   const last=page.locator('.orders-table tbody button').filter({visible:true}).last()
   await last.evaluate(el=>el.scrollIntoView({block:'center',behavior:'instant'}))
   assert.ok(await last.evaluate(el=>{const r=el.getBoundingClientRect(),nav=document.querySelector('.bottom-nav'),s=nav&&getComputedStyle(nav);return r.top>=0&&r.bottom<=(nav&&s.display!=='none'?nav.getBoundingClientRect().top:innerHeight)+1}),'Last action unreachable')
   if(['Dalam proses','Selesai','Sudah diambil'].includes(tab)){
    const pay=row.locator('.payment-shortcut');if(await pay.count()){assert.equal(await pay.isVisible(),true);assert.equal(await pay.innerText(),'Bayar')}
    assert.equal(await row.getByRole('button',{name:/Detail nota/}).isVisible(),true)
   }
   for(const control of await row.locator('button').filter({visible:true}).all()){
    await control.evaluate(el=>el.scrollIntoView({block:'center',behavior:'instant'}))
    assert.ok(await control.evaluate(el=>{const r=el.getBoundingClientRect(),hit=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);return hit===el||el.contains(hit)}),`${width} ${theme} ${tab} action covered`)
   }
  }
 }
 await page.goto('http://localhost:5174/transaksi?tab=piutang');await page.locator('.receivable-card').first().waitFor();await page.addStyleTag({content:'*,*::before,*::after{animation:none!important;transition:none!important}'});await page.mouse.move(0,0)
 const piutang=await page.screenshot({path:`${dir}/after/piutang-${theme}-${width}.png`,fullPage:true})
 const old=await readFile(`${dir}/before/piutang-${theme}-${width}.png`)
 const piutangDifference=screenshotDifference(old,piutang)
 // Raster bayangan Chromium dapat berbeda 1/255 kanal; pergeseran/warna nyata ditolak.
 assert.ok(piutangDifference.same||(piutangDifference.maxDelta<=1&&piutangDifference.changed<width*1000*.01),`Piutang pixels differ ${width} ${theme}: ${JSON.stringify(piutangDifference)}`)
 results.push({width,theme,piutangDifference,result:'PASS 5tabs/default, original shell/card typography/colors/radius/spacing, no overflow, controls reachable, Piutang pixels identical or shadow raster difference <=1/255'})
 await page.close()
}await writeFile(`${dir}/visual-results.json`,JSON.stringify(results,null,2));console.log(`PASS ${results.length} visual comparisons; Piutang within recorded 1/255 shadow raster tolerance`)}finally{await browser.close()}
const hashes=JSON.parse((await readFile(`${dir}/implementation-start.json`,'utf8')).replace(/^\uFEFF/,'')),changed=[]
for(const [path,hash] of Object.entries(hashes))if(createHash('sha256').update(await readFile(path)).digest('hex')!==hash)changed.push(path)
assert.equal(changed.some(p=>p.startsWith('src-tauri/')),false)
assert.equal(changed.some(p=>p.includes('receivable')||p.includes('PaymentsPage')||p.includes('PaymentGroupDialog')),false)
await writeFile(`${dir}/changed-source.json`,JSON.stringify(changed,null,2))
