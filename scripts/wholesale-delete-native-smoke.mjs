import assert from 'node:assert/strict'
import fs from 'node:fs/promises'
import path from 'node:path'
import {execFileSync} from 'node:child_process'
import {chromium} from 'playwright'
const platform=process.env.NOTACOPY_PLATFORM||'windows',folder='docs/testing/wholesale-delete-compact'
const browser=await chromium.connectOverCDP(process.env.NOTACOPY_CDP)
try{
 const page=browser.contexts()[0].pages()[0]
 const invoke=(name,args)=>page.evaluate(({name,args})=>window.__TAURI_INTERNALS__.invoke(name,args),{name,args})
 const scope=await invoke('plugin:path|resolve_directory',{directory:13})
 assert.match(scope,/id\.notacopy\.(lifecycleqa|app\.goal04qa)(?:[\\/]|$)/)
 const before={catalog:await invoke('load_catalog'),transactions:await invoke('load_transactions'),settings:await invoke('load_settings'),session:await invoke('load_invoice_session')}
 const asset=(await fs.readFile('dist/index.html','utf8')).match(/src="([^"]+\.js)"/)[1]
 assert.ok(await page.evaluate(asset=>[...document.scripts].some(s=>new URL(s.src).pathname===asset),asset))
 const service=before.catalog.services.find(s=>s.active&&s.volumePricingEnabled)
 assert.ok(service,'QA perlu layanan grosir aktif')
 const paper=Object.entries(service.paperPricing??{}).find(([,rate])=>rate.tiers.length)?.[0]
 await page.goto(new URL('/pengaturan?bagian=services&layanan='+encodeURIComponent(service.id)+(paper?'&kertas='+encodeURIComponent(paper):''),page.url()).href)
 const region=page.getByRole('region',{name:'Tabel harga grosir',exact:true});await region.waitFor()
 const rows=page.locator('.pricing-table tbody tr')
 let localDraft=false
 if(await rows.count()===0){await page.getByRole('button',{name:'Tambah rentang',exact:true}).evaluate(e=>e.click());localDraft=true}
 await rows.first().waitFor()
 const count=await rows.count()
 assert.ok(count>0)
 assert.equal(await page.locator('.pricing-unlimited').count(),1)
 assert.equal(await rows.last().locator('.pricing-unlimited').count(),1)
 await region.evaluate(e=>{e.scrollLeft=e.scrollWidth;e.scrollIntoView({block:'center'})})
 const sizes=await page.locator('.pricing-delete').evaluateAll(nodes=>nodes.map(e=>{const r=e.getBoundingClientRect(),c=e.closest('td').getBoundingClientRect(),svg=e.querySelector('svg').getBoundingClientRect();return{width:r.width,height:r.height,iconOnly:e.textContent.trim()==='',inCell:r.left>=c.left-.1&&r.right<=c.right+.1,iconInside:svg.left>=r.left&&svg.right<=r.right}}))
 assert.ok(sizes.every(s=>Math.round(s.width)===32&&s.inCell&&s.iconInside&&s.iconOnly))
 assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1))
 const shot=async name=>{
  if(platform==='android')await fs.writeFile(`${folder}/android-${name}.png`,execFileSync(path.join(process.env.LOCALAPPDATA,'Android/Sdk/platform-tools/adb.exe'),['exec-out','screencap','-p'],{windowsHide:true,maxBuffer:16*1024*1024}));else await page.screenshot({path:`${folder}/windows-${name}.png`})
 }
 await page.evaluate(()=>new Promise(r=>setTimeout(r,150)));await shot('delete')
 await region.evaluate(e=>e.scrollLeft=0)
 await page.evaluate(()=>new Promise(r=>setTimeout(r,150)));await shot('table')
 if(localDraft){
  await page.getByRole('button',{name:/Ukuran kertas/}).first().evaluate(e=>e.click())
  await page.getByRole('alertdialog',{name:'Buang perubahan?',exact:true}).getByRole('button',{name:'Buang perubahan',exact:true}).evaluate(e=>e.click())
 }
 for(const[key,command]of[['catalog','load_catalog'],['transactions','load_transactions'],['settings','load_settings'],['session','load_invoice_session']])assert.deepEqual(await invoke(command),before[key])
 if(platform==='android'){
  const original=JSON.parse(await fs.readFile(`${folder}/android-before.json`,'utf8'))
  for(const key of['catalog','transactions','settings','session'])assert.deepEqual(before[key],original[key])
 }
 await fs.writeFile(`${folder}/${platform}-result.json`,JSON.stringify({native:true,physicalTouch:false,asset,deleteIconFits:true,lastUnlimitedOnly:true,noPageOverflow:true,preinstallDataUnchanged:true,sizes},null,2))
 console.log('PASS '+platform+': installed latest, delete icon, compact table, data unchanged')
}finally{await browser.close()}
