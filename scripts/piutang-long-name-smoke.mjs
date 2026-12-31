import{chromium}from'playwright'
import{writeFile}from'node:fs/promises'
import assert from'node:assert/strict'
const b=await chromium.launch({executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',headless:true}),results=[]
try{for(const width of[320,399,768,1440])for(const theme of['light','dark']){
 const p=await b.newPage({viewport:{width,height:1000}});await p.addInitScript(t=>localStorage.setItem('notacopy-demo-theme-v1',t==='dark'?'Gelap':'Terang'),theme);await p.goto('http://localhost:5173/transaksi?tab=piutang');const row=p.locator('[data-receivable-key="cus-budi-demo"]');await row.waitFor()
 // Hanya stress label DOM pada browser uji, tanpa menyimpan perubahan pelanggan.
 await row.locator('h3 > span').first().evaluate(e=>e.textContent='Budi Santoso dengan nama pelanggan panjang untuk administrasi sekolah dan lembaga pendidikan (demo)')
 assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false)
 for(const button of await row.locator('button').all()){await button.scrollIntoViewIfNeeded();assert.ok(await button.evaluate(e=>{const r=e.getBoundingClientRect(),n=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);return n===e||e.contains(n)}))}
 await row.screenshot({path:`artifacts/piutang-customer-only/after/long-name-${theme}-${width}.png`});results.push({width,theme,result:'PASS DOM label stress only, no overflow and action hit targets reachable'});await p.close()
}await writeFile('artifacts/piutang-customer-only/long-name-results.json',JSON.stringify(results,null,2));console.log('PASS 8 long-name visual checks')}finally{await b.close()}
