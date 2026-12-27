import assert from 'node:assert/strict'
import fs from 'node:fs/promises'
import path from 'node:path'
import {execFileSync} from 'node:child_process'
import {chromium} from 'playwright'
const platform=process.env.NOTACOPY_PLATFORM||'windows',folder='docs/testing/service-smart-polish'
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
 const url=new URL('/pengaturan?bagian=services&layanan='+encodeURIComponent(service.id),page.url()).href
 await page.goto(url)
 await page.getByRole('combobox',{name:'Jenis layanan',exact:true}).waitFor()
 const shot=async name=>{
  await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))))
  if(platform==='android')await fs.writeFile(`${folder}/android-${name}.png`,execFileSync(path.join(process.env.LOCALAPPDATA,'Android/Sdk/platform-tools/adb.exe'),['exec-out','screencap','-p'],{windowsHide:true,maxBuffer:16*1024*1024}))
  else await page.screenshot({path:`${folder}/windows-${name}.png`})
 }
 await page.getByRole('combobox',{name:'Jenis layanan',exact:true}).evaluate(e=>e.click())
 const choices=page.getByRole('alertdialog',{name:'Jenis layanan',exact:true});await choices.waitFor()
 assert.equal(await choices.getByRole('option').count(),3)
 await shot('choices')
 await choices.getByRole('button',{name:'Tutup pilihan',exact:true}).evaluate(e=>e.click())
 const input=page.getByLabel('Tarif satu sisi atau dasar',{exact:true})
 await input.evaluate(e=>e.scrollIntoView({block:'center'}))
 // Isian tidak sah hanya lokal dan tidak dikirim ke repository.
 await input.fill('-1')
 const error=input.locator('..').getByText('Gunakan angka bulat, minimal Rp0.',{exact:true});await error.waitFor()
 assert.ok((await error.boundingBox()).y>(await input.boundingBox()).y)
 await shot('validation')
 await check()
 await page.goto(url) // buang isian tidak sah lokal; tidak menyimpan tarif pengujian.
 await page.locator('.pricing-table tbody tr').first().waitFor()
 const rows=page.locator('.pricing-table tbody tr'),count=await rows.count()
 let linkedRange=false
 if(count>1){
  const original=await rows.nth(1).locator('input[aria-label^="Tarif satu sisi"]').inputValue()
  const min=Number(await page.getByLabel('Mulai kuantitas tingkat 1',{exact:true}).inputValue())
  const last=await page.getByLabel('Sampai kuantitas tingkat 1',{exact:true}).inputValue()
  const max=Number(last)===min?min+1:Math.max(min,Number(last)-1)
  const mobile=await page.evaluate(()=>innerWidth<=760)
  if(mobile){
   await rows.first().getByRole('button',{name:/Ubah rentang/}).evaluate(e=>e.click())
   const modal=page.getByRole('alertdialog',{name:'Ubah rentang',exact:true});await modal.waitFor()
   await modal.getByLabel('Sampai rentang',{exact:true}).fill(String(max))
   await modal.getByRole('button',{name:'Gunakan rentang',exact:true}).evaluate(e=>e.click())
  }else await page.getByLabel('Sampai kuantitas tingkat 1',{exact:true}).fill(String(max))
  assert.equal(await page.getByLabel('Mulai kuantitas tingkat 2',{exact:true}).inputValue(),String(max+1))
  assert.equal(await rows.nth(1).locator('input[aria-label^="Tarif satu sisi"]').inputValue(),original)
  linkedRange=true
  await shot('range-draft')
  const back=page.getByRole('button',{name:'Kembali ke pengaturan',exact:true})
  if(await back.isVisible())await back.evaluate(e=>e.click())
  else await page.getByRole('button',{name:/Ukuran kertas/}).first().evaluate(e=>e.click())
  const discard=page.getByRole('alertdialog',{name:'Buang perubahan?',exact:true});await discard.waitFor()
  await discard.getByRole('button',{name:'Buang perubahan',exact:true}).evaluate(e=>e.click())
  await page.goto(url)
 }
 await check()
 assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1))
 await fs.writeFile(`${folder}/${platform}-result.json`,JSON.stringify({native:true,physicalTouch:false,asset,choiceModal:true,inlineValidation:true,linkedRange,preinstallDataUnchanged:true,chatVerifiedInBrowser:true},null,2))
 console.log(`PASS ${platform}: choice modal, validation, linked draft ranges and unchanged data`)
}finally{await browser.close()}
