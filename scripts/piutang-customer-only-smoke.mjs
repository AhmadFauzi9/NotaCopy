import {chromium} from 'playwright'
import {readFile,writeFile,mkdir} from 'node:fs/promises'
import assert from 'node:assert/strict'
const dir='artifacts/piutang-customer-only';await mkdir(dir+'/after',{recursive:true});const before=JSON.parse(await readFile(dir+'/before/styles.json','utf8'))
const b=await chromium.launch({executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',headless:true}),results=[]
try{for(const width of [320,399,768,1440])for(const theme of ['light','dark']){
 const p=await b.newPage({viewport:{width,height:1000}});p.setDefaultTimeout(15000);await p.addInitScript(t=>localStorage.setItem('notacopy-demo-theme-v1',t==='dark'?'Gelap':'Terang'),theme)
 await p.goto('http://localhost:5173/transaksi?tab=piutang&group=nota');await p.locator('.receivable-card').first().waitFor()
 assert.equal(await p.getByRole('group',{name:'Kelompokkan berdasarkan'}).count(),0);assert.equal(await p.locator('.receivable-invoices').count(),0)
 const budi=p.locator('[data-receivable-key="cus-budi-demo"]'),single=p.locator('[data-receivable-key="nota:NC-001027"]'),search=p.getByRole('textbox',{name:'Cari pelanggan atau nomor nota'})
 await budi.waitFor();assert.match(await budi.innerText(),/150.000/);assert.equal(await budi.getByRole('button',{name:'Bayar',exact:true}).count(),0);assert.equal(await budi.getByRole('button',{name:'Lihat tagihan',exact:true}).count(),1);assert.equal(await single.getByRole('button',{name:'Bayar',exact:true}).count(),1);assert.equal(await single.getByRole('button',{name:'Lihat tagihan',exact:true}).count(),0)
 const styles=await single.evaluate(e=>Object.fromEntries(['.transaction-identity','h3','.receivable-action-row button','[data-receivable-amount]'].map(s=>{const c=getComputedStyle(e.querySelector(s));return[s,{font:c.font,color:c.color,bg:c.backgroundColor,padding:c.padding,border:c.border,radius:c.borderRadius,gap:c.gap}]})))
 const base=before.find(v=>v.width===width&&v.theme===theme).styles
 if(process.env.NOTACOPY_SKIP_HISTORICAL_STYLE_ASSERT!=='1')for(const selector of Object.keys(styles))for(const prop of Object.keys(styles[selector]))if(!(selector.includes('button')&&['bg','color','border'].includes(prop)))assert.equal(styles[selector][prop],base[selector][prop],`${width} ${theme} ${selector}/${prop}`)
 await p.screenshot({path:`${dir}/after/${theme}-${width}.png`,fullPage:true})
 await search.fill('NC-001030');assert.equal(await p.locator('.receivable-card').count(),1);assert.match(await budi.innerText(),/75.000/);await search.fill('Budi');assert.equal(await p.locator('.receivable-card').count(),1);await search.fill('')
 await budi.getByRole('button',{name:'Lihat tagihan',exact:true}).click();let bills=p.getByRole('dialog',{name:'Daftar tagihan pelanggan',exact:true});await bills.waitFor();assert.equal(await bills.locator('[data-payment-transaction-id]').count(),3);await bills.screenshot({path:`${dir}/after/budi-bills-${theme}-${width}.png`});await p.keyboard.press('Escape')
 for(const [index,id] of ['NC-001029','NC-001030','NC-001031'].entries()){
  if(index<2){await budi.getByRole('button',{name:'Lihat tagihan',exact:true}).click();bills=p.getByRole('dialog',{name:'Daftar tagihan pelanggan',exact:true});await bills.locator(`[data-payment-transaction-id="${id}"]`).getByRole('button',{name:'Bayar',exact:true}).click()}
  else await budi.getByRole('button',{name:'Bayar',exact:true}).click()
  const payment=p.locator('.payment-dialog');await payment.waitFor();assert.ok((await payment.innerText()).includes(id));if(index===0)await payment.screenshot({path:`${dir}/after/payment-${theme}-${width}.png`})
  await payment.getByRole('button',{name:'Simpan pembayaran',exact:true}).click();await payment.waitFor({state:'detached'})
  const history=p.getByRole('dialog',{name:'Riwayat pembayaran',exact:true});if(await history.count()){assert.equal(await history.locator('[data-payment-transaction-id]').count(),3);await p.keyboard.press('Escape')}
  if(index<2){await budi.waitFor();assert.match(await budi.innerText(),index===0?/100.000/:/25.000/)}else await budi.waitFor({state:'detached'})
 }
 assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false)
 results.push({width,theme,historicalStyle:process.env.NOTACOPY_SKIP_HISTORICAL_STYLE_ASSERT==='1'?'SKIPPED baseline lama sebelum revisi visual pengguna':'PASS',result:'PASS customer-only legacy URL, search name/number, Budi3-2-1-0, shared payment correct IDs, history retained, no overflow'});await p.close()
}await writeFile(dir+'/browser-results.json',JSON.stringify(results,null,2));console.log('PASS 8 customer-only browser scenarios')
}finally{await b.close()}
