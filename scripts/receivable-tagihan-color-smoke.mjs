import{chromium}from'playwright'
import{mkdir,writeFile}from'node:fs/promises'
import assert from'node:assert/strict'
await mkdir('artifacts/tagihan-button-color',{recursive:true})
const b=await chromium.launch({executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',headless:true}),results=[]
try{for(const width of[399,1440])for(const theme of['light','dark']){
 const p=await b.newPage({viewport:{width,height:1000}});await p.addInitScript(t=>localStorage.setItem('notacopy-demo-theme-v1',t==='dark'?'Gelap':'Terang'),theme);await p.goto('http://localhost:5173/transaksi?tab=piutang');const row=p.locator('[data-receivable-key="cus-budi-demo"]'),button=row.getByRole('button',{name:'Lihat tagihan',exact:true});await button.waitFor()
 await p.addStyleTag({content:'*,*::before,*::after{transition:none!important;animation:none!important}'});await p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))))
 const colors=await button.evaluate(e=>{const c=getComputedStyle(e),n=document.createElement('span');n.style.backgroundColor=c.getPropertyValue('--nc-violet-bg').trim();document.body.append(n);const expected=getComputedStyle(n).backgroundColor;n.remove();return{bg:c.backgroundColor,ink:c.color,expected}})
 assert.equal(colors.bg,'rgb(109, 40, 217)');assert.equal(colors.ink,'rgb(255, 255, 255)');await row.screenshot({path:`artifacts/tagihan-button-color/${theme}-${width}.png`});await button.click();await p.getByRole('dialog',{name:'Daftar tagihan pelanggan',exact:true}).waitFor();results.push({width,theme,...colors,result:'PASS latest approved violet/white and bill dialog opens'});await p.close()
}await writeFile('artifacts/tagihan-button-color/results.json',JSON.stringify(results,null,2));console.log('PASS 4 Tagihan color/action checks')}finally{await b.close()}
