import {chromium} from 'playwright'
import assert from 'node:assert/strict'
import fs from 'node:fs/promises'
import crypto from 'node:crypto'
const before=process.argv.includes('--before'),dir='src-tauri/target/qa019-stage-a-r8/browser-smart';await fs.mkdir(dir,{recursive:true});const rows=[]
const base=process.env.NOTACOPY_QA_URL||'http://127.0.0.1:5174'
const browser=await chromium.launch({executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',headless:true})
const hashFiles=async()=>{const files=(await fs.readdir('src',{recursive:true})).filter(p=>p.endsWith('.css')||p.startsWith('features\\smart-input\\components\\')||p.startsWith('features/smart-input/components/'));return Object.fromEntries(await Promise.all(files.map(async p=>[p,crypto.createHash('sha256').update(await fs.readFile('src/'+p)).digest('hex')])))}
try{for(const width of [320,399,768,1440])for(const theme of ['Terang','Gelap']){
const p=await browser.newPage({viewport:{width,height:1000}});await p.addInitScript(t=>localStorage.setItem('notacopy-demo-theme-v1',t),theme)
await p.goto(base+'/pengaturan?bagian=services');await p.getByRole('button',{name:'Barang ATK / Jasa',exact:true}).click()
for(const [name,price] of [['Pulpen','2000'],['Pensil','1000']]){await p.getByRole('button',{name:`Edit ${name}`,exact:true}).click();const m=p.getByRole('dialog',{name:'Edit layanan dan harga',exact:true});await m.getByRole('spinbutton',{name:'Tarif satu sisi atau dasar',exact:true}).fill(price);await m.getByRole('button',{name:'Simpan perubahan',exact:true}).click();await m.waitFor({state:'detached'})}
await p.goto(base+'/buat-nota');await p.getByRole('button',{name:'Smart Input',exact:true}).click();await p.evaluate(()=>document.fonts.ready)
const styles=await p.locator('.smart-input-panel,.smart-message-form,.smart-method-tabs').evaluateAll(es=>es.filter(e=>e.getClientRects().length).map(e=>{const s=getComputedStyle(e),r=e.getBoundingClientRect();return{class:e.className,background:s.backgroundColor,color:s.color,font:s.font,padding:s.padding,radius:s.borderRadius,width:r.width,height:r.height}}))
if(before){await p.screenshot({path:`${dir}/before-${width}-${theme}.png`});rows.push({width,theme,styles});await p.close();continue}
const baseline=JSON.parse(await fs.readFile(`${dir}/before.json`,'utf8'));assert.deepEqual(styles,baseline.find(r=>r.width===width&&r.theme===theme).styles)
await p.screenshot({path:`${dir}/after-${width}-${theme}.png`})
const send=async text=>{await p.getByRole('textbox',{name:'Pesan transaksi',exact:true}).fill(text);await p.getByRole('button',{name:'Kirim',exact:true}).click()}
const invalid=['fc a4 10 lembar 20 lembar satu sisi','pulpen 2 pcs 3 pcs','pulpen 2 pak','pulpen 2 pcs 3000','pulpen 2 pcs pensil 3 pcs','fc a4 10 lembar 1 sisi dan pensil 2 pcs 3 pcs']
for(const text of invalid){await send(text);assert.equal(await p.locator('.smart-follow-up,.smart-dynamic-form').count(),0);assert.equal(await p.locator('.invoice-item').count(),0)}
await send('fc a4 1 sisi 5 lembar dan 2 sisi 3 lembar\npulpen 2 pcs\npensil 3 pcs')
for(let i=0;i<3;i++)await p.getByLabel('Lengkapi lewat percakapan',{exact:true}).getByRole('button',{name:'Lewati',exact:true}).click()
await p.waitForFunction(()=>document.querySelectorAll('.invoice-item').length===3)
await send('ubah item 2 4 pcs');await p.waitForFunction(()=>[...document.querySelectorAll('.smart-form-record')].some(e=>e.textContent.includes('4 pcs')))
const previous=await p.locator('.invoice-item').allTextContents();await send('ubah item 2 3 pak');assert.deepEqual(await p.locator('.invoice-item').allTextContents(),previous)
await send('undo');await p.waitForFunction(()=>[...document.querySelectorAll('.smart-form-record')].some(e=>e.textContent.includes('2 pcs')))
await send('pulpeen 2 pcs');const follow=p.getByLabel('Lengkapi lewat percakapan',{exact:true});await follow.getByRole('button',{name:'Lewati',exact:true}).click();assert.equal(await p.locator('.invoice-item').count(),3);await follow.getByRole('button',{name:'Isian sudah benar',exact:true}).click();await p.waitForFunction(()=>document.querySelectorAll('.invoice-item').length===4)
assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1),false)
await p.screenshot({path:`${dir}/conversation-${width}-${theme}.png`})
rows.push({width,theme,status:'PASS_BROWSER',styles,invalidMessages:invalid.length,mixedMultiItem:true,contextCorrection:true,wrongUnitPreservesItems:true,undo:true,typoRequiresReview:true});await p.close()
}}finally{await browser.close();await fs.writeFile(`${dir}/${before?'before':'results'}.json`,JSON.stringify(rows,null,2));if(before)await fs.writeFile(`${dir}/ui-before-sha256.json`,JSON.stringify(await hashFiles(),null,2));else{const hashes=await hashFiles();assert.deepEqual(hashes,JSON.parse(await fs.readFile(`${dir}/ui-before-sha256.json`,'utf8')));await fs.writeFile(`${dir}/ui-hashes-identical.json`,JSON.stringify({identical:true,files:Object.keys(hashes).length},null,2))}}
