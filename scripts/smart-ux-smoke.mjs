import assert from 'node:assert/strict'
import fs from 'node:fs/promises'
import { chromium } from 'playwright'
import path from 'node:path'
import { execFileSync } from 'node:child_process'
const native = !!process.env.NOTACOPY_CDP
const platform = native ? process.env.NOTACOPY_PLATFORM || 'native' : 'browser'
const folder = 'docs/testing/smart-ux'
await fs.mkdir(folder,{recursive:true})
const browser = native ? await chromium.connectOverCDP(process.env.NOTACOPY_CDP) : await chromium.launch({executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',headless:true})
let metrics, page
try {
  page = native ? browser.contexts()[0].pages()[0] : await browser.newPage({viewport:{width:399,height:844}})
  const errors=[]
  page.on('pageerror',error=>errors.push(error.message))
  const screenshot=async file=>{if(native&&platform==='android')await fs.writeFile(file,execFileSync(path.join(process.env.LOCALAPPDATA,'Android/Sdk/platform-tools/adb.exe'),['exec-out','screencap','-p'],{windowsHide:true,maxBuffer:16*1024*1024}));else await page.screenshot({path:file})}
  const invoke = (name,args) => page.evaluate(({name,args})=>window.__TAURI_INTERNALS__.invoke(name,args),{name,args})
  let original
  if(native){assert.match(await invoke('plugin:path|resolve_directory',{directory:13}),/id\.notacopy\.(app\.goal04qa|lifecycleqa)(?:[\\/]|$)/);assert.equal(await invoke('load_invoice_session'),null);original=await invoke('load_transactions');metrics=await page.context().newCDPSession(page);await metrics.send('Emulation.setDeviceMetricsOverride',{width:399,height:844,deviceScaleFactor:1,mobile:true});await page.evaluate(()=>{history.pushState(null,'','/buat-nota');dispatchEvent(new PopStateEvent('popstate'))})}
  else await page.goto((process.env.NOTACOPY_URL||'http://127.0.0.1:5233')+'/buat-nota')
  await page.getByRole('button',{name:'Smart Input',exact:true}).evaluate(e=>e.click())
  const send=async text=>{await page.getByLabel('Pesan transaksi',{exact:true}).fill(text);await page.getByRole('button',{name:'Kirim',exact:true}).evaluate(e=>e.click())}
  const undo=page.getByRole('button',{name:'Undo Smart Input',exact:true})
  assert.equal(await undo.isDisabled(),true)
  assert.equal(await page.locator('.smart-voice').count(),0)
  await send('Fotokopi A4 satu sisi')
  const form=page.getByRole('form',{name:'Lengkapi layanan'})
  await form.waitFor()
  assert.equal(await form.getByLabel('Layanan',{exact:true}).count(),0)
  assert.equal(await form.getByLabel('Ukuran kertas',{exact:true}).count(),0)
  assert.equal(await form.getByRole('radio').count(),0)
  assert.equal(await form.getByRole('spinbutton').count(),1,'Hanya jumlah yang kurang boleh menjadi input utama')
  assert.equal(await form.getByRole('alert').count(),0,'Tidak ada validasi negatif pada form baru')
  await screenshot(`${folder}/context-${platform}.png`)
  await form.getByLabel('Lembar satu sisi',{exact:true}).fill('5')
  await form.getByRole('button',{name:'Gunakan item',exact:true}).evaluate(e=>e.click())
  assert.equal(await page.locator('.invoice-item').count(),1)
  assert.equal(await undo.isDisabled(),false)
  await undo.evaluate(e=>e.click())
  assert.equal(await page.locator('.invoice-item').count(),0)
  assert.equal(await undo.isDisabled(),true)
  const logBefore=await page.getByRole('log').textContent()
  await undo.evaluate(e=>{e.click();e.click()})
  await send('undo')
  assert.equal(await page.getByRole('log').textContent(),logBefore,'Undo kosong tidak menambah pesan berulang')
  await send('Fotokopi A4')
  await form.waitFor()
  assert.equal(await form.getByLabel('Ukuran kertas',{exact:true}).count(),0)
  await form.getByLabel('Satu sisi',{exact:true}).evaluate(e=>e.click())
  await form.getByLabel('Lembar satu sisi',{exact:true}).fill('5')
  await form.getByRole('button',{name:'Batalkan usulan',exact:true}).evaluate(e=>e.click())
  await send('Fotokopi A4 7 halaman 3 rangkap bolak-balik')
  await page.locator('.invoice-item').first().waitFor({state:'attached'})
  await page.getByRole('button',{name:'Rekap item (1)',exact:true}).evaluate(e=>e.click())
  await page.getByRole('button',{name:'Ubah item 1',exact:true}).evaluate(e=>e.click())
  assert.equal(await page.getByLabel('Halaman item 1',{exact:true}).inputValue(),'7')
  assert.match(await page.locator('.item-total').first().innerText(),/3 satu sisi/)
  assert.match(await page.locator('.item-total').first().innerText(),/9 dua sisi/)
  await screenshot(`${folder}/recap-${platform}.png`)
  await page.getByRole('button',{name:'Tutup rekap',exact:true}).evaluate(e=>e.click())
  for(let n=0;n<12;n++)await send(`catatan Pesan uji ${n}`)
  await page.waitForFunction(()=>{const e=document.querySelector('.smart-conversation');return e.scrollHeight-e.scrollTop-e.clientHeight<3})
  const sizes=[]
  for(const[width,height,focus]of[[1440,1000,false],[399,844,false],[320,640,false],[844,399,false],[844,399,true],[399,430,true]]){
    if(native)await metrics.send('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:width<1000})
    else await page.setViewportSize({width,height})
    if(focus)await page.getByLabel('Pesan transaksi',{exact:true}).focus()
    else await page.getByLabel('Pesan transaksi',{exact:true}).evaluate(e=>e.blur())
    await page.evaluate(()=>window.scrollTo(0,0))
    await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))))
    const layout=await page.evaluate(()=>{const rect=s=>{const r=document.querySelector(s).getBoundingClientRect();return{left:r.left,right:r.right,top:r.top,bottom:r.bottom,height:r.height}};return{composer:rect('.smart-message-form'),bar:rect('.smart-checkout-bar'),chat:rect('.smart-input-panel'),recap:rect('.invoice-items-list'),nav:rect('.bottom-nav'),height:innerHeight,width:innerWidth,scrollWidth:document.documentElement.scrollWidth}})
    if(process.env.NOTACOPY_DEBUG_SMART)console.log({width,height,layout})
    assert.ok(layout.scrollWidth<=layout.width)
    assert.ok(layout.composer.bottom<=layout.bar.top+1,'Composer harus tetap di atas ringkasan/tindakan')
    assert.ok(layout.bar.bottom<=(layout.nav.height?layout.nav.top:layout.height)+1,'Tindakan tidak tertutup navigasi bawah')
    assert.ok(layout.composer.top>=0&&layout.composer.height>=44)
    assert.equal(await page.locator('.smart-total').count(),1)
    if(width>=1000)assert.ok(layout.chat.right<=layout.recap.left+1,'Desktop harus berdampingan')
    else assert.equal(await page.locator('.invoice-items-list').isVisible(),false)
    await screenshot(`${folder}/after-${platform}-${width}x${height}${focus?'-focused':''}.png`)
    sizes.push({width,height,focused:!!focus,composerVisible:true,oneTotal:true,noOverflow:true})
  }
  if(native){await metrics.send('Emulation.setDeviceMetricsOverride',{width:399,height:844,deviceScaleFactor:1,mobile:true});await page.getByLabel('Pesan transaksi',{exact:true}).evaluate(e=>e.blur());page.once('dialog',d=>d.accept());await page.getByRole('link',{name:'Daftar nota',exact:true}).evaluate(e=>e.click()); if(await page.getByRole('alertdialog',{name:'Buang perubahan nota?',exact:true}).count())await page.getByRole('alertdialog',{name:'Buang perubahan nota?',exact:true}).getByRole('button',{name:'Buang perubahan',exact:true}).evaluate(e=>e.click());await page.waitForFunction(async()=>(await window.__TAURI_INTERNALS__.invoke('load_invoice_session'))===null);assert.deepEqual(await invoke('load_transactions'),original)}
  assert.deepEqual(errors,[],'Tidak boleh ada error JavaScript saat resize/chat')
  await fs.writeFile(`${folder}/${platform}-result.json`,JSON.stringify({contextFormOnlyMissing:true,noPrematureError:true,undoNoSpam:true,voiceHidden:true,longConversationScroll:true,recapToggle:true,oddPages:true,sizes,native,nativeTransactionsUnchanged:native?true:null,keyboard:'Viewport reduction; physical IME tested separately'},null,2))
  console.log(`PASS Smart UX ${platform}: context, chat/composer, satu total, rekap, undo, responsive`)
}finally{if(metrics)await metrics.send('Emulation.clearDeviceMetricsOverride');await browser.close()}
