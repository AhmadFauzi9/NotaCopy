import assert from 'node:assert/strict'
import fs from 'node:fs/promises'
import path from 'node:path'
import {execFileSync} from 'node:child_process'
import {chromium} from 'playwright'
const folder='docs/testing/settings-responsive-modal',native=!!process.env.NOTACOPY_CDP,before=process.env.NOTACOPY_BEFORE==='1',platform=native?process.env.NOTACOPY_PLATFORM||'windows':'browser'
await fs.mkdir(folder,{recursive:true})
const browser=native?await chromium.connectOverCDP(process.env.NOTACOPY_CDP):await chromium.launch({executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',headless:true})
let metrics
try{
 const page=native?browser.contexts()[0].pages()[0]:await browser.newPage()
 const errors=[],dialogs=[];page.on('pageerror',e=>errors.push(e.message));page.on('dialog',d=>{dialogs.push(d.type());void d.dismiss()})
 if(native){
  assert.match(await page.evaluate(()=>window.__TAURI_INTERNALS__.invoke('plugin:path|resolve_directory',{directory:13})),/id\.notacopy\.(lifecycleqa|app\.goal04qa)(?:[\\/]|$)/)
  assert.equal(await page.evaluate(()=>window.__TAURI_INTERNALS__.invoke('load_invoice_session')),null,'Sesi aktif harus dipertahankan')
  if(!before){const asset=(await fs.readFile('dist/index.html','utf8')).match(/src="([^"]+\.js)"/)[1];assert.ok(await page.evaluate(asset=>[...document.scripts].some(s=>new URL(s.src).pathname===asset),asset))}
  await page.goto(new URL('/pengaturan?bagian=services',page.url()).href)
  metrics=await page.context().newCDPSession(page)
 }else await page.goto('http://127.0.0.1:5233/pengaturan?bagian=services')
 await page.locator('.pricing-table tbody tr').first().waitFor()
 const results=[]
 for(const width of platform==='android'?[399,760]:[1600,1440,1280,1100,1024,900,760,399,320]){
  if(native)await metrics.send('Emulation.setDeviceMetricsOverride',{width,height:850,deviceScaleFactor:1,mobile:width<=760});else await page.setViewportSize({width,height:850})
  await page.locator('.pricing-table').evaluate(e=>e.scrollIntoView({block:'center'}))
  await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))))
  const bounds=await page.evaluate(()=>{
   const editor=document.querySelector('.service-editor-panel'),table=document.querySelector('.pricing-table'),rect=editor.getBoundingClientRect()
   const numbers=[...table.querySelectorAll('input[type="number"]')].map(e=>{const r=e.getBoundingClientRect(),cell=e.closest('td').getBoundingClientRect();return{width:r.width,inside:r.left>=cell.left-.1&&r.right<=cell.right+.1}})
   const inputs=[...table.querySelectorAll('input')].map(e=>e.getBoundingClientRect())
   const overlap=inputs.some((a,i)=>inputs.slice(i+1).some(b=>Math.min(a.right,b.right)-Math.max(a.left,b.left)>1&&Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top)>1))
   const nav=document.querySelector('.settings-navigation').getBoundingClientRect(),header=document.querySelector('.topbar').getBoundingClientRect()
   return{editorWidth:rect.width,tableMode:getComputedStyle(table.querySelector('tr')).display,numbers,overlap,overflow:document.documentElement.scrollWidth>innerWidth+1,navVisible:nav.height>0,navUnderHeader:nav.top>=header.bottom-1}
  })
  results.push({width,...bounds})
  if(!before){assert.ok(!bounds.overflow,'Page overflow at '+width);assert.ok(!bounds.overlap,'Overlapping fields at '+width);assert.ok(bounds.numbers.every(n=>n.inside&&n.width>=70),'Input squeezed at '+width);if(width>900&&bounds.navVisible)assert.ok(bounds.navUnderHeader,'Sticky categories under header');assert.equal(bounds.tableMode,'table-row')}
  const file=`${folder}/${platform}-${before?'before':'after'}-${width}.png`
  if(platform==='android')await fs.writeFile(file,execFileSync(path.join(process.env.LOCALAPPDATA,'Android/Sdk/platform-tools/adb.exe'),['exec-out','screencap','-p'],{windowsHide:true,maxBuffer:16*1024*1024}));else await page.screenshot({path:file})
 }
 if(!before){
  if(native)await metrics.send('Emulation.setDeviceMetricsOverride',{width:1440,height:850,deviceScaleFactor:1,mobile:false});else await page.setViewportSize({width:1440,height:850})
  const label=page.locator('.pricing-unlimited').first(),checkbox=label.locator('input'),previous=await checkbox.isChecked()
  await label.evaluate(e=>e.click());assert.equal(await checkbox.isChecked(),!previous)
  await page.getByRole('button',{name:/Ukuran kertas/}).first().evaluate(e=>e.click())
  const modal=page.getByRole('alertdialog',{name:'Buang perubahan?',exact:true});await modal.waitFor();await modal.getByRole('button',{name:'Batal',exact:true}).evaluate(e=>e.click())
  assert.equal(await checkbox.isChecked(),!previous)
  await page.getByRole('button',{name:/Ukuran kertas/}).first().evaluate(e=>e.click());await modal.getByRole('button',{name:'Buang perubahan',exact:true}).evaluate(e=>e.click())
  assert.deepEqual(dialogs,[]);assert.deepEqual(errors,[])
 }
 await fs.writeFile(`${folder}/${platform}-${before?'before':'after'}-result.json`,JSON.stringify({native,before,physicalResize:false,results},null,2))
 console.log('PASS '+platform+' '+(before?'before capture':'container layout and application modal'))
}finally{if(metrics)await metrics.send('Emulation.clearDeviceMetricsOverride');await browser.close()}
