import{chromium}from'playwright'
import{readFile,writeFile}from'node:fs/promises'
import assert from'node:assert/strict'
const dir='artifacts/initial-catalog';const html=(await readFile('scripts/orders-simplification-harness.html','utf8')).replace('/scripts/orders-simplification-fixture.tsx','/scripts/initial-catalog-fixture.tsx').replace("history.replaceState({},'','/pesanan')","history.replaceState({},'','/buat-nota'+location.search)")
await writeFile(`${dir}/fixture.html`,html)
const b=await chromium.launch({executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',headless:true}),results=[]
try{for(const width of[399,1440])for(const theme of['light','dark']){
 const p=await b.newPage({viewport:{width,height:1000}});await p.addInitScript(t=>localStorage.setItem('notacopy-demo-theme-v1',t==='dark'?'Gelap':'Terang'),theme);await p.goto(`http://localhost:5173/${dir}/fixture.html?one`)
 await p.getByRole('heading',{name:'Isi harga layanan terlebih dahulu',exact:true}).waitFor();assert.equal((await p.evaluate(()=>window.__initialCatalogQA.list().services)).length,9);await p.screenshot({path:`${dir}/gate-${theme}-${width}.png`})
 await p.getByRole('link',{name:'Isi harga layanan',exact:true}).click();const single=p.getByRole('spinbutton',{name:'Tarif satu sisi atau dasar',exact:true}),duplex=p.getByRole('spinbutton',{name:'Tarif dua sisi dasar',exact:true});await single.waitFor();assert.equal(await single.inputValue(),'');assert.equal(await duplex.inputValue(),'');await p.screenshot({path:`${dir}/blank-${theme}-${width}.png`,fullPage:true})
 await single.fill('250');await duplex.fill('400');assert.equal((await p.evaluate(()=>window.__initialCatalogQA.list().services[0].initialPriceFields)).length,2)
 await p.getByRole('button',{name:'Simpan perubahan',exact:true}).click();await p.waitForFunction(()=>window.__initialCatalogQA.list().services[0].initialPriceFields.length===0)
 const saved=await p.evaluate(()=>window.__initialCatalogQA.list());assert.equal(saved.services[0].paperPricing.A4.price,250);assert.equal(saved.services[0].paperPricing.A4.duplexPrice,400)
 await p.getByRole('link',{name:/Buat Nota/}).first().click();await p.getByRole('heading',{name:'Isi harga layanan terlebih dahulu',exact:true}).waitFor({state:'detached'});await p.locator('.invoice-composer').waitFor();assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false)
 results.push({width,theme,result:'PASS9defaults, blank fields, no write before save, prices saved, gate lifted after active prices complete, no overflow'});await p.close()
}await writeFile(`${dir}/browser-results.json`,JSON.stringify(results,null,2));console.log('PASS 4 initial catalogue UI cases')}finally{await b.close()}
