import assert from 'node:assert/strict'
import fs from 'node:fs/promises'
import path from 'node:path'
import {execFileSync} from 'node:child_process'
import {chromium} from 'playwright'
const platform=process.env.NOTACOPY_PLATFORM||'windows',folder='docs/testing/wholesale-merged-feedback'
const browser=await chromium.connectOverCDP(process.env.NOTACOPY_CDP)
try{
 const page=browser.contexts()[0].pages()[0]
 assert.ok(await page.evaluate(()=>innerWidth>0&&innerHeight>0),'Buka kunci HP sebelum uji layout')
 const invoke=(name,args)=>page.evaluate(({name,args})=>window.__TAURI_INTERNALS__.invoke(name,args),{name,args})
 assert.match(await invoke('plugin:path|resolve_directory',{directory:13}),/id\.notacopy\.(lifecycleqa|app\.goal04qa)(?:[\\/]|$)/)
 const before=JSON.parse(await fs.readFile(`${folder}/${platform}-before.json`,'utf8'))
 const check=async()=>{for(const[k,c]of[['catalog','load_catalog'],['transactions','load_transactions'],['settings','load_settings'],['session','load_invoice_session']])assert.deepEqual(await invoke(c),before[k],k)}
 await check()
 const asset=(await fs.readFile('dist/index.html','utf8')).match(/src="([^"]+\.js)"/)[1]
 assert.ok(await page.evaluate(a=>[...document.scripts].some(s=>new URL(s.src).pathname===a),asset))
 const service=before.catalog.services.find(s=>s.kind!=='unit')??before.catalog.services[0];assert.ok(service)
 await page.goto(new URL('/pengaturan?bagian=services&layanan='+encodeURIComponent(service.id),page.url()).href)
 const input=page.getByLabel('Tarif satu sisi tingkat 1',{exact:true});await input.waitFor()
 const original=await input.inputValue(),row=page.locator('.pricing-table tbody tr').first()
 const geometry=()=>row.locator('td:visible').evaluateAll(ns=>ns.map(e=>{const r=e.getBoundingClientRect();return{x:r.x,width:r.width}}))
 const initialGeometry=await geometry(),mobile=await page.evaluate(()=>innerWidth<=760)
 await input.fill('-1');await page.getByLabel('Jumlah uji harga',{exact:true}).focus()
 const feedback=page.locator('.pricing-mobile-feedback-row')
 if(mobile){
  await feedback.waitFor()
  assert.equal(await feedback.locator('td').getAttribute('colspan'),service.kind==='unit'?'3':'4')
  const tableBox=await page.locator('.pricing-table').boundingBox(),box=await feedback.locator('td').boundingBox()
  assert.ok(Math.abs(tableBox.x-box.x)<2&&Math.abs(tableBox.width-box.width)<2)
  const after=await geometry();after.forEach((cell,i)=>{assert.ok(Math.abs(cell.x-initialGeometry[i].x)<1);assert.ok(Math.abs(cell.width-initialGeometry[i].width)<1)})
  assert.equal(await row.locator('.pricing-field-feedback:visible').count(),0)
 }else{assert.ok(await row.locator('.pricing-field-feedback').isVisible());assert.equal(await feedback.isVisible(),false)}
 await row.evaluate(e=>e.scrollIntoView({block:'center'}))
 await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))))
 if(platform==='android')await fs.writeFile(`${folder}/android-feedback.png`,execFileSync(path.join(process.env.LOCALAPPDATA,'Android/Sdk/platform-tools/adb.exe'),['exec-out','screencap','-p'],{windowsHide:true,maxBuffer:16*1024*1024}))
 else await page.screenshot({path:`${folder}/windows-feedback.png`})
 assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1))
 await check()
 await input.fill(original);assert.equal(await feedback.count(),0)
 const back=page.getByRole('button',{name:'Kembali ke pengaturan',exact:true})
 if(await back.isVisible())await back.evaluate(e=>e.click())
 else await page.getByRole('button',{name:/Ukuran kertas/}).first().evaluate(e=>e.click())
 const discard=page.getByRole('alertdialog',{name:'Buang perubahan?',exact:true});await discard.waitFor()
 await discard.getByRole('button',{name:'Buang perubahan',exact:true}).evaluate(e=>e.click())
 await check()
 await fs.writeFile(`${folder}/${platform}-result.json`,JSON.stringify({native:true,physicalTouch:false,asset,mobile,mergedAllColumns:mobile,stableColumns:mobile,desktopInlinePreserved:!mobile,removedWhenValid:true,preinstallDataUnchanged:true},null,2))
 console.log(`PASS ${platform}: merged mobile feedback / desktop unchanged, no data changes`)
}finally{await browser.close()}
