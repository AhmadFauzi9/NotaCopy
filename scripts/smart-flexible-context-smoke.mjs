import assert from 'node:assert/strict'
import fs from 'node:fs/promises'
import path from 'node:path'
import {execFileSync} from 'node:child_process'
import {chromium} from 'playwright'
const native=!!process.env.NOTACOPY_CDP,platform=native?process.env.NOTACOPY_PLATFORM||'windows':'browser',folder='docs/testing/smart-flexible-context'
await fs.mkdir(folder,{recursive:true})
const browser=native?await chromium.connectOverCDP(process.env.NOTACOPY_CDP):await chromium.launch({executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',headless:true})
let page,original,fixtureId,metrics,complete=false
const invoke=(name,args)=>page.evaluate(({name,args})=>window.__TAURI_INTERNALS__.invoke(name,args),{name,args})
const click=locator=>locator.evaluate(e=>e.click())
try{
 page=native?browser.contexts()[0].pages()[0]:await browser.newPage({viewport:{width:399,height:900}})
 const errors=[];page.on('pageerror',error=>errors.push(error.message))
 if(native){
  assert.match(await invoke('plugin:path|resolve_directory',{directory:13}),/id\.notacopy\.(lifecycleqa|app\.goal04qa)(?:[\\/]|$)/)
  assert.equal(await invoke('load_invoice_session'),null,'Pertahankan sesi pengguna yang aktif')
  const asset=(await fs.readFile('dist/index.html','utf8')).match(/src="([^"]+\.js)"/)[1]
  assert.ok(await page.evaluate(asset=>[...document.scripts].some(s=>new URL(s.src).pathname===asset),asset))
  original={catalog:await invoke('load_catalog'),transactions:await invoke('load_transactions'),settings:await invoke('load_settings')}
  await fs.writeFile(`${folder}/${platform}-before.json`,JSON.stringify(original,null,2))
  fixtureId='qa-flexible-'+Date.now()
  const service={id:fixtureId,code:'QAFCX',name:'Salin Konteks QA',kind:'copy',category:'QA',unit:'lembar',price:330,duplexPrice:380,volumePricingEnabled:false,tiers:[],active:true,paperPricing:{F4:{price:330,duplexPrice:380,tiers:[]},A4:{price:330,duplexPrice:380,tiers:[]}}}
  await invoke('save_catalog',{catalog:{...original.catalog,services:[...original.catalog.services,service]}})
  await page.goto(new URL('/buat-nota',page.url()).href)
 }else await page.goto('http://127.0.0.1:5233/buat-nota')
 await click(page.getByRole('button',{name:'Smart Input',exact:true}))
 const code=native?'QAFCX':'FC'
 const input=page.getByRole('textbox',{name:'Pesan transaksi',exact:true}),follow=page.getByLabel('Lengkapi lewat percakapan',{exact:true})
 const send=async text=>{await input.fill(text);await click(page.getByRole('button',{name:'Kirim',exact:true}))}
 const count=n=>page.waitForFunction(n=>document.querySelectorAll('.invoice-item').length===n,n,{polling:100})
 await send(code+' F4');await follow.getByText('Mau berapa lembar?',{exact:true}).waitFor()
 await send('50');await follow.getByText('Satu sisi atau dua sisi?',{exact:true}).waitFor()
 await send('3 hal 2 sisi');await follow.getByText(/Apakah 50 tadi maksudnya jumlah rangkap/).waitFor();await count(0)
 if(native){
  await page.waitForFunction(async()=>{const s=await window.__TAURI_INTERNALS__.invoke('load_invoice_session');return s?.smartInput?.entries?.some(e=>e.form?.state==='pending'&&e.form.proposal.unconfirmedCopies==='50'&&e.form.proposal.copies==='')},undefined,{polling:100})
 }
 if(native)metrics=await page.context().newCDPSession(page)
 const layouts=[]
 const shot=async(name,width)=>{
  if(native)await metrics.send('Emulation.setDeviceMetricsOverride',{width,height:900,deviceScaleFactor:1,mobile:width<1000});else await page.setViewportSize({width,height:900})
  if(name==='compact-form')await page.locator('.smart-radio-group').last().evaluate(e=>e.scrollIntoView({block:'center'}))
  await page.waitForFunction(()=>document.documentElement.scrollWidth<=innerWidth+1,undefined,{polling:100})
  const fontScale=await page.evaluate(()=>parseFloat(getComputedStyle(document.documentElement).fontSize)/16)
  const minimum=32
  const checks=await page.locator('.smart-quick-replies button:visible,.smart-radio-group label:visible,.smart-form-actions button:visible,.smart-known-fields button:visible').evaluateAll(nodes=>nodes.map(e=>{const r=e.getBoundingClientRect(),s=getComputedStyle(e);return{height:r.height,minHeight:parseFloat(s.minHeight),width:r.width,font:parseFloat(s.fontSize),padding:parseFloat(s.paddingTop),inside:r.left>=0&&r.right<=innerWidth+1}}))
  assert.ok(checks.length)
  // WebView membulatkan geometri pecahan dan menghormati skala font Android.
  for(const check of checks){assert.ok(check.minHeight>=minimum&&Math.round(check.height)>=minimum);assert.ok(check.padding<=8);assert.ok(check.font>=13*fontScale-.05&&check.font<=14*fontScale+.05);assert.ok(check.inside)}
  layouts.push({name,width,fontScale,minimum,checks})
  const file=`${folder}/${platform}-${name}-${width}.png`
  if(platform==='android'){
   await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))))
   await fs.writeFile(file,execFileSync(path.join(process.env.LOCALAPPDATA,'Android/Sdk/platform-tools/adb.exe'),['exec-out','screencap','-p'],{windowsHide:true,maxBuffer:16*1024*1024}))
  }else await page.screenshot({path:file})
 }
 for(const width of[320,399,844,1440])await shot('confirm-copies',width)
 await follow.getByRole('button',{name:'Ya, 50 rangkap',exact:true}).evaluate(e=>{e.click();e.click()})
 await count(1);await follow.waitFor({state:'detached'})
 const first=page.locator('.smart-form-record').first();const firstId=await first.getAttribute('data-item-id')
 assert.match(await first.innerText(),/100 lembar/);assert.match(await first.innerText(),/50 lembar/)
 if(native)assert.match(await first.innerText(),/35\.500/)
 await send(code+' F4');await send('ubah 25 lembar dua sisi');await count(2)
 await send(code+' A4');await send('F4 5 halaman 7 rangkap satu sisi');await count(3)
 await send(code+' F4 50 lembar');await send('3 halaman bolak balik')
 await click(follow.getByRole('button',{name:'Ubah jumlah',exact:true}));await follow.getByText('Berapa rangkap?',{exact:true}).waitFor()
 await send('7 rangkap');await count(4)
 await send(code+' F4');await send('batal');await follow.waitFor({state:'detached'});await count(4)
 await click(first.getByRole('button',{name:'Edit Item',exact:true}))
 const form=page.getByRole('form',{name:'Lengkapi layanan',exact:true})
 await click(form.getByRole('button',{name:'Ubah perhitungan',exact:true}));await click(form.getByRole('button',{name:'Ubah sisi cetak',exact:true}))
 for(const width of[320,399,1440])await shot('compact-form',width)
 await click(form.getByRole('button',{name:'Gunakan item',exact:true}));await count(4)
 assert.equal(await page.locator('.smart-form-record').last().getAttribute('data-item-id'),firstId)
 if(native){
  await page.waitForFunction(async()=>{const s=await window.__TAURI_INTERNALS__.invoke('load_invoice_session');return s?.items?.length===4},undefined,{polling:100})
  const session=await invoke('load_invoice_session')
  assert.deepEqual(session.items.map(i=>[i.mode,i.pages,i.copies]),[['pages','3','50'],['sheets','',''],['pages','5','7'],['pages','3','7']])
  assert.deepEqual(await invoke('load_transactions'),original.transactions);assert.deepEqual(await invoke('load_settings'),original.settings)
 }
 assert.deepEqual(errors,[])
 await click(page.getByRole('link',{name:'Daftar nota',exact:true}))
 const leave=page.getByRole('alertdialog',{name:'Buang perubahan nota?',exact:true});await leave.waitFor();await click(leave.getByRole('button',{name:'Buang perubahan',exact:true}));await page.waitForURL('**/transaksi')
 if(native)await page.waitForFunction(async()=>await window.__TAURI_INTERNALS__.invoke('load_invoice_session')===null,undefined,{polling:100})
 complete=true
 await fs.writeFile(`${folder}/${platform}-result.json`,JSON.stringify({native,physicalTouch:false,flexibleParameters:true,explicitCopiesConfirmation:true,changeCopies:true,sideAndQuantityCorrection:true,doubleClickNoDuplicate:true,cancel:true,editSameItem:true,layouts},null,2))
 console.log('PASS '+platform+': flexible context, confirmation, corrections, compact controls')
}finally{
 if(metrics)await metrics.send('Emulation.clearDeviceMetricsOverride')
 if(native&&original&&complete){const current=await invoke('load_catalog');await invoke('save_catalog',{catalog:{...current,services:current.services.filter(s=>s.id!==fixtureId)}});assert.deepEqual(await invoke('load_catalog'),original.catalog);await page.reload()}
 else if(native&&original)console.log('Own QA fixture/session retained for diagnosis; no user data removed')
 await browser.close()
}
