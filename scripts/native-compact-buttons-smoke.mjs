import assert from 'node:assert/strict'
import fs from 'node:fs/promises'
import path from 'node:path'
import {execFileSync} from 'node:child_process'
import {chromium} from 'playwright'
const before=process.env.NOTACOPY_BEFORE==='1',platform=process.env.NOTACOPY_PLATFORM||'windows',folder='docs/testing/compact-buttons'
await fs.mkdir(folder,{recursive:true})
const browser=await chromium.connectOverCDP(process.env.NOTACOPY_CDP)
try{
 const page=browser.contexts()[0].pages()[0],dialogs=[]
 page.on('dialog',d=>{dialogs.push(d.type());void d.dismiss()})
 const invoke=(name,args)=>page.evaluate(({name,args})=>window.__TAURI_INTERNALS__.invoke(name,args),{name,args})
 assert.match(await invoke('plugin:path|resolve_directory',{directory:13}),/id\.notacopy\.(lifecycleqa|app\.goal04qa)(?:[\\/]|$)/)
 assert.equal(await invoke('load_invoice_session'),null,'Pertahankan sesi nota aktif')
 assert.ok(!await page.locator('.service-tier-actions button:not(:disabled)').filter({hasText:'Simpan rentang'}).count(),'Pertahankan perubahan rentang')
 assert.ok(!await page.locator('.service-editor-panel .form-error:visible').count(),'Periksa perubahan tarif invalid sebelum navigasi')
 if(!before){const asset=(await fs.readFile('dist/index.html','utf8')).match(/src="([^"]+\.js)"/)[1];assert.ok(await page.evaluate(asset=>[...document.scripts].some(s=>new URL(s.src).pathname===asset),asset))}
 const baseline={catalog:await invoke('load_catalog'),transactions:await invoke('load_transactions'),settings:await invoke('load_settings')}
 if(before)await fs.writeFile(`${folder}/${platform}-baseline.json`,JSON.stringify(baseline,null,2))
 const result={}
 const metric=locator=>locator.evaluate(e=>{const s=getComputedStyle(e),r=e.getBoundingClientRect();return{height:r.height,width:r.width,font:s.fontSize,padding:s.padding,gap:s.gap}})
 const go=route=>page.goto(new URL(route,page.url()).href)
 const click=locator=>locator.evaluate(e=>e.click())
 const shot=async name=>{
  await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))))
  const file=`${folder}/${platform}-${before?'before':'after'}-${name}.png`
  if(platform==='android')await fs.writeFile(file,execFileSync(path.join(process.env.LOCALAPPDATA,'Android/Sdk/platform-tools/adb.exe'),['exec-out','screencap','-p'],{windowsHide:true,maxBuffer:16*1024*1024}));else await page.screenshot({path:file})
 }
 for(const[name,route]of[['dashboard','/'],['transactions','/transaksi']]){
  await go(route);await page.locator('.page-heading a[href="/buat-nota"]').waitFor()
  result[name]={create:await metric(page.locator('.page-heading a[href="/buat-nota"]'))}
  if(await page.locator('.sidebar').isVisible())result[name].sidebar=await metric(page.locator('.sidebar .primary-create'))
  if(name==='transactions')result[name].filter=await metric(page.getByRole('tab',{name:'Semua nota',exact:true}))
  await shot(name)
 }
 if(!before){
  const previous=JSON.parse(await fs.readFile(`${folder}/${platform}-before.json`,'utf8'))
  for(const[name,value]of Object.entries(result)){
   assert.deepEqual(value.create,previous[name].create)
   if(value.sidebar)assert.deepEqual(value.sidebar,previous[name].sidebar)
  }
  await go('/buat-nota');await click(page.getByRole('button',{name:'Smart Input',exact:true}))
  const service=baseline.catalog.services.find(s=>s.active&&s.kind==='copy');assert.ok(service,'QA perlu satu layanan fotokopi aktif')
  await page.getByRole('textbox',{name:'Pesan transaksi',exact:true}).fill(service.code+' F4 50 lembar');await click(page.getByRole('button',{name:'Kirim',exact:true}))
  const follow=page.getByLabel('Lengkapi lewat percakapan',{exact:true})
  await follow.waitFor()
  if((await follow.innerText()).includes('Maksudnya layanan yang mana?'))await click(follow.getByRole('button',{name:service.name,exact:true}))
  const reply=page.getByRole('button',{name:'Dua sisi',exact:true});await reply.waitFor()
  result.smart={reply:await metric(reply)}
  const minimum=32
  assert.equal(Math.round(result.smart.reply.height),minimum)
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1))
  await shot('smart')
  const listLink=page.locator('.page-heading a[href="/transaksi"]')
  await click(listLink)
  const modal=page.getByRole('alertdialog',{name:'Buang perubahan nota?',exact:true});await modal.waitFor();await click(modal.getByRole('button',{name:'Batal',exact:true}));await reply.waitFor()
  await click(listLink);await click(modal.getByRole('button',{name:'Buang perubahan',exact:true}));await page.waitForURL('**/transaksi')
  assert.equal(await invoke('load_invoice_session'),null)
  const original=JSON.parse(await fs.readFile(`${folder}/${platform}-baseline.json`,'utf8'))
  for(const[key,command]of[['catalog','load_catalog'],['transactions','load_transactions'],['settings','load_settings']])assert.deepEqual(await invoke(command),original[key])
  assert.deepEqual(dialogs,[])
 }
 await fs.writeFile(`${folder}/${platform}-${before?'before':'after'}.json`,JSON.stringify(result,null,2))
 console.log('PASS '+platform+': '+(before?'baseline capture':'compact controls, protected create sizes, modal, data integrity'))
}finally{await browser.close()}
