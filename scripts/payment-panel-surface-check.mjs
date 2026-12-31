import{chromium}from'playwright'
import{mkdir,writeFile}from'node:fs/promises'
import assert from'node:assert/strict'
await mkdir('artifacts/payment-panel-surface',{recursive:true})
const b=await chromium.launch({executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',headless:true}),results=[]
try{for(const width of[399,1440])for(const theme of['light','dark']){
 const p=await b.newPage({viewport:{width,height:1000}});await p.addInitScript(t=>localStorage.setItem('notacopy-demo-theme-v1',t==='dark'?'Gelap':'Terang'),theme);await p.goto('http://localhost:5173/transaksi?tab=piutang');await p.locator('[data-receivable-key="cus-budi-demo"]').getByRole('button',{name:'Lihat tagihan',exact:true}).click();const card=p.locator('[data-payment-transaction-id="NC-001030"]');await card.waitFor()
 const colors=await card.evaluate(e=>({card:getComputedStyle(e).backgroundColor,box:getComputedStyle(e.querySelector('dl')).backgroundColor}));console.log({width,theme,...colors});await card.screenshot({path:`artifacts/payment-panel-surface/${theme}-${width}.png`});if(theme==='dark')assert.equal(colors.box,colors.card);results.push({width,theme,...colors});await p.close()
}await writeFile('artifacts/payment-panel-surface/results.json',JSON.stringify(results,null,2))}finally{await b.close()}
