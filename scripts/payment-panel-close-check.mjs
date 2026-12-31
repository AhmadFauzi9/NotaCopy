import{chromium}from'playwright'
import{mkdir,writeFile}from'node:fs/promises'
import assert from'node:assert/strict'
await mkdir('artifacts/payment-panel-close',{recursive:true});const results=[]
const b=await chromium.launch({executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',headless:true})
try{for(const width of[399,1440])for(const theme of['light','dark']){
 const p=await b.newPage({viewport:{width,height:1000}});await p.addInitScript(t=>localStorage.setItem('notacopy-demo-theme-v1',t==='dark'?'Gelap':'Terang'),theme);await p.goto('http://localhost:5173/transaksi?tab=piutang');await p.locator('[data-receivable-key="cus-budi-demo"]').getByRole('button',{name:'Lihat tagihan',exact:true}).click();const d=p.getByRole('dialog',{name:'Daftar tagihan pelanggan',exact:true});await d.waitFor();const bg=async e=>e.evaluate(n=>getComputedStyle(n).backgroundColor);const detail=await bg(d.getByRole('button',{name:'Detail',exact:true}).first()),close=await bg(d.getByRole('button',{name:'Tutup',exact:true}));assert.equal(close,detail);await d.screenshot({path:`artifacts/payment-panel-close/${theme}-${width}.png`});await d.getByRole('button',{name:'Tutup',exact:true}).click();await d.waitFor({state:'detached'});results.push({width,theme,detail,close,result:'PASS matching surface and dismiss'});await p.close()
}await writeFile('artifacts/payment-panel-close/results.json',JSON.stringify(results,null,2));console.log('PASS 4 close-button checks')}finally{await b.close()}
