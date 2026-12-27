import assert from 'node:assert/strict'
import fs from 'node:fs/promises'
import path from 'node:path'
import {execFileSync} from 'node:child_process'
import {chromium} from 'playwright'
import {DatabaseSync} from 'node:sqlite'
const native=!!process.env.NOTACOPY_CDP,platform=native?process.env.NOTACOPY_PLATFORM||'windows':'browser',folder='docs/testing/service-paper-isolation'
await fs.mkdir(folder,{recursive:true})
const browser=native?await chromium.connectOverCDP(process.env.NOTACOPY_CDP):await chromium.launch({executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',headless:true})
let page,original,metrics,complete=false
const fixtureIds=[]
const invoke=(name,args)=>page.evaluate(({name,args})=>window.__TAURI_INTERNALS__.invoke(name,args),{name,args})
try{
 page=native?browser.contexts()[0].pages()[0]:await browser.newPage({viewport:{width:1440,height:1000}})
 const errors=[];page.on('pageerror',e=>errors.push(e.message))
 if(native){
  assert.match(await invoke('plugin:path|resolve_directory',{directory:13}),/id\.notacopy\.(app\.goal04qa|lifecycleqa)(?:[\\/]|$)/)
  assert.equal(await invoke('load_invoice_session'),null,'Sesi nota pengguna harus dipertahankan')
  original={catalog:await invoke('load_catalog'),transactions:await invoke('load_transactions'),settings:await invoke('load_settings')}
  await fs.writeFile(`${folder}/${platform}-before.json`,JSON.stringify(original,null,2))
  const asset=(await fs.readFile('dist/index.html','utf8')).match(/src="([^"]+\.js)"/)[1]
  assert.ok(await page.evaluate(asset=>[...document.scripts].some(s=>new URL(s.src).pathname===asset),asset),'Gunakan paket final')
  await page.evaluate(()=>{history.pushState(null,'','/pengaturan?bagian=services');dispatchEvent(new PopStateEvent('popstate'))})
 }else await page.goto('http://127.0.0.1:5233/pengaturan?bagian=services')
 const click=l=>l.evaluate(e=>e.click())
 const shot=async name=>{if(platform==='android')await fs.writeFile(`${folder}/${platform}-${name}.png`,execFileSync(path.join(process.env.LOCALAPPDATA,'Android/Sdk/platform-tools/adb.exe'),['exec-out','screencap','-p'],{windowsHide:true,maxBuffer:16*1024*1024}));else await page.screenshot({path:`${folder}/${platform}-${name}.png`})}
 await page.getByRole('button',{name:'Tambah',exact:true}).waitFor()
 const rows=page.locator('.service-list-row'),name=page.getByLabel('Nama layanan',{exact:true}),paper=page.getByLabel('Ukuran kertas',{exact:true})
 const single=page.getByLabel('Tarif satu sisi atau dasar',{exact:true}),duplex=page.getByLabel('Tarif dua sisi dasar',{exact:true})
 const add=async label=>{
  const count=await rows.count();await click(page.getByRole('button',{name:'Tambah',exact:true}))
  await page.waitForFunction(count=>document.querySelectorAll('.service-list-row').length===count+1&&!document.querySelector('.service-list-heading button').disabled,count,{polling:100})
  assert.equal(await page.getByLabel('Jenis layanan',{exact:true}).inputValue(),'copy')
  assert.equal(await duplex.count(),1)
  const code=await page.getByLabel('Kode layanan',{exact:true}).inputValue()
  await name.fill(label)
  if(native){const service=(await invoke('load_catalog')).services.find(s=>s.code===code);assert.ok(service);fixtureIds.push(service.id)}
  return code
 }
 const ranges=async(one,two)=>{
  const toggle=page.getByRole('switch',{name:'Aktifkan harga grosir',exact:true})
  if(await toggle.getAttribute('aria-checked')!=='true')await click(toggle)
  if(await page.getByLabel('Tarif satu sisi tingkat 1',{exact:true}).count()===0)await click(page.getByRole('button',{name:'Tambah rentang',exact:true}))
  const unlimited=page.locator('.pricing-unlimited input').first();if(await unlimited.isChecked())await click(unlimited)
  await page.getByLabel('Sampai kuantitas tingkat 1',{exact:true}).fill('99')
  await page.getByLabel('Tarif satu sisi tingkat 1',{exact:true}).fill(String(one))
  await page.getByLabel('Tarif dua sisi tingkat 1',{exact:true}).fill(String(two))
  await click(page.getByRole('button',{name:'Simpan rentang harga',exact:true}));await page.getByText('Rentang harga tersimpan.',{exact:true}).waitFor()
 }
 const first=await add('Fotokopi A4 QA terpisah')
 await paper.selectOption('A4');await single.fill('330');await duplex.fill('380');await ranges(310,360)
 await page.locator('.pricing-preview select').selectOption('duplex');await page.getByLabel('Jumlah uji harga',{exact:true}).fill('50');assert.match(await page.locator('.pricing-preview').innerText(),/18\.000/)
 if(platform==='windows'){
  const scope=await invoke('plugin:path|resolve_directory',{directory:13})
  assert.match(scope,/id\.notacopy\.lifecycleqa[\\/]?$/)
  const db=new DatabaseSync(path.join(scope,'notacopy.db'))
  const trigger='qa_fail_service_add_'+Date.now()
  db.exec(`CREATE TRIGGER ${trigger} BEFORE INSERT ON services WHEN NEW.name='Layanan baru' BEGIN SELECT RAISE(ABORT,'QA add failure'); END`)
  try{
   const count=await rows.count();await click(page.getByRole('button',{name:'Tambah',exact:true}))
   await page.waitForFunction(count=>document.querySelectorAll('.service-list-row').length===count&&!document.querySelector('.service-list-heading button').disabled,count,{polling:100})
   assert.equal(await name.inputValue(),'Fotokopi A4 QA terpisah')
   assert.equal(await paper.inputValue(),'A4');assert.equal(await duplex.inputValue(),'380')
  }finally{db.exec(`DROP TRIGGER ${trigger}`);db.close()}
 }
 const second=await add('Fotokopi F4 QA terpisah')
 await paper.selectOption('F4');await single.fill('500');await duplex.fill('650');await ranges(450,600)
 assert.match(await page.locator('.pricing-preview').innerText(),/30\.000/)
 await click(rows.filter({hasText:first}));assert.equal(await paper.inputValue(),'A4');assert.equal(await single.inputValue(),'330');assert.equal(await duplex.inputValue(),'380');assert.equal(await page.getByLabel('Tarif dua sisi tingkat 1',{exact:true}).inputValue(),'360')
 await click(rows.filter({hasText:second}));assert.equal(await paper.inputValue(),'F4');assert.equal(await single.inputValue(),'500');assert.equal(await duplex.inputValue(),'650');assert.equal(await page.getByLabel('Tarif dua sisi tingkat 1',{exact:true}).inputValue(),'600')
 await click(rows.filter({hasText:first}));await paper.selectOption('F4');await single.fill('777');await duplex.fill('888');await ranges(700,800)
 await paper.selectOption('A4');assert.equal(await single.inputValue(),'330');assert.equal(await duplex.inputValue(),'380');assert.equal(await page.getByLabel('Tarif dua sisi tingkat 1',{exact:true}).inputValue(),'360')
 await click(rows.filter({hasText:second}));assert.equal(await paper.inputValue(),'F4');assert.equal(await duplex.inputValue(),'650');assert.equal(await page.getByLabel('Tarif dua sisi tingkat 1',{exact:true}).inputValue(),'600')
 if(native){
  const catalog=await invoke('load_catalog'),a4=catalog.services.find(s=>s.code===first),f4=catalog.services.find(s=>s.code===second)
  assert.equal(a4.paperPricing.A4.duplexPrice,380);assert.equal(a4.paperPricing.A4.tiers[0].duplexPrice,360)
  assert.equal(a4.paperPricing.F4.duplexPrice,888);assert.equal(a4.paperPricing.F4.tiers[0].duplexPrice,800)
  assert.equal(f4.paperPricing.F4.duplexPrice,650);assert.equal(f4.paperPricing.F4.tiers[0].duplexPrice,600)
  await page.reload();await rows.filter({hasText:second}).waitFor();await click(rows.filter({hasText:second}));assert.equal(await paper.inputValue(),'F4');assert.equal(await duplex.inputValue(),'650')
  await click(rows.filter({hasText:first}));assert.equal(await paper.inputValue(),'A4');assert.equal(await duplex.inputValue(),'380')
 }
 if(native)metrics=await page.context().newCDPSession(page)
 for(const width of[1440,1024,399,320]){
  if(native)await metrics.send('Emulation.setDeviceMetricsOverride',{width,height:1000,deviceScaleFactor:1,mobile:width<=760});else await page.setViewportSize({width,height:1000})
  await page.waitForFunction(()=>document.documentElement.scrollWidth<=innerWidth+1,undefined,{polling:100})
  await page.getByLabel('Tarif dua sisi tingkat 1',{exact:true}).evaluate(e=>e.scrollIntoView({block:'center'}))
  assert.ok(await page.getByLabel('Tarif dua sisi tingkat 1',{exact:true}).isVisible())
  if(!native)await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))))
  await shot('duplex-'+width)
 }
 assert.deepEqual(errors,[])
 if(native){assert.deepEqual(await invoke('load_transactions'),original.transactions);assert.deepEqual(await invoke('load_settings'),original.settings)}
 complete=true
 await fs.writeFile(`${folder}/${platform}-result.json`,JSON.stringify({newServiceHasIndependentDuplex:true,paperPerService:true,baseRatesIndependent:true,wholesaleRatesIndependent:true,duplexCalculationVerified:true,multiplePaperRatesPerService:true,reloadRestoresConfiguredPaper:native,failedCreateKeepsOriginalEditor:platform==='windows',responsiveWidths:[1440,1024,399,320],native,physicalTouch:false},null,2))
 console.log('PASS '+platform+': duplex pricing and A4/F4 isolation across services and paper sizes')
}finally{
 if(metrics)await metrics.send('Emulation.clearDeviceMetricsOverride')
 if(original&&complete){const catalog=await invoke('load_catalog');await invoke('save_catalog',{catalog:{...catalog,services:catalog.services.filter(s=>!fixtureIds.includes(s.id))}});await page.reload()}
 else if(native)console.log('QA fixtures retained for diagnosis; no user data cleared')
 await browser.close()
}
