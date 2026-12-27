import assert from 'node:assert/strict'
import fs from 'node:fs/promises'
import path from 'node:path'
import {execFileSync} from 'node:child_process'
import {chromium} from 'playwright'
const platform=process.env.NOTACOPY_PLATFORM||'windows',folder='docs/testing/all-selects-avatar'
const browser=await chromium.connectOverCDP(process.env.NOTACOPY_CDP)
try{
 const page=browser.contexts()[0].pages()[0]
 assert.ok(await page.evaluate(()=>innerWidth>0&&innerHeight>0),'Buka kunci HP sebelum uji layout')
 const invoke=(name,args)=>page.evaluate(({name,args})=>window.__TAURI_INTERNALS__.invoke(name,args),{name,args})
 assert.match(await invoke('plugin:path|resolve_directory',{directory:13}),/id\.notacopy\.(lifecycleqa|app\.goal04qa)(?:[\\/]|$)/)
 const before=JSON.parse(await fs.readFile(`${folder}/${platform}-before.json`,'utf8'))
 const check=async()=>{for(const[k,c]of[['catalog','load_catalog'],['transactions','load_transactions'],['settings','load_settings'],['session','load_invoice_session']])assert.deepEqual(await invoke(c),before[k],k)}
 await check();assert.equal(before.session,null,'Jangan menimpa sesi nota pengguna')
 const asset=(await fs.readFile('dist/index.html','utf8')).match(/src="([^"]+\.js)"/)[1]
 assert.ok(await page.evaluate(a=>[...document.scripts].some(s=>new URL(s.src).pathname===a),asset))
 const origin=new URL(page.url()).origin,click=l=>l.evaluate(e=>e.click()),audited=[]
 const shot=async name=>{
  await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))))
  if(platform==='android')await fs.writeFile(`${folder}/android-${name}.png`,execFileSync(path.join(process.env.LOCALAPPDATA,'Android/Sdk/platform-tools/adb.exe'),['exec-out','screencap','-p'],{windowsHide:true,maxBuffer:16*1024*1024}))
  else await page.screenshot({path:`${folder}/windows-${name}.png`})
 }
 const audit=async name=>{
  assert.equal(await page.locator('select:visible').count(),0)
  const controls=page.locator('.choice-select-trigger:visible'),count=await controls.count()
  for(let index=0;index<count;index++){
   const trigger=controls.nth(index),label=await trigger.getAttribute('aria-label')
   assert.ok(label&&label!=='Pilihan')
   if(await trigger.isDisabled())continue
   const expected=await trigger.evaluate(e=>e.closest('.app-select')?.querySelector('select')?.options.length??null)
   await click(trigger)
   const modal=page.getByRole('alertdialog',{name:label,exact:true});await modal.waitFor()
   if(expected!==null)assert.equal(await modal.getByRole('option').count(),expected)
   assert.ok(await modal.evaluate(e=>{const r=e.getBoundingClientRect();return e.contains(document.elementFromPoint(r.left+r.width/2,r.top+r.height/2))}))
   if(name==='Checkout')await shot('nested-choice')
   await click(modal.getByRole('button',{name:'Tutup pilihan',exact:true}))
   audited.push(name+': '+label)
  }
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1))
 }
 for(const route of['/','/kalkulator','/laporan','/transaksi','/pesanan','/pembayaran','/backup','/pengaturan?bagian=printer','/pengaturan?bagian=appearance','/pengaturan?bagian=receipt','/pengaturan?bagian=services']){
  await page.goto(origin+route)
  await page.locator('.topbar').waitFor()
  await page.waitForFunction(()=>!document.body.innerText.includes('Memuat data lokal'))
  if(route==='/transaksi')await click(page.locator('.ui-disclosure summary'))
  await audit(route)
 }
 const avatars=await page.locator('.business-avatar').evaluateAll(ns=>ns.map(e=>({border:parseFloat(getComputedStyle(e).borderTopWidth),style:getComputedStyle(e).borderTopStyle})))
 assert.ok(avatars.length>=2&&avatars.every(a=>a.border>0&&a.style==='solid'))
 await shot('avatar')
 await check()
 await page.goto(origin+'/buat-nota')
 await click(page.getByRole('button',{name:'Input manual',exact:true}))
 if(!await page.locator('.service-choice:visible').count())await click(page.locator('.all-services summary'))
 await click(page.locator('.service-choice:visible').first())
 await page.locator('.invoice-item').first().waitFor()
 if(!await page.locator('.invoice-item-editor').count())await click(page.getByRole('button',{name:'Ubah item 1',exact:true}))
 await audit('Editor item')
 const selected=await page.locator('.invoice-item-editor .app-select select').first().inputValue()
 const service=before.catalog.services.find(s=>s.id===selected)
 const pricedPaper=Object.entries(service?.paperPricing??{}).find(([,p])=>p.price>0)?.[0]
 if(pricedPaper){
  await click(page.locator('.invoice-item-editor').getByRole('combobox',{name:'Ukuran kertas',exact:true}))
  await click(page.getByRole('alertdialog',{name:'Ukuran kertas',exact:true}).getByRole('option',{name:pricedPaper,exact:true}))
 }
 await click(page.getByRole('button',{name:'Bayar / Simpan',exact:true}).first())
 const checkout=page.getByRole('dialog',{name:'Pembayaran',exact:true});await checkout.waitFor()
 await checkout.getByRole('radio',{name:'Lunas',exact:true}).evaluate(e=>e.click())
 await audit('Checkout')
 await click(checkout.getByRole('button',{name:'Kembali ke item',exact:true}))
 await click(page.getByRole('link',{name:'Daftar nota',exact:true}))
 const discard=page.getByRole('alertdialog',{name:'Buang perubahan nota?',exact:true});await discard.waitFor()
 await click(discard.getByRole('button',{name:'Buang perubahan',exact:true}))
 await page.waitForURL('**/transaksi')
 await check()
 await fs.writeFile(`${folder}/${platform}-result.json`,JSON.stringify({native:true,physicalTouch:false,asset,audited,noVisibleNativeSelect:true,optionCountsPreserved:true,avatarBorder:true,nestedModalOnTop:true,temporaryInvoiceDiscarded:true,preinstallDataUnchanged:true},null,2))
 console.log(`PASS ${platform}: shared choices across native routes/nested invoice, avatar border, data unchanged`)
}finally{await browser.close()}
