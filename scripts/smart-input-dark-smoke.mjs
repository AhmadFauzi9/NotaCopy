import {chromium} from 'playwright'
import assert from 'node:assert/strict'
import {readFile,mkdir,writeFile} from 'node:fs/promises'
import {audit} from './theme-qa/audit.mjs'
const folder='artifacts/smart-input-dark';await mkdir(folder,{recursive:true})
let oldCss='';for(const m of (await readFile('src-tauri/target/smart-colors-before-2026-12-29/theme.css','utf8')).matchAll(/@import '\.\/theme\/([^']+)';/g))oldCss+=await readFile('src/styles/theme/'+m[1],'utf8')
const browser=await chromium.launch({executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',headless:true}),results=[]
try{for(const width of [399,1440])for(const mode of ['light','dark']){
 const p=await browser.newPage({viewport:{width,height:1000}});await p.addInitScript(mode=>localStorage.setItem('notacopy-demo-theme-v1',mode==='dark'?'Gelap':'Terang'),mode)
 await p.goto('http://localhost:5173/buat-nota');await p.getByRole('button',{name:'Smart Input',exact:true}).click()
 await p.addStyleTag({content:'*,*::before,*::after{transition:none!important;animation:none!important}'})
 const send=async text=>{await p.getByRole('textbox',{name:'Pesan transaksi',exact:true}).fill(text);await p.getByRole('button',{name:'Kirim',exact:true}).click()}
 const inspect=async state=>{
  const a=await audit(p,'.smart-input-panel');if(mode==='dark')assert.deepEqual(a.issues,[],JSON.stringify(a.issues));assert.equal(a.overflow,false)
  if(mode==='dark')assert.deepEqual(a.bright,[],JSON.stringify(a.bright))
  const get=()=>p.locator('.smart-input-panel *, .smart-total, .smart-total > strong').evaluateAll(es=>es.filter(e=>e.getBoundingClientRect().width).map(e=>{const s=getComputedStyle(e),r=e.getBoundingClientRect();return{rect:[r.x,r.y,r.width,r.height],font:s.font,...(document.documentElement.dataset.theme==='light'?{color:s.color,bg:s.backgroundColor,border:s.borderColor,shadow:s.boxShadow}:{})}}))
  const after=await get();const swap=text=>p.evaluate(text=>{[...document.querySelectorAll('style[data-vite-dev-id]')].find(e=>e.dataset.viteDevId.replaceAll('\\','/').endsWith('/src/styles/theme.css')).textContent=text},text)
  const current=await p.evaluate(()=>[...document.querySelectorAll('style[data-vite-dev-id]')].find(e=>e.dataset.viteDevId.replaceAll('\\','/').endsWith('/src/styles/theme.css')).textContent)
  await swap(oldCss);assert.deepEqual(await get(),after,`${mode} ${state}: layout/light changed`);await swap(current)
  await p.screenshot({path:`${folder}/${mode}-${width}-${state}.png`,fullPage:true});results.push({mode,width,state,contrast:mode==='dark'?'PASS':'existing light unchanged',existingLightContrastIssues:mode==='light'?a.issues:[],layout:'PASS',lightUnchanged:mode==='light'?'PASS':'N/A'})
 }
 await send('fotocopy a4 100 lembar satu sisi');await p.locator('.smart-follow-up').waitFor();await inspect('question')
 await p.getByRole('button',{name:'Edit isian',exact:true}).click();await p.locator('.smart-dynamic-form').waitFor();await inspect('form')
 const side=p.getByRole('button',{name:/Ubah sisi/});if(await side.count()){await side.click();await inspect('choices')}
 await p.getByRole('button',{name:'Gunakan item',exact:true}).click();await p.locator('.smart-form-record').waitFor();await inspect('result')
 await send('FC-A4');await p.locator('.smart-follow-up').waitFor();await p.getByRole('button',{name:'Batal',exact:true}).click();await inspect('cancelled')
 await p.close()
}await writeFile(folder+'/results.json',JSON.stringify(results,null,2));console.log(JSON.stringify({checks:results.length,result:'PASS'}))}finally{await browser.close()}
