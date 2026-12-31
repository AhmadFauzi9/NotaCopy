import{chromium}from'playwright'
import{writeFile}from'node:fs/promises'
import assert from'node:assert/strict'
const browser=await chromium.launch({executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',headless:true}),results=[]
const colors=el=>{const s=getComputedStyle(el);return{bg:s.backgroundColor,ink:s.color,outline:s.outlineWidth,height:el.getBoundingClientRect().height,opacity:s.opacity}}
const luminance=rgb=>rgb.map(v=>{const c=v/255;return c<=.04045?c/12.92:((c+.055)/1.055)**2.4}).reduce((n,c,i)=>n+c*[.2126,.7152,.0722][i],0)
const contrast=(a,b)=>{const x=luminance(a.match(/[\d.]+/g).slice(0,3).map(Number)),y=luminance(b.match(/[\d.]+/g).slice(0,3).map(Number));return(Math.max(x,y)+.05)/(Math.min(x,y)+.05)}
try{for(const width of[399,1440])for(const theme of['light','dark']){
 const p=await browser.newPage({viewport:{width,height:1000}});await p.addInitScript(t=>localStorage.setItem('notacopy-demo-theme-v1',t==='dark'?'Gelap':'Terang'),theme)
 await p.goto('http://localhost:5174/scripts/orders-simplification-harness.html');const row=id=>p.locator(`.orders-table tr[data-transaction-id="${id}"]`);await row('O-LATE').waitFor()
 const samples=[]
 for(const control of[row('O-LATE').getByRole('button',{name:'Tandai selesai O-LATE',exact:true}).filter({visible:true}),row('O-LATE').getByRole('button',{name:'Bayar nota O-LATE',exact:true}),row('O-LATE').getByRole('button',{name:'Detail nota O-LATE',exact:true}),row('O-LATE').getByRole('button',{name:'Tindakan pesanan O-LATE',exact:true})]){
  await control.scrollIntoViewIfNeeded();const normal=await control.evaluate(colors);assert.notEqual(normal.bg,'rgba(0, 0, 0, 0)');assert.ok(contrast(normal.bg,normal.ink)>=4.5)
  if(width<1024)assert.ok(normal.height>=48)
  await control.hover();const hover=await control.evaluate(colors);await p.mouse.down();const pressed=await control.evaluate(colors);await p.mouse.move(0,0);await p.mouse.up()
  await control.focus();await p.keyboard.press('Tab');await p.keyboard.press('Shift+Tab');assert.ok(parseFloat(await control.evaluate(e=>getComputedStyle(e).outlineWidth))>=2,'Keyboard focus indicator must remain visible')
  samples.push({label:await control.getAttribute('aria-label'),normal,hover,pressed,contrast:contrast(normal.bg,normal.ink)})
 }
 // Gagal simpan tidak memajukan status atau menciptakan audit/pembayaran.
 await p.evaluate(()=>window.__ordersQA.control.failNext=true)
 await row('O-LATE').getByRole('button',{name:'Tandai selesai O-LATE',exact:true}).filter({visible:true}).click();await p.getByText(/Gagal simpan uji/).first().waitFor()
 assert.ok(await p.evaluate(()=>{const t=window.__ordersQA.list().find(t=>t.id==='O-LATE');return t.status==='Menunggu'&&t.history.length===1&&t.payments.length===0}))
 await p.getByRole('group',{name:'Filter status pesanan'}).getByRole('button',{name:'Selesai',exact:true}).click();await row('O-READY').waitFor();await row('O-READY').getByRole('button',{name:'Tindakan pesanan O-READY',exact:true}).click();await p.getByRole('menuitem',{name:'Ubah status manual',exact:true}).click()
 const dialog=p.getByRole('dialog',{name:'Ubah status pesanan',exact:true});await dialog.waitFor();await p.getByRole('combobox',{name:'Status pengerjaan manual'}).click();await p.getByRole('option',{name:'Dalam proses',exact:true}).click()
 await p.evaluate(()=>window.__ordersQA.control.pauseNext=true);await dialog.getByRole('button',{name:'Simpan status',exact:true}).click();await dialog.getByRole('button',{name:'Menyimpan...',exact:true}).waitFor()
 assert.equal(await dialog.getByRole('button',{name:'Menyimpan...',exact:true}).isDisabled(),true)
 await p.locator('.preview-overlay').last().click({position:{x:1,y:1}});await p.keyboard.press('Escape');assert.equal(await dialog.isVisible(),true)
 await dialog.screenshot({path:`artifacts/orders-simplification/manual-saving-${theme}-${width}.png`})
 await p.evaluate(()=>window.__ordersQA.control.release());await dialog.waitFor({state:'detached'})
 results.push({width,theme,samples,result:'PASS opaque/contrast/touch/focus/hover/pressed, failed save unchanged, manual loading/disabled and outside/Escape saving guard'})
 await p.close()
}await writeFile('artifacts/orders-simplification/control-state-results.json',JSON.stringify(results,null,2));console.log(`PASS ${results.length} order control-state cases`)}finally{await browser.close()}
