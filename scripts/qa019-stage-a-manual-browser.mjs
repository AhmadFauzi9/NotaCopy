import {chromium} from 'playwright'
import assert from 'node:assert/strict'
import fs from 'node:fs/promises'
const dir='src-tauri/target/qa019-stage-a-r8/browser-manual';await fs.mkdir(dir,{recursive:true});const rows=[]
const browser=await chromium.launch({executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',headless:true})
const base=process.env.NOTACOPY_QA_URL||'http://127.0.0.1:5174'
try{for(const width of [320,399,768,1440])for(const theme of ['Terang','Gelap']){
 const p=await browser.newPage({viewport:{width,height:900}})
 await p.addInitScript(t=>localStorage.setItem('notacopy-demo-theme-v1',t),theme)
 await p.goto(base+'/pengaturan?bagian=services');await p.getByRole('button',{name:'Barang ATK / Jasa',exact:true}).click();await p.getByRole('button',{name:'Edit Pensil',exact:true}).click()
 const m=p.getByRole('dialog',{name:'Edit layanan dan harga',exact:true});await m.getByRole('spinbutton',{name:'Tarif satu sisi atau dasar',exact:true}).fill('2000');await m.getByRole('button',{name:'Simpan perubahan',exact:true}).click();await m.waitFor({state:'detached'})
 await p.goto(base+'/buat-nota');const search=p.getByRole('textbox',{name:'Cari nama atau kode layanan',exact:true});await search.fill('FC-A4')
 await p.getByRole('combobox',{name:'Tambah layanan fotokopi',exact:true}).click();assert.equal(await p.getByRole('option').count(),2);await p.getByRole('option',{name:'Fotokopi A4',exact:true}).click()
 await p.getByRole('textbox',{name:'Nama item 1',exact:true}).fill('Kartu Keluarga');const one=p.locator('.invoice-item').nth(0)
 await one.getByRole('spinbutton',{name:'Jumlah item 1',exact:true}).fill('10')
 await one.getByRole('radio',{name:'Dua sisi',exact:true}).check()
 await one.getByRole('spinbutton',{name:'Halaman item 1',exact:true}).fill('3')
 assert.match(await one.locator('.item-total').innerText(),/10 satu sisi.*10 dua sisi/)
 await search.fill('');await p.getByRole('combobox',{name:'Tambah ATK atau jasa',exact:true}).click();await p.getByRole('option',{name:'Pensil',exact:true}).click()
 const two=p.locator('.invoice-item').nth(1);await two.getByRole('spinbutton',{name:'Jumlah item 2',exact:true}).fill('2')
 const unitAlignment=await two.evaluate(e=>{const name=e.querySelector('.manual-item-heading input').getBoundingClientRect(),quantity=e.querySelector('.manual-unit-quantity input').getBoundingClientRect(),nameLabel=e.querySelector('.manual-item-name>span').getBoundingClientRect(),quantityLabel=e.querySelector('.manual-unit-quantity>span').getBoundingClientRect();return{left:Math.abs(name.left-quantity.left),width:Math.abs(name.width-quantity.width),labels:Math.abs(nameLabel.left-quantityLabel.left),labelGap:quantity.top-quantityLabel.bottom}})
 assert.ok(unitAlignment.left<1&&unitAlignment.width<1&&unitAlignment.labels<1);assert.ok(unitAlignment.labelGap<=4)
 assert.equal(await p.locator('.invoice-item-editor').count(),2);assert.match(await two.locator('.item-total').innerText(),/2 pcs/)
 const typography=await one.locator('.manual-item-summary .invoice-item-price').evaluate(e=>({size:getComputedStyle(e).fontSize,weight:getComputedStyle(e).fontWeight}))
 assert.equal(typography.size,'16px');assert.equal(typography.weight,'700')
 assert.match(await one.locator('.manual-item-summary').innerText(),/1 sisi:.*300.*2 sisi:.*500/s)
 const alignment=await one.locator('.manual-item-heading').evaluate(e=>{const input=e.querySelector('input').getBoundingClientRect(),label=e.querySelector('label>span').getBoundingClientRect(),buttons=[...e.querySelectorAll('button')].map(e=>e.getBoundingClientRect());return{centred:buttons.every(b=>Math.abs((b.top+b.bottom-input.top-input.bottom)/2)<1),labelGap:input.top-label.bottom}})
 assert.equal(alignment.centred,true);assert.ok(alignment.labelGap<=4)
 const summaryInset=await one.evaluate(e=>{const input=e.querySelector('.manual-item-heading input'),style=getComputedStyle(input),start=input.getBoundingClientRect().left+parseFloat(style.borderLeftWidth)+parseFloat(style.paddingLeft),copy=e.querySelector('.manual-item-summary .invoice-item-copy').getBoundingClientRect();return Math.abs(copy.left-start)})
 assert.ok(summaryInset<1)
 await p.evaluate(()=>{document.querySelectorAll('*').forEach(e=>{if(e.scrollTop)e.scrollTo({top:0,behavior:'instant'})});window.scrollTo({top:0,behavior:'instant'});return new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))});await p.screenshot({path:`${dir}/after-${width}-${theme}.png`,fullPage:true})
 await one.getByRole('button',{name:'Ubah Harga',exact:true}).click();await one.getByRole('spinbutton',{name:'Tarif manual dua sisi item 1',exact:true}).fill('400')
 await one.locator('.item-discount summary').click();await one.locator('.item-discount input').fill('1000')
 await p.waitForFunction(()=>document.querySelector('.invoice-checkout-launch')?.textContent.includes('10.000'))
 await one.getByRole('button',{name:'Ubah item 1',exact:true}).click();assert.equal(await one.locator('.invoice-item-editor').count(),0)
 assert.equal(await one.locator('.manual-item-summary .invoice-item-price').isVisible(),true);assert.match(await one.locator('.manual-item-summary').innerText(),/2 sisi:.*400/s)
 await one.getByRole('button',{name:'Ubah item 1',exact:true}).click();assert.equal(await one.getByRole('spinbutton',{name:'Halaman item 1',exact:true}).inputValue(),'3')
 const geometry=await p.locator('.manual-item-fields').evaluate(e=>{const c=[...e.children].slice(0,4).map(e=>e.getBoundingClientRect());return {firstRow:Math.abs(c[0].top-c[1].top)<3,secondRow:Math.abs(c[2].bottom-c[3].bottom)<3}})
 assert.deepEqual(geometry,{firstRow:true,secondRow:true});assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1),false)
 // Browser demo workspace is memory-only; switching input modes must preserve it.
 await p.getByRole('button',{name:'Smart Input',exact:true}).click();await p.getByRole('button',{name:'Input manual',exact:true}).click();assert.equal(await p.getByRole('textbox',{name:'Nama item 1',exact:true}).inputValue(),'Kartu Keluarga');assert.equal(await p.getByRole('spinbutton',{name:'Jumlah item 2',exact:true}).inputValue(),'2')
 await p.getByRole('button',{name:'Hapus item 2',exact:true}).click();assert.equal(await p.locator('.invoice-item').count(),1)
 rows.push({width,theme,status:'PASS_BROWSER',searchPreserved:true,copyAndGoods:true,duplexPagesCalculation:true,priceOverride:true,itemDiscount:true,details:true,collapseAndDelete:true,modeSwitchPreservesValues:true,geometry,typography,alignment,summaryInset,unitAlignment});await p.close()
}}finally{await browser.close();await fs.writeFile(`${dir}/results.json`,JSON.stringify(rows,null,2))}
