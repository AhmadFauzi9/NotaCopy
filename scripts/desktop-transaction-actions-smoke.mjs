import {chromium} from 'playwright'
import fs from 'node:fs'
import assert from 'node:assert/strict'
const before=process.argv.includes('--before'),out='src-tauri/target/desktop-transaction-actions';fs.mkdirSync(out,{recursive:true})
const b=await chromium.launch({executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',headless:true}),results=[]
try{for(const width of [320,399,768,1024,1100,1280,1288,1366,1440])for(const theme of ['Terang','Gelap']){
 const p=await b.newPage({viewport:{width,height:834}});await p.addInitScript(t=>localStorage.setItem('notacopy-demo-theme-v1',t),theme)
 await p.goto('http://localhost:5173/transaksi');await p.locator('.transaction-row').first().waitFor();await p.evaluate(()=>document.fonts.ready)
 const state=await p.locator('.transaction-direct-actions').evaluateAll(es=>es.map(e=>{const children=[...e.children].filter(x=>x.getClientRects().length).map(x=>{const r=x.getBoundingClientRect();return{top:r.top,bottom:r.bottom,left:r.left,right:r.right}});return{children,groupWidth:e.getBoundingClientRect().width}}))
 if(!before&&width>=1024)for(const group of state){for(const a of group.children)for(const c of group.children)assert.ok(Math.min(a.bottom,c.bottom)>Math.max(a.top,c.top),'Tombol desktop turun baris')}
 if(!before&&width>=1280)for(const group of state)for(const child of group.children)assert.ok(child.right<=width,'Tombol aksi terpotong di tepi')
 assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1),false)
 await p.screenshot({path:`${out}/${before?'before':'after'}-${width}-${theme}.png`});results.push({width,theme,state});await p.close()
}}finally{await b.close();fs.writeFileSync(`${out}/${before?'before':'after'}.json`,JSON.stringify(results,null,2))}
console.log(JSON.stringify({cases:results.length}))
