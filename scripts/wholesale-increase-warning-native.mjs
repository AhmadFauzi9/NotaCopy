import assert from 'node:assert/strict'
import fs from 'node:fs/promises'
import path from 'node:path'
import {execFileSync} from 'node:child_process'
import {chromium} from 'playwright'
const platform=process.env.NOTACOPY_PLATFORM||'windows',folder='docs/testing/wholesale-increase-warning'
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
 const service=before.catalog.services.find(s=>s.active&&s.kind!=='unit'&&Object.values(s.paperPricing??{}).some(p=>p.tiers?.length>1))
 assert.ok(service,'Perlu layanan QA dengan rentang tersimpan')
 const paper=Object.entries(service.paperPricing).find(([,p])=>p.tiers?.length>1)[0]
 await page.goto(new URL('/pengaturan?bagian=services&layanan='+encodeURIComponent(service.id)+'&kertas='+encodeURIComponent(paper),page.url()).href)
 const rows=page.locator('.pricing-table tbody tr:not(.pricing-mobile-feedback-row)');await rows.first().waitFor()
 const count=await rows.count(),index=count-1
 const single=page.getByLabel(`Tarif satu sisi tingkat ${count}`,{exact:true}),double=page.getByLabel(`Tarif dua sisi tingkat ${count}`,{exact:true})
 const previousSingle=Number(await page.getByLabel(`Tarif satu sisi tingkat ${count-1}`,{exact:true}).inputValue())
 const previousDouble=Number(await page.getByLabel(`Tarif dua sisi tingkat ${count-1}`,{exact:true}).inputValue())
 await single.fill(String(previousSingle+1));await double.fill(String(previousDouble+1))
 const mobile=await page.evaluate(()=>innerWidth<=760),row=rows.nth(index)
 const warning=mobile?row.locator('+ .pricing-mobile-feedback-row .field-feedback-warning'):row.locator('.pricing-field-feedback .field-feedback-warning')
 await warning.first().waitFor()
 const text=(await warning.allInnerTexts()).join(' ')
 assert.match(text,/Tarif satu sisi lebih tinggi dari rentang sebelumnya\./)
 assert.match(text,/Tarif dua sisi lebih tinggi dari rentang sebelumnya\./)
 if(mobile){
  const cell=row.locator('+ .pricing-mobile-feedback-row > td'),tableBox=await page.locator('.pricing-table').boundingBox(),box=await cell.boundingBox()
  assert.equal(await cell.getAttribute('colspan'),'4')
  assert.ok(Math.abs(tableBox.width-box.width)<2)
 }
 assert.ok(await page.getByRole('button',{name:'Simpan rentang harga',exact:true}).isEnabled())
 await row.evaluate(e=>e.scrollIntoView({block:'center'}))
 await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))))
 if(platform==='android')await fs.writeFile(`${folder}/android-warning.png`,execFileSync(path.join(process.env.LOCALAPPDATA,'Android/Sdk/platform-tools/adb.exe'),['exec-out','screencap','-p'],{windowsHide:true,maxBuffer:16*1024*1024}))
 else await page.screenshot({path:`${folder}/windows-warning.png`})
 await check()
 const back=page.getByRole('button',{name:'Kembali ke pengaturan',exact:true})
 if(await back.isVisible())await back.evaluate(e=>e.click())
 else await page.getByRole('button',{name:/Ukuran kertas/}).first().evaluate(e=>e.click())
 const discard=page.getByRole('alertdialog',{name:'Buang perubahan?',exact:true});await discard.waitFor()
 await discard.getByRole('button',{name:'Buang perubahan',exact:true}).evaluate(e=>e.click())
 await check()
 await fs.writeFile(`${folder}/${platform}-result.json`,JSON.stringify({native:true,physicalTouch:false,asset,mobile,warningBothSides:true,mergedFullWidth:mobile,saveStillAllowed:true,draftDiscarded:true,preinstallDataUnchanged:true},null,2))
 console.log(`PASS ${platform}: increase warning both sides, merged mobile, save allowed, data unchanged`)
}finally{await browser.close()}
