import assert from 'node:assert/strict'
import fs from 'node:fs/promises'
import path from 'node:path'
import {execFileSync} from 'node:child_process'
import {chromium} from 'playwright'

const platform=process.env.NOTACOPY_PLATFORM||'windows'
const folder='docs/testing/settings-report-compact'
const browser=await chromium.connectOverCDP(process.env.NOTACOPY_CDP)
try {
 const page=browser.contexts()[0].pages()[0]
 assert.ok(await page.evaluate(()=>innerWidth>0&&innerHeight>0),'Layar native belum aktif: buka kunci HP sebelum mengukur layout')
 const invoke=(name,args)=>page.evaluate(({name,args})=>window.__TAURI_INTERNALS__.invoke(name,args),{name,args})
 const scope=await invoke('plugin:path|resolve_directory',{directory:13})
 assert.match(scope,/id\.notacopy\.(lifecycleqa|app\.goal04qa)(?:[\\/]|$)/)
 const before=JSON.parse(await fs.readFile(`${folder}/${platform}-before.json`,'utf8'))
 const checkData=async()=>{for(const[key,command]of[['catalog','load_catalog'],['transactions','load_transactions'],['settings','load_settings'],['session','load_invoice_session']])assert.deepEqual(await invoke(command),before[key],key)}
 await checkData()
 const asset=(await fs.readFile('dist/index.html','utf8')).match(/src="([^"]+\.js)"/)[1]
 assert.ok(await page.evaluate(asset=>[...document.scripts].some(s=>new URL(s.src).pathname===asset),asset))
 const shot=async name=>{
  if(platform==='android')await fs.writeFile(`${folder}/android-${name}.png`,execFileSync(path.join(process.env.LOCALAPPDATA,'Android/Sdk/platform-tools/adb.exe'),['exec-out','screencap','-p'],{windowsHide:true,maxBuffer:16*1024*1024}))
  else await page.screenshot({path:`${folder}/windows-${name}.png`})
 }
 const origin=new URL(page.url()).origin
 const service=before.catalog.services[0];assert.ok(service)
 await page.goto(`${origin}/pengaturan?bagian=services&layanan=${encodeURIComponent(service.id)}`)
 const rows=page.locator('.pricing-table tbody tr');await rows.first().waitFor()
 assert.equal(await page.locator('.pricing-unlimited').count(),1)
 assert.equal(await rows.last().locator('.pricing-unlimited').count(),1)
 const mobile=await page.evaluate(()=>innerWidth<=760)
 if(mobile){
  assert.equal(await rows.first().evaluate(e=>getComputedStyle(e).display),'table-row')
  assert.ok(await page.locator('.pricing-table-scroll').evaluate(e=>e.scrollWidth<=e.clientWidth+1))
 }
 assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1))
 await rows.first().evaluate(e=>e.scrollIntoView({block:'center'}));await shot('ranges')
 await page.goto(`${origin}/pengaturan?bagian=profile`)
 const address=page.getByLabel('Alamat',{exact:true});await address.waitFor()
 assert.equal(await address.evaluate(e=>getComputedStyle(e).borderTopStyle),'solid')
 assert.ok(await address.evaluate(e=>parseFloat(getComputedStyle(e).borderTopWidth)>0))
 await shot('profile')
 await page.goto(`${origin}/laporan`)
 const period=page.getByLabel('Periode',{exact:true});await period.waitFor()
 if(!mobile)assert.ok((await period.boundingBox()).width<=220)
 const exportButton=page.getByRole('button',{name:'Ekspor laporan',exact:true})
 assert.equal(await exportButton.locator('svg').count(),1)
 await exportButton.evaluate(e=>e.click())
 const modal=page.getByRole('alertdialog',{name:'Ekspor laporan',exact:true});await modal.waitFor()
 assert.match(await modal.innerText(),/belum tersedia/)
 await modal.getByRole('button',{name:'Mengerti',exact:true}).evaluate(e=>e.click())
 assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1))
 await shot('reports')
 await checkData()
 await fs.writeFile(`${folder}/${platform}-result.json`,JSON.stringify({platform,native:true,physicalTouch:false,asset,mobile,existingDataUnchanged:true,lastUnlimitedOnly:true,noHorizontalOverflow:true,addressBorder:true,reportCompact:true,exportHonestModal:true},null,2))
 console.log(`PASS ${platform}: native installed, layout, address, report and preinstall data unchanged`)
}finally{await browser.close()}
