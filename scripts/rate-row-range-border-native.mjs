import assert from 'node:assert/strict'
import fs from 'node:fs/promises'
import path from 'node:path'
import {execFileSync} from 'node:child_process'
import {chromium} from 'playwright'
const platform=process.env.NOTACOPY_PLATFORM||'windows',folder='docs/testing/rate-row-range-border'
const browser=await chromium.connectOverCDP(process.env.NOTACOPY_CDP)
try {
 const page=browser.contexts()[0].pages()[0]
 assert.ok(await page.evaluate(()=>innerWidth>0&&innerHeight>0),'Buka kunci HP sebelum pengukuran')
 const invoke=(name,args)=>page.evaluate(({name,args})=>window.__TAURI_INTERNALS__.invoke(name,args),{name,args})
 assert.match(await invoke('plugin:path|resolve_directory',{directory:13}),/id\.notacopy\.(lifecycleqa|app\.goal04qa)(?:[\\/]|$)/)
 const before=JSON.parse(await fs.readFile(`${folder}/${platform}-before.json`,'utf8'))
 const checkData=async()=>{for(const[key,command]of[['catalog','load_catalog'],['transactions','load_transactions'],['settings','load_settings'],['session','load_invoice_session']])assert.deepEqual(await invoke(command),before[key],key)}
 await checkData()
 const asset=(await fs.readFile('dist/index.html','utf8')).match(/src="([^"]+\.js)"/)[1]
 assert.ok(await page.evaluate(a=>[...document.scripts].some(s=>new URL(s.src).pathname===a),asset))
 const service=before.catalog.services.find(s=>s.kind!=='unit')??before.catalog.services[0]
 assert.ok(service)
 await page.goto(new URL('/pengaturan?bagian=services&layanan='+encodeURIComponent(service.id),page.url()).href)
 const rows=page.locator('.pricing-table tbody tr');await rows.first().waitFor()
 const mobile=await page.evaluate(()=>innerWidth<=760)
 const paper=page.getByLabel('Ukuran kertas',{exact:true}),single=page.getByLabel('Tarif satu sisi atau dasar',{exact:true}),duplex=page.getByLabel('Tarif dua sisi dasar',{exact:true})
 if(!mobile){const boxes=await Promise.all([paper,single,duplex].map(l=>l.boundingBox()));assert.ok(boxes.every(Boolean));assert.ok(Math.abs(boxes[0].y-boxes[1].y)<1&&Math.abs(boxes[1].y-boxes[2].y)<1)}
 else {const border=async l=>l.evaluate(e=>({width:getComputedStyle(e).borderTopWidth,color:getComputedStyle(e).borderTopColor,radius:getComputedStyle(e).borderRadius}));assert.deepEqual(await border(page.locator('.pricing-range-summary').first()),await border(page.getByLabel('Tarif satu sisi tingkat 1',{exact:true})))}
 const shot=async name=>{
  await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))))
  if(platform==='android')await fs.writeFile(`${folder}/android-${name}.png`,execFileSync(path.join(process.env.LOCALAPPDATA,'Android/Sdk/platform-tools/adb.exe'),['exec-out','screencap','-p'],{windowsHide:true,maxBuffer:16*1024*1024}))
  else await page.screenshot({path:`${folder}/windows-${name}.png`})
 }
 if(mobile) {
  await page.evaluate(async()=>{try{window.__qaWakeLock=await navigator.wakeLock.request('screen')}catch{}})
  assert.equal(await rows.first().evaluate(e=>getComputedStyle(e).display),'table-row')
  assert.equal(await page.locator('.pricing-table th:visible').count(),service.kind==='unit'?3:4)
  assert.ok(await page.locator('.pricing-table-scroll').evaluate(e=>e.scrollWidth<=e.clientWidth+1))
  await rows.first().getByRole('button',{name:/Ubah rentang/}).evaluate(e=>e.click())
  const modal=page.getByRole('alertdialog',{name:'Ubah rentang',exact:true});await modal.waitFor()
  if(await rows.count()>1)assert.equal(await modal.getByRole('checkbox').count(),0)
  await shot('range-modal')
  await modal.getByRole('button',{name:'Batal',exact:true}).evaluate(e=>e.click())
  await rows.last().getByRole('button',{name:/Ubah rentang/}).evaluate(e=>e.click())
  await modal.waitFor();assert.equal(await modal.getByRole('checkbox').count(),1)
  await modal.getByRole('button',{name:'Batal',exact:true}).evaluate(e=>e.click())
 }else {
  assert.equal(await page.locator('.pricing-mobile-range:visible').count(),0)
  assert.ok(await page.getByLabel('Mulai kuantitas tingkat 1',{exact:true}).isVisible())
 }
 await page.locator('.service-rate-fields').evaluate(e=>{e.scrollIntoView({block:'start'});window.scrollBy(0,-130)})
 assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1))
 await shot('table')
 await checkData()
 await fs.writeFile(`${folder}/${platform}-result.json`,JSON.stringify({native:true,physicalTouch:false,asset,mobile,referenceTable:mobile,desktopPreserved:!mobile,rangeModal:mobile,noPageOverflow:true,preinstallDataUnchanged:true,rateRow:!mobile,rangeBorder:mobile},null,2))
 console.log(`PASS ${platform}: latest installed, native table, data unchanged`)
}finally{await browser.close()}
